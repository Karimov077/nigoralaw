const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');

const app = express();
const db = new sqlite3.Database('./lawyer.db');

app.use(bodyParser.json());
app.use(express.static('public'));

// 🔹 Mijozlarni olish
app.get('/clients', (req, res) => {
    db.all("SELECT * FROM clients", [], (err, rows) => {
        res.json(rows);
    });
});

// 🔹 Mijoz qo‘shish
app.post('/add', (req, res) => {
    const { name, phone, case_type } = req.body;

    db.run(
        "INSERT INTO clients (name, phone, case_type) VALUES (?, ?, ?)",
        [name, phone, case_type],
        () => {
            res.json({ status: "ok" });
        }
    );
});

app.listen(3000, () => {
    console.log("🌐 Server ishlayapti: http://localhost:3000");
});
