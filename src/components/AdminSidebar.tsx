import {
  BarChart3,
  BriefcaseBusiness,
  FolderKanban,
  Home,
  LogOut,
  MessageSquareWarning,
  Settings,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { auth } from "../lib/auth";

const links = [
  ["Home", Home, "/admin/home"],
  ["Platform dashboard", BarChart3, "/admin/dashboard"],
  ["Users", UsersRound, "/admin/users"],
  ["Jobs & opportunities", BriefcaseBusiness, "/admin/jobs"],
  ["Portfolio moderation", FolderKanban, "/admin/portfolio"],
  ["Reports & safety", MessageSquareWarning, "/admin/reports"],
  ["Platform settings", Settings, "/admin/settings"],
];

export function AdminSidebar() {
  const logout = () => {
    auth.clear();
    window.location.assign("/");
  };
  return (
    <aside className="admin-sidebar">
      <a className="brand" href="/">
        <span className="mark">
          <i />
          <i />
          <i />
        </span>
        Workify
      </a>
      <p>SYSTEM ADMINISTRATION</p>
      <nav>
        {links.map(([label, Icon, href]) => {
          const LinkIcon = Icon as typeof Home;
          return (
            <a
              className={window.location.pathname === href ? "selected" : ""}
              href={href as string}
              key={label as string}
            >
              <LinkIcon size={19} />
              {label as string}
            </a>
          );
        })}
      </nav>
      <section className="admin-sidebar-status">
        <ShieldCheck size={19} />
        <div>
          <b>Platform protected</b>
          <span>All systems operational</span>
        </div>
      </section>
      <button className="logout-button" type="button" onClick={logout}>
        <LogOut size={18} />
        Log out
      </button>
    </aside>
  );
}
