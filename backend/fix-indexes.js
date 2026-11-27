const sequelize = require("./config/database");
const { QueryTypes } = require("sequelize");

// Tanpa --run: hanya preview. Dengan --run: benar-benar dijalankan.
const jalankan = process.argv.includes("--run");
const q = (nama) => "`" + nama + "`";

// A. Index yang sudah ada tapi namanya salah: cukup di-rename.
//    Format: [tabel, nama_lama, nama_baru sesuai dokumen]
const rename = [
  ["courses", "fk_courses_categories", "idx_courses_category_id"],
  ["courses", "fk_courses_tutors", "idx_courses_tutor_id"],
  ["pretests", "fk_pretests_courses", "idx_pretests_course_id"],
  ["questions", "fk_questions_pretests", "idx_questions_pretest_id"],
  ["questions", "fk_questions_materials", "idx_questions_material_id"],
  [
    "answer_options",
    "fk_answer_options_questions",
    "idx_answer_options_question_id",
  ],
  ["enrollments", "fk_enrollments_courses", "idx_enrollments_course_id"],
  ["orders", "fk_orders_courses", "idx_orders_course_id"],
  ["payments", "fk_payments_orders", "idx_payments_order_id"],
  ["reviews", "fk_reviews_courses", "idx_reviews_course_id"],
];

// B. Index gabungan yang belum ada: dibuat baru.
//    "hapus" = index satu kolom lama yang jadi tidak perlu lagi,
//    karena index gabungan (kolom pertamanya sama) sudah bisa
//    melayani foreign key tersebut.
const gabungan = [
  {
    tabel: "modules",
    nama: "idx_modules_course_id_position",
    kolom: ["course_id", "position"],
    unik: false,
    hapus: "fk_modules_courses",
  },
  {
    tabel: "materials",
    nama: "idx_materials_module_id_position",
    kolom: ["module_id", "position"],
    unik: false,
    hapus: "fk_materials_modules",
  },
  {
    tabel: "enrollments",
    nama: "idx_enrollments_user_id_course_id",
    kolom: ["user_id", "course_id"],
    unik: true,
    hapus: "fk_enrollments_users",
  },
  {
    tabel: "orders",
    nama: "idx_orders_user_id_created_at",
    kolom: ["user_id", "created_at"],
    unik: false,
    hapus: "fk_orders_users",
  },
  {
    tabel: "reviews",
    nama: "idx_reviews_user_id_course_id",
    kolom: ["user_id", "course_id"],
    unik: true,
    hapus: "fk_reviews_users",
  },
];

// Mengecek apakah sebuah index ada, supaya script aman dijalankan ulang.
async function indexAda(tabel, nama) {
  const hasil = await sequelize.query(
    `SELECT 1 FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ? LIMIT 1`,
    { replacements: [tabel, nama], type: QueryTypes.SELECT },
  );
  return hasil.length > 0;
}

async function eksekusi(sql) {
  console.log("  " + sql);
  if (jalankan) await sequelize.query(sql);
}

async function main() {
  try {
    console.log("== A. Rename index ==");
    for (const [tabel, lama, baru] of rename) {
      if (await indexAda(tabel, baru)) {
        console.log(`${tabel}: ${baru} sudah ada, dilewati`);
        continue;
      }
      await eksekusi(
        `ALTER TABLE ${q(tabel)} RENAME INDEX ${q(lama)} TO ${q(baru)}`,
      );
    }

    console.log("== B. Index gabungan ==");
    for (const g of gabungan) {
      if (!(await indexAda(g.tabel, g.nama))) {
        const kolom = g.kolom.map(q).join(", ");
        const jenis = g.unik ? "UNIQUE INDEX" : "INDEX";
        // Tambah dulu index baru, baru hapus yang lama,
        // supaya foreign key tidak pernah kehilangan index.
        await eksekusi(
          `ALTER TABLE ${q(g.tabel)} ADD ${jenis} ${q(g.nama)} (${kolom})`,
        );
      } else {
        console.log(`${g.tabel}: ${g.nama} sudah ada, dilewati`);
      }
      if (await indexAda(g.tabel, g.hapus)) {
        await eksekusi(`ALTER TABLE ${q(g.tabel)} DROP INDEX ${q(g.hapus)}`);
      }
    }

    console.log(
      jalankan
        ? "Selesai."
        : "Ini cuma preview. Tambahkan --run untuk menjalankan.",
    );
  } catch (err) {
    console.error("Gagal:", err.message);
  } finally {
    await sequelize.close();
  }
}

main();
