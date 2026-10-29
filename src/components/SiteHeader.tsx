import { Menu, Search } from "lucide-react";

export function SiteHeader({ active }: { active: string }) {
  const links = [
    ["Home", "/"],
    ["Explore Jobs", "/explore-jobs"],
    ["About", "/about"],
  ];
  return (
    <header>
      <a className="brand" href="/">
        <span className="mark">
          <i />
          <i />
          <i />
        </span>
        Workify
      </a>
      <nav>
        {links.map(([label, href]) => (
          <a
            className={label === active ? "active" : ""}
            href={href}
            key={label}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="actions">
        <Search size={19} />
        <a href="/login">Log in</a>
        <a className="signup" href="/signup">
          Sign Up
        </a>
        <Menu className="menu" />
      </div>
    </header>
  );
}
