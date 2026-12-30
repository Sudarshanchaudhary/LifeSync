
const mysql = require("mysql2");

const db = mysql.createConnection({
    host: process.env.DB_HOST || process.env.MYSQLHOST,
    user: process.env.DB_USER || process.env.MYSQLUSER,
    password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD,
    database: process.env.DB_NAME || process.env.MYSQLDATABASE,
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT),
    allowPublicKeyRetrieval: true
});

db.connect((err) => {
    if (err) {
        console.error("MySQL Connection Failed:", err.message);
        return;
    }

    console.log("LifeSync MySQL Connected Successfully!");
});

module.exports = db;

