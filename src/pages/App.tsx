import { LandingPage } from "./LandingPage";
import { ExploreJobsPage } from "./ExploreJobsPage";
import { AboutPage } from "./AboutPage";
import { RoleDashboardView as RoleDashboard } from "./RoleDashboardView";
import { AuthPage } from "./AuthPage";
import { ClientPage } from "./ClientPages";
import { ClientJobsPage } from "./ClientJobsPage";
import { WorkerPage } from "./WorkerPages";
import {
  AdminDashboardPage,
  AdminHomePage,
  AdminSetupPage,
  AdminWorkspace,
} from "./AdminPages";
import { AdminUsersPage } from "./AdminUsersPage";
import {
  AdminJobModerationPage,
  AdminReportsPage,
} from "./AdminModerationPages";
import { MemberHomePageView as MemberHomePage } from "./MemberHomePageView";
import { auth } from "../lib/auth";
import type { ReactElement } from "react";
import "../styles/landing.css";
import "../styles/explore-jobs.css";
import "../styles/typography.css";
import "../styles/category-cards.css";
import "../styles/benefit-cards.css";
import "../styles/portal.css";
import "../styles/worker-sidebar.css";
import "../styles/kenya-stories.css";
import "../styles/kenya-gallery.css";
import "../styles/logout.css";
import "../styles/explore-visual.css";
import "../styles/category-images.css";
import "../styles/about-polish.css";
import "../styles/explore-hero-refresh.css";
import "../styles/ui-polish.css";
import "../styles/admin.css";
import "../styles/home-hero-refresh.css";
import "../styles/member-home.css";
import "../styles/auth-image-polish.css";
import "../styles/admin-layout.css";
import "../styles/signed-in-header-fix.css";
import "../styles/daily-challenge.css";
import "../styles/skill-picker-save.css";
import "../styles/worker-portfolio.css";
import "../styles/portfolio-image-upload.css";
import "../styles/job-pagination.css";
import "../styles/profile-image-upload.css";
import "../styles/member-challenge-state.css";
import "../styles/profile-editor-controls.css";
import "../styles/worker-settings-live.css";
import "../styles/responsive-role-navigation.css";
import "../styles/worker-job-actions.css";

const routes: Record<string, ReactElement> = {
  "/": <LandingPage />,
  "/home": <MemberHomePage />,
  "/explore-jobs": <ExploreJobsPage />,
  "/client": <RoleDashboard role="client" />,
  "/client/post-job": <ClientPage page="post" />,
  "/client/talent": <ClientPage page="talent" />,
  "/client/jobs": <ClientJobsPage />,
  "/client/messages": <ClientPage page="messages" />,
  "/client/settings": <ClientPage page="settings" />,
  "/worker": <RoleDashboard role="worker" />,
  "/worker/profile": <WorkerPage page="profile" />,
  "/worker/portfolio": <WorkerPage page="portfolio" />,
  "/worker/jobs": <WorkerPage page="jobs" />,
  "/worker/messages": <WorkerPage page="messages" />,
  "/worker/settings": <WorkerPage page="settings" />,
  "/admin": <AdminSetupPage />,
  "/admin/home": <AdminHomePage />,
  "/admin/dashboard": <AdminDashboardPage />,
  "/admin/users": <AdminUsersPage />,
  "/admin/jobs": (
    <AdminWorkspace
      title="Jobs and opportunities"
      description="Maintain quality standards across posted work and starter opportunities."
      kind="jobs"
    />
  ),
  "/admin/portfolio": (
    <AdminWorkspace
      title="Portfolio moderation"
      description="Review project evidence and Workify Challenge submissions."
      kind="portfolio"
    />
  ),
  "/admin/reports": (
    <AdminWorkspace
      title="Reports and safety"
      description="Handle reported accounts, content, and marketplace concerns."
      kind="reports"
    />
  ),
  "/admin/settings": (
    <AdminWorkspace
      title="Platform settings"
      description="Configure key Workify platform preferences and safety defaults."
      kind="settings"
    />
  ),
  "/about": <AboutPage />,
  "/login": <AuthPage initialMode="login" />,
  "/signup": <AuthPage initialMode="signup" />,
};
export default function App() {
  const path = window.location.pathname;
  const session = auth.get();
  if (path === "/home" && (!session || session.user.role !== "worker")) {
    window.location.replace("/login");
    return null;
  }
  if (
    path.startsWith("/client") &&
    (!session || session.user.role !== "client")
  ) {
    window.location.replace("/login");
    return null;
  }
  if (
    path.startsWith("/worker") &&
    (!session || session.user.role !== "worker")
  ) {
    window.location.replace("/login");
    return null;
  }
  if (
    path.startsWith("/admin/") &&
    (!session || session.user.role !== "admin")
  ) {
    window.location.replace("/login");
    return null;
  }
  if (path === "/admin/jobs") return <AdminJobModerationPage />;
  if (path === "/admin/reports") return <AdminReportsPage />;
  return routes[path] ?? <LandingPage />;
}
