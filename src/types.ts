export type Priority = "critical" | "high" | "routine";
export type RequestStatus = "blocked" | "changed" | "watch" | "ready" | "confirmed";
export type ItemStatus = "missing" | "pending" | "requested" | "confirmed" | "not_required";
export type HandlingResponsibility = "desk_preferred" | "desk_standard" | "client_arranged";
export type BriefMode = "full" | "watch";

export interface ChecklistItem {
  id: string;
  label: string;
  status: ItemStatus;
  detail?: string;
  statusUpdatedAt?: string;
  statusUpdatedBy?: string;
}

export interface ActivityEntry {
  id: string;
  at: string;
  actor: string;
  message: string;
}

export interface HandlingStop {
  id: string;
  location: string;
  country: string;
  phase: string;
  scheduledAt: string;
  responsibility: HandlingResponsibility;
  handler: string;
  status: ItemStatus;
  statusUpdatedAt?: string;
  statusUpdatedBy?: string;
  note: string;
  deskObligations: ChecklistItem[];
}

export interface ShiftWatch {
  assignedTo: string;
  nextCheckAt: string;
  instruction: string;
}

export interface MaterialChange {
  summary: string;
  changedAt: string;
  changedBy: string;
}

export interface ServiceRequest {
  id: string;
  tripCode: string;
  client: string;
  location: string;
  movement: string;
  movementAt: string;
  dueAt: string;
  dueReason: string;
  priority: Priority;
  status: RequestStatus;
  statusUpdatedAt?: string;
  statusUpdatedBy?: string;
  owner: string;
  shiftWatch?: ShiftWatch;
  changeNotice?: MaterialChange;
  summary: string;
  blocker?: string;
  services: ChecklistItem[];
  documents: ChecklistItem[];
  crewDocuments: ChecklistItem[];
  aircraftDocuments: ChecklistItem[];
  handling?: HandlingStop[];
  activity: ActivityEntry[];
  updatedAt: string;
}

export interface ConsoleState {
  version: 8;
  generatedAt: string;
  activeOperator: string;
  requests: ServiceRequest[];
}

export interface Filters {
  query: string;
  status: RequestStatus | "all";
  priority: Priority | "all";
}
