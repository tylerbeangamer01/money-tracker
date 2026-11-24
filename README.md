# Money Tracker — personal income/expense web app

Stack: Vite + React 19 + TypeScript + Tailwind CSS v4 + React Router.

```bash
nvm use           # Node version from .nvmrc
corepack enable   # pnpm version from package.json "packageManager"
pnpm install
pnpm dev          # start dev server
pnpm build        # typecheck + production build
pnpm lint         # oxlint
pnpm format       # prettier (also sorts Tailwind classes)
```

## Structure

```
src/
├── app/            # app bootstrap: router, providers
├── pages/          # route-level components
├── components/
│   ├── layout/     # page shell (header, nav, ...)
│   └── ui/         # shared UI components (Card, Button, ...)
├── features/       # domain logic: transactions, categories, reports
├── hooks/          # shared custom hooks
├── lib/            # pure utilities (cn, currency formatting, ...)
├── types/          # shared types
└── index.css       # Tailwind + design tokens (@theme)
```

Import via the `@/` alias (e.g. `import { cn } from '@/lib/cn'`).
