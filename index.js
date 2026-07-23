require('dotenv').config();
const express = require('express');
const { Telegraf } = require('telegraf');
const fetch = require('node-fetch');

const {
  TELEGRAM_BOT_TOKEN,
  TELEGRAM_CHANNEL_ID, // אופציונלי: מגביל את ההעברה לערוץ טלגרם ספציפי בלבד
  WHAPI_TOKEN,
  WHAPI_CHANNEL_ID, // מזהה ערוץ הוואטסאפ, לדוגמה: 120208836317406034@newsletter
  PORT = 3000,
} = process.env;

if (!TELEGRAM_BOT_TOKEN || !WHAPI_TOKEN || !WHAPI_CHANNEL_ID) {
  console.error(
    '❌ חסרים משתני סביבה חובה. יש להגדיר: TELEGRAM_BOT_TOKEN, WHAPI_TOKEN, WHAPI_CHANNEL_ID'
  );
  process.exit(1);
}

// Whapi דורש שהיעד יסתיים ב-@newsletter עבור ערוצי וואטסאפ
const WHAPI_TO = WHAPI_CHANNEL_ID.includes('@newsletter')
  ? WHAPI_CHANNEL_ID
  : `${WHAPI_CHANNEL_ID}@newsletter`;

const bot = new Telegraf(TELEGRAM_BOT_TOKEN);

async function sendText(body) {
  const res = await fetch('https://gate.whapi.cloud/messages/text', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${WHAPI_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ to: WHAPI_TO, body }),
  });
  if (!res.ok) {
    console.error('⚠️ שגיאה בשליחת טקסט ל-Whapi:', res.status, await res.text());
  } else {
    console.log('✅ הודעת טקסט הועברה לוואטסאפ');
  }
}

async function sendImage(mediaUrl, caption) {
  const res = await fetch('https://gate.whapi.cloud/messages/image', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${WHAPI_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ to: WHAPI_TO, media: mediaUrl, caption: caption || '' }),
  });
  if (!res.ok) {
    console.error('⚠️ שגיאה בשליחת תמונה ל-Whapi:', res.status, await res.text());
  } else {
    console.log('✅ תמונה הועברה לוואטסאפ');
  }
}

async function getTelegramFileUrl(fileId) {
  const file = await bot.telegram.getFile(fileId);
  return `https://api.telegram.org/file/bot${TELEGRAM_BOT_TOKEN}/${file.file_path}`;
}

// זהו הליבה: כל הודעה שנשלחת בערוץ הטלגרם מגיעה לכאן אוטומטית,
// ובתגובה נשלחת קריאה ל-Whapi שמפרסמת אותה בערוץ הוואטסאפ.
bot.on('channel_post', async (ctx) => {
  const post = ctx.channelPost;

  // אם הוגדר TELEGRAM_CHANNEL_ID - מתעלמים מערוצים אחרים שהבוט חבר בהם
  if (TELEGRAM_CHANNEL_ID && String(post.chat.id) !== String(TELEGRAM_CHANNEL_ID)) {
    return;
  }

  try {
    if (post.photo && post.photo.length) {
      const largest = post.photo[post.photo.length - 1];
      const url = await getTelegramFileUrl(largest.file_id);
      await sendImage(url, post.caption);
    } else if (post.text) {
      await sendText(post.text);
    } else if (post.caption) {
      // סוגי מדיה אחרים (וידאו/מסמך) - לפחות הכיתוב מועבר
      await sendText(post.caption);
    }
  } catch (err) {
    console.error('⚠️ שגיאה בטיפול בהודעת ערוץ:', err);
  }
});

bot.launch();
console.log('🤖 הבוט פעיל ומאזין להודעות חדשות בערוץ הטלגרם...');

// שרת HTTP מינימלי - כדי ש-Railway יראה שהשירות "חי" (לא חובה אבל מומלץ)
const app = express();
app.get('/', (req, res) => res.send('Telegram → WhatsApp forwarder is running ✅'));
app.listen(PORT, () => console.log(`🌐 שרת בריאות פעיל על פורט ${PORT}`));

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
