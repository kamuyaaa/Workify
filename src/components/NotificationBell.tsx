import { Bell, CheckCheck, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "../styles/notifications.css";
const initial = [
  [
    "New opportunity",
    "A Website Redesign project matches your skills.",
    "5 min ago",
  ],
  [
    "Profile progress",
    "Add one portfolio item to complete your profile.",
    "1 hr ago",
  ],
  [
    "Message received",
    "Sarah Mwangi replied to your application.",
    "Yesterday",
  ],
];
export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(initial);
  const wrapper = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (wrapper.current && !wrapper.current.contains(event.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  return (
    <div className="notification-wrap" ref={wrapper}>
      <button
        className="notification-trigger"
        aria-label="Notifications"
        onClick={() => setOpen(!open)}
      >
        <Bell size={19} />
        {items.length > 0 && <span>{items.length}</span>}
      </button>
      {open && (
        <section className="notification-panel">
          <header>
            <div>
              <h3>Notifications</h3>
              <p>
                {items.length
                  ? `${items.length} new updates`
                  : "You’re all caught up"}
              </p>
            </div>
            <button
              aria-label="Close notifications"
              onClick={() => setOpen(false)}
            >
              <X size={18} />
            </button>
          </header>
          {items.length ? (
            <>
              <div className="notification-list">
                {items.map(([title, copy, time], i) => (
                  <article key={title}>
                    <i />
                    <div>
                      <b>{title}</b>
                      <p>{copy}</p>
                      <small>{time}</small>
                    </div>
                    <button
                      aria-label={`Dismiss ${title}`}
                      onClick={() =>
                        setItems(items.filter((_, index) => index !== i))
                      }
                    >
                      ×
                    </button>
                  </article>
                ))}
              </div>
              <button className="mark-read" onClick={() => setItems([])}>
                <CheckCheck size={16} /> Mark all as read
              </button>
            </>
          ) : (
            <div className="notification-empty">
              <CheckCheck size={28} />
              <b>All caught up</b>
              <p>New activity will appear here.</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
