import { useEffect, useState } from "react";
import { CheckCircle2, Edit3, Save } from "lucide-react";
import { auth } from "../lib/auth";
import { WorkerSkillPicker } from "./WorkerSkillPicker";

type Profile = {
  headline?: string | null;
  location?: string | null;
  bio?: string | null;
  skills: string[];
  available: boolean;
  availabilityHours: number;
};
type User = { name: string; email: string };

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
  if (!response.ok) throw new Error(body.message || "Unable to save profile.");
  return body;
}

export function WorkerProfile() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    headline: "",
    location: "",
    bio: "",
    skills: "",
    available: true,
    availabilityHours: "20",
  });
  useEffect(() => {
    request("/api/worker/profile")
      .then((body) => {
        setUser(body.user);
        setProfile(body.profile);
        setForm({
          name: body.user.name,
          headline: body.profile.headline ?? "",
          location: body.profile.location ?? "",
          bio: body.profile.bio ?? "",
          skills: body.profile.skills.join(", "),
          available: body.profile.available,
          availabilityHours: String(body.profile.availabilityHours),
        });
      })
      .catch((reason) => setError(reason.message));
  }, []);
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = await request("/api/worker/profile", {
        method: "PATCH",
        body: JSON.stringify({
          ...form,
          skills: form.skills
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
          availabilityHours: Number(form.availabilityHours),
        }),
      });
      setUser(body.user);
      setProfile(body.profile);
      setEditing(false);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Unable to save profile.",
      );
    } finally {
      setSaving(false);
    }
  };
  if (error && !profile) return <p className="auth-error">{error}</p>;
  if (!user || !profile)
    return <p className="admin-users-loading">Loading your profile…</p>;
  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <form className="profile-layout live-profile" onSubmit={save}>
      <div className="profile-main">
        <section className="worker-surface identity">
          <div className="profile-photo">{initials}</div>
          <div>
            <h2>
              {editing ? (
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  aria-label="Full name"
                />
              ) : (
                user.name
              )}
            </h2>
            <p>
              {editing ? (
                <>
                  <input
                    value={form.headline}
                    onChange={(event) =>
                      setForm({ ...form, headline: event.target.value })
                    }
                    placeholder="Professional headline"
                  />
                  <input
                    value={form.location}
                    onChange={(event) =>
                      setForm({ ...form, location: event.target.value })
                    }
                    placeholder="Location"
                  />
                </>
              ) : (
                `${profile.headline || "Workify member"} · ${profile.location || "Kenya"}`
              )}
            </p>
            <span>{user.email}</span>
          </div>
          <button
            className="edit-button"
            type={editing ? "submit" : "button"}
            disabled={saving}
            onClick={editing ? undefined : () => setEditing(true)}
          >
            {editing ? (
              <>
                <Save size={15} /> {saving ? "Saving…" : "Save profile"}
              </>
            ) : (
              <>
                <Edit3 size={15} /> Edit profile
              </>
            )}
          </button>
        </section>
        <section className="worker-surface profile-section">
          <div className="section-title">
            <h2>About me</h2>
            <button type="button" onClick={() => setEditing(true)}>
              <Edit3 size={14} /> Edit
            </button>
          </div>
          {editing ? (
            <textarea
              value={form.bio}
              onChange={(event) =>
                setForm({ ...form, bio: event.target.value })
              }
              placeholder="Tell clients about the work you do."
            />
          ) : (
            <p>
              {profile.bio ||
                "Add a short introduction so clients can understand your strengths and experience."}
            </p>
          )}
        </section>
        <section className="worker-surface profile-section">
          <div className="section-title">
            <h2>Skills & expertise</h2>
            <button type="button" onClick={() => setEditing(true)}>
              <Edit3 size={14} /> Edit
            </button>
          </div>
          {editing ? (
            <>
              <WorkerSkillPicker
                skills={form.skills.split(",").map((item) => item.trim()).filter(Boolean)}
                onChange={(skills) => setForm({ ...form, skills: skills.join(", ") })}
              />
              <button className="profile-skills-save" type="submit" disabled={saving}>
                <Save size={15} /> {saving ? "Saving…" : "Save skills"}
              </button>
            </>
          ) : (
            <div className="skill-tags">
              {profile.skills.length ? (
                profile.skills.map((skill) => <span key={skill}>{skill}</span>)
              ) : (
                <span>Add your skills</span>
              )}
            </div>
          )}
        </section>
      </div>
      <aside className="profile-side">
        <section className="worker-surface strength">
          <span>Profile strength</span>
          <b>
            {Math.min(
              100,
              35 +
                (profile.headline ? 15 : 0) +
                (profile.location ? 10 : 0) +
                (profile.bio ? 20 : 0) +
                Math.min(profile.skills.length * 5, 20),
            )}
            %
          </b>
          <i>
            <em />
          </i>
          <p>
            Your profile is saved to the Workify database and visible only as
            you choose to complete it.
          </p>
          <button
            className="profile-link-button"
            type="button"
            onClick={() => setEditing(true)}
          >
            Complete profile
          </button>
        </section>
        <section className="worker-surface availability">
          <h3>Availability</h3>
          {editing ? (
            <>
              <label>
                <input
                  type="checkbox"
                  checked={form.available}
                  onChange={(event) =>
                    setForm({ ...form, available: event.target.checked })
                  }
                />{" "}
                Available for work
              </label>
              <label>
                Hours per week
                <input
                  type="number"
                  min="1"
                  max="80"
                  value={form.availabilityHours}
                  onChange={(event) =>
                    setForm({ ...form, availabilityHours: event.target.value })
                  }
                />
              </label>
            </>
          ) : (
            <>
              <b>
                <CheckCircle2 size={16} />{" "}
                {profile.available
                  ? "Available for work"
                  : "Currently unavailable"}
              </b>
              <p>Up to {profile.availabilityHours} hours per week</p>
              <button type="button" onClick={() => setEditing(true)}>
                Update availability
              </button>
            </>
          )}
        </section>
        {error && <p className="auth-error">{error}</p>}
      </aside>
    </form>
  );
}
