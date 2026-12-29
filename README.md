# إدارة العمارات
برنامج ويب لإدارة العمارات. المصدر: `index.html`، `app.css`، `calc.js` (الحسابات)، `app.js` (الشاشات).
`python3 build.py` ينسخها إلى `docs/` مع طبقة Firebase (`cloud.js`). لا توضع أي بيانات عملاء في هذا المستودع.
- `docs/config.js`: إعدادات مشروع Firebase.
- `docs/firestore.rules`: قواعد الحماية؛ استبدل `OWNER_EMAIL` ببريد المالك داخل Firebase وليس هنا.
