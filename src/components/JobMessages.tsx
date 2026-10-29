import { useEffect, useState } from "react";
import { Search, Send } from "lucide-react";
import { auth } from "../lib/auth";

type ConversationSummary = {
  id: string;
  otherUser: { id: string; name: string; email: string };
  application: { job: { title: string } };
  latestMessage?: { body: string } | null;
};
type Message = {
  id: string;
  body: string;
  senderId: string;
  createdAt: string;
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

export function JobMessages() {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const session = auth.get();
  const selected = conversations.find((item) => item.id === selectedId);

  useEffect(() => {
    request("/api/conversations")
      .then((body) => {
        setConversations(body.conversations);
        setSelectedId(body.conversations[0]?.id ?? "");
      })
      .catch((reason) => setError(reason.message));
  }, []);
  useEffect(() => {
    if (!selectedId) return;
    request(`/api/conversations/${selectedId}`)
      .then((body) => setMessages(body.conversation.messages))
      .catch((reason) => setError(reason.message));
  }, [selectedId]);
  useEffect(() => {
    if (!selectedId) return;
    const refresh = () => request(`/api/conversations/${selectedId}`)
      .then((body) => setMessages(body.conversation.messages))
      .catch(() => undefined);
    const timer = window.setInterval(refresh, 12000);
    return () => window.clearInterval(timer);
  }, [selectedId]);
  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedId || !message.trim()) return;
    try {
      const body = await request(`/api/conversations/${selectedId}/messages`, {
        method: "POST",
        body: JSON.stringify({ body: message }),
      });
      setMessages((current) => [...current, body.message]);
      setMessage("");
      request("/api/conversations").then((data) => setConversations(data.conversations)).catch(() => undefined);
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "Unable to send message.",
      );
    }
  };
  const visible = conversations.filter((item) =>
    `${item.otherUser.name} ${item.application.job.title}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <section className="messages-shell job-messages">
      <aside>
        <div className="messages-search">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search conversations"
          />
        </div>
        {visible.map((item) => (
          <button
            type="button"
            className={item.id === selectedId ? "active-chat" : ""}
            onClick={() => setSelectedId(item.id)}
            key={item.id}
          >
            <span>{item.otherUser.name[0]}</span>
            <div>
              <b>{item.otherUser.name}</b>
              <small>{item.application.job.title}</small>
            </div>
          </button>
        ))}
      </aside>
      {error ? (
        <div className="conversation job-message-empty">{error}</div>
      ) : !selected ? (
        <div className="conversation job-message-empty">
          No conversations yet. A private conversation starts when a worker
          applies to a job.
        </div>
      ) : (
        <div className="conversation">
          <header>
            <span>{selected.otherUser.name[0]}</span>
            <div>
              <b>{selected.otherUser.name}</b>
              <small>{selected.application.job.title}</small>
            </div>
          </header>
          <div className="chat-area">
            {messages.map((item) => (
              <p
                key={item.id}
                className={
                  item.senderId === session?.user.id ? "sent" : "received"
                }
              >
                {item.body}
              </p>
            ))}
          </div>
          <form className="message-compose" onSubmit={send}>
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Write a message…"
            />
            <button type="submit" aria-label="Send message">
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
