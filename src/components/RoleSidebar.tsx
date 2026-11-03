import {
  BriefcaseBusiness,
  FolderKanban,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { auth } from "../lib/auth";

const workerItems = [
  ["Home", Home, "/home"],
  ["Dashboard", LayoutDashboard, "/worker"],
  ["My Profile", UserRound, "/worker/profile"],
  ["Portfolio", FolderKanban, "/worker/portfolio"],
  ["Jobs & Opportunities", BriefcaseBusiness, "/worker/jobs"],
  ["Messages", MessageSquare, "/worker/messages"],
  ["Settings", Settings, "/worker/settings"],
];
const clientItems = [
  ["Dashboard", LayoutDashboard, "/client"],
  ["Post a Job", BriefcaseBusiness, "/client/post-job"],
  ["Browse Talent", UserRound, "/client/talent"],
  ["My Jobs", FolderKanban, "/client/jobs"],
  ["Messages", MessageSquare, "/client/messages"],
  ["Settings", Settings, "/client/settings"],
];

export function RoleSidebar({ role }: { role: "worker" | "client" }) {
  const items = role === "worker" ? workerItems : clientItems;
  const [open, setOpen] = useState(false);
  const logout = () => {
    auth.clear();
    window.location.assign("/");
  };

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  return (
    <>
      <button
        className="role-menu-toggle"
        type="button"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <X size={21} /> : <Menu size={21} />}
      </button>
      {open && <button className="role-sidebar-backdrop" type="button" aria-label="Close navigation menu" onClick={() => setOpen(false)} />}
      <aside className={`role-sidebar${open ? " mobile-open" : ""}`}>
      <a className="brand" href="/">
        <span className="mark">
          <i />
          <i />
          <i />
        </span>
        Workify
      </a>
      <p>{role === "worker" ? "WORKER AREA" : "CLIENT AREA"}</p>
      {items.map(([name, Icon, href]) => {
        const ItemIcon = Icon as typeof LayoutDashboard;
        return (
          <a
            className={window.location.pathname === href ? "selected" : ""}
            href={href as string}
            key={name as string}
            onClick={() => setOpen(false)}
          >
            <ItemIcon size={19} />
            {name as string}
          </a>
        );
      })}
      <div className="sidebar-note">
        <b>
          {role === "worker"
            ? "Keep building your future."
            : "Need more skilled talent?"}
        </b>
        <span>
          {role === "worker"
            ? "Complete your profile and find your next opportunity."
            : "Post a job and find the right people for your project."}
        </span>
        <a
          className="sidebar-action"
          href={role === "worker" ? "/worker/profile" : "/client/post-job"}
          onClick={() => setOpen(false)}
        >
          {role === "worker" ? "Complete Profile" : "Post a Job"}
        </a>
      </div>
      <button className="logout-button" type="button" onClick={logout}>
        <LogOut size={18} />
        Log out
      </button>
      </aside>
    </>
  );
}
