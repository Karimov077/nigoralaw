const TelegramBot = require('node-telegram-bot-api');
const sqlite3 = require('sqlite3').verbose();

// 🔑 TOKEN
const token = '8274709079:AAE9t0807EMUCE9_1HXBdLdOcU1N1TqD_Xc';

// 👑 ADMIN ID (o'zingni qo'y)
const ADMIN_ID = 7508301008;

const bot = new TelegramBot(token, { polling: true });
const db = new sqlite3.Database('./lawyer.db');

// 📂 Jadval yaratish
db.run(`
CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    phone TEXT,
    case_type TEXT
)
`);

// 📌 /start
bot.onText(/\/start/, (msg) => {
    bot.sendMessage(msg.chat.id, `
👨‍⚖️ Advokat botiga xush kelibsiz!

Buyruqlar:
/add - mijoz qo‘shish
/list - mijozlar ro‘yxati (faqat admin)
    `);
});

// 📌 /add
bot.onText(/\/add/, (msg) => {
    bot.sendMessage(msg.chat.id,
        "✍️ Mijoz ma'lumotini kiriting:\n\nIsm, telefon, ish turi\n\nMasalan:\nAli, 998901234567, Jinoyat"
    );
});

// 📌 Ma'lumotni qabul qilish
bot.on('message', (msg) => {
    if (!msg.text) return;

    // faqat vergul bilan kelgan bo‘lsa ishlaydi
    if (msg.text.includes(',') && !msg.text.startsWith('/')) {

        let parts = msg.text.split(',');

        if (parts.length < 3) {
            return bot.sendMessage(msg.chat.id, "❌ Noto‘g‘ri format!");
        }

        let name = parts[0].trim();
        let phone = parts[1].trim();
        let case_type = parts[2].trim();

        db.run(
            "INSERT INTO clients (name, phone, case_type) VALUES (?, ?, ?)",
            [name, phone, case_type],
            (err) => {
                if (err) {
                    return bot.sendMessage(msg.chat.id, "❌ Xatolik yuz berdi!");
                }
                bot.sendMessage(msg.chat.id, "✅ Mijoz saqlandi!");
            }
        );
    }
});

// 📌 /list (FAKAT ADMIN)
bot.onText(/\/list/, (msg) => {

    if (msg.chat.id !== ADMIN_ID) {
        return bot.sendMessage(msg.chat.id, "❌ Sizda ruxsat yo‘q!");
    }

    db.all("SELECT * FROM clients", [], (err, rows) => {

        if (err) {
            return bot.sendMessage(msg.chat.id, "❌ Xatolik!");
        }

        if (rows.length === 0) {
            return bot.sendMessage(msg.chat.id, "📭 Mijozlar yo‘q");
        }

        let text = "📋 Mijozlar ro‘yxati:\n\n";

        rows.forEach((r, index) => {
            text += `${index + 1}. 👤 ${r.name}\n📞 ${r.phone}\n📂 ${r.case_type}\n\n`;
        });

        bot.sendMessage(msg.chat.id, text);
    });
});
