import { randomBytes } from "node:crypto";
import { CATALOG, PRICES_CHECKED_ON } from "./catalog";
import { analyseWorkload } from "./engine";
import type { LineResult, WorkloadLine } from "./types";

export interface ReportPayload {
  pricesCheckedOn: string;
  lines: { line: WorkloadLine; result: LineResult }[];
  totals: { currentMonthly: number; optimisedMonthly: number; monthlySavings: number; annualSavings: number };
}

export const newReportId = (): string => randomBytes(8).toString("base64url");

/** Numbers are always recomputed on the server from validated inputs, never trusted from the browser. */
export function buildReportPayload(lines: WorkloadLine[]): ReportPayload {
  const a = analyseWorkload(CATALOG, lines);
  return {
    pricesCheckedOn: PRICES_CHECKED_ON,
    lines: a.lines,
    totals: { currentMonthly: a.currentMonthly, optimisedMonthly: a.optimisedMonthly, monthlySavings: a.monthlySavings, annualSavings: a.annualSavings },
  };
}
