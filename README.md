# Lamma (لمّة)

Arabic-first social app with text and voice room screens, designed for mobile
screens (right-to-left). A React front-end plus a Node.js/Express API with a
real SQLite database behind it.

**Live preview:** https://lamma-chat-final.vercel.app/ is the front-end only.
It has no API behind it, so it runs on the built-in sample data (nothing you
do there is saved).

## What it does

- Sign-in with a phone number and a 4-digit code, then username and interests
- Home, explore, search and category room lists
- Rooms: create, join, leave, delete; send, reply to, react to, pin and delete
  messages; owner/admin/moderator/member/guest roles; private rooms with a
  password; slow mode
- Direct messages with unread counts
- Friends (requests, accept, remove), follow, block, report a room or a user
- Notifications (friend requests, follows, reactions) and profile editing

## Known limits

- **No SMS.** No SMS provider is connected. In development the API returns the
  verification code in its response and the app fills it in for you. With
  `OTP_DEV_ECHO=false` no code is delivered at all, so a real deployment needs
  an SMS integration first.
- **No live updates.** There are no websockets or polling. Other people's new
  messages show up after the app reloads its data (for example on reload).
- **Voice rooms are UI only.** The voice room screens (mic, raise hand) do not
  carry audio.
- **Stored but not enforced:** "approval to join", "allow images" and "allow
  voice messages" room settings. Messages are text only.
- Private rooms are visible only to their members, and the app has no screen
  for joining one by invitation yet. Joining by room id and password works
  through the API (`POST /api/rooms/:id/join`).
- No image upload, no avatars, no push notifications.
- SQLite file database, one server process. It is meant for development and
  small setups, not tuned for scale.

## Project layout

```
index.html               Vite entry
vite.config.ts           Vite config (proxies /api to the server in dev)
public/                  static assets (favicon)
src/
  main.jsx               React entry
  App.jsx                app shell: navigation, state, API sync
  index.css              global styles
  api/client.js          API client and session token storage
  components/            shared UI (buttons, avatars, room cards, nav, brand)
  pages/                 screens (auth, home, rooms, messages, profile, settings)
  data/                  constants, sample fallback data, people directory
  lib/ styles/          helpers and theme
server/
  index.js               API entry point
  app.js                 Express app factory (used by the tests)
  config.js              env-based configuration
  routes/                route definitions (mounted under /api)
  controllers/           request handlers
  middleware/            auth (JWT), validation, error handling
  db/                    schema, connection, seed script and sample data
  lib/                   serializers, ids, time labels, HTTP errors
  tests/                 API and unit tests (node --test)
```

## Requirements

Node.js 22.5 or newer. The API uses the built-in `node:sqlite` driver, so there
are no native modules and no external database server.

## Run it

```bash
npm install
cp .env.example .env     # then set JWT_SECRET
npm run seed             # categories, invented sample rooms/people, demo account
npm run server           # API on http://localhost:4000/api
npm run dev              # front-end on http://localhost:5173 (proxies /api)
```

Sign in with the seeded demo number `+201000000000`: the API returns the code
in development and the app fills it in. Or enter any other number to create a
new account. The sample people, rooms and messages are invented placeholder
data (see `server/db/seed-data.json`).

If the API is not running, the app still opens and uses its built-in sample
data, as the live preview does.

Build the front-end with `npm run build`.

## Tests

```bash
npm test
```

Runs the API tests (auth and code lockout, profile rules, rooms, roles and
permissions, private rooms, slow mode, reactions, friends, direct messages,
blocking, notifications, reports) against a real server on an in-memory
database, plus unit tests for the time labels.

## API overview

All routes are under `/api`. Everything except `health`, `categories` and
`auth/*` needs `Authorization: Bearer <token>`.

| Area | Endpoints |
| --- | --- |
| Auth | `POST /auth/request-otp`, `POST /auth/verify-otp` |
| Me | `GET /bootstrap`, `GET /me`, `PUT /me` |
| Rooms | `GET/POST /rooms`, `GET/PATCH/DELETE /rooms/:id`, `POST /rooms/:id/join`, `/leave`, `/report` |
| Messages | `POST /rooms/:id/messages`, `DELETE /rooms/:id/messages/:mid`, `POST .../reactions`, `PUT /rooms/:id/pin` |
| Participants | `PATCH/DELETE /rooms/:id/participants/:userId` |
| People | `POST /users/:id/friend-request`, `friend-accept`, `friend-reject`, `DELETE .../friend`, `PUT/DELETE .../follow`, `PUT/DELETE .../block`, `POST .../report` |
| Direct messages | `POST /conversations`, `POST /conversations/:id/messages`, `POST /conversations/:id/read` |
| Notifications | `POST /notifications/read-all`, `POST /notifications/:id/read` |

## Stack

React 19, Vite, lucide-react icons, Tajawal and Almarai fonts (Google Fonts).
Express 5, SQLite (`node:sqlite`), JWT sessions (`jsonwebtoken`), `bcryptjs` for
room passwords.

## Author

Aymen Ahmed, full-stack developer from Egypt. Portfolio: https://aymen.is-a.dev

---

# لمّة (Lamma)

تطبيق اجتماعي عربي أولًا فيه شاشات غرف نصية وصوتية، من اليمين لليسار ومصمم
لشاشات الموبايل. الواجهة بـ React وخلفها API بـ Node.js/Express وقاعدة بيانات
SQLite حقيقية.

**المعاينة:** الرابط https://lamma-chat-final.vercel.app/ هو الواجهة فقط بدون
خادم، فبيشتغل ببيانات تجريبية جاهزة ومفيش حاجة بتتحفظ.

## بيعمل إيه

- تسجيل الدخول برقم الجوال وكود من ٤ أرقام، ثم اسم المستخدم والاهتمامات
- الرئيسية والاستكشاف والبحث وقوائم الغرف حسب التصنيف
- الغرف: إنشاء وانضمام وخروج وحذف، وإرسال الرسائل والرد والتفاعل والتثبيت
  والحذف، وصلاحيات (مضيف، مشرف، مراقب، عضو، ضيف)، وغرف خاصة بكلمة مرور،
  والوضع البطيء
- الرسائل الخاصة مع عدّاد غير المقروء
- الأصدقاء (طلبات وقبول وإزالة) والمتابعة والحظر والإبلاغ عن غرفة أو شخص
- الإشعارات وتعديل الملف الشخصي

## حدود معروفة

- مفيش خدمة SMS. في وضع التطوير الخادم بيرجّع الكود في الرد والتطبيق بيكتبه
  لوحده. التشغيل الحقيقي محتاج ربط خدمة رسائل أولًا.
- مفيش تحديث لحظي، الرسائل الجديدة من غيرك بتظهر لما التطبيق يعيد تحميل
  البيانات.
- الغرف الصوتية واجهة فقط، مفيش صوت فعلي.
- إعدادات "الموافقة على الانضمام" و"السماح بالصور والرسائل الصوتية" بتتحفظ
  بس مش مفعّلة. الرسائل نصية فقط.
- الغرف الخاصة بتظهر لأعضائها فقط، والانضمام لها بكلمة المرور متاح من الـ API
  فقط حاليًا.

## التشغيل

```bash
npm install
cp .env.example .env     # ثم غيّر JWT_SECRET
npm run seed             # بيانات تجريبية مخترعة وحساب تجريبي
npm run server           # الـ API على http://localhost:4000/api
npm run dev              # الواجهة على http://localhost:5173
npm test                 # الاختبارات
```

الحساب التجريبي: `+201000000000`. لو الخادم مش شغال التطبيق بيفتح ببيانات
تجريبية جاهزة.
