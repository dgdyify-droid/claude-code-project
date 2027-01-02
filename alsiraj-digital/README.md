# منظومة جامعة السراج الرقمية (نموذج أولي)

Arabic RTL prototype of the Al-Siraj University digital ecosystem. React 19, TypeScript, Vite, Zustand, Three.js.
All people, numbers and orders are invented. Nothing is sent to a server; state stays in the browser.

```bash
npm install
npm run dev        # local development
npm test           # access rules, money flows, audit chain
npm run build      # one self-contained file: dist/index.html (opens offline)
```

## Where things live

| Path | Purpose |
|---|---|
| `src/access/permissions.ts` | The single permission matrix. Screens and store actions both ask it. |
| `src/access/routes.ts` | Every page: who may open it, its menu group, `optional` (Priority 3) and `secret` flags. |
| `src/store/actions.ts` | All writes. Each one checks permission, logs to the audit chain and shows a toast. |
| `src/data/*` | Sample data, one file per domain. Replace these first. |
| `src/features/*` | Screens, one folder per domain. |
| `src/features/tour/scene.ts` | The 3D campus, modelled after the site plan and the front gate. `src/data/campus.ts` holds hotspots and camera views. |
| `src/data/departments.ts` | Colleges, departments, admission averages. **Every `fee` is a placeholder.** |
| `src/data/community.ts` | Department group posts, lost and found, notices to one student. |
| `src/components/Siraj.tsx` | Siraj, the flame character: poses, moods and the group stickers, all drawn as SVG. `--si-2` is his outline colour. |
| `src/assets/photos` | Pictures of the campus, rooms and the sample watch. All are renders made for this prototype, not photographs. |
| `src/data/growth.ts` | The sample ad. A student sees at most one ad on the home page and can hide it for good. |
| `src/components/Coach.tsx` | On-screen instructions per role, with «تخطي الكل». |
| `src/components/Notice.tsx` | How a notice from the administration looks: urgent, reminder, information, congratulations. |
| `src/styles/base.css` | Identity colours (`#03045E #0077B6 #00B4D8 #90E0EF #CAF0F8`), glass, and the page transition. |
| `src/styles/components.css`, `screens.css` | Shared parts (buttons, fields, bars, sheets), then each screen. |

To add a page: add a permission, a row in `routes.ts`, and a line in `SCREENS` (`src/App.tsx`).

## Who sees what

| Account | Pages |
|---|---|
| Visitor | Campus, departments with fees, university features. Nothing else. |
| Student | Campus, department group (read and react), ID, orders, installments, offers, lost and found |
| Alumni | Permanent card, 5% code, careers |
| Lecturer | Department group (post), quick alerts, schedule, lost and found |
| Administration, finance | Notice to one student, receipts, collections, vault, ads |
| Service desks | Orders, stock, lost and found |

## Font

The interface uses Vazirmatn (SIL Open Font License). To use another licensed font such as Thmanyah, put its
files in `src/assets/licensed-font` and build. Git ignores that folder; see the note inside it.

## Signing in

The first page offers a new account, sign-in, and a visitor entry below them. «الوضع التجريبي لغرض العرض» opens any
sample account at once. Sign-in accepts the university number or phone of a sample account, for example `SJ25-20288`,
with any password of four characters or more. Passwords are not checked and never stored.

## Sample values

- Vault code: `2024`. Any unused 6-digit number works as a receipt number, for example `118300`.
- Referral code for the registration form: sign in as «الثالثة» and open «الإحالة والخصومات».
- Reset everything: «الإعدادات», then «إعادة ضبط بيانات النموذج».

## Before production

Roles are enforced in the browser only, so the bundle still contains every screen and all sample data.
A real release needs a server that authenticates users, applies the same matrix to each request, signs the
gate QR codes, stores the audit log append-only, holds the group posts and photos, and sends real push
notifications. Until then a notice, a post or a lost item reaches only accounts opened in the same browser.
