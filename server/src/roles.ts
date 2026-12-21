export interface RoleRecord {
  id: string;
  title: string;
  subtitle: string;
  category: 'Web Dev' | 'Data Science' | 'AI/ML' | 'Python';
  duration: string;
  location: string;
  commitment: string;
  stack: string[];
  summary: string;
}

export const CANONICAL_ROLES: RoleRecord[] = [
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
  },
];

export const VALID_ROLE_IDS = CANONICAL_ROLES.map((r) => r.id);

export function findCanonicalRole(roleId: string): RoleRecord | undefined {
  return CANONICAL_ROLES.find((r) => r.id === roleId);
}
