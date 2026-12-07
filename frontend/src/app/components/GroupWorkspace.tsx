import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { Loader2, MessageSquare, Paperclip, Send, Users, Wifi } from "lucide-react";

// ─── API instance ─────────────────────────────────────────────────────────────

const API = axios.create({ baseURL: "https://captrack-backend-3c36.onrender.com/api" });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers["x-auth-token"] = token;
  return config;
});

type ChatMessage = {
  _id: string;
  text: string;
  createdAt: string;
  sender?: { name?: string; role?: string; _id?: string };
};

type GroupFile = {
  _id: string;
  name: string;
  size: string;
  folder: string;
};

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function initials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
}

function ProjectAccessGate() {
  return (
    <div className="mx-auto flex min-h-full max-w-4xl items-center justify-center p-6">
      <div className="w-full rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/10 text-cyan-600">
          <span className="text-xl font-semibold">!</span>
        </div>
        <h1 className="text-2xl font-semibold text-foreground">Project Workspace Locked</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Project group is not assigned yet. You will be able to access this workspace once a project group is assigned.
        </p>
      </div>
    </div>
  );
}

export function GroupWorkspace({
  viewerRole = "student",
}: {
  viewerRole?: string;
  isProjectGroupAssigned?: boolean;
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hasProject, setHasProject] = useState(false);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [groupName, setGroupName] = useState("");
  const [myName, setMyName] = useState("");
  const [members, setMembers] = useState<{ name: string; role: string }[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [files, setFiles] = useState<GroupFile[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const meRes = await API.get("/auth/me");
        setMyName(meRes.data?.name || "");

        let resolvedProjectId: string | null = null;
        let resolvedGroup = "";
        const teamMembers: { name: string; role: string }[] = [];

        if (viewerRole === "supervisor") {
          const tasksRes = await API.get("/tasks/supervisor/all");
          const groups = tasksRes.data?.groups || [];
          if (groups.length > 0) {
            resolvedProjectId = groups[0].projectId;
            resolvedGroup = groups[0].group;
          }
        } else {
          const dashRes = await API.get("/projects/dashboard/student");
          if (dashRes.data?.hasProject) {
            resolvedProjectId = dashRes.data.projectId;
            resolvedGroup = dashRes.data.user?.group || "";
            teamMembers.push({ name: dashRes.data.user?.name || "You", role: "Student" });
            if (dashRes.data.user?.supervisor && dashRes.data.user.supervisor !== "Pending Assignment") {
              teamMembers.push({ name: dashRes.data.user.supervisor, role: "Supervisor" });
            }
          }
        }

        if (!resolvedProjectId) {
          setHasProject(false);
          setLoading(false);
          return;
        }

        setProjectId(resolvedProjectId);
        setGroupName(resolvedGroup);
        setMembers(teamMembers);
        setHasProject(true);

        const [msgRes, filesRes] = await Promise.all([
          API.get(`/chat/${resolvedProjectId}`),
          API.get(`/files/${resolvedProjectId}`).catch(() => ({ data: [] })),
        ]);
        setMessages(msgRes.data || []);
        setFiles(filesRes.data || []);
      } catch (err: any) {
        setError(err?.response?.data?.message || "Failed to load the group workspace.");
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [viewerRole]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const activeCount = useMemo(() => members.length, [members]);

  const sendMessage = async () => {
    const nextMessage = draft.trim();
    if (!nextMessage || sending || !projectId) return;

    setSending(true);
    try {
      const res = await API.post(`/chat/${projectId}`, { text: nextMessage });
      setMessages((prev) => [...prev, res.data]);
      setDraft("");
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const handleAttachFile = async () => {
    if (!projectId) return;
    const name = window.prompt("File name (e.g. proposal_v2.pdf):");
    if (!name) return;
    const size = window.prompt("File size (e.g. 1.2 MB):", "");
    const folder = window.prompt("Folder (e.g. Proposal, Design, Reports):", "General");

    try {
      const res = await API.post(`/files/${projectId}`, {
        name,
        size: size || "",
        folder: folder || "General",
      });
      setFiles((prev) => [...prev, res.data]);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to attach file.");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-full items-center justify-center gap-2 p-10 text-muted-foreground">
        <Loader2 size={18} className="animate-spin" />
        Loading group workspace...
      </div>
    );
  }

  if (!hasProject) {
    return <ProjectAccessGate />;
  }

  return (
    <div className="mx-auto flex h-full max-w-7xl flex-col gap-6 p-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground" style={{ fontFamily: "'DM Mono', monospace" }}>
            <Wifi size={12} className="text-cyan-500" /> Live project chat
          </div>
          <h1 className="text-3xl font-semibold text-foreground">Group Chat</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Keep your project discussion, quick updates, and supervisor feedback in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full border border-border px-3 py-1">Group: {groupName || "—"}</span>
          <span className="rounded-full border border-border px-3 py-1">{activeCount} member{activeCount === 1 ? "" : "s"}</span>
          <span className="rounded-full border border-border px-3 py-1">Role: {viewerRole}</span>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="rounded-3xl border border-border bg-card p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Users size={16} className="text-cyan-600" /> Team Members
          </div>

          <div className="space-y-3">
            {members.length === 0 && (
              <p className="text-sm text-muted-foreground">No members found yet.</p>
            )}
            {members.map((member) => (
              <div key={member.name} className="flex items-center gap-3 rounded-2xl border border-border px-3 py-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-500/10 text-sm font-semibold text-cyan-700">
                  {initials(member.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-foreground">{member.name}</div>
                  <div className="text-xs text-muted-foreground">{member.role}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Paperclip size={16} className="text-cyan-600" /> Shared Files
            </div>
            <div className="space-y-2">
              {files.length === 0 && (
                <p className="text-xs text-muted-foreground">No files shared yet.</p>
              )}
              {files.map((f) => (
                <div key={f._id} className="rounded-xl border border-border px-3 py-2 text-xs">
                  <div className="truncate font-medium text-foreground">{f.name}</div>
                  <div className="text-muted-foreground">{f.folder} · {f.size}</div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={handleAttachFile}
              className="mt-3 w-full rounded-xl border border-dashed border-cyan-500/40 px-3 py-2 text-xs font-medium text-cyan-700 hover:bg-cyan-500/5"
            >
              + Attach a file
            </button>
          </div>
        </aside>

        <section className="flex min-h-0 flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <div className="text-sm font-semibold text-foreground">Project General</div>
              <div className="text-xs text-muted-foreground">Messenger-style team discussion</div>
            </div>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {messages.length === 0 && (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                <MessageSquare size={16} className="mr-2" /> No messages yet — say hello to your team.
              </div>
            )}
            {messages.map((message) => {
              const mine = message.sender?.name === myName;
              return (
                <div key={message._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[78%] rounded-3xl px-4 py-3 shadow-sm ${mine ? "bg-cyan-600 text-white" : "border border-border bg-secondary text-foreground"}`}>
                    <div className="mb-2 flex items-center justify-between gap-4 text-[11px] uppercase tracking-[0.24em] opacity-80" style={{ fontFamily: "'DM Mono', monospace" }}>
                      <span>{message.sender?.name || "Unknown"}</span>
                      <span>{timeLabel(message.createdAt)}</span>
                    </div>
                    <p className="text-sm leading-relaxed">{message.text}</p>
                    <div className={`mt-2 text-[11px] ${mine ? "text-cyan-100" : "text-muted-foreground"}`}>
                      {message.sender?.role || ""}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={scrollRef} />
          </div>

          <div className="border-t border-border p-4">
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-secondary/50 p-3 sm:flex-row sm:items-end">
              <button
                type="button"
                onClick={handleAttachFile}
                className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground transition-colors hover:bg-secondary"
              >
                <Paperclip size={16} />
              </button>

              <div className="flex-1">
                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground" style={{ fontFamily: "'DM Mono', monospace" }}>
                  Message
                </label>
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                  rows={2}
                  placeholder="Write a message to your team..."
                  className="w-full resize-none rounded-2xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-cyan-500"
                />
              </div>

              <button
                type="button"
                onClick={sendMessage}
                disabled={!draft.trim() || sending}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-cyan-600 px-5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={15} />
                {sending ? "Sending" : "Send"}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
