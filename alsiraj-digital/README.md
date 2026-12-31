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
| `src/three/models.ts` | The app's own 3D models. `npm run art` renders them again into `src/assets/art` (needs Playwright). |
| `src/components/Coach.tsx` | On-screen instructions per role, with «تخطي الكل». |
| `src/components/Notice.tsx` | How a notice from the administration looks: urgent, reminder, information, congratulations. |
| `src/styles/base.css` | Colours, glass, bars and the page transition. |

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

The interface uses Vazirmatn (SIL Open Font License). To use another licensed font, import its files in
`src/styles/fonts.css`, then put its name first in `--font` (`src/styles/base.css`) and `FONT` (`src/three/kit.ts`).

## Sample values

- Vault code: `2024`. Any unused 6-digit number works as a receipt number, for example `118300`.
- Referral code for the registration form: sign in as «الثالثة» and open «الإحالة والخصومات».
- Reset everything: «الإعدادات», then «إعادة ضبط بيانات النموذج».

## Before production

Roles are enforced in the browser only, so the bundle still contains every screen and all sample data.
A real release needs a server that authenticates users, applies the same matrix to each request, signs the
gate QR codes, stores the audit log append-only, holds the group posts and photos, and sends real push
notifications. Until then a notice, a post or a lost item reaches only accounts opened in the same browser.
