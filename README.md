# Service Operations Handoff Console

A public-safe portfolio demonstration of service coordination, quality control, exception handling, and shift handoff design. All organizations, requests, locations-in-context, and operational events in the demo are fictional.

**Live demo:** [opsinpractice.github.io/service-handoff-console](https://opsinpractice.github.io/service-handoff-console/)

## What the demo shows

- Prioritized, deadline-aware client request queue
- Fictional arrival/departure schedules with explicit operational-deadline reasons
- Vendor, service, and documentation dependencies with a distinct Requested state to prevent duplicate outreach
- Stop-by-stop handling ownership separated from desk-owned landing-permit, APIS, and departure-GAR workflows
- Separate trip/entry, crew, and aircraft document groups with status-only tracking
- Operational status changes and timestamped activity notes
- Fictional active-operator selection with actor-attributed status changes, requests, and notes
- Fixed trip ownership with explicit incoming-shift monitoring watches and check/re-request times
- Search and combined filters
- Browser-local persistence and resettable demo data
- A live, copyable shift-handoff brief
- Selectable full-handoff and watch-only briefs; watch-only omits ready/confirmed work while retaining open and changed requests
- A distinct Changed · recheck request state with attributed material-change notices for passenger, schedule, or location revisions
- UTC/Zulu schedule and activity timestamps suited to flight operations
- Responsive and keyboard-accessible interaction

## Role and AI-assistance disclosure

The product owner defined the operational workflows, requirements, edge cases, acceptance criteria, privacy boundaries, and release decisions. AI coding agents assisted with software implementation. This project is presented as product direction, workflow design, functional testing, and operational validation—not as an independent hand-coded programming credential.

No employer systems, client information, proprietary source code, or private infrastructure are included.
International-document examples retain status only; they never store names, ages, passport or visa details, pilot or medical certificate data, aircraft certificate numbers, document images, or filing data. The medical example uses fictional six-month (40+) and twelve-month (under-40) scenario paths. The demo records workflow completion and does not determine legal entry requirements.

## Run locally

```bash
npm install
npm run dev
```

## Verify

```bash
npm test
npm run build
```

## Hosting

The application builds to static assets in `dist/` and deploys to GitHub Pages through the repository's verified build workflow. It has no backend, accounts, analytics, or external data services.

See [PROJECT_BRIEF.md](./PROJECT_BRIEF.md) for the product intent, wireframe, requirements, and public-safety boundaries.
