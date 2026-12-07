import type { ConsoleState, ServiceRequest } from "./types";

const hour = 60 * 60 * 1000;

const isoFrom = (base: number, offsetHours: number) =>
  new Date(base + offsetHours * hour).toISOString();

export function createDemoState(base = Date.now()): ConsoleState {
  const requests: ServiceRequest[] = [
    {
      id: "req-atlas-604",
      tripCode: "ATX-604",
      client: "Atlas Research Charter",
      location: "KTEB → MMTO → MMUN",
      movement: "International multi-stop",
      movementAt: isoFrom(base, 7.1),
      dueAt: isoFrom(base, 2.1),
      dueReason: "International permit and document readiness cutoff · 5 hours before KTEB departure",
      priority: "critical",
      status: "blocked",
      owner: "M. Rivera",
      shiftWatch: {
        assignedTo: "Incoming operations shift",
        nextCheckAt: isoFrom(base, 1.1),
        instruction: "Monitor for the requested passport confirmations and signed POA. If neither is received by this checkpoint, re-request before departure; do not duplicate the handler request.",
      },
      summary: "Mexico multi-stop with mixed handling ownership and entry-document coordination.",
      blocker: "Signed POA and passport confirmations are outstanding for the desk-arranged MMTO handler.",
      services: [
        { id: "svc-a1", label: "International service brief", status: "confirmed", detail: "Mixed ownership noted by stop" },
        { id: "svc-a2", label: "Customs coordination review", status: "requested", detail: "Sent to handling desk for confirmation" },
        { id: "svc-a3", label: "MMTO crew transportation", status: "requested", detail: "Preferred handler quoting transport" },
      ],
      documents: [
        { id: "doc-a2", label: "Visa / entry-clearance review", status: "pending", detail: "Verify against current authoritative requirements" },
        { id: "doc-a3", label: "Signed POA for MMTO handler", status: "requested", detail: "Requested from authorized client contact" },
        { id: "doc-a4", label: "General declaration package", status: "confirmed" },
      ],
      crewDocuments: [
        { id: "crew-a1", label: "Crew passport validity confirmations", status: "requested", detail: "Status only — no names, numbers, or copies retained" },
        { id: "crew-a2", label: "ATP / pilot certificate confirmations", status: "requested", detail: "Verify current certificates for assigned crew" },
        { id: "crew-a3", label: "Medical certificate recency · 40+ scenario", status: "pending", detail: "Scenario threshold: 6 months; verify currently applicable requirement" },
        { id: "crew-a4", label: "Medical certificate recency · under-40 scenario", status: "pending", detail: "Scenario threshold: 12 months; verify currently applicable requirement" },
      ],
      aircraftDocuments: [
        { id: "air-a1", label: "Aircraft registration certificate", status: "confirmed" },
        { id: "air-a2", label: "Airworthiness certificate", status: "requested", detail: "Status only — no certificate number or file retained" },
        { id: "air-a3", label: "Insurance coverage confirmation", status: "requested", detail: "Scenario document requirement" },
      ],
      handling: [
        {
          id: "handle-a1",
          location: "KTEB · Teterboro",
          country: "United States",
          phase: "Departure",
          scheduledAt: isoFrom(base, 7.1),
          responsibility: "desk_standard",
          handler: "Departure handler",
          status: "confirmed",
          note: "Desk-arranged departure handling is complete.",
          deskObligations: [
            {
              id: "ob-a1",
              label: "Outbound international APIS submission",
              status: "pending",
              detail: "Awaiting final passenger-data verification",
            },
          ],
        },
        {
          id: "handle-a2",
          location: "MMTO · Toluca",
          country: "Mexico",
          phase: "Arrival / turn",
          scheduledAt: isoFrom(base, 11.9),
          responsibility: "desk_preferred",
          handler: "Sierra Handling (fictional)",
          status: "requested",
          note: "Client asked the desk to arrange this preferred handler.",
          deskObligations: [
            {
              id: "ob-a5",
              label: "Mexico landing permit / authorization",
              status: "requested",
              detail: "Scenario requirement; verify current applicability and authority",
            },
            {
              id: "ob-a2",
              label: "POA delivery to preferred handler",
              status: "requested",
              detail: "Send after authorized signature is received",
            },
          ],
        },
        {
          id: "handle-a3",
          location: "MMUN · Cancún",
          country: "Mexico",
          phase: "Arrival",
          scheduledAt: isoFrom(base, 17.3),
          responsibility: "client_arranged",
          handler: "Client-selected handler",
          status: "requested",
          note: "Client owns the booking; desk requested confirmation only.",
          deskObligations: [
            {
              id: "ob-a3",
              label: "Client handler confirmation",
              status: "requested",
              detail: "Verify only — do not create a second booking",
            },
            {
              id: "ob-a4",
              label: "Return international APIS submission",
              status: "pending",
              detail: "Desk-owned filing despite client-arranged handling",
            },
          ],
        },
      ],
      activity: [
        { id: "act-a3", at: isoFrom(base, -0.2), actor: "A. Morgan", message: "Passport confirmations, entry review, and MMTO POA requested." },
        { id: "act-a2", at: isoFrom(base, -0.55), actor: "D. Chen", message: "Client confirmed they will arrange MMUN handling directly." },
        { id: "act-a1", at: isoFrom(base, -0.9), actor: "D. Chen", message: "Client requested preferred handler Sierra Handling for MMTO." },
      ],
      updatedAt: isoFrom(base, -0.2),
    },
    {
      id: "req-northstar-117",
      tripCode: "NST-117",
      client: "Northstar Field Services",
      location: "KDAL · Dallas Love",
      movement: "Departure",
      movementAt: isoFrom(base, 4.3),
      dueAt: isoFrom(base, 2.8),
      dueReason: "Written fuel-release cutoff · 90 minutes before departure",
      priority: "high",
      status: "watch",
      owner: "T. Brooks",
      shiftWatch: {
        assignedTo: "Incoming operations shift",
        nextCheckAt: isoFrom(base, 1.6),
        instruction: "Watch for the written fuel release. Follow up with the fuel desk at the checkpoint if the email has not arrived.",
      },
      summary: "Departure package awaiting final fuel release confirmation.",
      blocker: "Fuel release received verbally; written confirmation remains outstanding.",
      services: [
        { id: "svc-n1", label: "Fuel release", status: "requested", detail: "Written confirmation requested at 16:08" },
        { id: "svc-n2", label: "Crew transportation", status: "confirmed" },
        { id: "svc-n3", label: "Cabin supplies", status: "confirmed" },
      ],
      documents: [
        { id: "doc-n1", label: "Service confirmation", status: "requested", detail: "Follow-up sent to fuel desk" },
        { id: "doc-n2", label: "Departure brief", status: "confirmed" },
      ],
      crewDocuments: [],
      aircraftDocuments: [],
      activity: [
        { id: "act-n2", at: isoFrom(base, -0.55), actor: "A. Morgan", message: "Fuel desk confirmed service verbally; email requested." },
        { id: "act-n1", at: isoFrom(base, -1.1), actor: "D. Chen", message: "Crew transport pickup advanced by 20 minutes." },
      ],
      updatedAt: isoFrom(base, -0.55),
    },
    {
      id: "req-meridian-305",
      tripCode: "MER-305",
      client: "Meridian Health Transit",
      location: "KMSY · New Orleans",
      movement: "Arrival",
      movementAt: isoFrom(base, 6.5),
      dueAt: isoFrom(base, 5.5),
      dueReason: "Passenger-assistance readiness cutoff · 1 hour before arrival",
      priority: "high",
      status: "ready",
      owner: "S. Patel",
      shiftWatch: {
        assignedTo: "Incoming operations shift",
        nextCheckAt: isoFrom(base, 4.5),
        instruction: "Monitor for any schedule change and reconfirm the accessible vehicle one hour before arrival.",
      },
      summary: "Accessibility transport and quiet-room coordination complete.",
      services: [
        { id: "svc-m1", label: "Accessible transport", status: "confirmed", detail: "Lift-equipped vehicle assigned" },
        { id: "svc-m2", label: "Quiet room", status: "confirmed" },
        { id: "svc-m3", label: "Arrival handling", status: "confirmed" },
      ],
      documents: [
        { id: "doc-m1", label: "Passenger assistance note", status: "confirmed" },
        { id: "doc-m2", label: "Vendor contact sheet", status: "confirmed" },
      ],
      crewDocuments: [],
      aircraftDocuments: [],
      activity: [
        { id: "act-m2", at: isoFrom(base, -0.9), actor: "A. Morgan", message: "All service confirmations received and cross-checked." },
        { id: "act-m1", at: isoFrom(base, -1.8), actor: "J. Ellis", message: "Accessibility requirements reviewed with transport lead." },
      ],
      updatedAt: isoFrom(base, -0.9),
    },
    {
      id: "req-cinder-804",
      tripCode: "CDR-804",
      client: "Cinder Ridge Energy",
      location: "KABQ · Albuquerque",
      movement: "Departure",
      movementAt: isoFrom(base, 11.25),
      dueAt: isoFrom(base, 9.25),
      dueReason: "Vendor reconfirmation cutoff · 2 hours before departure",
      priority: "routine",
      status: "confirmed",
      owner: "M. Rivera",
      summary: "Standard departure services confirmed; no open dependencies.",
      services: [
        { id: "svc-c1", label: "Crew transportation", status: "confirmed" },
        { id: "svc-c2", label: "Catering", status: "confirmed" },
        { id: "svc-c3", label: "Ground handling", status: "confirmed" },
      ],
      documents: [
        { id: "doc-c1", label: "Departure brief", status: "confirmed" },
      ],
      crewDocuments: [],
      aircraftDocuments: [],
      activity: [
        { id: "act-c1", at: isoFrom(base, -2.2), actor: "J. Ellis", message: "Final confirmations attached; request closed to monitoring." },
      ],
      updatedAt: isoFrom(base, -2.2),
    },
    {
      id: "req-harbor-229",
      tripCode: "HBR-229",
      client: "Harborline Engineering",
      location: "KCHS · Charleston",
      movement: "Arrival",
      movementAt: isoFrom(base, 20),
      dueAt: isoFrom(base, 14),
      dueReason: "Hotel-extension cancellation cutoff · 6 hours before arrival",
      priority: "routine",
      status: "changed",
      owner: "T. Brooks",
      shiftWatch: {
        assignedTo: "Incoming operations shift",
        nextCheckAt: isoFrom(base, 8),
        instruction: "Watch for client rate approval. If it remains outstanding, follow up before the hotel cancellation cutoff.",
      },
      changeNotice: {
        summary: "Arrival moved two hours later. Revalidate the hotel extension, transport timing, and cancellation cutoff before treating prior confirmations as current.",
        changedAt: isoFrom(base, -1.2),
        changedBy: "D. Chen",
      },
      summary: "Hotel extension requested after a schedule change.",
      blocker: "Hotel has availability but revised rate approval is pending.",
      services: [
        { id: "svc-h1", label: "Hotel extension", status: "requested", detail: "Vendor holding rooms at revised rate" },
        { id: "svc-h2", label: "Ground transportation", status: "confirmed" },
      ],
      documents: [
        { id: "doc-h1", label: "Rate approval", status: "requested", detail: "Approval request sent to client" },
        { id: "doc-h2", label: "Schedule revision", status: "confirmed" },
      ],
      crewDocuments: [],
      aircraftDocuments: [],
      activity: [
        { id: "act-h2", at: isoFrom(base, -1.2), actor: "D. Chen", message: "Arrival moved two hours later; change review opened for hotel and transport." },
        { id: "act-h1", at: isoFrom(base, -1.5), actor: "D. Chen", message: "Hotel confirmed two rooms remain available at revised rate." },
      ],
      updatedAt: isoFrom(base, -1.2),
    },
    {
      id: "req-veridian-911",
      tripCode: "VDN-911",
      client: "Veridian Technical Response",
      location: "EGKB → LFPB",
      movement: "International departure",
      movementAt: isoFrom(base, 27),
      dueAt: isoFrom(base, 21),
      dueReason: "Fictional departure-GAR readiness cutoff · 6 hours before EGKB departure",
      priority: "high",
      status: "blocked",
      owner: "S. Patel",
      shiftWatch: {
        assignedTo: "Incoming operations shift",
        nextCheckAt: isoFrom(base, 17),
        instruction: "Monitor for final passenger details and passport confirmations. If still missing at the checkpoint, re-request before the GAR readiness cutoff; do not duplicate either client-arranged handler request.",
      },
      summary: "Client-arranged handling with desk-owned departure filing requirements.",
      blocker: "Final passenger details are missing, preventing completion of the departure GAR.",
      services: [
        { id: "svc-v1", label: "International service brief", status: "confirmed" },
        { id: "svc-v2", label: "Entry-requirement source review", status: "requested", detail: "Authoritative confirmation requested" },
      ],
      documents: [
        { id: "doc-v1", label: "Final passenger details", status: "missing", detail: "Status only — no personal data retained" },
        { id: "doc-v2", label: "Passport validity confirmations", status: "requested", detail: "No document numbers or copies retained" },
      ],
      crewDocuments: [],
      aircraftDocuments: [],
      handling: [
        {
          id: "handle-v1",
          location: "EGKB · Biggin Hill",
          country: "United Kingdom",
          phase: "Departure",
          scheduledAt: isoFrom(base, 27),
          responsibility: "client_arranged",
          handler: "Client-selected UK handler",
          status: "requested",
          note: "Client owns handling; desk must not duplicate the booking.",
          deskObligations: [
            {
              id: "ob-v1",
              label: "Departure GAR submission",
              status: "pending",
              detail: "Desk-owned filing; blocked by missing passenger details",
            },
          ],
        },
        {
          id: "handle-v2",
          location: "LFPB · Paris–Le Bourget",
          country: "France",
          phase: "Arrival",
          scheduledAt: isoFrom(base, 29.1),
          responsibility: "client_arranged",
          handler: "Client-selected France handler",
          status: "requested",
          note: "Desk verifies confirmation and requirements but does not book handling.",
          deskObligations: [
            {
              id: "ob-v2",
              label: "Client handler confirmation",
              status: "requested",
              detail: "Verify only — no duplicate handler request",
            },
          ],
        },
      ],
      activity: [
        { id: "act-v2", at: isoFrom(base, -0.4), actor: "A. Morgan", message: "Passenger details requested for desk-owned departure GAR submission." },
        { id: "act-v1", at: isoFrom(base, -0.8), actor: "J. Ellis", message: "Client confirmed they will arrange handling at both EGKB and LFPB." },
      ],
      updatedAt: isoFrom(base, -0.4),
    },
  ];

  for (const request of requests) {
    const latest = request.activity[0];
    const statusUpdatedAt = latest?.at ?? request.updatedAt;
    const statusUpdatedBy = latest?.actor ?? "Demo setup";
    request.statusUpdatedAt = statusUpdatedAt;
    request.statusUpdatedBy = statusUpdatedBy;

    const directItems = [
      ...request.services,
      ...request.documents,
      ...request.crewDocuments,
      ...request.aircraftDocuments,
    ];
    for (const item of directItems) {
      item.statusUpdatedAt = statusUpdatedAt;
      item.statusUpdatedBy = statusUpdatedBy;
    }

    for (const stop of request.handling ?? []) {
      stop.statusUpdatedAt = statusUpdatedAt;
      stop.statusUpdatedBy = statusUpdatedBy;
      for (const obligation of stop.deskObligations) {
        obligation.statusUpdatedAt = statusUpdatedAt;
        obligation.statusUpdatedBy = statusUpdatedBy;
      }
    }
  }

  return {
    version: 8,
    generatedAt: new Date(base).toISOString(),
    activeOperator: "A. Morgan",
    requests,
  };
}
