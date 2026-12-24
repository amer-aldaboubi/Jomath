# JOMATH

منصّة مراجعة الرياضيات للمنهاج الأردني من الصف السابع حتى التوجيهي.

© 2026 د. عامر الدبوبي — جميع الحقوق محفوظة. يُمنع النسخ أو الاستخدام التجاري دون إذن خطي. انظر ملف LICENSE.

© 2026 Dr. Amer Al-Daboubi — All rights reserved. No copying or commercial use without written permission. See LICENSE.

## التطبيق على الموبايل / The app on the phone

الرابط الذي يُرسل للطلاب: https://amer-aldaboubi.github.io/Jomath/install.html

- `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png`: the app's name, colours and icon.
- `install.html`: the steps for iPhone, Android and computer (with a QR code). `app-card.jpg` is the picture WhatsApp shows with the link, `appshots/` the pictures Android shows before installing.
- `appmode.js`: runs first on `index.html`; knows when the site was opened from its icon, keeps the browser's install question for the button, and watches the Google sign-in inside the app.
- `sw.js` + `offline.html`: only a "no internet" page. Lessons and updates always come from the live site.
