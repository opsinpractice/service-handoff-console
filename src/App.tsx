import { useEffect, useMemo, useState, type FormEvent } from "react";
import { createDemoState } from "./demoData";
import {
  filterRequests,
  formatDeadline,
  formatSchedule,
  formatTimestamp,
  generateHandoffText,
  handlingResponsibilityLabels,
  itemLabels,
  itemStatusOrder,
  priorityLabels,
  requestOpenItemCount,
  statusLabels,
  summarizeState,
} from "./domain";
import type {
  BriefMode,
  ChecklistItem,
  ConsoleState,
  Filters,
  HandlingStop,
  ItemStatus,
  RequestStatus,
  ServiceRequest,
} from "./types";

const storageKey = "service-handoff-console-v8";
const demoOperators = ["A. Morgan", "D. Chen", "J. Ellis"];

function loadState(): ConsoleState {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved) as ConsoleState;
      if (parsed.version === 8 && parsed.activeOperator && Array.isArray(parsed.requests)) return parsed;
    }
  } catch {
    // A damaged local demo should never prevent the console from loading.
  }
  return createDemoState();
}

function makeId(prefix: string) {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`;
}

function App() {
  const [state, setState] = useState<ConsoleState>(loadState);
  const [selectedId, setSelectedId] = useState(state.requests[0]?.id ?? "");
  const [filters, setFilters] = useState<Filters>({ query: "", status: "all", priority: "all" });
  const [note, setNote] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [briefMode, setBriefMode] = useState<BriefMode>("full");

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(state));
  }, [state]);

  const visibleRequests = useMemo(
    () => filterRequests(state.requests, filters),
    [state.requests, filters],
  );
  const selected = state.requests.find((request) => request.id === selectedId) ?? state.requests[0];
  const summary = useMemo(() => summarizeState(state), [state]);
  const handoff = useMemo(() => generateHandoffText(state, Date.now(), briefMode), [state, briefMode]);

  const updateRequest = (requestId: string, updater: (request: ServiceRequest) => ServiceRequest) => {
    setState((current) => ({
      ...current,
      requests: current.requests.map((request) =>
        request.id === requestId ? updater(request) : request,
      ),
    }));
  };

  const updateStatus = (requestId: string, status: RequestStatus) => {
    const now = new Date().toISOString();
    const actor = state.activeOperator;
    updateRequest(requestId, (request) => ({
      ...request,
      status,
      statusUpdatedAt: now,
      statusUpdatedBy: actor,
      updatedAt: now,
      activity: [
        { id: makeId("status"), at: now, actor, message: `Request status changed to ${statusLabels[status]}.` },
        ...request.activity,
      ],
    }));
  };

  const updateChecklistItemStatus = (
    requestId: string,
    collection: "services" | "documents" | "crewDocuments" | "aircraftDocuments",
    itemId: string,
    status: ItemStatus,
  ) => {
    const now = new Date().toISOString();
    const actor = state.activeOperator;
    updateRequest(requestId, (request) => {
      let previousStatus: ItemStatus | undefined;
      let changedItem: ChecklistItem | undefined;
      const items = request[collection].map((item) => {
        if (item.id !== itemId) return item;
        previousStatus = item.status;
        changedItem = { ...item, status, statusUpdatedAt: now, statusUpdatedBy: actor };
        return changedItem;
      });
      if (!changedItem || previousStatus === status) return request;
      const changed = changedItem as ChecklistItem;
      return {
        ...request,
        [collection]: items,
        updatedAt: now,
        activity: [
          {
            id: makeId("check"),
            at: now,
            actor,
            message: `${changed.label}: ${itemLabels[previousStatus as ItemStatus]} → ${itemLabels[changed.status]}.`,
          },
          ...request.activity,
        ],
      };
    });
  };

  const updateHandlingStatus = (
    requestId: string,
    stopId: string,
    status: ItemStatus,
  ) => {
    const now = new Date().toISOString();
    const actor = state.activeOperator;
    updateRequest(requestId, (request) => {
      const stop = request.handling?.find((item) => item.id === stopId);
      if (!stop || stop.status === status) return request;
      const previousStatus = stop.status;
      return {
        ...request,
        handling: request.handling?.map((item) =>
          item.id === stopId
            ? { ...item, status, statusUpdatedAt: now, statusUpdatedBy: actor }
            : item,
        ),
        updatedAt: now,
        activity: [
          {
            id: makeId("handling"),
            at: now,
            actor,
            message: `${stop.location} handling: ${itemLabels[previousStatus]} → ${itemLabels[status]}.`,
          },
          ...request.activity,
        ],
      };
    });
  };

  const updateHandlingObligationStatus = (
    requestId: string,
    stopId: string,
    itemId: string,
    status: ItemStatus,
  ) => {
    const now = new Date().toISOString();
    const actor = state.activeOperator;
    updateRequest(requestId, (request) => {
      const stop = request.handling?.find((item) => item.id === stopId);
      const obligation = stop?.deskObligations.find((item) => item.id === itemId);
      if (!stop || !obligation || obligation.status === status) return request;
      const previousStatus = obligation.status;
      return {
        ...request,
        handling: request.handling?.map((item) =>
          item.id === stopId
            ? {
                ...item,
                deskObligations: item.deskObligations.map((entry) =>
                  entry.id === itemId
                    ? { ...entry, status, statusUpdatedAt: now, statusUpdatedBy: actor }
                    : entry,
                ),
              }
            : item,
        ),
        updatedAt: now,
        activity: [
          {
            id: makeId("obligation"),
            at: now,
            actor,
            message: `${obligation.label} at ${stop.location}: ${itemLabels[previousStatus]} → ${itemLabels[status]}.`,
          },
          ...request.activity,
        ],
      };
    });
  };

  const addNote = (event: FormEvent) => {
    event.preventDefault();
    const cleanNote = note.trim();
    if (!cleanNote || !selected) return;
    const now = new Date().toISOString();
    const actor = state.activeOperator;
    updateRequest(selected.id, (request) => ({
      ...request,
      updatedAt: now,
      activity: [{ id: makeId("note"), at: now, actor, message: cleanNote }, ...request.activity],
    }));
    setNote("");
  };

  const copyHandoff = async () => {
    try {
      await navigator.clipboard.writeText(handoff);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    window.setTimeout(() => setCopyState("idle"), 2200);
  };

  const downloadHandoff = () => {
    const url = URL.createObjectURL(new Blob([handoff], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = briefMode === "full"
      ? "service-operations-handoff.txt"
      : "service-operations-watch-list.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetDemo = () => {
    if (!window.confirm("Reset every request, note, and status to the original fictional demo data?")) return;
    const nextState = createDemoState();
    setState(nextState);
    setSelectedId(nextState.requests[0]?.id ?? "");
    setFilters({ query: "", status: "all", priority: "all" });
  };

  return (
    <div className="app-shell">
      <header className="masthead">
        <div className="brand-block">
          <div className="brand-mark" aria-hidden="true">
            <span>OPS</span>
            <span>06</span>
          </div>
          <div>
            <p className="eyebrow">Fictional service coordination environment</p>
            <h1>Handoff Console</h1>
          </div>
        </div>
        <div className="shift-block" aria-label="Current shift information">
          <span className="live-dot" aria-hidden="true" />
          <div>
            <strong>Evening desk</strong>
            <span>Local demo · saved in this browser</span>
          </div>
          <label className="operator-switcher">
            <span>Active operator</span>
            <select
              aria-label="Active operator"
              value={state.activeOperator}
              onChange={(event) =>
                setState((current) => ({ ...current, activeOperator: event.target.value }))
              }
            >
              {demoOperators.map((operator) => (
                <option key={operator} value={operator}>{operator}</option>
              ))}
            </select>
          </label>
          <button className="quiet-button" type="button" onClick={resetDemo}>
            Reset demo
          </button>
        </div>
      </header>

      <section className="summary-strip" aria-label="Operations summary">
        <Metric value={summary.active} label="active requests" />
        <Metric value={summary.blocked} label="blocked" tone="alert" />
        <Metric value={summary.dueSoon} label="due within 6 hours" tone="watch" />
        <Metric value={summary.openItems} label="open requirements" />
        <div className="summary-note">
          <span>Shift principle</span>
          <strong>No silent dependencies.</strong>
        </div>
      </section>

      <main id="workspace" className="workspace">
        <section className="queue-panel panel" aria-labelledby="queue-title">
          <div className="panel-heading queue-heading">
            <div>
              <p className="section-index">01 / Request queue</p>
              <h2 id="queue-title">What needs attention</h2>
            </div>
            <span className="count-stamp">{visibleRequests.length} shown</span>
          </div>

          <div className="filters" aria-label="Request filters">
            <label className="search-field">
              <span className="sr-only">Search requests</span>
              <span aria-hidden="true">⌕</span>
              <input
                value={filters.query}
                onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
                placeholder="Client, trip, owner…"
              />
            </label>
            <select
              aria-label="Filter by status"
              value={filters.status}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  status: event.target.value as Filters["status"],
                }))
              }
            >
              <option value="all">All statuses</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <select
              aria-label="Filter by priority"
              value={filters.priority}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  priority: event.target.value as Filters["priority"],
                }))
              }
            >
              <option value="all">All priorities</option>
              {Object.entries(priorityLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div className="request-list">
            {visibleRequests.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                selected={request.id === selected?.id}
                onSelect={() => setSelectedId(request.id)}
              />
            ))}
            {visibleRequests.length === 0 && (
              <div className="empty-state">
                <strong>No requests match those filters.</strong>
                <button
                  type="button"
                  onClick={() => setFilters({ query: "", status: "all", priority: "all" })}
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </section>

        {selected && (
          <section className="detail-panel panel" aria-labelledby="detail-title">
            <div className="panel-heading detail-heading">
              <div>
                <p className="section-index">02 / Active record</p>
                <h2 id="detail-title">{selected.tripCode}</h2>
              </div>
              <span className={`priority-flag priority-${selected.priority}`}>
                {priorityLabels[selected.priority]}
              </span>
            </div>

            <div className="record-identity">
              <p>{selected.client}</p>
              <strong>{selected.location}</strong>
            </div>

            <div className="timing-strip" aria-label="Movement schedule and operational deadline">
              <div>
                <span>Scheduled movement</span>
                <strong>{selected.movement}</strong>
                <time dateTime={selected.movementAt}>{formatSchedule(selected.movementAt)}</time>
              </div>
              <div className="deadline-cell">
                <span>Operational deadline</span>
                <strong>{formatDeadline(selected.dueAt)}</strong>
                <time dateTime={selected.dueAt}>{formatSchedule(selected.dueAt)}</time>
                <small>{selected.dueReason}</small>
              </div>
            </div>

            <div className="record-summary">
              <p>{selected.summary}</p>
              {selected.blocker && (
                <div className="blocker-callout">
                  <span>Current dependency</span>
                  <strong>{selected.blocker}</strong>
                </div>
              )}
              {selected.changeNotice && (
                <div className="change-callout">
                  <span>Material change · recheck required</span>
                  <strong>{selected.changeNotice.summary}</strong>
                  <small>
                    Recorded by {selected.changeNotice.changedBy} · {formatTimestamp(selected.changeNotice.changedAt)}
                  </small>
                </div>
              )}
            </div>

            <div className="record-controls">
              <label>
                <span>Operational state</span>
                <select
                  value={selected.status}
                  onChange={(event) => updateStatus(selected.id, event.target.value as RequestStatus)}
                >
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
                {selected.statusUpdatedAt && selected.statusUpdatedBy && (
                  <small className="status-audit">
                    By {selected.statusUpdatedBy} · {formatTimestamp(selected.statusUpdatedAt)}
                  </small>
                )}
              </label>
              <div>
                <span>Trip owner · unchanged</span>
                <strong>{selected.owner}</strong>
              </div>
              <div>
                <span>Last updated</span>
                <strong>{formatTimestamp(selected.updatedAt)}</strong>
              </div>
            </div>

            {selected.shiftWatch && (
              <section className="shift-watch" aria-labelledby="shift-watch-title">
                <div className="shift-watch-heading">
                  <div>
                    <span>Incoming-shift responsibility</span>
                    <h3 id="shift-watch-title">Active watch</h3>
                  </div>
                  <strong>{selected.shiftWatch.assignedTo}</strong>
                </div>
                <div className="shift-watch-grid">
                  <div>
                    <span>Check / re-request by</span>
                    <time dateTime={selected.shiftWatch.nextCheckAt}>
                      {formatSchedule(selected.shiftWatch.nextCheckAt)}
                    </time>
                  </div>
                  <div>
                    <span>Next action</span>
                    <p>{selected.shiftWatch.instruction}</p>
                  </div>
                </div>
                <p className="ownership-note">
                  The trip owner does not change. The incoming shift takes over monitoring this open dependency.
                </p>
              </section>
            )}

            {selected.handling && selected.handling.length > 0 && (
              <HandlingPlan
                stops={selected.handling}
                onHandlingStatusChange={(stopId, status) =>
                  updateHandlingStatus(selected.id, stopId, status)
                }
                onObligationStatusChange={(stopId, itemId, status) =>
                  updateHandlingObligationStatus(selected.id, stopId, itemId, status)
                }
              />
            )}

            <Checklist
              title="Service confirmations"
              items={selected.services}
              onStatusChange={(itemId, status) =>
                updateChecklistItemStatus(selected.id, "services", itemId, status)
              }
            />
            <Checklist
              title="Trip and entry documentation"
              note="Status tracking only. This demonstration never stores names, document numbers, files, or personal data."
              items={selected.documents}
              onStatusChange={(itemId, status) =>
                updateChecklistItemStatus(selected.id, "documents", itemId, status)
              }
            />
            {selected.crewDocuments.length > 0 && (
              <Checklist
                title="Crew documentation"
                note="Scenario rule paths are shown without retaining crew ages, medical details, certificate numbers, or document files."
                items={selected.crewDocuments}
                onStatusChange={(itemId, status) =>
                  updateChecklistItemStatus(selected.id, "crewDocuments", itemId, status)
                }
              />
            )}
            {selected.aircraftDocuments.length > 0 && (
              <Checklist
                title="Aircraft documentation"
                note="The demo records verification status only; no aircraft certificate numbers or files are retained."
                items={selected.aircraftDocuments}
                onStatusChange={(itemId, status) =>
                  updateChecklistItemStatus(selected.id, "aircraftDocuments", itemId, status)
                }
              />
            )}

            <section className="activity-section" aria-labelledby="activity-title">
              <div className="subsection-heading">
                <h3 id="activity-title">Activity record</h3>
                <span>{selected.activity.length} entries</span>
              </div>
              <form className="note-form" onSubmit={addNote}>
                <label className="sr-only" htmlFor="new-note">Add operational note</label>
                <input
                  id="new-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Record a confirmation, exception, or next action…"
                />
                <button type="submit" disabled={!note.trim()}>Add note</button>
              </form>
              <ol className="timeline">
                {selected.activity.map((entry) => (
                  <li key={entry.id}>
                    <div className="activity-stamp">
                      <time dateTime={entry.at}>{formatTimestamp(entry.at)}</time>
                      <strong>{entry.actor}</strong>
                    </div>
                    <p>{entry.message}</p>
                  </li>
                ))}
              </ol>
            </section>
          </section>
        )}

        <aside className="handoff-panel" aria-labelledby="handoff-title">
          <div className="handoff-paper">
            <div className="paper-heading">
              <div>
                <p className="section-index">03 / Outgoing brief</p>
                <h2 id="handoff-title">Shift handoff</h2>
              </div>
              <span className="paper-clip" aria-hidden="true" />
            </div>
            <p className="paper-intro">
              {briefMode === "full"
                ? "Complete current-state handoff. Trip ownership stays fixed; the active watch passes to the incoming shift."
                : "Exception-only watch list. Confirmed and ready-only work is omitted; changed and open items remain visible."}
            </p>
            <div className="brief-mode-switch" aria-label="Brief type">
              <button
                type="button"
                className={briefMode === "full" ? "is-active" : ""}
                aria-pressed={briefMode === "full"}
                onClick={() => setBriefMode("full")}
              >
                Full handoff
              </button>
              <button
                type="button"
                className={briefMode === "watch" ? "is-active" : ""}
                aria-pressed={briefMode === "watch"}
                onClick={() => setBriefMode("watch")}
              >
                Watch only
              </button>
            </div>
            <pre>{handoff}</pre>
            <div className="paper-actions">
              <button className="primary-button" type="button" onClick={copyHandoff}>
                {copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy unavailable" : "Copy handoff"}
              </button>
              <button className="secondary-button" type="button" onClick={downloadHandoff}>
                Download .txt
              </button>
            </div>
          </div>
        </aside>
      </main>

      <footer className="project-note">
        <div>
          <p className="eyebrow">Method, not mystique</p>
          <h2>Operations judgment made visible.</h2>
        </div>
        <p>
          This portfolio demonstration uses fictional data. The product owner defined the workflows,
          requirements, edge cases, acceptance criteria, and release decisions. AI coding agents assisted
          with software implementation. No employer systems, client information, or proprietary code are included.
        </p>
      </footer>
    </div>
  );
}

function Metric({ value, label, tone = "default" }: { value: number; label: string; tone?: "default" | "alert" | "watch" }) {
  return (
    <div className={`metric metric-${tone}`}>
      <strong>{String(value).padStart(2, "0")}</strong>
      <span>{label}</span>
    </div>
  );
}

function RequestCard({ request, selected, onSelect }: { request: ServiceRequest; selected: boolean; onSelect: () => void }) {
  const openItems = requestOpenItemCount(request);
  return (
    <button
      className={`request-card${selected ? " is-selected" : ""}`}
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
    >
      <span className={`status-rail status-${request.status}`} aria-hidden="true" />
      <span className="request-topline">
        <strong>{request.tripCode}</strong>
        <span className={`status-tag status-${request.status}`}>{statusLabels[request.status]}</span>
      </span>
      <span className="request-client">{request.client}</span>
      <span className="request-location">{request.location}</span>
      <span className="request-schedule">
        {request.movement} · {formatSchedule(request.movementAt)}
      </span>
      <span className="request-meta">
        <span>{formatDeadline(request.dueAt)}</span>
        <span>{openItems} open</span>
      </span>
    </button>
  );
}

function statusGlyph(status: ItemStatus) {
  if (status === "confirmed") return "✓";
  if (status === "requested") return "↗";
  if (status === "missing") return "!";
  if (status === "not_required") return "—";
  return "·";
}

function HandlingPlan({
  stops,
  onHandlingStatusChange,
  onObligationStatusChange,
}: {
  stops: HandlingStop[];
  onHandlingStatusChange: (stopId: string, status: ItemStatus) => void;
  onObligationStatusChange: (stopId: string, itemId: string, status: ItemStatus) => void;
}) {
  return (
    <section className="handling-section" aria-labelledby="handling-plan-title">
      <div className="subsection-heading">
        <h3 id="handling-plan-title">Handling responsibility by stop</h3>
        <span>Ownership + desk filings</span>
      </div>
      <p className="subsection-note">
        Handling ownership and desk obligations are tracked separately. Client-arranged handling may still leave filings with the desk.
      </p>
      <div className="route-track">
        {stops.map((stop, index) => (
          <article className="stop-card" key={stop.id}>
            <div className="stop-sequence" aria-hidden="true">{String(index + 1).padStart(2, "0")}</div>
            <div className="stop-main">
              <div className="stop-heading">
                <div>
                  <strong>{stop.location}</strong>
                  <span>{stop.country} · {stop.phase} · {formatSchedule(stop.scheduledAt)}</span>
                </div>
                <span className={`responsibility-tag responsibility-${stop.responsibility}`}>
                  {handlingResponsibilityLabels[stop.responsibility]}
                </span>
              </div>
              <div className="handler-row">
                <div>
                  <span>Handler</span>
                  <strong>{stop.handler}</strong>
                </div>
                <label className="handling-status-control">
                  <span>Handling status</span>
                  <select
                    value={stop.status}
                    onChange={(event) =>
                      onHandlingStatusChange(stop.id, event.target.value as ItemStatus)
                    }
                    aria-label={`Handling status for ${stop.location}`}
                  >
                    {itemStatusOrder.map((status) => (
                      <option key={status} value={status}>{itemLabels[status]}</option>
                    ))}
                  </select>
                  {stop.statusUpdatedAt && stop.statusUpdatedBy && (
                    <small className="status-audit">
                      By {stop.statusUpdatedBy} · {formatTimestamp(stop.statusUpdatedAt)}
                    </small>
                  )}
                </label>
              </div>
              <p className="stop-note">{stop.note}</p>
              {stop.deskObligations.length > 0 && (
                <div className="obligation-block">
                  <span className="obligation-label">Desk obligations at this stop</span>
                  <ul className="checklist obligation-list">
                    {stop.deskObligations.map((item) => (
                      <li key={item.id}>
                        <div className={`check-control item-${item.status}`}>
                          <span className="check-box" aria-hidden="true">{statusGlyph(item.status)}</span>
                          <span className="check-copy">
                            <strong>{item.label}</strong>
                            {item.detail && <small>{item.detail}</small>}
                            {item.statusUpdatedAt && item.statusUpdatedBy && (
                              <small className="status-audit">
                                {itemLabels[item.status]} by {item.statusUpdatedBy} · {formatTimestamp(item.statusUpdatedAt)}
                              </small>
                            )}
                          </span>
                          <label className="item-status-control">
                            <span className="sr-only">Status for {item.label}</span>
                            <select
                              className="item-status"
                              value={item.status}
                              onChange={(event) =>
                                onObligationStatusChange(
                                  stop.id,
                                  item.id,
                                  event.target.value as ItemStatus,
                                )
                              }
                              aria-label={`Status for ${item.label}`}
                            >
                              {itemStatusOrder.map((status) => (
                                <option key={status} value={status}>{itemLabels[status]}</option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Checklist({
  title,
  note,
  items,
  onStatusChange,
}: {
  title: string;
  note?: string;
  items: ChecklistItem[];
  onStatusChange: (itemId: string, status: ItemStatus) => void;
}) {
  return (
    <section className="checklist-section">
      <div className="subsection-heading">
        <h3>{title}</h3>
        <span>{items.filter((item) => item.status === "confirmed").length}/{items.length} confirmed</span>
      </div>
      {note && <p className="subsection-note">{note}</p>}
      <ul className="checklist">
        {items.map((item) => (
          <li key={item.id}>
            <div className={`check-control item-${item.status}`}>
              <span className="check-box" aria-hidden="true">{statusGlyph(item.status)}</span>
              <span className="check-copy">
                <strong>{item.label}</strong>
                {item.detail && <small>{item.detail}</small>}
                {item.statusUpdatedAt && item.statusUpdatedBy && (
                  <small className="status-audit">
                    {itemLabels[item.status]} by {item.statusUpdatedBy} · {formatTimestamp(item.statusUpdatedAt)}
                  </small>
                )}
              </span>
              <label className="item-status-control">
                <span className="sr-only">Status for {item.label}</span>
                <select
                  className="item-status"
                  value={item.status}
                  onChange={(event) => onStatusChange(item.id, event.target.value as ItemStatus)}
                  aria-label={`Status for ${item.label}`}
                >
                  {itemStatusOrder.map((status) => (
                    <option key={status} value={status}>{itemLabels[status]}</option>
                  ))}
                </select>
              </label>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default App;
