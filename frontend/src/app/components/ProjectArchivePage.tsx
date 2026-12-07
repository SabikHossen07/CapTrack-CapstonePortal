import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Archive,
  BookOpen,
  CalendarDays,
  Github,
  Loader2,
  Search,
  Tags,
} from "lucide-react";

// ─── API instance ─────────────────────────────────────────────────────────────

const API = axios.create({ baseURL: "https://captrack-backend-3c36.onrender.com/api" });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers["x-auth-token"] = token;
  return config;
});

type ArchivedProject = {
  id: string;
  title: string;
  semester: string;
  domain: string;
  supervisor: string;
  group: string;
  teamSize: string;
  status: "Archived" | "Ongoing";
  abstract: string;
  reportUrl: string;
  repositoryUrl: string;
};

const statusStyles: Record<string, string> = {
  Archived: "bg-emerald-50 text-emerald-700",
  Ongoing: "bg-blue-50 text-blue-700",
};

export function ProjectArchivePage() {
  const [projects, setProjects] = useState<ArchivedProject[]>([]);
  const [domainCounts, setDomainCounts] = useState<Record<string, number>>({});
  const [semesterCounts, setSemesterCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("All Semesters");
  const [selectedDomain, setSelectedDomain] = useState("All Domains");

  const loadArchive = () => {
    setLoading(true);
    API.get("/projects/archive")
      .then((res) => {
        setProjects(res.data.projects || []);
        setDomainCounts(res.data.domainCounts || {});
        setSemesterCounts(res.data.semesterCounts || {});
      })
      .catch((err) => setError(err?.response?.data?.message || "Failed to load the project archive."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadArchive();
  }, []);

  const semesterOptions = useMemo(
    () => ["All Semesters", ...Array.from(new Set(projects.map((p) => p.semester)))],
    [projects]
  );

  const domainOptions = useMemo(
    () => ["All Domains", ...Array.from(new Set(projects.map((p) => p.domain)))],
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        [project.title, project.domain, project.supervisor, project.group, project.semester]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);
      const matchesSemester = selectedSemester === "All Semesters" || project.semester === selectedSemester;
      const matchesDomain = selectedDomain === "All Domains" || project.domain === selectedDomain;
      return matchesSearch && matchesSemester && matchesDomain;
    });
  }, [projects, searchText, selectedSemester, selectedDomain]);

  const openExternalLink = (url: string, linkType: "report" | "repository") => {
    if (!url.trim()) {
      window.alert(
        linkType === "report"
          ? "No proposal/report link has been added for this project yet."
          : "No GitHub repository link has been added for this project yet."
      );
      return;
    }
    try {
      const validUrl = new URL(url);
      window.open(validUrl.toString(), "_blank", "noopener,noreferrer");
    } catch {
      window.alert("The saved link doesn't look like a valid URL.");
    }
  };

  const handleAddArchiveEntry = async () => {
    const title = window.prompt("Project title:");
    if (!title) return;
    const description = window.prompt("Short abstract / description:");
    if (!description) return;

    try {
      await API.post("/projects", { title, description });
      window.alert("Project added. You can add report/repository links from your own project once it's created.");
      loadArchive();
    } catch (err: any) {
      window.alert(err?.response?.data?.message || "Failed to add this project. Only students can create a new capstone project entry.");
    }
  };

  return (
    <section className="min-h-screen bg-[#f3f6fa] px-8 py-8">
      <div className="mb-8 flex items-start justify-between gap-6">
        <div>
          <div
            className="mb-2 text-xs uppercase tracking-[0.25em] text-slate-500"
            style={{ fontFamily: "'DM Mono', monospace" }}
          >
            CapTrack · Repository
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
            Project Archive
          </h1>
          <p className="mt-2 max-w-3xl text-slate-600">
            Explore previous capstone projects, project abstracts, supervisor
            history, semester records, reports, and repository references.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddArchiveEntry}
          className="flex items-center gap-2 rounded-full bg-[#0f5f8f] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0b4f78]"
        >
          <Archive size={17} />
          Add Archive Entry
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 lg:grid-cols-[1fr_200px_200px]">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <Search size={18} className="text-slate-400" />
            <input
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search by project title, domain, supervisor, group, or semester..."
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <select
            value={selectedSemester}
            onChange={(event) => setSelectedSemester(event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none"
          >
            {semesterOptions.map((semester) => (
              <option key={semester} value={semester}>{semester}</option>
            ))}
          </select>

          <select
            value={selectedDomain}
            onChange={(event) => setSelectedDomain(event.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none"
          >
            {domainOptions.map((domain) => (
              <option key={domain} value={domain}>{domain}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-12 text-slate-500">
          <Loader2 size={18} className="animate-spin" />
          Loading project archive...
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            {filteredProjects.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                <Archive size={36} className="mx-auto mb-4 text-slate-400" />
                <h2 className="text-lg font-semibold text-slate-900">No projects found</h2>
                <p className="mt-2 text-sm text-slate-500">Try changing the search text or filters.</p>
              </div>
            ) : (
              filteredProjects.map((project) => (
                <article key={project.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                    <div>
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[project.status]}`}>
                          {project.status}
                        </span>
                        <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
                          {project.domain}
                        </span>
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                          {project.semester}
                        </span>
                      </div>

                      <h2 className="text-xl font-semibold text-slate-950">{project.title}</h2>
                      <p className="mt-2 leading-7 text-slate-600">{project.abstract}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => openExternalLink(project.reportUrl, "report")}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        <BookOpen size={16} />
                        {project.status === "Ongoing" ? "View Proposal" : "View Report"}
                      </button>

                      <button
                        type="button"
                        onClick={() => openExternalLink(project.repositoryUrl, "repository")}
                        className="flex items-center gap-2 rounded-xl bg-[#0f5f8f] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b4f78]"
                      >
                        <Github size={16} />
                        GitHub Repo
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-4 rounded-2xl bg-slate-50 p-5 md:grid-cols-2 xl:grid-cols-4">
                    <InfoItem label="Supervisor" value={project.supervisor} />
                    <InfoItem label="Group" value={project.group} />
                    <InfoItem label="Team Size" value={project.teamSize} />
                    <InfoItem label="Semester" value={project.semester} />
                  </div>
                </article>
              ))
            )}
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Archive size={18} className="text-cyan-700" />
                <h3 className="text-lg font-semibold text-slate-950">Archive Purpose</h3>
              </div>
              <p className="leading-7 text-slate-600">
                The archive helps students explore previous work, helps
                supervisors review project history, and helps the department
                preserve institutional knowledge.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Tags size={18} className="text-cyan-700" />
                <h3 className="text-lg font-semibold text-slate-950">Domains</h3>
              </div>
              <div className="space-y-3">
                {Object.entries(domainCounts).length === 0 && (
                  <p className="text-sm text-slate-500">No projects yet.</p>
                )}
                {Object.entries(domainCounts).map(([domain, count]) => (
                  <div key={domain} className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3">
                    <span className="text-sm font-medium text-slate-800">{domain}</span>
                    <span className="text-xs font-semibold text-cyan-700">{count} project{count === 1 ? "" : "s"}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <CalendarDays size={18} className="text-cyan-700" />
                <h3 className="text-lg font-semibold text-slate-950">Semesters</h3>
              </div>
              <div className="space-y-3">
                {Object.entries(semesterCounts).length === 0 && (
                  <p className="text-sm text-slate-500">No projects yet.</p>
                )}
                {Object.entries(semesterCounts).map(([semester, count]) => (
                  <div key={semester} className="flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3">
                    <span className="text-sm font-medium text-slate-800">{semester}</span>
                    <span className="text-xs font-semibold text-slate-500">{count} project{count === 1 ? "" : "s"}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="mb-1 text-xs uppercase tracking-wide text-slate-500" style={{ fontFamily: "'DM Mono', monospace" }}>
        {label}
      </div>
      <div className="font-medium text-slate-800">{value}</div>
    </div>
  );
}
