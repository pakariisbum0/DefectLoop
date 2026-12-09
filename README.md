# DefectLoop

Factory defect tracking that **closes the corrective-action loop** — capture → root cause → corrective tasks → verify effectiveness. If the fix doesn’t hold, the loop reopens.

## MVP features

- **Defect intake** with severity, machine, production batch, and photo evidence
- **Root-cause** fields (6M categories)
- **Corrective action** tasks with assignees and due dates
- **Effectiveness verification** (close or reopen)
- **Repeat-defect reporting** by defect type × machine
- Demo data persisted in `localStorage`

## Run

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Stack

React + Vite + React Router. No backend — data stays in the browser for the hackathon MVP.
