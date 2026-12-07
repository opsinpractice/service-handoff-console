import type {
  BriefMode,
  ConsoleState,
  Filters,
  HandlingResponsibility,
  ItemStatus,
  Priority,
  RequestStatus,
  ServiceRequest,
} from "./types";

export const statusLabels: Record<RequestStatus, string> = {
  blocked: "Blocked",
  changed: "Changed · recheck",
  watch: "Needs attention",
  ready: "Ready",
  confirmed: "Confirmed",
};

export const priorityLabels: Record<Priority, string> = {
  critical: "Critical",
  high: "High",
  routine: "Routine",
};

export const itemLabels: Record<ItemStatus, string> = {
  missing: "Missing info",
  pending: "Pending action",
  requested: "Requested",
  confirmed: "Confirmed",
  not_required: "Not required",
};

export const handlingResponsibilityLabels: Record<HandlingResponsibility, string> = {
  desk_preferred: "Desk arranging · preferred handler",
  desk_standard: "Desk arranging",
  client_arranged: "Client arranging · verify only",
};

export const itemStatusOrder: ItemStatus[] = [
  "missing",
  "pending",
  "requested",
  "confirmed",
  "not_required",
];

export function isOpenItem(status: ItemStatus) {
  return status !== "confirmed" && status !== "not_required";
}

export function requestOpenItemCount(request: ServiceRequest) {
  const directItems = [
    ...request.services,
    ...request.documents,
    ...request.crewDocuments,
    ...request.aircraftDocuments,
    ...(request.handling ?? []),
  ];
  const stopObligations = (request.handling ?? []).flatMap((stop) => stop.deskObligations);
  return [...directItems, ...stopObligations].filter((item) => isOpenItem(item.status)).length;
}

const priorityWeight: Record<Priority, number> = {
  critical: 0,
  high: 1,
  routine: 2,
};

export function sortRequests(requests: ServiceRequest[]) {
  return [...requests].sort((a, b) => {
    const priorityDifference = priorityWeight[a.priority] - priorityWeight[b.priority];
    return priorityDifference || new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
  });
}

export function filterRequests(requests: ServiceRequest[], filters: Filters) {
  const query = filters.query.trim().toLocaleLowerCase();
  return sortRequests(
    requests.filter((request) => {
      const matchesQuery =
        !query ||
        [
          request.tripCode,
          request.client,
          request.location,
          request.owner,
          request.summary,
          ...(request.handling ?? []).flatMap((stop) => [stop.location, stop.country, stop.handler]),
        ]
          .join(" ")
          .toLocaleLowerCase()
          .includes(query);
      const matchesStatus = filters.status === "all" || request.status === filters.status;
      const matchesPriority = filters.priority === "all" || request.priority === filters.priority;
      return matchesQuery && matchesStatus && matchesPriority;
    }),
  );
}

export function summarizeState(state: ConsoleState, now = Date.now()) {
  const dueSoonThreshold = now + 6 * 60 * 60 * 1000;
  const requests = state.requests;
  return {
    active: requests.length,
    blocked: requests.filter((request) => request.status === "blocked").length,
    dueSoon: requests.filter((request) => new Date(request.dueAt).getTime() <= dueSoonThreshold).length,
    openItems: requests.reduce((total, request) => total + requestOpenItemCount(request), 0),
  };
}

export function hoursUntil(iso: string, now = Date.now()) {
  return (new Date(iso).getTime() - now) / (60 * 60 * 1000);
}

export function formatDeadline(iso: string, now = Date.now()) {
  const due = new Date(iso);
  const hours = hoursUntil(iso, now);
  const time = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(due);
  const day = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(due);
  const zuluTime = `${time.replace(":", "")}Z`;

  if (hours < 0) return `Overdue · ${day} ${zuluTime}`;
  if (hours < 1) return `Due in ${Math.max(1, Math.round(hours * 60))} min · ${zuluTime}`;
  if (hours < 24) return `Due in ${Math.round(hours)} hr · ${zuluTime}`;
  return `${day} · ${zuluTime}`;
}

export function formatSchedule(iso: string) {
  const formatted = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(new Date(iso));
  return formatted.replace(/, (\d{2}):(\d{2})$/, " · $1$2Z");
}

export function formatTimestamp(iso: string) {
  const formatted = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(new Date(iso));
  return formatted.replace(/, (\d{2}):(\d{2})$/, " · $1$2Z");
}

function auditSuffix(item: { statusUpdatedAt?: string; statusUpdatedBy?: string }) {
  if (!item.statusUpdatedAt || !item.statusUpdatedBy) return "";
  return ` · by ${item.statusUpdatedBy} · ${formatTimestamp(item.statusUpdatedAt)}`;
}

export function generateHandoffText(
  state: ConsoleState,
  now = Date.now(),
  mode: BriefMode = "full",
) {
  const summary = summarizeState(state, now);
  const generated = formatTimestamp(new Date(now).toISOString());
  const priorityRequests = sortRequests(state.requests).filter(
    (request) =>
      mode === "full" ||
      (request.status !== "confirmed" &&
        (
        request.status === "blocked" ||
        request.status === "changed" ||
        request.status === "watch" ||
        requestOpenItemCount(request) > 0)),
  );

  const lines = [
    mode === "full" ? "SERVICE OPERATIONS HANDOFF" : "SERVICE OPERATIONS WATCH LIST",
    `Generated ${generated}`,
    `Outgoing operator: ${state.activeOperator}`,
    "",
    `${mode === "full" ? `ACTIVE: ${summary.active}` : `WATCH REQUESTS: ${priorityRequests.length}`} · BLOCKED: ${summary.blocked} · DUE ≤6H: ${summary.dueSoon} · OPEN ITEMS: ${summary.openItems}`,
    "",
    ...priorityRequests.flatMap((request) => {
      const trackedItems = [
        ...request.services.map((item) => ({ ...item, category: "Service" })),
        ...request.documents.map((item) => ({ ...item, category: "Trip document" })),
        ...request.crewDocuments.map((item) => ({ ...item, category: "Crew document" })),
        ...request.aircraftDocuments.map((item) => ({ ...item, category: "Aircraft document" })),
        ...(request.handling ?? []).flatMap((stop) =>
          stop.deskObligations.map((item) => ({
            ...item,
            category: `Desk obligation · ${stop.location}`,
          })),
        ),
      ];
      const stillNeeded = trackedItems
        .filter((item) => item.status === "missing" || item.status === "pending")
        .map((item) => `${item.category}: ${item.label} [${itemLabels[item.status]}${auditSuffix(item)}]`)
        .join(", ");
      const alreadyRequested = trackedItems
        .filter((item) => item.status === "requested")
        .map((item) => `${item.category}: ${item.label} [${itemLabels[item.status]}${auditSuffix(item)}]`)
        .join(", ");
      const relevantStops = (request.handling ?? []).filter(
        (stop) =>
          mode === "full" ||
          isOpenItem(stop.status) ||
          stop.deskObligations.some((item) => isOpenItem(item.status)),
      );
      const handlingPlan = relevantStops
        .map(
          (stop) => {
            const obligations = stop.deskObligations
              .filter((item) => mode === "full" || isOpenItem(item.status))
              .map((item) => `${item.label} [${itemLabels[item.status]}${auditSuffix(item)}]`)
              .join(", ");
            return `${stop.location} — ${stop.phase} ${formatSchedule(stop.scheduledAt)} — ${handlingResponsibilityLabels[stop.responsibility]} — Handling ${itemLabels[stop.status]}${auditSuffix(stop)}${
              obligations ? ` — Desk obligations: ${obligations}` : ""
            }`;
          },
        )
        .join("; ");
      return [
        `${request.tripCode} · ${priorityLabels[request.priority].toUpperCase()} · ${statusLabels[request.status].toUpperCase()}`,
        `${request.client} · ${request.location}`,
        `Movement: ${request.movement} · ${formatSchedule(request.movementAt)}`,
        `Deadline: ${formatDeadline(request.dueAt, now)} · ${formatSchedule(request.dueAt)}`,
        `Deadline reason: ${request.dueReason}`,
        `Trip owner (unchanged): ${request.owner}`,
        ...(request.statusUpdatedAt && request.statusUpdatedBy
          ? [`Operational status last changed by: ${request.statusUpdatedBy} · ${formatTimestamp(request.statusUpdatedAt)}`]
          : []),
        ...(request.changeNotice
          ? [
              `Material change: ${request.changeNotice.summary}`,
              `Change recorded by: ${request.changeNotice.changedBy} · ${formatTimestamp(request.changeNotice.changedAt)}`,
            ]
          : []),
        ...(request.shiftWatch
          ? [
              `Incoming-shift watch: ${request.shiftWatch.assignedTo}`,
              `Check / re-request by: ${formatSchedule(request.shiftWatch.nextCheckAt)}`,
              `Next action: ${request.shiftWatch.instruction}`,
            ]
          : []),
        request.blocker ? `Blocker: ${request.blocker}` : "Blocker: None",
        ...(handlingPlan ? [`Handling: ${handlingPlan}`] : []),
        `Still needed: ${stillNeeded || "None"}`,
        `Already requested: ${alreadyRequested || "None"}`,
        ...(requestOpenItemCount(request) === 0
          ? [
              request.status === "confirmed"
                ? "Pending/watch items: None · Fully confirmed"
                : "Pending/watch items: None",
            ]
          : []),
        `Latest: ${
          request.activity[0]
            ? `${formatTimestamp(request.activity[0].at)} · ${request.activity[0].actor} — ${request.activity[0].message}`
            : "No activity recorded"
        }`,
        "",
      ];
    }),
    mode === "full"
      ? "SHIFT CLOSE: Trip ownership remains unchanged. Incoming shift monitors each active watch and follows its listed check / re-request time."
      : "WATCH CLOSE: Review every changed request and monitor every missing, pending, or already-requested item through its next checkpoint.",
  ];

  return lines.join("\n").trim();
}
