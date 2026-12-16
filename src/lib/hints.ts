import type { Lever, LineResult, ModelInfo, WorkloadLine } from "./types";

interface Row { line: WorkloadLine; result: LineResult }

/** Plain-English reason a lever came out at about $0, so users don't think the tool is broken. */
export function zeroLeverHint(lever: Lever, rows: Row[], catalog: ModelInfo[]): string | null {
  const model = (id: string) => catalog.find((m) => m.id === id);
  const recommended = rows.map((r) => model(r.result.recommendedModelId));
  switch (lever) {
    case "downgrade":
      return "Your current model is already the cheapest one that meets your quality bar.";
    case "caching":
      if (rows.every((r) => r.line.cachedPrefixShare === 0)) return "You entered 0% repeated prefix, so there is nothing to cache.";
      if (recommended.every((m) => m?.cacheReadPerM == null)) return "The recommended model has no cached-input price.";
      return "No caching saving applies with these inputs.";
    case "batch":
      if (rows.every((r) => r.line.batchableShare === 0)) return "No requests were marked as able to wait 24 hours.";
      if (recommended.every((m) => m?.batchMultiplier == null)) return "The recommended model has no batch discount.";
      return "No batch saving applies with these inputs.";
    case "routing":
      return "You are already on the smallest suitable model, or routing would not be cheaper.";
    default:
      return null;
  }
}
