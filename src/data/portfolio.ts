export interface ProjectItem {
  id: 'voice' | 'codereview';
  index: string;
  discipline: string;
  year: string;
  title: string;
  summary: string;
  architectureHighlights: string;
  problem: string;
  approach: string;
  stack: string[];
  imageUrl: string;
  imageAlt: string;
  pipelineSteps: { step: string; label: string; detail: string }[];
  decisions: string[];
  deliverableNote: string;
}

export interface CertificateItem {
  id: string;
  index: string;
  credentialLabel: string;
  title: string;
  issuer: string;
  organization: string;
  recipient: string;
  description: string;
  credentialId: string;
  url: string;
}

export interface SkillEntry {
  name: string;
  group: 'AI & LLM' | 'Development' | 'AI Infrastructure';
  role: string;
}

export interface ArchitectureStage {
  id: string;
  index: string;
  title: string;
  accent: 'cyan' | 'violet';
  description: string;
}

export interface JourneyPhase {
  label: string;
  accent: 'cyan' | 'violet';
  title: string;
  description: string;
}

export const PROFILE = {
  name: 'Abhijit Arvind More',
  brandMark: 'ABHIJIT MORE',
  role: 'Generative AI Engineer',
  roleLine: 'Generative AI Engineer | AI Agents | LLM Systems | RAG Architectures',
  specializations: [
    'AI Agents',
    'LLM Systems',
    'RAG Architectures',
    'AI Automation',
  ],
  location: 'India',
  focus: 'Autonomous Agents & RAG',
  availability: 'Live · Available',
  email: 'contact@abhijitmore.dev',
  githubUrl: 'https://github.com',
  linkedinUrl: 'https://linkedin.com',
  heroLead:
    'I engineer intelligent systems that transform complex ideas into practical AI-powered experiences.',
  aboutLead:
    'Large language models are only the substrate. What turns raw capability into dependable software is disciplined orchestration: structured tool calling, grounded retrieval, and deliberate memory boundaries.',
  aboutBody:
    'My focus sits at the intersection of Generative AI engineering and product systems—designing autonomous agents, intelligent automation workflows, and practical AI applications that solve real operational problems without unnecessary complexity.',
  portraitUrl: '/assets/aistudio/5EB6339C-9FA7-4301-B8DF-845D6B8A2D8E_b2b95040.png',
  aiBrainUrl: '/src/assets/images/hero_ai_brain_1798689555604.jpg',
  terminalBgUrl: '/src/assets/images/hero_terminal_bg_1798689557267.jpg',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'voice',
    index: '01',
    discipline: 'Voice & Tool Calling',
    year: '2026',
    title: 'Voice Agent for Local Business',
    summary:
      'A conversational voice assistant engineered to handle inbound customer inquiries, service questions, and appointment scheduling through structured intent routing.',
    architectureHighlights:
      'Streaming speech-to-text → LLM function calling → calendar/business tool execution → low-latency spoken response synthesis.',
    problem:
      'Designed with a streaming FastAPI backend, OpenAI tool-calling schemas, and deterministic fallback prompts to handle customer inquiries and booking workflows cleanly.',
    approach:
      'Decoupled natural speech handling from deterministic business actions using validated FastAPI schemas and clear recovery prompts on slot conflicts.',
    stack: ['Python', 'OpenAI', 'FastAPI', 'Agentic Workflows'],
    imageUrl: '/src/assets/images/project_voice_agent_1798624319530.jpg',
    imageAlt:
      'Acoustic waveform and conversational routing visualization for Voice Agent for Local Business',
    pipelineSteps: [
      {
        step: '01',
        label: 'Speech-to-Text',
        detail: 'Low-latency audio stream normalized with turn-detection boundaries.',
      },
      {
        step: '02',
        label: 'Function Calling',
        detail: 'LLM emits strictly typed tool schemas for service inquiries and scheduling.',
      },
      {
        step: '03',
        label: 'Tool Execution',
        detail: 'Calendar and business handlers execute safely through FastAPI validation.',
      },
      {
        step: '04',
        label: 'Response Synthesis',
        detail: 'Low-latency spoken reply streamed back with deterministic fallback prompts.',
      },
    ],
    decisions: [
      'Enforced strict JSON schema validation before any write action touches calendar state.',
      'Separated read-only service FAQ lookup from mutating booking tools.',
      'Added deterministic fallback prompts when caller intent or audio confidence drops.',
    ],
    deliverableNote: 'Experiment 01 · Voice & Tool Calling prototype.',
  },
  {
    id: 'codereview',
    index: '02',
    discipline: 'Developer Automation',
    year: '2026',
    title: 'AI Code Review Agent',
    summary:
      'An autonomous code analysis agent that inspects pull-request diffs, retrieves repository context via embeddings, and surfaces actionable architectural feedback.',
    architectureHighlights:
      'Diff parser → vector context retrieval → LangGraph multi-step critique → structured inline review comments.',
    problem:
      'Uses LangGraph to orchestrate diff parsing, vector-database context lookup, and multi-pass critique so pull requests receive grounded, actionable feedback.',
    approach:
      'Modeled review as a stateful LangGraph loop: parse diffs, retrieve real definitions via semantic search, verify claims across critique passes, and output typed inline comments.',
    stack: ['LangGraph', 'RAG', 'Vector Databases', 'TypeScript'],
    imageUrl: '/src/assets/images/project_code_review_1798624320316.jpg',
    imageAlt:
      'Abstract syntax tree diff analysis visualization for AI Code Review Agent',
    pipelineSteps: [
      {
        step: '01',
        label: 'Diff Parser',
        detail: 'Extracts changed hunks, modified functions, and imported symbols.',
      },
      {
        step: '02',
        label: 'Vector Context',
        detail: 'Retrieves related repository definitions and conventions via embeddings.',
      },
      {
        step: '03',
        label: 'LangGraph Critique',
        detail: 'Runs multi-step correctness and architectural critique passes.',
      },
      {
        step: '04',
        label: 'Inline Comments',
        detail: 'Emits structured, actionable inline review comments anchored to diff lines.',
      },
    ],
    decisions: [
      'Anchored every finding to retrieved repository symbols before posting.',
      'Added a verification edge in LangGraph to prune duplicate or speculative notes.',
      'Structured outputs strictly with TypeScript schemas for clean PR rendering.',
    ],
    deliverableNote: 'Experiment 02 · Developer Automation prototype.',
  },
];

export const SKILLS: SkillEntry[] = [
  {
    name: 'LangChain',
    group: 'AI & LLM',
    role: 'Composable chains and structured LLM pipelines.',
  },
  {
    name: 'LangGraph',
    group: 'AI & LLM',
    role: 'Stateful, cyclic multi-agent orchestration graphs.',
  },
  {
    name: 'OpenAI',
    group: 'AI & LLM',
    role: 'Tool calling, structured outputs, and reasoning APIs.',
  },
  {
    name: 'LLMs',
    group: 'AI & LLM',
    role: 'Foundation model integration and context management.',
  },
  {
    name: 'RAG',
    group: 'AI & LLM',
    role: 'Grounded retrieval pipelines over domain corpora.',
  },
  {
    name: 'Prompt Engineering',
    group: 'AI & LLM',
    role: 'Deterministic system prompts and evaluation rubrics.',
  },
  {
    name: 'Python',
    group: 'Development',
    role: 'Core language for AI orchestration, tooling, and services.',
  },
  {
    name: 'FastAPI',
    group: 'Development',
    role: 'Async streaming APIs and agent backend services.',
  },
  {
    name: 'TypeScript',
    group: 'Development',
    role: 'Type-safe frontend interfaces and SDK integrations.',
  },
  {
    name: 'React',
    group: 'Development',
    role: 'Interactive AI UIs and streaming state components.',
  },
  {
    name: 'Next.js',
    group: 'Development',
    role: 'Full-stack web applications and edge-ready routes.',
  },
  {
    name: 'Vector Databases',
    group: 'AI Infrastructure',
    role: 'Semantic indexing and hybrid similarity search.',
  },
  {
    name: 'Embeddings',
    group: 'AI Infrastructure',
    role: 'Dense and sparse vector representations for retrieval.',
  },
  {
    name: 'APIs',
    group: 'AI Infrastructure',
    role: 'Reliable REST and WebSocket model integrations.',
  },
  {
    name: 'Agentic Workflows',
    group: 'AI Infrastructure',
    role: 'Multi-step planning, tool execution, and state loops.',
  },
];

export const ARCHITECTURE_STAGES: ArchitectureStage[] = [
  {
    id: 'input',
    index: '01',
    title: 'User Input',
    accent: 'cyan',
    description:
      'Normalizes text or voice streams, validates intent boundaries, and attaches session context.',
  },
  {
    id: 'llm',
    index: '02',
    title: 'LLM',
    accent: 'violet',
    description:
      'Interprets intent, reasons over constraints, and emits structured tool-call decisions.',
  },
  {
    id: 'orchestration',
    index: '03',
    title: 'Orchestration',
    accent: 'cyan',
    description:
      'Coordinates multi-step state transitions, retries, and conditional routing.',
  },
  {
    id: 'tools',
    index: '04',
    title: 'Tools',
    accent: 'violet',
    description:
      'Executes external APIs, code diff parsers, or calendar/database actions safely.',
  },
  {
    id: 'memory',
    index: '05',
    title: 'Memory',
    accent: 'cyan',
    description:
      'Retrieves vector embeddings and conversational state to ground reasoning.',
  },
  {
    id: 'response',
    index: '06',
    title: 'Response',
    accent: 'violet',
    description:
      'Streams verified, formatted output back to the user interface.',
  },
];

export const JOURNEY_PHASES: JourneyPhase[] = [
  {
    label: 'Phase 01 · Software Foundations',
    accent: 'cyan',
    title: 'Python, APIs & Full-Stack Systems',
    description:
      'Built strong fundamentals in Python, FastAPI, TypeScript, and React to ship clean, responsive web applications and backend services.',
  },
  {
    label: 'Phase 02 · LLM & RAG Experimentation',
    accent: 'violet',
    title: 'Retrieval-Augmented Generation & Embeddings',
    description:
      'Explored prompt engineering, chunking strategies, embeddings, and vector databases to ground language model outputs in real data.',
  },
  {
    label: 'Phase 03 · Autonomous Agents',
    accent: 'cyan',
    title: 'LangGraph Orchestration & Applied AI',
    description:
      'Focused on multi-step agentic workflows, tool-calling reliability, and personal projects including voice assistants and AI code review agents.',
  },
];

export const CERTIFICATES: CertificateItem[] = [
  {
    id: 'ibm-agentic',
    index: '01',
    credentialLabel: 'Credential 01',
    title: 'Agentic AI Hands-on',
    issuer: 'Powered by IBM Skills Network',
    organization: 'Cognitive Class',
    recipient: 'Abhijit A. More',
    description:
      'Hands-on credential covering agentic AI architectures, autonomous workflows, and tool-enabled LLM systems.',
    credentialId: '8D6325FD',
    url: 'https://cognitiveclass.ai/certificates/8d6325fd-b518-455a-85d7-464aba5d79d7',
  },
  {
    id: 'google-genai',
    index: '02',
    credentialLabel: 'Credential 02',
    title: 'Introduction to Generative AI',
    issuer: 'Powered by Google Cloud',
    organization: 'Google Cloud',
    recipient: 'Abhijit A. More',
    description:
      'Foundational credential covering generative AI concepts, large language models, and responsible AI practices.',
    credentialId: '10228557',
    url: 'https://dochub.com/guest-a2jkxqlzxq8mklfsbxzjjqo-wo10adokjv/xgNyr6qwbpLpndlKA5EbY2/image-16-06-26-at-4-20-pm-png?gt=4fFtdygRHs3REUmQyLs4',
  },
  {
    id: 'ibm-prompt',
    index: '03',
    credentialLabel: 'Credential 03',
    title: 'Prompt Engineering',
    issuer: 'Powered by IBM Skills Network',
    organization: 'Cognitive Class',
    recipient: 'Abhijit A. More',
    description:
      'Practical credential covering structured prompt design, few-shot reasoning, and reliable LLM output control.',
    credentialId: '886A9D49',
    url: 'https://courses.cognitiveclass.ai/certificates/886a9d4942db47e58ce63483e82cb62b',
  },
];

export const RESUME_TEXT = `ABHIJIT ARVIND MORE
Generative AI Engineer | AI Agents | LLM Systems | RAG Architectures
Location: India
Email: contact@abhijitmore.dev

SUMMARY
Generative AI Engineer based in India. Core focus: LangChain, LangGraph, OpenAI, RAG, Python, FastAPI, TypeScript, React, Next.js, Vector Databases, and Agentic Workflows.

PROJECTS
1. Voice Agent for Local Business (Python, OpenAI, FastAPI, Agentic Workflows)
   A conversational voice assistant engineered to handle inbound customer inquiries, service questions, and appointment scheduling through structured intent routing.

2. AI Code Review Agent (LangGraph, RAG, Vector Databases, TypeScript)
   An autonomous code analysis agent that inspects pull-request diffs, retrieves repository context via embeddings, and surfaces actionable architectural feedback.

CERTIFICATIONS
- Agentic AI Hands-on — IBM Skills Network / Cognitive Class (ID: 8D6325FD)
- Introduction to Generative AI — Google Cloud (ID: 10228557)
- Prompt Engineering — IBM Skills Network / Cognitive Class (ID: 886A9D49)
`;
