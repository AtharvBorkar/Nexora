import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { INTERNSHIP_ROLES } from '../data/internships';

type ApplicationStatus =
  | 'new'
  | 'reviewing'
  | 'task_sent'
  | 'interview'
  | 'accepted'
  | 'rejected';

interface ApplicationRow {
  id: string;
  reference_id: string;
  role_id: string;
  full_name: string;
  email: string;
  github_url: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
  availability: string;
  note: string | null;
  resume_original_name: string;
  resume_size_bytes: number;
  status: ApplicationStatus;
  reviewer_notes: string;
  created_at: string;
  updated_at: string;
}

interface SessionInfo {
  authenticated: boolean;
  adminConfigured: boolean;
  supabaseConfigured: boolean;
  smtpConfigured: boolean;
}

const STATUS_META: Record<
  ApplicationStatus,
  { label: string; badgeClass: string }
> = {
  new: {
    label: 'New',
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-800',
  },
  reviewing: {
    label: 'Reviewing',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  task_sent: {
    label: 'Task Sent',
    badgeClass: 'border-violet-200 bg-violet-50 text-violet-800',
  },
  interview: {
    label: 'Interview',
    badgeClass: 'border-accent-border bg-accent-soft text-accent',
  },
  accepted: {
    label: 'Accepted',
    badgeClass: 'border-emerald-300 bg-emerald-100 text-emerald-900',
  },
  rejected: {
    label: 'Rejected',
    badgeClass: 'border-line-strong bg-subtle text-slate-muted',
  },
};

const ALL_STATUSES: ApplicationStatus[] = [
  'new',
  'reviewing',
  'task_sent',
  'interview',
  'accepted',
  'rejected',
];

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getRoleTitle(roleId: string): string {
  return INTERNSHIP_ROLES.find((r) => r.id === roleId)?.title ?? roleId;
}

export function AdminPage() {
  const [session, setSession] = useState<SessionInfo | null>(null);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [statusCounts, setStatusCounts] = useState<Record<string, number>>({
    total: 0,
  });
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 2600);
  };

  const loadSession = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/session', { credentials: 'include' });
      const data = (await res.json()) as SessionInfo;
      setSession(data);
    } catch {
      setSession({
        authenticated: false,
        adminConfigured: false,
        supabaseConfigured: false,
        smtpConfigured: false,
      });
      setAuthError(
        'Cannot reach the backend API. Start it with npm run dev:all.'
      );
    }
  }, []);

  const loadApplications = useCallback(async () => {
    setLoadingList(true);
    setListError('');
    try {
      const params = new URLSearchParams();
      if (roleFilter !== 'all') params.set('role', roleFilter);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await fetch(`/api/admin/applications?${params.toString()}`, {
        credentials: 'include',
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        applications?: ApplicationRow[];
        counts?: { byStatus?: Record<string, number> };
      };

      if (res.status === 401) {
        setSession((prev) => (prev ? { ...prev, authenticated: false } : prev));
        return;
      }

      if (!res.ok) {
        setListError(data.error ?? 'Could not load applications.');
        return;
      }

      const rows = data.applications ?? [];
      setApplications(rows);
      setStatusCounts(data.counts?.byStatus ?? { total: rows.length });
      setDraftNotes((prev) => {
        const next = { ...prev };
        for (const row of rows) {
          if (next[row.id] === undefined) {
            next[row.id] = row.reviewer_notes ?? '';
          }
        }
        return next;
      });
    } catch {
      setListError('Network error while fetching applications.');
    } finally {
      setLoadingList(false);
    }
  }, [roleFilter, statusFilter, search]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (session?.authenticated && session.supabaseConfigured) {
      loadApplications();
    }
  }, [session?.authenticated, session?.supabaseConfigured, loadApplications]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        authenticated?: boolean;
      };
      if (!res.ok) {
        setAuthError(data.error ?? 'Sign-in failed.');
        return;
      }
      setPassword('');
      await loadSession();
    } catch {
      setAuthError('Unable to reach server. Make sure the backend is running.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', {
      method: 'POST',
      credentials: 'include',
    });
    setApplications([]);
    await loadSession();
  };

  const handleStatusChange = async (id: string, nextStatus: ApplicationStatus) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/applications/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        application?: ApplicationRow;
      };
      if (!res.ok || !data.application) {
        showToast(data.error ?? 'Status update failed.');
        return;
      }
      showToast(`Updated status to ${STATUS_META[nextStatus].label}`);
      await loadApplications();
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNotes = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/applications/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reviewerNotes: draftNotes[id] ?? '' }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        application?: ApplicationRow;
      };
      if (!res.ok || !data.application) {
        showToast(data.error ?? 'Could not save notes.');
        return;
      }
      setApplications((prev) =>
        prev.map((row) => (row.id === id ? data.application! : row))
      );
      showToast('Reviewer notes saved');
    } finally {
      setSavingId(null);
    }
  };

  const handleDownloadResume = async (row: ApplicationRow) => {
    setDownloadingId(row.id);
    try {
      const res = await fetch(`/api/admin/applications/${row.id}/resume`, {
        credentials: 'include',
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error ?? 'Could not download resume PDF.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${row.reference_id}-${row.resume_original_name}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setSavingId(id);
    try {
      const res = await fetch(`/api/admin/applications/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error ?? 'Could not delete application.');
        return;
      }
      setConfirmDeleteId(null);
      if (expandedId === id) setExpandedId(null);
      showToast('Application deleted');
      await loadApplications();
    } finally {
      setSavingId(null);
    }
  };

  if (!session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper px-5 text-ink">
        <p className="font-mono text-[13px] text-slate-soft">
          Checking session…
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-slate-muted transition-colors hover:text-ink"
            >
              <ArrowLeft className="h-4 w-4" />
              Careers Site
            </a>
            <span className="h-4 w-px bg-line" aria-hidden="true" />
            <div className="flex items-baseline gap-2">
              <span className="text-[14.5px] font-semibold tracking-tight text-ink">
                Nexora
              </span>
              <span className="font-mono text-[11.5px] uppercase tracking-wider text-accent">
                Admin
              </span>
            </div>
          </div>

          {session.authenticated && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-[13px] font-medium text-slate-muted transition-colors hover:border-line-strong hover:text-ink"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
        {!session.authenticated ? (
          <div className="mx-auto max-w-md pt-6">
            <div className="rounded-lg border border-line bg-surface p-7 sm:p-8">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-line bg-paper text-accent">
                <Lock className="h-4 w-4" />
              </div>

              <h1 className="mt-4 text-[1.45rem] font-bold tracking-tight text-ink">
                Reviewer Sign In
              </h1>
              <p className="mt-1.5 text-[14px] leading-[1.55] text-slate-muted">
                Enter the admin password configured in your server{' '}
                <code className="rounded bg-subtle px-1 py-0.5 font-mono text-[12px]">
                  .env
                </code>{' '}
                to review internship applications and download PDF resumes.
              </p>

              {!session.adminConfigured && (
                <div className="mt-4 flex items-start gap-2.5 rounded-md border border-amber-200 bg-amber-50 p-3 text-[12.5px] text-amber-900">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <p>
                    Set <code className="font-mono">ADMIN_PASSWORD</code> and{' '}
                    <code className="font-mono">ADMIN_SESSION_SECRET</code> (16+
                    chars) in <code className="font-mono">.env</code> and restart
                    the API server.
                  </p>
                </div>
              )}

              <form onSubmit={handleLogin} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-[13px] font-medium text-ink"
                  >
                    Admin Password
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    autoFocus
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="mt-1.5 h-10 w-full rounded-md border border-line-strong bg-surface px-3 text-[14px] text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                {authError && (
                  <p className="flex items-center gap-1.5 text-[12.5px] text-red-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authLoading || !password}
                  className="inline-flex h-10 w-full items-center justify-center rounded-md bg-accent px-4 text-[14px] font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {authLoading ? 'Signing in…' : 'Sign in'}
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div>
            {/* Dashboard heading */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-[11.5px] font-medium uppercase tracking-wider text-accent">
                  Intern Cohort Review
                </p>
                <h1 className="mt-1.5 text-[1.9rem] font-bold tracking-tight text-ink">
                  Applications
                </h1>
              </div>

              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] ${
                    session.supabaseConfigured
                      ? 'border-accent-border bg-accent-soft text-accent'
                      : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      session.supabaseConfigured ? 'bg-accent' : 'bg-amber-600'
                    }`}
                  />
                  {session.supabaseConfigured
                    ? 'Supabase Connected'
                    : 'Supabase Not Configured'}
                </span>

                <button
                  type="button"
                  onClick={loadApplications}
                  disabled={loadingList || !session.supabaseConfigured}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-[12.5px] font-medium text-ink transition-colors hover:border-line-strong disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loadingList ? 'animate-spin' : ''}`}
                  />
                  Refresh
                </button>
              </div>
            </div>

            {!session.supabaseConfigured && (
              <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-5 text-[14px] text-amber-950">
                <p className="font-semibold">Connect Supabase to view submissions</p>
                <p className="mt-1 text-[13.5px] leading-[1.6] text-amber-900">
                  Copy <code className="font-mono">.env.example</code> to{' '}
                  <code className="font-mono">.env</code>, fill in{' '}
                  <code className="font-mono">SUPABASE_URL</code> and{' '}
                  <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code>,
                  run{' '}
                  <code className="font-mono">server/supabase-schema.sql</code>{' '}
                  in the Supabase SQL Editor, then restart the server.
                </p>
              </div>
            )}

            {/* Status summary strip */}
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`rounded-md border px-3.5 py-3 text-left transition-colors ${
                  statusFilter === 'all'
                    ? 'border-accent bg-accent text-white'
                    : 'border-line bg-surface hover:border-line-strong'
                }`}
              >
                <p
                  className={`font-mono text-[10.5px] uppercase tracking-wider ${
                    statusFilter === 'all' ? 'text-white/80' : 'text-slate-soft'
                  }`}
                >
                  Total
                </p>
                <p className="mt-1 font-mono text-[1.25rem] font-semibold">
                  {statusCounts.total ?? 0}
                </p>
              </button>

              {ALL_STATUSES.map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-md border px-3.5 py-3 text-left transition-colors ${
                      active
                        ? 'border-accent bg-accent text-white'
                        : 'border-line bg-surface hover:border-line-strong'
                    }`}
                  >
                    <p
                      className={`font-mono text-[10.5px] uppercase tracking-wider ${
                        active ? 'text-white/80' : 'text-slate-soft'
                      }`}
                    >
                      {STATUS_META[st].label}
                    </p>
                    <p className="mt-1 font-mono text-[1.25rem] font-semibold">
                      {statusCounts[st] ?? 0}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Filter controls */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-soft" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, email, or reference ID…"
                  className="h-9 w-full rounded-md border border-line-strong bg-surface pl-9 pr-3 text-[13.5px] text-ink placeholder:text-slate-soft/70 focus:border-accent focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter by track"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="h-9 rounded-md border border-line-strong bg-surface px-3 text-[13.5px] text-ink focus:border-accent focus:outline-none"
              >
                <option value="all">All tracks</option>
                {INTERNSHIP_ROLES.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.id} — {role.title}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-md border border-line-strong bg-surface px-3 text-[13.5px] text-ink focus:border-accent focus:outline-none"
              >
                <option value="all">All statuses</option>
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {STATUS_META[st].label}
                  </option>
                ))}
              </select>
            </div>

            {listError && (
              <div className="mt-5 flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] text-red-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <p>{listError}</p>
              </div>
            )}

            {/* Applications list */}
            <div className="mt-6 overflow-hidden rounded-lg border border-line bg-surface">
              {loadingList && applications.length === 0 ? (
                <div className="px-6 py-12 text-center font-mono text-[13px] text-slate-soft">
                  Loading applications…
                </div>
              ) : applications.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <FileText className="mx-auto h-6 w-6 text-slate-soft" />
                  <p className="mt-2.5 text-[14.5px] font-medium text-ink">
                    No applications found
                  </p>
                  <p className="mt-1 text-[13px] text-slate-soft">
                    {search || roleFilter !== 'all' || statusFilter !== 'all'
                      ? 'Try clearing your search or filters.'
                      : 'Submitted internship applications will appear here.'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-line">
                  {applications.map((row) => {
                    const isExpanded = expandedId === row.id;
                    const meta = STATUS_META[row.status];

                    return (
                      <div key={row.id} className="transition-colors">
                        <div className="flex flex-col gap-4 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
                          {/* Left: Applicant info */}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[12px] font-medium text-accent">
                                {row.reference_id}
                              </span>
                              <span className="text-line-strong">/</span>
                              <span className="font-mono text-[11.5px] text-slate-soft">
                                {row.role_id} · {getRoleTitle(row.role_id)}
                              </span>
                              <span
                                className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[10.5px] font-medium ${meta.badgeClass}`}
                              >
                                {meta.label}
                              </span>
                            </div>

                            <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                              <p className="text-[15.5px] font-semibold text-ink">
                                {row.full_name}
                              </p>
                              <a
                                href={`mailto:${row.email}`}
                                className="text-[13px] text-slate-muted hover:text-accent"
                              >
                                {row.email}
                              </a>
                            </div>

                            <p className="mt-1 font-mono text-[11.5px] text-slate-soft">
                              {formatDate(row.created_at)} · {row.availability} ·{' '}
                              {row.resume_original_name} ({formatBytes(row.resume_size_bytes)})
                            </p>
                          </div>

                          {/* Right: Quick actions */}
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              aria-label={`Status for ${row.full_name}`}
                              value={row.status}
                              disabled={savingId === row.id}
                              onChange={(e) =>
                                handleStatusChange(
                                  row.id,
                                  e.target.value as ApplicationStatus
                                )
                              }
                              className="h-8 rounded-md border border-line-strong bg-paper px-2.5 text-[12.5px] font-medium text-ink focus:border-accent focus:outline-none disabled:opacity-60"
                            >
                              {ALL_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {STATUS_META[st].label}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => handleDownloadResume(row)}
                              disabled={downloadingId === row.id}
                              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-[12.5px] font-medium text-ink transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
                            >
                              <Download className="h-3.5 w-3.5" />
                              {downloadingId === row.id ? 'Loading…' : 'PDF'}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedId(isExpanded ? null : row.id)
                              }
                              className="inline-flex h-8 items-center gap-1 rounded-md border border-line bg-paper px-2.5 text-[12.5px] font-medium text-slate-muted transition-colors hover:border-line-strong hover:text-ink"
                              aria-expanded={isExpanded}
                            >
                              Details
                              {isExpanded ? (
                                <ChevronUp className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Expanded drawer */}
                        {isExpanded && (
                          <div className="border-t border-line bg-paper px-5 py-5">
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                              <div className="space-y-4 lg:col-span-6">
                                <div>
                                  <p className="font-mono text-[11px] uppercase tracking-wider text-slate-soft">
                                    Submitted Links
                                  </p>
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {row.github_url && (
                                      <a
                                        href={row.github_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 rounded border border-line-strong bg-surface px-2.5 py-1 font-mono text-[12px] text-ink hover:border-accent hover:text-accent"
                                      >
                                        GitHub
                                        <ExternalLink className="h-3 w-3" />
                                      </a>
                                    )}
                                    {row.linkedin_url && (
                                      <a
                                        href={row.linkedin_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 rounded border border-line-strong bg-surface px-2.5 py-1 font-mono text-[12px] text-ink hover:border-accent hover:text-accent"
                                      >
                                        LinkedIn
                                        <ExternalLink className="h-3 w-3" />
                                      </a>
                                    )}
                                    {row.portfolio_url && (
                                      <a
                                        href={row.portfolio_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 rounded border border-line-strong bg-surface px-2.5 py-1 font-mono text-[12px] text-ink hover:border-accent hover:text-accent"
                                      >
                                        Portfolio
                                        <ExternalLink className="h-3 w-3" />
                                      </a>
                                    )}
                                  </div>
                                </div>

                                <div>
                                  <p className="font-mono text-[11px] uppercase tracking-wider text-slate-soft">
                                    Candidate Note
                                  </p>
                                  <p className="mt-1.5 text-[13.5px] leading-[1.6] text-slate-muted">
                                    {row.note || 'No additional note provided.'}
                                  </p>
                                </div>
                              </div>

                              <div className="space-y-3 lg:col-span-6">
                                <label
                                  htmlFor={`notes-${row.id}`}
                                  className="block font-mono text-[11px] uppercase tracking-wider text-slate-soft"
                                >
                                  Internal Reviewer Notes
                                </label>
                                <textarea
                                  id={`notes-${row.id}`}
                                  rows={3}
                                  value={draftNotes[row.id] ?? row.reviewer_notes ?? ''}
                                  onChange={(e) =>
                                    setDraftNotes((prev) => ({
                                      ...prev,
                                      [row.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="Track evaluation notes, task score, interview feedback…"
                                  className="w-full resize-y rounded-md border border-line-strong bg-surface px-3 py-2 text-[13.5px] text-ink focus:border-accent focus:outline-none"
                                />
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleSaveNotes(row.id)}
                                    disabled={savingId === row.id}
                                    className="inline-flex h-8 items-center rounded-md bg-accent px-3.5 text-[12.5px] font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
                                  >
                                    Save notes
                                  </button>

                                  {confirmDeleteId === row.id ? (
                                    <div className="flex items-center gap-2">
                                      <span className="text-[12px] text-red-700">
                                        Delete permanently?
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => handleDelete(row.id)}
                                        disabled={savingId === row.id}
                                        className="rounded border border-red-300 bg-red-600 px-2.5 py-1 text-[12px] font-medium text-white hover:bg-red-700"
                                      >
                                        Confirm
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(null)}
                                        className="text-[12px] text-slate-muted hover:text-ink"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(row.id)}
                                      className="inline-flex h-8 items-center gap-1 rounded-md border border-line px-2.5 text-[12px] font-medium text-slate-soft transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                      Delete
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Subtle status toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-md border border-line-strong bg-ink px-4 py-2.5 font-mono text-[12px] text-paper shadow-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
