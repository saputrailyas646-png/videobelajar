const sequelize = require("./config/database");
require("./models");

async function main() {
  try {
    await sequelize.sync({ alter: true });
    console.log("Tabel dan relasi berhasil diperbarui");
  } catch (err) {
    console.error("Gagal:", err.message);
  } finally {
    await sequelize.close();
  }
}

main();
