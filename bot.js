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
    const welcomeText = `
👨‍⚖️ *Advokat Botiga Xush Kelibsiz!* @Negotiate_05

🔹 Buyruqlar:
➕ /add - Mijoz qo‘shish
📋 /list - Mijozlar ro‘yxati (faqat admin)
👔 Bizning bosh advokat: Nigora Suyundiqova @Negotiate_05
    `;
    bot.sendMessage(msg.chat.id, welcomeText, { parse_mode: 'Markdown' });
});

// 📌 /add
bot.onText(/\/add/, (msg) => {
    const addText = `
✍️ Mijoz ma'lumotini kiriting: @Negotiate_05

Format: Ism, Telefon, Ish turi
Masalan:
Ali, 998901234567, Jinoyat
    `;
    bot.sendMessage(msg.chat.id, addText);
});

// 📌 Ma'lumotni qabul qilish
bot.on('message', (msg) => {
    if (!msg.text) return;

    // faqat vergul bilan kelgan bo‘lsa ishlaydi
    if (msg.text.includes(',') && !msg.text.startsWith('/')) {

        let parts = msg.text.split(',');

        if (parts.length < 3) {
            return bot.sendMessage(msg.chat.id, "❌ Noto‘g‘ri format! @Negotiate_05");
        }

        let name = parts[0].trim();
        let phone = parts[1].trim();
        let case_type = parts[2].trim();

        db.run(
            "INSERT INTO clients (name, phone, case_type) VALUES (?, ?, ?)",
            [name, phone, case_type],
            (err) => {
                if (err) {
                    return bot.sendMessage(msg.chat.id, "❌ Xatolik yuz berdi! @Negotiate_05");
                }
                bot.sendMessage(msg.chat.id, `✅ Mijoz saqlandi! 👤 ${name} @Negotiate_05`);
            }
        );
    }
});

// 📌 /list (FAKAT ADMIN)
bot.onText(/\/list/, (msg) => {

    if (msg.chat.id !== ADMIN_ID) {
        return bot.sendMessage(msg.chat.id, "❌ Sizda ruxsat yo‘q! @Negotiate_05");
    }

    db.all("SELECT * FROM clients", [], (err, rows) => {

        if (err) {
            return bot.sendMessage(msg.chat.id, "❌ Xatolik! @Negotiate_05");
        }

        if (rows.length === 0) {
            return bot.sendMessage(msg.chat.id, "📭 Mijozlar yo‘q @Negotiate_05");
        }

        let text = "📋 *Mijozlar ro‘yxati:* @Negotiate_05\n\n";

        rows.forEach((r, index) => {
            text += `🔹 ${index + 1}. 👤 ${r.name}\n📞 ${r.phone}\n📂 ${r.case_type}\n\n`;
        });

        bot.sendMessage(msg.chat.id, text, { parse_mode: 'Markdown' });
    });
});
