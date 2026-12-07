import { useEffect, useState } from "react";
import axios from "axios";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  Flag,
  Loader2,
  Search,
  User,
} from "lucide-react";

// ─── API instance ─────────────────────────────────────────────────────────────

const API = axios.create({ baseURL: "https://captrack-backend-3c36.onrender.com/api" });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers["x-auth-token"] = token;
  return config;
});

type Task = {
  _id: string;
  title: string;
  status: "todo" | "inProgress" | "completed";
  priority: "Low" | "Medium" | "High";
  due: string;
  assignedTo: string;
  note?: string;
};

const statusLabels: Record<string, string> = {
  todo: "To Do",
  inProgress: "In Progress",
  completed: "Done",
};

const statusStyles: Record<string, string> = {
  todo: "bg-amber-50 text-amber-700",
  inProgress: "bg-blue-50 text-blue-700",
  completed: "bg-emerald-50 text-emerald-700",
};

const priorityStyles: Record<string, string> = {
  High: "bg-red-50 text-red-700",
  Medium: "bg-amber-50 text-amber-700",
  Low: "bg-emerald-50 text-emerald-700",
};

export function TasksPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hasProject, setHasProject] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [myName, setMyName] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [priorityFilter, setPriorityFilter] = useState("All Priority");

  useEffect(() => {
    setLoading(true);
    API.get("/projects/dashboard/student")
      .then(async (res) => {
        const data = res.data;
        setHasProject(!!data.hasProject);
        setGroupName(data.user?.group || "");
        setMyName(data.user?.name || "");

        if (data.hasProject && data.projectId) {
          const tasksRes = await API.get(`/tasks/${data.projectId}`);
          setTasks(tasksRes.data || []);
        }
      })
      .catch((err) => {
        setError(err?.response?.data?.message || "Failed to load your tasks.");
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      !search ||
      [task.title, task.assignedTo].join(" ").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "All Status" || task.status === statusFilter;
    const matchesPriority = priorityFilter === "All Priority" || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const stats = {
    total: tasks.length,
    completed: tasks.filter((t) => t.status === "completed").length,
    inProgress: tasks.filter((t) => t.status === "inProgress").length,
    todo: tasks.filter((t) => t.status === "todo").length,
  };

  return (
    <section className="min-h-screen bg-[#f3f6fa] px-8 py-8">
      <div className="mb-8 flex items-start justify-between gap-6">
        <div>
          <div
            className="mb-2 text-xs uppercase tracking-[0.25em] text-slate-500"
            style={{ fontFamily: "'DM Mono', monospace" }}
          >
            CapTrack · Student
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
            Tasks & Milestones
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">
            Track assigned work, milestone deadlines, task status, priority, and
            individual accountability{groupName ? ` for ${groupName}` : ""}.
          </p>
        </div>

        {hasProject && (
          <span className="rounded-full bg-cyan-100 px-4 py-2 text-sm font-medium text-cyan-700">
            {stats.total} Task{stats.total === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-12 text-slate-500">
          <Loader2 size={18} className="animate-spin" />
          Loading your tasks...
        </div>
      ) : !hasProject ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            No project assigned yet
          </h2>
          <p className="mt-2 text-slate-600">
            Once you're accepted into a supervised group, your team's tasks and
            milestones will show up here.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid gap-3 lg:grid-cols-[1fr_180px_180px]">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <Search size={18} className="text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by task title or assignee..."
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none"
              >
                <option>All Status</option>
                <option value="todo">To Do</option>
                <option value="inProgress">In Progress</option>
                <option value="completed">Done</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none"
              >
                <option>All Priority</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
            <div className="space-y-4">
              {filteredTasks.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
                  No tasks yet. Your supervisor will add milestone tasks for your group.
                </div>
              )}

              {filteredTasks.map((task) => (
                <article
                  key={task._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[task.status]}`}
                        >
                          {statusLabels[task.status]}
                        </span>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${priorityStyles[task.priority] || priorityStyles.Medium}`}
                        >
                          {task.priority} Priority
                        </span>
                      </div>

                      <h2 className="text-lg font-semibold text-slate-950">
                        {task.title}
                      </h2>

                      {task.note && (
                        <p className="mt-2 max-w-3xl leading-7 text-slate-600">
                          <span className="font-semibold text-slate-800">Supervisor note: </span>
                          {task.note}
                        </p>
                      )}
                    </div>

                    {task.assignedTo === myName && (
                      <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-700">
                        My Task
                      </span>
                    )}
                  </div>

                  <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 md:grid-cols-2">
                    <TaskMeta icon={<User size={15} />} label="Assigned To" value={task.assignedTo || "Unassigned"} />
                    <TaskMeta icon={<Calendar size={15} />} label="Due Date" value={task.due || "Not set"} />
                  </div>
                </article>
              ))}
            </div>

            <aside className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-950">
                  Task Overview
                </h3>
                <div className="mt-4 space-y-3">
                  <OverviewRow icon={<Clock size={15} />} label="In Progress" value={stats.inProgress} />
                  <OverviewRow icon={<AlertCircle size={15} />} label="To Do" value={stats.todo} />
                  <OverviewRow icon={<CheckCircle2 size={15} />} label="Done" value={stats.completed} />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-950">
                  Status Guide
                </h3>
                <div className="mt-4 space-y-3">
                  <GuideItem icon={<AlertCircle size={15} />} label="To Do" />
                  <GuideItem icon={<Clock size={15} />} label="In Progress" />
                  <GuideItem icon={<CheckCircle2 size={15} />} label="Done" />
                </div>
              </div>
            </aside>
          </div>
        </>
      )}
    </section>
  );
}

function TaskMeta({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
      <div className="text-cyan-700">{icon}</div>
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-sm font-medium text-slate-700">{value}</p>
      </div>
    </div>
  );
}

function OverviewRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
      <div className="flex items-center gap-3">
        <div className="text-cyan-700">{icon}</div>
        {label}
      </div>
      <span className="font-semibold text-slate-900">{value}</span>
    </div>
  );
}

function GuideItem({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
      <div className="text-cyan-700">{icon}</div>
      {label}
    </div>
  );
}
