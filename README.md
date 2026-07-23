# Telegram → WhatsApp Forwarder

בוט שמאזין להודעות חדשות בערוץ טלגרם, ומעביר אותן אוטומטית לערוץ WhatsApp (Channel) דרך [Whapi.Cloud](https://whapi.cloud).

תומך בהודעות טקסט ובתמונות עם כיתוב. הודעה חדשה בערוץ הטלגרם → מופיעה תוך שניות בערוץ הוואטסאפ.

---

## חלק 1: הגדרת הבוט בטלגרם

1. פותחים שיחה עם **@BotFather** בטלגרם.
2. שולחים `/newbot`, בוחרים שם ושם משתמש (חייב להסתיים ב-`bot`).
3. BotFather יחזיר **טוקן** בפורמט כזה: `123456789:AAExample...` — זה ה-`TELEGRAM_BOT_TOKEN`. שומרים אותו בצד.
4. נכנסים לערוץ הטלגרם שלכם (ה-Channel, לא קבוצה) → **Administrators** → **Add Admin** → מחפשים את הבוט לפי שם המשתמש שנתתם לו → מוסיפים אותו (אפשר להשאיר את כל ההרשאות כברירת מחדל).

   > חשוב: הבוט **חייב** להיות מנהל (Admin) בערוץ, אחרת הוא לא יקבל את ההודעות שנשלחות בו.

5. **(אופציונלי אך מומלץ)** אם הבוט יהיה מנהל ביותר מערוץ אחד, כדאי להגביל אותו לערוץ הספציפי הזה. כדי לקבל את ה-ID של הערוץ:
   - שולחים הודעה כלשהי בערוץ.
   - מעבירים (Forward) את ההודעה הזו לבוט **@userinfobot** או **@RawDataBot**.
   - הוא יחזיר `chat.id` שמתחיל ב-`-100...` — זה ה-`TELEGRAM_CHANNEL_ID`.

---

## חלק 2: הגדרת Whapi.Cloud לוואטסאפ

שימו לב: ב-Whapi יש שני מושגים שנקראים "Channel" ועלולים לבלבל:

- **Whapi Channel (Instance)** — זהו החיבור/המנוי שלכם ב-Whapi, שמחובר למספר וואטסאפ ספציפי (סורקים QR כמו בוואטסאפ web).
- **WhatsApp Channel** — זהו ערוץ השידור בוואטסאפ עצמו (ה"ערוצים" שרואים בטאב Updates).

כדי לשלוח הודעות לערוץ WhatsApp, מספר הוואטסאפ שמחובר ל-Whapi **חייב להיות מנהל (Admin/Owner)** של אותו ערוץ WhatsApp.

### שלבים:

1. נרשמים בחינם ב-[whapi.cloud](https://whapi.cloud).
2. יוצרים **Channel** (instance) חדש מהדשבורד.
3. סורקים את קוד ה-QR עם וואטסאפ של המספר שהוא מנהל/בעלים של ערוץ ה-WhatsApp שאליו רוצים לשלוח.
4. אחרי שהחיבור מוצג כ-`AUTH` / מחובר, לוקחים מהדשבורד את ה-**API Token** של אותו Channel — זה ה-`WHAPI_TOKEN`.
5. מוצאים את ה-ID של ערוץ הוואטסאפ (מזהה שמסתיים ב-`@newsletter`). מריצים בקשת GET כזו (אפשר גם מה-Postman/Playground שמופיע באתר Whapi):

   ```bash
   curl -X GET "https://gate.whapi.cloud/newsletters?count=100" \
     -H "Authorization: Bearer YOUR_WHAPI_TOKEN"
   ```

   בתשובה תראו רשימת ערוצים עם שם ו-ID. מעתיקים את ה-ID של הערוץ הרלוונטי (משהו כמו `120208836317406034@newsletter`) — זה ה-`WHAPI_CHANNEL_ID`.

---

## חלק 3: הקוד וה-GitHub

1. יוצרים ריפו חדש וריק ב-GitHub (בלי README, כדי לא להתנגש).
2. בתוך תיקיית הפרויקט (הקבצים ששלחתי):

   ```bash
   git init
   git add .
   git commit -m "Initial commit: Telegram to WhatsApp forwarder"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

   (אפשר גם פשוט לגרור את הקבצים דרך ממשק ה-Upload של GitHub באתר, בלי Git בכלל.)

   > קובץ ה-`.env` לא עולה ל-GitHub (מוגדר ב-`.gitignore`) — זה בכוונה, כדי לא לחשוף טוקנים בציבור.

---

## חלק 4: פריסה ב-Railway

1. נכנסים ל-[railway.app](https://railway.app) ומתחברים עם GitHub.
2. **New Project** → **Deploy from GitHub repo** → בוחרים את הריפו שיצרתם.
3. Railway יזהה אוטומטית פרויקט Node.js ויריץ `npm install` ואז `npm start`.
4. נכנסים ל-**Variables** של השירות ומוסיפים את משתני הסביבה:

   | Key | Value |
   |---|---|
   | `TELEGRAM_BOT_TOKEN` | הטוקן מ-BotFather |
   | `TELEGRAM_CHANNEL_ID` | (אופציונלי) ה-ID של ערוץ הטלגרם |
   | `WHAPI_TOKEN` | הטוקן מדשבורד Whapi |
   | `WHAPI_CHANNEL_ID` | ה-ID של ערוץ הוואטסאפ, מסתיים ב-`@newsletter` |

5. שומרים — Railway יפרוס מחדש אוטומטית. בודקים ב-**Logs** שמופיעה השורה `🤖 הבוט פעיל ומאזין להודעות חדשות בערוץ הטלגרם...`.

---

## בדיקה

שולחים הודעת טקסט (או תמונה) בערוץ הטלגרם. תוך כמה שניות היא אמורה להופיע גם בערוץ ה-WhatsApp. אם לא — בודקים את ה-Logs ב-Railway, שם מודפסות שגיאות מפורטות (401 = טוקן שגוי, 404 = ID ערוץ שגוי, וכו').

## הרצה מקומית (לבדיקה לפני פריסה)

```bash
npm install
cp .env.example .env   # וממלאים את הערכים האמיתיים
npm start
```
