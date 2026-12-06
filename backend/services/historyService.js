const { Op } = require("sequelize");
const { CourseHistory, Course } = require("../models");

// Ambil salinan kursus yang cukup untuk dikembalikan nanti (undo).
function snapshot(course) {
  if (!course) return null;
  const d = course.toJSON();
  return {
    id: d.id,
    categoryId: d.categoryId,
    tutorId: d.tutorId,
    title: d.title,
    description: d.description,
    price: d.price,
    rating: d.rating,
    imageUrl: d.imageUrl,
  };
}

// Catat satu perubahan ke tabel course_histories
async function recordHistory({ courseId, userId, action, before, after }) {
  return CourseHistory.create({
    courseId,
    userId: userId || null,
    action,
    beforeData: before || null,
    afterData: after || null,
  });
}

// Daftar riwayat terbaru (50 teratas)
// Riwayat yang sudah dibatalkan lebih dari 7 hari dihapus dulu
async function getHistories() {
  const batas = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  await CourseHistory.destroy({
    where: {
      isUndone: true,
      [Op.or]: [
        { undoneAt: { [Op.lt]: batas } },
        { undoneAt: null, createdAt: { [Op.lt]: batas } },
      ],
    },
  });

  return CourseHistory.findAll({ order: [["id", "DESC"]], limit: 50 });
}

// Batalkan satu perubahan
async function undoHistory(historyId) {
  const history = await CourseHistory.findByPk(historyId);
  if (!history) return "HISTORY_NOT_FOUND";
  if (history.isUndone) return "ALREADY_UNDONE";

  const course = await Course.findByPk(history.courseId);

  try {
    if (history.action === "create") {
      // tambah dibatalkan = hapus kursusnya
      if (!course) return "COURSE_NOT_FOUND";
      await course.destroy();
    } else if (history.action === "update") {
      // edit dibatalkan = kembalikan isi lama
      // rating tidak dikembalikan karena nilainya dari review user
      if (!course) return "COURSE_NOT_FOUND";
      const { id, rating, ...fields } = history.beforeData;
      await course.update(fields);
    } else if (history.action === "delete") {
      // hapus dibatalkan = buat ulang kursusnya dengan id yang sama
      if (course) return "COURSE_EXISTS";
      await Course.create(history.beforeData);
    }
  } catch (error) {
    return "CANNOT_UNDO";
  }

  await history.update({ isUndone: true, undoneAt: new Date() });
  return history;
}

module.exports = { snapshot, recordHistory, getHistories, undoHistory };
