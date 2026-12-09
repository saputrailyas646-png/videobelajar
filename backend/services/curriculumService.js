const sequelize = require("../config/database");
const { Module, Material, Question, AnswerOption } = require("../models");

// Ganti seluruh kurikulum satu kursus dengan data baru dari admin.
// Semua langkah ada di dalam satu "transaksi": kalau satu langkah gagal,
// semuanya dibatalkan, jadi data lama tidak rusak setengah-setengah.
async function replaceCurriculum(courseId, modules) {
  return sequelize.transaction(async (t) => {
    // 1. Hapus kurikulum lama, dari yang paling dalam:
    //    pilihan jawaban -> soal -> materi -> modul
    //    (urutan ini perlu karena relasinya tidak punya foreign key otomatis)
    const oldModules = await Module.findAll({
      where: { courseId },
      transaction: t,
    });
    const moduleIds = oldModules.map((m) => m.id);

    if (moduleIds.length > 0) {
      const oldMaterials = await Material.findAll({
        where: { moduleId: moduleIds },
        transaction: t,
      });
      const materialIds = oldMaterials.map((m) => m.id);

      if (materialIds.length > 0) {
        const oldQuestions = await Question.findAll({
          where: { materialId: materialIds },
          transaction: t,
        });
        const questionIds = oldQuestions.map((q) => q.id);

        if (questionIds.length > 0) {
          await AnswerOption.destroy({
            where: { questionId: questionIds },
            transaction: t,
          });
        }
        await Question.destroy({
          where: { materialId: materialIds },
          transaction: t,
        });
      }
      await Material.destroy({
        where: { moduleId: moduleIds },
        transaction: t,
      });
      await Module.destroy({ where: { courseId }, transaction: t });
    }

    // 2. Simpan kurikulum baru. position diisi urutan 1, 2, 3, ...
    for (let i = 0; i < modules.length; i++) {
      const mod = modules[i];
      if (!mod.title || !String(mod.title).trim()) {
        const err = new Error("Judul modul tidak boleh kosong");
        err.status = 400;
        throw err;
      }

      const newModule = await Module.create(
        { courseId, title: String(mod.title).trim(), position: i + 1 },
        { transaction: t },
      );

      const materials = mod.materials ?? [];
      for (let j = 0; j < materials.length; j++) {
        const mat = materials[j];
        if (!mat.title || !String(mat.title).trim()) {
          const err = new Error("Judul materi tidak boleh kosong");
          err.status = 400;
          throw err;
        }

        const newMaterial = await Material.create(
          {
            moduleId: newModule.id,
            title: String(mat.title).trim(),
            type: mat.type || "video",
            content: mat.content ?? "",
            durationMinutes: Number(mat.durationMinutes) || 0,
            position: j + 1,
          },
          { transaction: t },
        );

        // Kalau materinya quiz, simpan juga soal dan pilihan jawabannya
        if (mat.type === "quiz") {
          for (const q of mat.questions ?? []) {
            const newQuestion = await Question.create(
              { materialId: newMaterial.id, questionText: q.text },
              { transaction: t },
            );
            for (const o of q.options ?? []) {
              await AnswerOption.create(
                {
                  questionId: newQuestion.id,
                  optionText: o.text,
                  isCorrect: Boolean(o.isCorrect),
                },
                { transaction: t },
              );
            }
          }
        }
      }
    }
  });
}

module.exports = { replaceCurriculum };
