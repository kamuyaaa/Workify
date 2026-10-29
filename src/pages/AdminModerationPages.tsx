import { useEffect, useState } from "react";
import { BriefcaseBusiness, Flag, ShieldCheck } from "lucide-react";
import { AdminSidebar } from "../components/AdminSidebar";
import { auth } from "../lib/auth";

type Job = {
  id: string;
  title: string;
  category: string;
  budget: number;
  status: string;
  client: { name: string; email: string };
  _count: { applications: number };
};
type Report = {
  id: string;
  reason: string;
  details?: string | null;
  status: string;
  reporter: { name: string; email: string; role: string };
  job?: {
    id: string;
    title: string;
    status: string;
    client: { name: string; email: string };
  } | null;
};

async function request(path: string, options: RequestInit = {}) {
  const session = auth.get();
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session?.token ?? ""}`,
      ...options.headers,
    },
  });
  const raw = await response.text();
  let body: any = {};
  try {
    body = raw ? JSON.parse(raw) : {};
  } catch {
    throw new Error(
      "The Workify API returned an invalid response. Restart the project with npm run dev.",
    );
  }
  if (!response.ok)
    throw new Error(body.message || "Unable to complete that action.");
  return body;
}

export function AdminJobModerationPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [error, setError] = useState("");
  const load = () =>
    request("/api/admin/jobs")
      .then((body) => setJobs(body.jobs))
      .catch((reason) => setError(reason.message));
  useEffect(() => {
    void load();
  }, []);
  const update = async (jobId: string, status: string) => {
    try {
      await request(`/api/admin/jobs/${jobId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      load();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Unable to update job.",
      );
    }
  };
  return (
    <div className="admin-shell">
      <AdminSidebar />
      <main className="admin-workspace moderation-page">
        <header>
          <div>
            <span className="eyebrow">
              <ShieldCheck size={14} /> Job moderation
            </span>
            <h1>Review job posts</h1>
            <p>
              Approve client posts to make them visible to workers, or
              close/reject unsuitable listings.
            </p>
          </div>
          <span className="admin-member-total">
            <BriefcaseBusiness size={18} /> {jobs.length} jobs
          </span>
        </header>
        <section className="admin-table">
          <div className="admin-table-heading">
            <div>
              <h2>Job review queue</h2>
              <p>All actions update the live PostgreSQL job status.</p>
            </div>
          </div>
          {error && <p className="admin-users-error">{error}</p>}
          <div className="moderation-list">
            {jobs.map((job) => (
              <article key={job.id}>
                <span className="admin-row-icon role-client">
                  <BriefcaseBusiness size={18} />
                </span>
                <div>
                  <b>{job.title}</b>
                  <small>
                    {job.client.name} · {job.category} · KSh{" "}
                    {job.budget.toLocaleString()} · {job._count.applications}{" "}
                    applications
                  </small>
                </div>
                <em>{job.status.replaceAll("_", " ")}</em>
                <div className="moderation-actions">
                  {job.status === "PENDING_REVIEW" && (
                    <button
                      type="button"
                      className="approve"
                      onClick={() => update(job.id, "OPEN")}
                    >
                      Approve
                    </button>
                  )}
                  {job.status === "OPEN" && (
                    <button
                      type="button"
                      onClick={() => update(job.id, "CLOSED")}
                    >
                      Close
                    </button>
                  )}
                  {!["CANCELLED", "CLOSED"].includes(job.status) && (
                    <button
                      type="button"
                      className="reject"
                      onClick={() => update(job.id, "CANCELLED")}
                    >
                      Reject
                    </button>
                  )}
                  {["CANCELLED", "CLOSED"].includes(job.status) && (
                    <button
                      type="button"
                      onClick={() => update(job.id, "PENDING_REVIEW")}
                    >
                      Reopen review
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export function AdminReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [error, setError] = useState("");
  const load = () =>
    request("/api/admin/reports")
      .then((body) => setReports(body.reports))
      .catch((reason) => setError(reason.message));
  useEffect(() => {
    void load();
  }, []);
  const action = async (
    reportId: string,
    status: string,
    jobAction?: string,
  ) => {
    try {
      await request(`/api/admin/reports/${reportId}`, {
        method: "PATCH",
        body: JSON.stringify({ status, jobAction }),
      });
      load();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Unable to update report.",
      );
    }
  };
  return (
    <div className="admin-shell">
      <AdminSidebar />
      <main className="admin-workspace moderation-page">
        <header>
          <div>
            <span className="eyebrow">
              <ShieldCheck size={14} /> Safety moderation
            </span>
            <h1>Reports and safety</h1>
            <p>
              Review reports from workers and clients, then resolve them or
              remove the reported job.
            </p>
          </div>
          <span className="admin-member-total">
            <Flag size={18} /> {reports.length} reports
          </span>
        </header>
        <section className="admin-table">
          <div className="admin-table-heading">
            <div>
              <h2>Reported jobs</h2>
              <p>
                Every report is tied to the reporting member and, where
                applicable, the job being reviewed.
              </p>
            </div>
          </div>
          {error && <p className="admin-users-error">{error}</p>}
          {reports.length === 0 ? (
            <p className="admin-users-loading">
              No reports have been submitted yet.
            </p>
          ) : (
            <div className="moderation-list">
              {reports.map((report) => (
                <article key={report.id}>
                  <span className="admin-row-icon role-admin">
                    <Flag size={18} />
                  </span>
                  <div>
                    <b>{report.reason}</b>
                    <small>
                      {report.reporter.name} (
                      {report.reporter.role.toLowerCase()}) ·{" "}
                      {report.job
                        ? `${report.job.title} posted by ${report.job.client.name}`
                        : "No job linked"}
                      {report.details ? ` · ${report.details}` : ""}
                    </small>
                  </div>
                  <em>{report.status}</em>
                  <div className="moderation-actions">
                    {report.status === "OPEN" && (
                      <button
                        type="button"
                        onClick={() => action(report.id, "REVIEWING")}
                      >
                        Start review
                      </button>
                    )}
                    {!["RESOLVED", "DISMISSED"].includes(report.status) && (
                      <button
                        type="button"
                        className="approve"
                        onClick={() => action(report.id, "RESOLVED")}
                      >
                        Resolve
                      </button>
                    )}
                    {report.job &&
                      !["RESOLVED", "DISMISSED"].includes(report.status) && (
                        <button
                          type="button"
                          className="reject"
                          onClick={() =>
                            action(report.id, "RESOLVED", "CANCEL")
                          }
                        >
                          Remove job
                        </button>
                      )}
                    {!["RESOLVED", "DISMISSED"].includes(report.status) && (
                      <button
                        type="button"
                        onClick={() => action(report.id, "DISMISSED")}
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
