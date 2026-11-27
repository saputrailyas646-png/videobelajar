const sequelize = require("./config/database");
const { QueryTypes } = require("sequelize");

// Kalau dijalankan dengan tambahan --run, perintah benar-benar dieksekusi.
// Tanpa --run, script hanya MENAMPILKAN apa yang akan dilakukan (aman).
const jalankan = process.argv.includes("--run");

// Membungkus nama tabel/kolom dengan tanda backtick supaya aman di MySQL.
const q = (nama) => "`" + nama + "`";

async function main() {
  try {
    // 1. Ambil semua foreign key yang sekarang ada di database.
    //    Jadi kita tidak perlu menebak nama kolom, MySQL yang kasih tahu.
    const fks = await sequelize.query(
      `SELECT TABLE_NAME AS child, COLUMN_NAME AS col,
              REFERENCED_TABLE_NAME AS parent,
              REFERENCED_COLUMN_NAME AS refCol,
              CONSTRAINT_NAME AS oldName
       FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE()
         AND REFERENCED_TABLE_NAME IS NOT NULL`,
      { type: QueryTypes.SELECT },
    );

    console.log("Jumlah foreign key ditemukan:", fks.length);

    // 2. Untuk tiap foreign key: hapus yang lama, buat yang baru.
    for (const fk of fks) {
      const newName = `fk_${fk.child}_${fk.parent}`;

      const dropSql = `ALTER TABLE ${q(fk.child)} DROP FOREIGN KEY ${q(fk.oldName)}`;
      const addSql =
        `ALTER TABLE ${q(fk.child)} ADD CONSTRAINT ${q(newName)} ` +
        `FOREIGN KEY (${q(fk.col)}) REFERENCES ${q(fk.parent)} (${q(fk.refCol)}) ` +
        `ON DELETE RESTRICT ON UPDATE CASCADE`;

      console.log(`${fk.oldName}  ->  ${newName}`);

      if (jalankan) {
        await sequelize.query(dropSql);
        await sequelize.query(addSql);
      }
    }

    console.log(
      jalankan
        ? "Selesai, nama foreign key sudah diganti."
        : "Ini cuma preview. Tambahkan --run untuk menjalankan.",
    );
  } catch (err) {
    console.error("Gagal:", err.message);
  } finally {
    await sequelize.close();
  }
}

main();
