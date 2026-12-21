import {
  useState,
  useEffect,
  useRef,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { INTERNSHIP_ROLES, type InternshipRole } from '../data/internships';

interface ApplicationModalProps {
  isOpen: boolean;
  initialRole: InternshipRole | null;
  onClose: () => void;
}

interface FormState {
  roleId: string;
  fullName: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  availability: string;
  note: string;
}

interface FormErrors {
  roleId?: string;
  fullName?: string;
  email?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  links?: string;
  resume?: string;
  submit?: string;
}

interface SubmissionReceipt {
  referenceId: string;
  roleTitle: string;
  roleCode: string;
  fullName: string;
  email: string;
  resumeName: string;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function isValidUrl(value: string): boolean {
  if (!value.trim()) return true;
  try {
    const normalized =
      value.startsWith('http://') || value.startsWith('https://')
        ? value
        : `https://${value}`;
    const parsed = new URL(normalized);
    return parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ApplicationModal({
  isOpen,
  initialRole,
  onClose,
}: ApplicationModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<FormState>({
    roleId: initialRole?.id ?? INTERNSHIP_ROLES[0].id,
    fullName: '',
    email: '',
    githubUrl: '',
    linkedinUrl: '',
    portfolioUrl: '',
    availability: 'Full-time (3–6 months)',
    note: '',
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  // Reset role & receipt when modal opens for a role
  useEffect(() => {
    if (isOpen) {
      setForm((prev) => ({
        ...prev,
        roleId: initialRole?.id ?? INTERNSHIP_ROLES[0].id,
      }));
      setErrors({});
      setReceipt(null);
      setSubmitting(false);
      // Slight delay so focus lands smoothly after mount
      const timer = setTimeout(() => {
        nameInputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen, initialRole]);

  // Body scroll lock & Escape handler
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedRole =
    INTERNSHIP_ROLES.find((r) => r.id === form.roleId) ?? INTERNSHIP_ROLES[0];

  const handleFieldChange = (
    field: keyof FormState,
    value: string
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (
      (field === 'githubUrl' ||
        field === 'linkedinUrl' ||
        field === 'portfolioUrl') &&
      errors.links
    ) {
      setErrors((prev) => ({ ...prev, links: undefined }));
    }
  };

  const validateAndAttachFile = (file: File | undefined) => {
    if (!file) return;
    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf');

    if (!isPdf) {
      setErrors((prev) => ({
        ...prev,
        resume: 'Please upload your resume in PDF format (.pdf).',
      }));
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        resume: 'File exceeds the 5 MB limit. Please upload a smaller PDF.',
      }));
      return;
    }

    setResumeFile(file);
    setErrors((prev) => ({ ...prev, resume: undefined }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    validateAndAttachFile(file);
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndAttachFile(file);
  };

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!form.roleId) {
      nextErrors.roleId = 'Select an internship track.';
    }
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim()) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!emailPattern.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    const hasAnyLink =
      form.githubUrl.trim() ||
      form.linkedinUrl.trim() ||
      form.portfolioUrl.trim();

    if (!hasAnyLink) {
      nextErrors.links =
        'Share at least one link (GitHub, LinkedIn, or Portfolio).';
    } else {
      if (!isValidUrl(form.githubUrl)) {
        nextErrors.githubUrl = 'Enter a valid GitHub URL.';
      }
      if (!isValidUrl(form.linkedinUrl)) {
        nextErrors.linkedinUrl = 'Enter a valid LinkedIn URL.';
      }
      if (!isValidUrl(form.portfolioUrl)) {
        nextErrors.portfolioUrl = 'Enter a valid portfolio URL.';
      }
    }

    if (!resumeFile) {
      nextErrors.resume = 'Please attach your resume as a PDF file.';
    }

    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const formData = new FormData();
      formData.append('roleId', form.roleId);
      formData.append('fullName', form.fullName.trim());
      formData.append('email', form.email.trim());
      formData.append('githubUrl', form.githubUrl.trim());
      formData.append('linkedinUrl', form.linkedinUrl.trim());
      formData.append('portfolioUrl', form.portfolioUrl.trim());
      formData.append('availability', form.availability);
      formData.append('note', form.note.trim());
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      const response = await fetch('/api/applications', {
        method: 'POST',
        body: formData,
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        fieldErrors?: Partial<FormErrors>;
        referenceId?: string;
        roleTitle?: string;
        roleCode?: string;
        fullName?: string;
        email?: string;
        resumeName?: string;
      };

      if (!response.ok) {
        setErrors({
          ...(payload.fieldErrors ?? {}),
          submit:
            payload.error ??
            'Could not submit your application. Please try again.',
        });
        return;
      }

      setReceipt({
        referenceId: payload.referenceId ?? `NXR-${new Date().getFullYear()}`,
        roleTitle: payload.roleTitle ?? selectedRole.title,
        roleCode: payload.roleCode ?? selectedRole.id,
        fullName: payload.fullName ?? form.fullName.trim(),
        email: payload.email ?? form.email.trim(),
        resumeName: payload.resumeName ?? resumeFile?.name ?? 'resume.pdf',
      });
    } catch {
      setErrors({
        submit:
          'Unable to reach the application server. Make sure the backend API is running (npm run dev:all) and try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm({
      roleId: INTERNSHIP_ROLES[0].id,
      fullName: '',
      email: '',
      githubUrl: '',
      linkedinUrl: '',
      portfolioUrl: '',
      availability: 'Full-time (3–6 months)',
      note: '',
    });
    setResumeFile(null);
    setErrors({});
    setReceipt(null);
  };

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px] sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-modal-title"
    >
      <div
        className="animate-modal-panel relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-line bg-paper px-6 py-5">
          <div>
            <p className="font-mono text-[11.5px] font-medium uppercase tracking-wider text-accent">
              {receipt ? 'Application Received' : 'Nexora Internship Application'}
            </p>
            <h2
              id="application-modal-title"
              className="mt-1 text-[20px] font-bold tracking-tight text-ink"
            >
              {receipt
                ? 'Thanks for applying.'
                : `${selectedRole.title} (${selectedRole.id})`}
            </h2>
            {!receipt && (
              <p className="mt-0.5 text-[13px] text-slate-soft">
                {selectedRole.subtitle} · {selectedRole.duration} ·{' '}
                {selectedRole.location}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-slate-muted transition-colors hover:border-line-strong hover:text-ink"
            aria-label="Close application modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto px-6 py-6">
          {receipt ? (
            <div className="py-2">
              <div className="flex items-start gap-3.5 rounded-lg border border-accent-border bg-accent-soft p-4">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[14.5px] font-semibold text-ink">
                    Your application has been logged for review.
                  </p>
                  <p className="mt-1 text-[13.5px] leading-[1.55] text-slate-muted">
                    Our engineering team reviews every submission within{' '}
                    <span className="font-medium text-ink">5 business days</span>
                    . We will reach out to{' '}
                    <span className="font-medium text-ink">{receipt.email}</span>{' '}
                    with next steps.
                  </p>
                </div>
              </div>

              <dl className="mt-6 divide-y divide-line rounded-lg border border-line bg-paper text-[13.5px]">
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <dt className="text-slate-soft">Reference ID</dt>
                  <dd className="font-mono font-medium text-ink">
                    {receipt.referenceId}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <dt className="text-slate-soft">Candidate</dt>
                  <dd className="font-medium text-ink">{receipt.fullName}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <dt className="text-slate-soft">Track</dt>
                  <dd className="font-medium text-ink">
                    <span className="font-mono text-[12px] text-accent">
                      {receipt.roleCode}
                    </span>{' '}
                    · {receipt.roleTitle}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <dt className="text-slate-soft">Resume</dt>
                  <dd className="truncate font-mono text-[12.5px] text-ink">
                    {receipt.resumeName}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-[12.5px] leading-[1.55] text-slate-soft">
                Questions in the meantime? Write to{' '}
                <a
                  href="mailto:careers@nexorapvt.com"
                  className="underline-reveal font-medium text-ink hover:text-accent"
                >
                  careers@nexorapvt.com
                </a>{' '}
                with your reference ID.
              </p>

              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={handleReset}
                  className="underline-reveal text-[13.5px] font-medium text-slate-muted hover:text-ink"
                >
                  Submit another application
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-10 items-center justify-center rounded-md bg-accent px-5 text-[14px] font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Role selector */}
              <div>
                <label
                  htmlFor="role-select"
                  className="block text-[13px] font-medium text-ink"
                >
                  Internship Track <span className="text-accent">*</span>
                </label>
                <select
                  id="role-select"
                  value={form.roleId}
                  onChange={(e) => handleFieldChange('roleId', e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-md border border-line-strong bg-surface px-3 text-[14px] text-ink transition-colors focus:border-accent focus:outline-none"
                >
                  {INTERNSHIP_ROLES.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.id} — {role.title} ({role.subtitle})
                    </option>
                  ))}
                </select>
                {errors.roleId && (
                  <p className="mt-1.5 flex items-center gap-1 text-[12.5px] text-red-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.roleId}
                  </p>
                )}
              </div>

              {/* Name & Email row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="full-name"
                    className="block text-[13px] font-medium text-ink"
                  >
                    Full Name <span className="text-accent">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="full-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Aarav Mehta"
                    value={form.fullName}
                    onChange={(e) =>
                      handleFieldChange('fullName', e.target.value)
                    }
                    className={`mt-1.5 h-10 w-full rounded-md border bg-surface px-3 text-[14px] text-ink placeholder:text-slate-soft/70 transition-colors focus:border-accent focus:outline-none ${
                      errors.fullName ? 'border-red-500' : 'border-line-strong'
                    }`}
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-[12.5px] text-red-700">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-[13px] font-medium text-ink"
                  >
                    Email Address <span className="text-accent">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="aarav@university.edu"
                    value={form.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    className={`mt-1.5 h-10 w-full rounded-md border bg-surface px-3 text-[14px] text-ink placeholder:text-slate-soft/70 transition-colors focus:border-accent focus:outline-none ${
                      errors.email ? 'border-red-500' : 'border-line-strong'
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-[12.5px] text-red-700">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Links section */}
              <div className="space-y-3 rounded-lg border border-line bg-paper p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13px] font-medium text-ink">
                    Profile &amp; Work Links <span className="text-accent">*</span>
                  </span>
                  <span className="font-mono text-[11px] text-slate-soft">
                    At least one required
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="github-url"
                      className="block font-mono text-[11.5px] text-slate-muted"
                    >
                      GitHub
                    </label>
                    <input
                      id="github-url"
                      type="url"
                      placeholder="github.com/username"
                      value={form.githubUrl}
                      onChange={(e) =>
                        handleFieldChange('githubUrl', e.target.value)
                      }
                      className={`mt-1 h-9 w-full rounded-md border bg-surface px-3 text-[13.5px] text-ink placeholder:text-slate-soft/60 focus:border-accent focus:outline-none ${
                        errors.githubUrl ? 'border-red-500' : 'border-line'
                      }`}
                    />
                    {errors.githubUrl && (
                      <p className="mt-1 text-[12px] text-red-700">
                        {errors.githubUrl}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="linkedin-url"
                      className="block font-mono text-[11.5px] text-slate-muted"
                    >
                      LinkedIn
                    </label>
                    <input
                      id="linkedin-url"
                      type="url"
                      placeholder="linkedin.com/in/username"
                      value={form.linkedinUrl}
                      onChange={(e) =>
                        handleFieldChange('linkedinUrl', e.target.value)
                      }
                      className={`mt-1 h-9 w-full rounded-md border bg-surface px-3 text-[13.5px] text-ink placeholder:text-slate-soft/60 focus:border-accent focus:outline-none ${
                        errors.linkedinUrl ? 'border-red-500' : 'border-line'
                      }`}
                    />
                    {errors.linkedinUrl && (
                      <p className="mt-1 text-[12px] text-red-700">
                        {errors.linkedinUrl}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="portfolio-url"
                    className="block font-mono text-[11.5px] text-slate-muted"
                  >
                    Portfolio / Project Demo (optional)
                  </label>
                  <input
                    id="portfolio-url"
                    type="url"
                    placeholder="https://yourname.dev"
                    value={form.portfolioUrl}
                    onChange={(e) =>
                      handleFieldChange('portfolioUrl', e.target.value)
                    }
                    className={`mt-1 h-9 w-full rounded-md border bg-surface px-3 text-[13.5px] text-ink placeholder:text-slate-soft/60 focus:border-accent focus:outline-none ${
                      errors.portfolioUrl ? 'border-red-500' : 'border-line'
                    }`}
                  />
                  {errors.portfolioUrl && (
                    <p className="mt-1 text-[12px] text-red-700">
                      {errors.portfolioUrl}
                    </p>
                  )}
                </div>

                {errors.links && (
                  <p className="flex items-center gap-1 text-[12.5px] text-red-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.links}
                  </p>
                )}
              </div>

              {/* Availability */}
              <div>
                <label
                  htmlFor="availability"
                  className="block text-[13px] font-medium text-ink"
                >
                  Availability
                </label>
                <select
                  id="availability"
                  value={form.availability}
                  onChange={(e) =>
                    handleFieldChange('availability', e.target.value)
                  }
                  className="mt-1.5 h-10 w-full rounded-md border border-line-strong bg-surface px-3 text-[14px] text-ink focus:border-accent focus:outline-none"
                >
                  <option>Full-time (3–6 months)</option>
                  <option>Part-time (20–25 hrs/week)</option>
                  <option>Flexible — start date after exams</option>
                </select>
              </div>

              {/* Resume PDF Upload */}
              <div>
                <label
                  htmlFor="resume-upload"
                  className="block text-[13px] font-medium text-ink"
                >
                  Resume (PDF) <span className="text-accent">*</span>
                </label>

                <input
                  ref={fileInputRef}
                  id="resume-upload"
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />

                {resumeFile ? (
                  <div className="mt-1.5 flex items-center justify-between gap-3 rounded-md border border-accent-border bg-accent-soft px-3.5 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText
                        className="h-4 w-4 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-medium text-ink">
                          {resumeFile.name}
                        </p>
                        <p className="font-mono text-[11.5px] text-slate-soft">
                          PDF · {formatFileSize(resumeFile.size)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setResumeFile(null)}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-transparent text-slate-muted transition-colors hover:border-line hover:bg-surface hover:text-ink"
                      aria-label="Remove uploaded resume"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed px-4 py-6 text-center transition-colors ${
                      isDragging
                        ? 'border-accent bg-accent-soft'
                        : errors.resume
                        ? 'border-red-500 bg-red-50/40'
                        : 'border-line-strong bg-paper hover:border-accent hover:bg-accent-soft/40'
                    }`}
                  >
                    <Upload
                      className="h-5 w-5 text-slate-soft"
                      aria-hidden="true"
                    />
                    <p className="mt-2 text-[13.5px] font-medium text-ink">
                      Click to upload or drag and drop
                    </p>
                    <p className="mt-0.5 font-mono text-[11.5px] text-slate-soft">
                      PDF only · Max 5 MB
                    </p>
                  </div>
                )}

                {errors.resume && (
                  <p className="mt-1.5 flex items-center gap-1 text-[12.5px] text-red-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.resume}
                  </p>
                )}
              </div>

              {/* Optional note */}
              <div>
                <label
                  htmlFor="note"
                  className="block text-[13px] font-medium text-ink"
                >
                  Short note (optional)
                </label>
                <textarea
                  id="note"
                  rows={2}
                  placeholder="Share a favorite project you built, preferred start month, or second track of interest."
                  value={form.note}
                  onChange={(e) => handleFieldChange('note', e.target.value)}
                  className="mt-1.5 w-full resize-none rounded-md border border-line-strong bg-surface px-3 py-2 text-[13.5px] text-ink placeholder:text-slate-soft/70 focus:border-accent focus:outline-none"
                />
              </div>

              {/* Server / Submission error banner */}
              {errors.submit && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <p>{errors.submit}</p>
                </div>
              )}

              {/* Submit bar */}
              <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[12px] text-slate-soft">
                  By applying, you agree to share these details with our hiring team.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-accent px-5 text-[14px] font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {submitting ? 'Submitting…' : 'Submit Application'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
