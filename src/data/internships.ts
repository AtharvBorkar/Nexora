export type TrackFilter = 'All' | 'Web Dev' | 'Data Science' | 'AI/ML' | 'Python';

export interface InternshipRole {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<TrackFilter, 'All'>;
  duration: string;
  location: string;
  commitment: string;
  stack: string[];
  summary: string;
  deliverables: string[];
}

export interface CultureItem {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  detail: string;
  image: string;
  alt: string;
  caption: string;
}

export interface HiringStep {
  number: string;
  label: string;
  title: string;
  description: string;
  timeframe: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface WeeklyRhythmItem {
  day: string;
  title: string;
  description: string;
}

export interface EngineeringPractice {
  label: string;
  detail: string;
}

export interface ApplicationTip {
  index: string;
  title: string;
  description: string;
}

export const TRACK_FILTERS: TrackFilter[] = [
  'All',
  'Web Dev',
  'Data Science',
  'AI/ML',
  'Python',
];

export const INTERNSHIP_ROLES: InternshipRole[] = [
  {
    id: 'NX-01',
    title: 'Web Development',
    subtitle: 'Frontend / Full-Stack',
    category: 'Web Dev',
    duration: '3–6 Months',
    location: 'Remote / Hybrid',
    commitment: 'Part-time or Full-time',
    stack: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
    summary:
      'Build customer-facing interfaces, internal tools, and API endpoints that ship weekly to production.',
    deliverables: [
      'Implement accessible UI flows from Figma specs with clean component state',
      'Write typed REST endpoints and PostgreSQL queries reviewed by senior engineers',
      'Improve Core Web Vitals, loading states, and error handling across existing views',
    ],
  },
  {
    id: 'NX-02',
    title: 'Data Science',
    subtitle: 'Analytics & Applied Statistics',
    category: 'Data Science',
    duration: '3–6 Months',
    location: 'Remote / Hybrid',
    commitment: 'Part-time or Full-time',
    stack: ['Python', 'Pandas', 'SQL', 'scikit-learn', 'Jupyter'],
    summary:
      'Turn raw product and operational datasets into clear analyses, dashboards, and experiments.',
    deliverables: [
      'Clean, validate, and document multi-source tables using SQL and Pandas',
      'Design cohort retention studies and evaluate product experiments',
      'Present concise visual takeaways directly to engineering and product leads',
    ],
  },
  {
    id: 'NX-03',
    title: 'AI & ML',
    subtitle: 'Artificial Intelligence & Machine Learning',
    category: 'AI/ML',
    duration: '4–6 Months',
    location: 'Remote / Hybrid',
    commitment: 'Full-time preferred',
    stack: ['PyTorch', 'Transformers', 'Python', 'Embeddings', 'FastAPI'],
    summary:
      'Prototype, benchmark, and evaluate practical language, classification, and retrieval models on real data.',
    deliverables: [
      'Build repeatable evaluation harnesses to compare baseline and fine-tuned models',
      'Work on retrieval-augmented workflows, chunking, and prompt reliability',
      'Document model failure modes, latency trade-offs, and dataset caveats',
    ],
  },
  {
    id: 'NX-04',
    title: 'Machine Learning Engineering',
    subtitle: 'Training Pipelines & Model Serving',
    category: 'AI/ML',
    duration: '4–6 Months',
    location: 'Remote / Hybrid',
    commitment: 'Full-time preferred',
    stack: ['Python', 'PyTorch', 'Docker', 'FastAPI', 'CI/CD'],
    summary:
      'Bridge the gap between notebook experiments and dependable, observable inference services.',
    deliverables: [
      'Containerize model serving APIs with predictable latency and input validation',
      'Automate dataset checks, reproducible training runs, and artifact tracking',
      'Monitor inference drift, error rates, and compute cost in staging and production',
    ],
  },
  {
    id: 'NX-05',
    title: 'Python Development',
    subtitle: 'Backend Services & Automation',
    category: 'Python',
    duration: '3–6 Months',
    location: 'Remote / Hybrid',
    commitment: 'Part-time or Full-time',
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'pytest'],
    summary:
      'Write maintainable backend services, data ingestion jobs, and internal automation tooling.',
    deliverables: [
      'Build typed FastAPI services with clear schemas, pagination, and auth guards',
      'Develop scheduled ETL jobs and resilient webhook integrations',
      'Expand pytest coverage and clean up slow database queries',
    ],
  },
];

export const HERO_IMAGE = {
  src: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
  alt: 'Engineers and interns collaborating over laptops in a sunlit office',
};

export const CULTURE_ITEMS: CultureItem[] = [
  {
    index: '01',
    eyebrow: 'Real Production Code',
    title: 'Ship features customers actually use.',
    description:
      'No throwaway toy projects sitting in an unmerged branch. By your second week, you will open pull requests against the same repositories our full-time engineers maintain.',
    detail: 'Weekly releases · Staging & prod telemetry',
    image:
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
    alt: 'Developer laptop showing source code on a clean wooden desk',
    caption: 'Clean setup, focused engineering blocks.',
  },
  {
    index: '02',
    eyebrow: 'Direct Mentorship',
    title: 'Weekly architecture and code reviews.',
    description:
      'Every intern is paired with a senior engineer in their track. Expect honest line-by-line PR feedback, short pairing sessions when you are stuck, and real design discussions.',
    detail: '1:1 pairing · Written RFC feedback',
    image:
      'https://images.unsplash.com/photo-1676277757211-ebd7fdeb3d5b?auto=format&fit=crop&w=1200&q=80',
    alt: 'Whiteboard filled with sticky notes and project diagrams during a planning session',
    caption: 'Mapping out real problems before writing code.',
  },
  {
    index: '03',
    eyebrow: 'Measurable Work',
    title: 'Review outcomes together, not busywork.',
    description:
      'Whether you are tuning a query, validating a dataset, or fixing a layout bug, you will sit with teammates to inspect real metrics and see how your change performed.',
    detail: 'Demo Fridays · Shared dashboards',
    image:
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80',
    alt: 'Two engineers reviewing analytics and code together on a laptop',
    caption: 'Reviewing product data and model benchmarks side by side.',
  },
];

export const HIRING_STEPS: HiringStep[] = [
  {
    number: '01',
    label: '01 / Apply',
    title: 'Share your resume and projects',
    description:
      'Send your PDF resume plus a link to your GitHub, LinkedIn, or portfolio. No cover letter essays — we read the code and projects you actually built. Takes about 3 minutes.',
    timeframe: 'Review within 5 days',
  },
  {
    number: '02',
    label: '02 / Short Practical Task',
    title: 'Solve one realistic problem',
    description:
      'We send a compact, track-specific exercise modeled on day-to-day Nexora work — designed to finish in 2 to 3 focused hours, not consume your entire weekend.',
    timeframe: '48-hour flexible window',
  },
  {
    number: '03',
    label: '03 / Team Chat',
    title: 'Meet the engineers you will work with',
    description:
      'A straightforward 30-minute video call. We walk through your task decisions, answer your questions about mentorship and schedule, and share next steps directly.',
    timeframe: 'Final decision in 3 days',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-experience',
    question: 'Do I need prior internship or industry experience?',
    answer:
      'No. We care far more about fundamentals and curiosity than past logos on a resume. Strong coursework, personal projects, hackathon builds, or open-source commits are plenty to start the conversation.',
  },
  {
    id: 'faq-paid-cert',
    question: 'Is the internship paid, and do you provide a completion certificate?',
    answer:
      'Yes to both. Every selected intern receives a monthly stipend aligned to their track and commitment (part-time or full-time), plus a formal internship completion certificate and written letter of recommendation for strong performers.',
  },
  {
    id: 'faq-part-time',
    question: 'Can college students apply part-time alongside classes?',
    answer:
      'Yes. For Web Development, Data Science, and Python Development, we offer part-time schedules of 20–25 hours per week around your lecture and exam calendar. AI & ML and ML Engineering tracks strongly prefer full-time availability, though final-year students with project credits can still apply.',
  },
  {
    id: 'faq-remote',
    question: 'Is the cohort remote or hybrid?',
    answer:
      'Both options are open. Remote interns collaborate asynchronously with daily standup notes and scheduled pairing hours. If you prefer working in person, hybrid seats are available at our office for those nearby.',
  },
  {
    id: 'faq-multiple-tracks',
    question: 'Can I apply to more than one track?',
    answer:
      'Please apply to the single track where your strongest projects live. In the application form notes, you can briefly mention a second area you are interested in — our engineers review across tracks when evaluating submissions.',
  },
  {
    id: 'faq-duration',
    question: 'What are the start dates and internship duration?',
    answer:
      'Cohorts run on a rolling basis for 3 to 6 months depending on the role and your academic calendar. You can confirm your preferred start month during the team chat.',
  },
];

export const WEEKLY_RHYTHM: WeeklyRhythmItem[] = [
  {
    day: 'Monday',
    title: 'Scope & planning',
    description:
      'Pick up a clearly scoped ticket with your mentor, confirm edge cases, and agree on what "done" looks like before writing code.',
  },
  {
    day: 'Tue – Thu',
    title: 'Focused build & PR reviews',
    description:
      'Write code in small, reviewable pull requests. Expect constructive inline comments, short pairing calls when blocked, and automated CI checks.',
  },
  {
    day: 'Friday',
    title: 'Demo & retrospective',
    description:
      'Show what you shipped (or learned) in a low-pressure team demo, review live metrics together, and note one thing to improve next sprint.',
  },
];

export const ENGINEERING_PRACTICES: EngineeringPractice[] = [
  {
    label: 'Pull Requests & Code Review',
    detail: 'Small diffs, clear descriptions, and line-by-line feedback from senior engineers.',
  },
  {
    label: 'Automated Checks & CI',
    detail: 'Type-checking, linting, and unit tests run on every branch before merge.',
  },
  {
    label: 'Written Technical Notes',
    detail: 'Short RFCs for non-trivial changes so decisions stay documented and searchable.',
  },
  {
    label: 'Async-First Communication',
    detail: 'Daily written check-ins protect long uninterrupted blocks for classes and deep work.',
  },
];

export const APPLICATION_TIPS: ApplicationTip[] = [
  {
    index: '01',
    title: 'Show real, working projects',
    description:
      'Two well-finished builds beat ten half-empty repos. We love seeing what problem you tried to solve and how you structured the code.',
  },
  {
    index: '02',
    title: 'Write a clear README',
    description:
      'A brief summary of what the project does, how to run it, and one trade-off you made saves reviewers time and signals strong engineering habits.',
  },
  {
    index: '03',
    title: 'Be direct about fundamentals',
    description:
      'You do not need every tool listed on the track. Tell us what you know well and where you want to grow during the internship.',
  },
];
