import { Flag } from "lucide-react";
import { useState } from "react";
import { auth } from "../lib/auth";

export function ReportJobButton({ jobId }: { jobId: string }) {
  const [message, setMessage] = useState("");
  const report = async () => {
    const reason = window.prompt("Why are you reporting this job?")?.trim();
    if (!reason) return;
    const details =
      window.prompt("Add optional details for the administrator.")?.trim() ??
      "";
    const session = auth.get();
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.token ?? ""}`,
        },
        body: JSON.stringify({ jobId, reason, details }),
      });
      const raw = await response.text();
      const body = raw ? JSON.parse(raw) : {};
      if (!response.ok)
        throw new Error(body.message || "Unable to send report.");
      setMessage("Report sent to the administrator.");
    } catch (reason) {
      setMessage(
        reason instanceof Error ? reason.message : "Unable to send report.",
      );
    }
  };
  return (
    <span className="report-job-control">
      <button type="button" onClick={report}>
        <Flag size={14} /> Report
      </button>
      {message && <small>{message}</small>}
    </span>
  );
}
