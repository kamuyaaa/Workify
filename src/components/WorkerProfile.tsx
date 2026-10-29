import { useEffect, useState } from "react";
import { Camera, CheckCircle2, Edit3, Save } from "lucide-react";
import { auth } from "../lib/auth";
import { WorkerSkillPicker } from "./WorkerSkillPicker";

type Profile = {
  imageUrl?: string | null;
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
  const beginEditing = () => {
    if (!user || !profile || saving) return;
    setError("");
    setForm({
      name: user.name,
      headline: profile.headline ?? "",
      location: profile.location ?? "",
      bio: profile.bio ?? "",
      skills: profile.skills.join(", "),
      available: profile.available,
      availabilityHours: String(profile.availabilityHours),
    });
    setEditing(true);
  };
  const cancelEditing = () => {
    setError("");
    setEditing(false);
  };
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
  const uploadProfileImage = (file: File | undefined) => {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Choose a PNG, JPEG, or WebP image.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Choose an image smaller than 4 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      setSaving(true);
      setError("");
      try {
        const body = await request("/api/worker/profile/image", {
          method: "POST",
          body: JSON.stringify({ dataUrl: reader.result }),
        });
        setProfile((current) => current ? { ...current, imageUrl: body.imageUrl } : current);
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Unable to upload profile picture.");
      } finally {
        setSaving(false);
      }
    };
    reader.readAsDataURL(file);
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
          <div className="profile-photo profile-photo-live">
            {profile.imageUrl ? <img src={profile.imageUrl} alt={`${user.name}'s profile`} /> : initials}
            {editing && (
              <label className="profile-photo-upload" title="Choose profile picture">
                <Camera size={14} />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) => uploadProfileImage(event.target.files?.[0])}
                />
              </label>
            )}
          </div>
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
            onPointerDown={editing ? undefined : beginEditing}
            onClick={editing ? undefined : beginEditing}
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
            <button type="button" onClick={beginEditing}>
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
            <button type="button" onClick={beginEditing}>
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
              <button className="profile-cancel-edit" type="button" onClick={cancelEditing}>
                Cancel edit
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
            onClick={beginEditing}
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
              <button type="button" onClick={beginEditing}>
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
