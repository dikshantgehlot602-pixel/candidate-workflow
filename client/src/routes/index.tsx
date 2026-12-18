import { useEffect, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  CircleCheck,
  ClipboardCheck,
  Clock3,
  Eye,
  FileText,
  LayoutDashboard,
  LockKeyhole,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";

import {
  APPLICATION_SCHEMA,
  REVIEWER_ROLE_VALUES,
  ROLE_CAPABILITIES,
  ROLE_VALUES,
  STATUS_VALUES,
  TRANSITION_RULES,
  VALIDATION_TEMPLATE,
  type ApplicationRole,
  type ApplicationStatus,
  type PracticeApplication,
  type ReviewerRole,
  type TransitionRule,
} from "@/data/practiceData.js";
import { runValidationSuite, type ValidationOutcome } from "@/lib/practiceValidation";
import {
  fetchApplications,
  fetchValidation,
  updateApplicationStatus,
  type ApiApplication,
} from "@/lib/api";


type SectionId = "dashboard" | "workflow" | "applications" | "schema" | "validation" | "docs" | "review";
type FilterValue<T extends string> = "all" | T;

const NAV_ITEMS: { id: SectionId; label: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "workflow", label: "Workflow", icon: Workflow },
  { id: "applications", label: "Applications", icon: BriefcaseBusiness },
  { id: "review", label: "Review", icon: Eye },
  { id: "schema", label: "Schema", icon: FileText },
  { id: "validation", label: "Validation", icon: ClipboardCheck },
  { id: "docs", label: "README / Docs", icon: BookOpen },
];

const SECTION_INFO: Record<SectionId, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Candidate workflow dashboard",
    subtitle: "A clear view of application states, reviewers, and role access.",
  },
  workflow: {
    title: "Workflow designer",
    subtitle: "Explore candidate states and the permissions that govern each transition.",
  },
  applications: {
    title: "Applications",
    subtitle: "Search and inspect the fictional practice records used in this demo.",
  },
  schema: {
    title: "Application schema",
    subtitle: "Review the fields, accepted values, and data-handling constraints.",
  },
  validation: {
    title: "Validation lab",
    subtitle: "Run the included client-side checks against the practice data.",
  },
  docs: {
    title: "README / Docs",
    subtitle: "How this practice workflow is structured, tested, and limited.",
  },
  review: {
    title: "Recruiter review screen",
    subtitle: "Filter applications and change status through the backend API.",
  },
};

const STATUS_STYLES: Record<ApplicationStatus, string> = {
  pending: "bg-status-pending/25 text-status-pending-foreground",
  open: "bg-status-open/25 text-status-open-foreground",
  closed: "bg-status-closed/45 text-status-closed-foreground",
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Candidate Workflow Designer" },
      {
        name: "description",
        content: "Explore candidate states, synthetic applications, schema rules, and validation results.",
      },
      { property: "og:title", content: "Candidate Workflow Designer" },
      {
        property: "og:description",
        content: "Explore candidate states, synthetic applications, schema rules, and validation results.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [activeSection, setActiveSection] = useState<SectionId>("dashboard");
  const [applicationSearch, setApplicationSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterValue<ApplicationStatus>>("all");
  const [reviewerFilter, setReviewerFilter] = useState<FilterValue<ReviewerRole>>("all");
  const [roleFilter, setRoleFilter] = useState<FilterValue<ApplicationRole>>("all");
  const [selectedApplication, setSelectedApplication] = useState<PracticeApplication | null>(null);
  const [selectedTransitionId, setSelectedTransitionId] = useState(TRANSITION_RULES[0]?.id ?? "");
  const [validationResults, setValidationResults] = useState<ValidationOutcome[] | null>(null);

  // ---- Backend-connected state ----
  const [applications, setApplications] = useState<PracticeApplication[] | null>(null);
  const [loadingApps, setLoadingApps] = useState(true);
  const [appsError, setAppsError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationLoading, setValidationLoading] = useState(false);

  // ---- Task 03: Recruiter review state ----
  const [reviewLoadingId, setReviewLoadingId] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  // Fetch applications from backend on mount
  useEffect(() => {
    let cancelled = false;
    setLoadingApps(true);
    fetchApplications()
      .then((data: ApiApplication[]) => {
        if (cancelled) return;
        setApplications(data as PracticeApplication[]);
        setAppsError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setAppsError(err instanceof Error ? err.message : "Failed to load applications");
      })
      .finally(() => {
        if (!cancelled) setLoadingApps(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const sourceApplications = applications ?? [];

  const filteredApplications = useMemo(() => {
    const query = applicationSearch.trim().toLowerCase();
    return sourceApplications.filter((application) => {
      const matchesSearch = !query || application.application_id.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "all" || application.status === statusFilter;
      const matchesReviewer = reviewerFilter === "all" || application.reviewer_role === reviewerFilter;
      const matchesRole = roleFilter === "all" || application.role === roleFilter;
      return matchesSearch && matchesStatus && matchesReviewer && matchesRole;
    });
  }, [applicationSearch, roleFilter, reviewerFilter, statusFilter, sourceApplications]);

  const selectedTransition =
    TRANSITION_RULES.find((transition) => transition.id === selectedTransitionId) ?? TRANSITION_RULES[0];

  const navigateToApplications = (status: FilterValue<ApplicationStatus> = "all") => {
    setStatusFilter(status);
    setActiveSection("applications");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetFilters = () => {
    setApplicationSearch("");
    setStatusFilter("all");
    setReviewerFilter("all");
    setRoleFilter("all");
  };

  const runValidation = async () => {
    setValidationLoading(true);
    setValidationError(null);
    try {
      const apiResults = await fetchValidation();
      setValidationResults(apiResults as ValidationOutcome[]);
    } catch (err) {
      const localResults = runValidationSuite(sourceApplications);
      setValidationResults(localResults);
      setValidationError(
        `Backend validation unavailable (${err instanceof Error ? err.message : "unknown error"}). Showing client-side results.`
      );
    } finally {
      setValidationLoading(false);
    }
  };

  // Task 03: change status via backend PATCH endpoint
  const handleStatusChange = async (
    id: string,
    newStatus: "pending" | "open" | "closed"
  ) => {
    setReviewLoadingId(id);
    setReviewError(null);
    try {
      await updateApplicationStatus(id, newStatus);
      const refreshed = await fetchApplications();
      setApplications(refreshed as PracticeApplication[]);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setReviewLoadingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground lg:flex">
      <aside className="sticky top-0 z-30 hidden h-screen w-[254px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <BrandBlock />
        <div className="px-4 pb-2 pt-7">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[0.17em] text-muted-foreground">
            Workspace
          </p>
        </div>
        <nav aria-label="Primary navigation" className="flex-1 space-y-1 px-3">
          {NAV_ITEMS.map((item) => (
            <NavigationButton
              key={item.id}
              item={item}
              active={activeSection === item.id}
              onClick={() => setActiveSection(item.id)}
            />
          ))}
        </nav>
        <div className="m-4 rounded-2xl border border-primary/15 bg-primary/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            Practice environment
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            No live records, accounts, or external services are connected.
          </p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="border-b border-border bg-card px-4 pb-3 pt-4 lg:hidden">
          <BrandBlock compact />
          <nav aria-label="Primary navigation" className="mt-4 flex gap-1 overflow-x-auto pb-1">
            {NAV_ITEMS.map((item) => (
              <NavigationButton
                key={item.id}
                item={item}
                active={activeSection === item.id}
                onClick={() => setActiveSection(item.id)}
                compact
              />
            ))}
          </nav>
        </div>

        <header className="sticky top-0 z-20 hidden items-center justify-between border-b border-border/80 bg-background/90 px-7 py-4 backdrop-blur-md lg:flex xl:px-10">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-muted-foreground">
              Recruitment operations
            </p>
            <h1 className="mt-1 truncate text-lg font-semibold tracking-tight text-foreground">
              {SECTION_INFO[activeSection].title}
            </h1>
          </div>
          <SyntheticLabel />
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 pb-8 pt-5 sm:px-7 lg:px-8 lg:pt-7 xl:px-10">
          <div className="mb-6 flex items-start justify-between gap-4 lg:hidden">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-muted-foreground">
                Recruitment operations
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight">{SECTION_INFO[activeSection].title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{SECTION_INFO[activeSection].subtitle}</p>
            </div>
            <SyntheticLabel />
          </div>

          {loadingApps ? (
            <LoadingState />
          ) : appsError ? (
            <ErrorState message={appsError} />
          ) : (
            <>
              {activeSection === "dashboard" && (
                <Dashboard applications={sourceApplications} onViewApplications={navigateToApplications} />
              )}
              {activeSection === "workflow" && (
                <WorkflowSection
                  applications={sourceApplications}
                  selectedTransition={selectedTransition}
                  selectedTransitionId={selectedTransitionId}
                  onSelectTransition={setSelectedTransitionId}
                />
              )}
              {activeSection === "applications" && (
                <ApplicationsSection
                  applications={sourceApplications}
                  search={applicationSearch}
                  statusFilter={statusFilter}
                  reviewerFilter={reviewerFilter}
                  roleFilter={roleFilter}
                  filteredApplications={filteredApplications}
                  onSearch={setApplicationSearch}
                  onStatusFilter={setStatusFilter}
                  onReviewerFilter={setReviewerFilter}
                  onRoleFilter={setRoleFilter}
                  onResetFilters={resetFilters}
                  onOpenApplication={setSelectedApplication}
                />
              )}
              {activeSection === "review" && (
                <RecruiterReviewSection
                  applications={sourceApplications}
                  onStatusChange={handleStatusChange}
                  loadingId={reviewLoadingId}
                  error={reviewError}
                />
              )}
              {activeSection === "schema" && <SchemaSection />}
              {activeSection === "validation" && (
                <ValidationSection
                  results={validationResults}
                  loading={validationLoading}
                  error={validationError}
                  onRun={runValidation}
                />
              )}
              {activeSection === "docs" && <DocsSection />}
            </>
          )}

          <footer className="mt-10 flex flex-col gap-3 border-t border-border pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>Candidate Workflow Designer · Practice only · Synthetic data served by local backend.</p>
            <SyntheticLabel />
          </footer>
        </main>
      </div>

      {selectedApplication && (
        <ApplicationDrawer application={selectedApplication} onClose={() => setSelectedApplication(null)} />
      )}
    </div>
  );
}

/* ===== Task 03: Recruiter Review Screen ===== */
function RecruiterReviewSection({
  applications,
  onStatusChange,
  loadingId,
  error,
}: {
  applications: PracticeApplication[];
  onStatusChange: (id: string, status: "pending" | "open" | "closed") => void;
  loadingId: string | null;
  error: string | null;
}) {
  const [statusFilter, setStatusFilter] = useState<FilterValue<ApplicationStatus>>("all");
  const [reviewerFilter, setReviewerFilter] = useState<FilterValue<ReviewerRole>>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return applications.filter((app) => {
      const mSearch = !q || app.application_id.toLowerCase().includes(q);
      const mStatus = statusFilter === "all" || app.status === statusFilter;
      const mReviewer = reviewerFilter === "all" || app.reviewer_role === reviewerFilter;
      return mSearch && mStatus && mReviewer;
    });
  }, [applications, search, statusFilter, reviewerFilter]);

  return (
    <>
      <SectionIntro
        eyebrow="Recruiter · review screen"
        title="Review applications"
        description="Filter by status and reviewer, then change an application's status through the backend API."
        action={
          <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <Eye className="size-3.5" aria-hidden="true" />{filtered.length} shown
          </span>
        }
      />

      {error && (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-xs leading-5 text-destructive sm:p-5">
          <p className="font-semibold">Status update error</p>
          <p className="mt-1 text-muted-foreground">{error}</p>
        </div>
      )}

      <section className="mb-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(230px,1.4fr)_repeat(2,minmax(140px,0.8fr))]">
          <label className="relative block">
            <span className="sr-only">Search by application ID</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              aria-label="Search by application ID"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search application ID..."
              className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/75 focus:border-primary/60 focus:ring-2 focus:ring-ring/20"
            />
          </label>
          <FilterSelect
            label="Filter by status"
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as FilterValue<ApplicationStatus>)}
            options={STATUS_VALUES}
            allLabel="All statuses"
          />
          <FilterSelect
            label="Filter by reviewer role"
            value={reviewerFilter}
            onChange={(v) => setReviewerFilter(v as FilterValue<ReviewerRole>)}
            options={REVIEWER_ROLE_VALUES}
            allLabel="All reviewers"
          />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <caption className="sr-only">Recruiter review table with status change actions.</caption>
            <thead>
              <tr className="bg-muted/45 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                <th scope="col" className="px-5 py-3.5">Application ID</th>
                <th scope="col" className="px-4 py-3.5">Role</th>
                <th scope="col" className="px-4 py-3.5">Status</th>
                <th scope="col" className="px-4 py-3.5">Reviewer</th>
                <th scope="col" className="px-4 py-3.5">Change status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/80">
              {filtered.map((app) => (
                <tr key={app.application_id} className="text-sm">
                  <td className="px-5 py-4 font-semibold text-primary">{app.application_id}</td>
                  <td className="px-4 py-4 capitalize text-foreground">{app.role}</td>
                  <td className="px-4 py-4"><StatusBadge status={app.status} /></td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 text-xs capitalize text-foreground">
                      {app.reviewer_role === "viewer" ? (
                        <Eye className="size-3.5 text-muted-foreground" aria-hidden="true" />
                      ) : (
                        <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
                      )}
                      {app.reviewer_role}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex gap-1.5">
                      {(["pending", "open", "closed"] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          disabled={app.status === s || loadingId === app.application_id}
                          onClick={() => onStatusChange(app.application_id, s)}
                          className={`rounded-lg px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wide transition disabled:opacity-40 ${
                            app.status === s
                              ? "bg-primary/10 text-primary cursor-default"
                              : "border border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                          }`}
                        >
                          {loadingId === app.application_id ? "…" : s}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center">
                    <div className="mx-auto flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                      <Search className="size-4" aria-hidden="true" />
                    </div>
                    <p className="mt-3 text-sm font-semibold">No applications match</p>
                    <p className="mt-1 text-xs text-muted-foreground">Try another ID or clear one of the filters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-5 py-3 text-xs text-muted-foreground">
          <span>Showing {filtered.length} of {applications.length} records</span>
          <span>Status changes go through PATCH /api/applications/:id/status</span>
        </div>
      </section>
    </>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-12 text-center">
      <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      <p className="mt-4 text-sm font-semibold">Loading applications from backend…</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Make sure the server is running at http://localhost:4000
      </p>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
      <p className="text-sm font-semibold text-destructive">Could not load applications</p>
      <p className="mt-2 text-xs text-muted-foreground">{message}</p>
      <p className="mt-3 text-xs text-muted-foreground">
        Start the backend: <code className="rounded bg-muted px-1.5 py-0.5 font-mono">cd server && npm run dev</code>
      </p>
    </div>
  );
}

function BrandBlock({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${compact ? "" : "px-5 pb-5 pt-6"}`}>
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Workflow className="size-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold tracking-tight text-foreground">Northstar Talent</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">Candidate operations</p>
      </div>
    </div>
  );
}

function SyntheticLabel() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-primary">
      <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
      Synthetic data
    </span>
  );
}

function NavigationButton({
  item,
  active,
  onClick,
  compact = false,
}: {
  item: { id: SectionId; label: string; icon: LucideIcon };
  active: boolean;
  onClick: () => void;
  compact?: boolean;
}) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      className={`group flex shrink-0 items-center gap-3 rounded-xl text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${compact
        ? `px-3 py-2 ${active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`
        : `w-full px-3 py-2.5 ${active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`
        }`}
    >
      <Icon className="size-[17px] shrink-0" strokeWidth={active ? 2.2 : 1.8} aria-hidden="true" />
      <span className="whitespace-nowrap">{item.label}</span>
      {!compact && active && <ChevronRight className="ml-auto size-4" aria-hidden="true" />}
    </button>
  );
}

function SectionIntro({ eyebrow, title, description, action }: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-[28px]">{title}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

function PanelHeading({ icon: Icon, title, description }: {
  icon: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-[18px]" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {description && <p className="mt-1 text-xs leading-5 text-muted-foreground">{description}</p>}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_STYLES[status]}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  );
}

function Dashboard({ applications, onViewApplications }: {
  applications: PracticeApplication[];
  onViewApplications: (status?: FilterValue<ApplicationStatus>) => void;
}) {
  const statusCounts = {
    pending: applications.filter((app) => app.status === "pending").length,
    open: applications.filter((app) => app.status === "open").length,
    closed: applications.filter((app) => app.status === "closed").length,
  };
  const reviewerCounts = REVIEWER_ROLE_VALUES.map((role) => ({
    label: role,
    value: applications.filter((app) => app.reviewer_role === role).length,
    color: role === "recruiter" ? "bg-primary" : "bg-status-closed",
  }));
  const applicationRoleCounts = ROLE_VALUES.map((role) => ({
    label: role,
    value: applications.filter((app) => app.role === role).length,
    color: role === "owner" ? "bg-primary" : role === "agent" ? "bg-status-open" : "bg-status-pending",
  }));

  return (
    <>
      <SectionIntro
        eyebrow="Dashboard · practice dataset"
        title="Good morning, team"
        description="A compact overview of the fictional application queue and its current review distribution."
        action={
          <button
            type="button"
            onClick={() => onViewApplications("all")}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground shadow-sm transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            View applications <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryCard
          label="Total applications"
          value={applications.length}
          detail="All practice records"
          icon={BriefcaseBusiness}
          onClick={() => onViewApplications("all")}
        />
        <SummaryCard label="Pending" value={statusCounts.pending} detail="Awaiting review" icon={Clock3} tone="pending" onClick={() => onViewApplications("pending")} />
        <SummaryCard label="Open" value={statusCounts.open} detail="Currently in review" icon={Activity} tone="open" onClick={() => onViewApplications("open")} />
        <SummaryCard label="Closed" value={statusCounts.closed} detail="Review completed" icon={CircleCheck} tone="closed" onClick={() => onViewApplications("closed")} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <PanelHeading icon={Activity} title="Application status" description="Every record has one current candidate state." />
          <div className="mb-5 flex h-3 overflow-hidden rounded-full bg-muted" aria-label="Application status distribution">
            <div className="bg-status-pending" style={{ width: `${(statusCounts.pending / Math.max(applications.length, 1)) * 100}%` }} />
            <div className="bg-status-open" style={{ width: `${(statusCounts.open / Math.max(applications.length, 1)) * 100}%` }} />
            <div className="bg-status-closed" style={{ width: `${(statusCounts.closed / Math.max(applications.length, 1)) * 100}%` }} />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {STATUS_VALUES.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => onViewApplications(status)}
                className="rounded-xl border border-border/80 p-3 text-left transition hover:border-primary/35 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={status} />
                  <span className="text-lg font-semibold tabular-nums">{statusCounts[status]}</span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{Math.round((statusCounts[status] / Math.max(applications.length, 1)) * 100)}% of sample</p>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <PanelHeading icon={Users} title="Reviewers & application roles" description="Counts by reviewer access and application role." />
          <div className="grid gap-6 sm:grid-cols-2">
            <BreakdownList title="Reviewer role" items={reviewerCounts} total={applications.length} />
            <BreakdownList title="Application role" items={applicationRoleCounts} total={applications.length} />
          </div>
        </section>
      </div>

      <section className="mt-5 rounded-2xl border border-primary/15 bg-primary/5 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
            <Sparkles className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">A deliberately small practice case</h3>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              These {applications.length} generated rows demonstrate the workflow only. Dates are labels, not calendar values, and no real candidate information is present.
            </p>
          </div>
        </div>
        <span className="mt-4 inline-flex shrink-0 items-center gap-2 text-xs font-semibold text-primary sm:mt-0">
          <ShieldCheck className="size-4" aria-hidden="true" /> Safe to explore
        </span>
      </section>
    </>
  );
}

function SummaryCard({ label, value, detail, icon: Icon, tone, onClick }: {
  label: string;
  value: number;
  detail: string;
  icon: LucideIcon;
  tone?: ApplicationStatus;
  onClick: () => void;
}) {
  const iconTone = tone === "pending"
    ? "bg-status-pending/25 text-status-pending-foreground"
    : tone === "open"
      ? "bg-status-open/25 text-status-open-foreground"
      : tone === "closed"
        ? "bg-status-closed/45 text-status-closed-foreground"
        : "bg-primary/10 text-primary";
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums text-foreground">{value}</p>
        </div>
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconTone}`}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{detail}</p>
    </button>
  );
}

function BreakdownList({ title, items, total }: {
  title: string;
  items: { label: string; value: number; color: string }[];
  total: number;
}) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="font-semibold text-foreground">{title}</span>
        <span className="text-muted-foreground">{total} total</span>
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
              <span className="capitalize text-muted-foreground">{item.label}</span>
              <span className="font-semibold tabular-nums text-foreground">{item.value}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div className={`h-full rounded-full ${item.color}`} style={{ width: `${(item.value / Math.max(total, 1)) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WorkflowSection({ applications, selectedTransition, selectedTransitionId, onSelectTransition }: {
  applications: PracticeApplication[];
  selectedTransition: TransitionRule | undefined;
  selectedTransitionId: string;
  onSelectTransition: (id: string) => void;
}) {
  const stateCounts = {
    pending: applications.filter((app) => app.status === "pending").length,
    open: applications.filter((app) => app.status === "open").length,
    closed: applications.filter((app) => app.status === "closed").length,
  };
  const stateDetails: { status: ApplicationStatus; description: string }[] = [
    { status: "pending", description: "Received and waiting for an authorized review." },
    { status: "open", description: "Assessment is underway with an assigned reviewer." },
    { status: "closed", description: "Review is complete and no further transition is available." },
  ];

  return (
    <>
      <SectionIntro
        eyebrow="Workflow · state machine"
        title="From intake to outcome"
        description="Choose either connector to inspect its starting state, destination, allowed actors, and condition. This is an illustrative permission model for the practice case."
      />

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">Candidate states</h3>
            <p className="mt-1 text-xs text-muted-foreground">Applications move forward through the review process.</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            3 states · 2 transitions
          </span>
        </div>

        <div className="grid items-stretch gap-3 md:grid-cols-[minmax(0,1fr)_170px_minmax(0,1fr)_170px_minmax(0,1fr)] md:gap-2">
          {stateDetails.map((state, index) => (
            <div key={state.status} className="contents">
              <div className="flex min-h-[148px] flex-col justify-between rounded-2xl border border-border bg-background p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <StatusBadge status={state.status} />
                    <p className="mt-3 text-xs leading-5 text-muted-foreground">{state.description}</p>
                  </div>
                  <span className="rounded-lg bg-muted px-2 py-1 text-xs font-semibold tabular-nums text-foreground">
                    {stateCounts[state.status]}
                  </span>
                </div>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Current records</p>
              </div>
              {index < TRANSITION_RULES.length && (
                <TransitionConnector
                  transition={TRANSITION_RULES[index]}
                  active={selectedTransitionId === TRANSITION_RULES[index]?.id}
                  onClick={() => {
                    const transition = TRANSITION_RULES[index];
                    if (transition) onSelectTransition(transition.id);
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_0.9fr]">
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <PanelHeading icon={Activity} title="Selected transition" description="Permission labels are explicit assumptions for this demo." />
          {selectedTransition ? (
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={selectedTransition.from} />
                <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
                <StatusBadge status={selectedTransition.to} />
                <span className="ml-auto rounded-full border border-border bg-card px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {selectedTransition.label}
                </span>
              </div>
              <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                <DetailField label="From state" value={selectedTransition.from} capitalize />
                <DetailField label="To state" value={selectedTransition.to} capitalize />
                <DetailField label="Reviewer access" value={selectedTransition.reviewerRoles.join(", ")} capitalize />
                <DetailField label="Application roles" value={selectedTransition.applicationRoles.join(", ")} capitalize />
                <div className="sm:col-span-2">
                  <DetailField label="Condition" value={selectedTransition.condition} />
                </div>
              </dl>
            </div>
          ) : (
            <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">Choose a transition connector above to view its rules.</p>
          )}
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-border p-3 text-xs leading-5 text-muted-foreground">
            <Eye className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            Viewers may inspect all states but cannot trigger a transition. Requesters can submit a new application into pending only.
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <PanelHeading icon={LockKeyhole} title="Roles & permissions" description="Reviewer access and application roles are separate axes." />
          <div className="divide-y divide-border">
            {ROLE_CAPABILITIES.map((item) => (
              <div key={item.name} className="grid grid-cols-[90px_minmax(0,1fr)] gap-3 py-3 first:pt-0 last:pb-0 sm:grid-cols-[112px_minmax(0,1fr)]">
                <div>
                  <span className="block text-xs font-semibold capitalize text-foreground">{item.name}</span>
                  <span className="mt-1 block text-[10px] text-muted-foreground">{item.kind}</span>
                </div>
                <p className="text-xs leading-5 text-muted-foreground">{item.capability}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function TransitionConnector({ transition, active, onClick }: {
  transition: TransitionRule | undefined;
  active: boolean;
  onClick: () => void;
}) {
  if (!transition) return null;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-[74px] flex-col items-center justify-center gap-2 rounded-xl border px-3 py-2 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:min-h-[110px] md:border-transparent ${active ? "border-primary/25 bg-primary/5 text-primary" : "border-border bg-muted/35 text-muted-foreground hover:bg-muted"}`}
    >
      <span className="flex items-center gap-1 text-xs font-semibold">
        <span className="md:hidden">{transition.from} → {transition.to}</span>
        <ArrowRight className="hidden size-4 md:block" aria-hidden="true" />
        <ArrowRight className="size-3 md:hidden" aria-hidden="true" />
      </span>
      <span className="text-[10px] leading-4">Allowed: {transition.reviewerRoles.join(", ")} · {transition.applicationRoles.join(", ")}</span>
    </button>
  );
}

function ApplicationsSection({
  applications,
  search,
  statusFilter,
  reviewerFilter,
  roleFilter,
  filteredApplications,
  onSearch,
  onStatusFilter,
  onReviewerFilter,
  onRoleFilter,
  onResetFilters,
  onOpenApplication,
}: {
  applications: PracticeApplication[];
  search: string;
  statusFilter: FilterValue<ApplicationStatus>;
  reviewerFilter: FilterValue<ReviewerRole>;
  roleFilter: FilterValue<ApplicationRole>;
  filteredApplications: PracticeApplication[];
  onSearch: (value: string) => void;
  onStatusFilter: (value: FilterValue<ApplicationStatus>) => void;
  onReviewerFilter: (value: FilterValue<ReviewerRole>) => void;
  onRoleFilter: (value: FilterValue<ApplicationRole>) => void;
  onResetFilters: () => void;
  onOpenApplication: (application: PracticeApplication) => void;
}) {
  const openRow = (event: ReactKeyboardEvent<HTMLTableRowElement>, application: PracticeApplication) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpenApplication(application);
    }
  };
  const hasFilters = search || statusFilter !== "all" || reviewerFilter !== "all" || roleFilter !== "all";

  return (
    <>
      <SectionIntro
        eyebrow="Applications · synthetic records"
        title="Practice application queue"
        description="Search by application ID, narrow the list with filters, or open any row for its full record and next-step permissions."
        action={<span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground"><BriefcaseBusiness className="size-3.5" aria-hidden="true" />{filteredApplications.length} shown</span>}
      />

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(230px,1.4fr)_repeat(3,minmax(130px,0.8fr))_auto]">
            <label className="relative block">
              <span className="sr-only">Search by application ID</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                aria-label="Search by application ID"
                value={search}
                onChange={(event) => onSearch(event.target.value)}
                placeholder="Search application ID..."
                className="h-10 w-full rounded-xl border border-input bg-background pl-9 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/75 focus:border-primary/60 focus:ring-2 focus:ring-ring/20"
              />
            </label>
            <FilterSelect label="Filter by status" value={statusFilter} onChange={(value) => onStatusFilter(value as FilterValue<ApplicationStatus>)} options={STATUS_VALUES} allLabel="All statuses" />
            <FilterSelect label="Filter by reviewer role" value={reviewerFilter} onChange={(value) => onReviewerFilter(value as FilterValue<ReviewerRole>)} options={REVIEWER_ROLE_VALUES} allLabel="All reviewers" />
            <FilterSelect label="Filter by role" value={roleFilter} onChange={(value) => onRoleFilter(value as FilterValue<ApplicationRole>)} options={ROLE_VALUES} allLabel="All roles" />
            <button
              type="button"
              onClick={onResetFilters}
              disabled={!hasFilters}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border px-3 text-xs font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45"
            >
              <SlidersHorizontal className="size-3.5" aria-hidden="true" /> Reset
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[790px] border-collapse text-left">
            <caption className="sr-only">Synthetic candidate applications matching the active filters.</caption>
            <thead>
              <tr className="bg-muted/45 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                <th scope="col" className="px-5 py-3.5">Application ID</th>
                <th scope="col" className="px-4 py-3.5">Application role</th>
                <th scope="col" className="px-4 py-3.5">Status</th>
                <th scope="col" className="px-4 py-3.5">Submitted date</th>
                <th scope="col" className="px-4 py-3.5">Reviewer role</th>
                <th scope="col" className="px-4 py-3.5"><span className="sr-only">Open details</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/80">
              {filteredApplications.map((application) => (
                <tr
                  key={application.application_id}
                  tabIndex={0}
                  aria-label={`Open ${application.application_id} details`}
                  onClick={() => onOpenApplication(application)}
                  onKeyDown={(event) => openRow(event, application)}
                  className="cursor-pointer text-sm transition-colors hover:bg-muted/45 focus-visible:bg-muted/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <td className="px-5 py-4 font-semibold text-primary">{application.application_id}</td>
                  <td className="px-4 py-4 capitalize text-foreground">{application.role}</td>
                  <td className="px-4 py-4"><StatusBadge status={application.status} /></td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs text-muted-foreground">{application.submitted_date}</td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center gap-1.5 text-xs capitalize text-foreground">
                      {application.reviewer_role === "viewer" ? <Eye className="size-3.5 text-muted-foreground" aria-hidden="true" /> : <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />}
                      {application.reviewer_role}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <button
                      type="button"
                      aria-label={`View ${application.application_id}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        onOpenApplication(application);
                      }}
                      className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredApplications.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <div className="mx-auto flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground"><Search className="size-4" aria-hidden="true" /></div>
                    <p className="mt-3 text-sm font-semibold">No applications match</p>
                    <p className="mt-1 text-xs text-muted-foreground">Try another ID or clear one of the filters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-5 py-3 text-xs text-muted-foreground">
          <span>Showing {filteredApplications.length} of {applications.length} practice records</span>
          <span>Submitted dates are placeholders</span>
        </div>
      </section>
    </>
  );
}

function FilterSelect<T extends string>({ label, value, onChange, options, allLabel }: {
  label: string;
  value: FilterValue<T>;
  onChange: (value: FilterValue<T>) => void;
  options: readonly T[];
  allLabel: string;
}) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value as FilterValue<T>)}
        className="h-10 w-full appearance-none rounded-xl border border-input bg-background px-3 pr-9 text-xs font-medium capitalize text-foreground outline-none transition focus:border-primary/60 focus:ring-2 focus:ring-ring/20"
      >
        <option value="all">{allLabel}</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
      <ChevronRight className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 rotate-90 text-muted-foreground" aria-hidden="true" />
    </label>
  );
}

function ApplicationDrawer({ application, onClose }: { application: PracticeApplication; onClose: () => void }) {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  const nextTransitions = TRANSITION_RULES.filter(
    (transition) =>
      transition.from === application.status &&
      (transition.applicationRoles.includes(application.role) || transition.reviewerRoles.includes(application.reviewer_role)),
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-foreground/30 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section role="dialog" aria-modal="true" aria-labelledby="application-drawer-title" className="flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-border bg-card shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-5 sm:px-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-primary">Application details</p>
            <h2 id="application-drawer-title" className="mt-1 text-xl font-semibold tracking-tight">{application.application_id}</h2>
            <p className="mt-1 text-xs text-muted-foreground">Fictional practice record</p>
          </div>
          <button type="button" aria-label="Close application details" onClick={onClose} className="rounded-xl border border-border p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 space-y-6 p-5 sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={application.status} />
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium capitalize text-muted-foreground">{application.role} role</span>
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium capitalize text-muted-foreground">{application.reviewer_role} reviewer</span>
          </div>

          <section>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">Full record</h3>
            <dl className="overflow-hidden rounded-xl border border-border">
              <DetailField label="Application ID" value={application.application_id} />
              <DetailField label="Role" value={application.role} capitalize />
              <DetailField label="Status" value={application.status} capitalize />
              <DetailField label="Submitted date" value={application.submitted_date} />
              <DetailField label="Reviewer role" value={application.reviewer_role} capitalize last />
            </dl>
          </section>

          <section>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">Allowed next transitions</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Based on the current state and the illustrative permissions assigned to this row.</p>
            {nextTransitions.length > 0 ? (
              <div className="mt-3 space-y-2">
                {nextTransitions.map((transition) => (
                  <div key={transition.id} className="rounded-xl border border-border bg-background p-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold">{transition.label}</span>
                      <span className="text-xs text-muted-foreground">{transition.from} <ArrowRight className="inline size-3.5" aria-hidden="true" /> {transition.to}</span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">Trigger roles: {transition.reviewerRoles.join(", ")} · {transition.applicationRoles.join(", ")}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-border bg-muted/50 p-3.5 text-xs leading-5 text-muted-foreground">
                <LockKeyhole className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                No next transition is available for this record in the practice permission model.
              </div>
            )}
          </section>

          <div className="rounded-xl border border-primary/15 bg-primary/5 p-3.5 text-xs leading-5 text-muted-foreground">
            <span className="font-semibold text-foreground">Date note: </span>
            “{application.submitted_date}” is a placeholder label, not a parsed date.
          </div>
        </div>
        <div className="border-t border-border px-5 py-4 text-xs text-muted-foreground sm:px-7">Synthetic data · Not a real applicant record</div>
      </section>
    </div>
  );
}

function DetailField({ label, value, capitalize = false, last = false }: {
  label: string;
  value: string;
  capitalize?: boolean;
  last?: boolean;
}) {
  return (
    <div className={`grid grid-cols-[minmax(115px,0.7fr)_minmax(0,1.3fr)] gap-3 px-3.5 py-3 sm:px-4 ${last ? "" : "border-b border-border"}`}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={`break-words text-right text-xs font-medium text-foreground ${capitalize ? "capitalize" : ""}`}>{value}</dd>
    </div>
  );
}

function SchemaSection() {
  return (
    <>
      <SectionIntro
        eyebrow="Schema · data dictionary"
        title="A small, explicit contract"
        description="The practice dataset follows this field dictionary. Text IDs are preserved and submitted dates remain visibly marked as placeholders."
      />
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
          <PanelHeading icon={FileText} title="Application fields" description="Required properties for each row in the practice array." />
          <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">{APPLICATION_SCHEMA.length} fields</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left">
            <caption className="sr-only">Application data fields, types, allowed values, and constraints.</caption>
            <thead>
              <tr className="bg-muted/45 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                <th scope="col" className="px-5 py-3.5">Field name</th>
                <th scope="col" className="px-4 py-3.5">Type</th>
                <th scope="col" className="px-4 py-3.5">Allowed values</th>
                <th scope="col" className="px-5 py-3.5">Constraints</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {APPLICATION_SCHEMA.map((field) => (
                <tr key={field.field} className="align-top text-sm">
                  <th scope="row" className="px-5 py-4 font-mono text-xs font-semibold text-primary">{field.field}</th>
                  <td className="px-4 py-4 text-xs text-foreground">{field.type}</td>
                  <td className="max-w-[260px] px-4 py-4 text-xs leading-5 text-foreground">{field.allowedValues}</td>
                  <td className="max-w-[440px] px-5 py-4 text-xs leading-5 text-muted-foreground">{field.constraints}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-5 grid gap-4 md:grid-cols-2">
        <NoteCard icon={ShieldCheck} title="Identifier preservation" text="application_id is opaque text. The demo displays the supplied value as-is and does not infer a numeric meaning." />
        <NoteCard icon={Clock3} title="Placeholder date handling" text="The practice labels look like “Submitted Date 4”. They satisfy the demo's non-empty string check but are not ISO dates." />
      </section>
    </>
  );
}

function NoteCard({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="size-4" aria-hidden="true" /></div>
      <div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{text}</p></div>
    </div>
  );
}

function ValidationSection({ results, loading, error, onRun }: {
  results: ValidationOutcome[] | null;
  loading: boolean;
  error: string | null;
  onRun: () => void;
}) {
  return (
    <>
      <SectionIntro
        eyebrow="Validation · checks"
        title="Check the sample against its schema"
        description="Run all three included cases. The negative cases use intentionally invalid example inputs and do not alter the 24 practice rows."
        action={
          <button
            type="button"
            onClick={onRun}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60"
          >
            {loading ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                Running…
              </>
            ) : (
              <>
                <Activity className="size-4" aria-hidden="true" /> Run validation
              </>
            )}
          </button>
        }
      />

      {error && (
        <div className="mb-5 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-xs leading-5 text-destructive sm:p-5">
          <p className="font-semibold">Validation note</p>
          <p className="mt-1 text-muted-foreground">{error}</p>
        </div>
      )}

      {!results && !loading && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-4 sm:p-5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary"><Sparkles className="size-4" aria-hidden="true" /></div>
          <div><p className="text-sm font-semibold">Ready to run</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Runs the backend validation endpoint at /api/validation. Results reset on refresh.</p></div>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-sm font-semibold">Validation test cases</h3>
            <p className="mt-1 text-xs text-muted-foreground">Three expected outcomes · {results ? "latest run shown" : "not run yet"}</p>
          </div>
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">{VALIDATION_TEMPLATE.length} tests</span>
        </div>
        <div className="divide-y divide-border">
          {VALIDATION_TEMPLATE.map((test) => {
            const result = results?.find((item) => item.test_id === test.test_id);
            return (
              <article key={test.test_id} className="grid gap-3 p-4 sm:grid-cols-[70px_minmax(140px,0.85fr)_minmax(180px,1.2fr)_minmax(150px,1fr)_100px] sm:items-start sm:gap-4 sm:px-6 sm:py-5">
                <div className="flex items-center gap-2 sm:block">
                  <span className="font-mono text-xs font-bold text-primary">{test.test_id}</span>
                  <span className="sm:hidden text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Test</span>
                </div>
                <div><p className="text-sm font-semibold">{test.test_case}</p><p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground sm:hidden">Test case</p></div>
                <div><p className="text-xs leading-5 text-muted-foreground">{test.expected}</p><p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground sm:hidden">Expected</p></div>
                <div>
                  <p className="text-xs leading-5 text-foreground">{result?.observed ?? (loading ? "Running…" : "Not run")}</p>
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground sm:hidden">Observed</p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-start">
                  {result ? <OutcomeBadge outcome={result.pass_fail} /> : <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{loading ? "Running" : "Not run"}</span>}
                  {result && (
                    <details className="group">
                      <summary className="cursor-pointer list-none text-xs font-semibold text-primary marker:hidden focus-visible:outline-none focus-visible:underline">Show evidence</summary>
                      <pre className="mt-2 whitespace-pre-wrap rounded-lg bg-muted p-2.5 text-[10px] leading-4 text-muted-foreground">{result.evidence}</pre>
                    </details>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
      {results && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-xs text-muted-foreground">
          <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />
          Validation complete. Results are temporary and will reset when this page refreshes.
        </div>
      )}
    </>
  );
}

function OutcomeBadge({ outcome }: { outcome: ValidationOutcome["pass_fail"] }) {
  const passed = outcome === "PASS";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wide ${passed ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}>
      {passed ? <Check className="size-3" aria-hidden="true" /> : <X className="size-3" aria-hidden="true" />}
      {outcome}
    </span>
  );
}

function DocsSection() {
  const docs = [
    { number: "01", title: "Tools used", text: "React, Vite, Tailwind CSS v4, TanStack Start and Router, TypeScript, Lucide icons, plus a local Express backend for API-served synthetic data." },
    { number: "02", title: "Input → output", text: "Synthetic JSON rows from /api/applications → schema checks → searchable application list, reviewer/role counts, state transitions, and validation evidence from /api/validation." },
    { number: "03", title: "Assumptions", text: "The supplied mock-input array is served by the local backend. Role/reviewer transitions are an illustrative permission model documented in the workflow config." },
    { number: "04", title: "Limitations", text: "No authentication or permanent storage. Filters and test results are temporary. Submitted dates are 'Submitted Date N' placeholders, not ISO date values." },
  ];

  return (
    <>
      <SectionIntro
        eyebrow="Documentation · practice report"
        title="A transparent, replaceable demo"
        description="A short guide to the tools, data assumptions, and current limits of this candidate workflow exercise."
      />

      <section className="mb-5 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm"><BookOpen className="size-5" aria-hidden="true" /></div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">Practice case summary</p>
            <h3 className="mt-1 text-lg font-semibold">No real applicant information is used.</h3>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">The included dataset is fictional and intended for interaction and schema demonstrations only. The frontend fetches the 24 practice rows from the local Express backend.</p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {docs.map((item) => (
          <article key={item.number} className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-muted font-mono text-xs font-bold text-muted-foreground">{item.number}</span>
                <h3 className="text-sm font-semibold">{item.title}</h3>
              </div>
              {item.number === "01" ? <BriefcaseBusiness className="size-4 text-primary" aria-hidden="true" /> : item.number === "02" ? <Activity className="size-4 text-primary" aria-hidden="true" /> : item.number === "03" ? <CircleCheck className="size-4 text-primary" aria-hidden="true" /> : <ShieldCheck className="size-4 text-primary" aria-hidden="true" />}
            </div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">{item.text}</p>
          </article>
        ))}
      </div>

      <section className="mt-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <PanelHeading icon={FileText} title="Backend endpoints" description="Express server at http://localhost:4000 — started with `cd server && npm run dev`." />
        <div className="space-y-2 rounded-xl bg-muted/60 p-4">
          <code className="block break-all font-mono text-xs text-foreground">GET /api/applications — 24 practice records</code>
          <code className="block break-all font-mono text-xs text-foreground">GET /api/workflow — states, transitions, capabilities</code>
          <code className="block break-all font-mono text-xs text-foreground">GET /api/schema — JSON schema</code>
          <code className="block break-all font-mono text-xs text-foreground">GET /api/validation — T01–T03 expected/observed/evidence</code>
          <code className="block break-all font-mono text-xs text-foreground">POST /api/workflow/check-transition — permission check</code>
        </div>
      </section>
    </>
  );
}