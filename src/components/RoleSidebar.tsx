import {
  BriefcaseBusiness,
  FolderKanban,
  Home,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  UserRound,
} from "lucide-react";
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
  const logout = () => {
    auth.clear();
    window.location.assign("/");
  };

  return (
    <aside className="role-sidebar">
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
        >
          {role === "worker" ? "Complete Profile" : "Post a Job"}
        </a>
      </div>
      <button className="logout-button" type="button" onClick={logout}>
        <LogOut size={18} />
        Log out
      </button>
    </aside>
  );
}
