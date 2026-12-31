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
| `src/features/tour/scene.ts` | The 3D campus. `src/data/campus.ts` holds hotspots and camera views. |

To add a page: add a permission, a row in `routes.ts`, and a line in `SCREENS` (`src/App.tsx`).

## Sample values

- Vault code: `2024`. Any unused 6-digit number works as a receipt number, for example `118300`.
- Referral code for the registration form: sign in as «الثالثة» and open «الإحالة والخصومات».
- Reset everything: «الحساب والأمان», then «إعادة ضبط البيانات التجريبية».

## Before production

Roles are enforced in the browser only, so the bundle still contains every screen and all sample data.
A real release needs a server that authenticates users, applies the same matrix to each request, signs the
gate QR codes, stores the audit log append-only, and sends the reminders.
