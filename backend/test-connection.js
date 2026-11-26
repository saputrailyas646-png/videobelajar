const sequelize = require("./config/database");

async function main() {
  try {
    await sequelize.authenticate();
    console.log("Koneksi ke MySQL berhasil");
  } catch (err) {
    console.error("Gagal konek:", err.message);
  } finally {
    await sequelize.close();
  }
}

main();
