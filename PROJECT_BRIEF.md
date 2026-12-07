# Service Operations Handoff Console

## Product intent

Create a polished, public-safe portfolio demonstration that makes operational judgment visible. The application should show how a coordinator prioritizes time-sensitive work, tracks vendor and documentation dependencies, records exceptions, and gives the next shift a usable handoff.

The demonstration is not presented as an employer system, a recreation of proprietary software, or proof of independent hand-coded programming.

## Audience

- Operations and client-service hiring managers
- Small organizations looking for someone who can coordinate clients while directing AI-assisted software work
- Interviewers who want a concrete work sample instead of a vague claim about “using AI”

## Core scenario

An outgoing coordinator has six active fictional service requests. Two are international: one changes handling ownership between two locations in the same country, while another uses client-arranged handlers but leaves a departure filing with the desk. The user reviews the queue, distinguishes handling ownership from desk obligations, resolves checklist items, records an operational note, changes a request status, and produces a concise shift-handoff brief.

## Experience map

```text
┌───────────────────────────────────────────────────────────────────────────┐
│ Handoff Console                         Evening desk · local demo · Reset │
├───────────────────────────────────────────────────────────────────────────┤
│ 06 active │ 02 blocked │ 03 due ≤6h │ 08 open │ No silent dependencies │
├───────────────────────┬──────────────────────────────┬────────────────────┤
│ 01 / REQUEST QUEUE    │ 02 / ACTIVE RECORD           │ 03 / SHIFT HANDOFF │
│ Search + filters      │ Client, place, deadline      │ Live paper brief   │
│                       │                              │                    │
│ [Blocked] AUR-482     │ Current dependency           │ Priority items     │
│ [Watch]   NST-117     │ Status + owner + update      │ Owners + blockers  │
│ [Ready]   MER-305     │                              │ Open requirements  │
│ [Done]    CDR-804     │ Service checklist            │ Latest actions     │
│ [Watch]   HBR-229     │ Document checklist           │                    │
│ [Blocked] PLS-911     │ Activity log + add note      │ Copy / Download    │
└───────────────────────┴──────────────────────────────┴────────────────────┘
```

On narrower screens the three regions stack in workflow order: queue, record, handoff.

## Functional requirements

1. Show a prioritized request queue with a fictional movement date/time and a separately reasoned operational deadline.
2. Search by client, trip code, owner, location, or summary.
3. Filter by operational status and priority.
4. View one request with its scheduled arrival/departure, deadline reason, current dependency, fixed trip owner, incoming-shift watch, services, trip documents, crew documents, aircraft documents, and activity.
5. Track each service and documentation requirement through Missing info, Pending action, Requested, Confirmed, or Not required.
6. Track handling responsibility independently at every stop: desk-arranged, desk-arranged preferred handler, or client-arranged.
7. Preserve desk-owned obligations such as fictional landing-permit, APIS, or departure-GAR workflows even when the client arranges handling.
8. Keep trip/entry, crew, and aircraft document groups separate so omissions are visible at a glance.
9. Change a request’s operational state and automatically record that change.
10. Add a timestamped operational note.
11. Generate a live handoff from current request state.
12. Copy or download the generated handoff.
13. Persist changes only in the current browser.
14. Restore the original fictional dataset with a clearly labeled reset action.
15. Keep the trip owner fixed while assigning the incoming shift a concrete monitoring instruction and check/re-request time.
16. Attribute every request-status change, checklist transition, handling update, and operational note to the active fictional operator and timestamp it in Zulu time.
17. Generate either a complete current-state handoff or a watch-only brief limited to changed requests and missing, pending, or already-requested work.
18. Treat material passenger, schedule, or location changes as a request-level Changed · recheck exception with a plain-language notice, actor, and timestamp; do not erase the separate lifecycle state of affected checklist items.

## Privacy and public-safety boundaries

- Every client, trip, contact, and operational event is fictional.
- No employer interface, wording, data, workflow export, or source code is reproduced.
- No analytics, external database, authentication, tracking, API key, or backend is used.
- Browser storage contains demo state only.
- Passport, visa, POA, ATP/pilot certificate, medical certificate, aircraft certificate, landing-permit, APIS, and GAR examples store status labels only—never names, ages, numbers, document images, medical details, or filing data.
- The medical-certificate demo shows separate fictional six-month (40+) and twelve-month (under-40) scenario paths without retaining anyone’s age.
- The demo tracks that an authoritative requirements review occurred; it does not determine current legal or entry requirements.
- The complete private résumé is not part of the repository.
- All unrelated private applications and infrastructure remain outside the project.

## Role disclosure

> The product owner defined the operational workflows, requirements, edge cases, acceptance criteria, and release decisions. AI coding agents assisted with software implementation.

## Acceptance criteria

- The application loads with six coherent fictional requests and no network dependency after assets are served.
- Every interactive control is keyboard reachable and has an accessible label.
- Queue filters can be combined and cleared.
- Requirement-status changes immediately update the activity history and handoff.
- A requested item remains visibly marked Requested in both the active record and generated handoff so another operator does not duplicate outreach.
- A client-arranged handler remains visually distinct from desk-owned filings and verification work at the same stop.
- Every deadline is paired with the fictional arrival/departure it protects and a plain-language reason for the cutoff.
- Schedules, deadlines, checkpoints, and activity timestamps are displayed in UTC/Zulu time.
- The handoff distinguishes the unchanged trip owner from the incoming shift responsible for monitoring each active watch.
- Every active watch states what is still needed, what was already requested, the next action, and the check/re-request time.
- Every status shown in the record and handoff identifies who last changed it and when; the activity record identifies the actor on every entry.
- Watch-only mode excludes confirmed requests and ready requests with no open work while retaining blocked, changed, attention, missing, pending, and requested work.
- A material change remains visible until the request is reviewed and moved to its next operational state.
- Multi-stop requests show a fictional scheduled date/time for each location.
- Refreshing preserves the user’s demo changes.
- Reset restores a newly timed dataset.
- Full handoff includes every active request, including confirmed requests with an explicit “Pending/watch items: None · Fully confirmed” line; Watch only suppresses confirmed requests.
- The interface remains usable at 360px, 768px, 1280px, and 1440px viewport widths.
- Reduced-motion preferences are respected.
- Unit tests cover summary, filtering, and handoff-domain behavior.
- Production build and tests pass before publication.

## Initial release boundary

The first public release intentionally excludes authentication, multiple users, real client data, backend storage, email delivery, PDF generation, and integrations. Those features would obscure the work sample’s actual purpose and create unnecessary privacy or hosting risk.
