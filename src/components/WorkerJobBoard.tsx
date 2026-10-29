import { useEffect, useState } from "react";
import { ArrowRight, BriefcaseBusiness, Search } from "lucide-react";
import { auth } from "../lib/auth";
import { ReportJobButton } from "./ReportJobButton";

type Job = {
  id: string;
  title: string;
  category: string;
  arrangement: string;
  budget: number;
  description: string;
  client: { name: string };
  _count: { applications: number };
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
    throw new Error(body.message || "Unable to complete that request.");
  return body;
}

export function WorkerJobBoard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [applied, setApplied] = useState<string[]>([]);
  useEffect(() => {
    request("/api/jobs")
      .then((body) => setJobs(body.jobs))
      .catch((reason) => setError(reason.message));
  }, []);
  const apply = async (job: Job) => {
    try {
      await request(`/api/jobs/${job.id}/applications`, {
        method: "POST",
        body: JSON.stringify({
          coverNote: `Hello, I’m interested in “${job.title}” and would like to discuss how I can help.`,
        }),
      });
      setApplied((current) => [...current, job.id]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to apply.");
    }
  };
  const visible = jobs.filter((job) =>
    `${job.title} ${job.category} ${job.arrangement} ${job.description}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <>
      <section className="worker-search">
        <div>
          <h2>Find your next opportunity</h2>
          <p>
            Real opportunities posted by Workify clients. Applying opens a
            private conversation with that client.
          </p>
        </div>
        <div className="worker-search-box">
          <Search size={19} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search jobs, skills or categories"
          />
          <button>
            <Search size={17} />
          </button>
        </div>
      </section>
      {error && <p className="auth-error">{error}</p>}
      <section className="worker-job-layout">
        <aside className="worker-filters">
          <b>Live database jobs</b>
          <p>{jobs.length} open opportunities</p>
          <a href="/worker/messages">Open job messages</a>
        </aside>
        <div className="worker-job-results">
          <div>
            <b>Open opportunities</b>
            <span>{visible.length} match your search</span>
          </div>
          {visible.map((job) => (
            <article key={job.id}>
              <span className="work-icon">
                <BriefcaseBusiness size={20} />
              </span>
              <div>
                <h3>{job.title}</h3>
                <p>
                  {job.category} · {job.arrangement} · KSh{" "}
                  {job.budget.toLocaleString()}
                </p>
                <small>
                  Posted by {job.client.name} · {job._count.applications}{" "}
                  applications
                </small>
              </div>
              <div className="job-right">
                <b>Open now</b>
                {applied.includes(job.id) ? (
                  <a className="button" href="/worker/messages">
                    Message client <ArrowRight size={14} />
                  </a>
                ) : (
                  <button className="button" onClick={() => apply(job)}>
                    Apply <ArrowRight size={14} />
                  </button>
                )}
                <ReportJobButton jobId={job.id} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
