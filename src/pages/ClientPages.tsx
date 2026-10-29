import {
  BriefcaseBusiness,
  ChevronDown,
  Filter,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Search,
  Send,
  SlidersHorizontal,
  Star,
  UsersRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { RoleSidebar } from "../components/RoleSidebar";
import { auth } from "../lib/auth";
import { JobMessages } from "../components/JobMessages";
import { ReportJobButton } from "../components/ReportJobButton";
import "../styles/client-pages.css";
import "../styles/post-job-polish.css";

const talent = [
  [
    "Aisha Kamau",
    "Virtual Assistant",
    "4.8 (12)",
    "KSh 900/hr",
    "Admin support · Research · Customer care",
  ],
  [
    "Brian Otieno",
    "Graphic Designer",
    "4.7 (18)",
    "KSh 1,500/hr",
    "Brand identity · Social graphics · UI design",
  ],
  [
    "Wanjiku Njeri",
    "Web Developer",
    "4.9 (24)",
    "KSh 2,000/hr",
    "React · Landing pages · WordPress",
  ],
];
const jobs = [
  ["Social Media Manager", "Active", "18 applicants", "KSh 15,000"],
  ["Logo & Brand Identity Design", "Active", "24 applicants", "KSh 22,000"],
  ["Website Development", "Reviewing", "14 applicants", "KSh 35,000"],
];
export function ClientPage({
  page,
}: {
  page: "post" | "talent" | "jobs" | "messages" | "settings";
}) {
  return (
    <div className="portal">
      <RoleSidebar role="client" />
      <main className="client-main">
        <div className="client-top">
          <div>
            <span>CLIENT AREA</span>
            <h1>
              {page === "post"
                ? "Post a new job"
                : page === "talent"
                  ? "Browse talented people"
                  : page === "jobs"
                    ? "My jobs"
                    : page === "messages"
                      ? "Messages"
                      : "Account settings"}
            </h1>
          </div>
          <div className="client-avatar">SM</div>
        </div>
        {page === "post" ? (
          <PostJobData />
        ) : page === "talent" ? (
          <Talent />
        ) : page === "jobs" ? (
          <JobsData />
        ) : page === "messages" ? (
          <JobMessages />
        ) : (
          <Settings />
        )}
      </main>
    </div>
  );
}
function PostJob() {
  return (
    <section className="client-surface post-job">
      <div className="form-intro">
        <span className="eyebrow">Step 1 of 2</span>
        <h2>Tell us what you need</h2>
        <p>
          Clear job details help the right people discover and apply for your
          opportunity.
        </p>
      </div>
      <div className="job-form">
        <label>
          Job title
          <input placeholder="e.g. Design a logo for my new business" />
        </label>
        <label>
          What do you need help with?
          <textarea placeholder="Describe the project, key tasks, and what a great outcome looks like." />
        </label>
        <div className="form-row">
          <label>
            Skill category
            <select>
              <option>Select a category</option>
              <option>Design & Creative</option>
              <option>Web & Software</option>
            </select>
          </label>
          <label>
            Work arrangement
            <select>
              <option>Remote</option>
              <option>On-site</option>
              <option>Hybrid</option>
            </select>
          </label>
        </div>
        <div className="form-row">
          <label>
            Budget (KSh)
            <input placeholder="e.g. 15,000" />
          </label>
          <label>
            Deadline
            <input type="date" />
          </label>
        </div>
        <label className="check-line">
          <input type="checkbox" /> I have read and agree to Workify’s fair-work
          guidelines.
        </label>
        <button className="button">
          Continue to review <Send size={16} />
        </button>
      </div>
      <aside className="post-tips">
        <BriefcaseBusiness />
        <h3>Writing a great job post</h3>
        <p>Be specific about the outcome you need, not just the tasks.</p>
        <ul>
          <li>Use a clear title</li>
          <li>Set a realistic budget</li>
          <li>Share your ideal timeline</li>
        </ul>
      </aside>
    </section>
  );
}
function Talent() {
  return (
    <>
      <section className="talent-banner">
        <div>
          <h2>Find people based on what they can show.</h2>
          <p>
            Explore skills, work samples, reviews, and availability before you
            hire.
          </p>
        </div>
        <div className="talent-search">
          <Search size={19} />
          <input placeholder="Search skills, services or talent" />
          <button>
            <Search size={17} />
          </button>
        </div>
      </section>
      <div className="talent-layout">
        <aside className="filters">
          <b>
            <Filter size={17} /> Filters
          </b>
          <label>
            Category
            <select>
              <option>All categories</option>
            </select>
          </label>
          <label>
            Location
            <select>
              <option>Any location</option>
            </select>
          </label>
          <label>
            Availability
            <select>
              <option>Available now</option>
            </select>
          </label>
          <button>Clear filters</button>
        </aside>
        <section className="talent-results">
          <div className="result-header">
            <b>1,248 talented people</b>
            <button>
              <SlidersHorizontal size={15} /> Most relevant
            </button>
          </div>
          {talent.map(([name, role, rating, rate, skills], i) => (
            <article className="talent-card" key={name}>
              <div className={`talent-photo p${i}`}>{name[0]}</div>
              <div>
                <h3>{name}</h3>
                <b>{role}</b>
                <p>
                  <Star size={14} /> {rating}　·　<em>{rate}</em>
                </p>
                <small>{skills}</small>
              </div>
              <div className="talent-actions">
                <button>♡</button>
                <a className="button ghost" href="#profile">
                  View profile
                </a>
                <a className="button" href="/client/messages">
                  Message
                </a>
              </div>
            </article>
          ))}
        </section>
      </div>
    </>
  );
}
function Jobs() {
  return (
    <>
      <section className="job-summary">
        <article>
          <small>Active jobs</small>
          <b>3</b>
          <em>↑ 1 this month</em>
        </article>
        <article>
          <small>Total applications</small>
          <b>56</b>
          <em>↑ 14 this week</em>
        </article>
        <article>
          <small>People hired</small>
          <b>2</b>
          <em>↑ Building your team</em>
        </article>
        <a className="button" href="/client/post-job">
          Post a job
        </a>
      </section>
      <section className="client-surface jobs-list">
        <div className="list-heading">
          <h2>Your job posts</h2>
          <button>
            <Filter size={15} /> Filter
          </button>
        </div>
        {jobs.map(([title, status, applicants, budget]) => (
          <article key={title}>
            <span className="job-small-icon">
              <BriefcaseBusiness size={18} />
            </span>
            <div>
              <h3>{title}</h3>
              <p>Remote · {budget} · Posted 2 days ago</p>
            </div>
            <b className={`status ${status === "Active" ? "live" : "review"}`}>
              {status}
            </b>
            <span>{applicants}</span>
            <a href="#manage">Manage →</a>
            <MoreHorizontal size={20} />
          </article>
        ))}
      </section>
    </>
  );
}
function Messages() {
  return (
    <section className="messages-shell">
      <aside>
        <div className="messages-search">
          <Search size={16} />
          <input placeholder="Search messages" />
        </div>
        {["Aisha Kamau", "Brian Otieno", "Wanjiku Njeri", "Support Team"].map(
          (name, i) => (
            <button className={i === 0 ? "active-chat" : ""} key={name}>
              <span>{name[0]}</span>
              <div>
                <b>{name}</b>
                <small>
                  {i === 0
                    ? "I have shared my portfolio samples."
                    : "Last message · yesterday"}
                </small>
              </div>
            </button>
          ),
        )}
      </aside>
      <div className="conversation">
        <header>
          <span>AK</span>
          <div>
            <b>Aisha Kamau</b>
            <small>Virtual Assistant · Active now</small>
          </div>
        </header>
        <div className="chat-area">
          <p className="received">
            Hi Sarah! I’m excited about your social media project. I’ve attached
            a few relevant samples.
          </p>
          <p className="sent">
            Thanks Aisha — your work looks great. Could you share your
            availability this week?
          </p>
          <p className="received">I’m available to get started on Wednesday.</p>
        </div>
        <div className="message-compose">
          <input placeholder="Write a message..." />
          <button>
            <Send size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
function Settings() {
  return (
    <section className="settings-layout">
      <aside>
        <b>Settings</b>
        <a className="chosen" href="#profile">
          Business profile
        </a>
        <a href="#notifications">Notifications</a>
        <a href="#security">Security</a>
        <a href="#billing">Billing & payments</a>
      </aside>
      <div className="client-surface settings-form">
        <h2>Business profile</h2>
        <p>
          Keep this information up to date so talented people can understand who
          they’ll be working with.
        </p>
        <div className="business-logo">SM</div>
        <label>
          Business name
          <input defaultValue="Sarah Mwangi Studio" />
        </label>
        <label>
          Industry
          <select>
            <option>Marketing & Media</option>
          </select>
        </label>
        <label>
          About your business
          <textarea defaultValue="We help growing businesses build clear, memorable brands." />
        </label>
        <button className="button">Save changes</button>
      </div>
    </section>
  );
}

type DatabaseJob = {
  id: string;
  title: string;
  category: string;
  arrangement: string;
  budget: number;
  status: string;
  _count?: { applications: number };
};

async function apiJson(path: string, options: RequestInit = {}) {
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

function PostJobData() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [arrangement, setArrangement] = useState("Remote");
  const [budget, setBudget] = useState("");
  const [deadline, setDeadline] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!agreed) {
      setError("Please agree to the fair-work guidelines before posting.");
      return;
    }
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await apiJson("/api/jobs", {
        method: "POST",
        body: JSON.stringify({
          title,
          description,
          category,
          arrangement,
          budget,
          deadline: deadline || null,
        }),
      });
      setSuccess(
        "Your job has been saved and is awaiting an administrator review.",
      );
      setTitle("");
      setDescription("");
      setCategory("");
      setBudget("");
      setDeadline("");
      setAgreed(false);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Unable to save the job.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <section className="client-surface post-job">
      <div className="form-intro">
        <span className="eyebrow">Database connected</span>
        <h2>Tell us what you need</h2>
        <p>
          Your post will be linked automatically to your client account and sent
          for review.
        </p>
      </div>
      <form className="job-form" onSubmit={submit}>
        <label>
          Job title
          <input
            required
            minLength={4}
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Design a logo for my new business"
          />
        </label>
        <label>
          What do you need help with?
          <textarea
            required
            minLength={20}
            maxLength={3000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe the project, key tasks, and what a great outcome looks like."
          />
        </label>
        <div className="form-row">
          <label>
            Skill category
            <select
              required
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">Select a category</option>
              {[
                "Design & Creative",
                "Web & Software",
                "Writing & Content",
                "Digital Marketing",
                "Video & Photography",
                "Business & Admin",
                "Technical & Trades",
                "Tutoring & Coaching",
              ].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Work arrangement
            <select
              value={arrangement}
              onChange={(event) => setArrangement(event.target.value)}
            >
              <option>Remote</option>
              <option>On-site</option>
              <option>Hybrid</option>
            </select>
          </label>
        </div>
        <div className="form-row">
          <label>
            Budget (KSh)
            <input
              required
              type="number"
              min="500"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              placeholder="e.g. 15,000"
            />
          </label>
          <label>
            Deadline
            <input
              type="date"
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
            />
          </label>
        </div>
        <label className="check-line">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
          />{" "}
          I have read and agree to Workify’s fair-work guidelines.
        </label>
        {error && <p className="auth-error">{error}</p>}
        {success && <p className="job-success">{success}</p>}
        <button className="button" disabled={loading} type="submit">
          {loading ? "Saving…" : "Submit for review"} <Send size={16} />
        </button>
      </form>
      <aside className="post-tips">
        <BriefcaseBusiness />
        <h3>Writing a great job post</h3>
        <p>Be specific about the outcome you need, not just the tasks.</p>
        <ul>
          <li>Use a clear title</li>
          <li>Set a realistic budget</li>
          <li>Share your ideal timeline</li>
        </ul>
      </aside>
    </section>
  );
}

function JobsData() {
  const [jobs, setJobs] = useState<DatabaseJob[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    apiJson("/api/jobs/mine")
      .then((body) => setJobs(body.jobs))
      .catch((reason) =>
        setError(
          reason instanceof Error ? reason.message : "Unable to load jobs.",
        ),
      );
  }, []);
  const active = jobs.filter((job) => job.status === "OPEN").length;
  const applications = jobs.reduce(
    (total, job) => total + (job._count?.applications ?? 0),
    0,
  );
  return (
    <>
      <section className="job-summary">
        <article>
          <small>Open jobs</small>
          <b>{active}</b>
          <em>Live database count</em>
        </article>
        <article>
          <small>Total applications</small>
          <b>{applications}</b>
          <em>Across your job posts</em>
        </article>
        <article>
          <small>Awaiting review</small>
          <b>{jobs.filter((job) => job.status === "PENDING_REVIEW").length}</b>
          <em>Ready for admin review</em>
        </article>
        <a className="button" href="/client/post-job">
          Post a job
        </a>
      </section>
      <section className="client-surface jobs-list">
        <div className="list-heading">
          <h2>Your job posts</h2>
          <button>
            <Filter size={15} /> Database records
          </button>
        </div>
        {error ? (
          <p className="auth-error">{error}</p>
        ) : jobs.length === 0 ? (
          <p className="job-empty">
            No jobs have been posted from this client account yet.
          </p>
        ) : (
          jobs.map((job) => (
            <article key={job.id}>
              <span className="job-small-icon">
                <BriefcaseBusiness size={18} />
              </span>
              <div>
                <h3>{job.title}</h3>
                <p>
                  {job.arrangement} · KSh {job.budget.toLocaleString()} ·{" "}
                  {job.category}
                </p>
              </div>
              <b
                className={`status ${job.status === "OPEN" ? "live" : "review"}`}
              >
                {job.status.replaceAll("_", " ")}
              </b>
              <span>{job._count?.applications ?? 0} applications</span>
              <a href="#manage">Manage →</a>
              <MoreHorizontal size={20} />
            </article>
          ))
        )}
      </section>
    </>
  );
}
