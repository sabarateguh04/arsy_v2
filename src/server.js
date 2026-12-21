const { loadEnv, dbSettings } = require("./env");

loadEnv();

const { migrate } = require("./db");
const app = require("./app");
const port = Number(process.env.PORT) || 3005;

migrate()
  .then(() => require("./users").loadSessions())
  .then(() => require("./reports").importFromStore().catch((error) => {
    console.error("Impor laporan JSON dilewati: " + error.message);
  }))
  .then(() => {
    const server = app.listen(port, () => {
      console.log("ARSY berjalan di http://localhost:" + port);
    });
    server.requestTimeout = 310000; // 5 menit + 10 detik buffer (Alesha AI)
    server.headersTimeout = 315000;
  })
  .catch((error) => {
    const conf = dbSettings();
    console.error("Database belum siap: " + error.message);
    console.error("Cek user " + conf.user + "@" + conf.host + " / database " + conf.database + ".");
    process.exit(1);
  });
