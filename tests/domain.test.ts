import { describe, expect, it } from "vitest";
import { createDemoState } from "../src/demoData";
import { filterRequests, generateHandoffText, summarizeState } from "../src/domain";

const base = Date.parse("2026-12-06T18:00:00-06:00");

describe("operations domain", () => {
  it("summarizes blocked, near-term, and open work", () => {
    const summary = summarizeState(createDemoState(base), base);
    expect(summary).toEqual({ active: 6, blocked: 2, dueSoon: 3, openItems: 28 });
  });

  it("filters requests across query, status, and priority", () => {
    const state = createDemoState(base);
    const results = filterRequests(state.requests, {
      query: "veridian",
      status: "blocked",
      priority: "high",
    });
    expect(results).toHaveLength(1);
    expect(results[0].tripCode).toBe("VDN-911");
  });

  it("creates a complete handoff that exposes dependencies and includes confirmed records", () => {
    const state = createDemoState(base);
    const handoff = generateHandoffText(state, base);
    expect(handoff).toContain("SERVICE OPERATIONS HANDOFF");
    expect(handoff).toContain("Outgoing operator: A. Morgan");
    expect(handoff).toContain("ATX-604 · CRITICAL · BLOCKED");
    expect(handoff).toContain("Movement: International multi-stop");
    expect(handoff).toContain(
      "Deadline reason: International permit and document readiness cutoff · 5 hours before KTEB departure",
    );
    expect(handoff).toContain("Signed POA and passport confirmations are outstanding");
    expect(handoff).toContain("Trip owner (unchanged): M. Rivera");
    expect(handoff).toContain("Operational status last changed by: A. Morgan");
    expect(handoff).toContain("Incoming-shift watch: Incoming operations shift");
    expect(handoff).toContain("Check / re-request by:");
    expect(handoff).toContain("Still needed:");
    expect(handoff).toContain("Already requested:");
    expect(handoff).toContain("do not duplicate the handler request");
    expect(handoff).toContain("MMUN · Cancún — Arrival");
    expect(handoff).toContain("Client arranging · verify only");
    expect(handoff).toContain("Outbound international APIS submission [Pending action · by A. Morgan");
    expect(handoff).toContain("Mexico landing permit / authorization [Requested · by A. Morgan");
    expect(handoff).toContain("Crew document: ATP / pilot certificate confirmations [Requested · by A. Morgan");
    expect(handoff).toContain("Medical certificate recency · 40+ scenario [Pending action · by A. Morgan");
    expect(handoff).toContain("Medical certificate recency · under-40 scenario [Pending action · by A. Morgan");
    expect(handoff).toContain("Aircraft document: Airworthiness certificate [Requested · by A. Morgan");
    expect(handoff).toContain("Departure GAR submission [Pending action · by A. Morgan");
    expect(handoff).toContain("CDR-804 · ROUTINE · CONFIRMED");
    expect(handoff).toContain("Pending/watch items: None · Fully confirmed");
    expect(handoff).not.toContain("Confirm ownership of every blocked item");
    expect(handoff).toContain("Trip ownership remains unchanged");
    expect(handoff).toContain("Latest: ");
    expect(handoff).toContain("· A. Morgan — Passport confirmations");
  });

  it("creates a watch-only brief with changed and open work but omits ready-only requests", () => {
    const state = createDemoState(base);
    const watchBrief = generateHandoffText(state, base, "watch");

    expect(watchBrief).toContain("SERVICE OPERATIONS WATCH LIST");
    expect(watchBrief).toContain("WATCH REQUESTS: 4");
    expect(watchBrief).toContain("HBR-229 · ROUTINE · CHANGED · RECHECK");
    expect(watchBrief).toContain("Material change: Arrival moved two hours later");
    expect(watchBrief).toContain("Change recorded by: D. Chen");
    expect(watchBrief).toContain("Already requested:");
    expect(watchBrief).not.toContain("MER-305");
    expect(watchBrief).not.toContain("CDR-804");
    expect(watchBrief).toContain("WATCH CLOSE:");
  });
});
