import { ImageResponse } from "next/og";
import { getReport, shareHeadline, usd } from "@/lib/reportStore";

export const alt = "LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(id);
  const headline = report ? shareHeadline(report) : "Find out how much your LLM bill could shrink";
  const sub = report ? `${usd(report.totals.currentMonthly)}/mo today → ${usd(report.totals.optimisedMonthly)}/mo optimised` : "Free LLM cost check";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#312e81", color: "#ffffff" }}>
        <div style={{ fontSize: 32, color: "#c7d2fe" }}>TokenTrim · free LLM cost check</div>
        <div style={{ fontSize: 84, fontWeight: 800, marginTop: 24, lineHeight: 1.1 }}>{headline}</div>
        <div style={{ fontSize: 40, marginTop: 36, color: "#e0e7ff" }}>{sub}</div>
      </div>
    ),
    size,
  );
}
