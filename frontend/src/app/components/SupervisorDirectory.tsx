import { useEffect, useState } from "react";
import axios from "axios";
import {
  Search, Mail, BookOpen, ChevronDown, ChevronUp, ExternalLink, X, Loader2,
} from "lucide-react";

// ─── API instance ─────────────────────────────────────────────────────────────

const API = axios.create({ baseURL: "https://captrack-backend-3c36.onrender.com/api" });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers["x-auth-token"] = token;
  return config;
});

type PastProject = { semester: string; title: string; team: string; members: number };

type Supervisor = {
  id: string;
  name: string;
  designation: string;
  department: string;
  email: string;
  avatar: string;
  expertise: string[];
  researchInterests: string;
  slotsTotal: number;
  slotsTaken: number;
  remaining: number;
  status: "available" | "limited" | "full";
  pastProjects: PastProject[];
  projectCount: number;
};

const slotStatusConfig: Record<string, { label: string; dot: string; bg: string; text: string }> = {
  available: { label: "Accepting Students", dot: "#10b981", bg: "#d1fae5", text: "#065f46" },
  limited: { label: "Limited Slots", dot: "#f59e0b", bg: "#fef3c7", text: "#92400e" },
  full: { label: "Quota Full", dot: "#ef4444", bg: "#fee2e2", text: "#b91c1c" },
};

export function SupervisorDirectory() {
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedDomains, setSelectedDomains] = useState<string[]>([]);
  const [selectedDesignation, setSelectedDesignation] = useState<string | null>(null);
  const [availabilityFilter, setAvailabilityFilter] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    API.get("/profiles/supervisors")
      .then((res) => setSupervisors(res.data.supervisors || []))
      .catch((err) => setError(err?.response?.data?.message || "Failed to load supervisor directory."))
      .finally(() => setLoading(false));
  }, []);

  const allDomains = Array.from(new Set(supervisors.flatMap((s) => s.expertise))).slice(0, 12);
  const allDesignations = Array.from(new Set(supervisors.map((s) => s.designation)));

  const toggleDomain = (d: string) => {
    setSelectedDomains((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const clearFilters = () => {
    setSelectedDomains([]);
    setSelectedDesignation(null);
    setAvailabilityFilter(null);
    setSearch("");
  };

  const handleRequestSupervision = async (sup: Supervisor) => {
    setBusyId(sup.id);
    try {
      const res = await API.post("/projects/request-supervision", { supervisorId: sup.id });
      setRequestedIds((prev) => [...prev, sup.id]);
      alert(res.data?.message || `Request sent to ${sup.name}.`);
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to send supervision request.");
    } finally {
      setBusyId(null);
    }
  };

  const filtered = supervisors.filter((s) => {
    const matchSearch =
      !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.expertise.some((e) => e.toLowerCase().includes(search.toLowerCase())) ||
      s.researchInterests.toLowerCase().includes(search.toLowerCase());
    const matchDomain = selectedDomains.length === 0 || selectedDomains.some((d) => s.expertise.includes(d));
    const matchDesignation = !selectedDesignation || s.designation === selectedDesignation;
    const matchAvailability = !availabilityFilter || s.status === availabilityFilter;
    return matchSearch && matchDomain && matchDesignation && matchAvailability;
  });

  const hasFilters = selectedDomains.length > 0 || selectedDesignation || availabilityFilter;

  return (
    <div className="p-6 max-w-screen-xl mx-auto" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Supervisor Directory</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Find a supervisor whose research interests align with your project goals
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card p-12 text-muted-foreground">
          <Loader2 size={18} className="animate-spin" />
          Loading supervisors...
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="lg:w-56 flex-shrink-0 space-y-5">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search supervisors..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-accent/30"
              />
            </div>

            <div className="bg-card rounded-2xl border border-border shadow-sm p-4">
              <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3" style={{ fontFamily: "'DM Mono', monospace" }}>
                Availability
              </div>
              <div className="space-y-1">
                {[null, "available", "limited", "full"].map((v) => (
                  <button
                    key={String(v)}
                    onClick={() => setAvailabilityFilter(v)}
                    className="w-full text-left px-3 py-2 rounded-xl text-sm transition-all"
                    style={{
                      background: availabilityFilter === v ? "rgba(8,145,178,0.1)" : "transparent",
                      color: availabilityFilter === v ? "#0891b2" : "#5a7190",
                      fontWeight: availabilityFilter === v ? 600 : 400,
                    }}
                  >
                    {v === null ? "All" : v === "available" ? "Accepting Students" : v === "limited" ? "Limited Slots" : "Quota Full"}
                  </button>
                ))}
              </div>
            </div>

            {allDesignations.length > 0 && (
              <div className="bg-card rounded-2xl border border-border shadow-sm p-4">
                <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3" style={{ fontFamily: "'DM Mono', monospace" }}>
                  Designation
                </div>
                <div className="space-y-1">
                  {allDesignations.map((d) => (
                    <button
                      key={d}
                      onClick={() => setSelectedDesignation(selectedDesignation === d ? null : d)}
                      className="w-full text-left px-3 py-1.5 rounded-lg text-xs transition-all"
                      style={{
                        background: selectedDesignation === d ? "rgba(8,145,178,0.1)" : "transparent",
                        color: selectedDesignation === d ? "#0891b2" : "#5a7190",
                        fontWeight: selectedDesignation === d ? 600 : 400,
                      }}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {allDomains.length > 0 && (
              <div className="bg-card rounded-2xl border border-border shadow-sm p-4">
                <div className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3" style={{ fontFamily: "'DM Mono', monospace" }}>
                  Research Focus
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {allDomains.map((d) => (
                    <button
                      key={d}
                      onClick={() => toggleDomain(d)}
                      className="text-xs px-2.5 py-1 rounded-full border transition-all"
                      style={{
                        background: selectedDomains.includes(d) ? "#0891b2" : "transparent",
                        color: selectedDomains.includes(d) ? "#fff" : "#5a7190",
                        borderColor: selectedDomains.includes(d) ? "#0891b2" : "var(--border)",
                      }}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center gap-1 py-2"
              >
                <X size={11} /> Clear all filters
              </button>
            )}
          </div>

          <div className="flex-1">
            <p className="text-sm text-muted-foreground mb-4">
              {filtered.length} supervisor{filtered.length !== 1 ? "s" : ""} found
            </p>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              {filtered.map((sup) => (
                <SupervisorCard
                  key={sup.id}
                  sup={sup}
                  selected={selectedId === sup.id}
                  onSelect={() => setSelectedId(selectedId === sup.id ? null : sup.id)}
                  onRequest={() => handleRequestSupervision(sup)}
                  requested={requestedIds.includes(sup.id)}
                  busy={busyId === sup.id}
                />
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-20 text-muted-foreground bg-card rounded-2xl border border-border">
                <BookOpen size={40} className="mx-auto mb-3 opacity-20" />
                <p className="font-medium">No supervisors match your search</p>
                <button onClick={clearFilters} className="mt-2 text-xs text-accent hover:opacity-80">
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SupervisorCard({
  sup,
  onSelect,
  selected,
  onRequest,
  requested,
  busy,
}: {
  sup: Supervisor;
  onSelect: () => void;
  selected: boolean;
  onRequest: () => void;
  requested: boolean;
  busy: boolean;
}) {
  const [showHistory, setShowHistory] = useState(false);
  const sc = slotStatusConfig[sup.status] || slotStatusConfig.available;

  return (
    <div
      className="bg-card rounded-2xl border shadow-sm p-5 transition-all cursor-pointer hover:shadow-md"
      style={{ borderColor: selected ? "#0891b2" : "var(--border)", borderWidth: selected ? "1.5px" : "1px" }}
      onClick={onSelect}
    >
      <div className="flex items-start gap-4 mb-4">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-base font-bold flex-shrink-0"
          style={{ background: "linear-gradient(135deg,rgba(30,58,95,0.12),rgba(8,145,178,0.08))", color: "#1e3a5f" }}
        >
          {sup.avatar}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-foreground">{sup.name}</div>
          <div className="text-xs text-muted-foreground">
            {sup.designation} · Dept. of {sup.department}
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
            <Mail size={10} />
            {sup.email}
          </div>
        </div>
        <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold flex-shrink-0" style={{ background: sc.bg, color: sc.text }}>
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: sc.dot }} />
          {sc.label}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-secondary rounded-xl p-2.5 text-center">
          <div className="font-bold text-foreground text-base" style={{ fontFamily: "'DM Mono', monospace" }}>
            {sup.projectCount}
          </div>
          <div className="text-xs text-muted-foreground">Supervised Projects</div>
        </div>
        <div className="bg-secondary rounded-xl p-2.5 text-center">
          <div className="font-bold text-base" style={{ color: sup.remaining > 0 ? "#10b981" : "#ef4444", fontFamily: "'DM Mono', monospace" }}>
            {sup.remaining}
          </div>
          <div className="text-xs text-muted-foreground">Slots Left</div>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
          <span>Supervision capacity</span>
          <span style={{ fontFamily: "'DM Mono', monospace" }}>
            {sup.slotsTaken}/{sup.slotsTotal}
          </span>
        </div>
        <div className="flex gap-1">
          {Array.from({ length: sup.slotsTotal }).map((_, i) => (
            <div key={i} className="flex-1 h-2 rounded-full" style={{ background: i < sup.slotsTaken ? "#0891b2" : "#e8eef5" }} />
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">{sup.researchInterests}</p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {sup.expertise.map((e) => (
          <span key={e} className="text-xs px-2.5 py-1 rounded-full border border-border text-muted-foreground">
            {e}
          </span>
        ))}
      </div>

      {sup.pastProjects.length > 0 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); setShowHistory(!showHistory); }}
            className="flex items-center gap-1.5 text-xs text-accent hover:opacity-80 transition-opacity font-medium mb-3"
          >
            <BookOpen size={12} />
            {sup.pastProjects.length} Supervised Project{sup.pastProjects.length !== 1 ? "s" : ""}
            {showHistory ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
          </button>

          {showHistory && (
            <div className="space-y-2 mb-4" onClick={(e) => e.stopPropagation()}>
              {sup.pastProjects.map((p, i) => (
                <div key={i} className="flex items-start gap-2 p-2.5 rounded-xl" style={{ background: "#f8fafc" }}>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-foreground truncate">{p.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                      <span>{p.semester}</span>·<span>{p.team}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <div className="flex gap-2">
        <button
          onClick={(e) => { e.stopPropagation(); window.location.href = `mailto:${sup.email}`; }}
          className="flex-1 py-2 rounded-xl text-xs font-semibold border border-border text-muted-foreground hover:bg-secondary transition-colors flex items-center justify-center gap-1"
        >
          <ExternalLink size={11} /> Email
        </button>
        <button
          disabled={sup.status === "full" || requested || busy}
          onClick={(e) => { e.stopPropagation(); onRequest(); }}
          className="flex-1 py-2 rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: sup.status === "full" ? "#94a3b8" : "linear-gradient(135deg,#1e3a5f,#2d5a8e)" }}
        >
          {sup.status === "full" ? "Quota Full" : requested ? "Request Sent" : busy ? "Sending..." : "Request Supervision"}
        </button>
      </div>
    </div>
  );
}
