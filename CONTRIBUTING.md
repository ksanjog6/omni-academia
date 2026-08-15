# Contributing to OmniAcademia

Thank you for helping improve OmniAcademia! Here's how to contribute.

## Workflow

1. **Fork** the repository using the Fork button on GitHub
2. **Clone** your fork locally:
   ```bash
   git clone https://github.tools.sap/<your-username>/omni-academia.git
   cd omni-academia
   ```
3. **Create a branch** for your change:
   ```bash
   git checkout -b feat/your-feature-name
   ```
4. **Make your changes**, then commit:
   ```bash
   git add <files>
   git commit -m "feat: describe your change"
   ```
5. **Push** to your fork:
   ```bash
   git push origin feat/your-feature-name
   ```
6. **Open a Pull Request** against `I038897/omni-academia:main`

## Branch protection rules

- Direct pushes to `main` are blocked
- All changes require a Pull Request with **1 approving review** before merge
- Stale review approvals are dismissed when new commits are pushed

## Local setup

```bash
npm install
cp .env.example .env        # fill in GEMINI_API_KEY, SMTP_USER, GMAIL_APP_PASSWORD
cp firebase-applet-config.example.json firebase-applet-config.json  # fill in Firebase credentials
npm run dev                 # starts Vite frontend + Express backend together
```

## Commit message style

Use [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Use for |
|---|---|
| `feat:` | New feature |
| `fix:` | Bug fix |
| `ui:` | Visual / UX change |
| `refactor:` | Code restructure, no behaviour change |
| `docs:` | README, comments, CONTRIBUTING |
| `chore:` | Config, dependencies, tooling |

## Key files to know

| File | Purpose |
|---|---|
| `src/components/LandingPage.tsx` | Landing page — India market optimized |
| `src/App.tsx` | Main app, Firebase sync, role routing |
| `src/components/TeacherDashboard.tsx` | Teacher workspace |
| `src/components/AdminDashboard.tsx` | Admin / financial hub |
| `src/components/ParentDashboard.tsx` | Parent progress portal |
| `src/utils/ncertSeeder.ts` | NCERT Classes 1–8 curriculum seed data |
| `server.ts` | Express backend: auth, OTP, Gemini AI |

## Questions?

Open an [Issue](https://github.tools.sap/I038897/omni-academia/issues) or start a [Discussion](https://github.tools.sap/I038897/omni-academia/discussions).
