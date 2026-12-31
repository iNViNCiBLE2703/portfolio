import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Terminal } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { PROFILE, PROJECTS } from '../data/portfolio';

export type HeroStyleId = 'classic' | 'futuristic' | 'terminal';

interface HeroShowcaseProps {
  onOpenContact: () => void;
  onSelectProject: (id: 'voice' | 'codereview') => void;
}

const HERO_TABS: { id: HeroStyleId; label: string }[] = [
  { id: 'classic', label: 'Style 1 · Classic Modern' },
  { id: 'futuristic', label: 'Style 2 · Futuristic Split' },
  { id: 'terminal', label: 'Style 3 · Minimal Terminal' },
];

const TERMINAL_RESPONSES: Record<string, string[]> = {
  help: [
    'Available commands: about · stack · projects · contact · clear',
  ],
  about: [
    'Abhijit Arvind More — Generative AI Engineer based in India.',
    'Generative AI Engineer | AI Agents | LLM Systems | RAG Architectures',
  ],
  stack: [
    'AI & LLM: LangChain · LangGraph · OpenAI · LLMs · RAG · Prompt Engineering',
    'Development: Python · FastAPI · TypeScript · React · Next.js',
    'AI Infrastructure: Vector Databases · Embeddings · APIs · Agentic Workflows',
  ],
  projects: [
    '01. Voice Agent for Local Business (Python · OpenAI · FastAPI · Agentic Workflows)',
    '02. AI Code Review Agent (LangGraph · RAG · Vector Databases · TypeScript)',
  ],
  contact: [
    `Direct email: ${PROFILE.email}`,
    'Use "Let\'s Connect" in the top bar to prepare an inquiry.',
  ],
};

function TerminalIntro() {
  const fullGreeting = "> Hello, I'm Abhijit Arvind More.";
  const [typed, setTyped] = useState('');
  const [cmdInput, setCmdInput] = useState('');
  const [history, setHistory] = useState<{ cmd: string; out: string[] }[]>([]);

  useEffect(() => {
    let idx = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTyped(fullGreeting);
      return;
    }
    const id = window.setInterval(() => {
      idx += 1;
      setTyped(fullGreeting.slice(0, idx));
      if (idx >= fullGreeting.length) window.clearInterval(id);
    }, 38);
    return () => window.clearInterval(id);
  }, []);

  const runCommand = (raw: string) => {
    const clean = raw.trim().toLowerCase();
    if (!clean) return;
    if (clean === 'clear') {
      setHistory([]);
      setCmdInput('');
      return;
    }
    const out =
      TERMINAL_RESPONSES[clean] ??
      [`Command not found: "${clean}". Try: help, about, stack, projects, contact`];
    setHistory((prev) => [...prev.slice(-3), { cmd: clean, out }]);
    setCmdInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(cmdInput);
  };

  return (
    <div className="relative rounded-2xl border border-[#1B2938] overflow-hidden min-h-[540px] flex flex-col justify-between">
      <img
        src={PROFILE.terminalBgUrl}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-85"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#05070B]/70 via-[#05070B]/60 to-[#05070B]/92"
      />

      {/* Window chrome */}
      <div className="relative z-10 px-6 py-4 border-b border-[#1B2938]/80 flex items-center justify-between gap-4 bg-[#080D14]/65 backdrop-blur-md">
        <div className="flex items-center gap-2 font-mono text-xs text-[#9BA7B5]">
          <Terminal className="w-3.5 h-3.5 text-[#00E5FF]" />
          <span>abhijit@ai-lab:~</span>
        </div>
        <div className="flex items-center gap-2">
          {(['about', 'stack', 'projects', 'contact'] as const).map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => runCommand(cmd)}
              className="gradient-glow-btn px-2.5 py-1 rounded-lg font-mono text-[11px]"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      {/* Main terminal stage */}
      <div className="relative z-10 px-6 sm:px-12 py-12 flex flex-col gap-7 max-w-4xl">
        <p className="font-mono text-sm sm:text-base text-[#00E5FF] min-h-[24px]">
          {typed}
          <span className="inline-block w-2 h-4 ml-1 bg-[#00E5FF] align-middle animate-pulse" />
        </p>

        <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-bold leading-[1.04] tracking-[-0.03em] text-[#F5F7FA] text-balance">
          Engineering autonomous AI systems with precision.
        </h1>

        <p className="text-base sm:text-lg text-[#9BA7B5] leading-relaxed max-w-2xl">
          Generative AI Engineer specializing in AI Agents, LLM Systems, RAG
          Architectures, and AI Automation.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <a
            href="#experiments"
            className="group gradient-glow-btn inline-flex items-center gap-2.5 px-6 py-3 rounded-[10px] text-sm font-medium whitespace-nowrap"
          >
            <span>Explore My Work</span>
            <ArrowRight className="w-4 h-4 text-[#00E5FF] transition-transform group-hover:translate-x-1" />
          </a>
          <span className="font-mono text-xs text-[#9BA7B5]">
            Type a command below or click a shortcut above.
          </span>
        </div>

        {/* Interactive command history */}
        <div className="mt-2 pt-5 border-t border-[#1B2938]/80 flex flex-col gap-2 font-mono text-xs">
          {history.map((entry, idx) => (
            <div key={idx} className="flex flex-col gap-0.5">
              <span className="text-[#00E5FF]">$ {entry.cmd}</span>
              {entry.out.map((line, i) => (
                <span key={i} className="text-[#9BA7B5] pl-3">
                  {line}
                </span>
              ))}
            </div>
          ))}

          <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-1">
            <span className="text-[#9B5CFF] shrink-0">&gt;</span>
            <input
              type="text"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              placeholder="help · stack · projects · contact"
              aria-label="Terminal command input"
              className="flex-1 bg-transparent text-[#F5F7FA] placeholder:text-[#9BA7B5]/50 focus:outline-none font-mono text-xs"
            />
          </form>
        </div>
      </div>
    </div>
  );
}

export function HeroShowcase({
  onOpenContact,
  onSelectProject,
}: HeroShowcaseProps) {
  const [styleId, setStyleId] = useState<HeroStyleId>('classic');
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [brainFailed, setBrainFailed] = useState(false);

  return (
    <section
      id="heroes"
      aria-label="Hero design alternatives"
      className="flex flex-col gap-6 scroll-mt-24"
    >
      {/* Clean switcher bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <span className="font-mono text-xs text-[#9BA7B5]">
          Hero Concepts · Switch between 3 layouts
        </span>

        <div
          role="tablist"
          aria-label="Select hero layout style"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-[#1B2938] bg-[#080D14]"
        >
          {HERO_TABS.map((tab) => {
            const active = tab.id === styleId;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStyleId(tab.id)}
                className={`relative px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  active ? 'text-[#05070B]' : 'text-[#9BA7B5] hover:text-[#F5F7FA]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hero-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#00E5FF]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated hero viewport */}
      <AnimatePresence mode="wait">
        {styleId === 'classic' && (
          <motion.div
            key="classic"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative rounded-2xl border border-[#1B2938] bg-[#080D14] overflow-hidden p-7 sm:p-10 lg:p-12"
          >
            <div
              aria-hidden="true"
              className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#00E5FF]/6 blur-3xl pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-24 right-10 w-80 h-80 rounded-full bg-[#9B5CFF]/8 blur-3xl pointer-events-none"
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              <div className="lg:col-span-7 flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <span className="font-mono text-xs tracking-[0.14em] text-[#00E5FF]">
                    {PROFILE.name.toUpperCase()}
                  </span>
                  <h1 className="font-display text-4xl sm:text-5xl xl:text-[62px] font-bold leading-[1.03] tracking-[-0.03em] text-[#F5F7FA] text-balance">
                    Building intelligence beyond imagination.
                  </h1>
                </div>

                <p className="font-mono text-xs sm:text-[13px] text-[#9B5CFF] leading-relaxed">
                  {PROFILE.roleLine}
                </p>

                <p className="text-base sm:text-lg text-[#9BA7B5] leading-relaxed max-w-xl">
                  {PROFILE.heroLead}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="#experiments"
                    className="group gradient-glow-btn inline-flex items-center gap-2.5 px-6 py-3 rounded-[10px] text-sm font-medium whitespace-nowrap"
                  >
                    <span>Explore My Work</span>
                    <ArrowRight className="w-4 h-4 text-[#00E5FF] transition-transform group-hover:translate-x-1" />
                  </a>

                  <button
                    type="button"
                    onClick={onOpenContact}
                    className="gradient-glow-btn inline-flex items-center gap-2 px-6 py-3 rounded-[10px] text-sm font-medium whitespace-nowrap"
                  >
                    <span>Let&apos;s Connect</span>
                  </button>
                </div>
              </div>

              {/* Right: Editorial portrait with subtle cyan neural orbit rings */}
              <div className="lg:col-span-5 flex items-center justify-center">
                <div className="relative w-full max-w-[330px] aspect-[3/4] flex items-center justify-center">
                  {/* Subtle neural ring SVG */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 360 440"
                    className="absolute -inset-6 w-[calc(100%+48px)] h-[calc(100%+48px)] pointer-events-none"
                    fill="none"
                  >
                    <ellipse
                      cx="180"
                      cy="220"
                      rx="168"
                      ry="198"
                      stroke="rgba(0,229,255,0.22)"
                      strokeWidth="1"
                      strokeDasharray="6 8"
                    />
                    <ellipse
                      cx="180"
                      cy="220"
                      rx="150"
                      ry="178"
                      stroke="rgba(155,92,255,0.2)"
                      strokeWidth="1"
                    />
                    <circle cx="48" cy="110" r="3" fill="#00E5FF" />
                    <circle cx="326" cy="150" r="2.5" fill="#9B5CFF" />
                    <circle cx="308" cy="340" r="3" fill="#00E5FF" />
                    <circle cx="62" cy="332" r="2" fill="#268BFF" />
                    <line x1="48" y1="110" x2="96" y2="145" stroke="rgba(0,229,255,0.22)" strokeWidth="1" />
                    <line x1="326" y1="150" x2="275" y2="180" stroke="rgba(155,92,255,0.22)" strokeWidth="1" />
                    <line x1="308" y1="340" x2="262" y2="305" stroke="rgba(0,229,255,0.22)" strokeWidth="1" />
                  </svg>

                  <div className="relative w-full h-full rounded-2xl overflow-hidden border border-[#1B2938] bg-[#0B1018] shadow-[0_24px_60px_-24px_rgba(0,229,255,0.22)]">
                    {portraitFailed ? (
                      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center gap-3 lab-grid-bg">
                        <span className="font-display text-3xl font-bold text-[#00E5FF]">
                          AAM
                        </span>
                        <span className="text-xs text-[#9BA7B5]">
                          {PROFILE.name}
                        </span>
                      </div>
                    ) : (
                      <>
                        <img
                          src={PROFILE.portraitUrl}
                          alt={PROFILE.name}
                          onError={() => setPortraitFailed(true)}
                          className="w-full h-full object-cover object-top"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#05070B]/65 via-transparent to-[#05070B]/15 pointer-events-none"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 ring-1 ring-inset ring-[#00E5FF]/20 rounded-2xl pointer-events-none"
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {styleId === 'futuristic' && (
          <motion.div
            key="futuristic"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative rounded-2xl border border-[#1B2938] bg-[#080D14] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px]"
          >
            {/* Asymmetric left editorial column */}
            <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8 relative z-10 border-b lg:border-b-0 lg:border-r border-[#1B2938]">
              <div className="flex flex-col gap-5">
                <span className="font-mono text-xs text-[#00E5FF]">
                  {PROFILE.name} · {PROFILE.role}
                </span>
                <h1 className="font-display text-4xl sm:text-5xl xl:text-[56px] font-bold leading-[1.04] tracking-[-0.03em] text-[#F5F7FA] text-balance">
                  Turning Ideas into Intelligent Solutions.
                </h1>
                <p className="text-base text-[#9BA7B5] leading-relaxed max-w-lg">
                  Building multi-agent workflows, grounded RAG systems, and
                  production LLM interfaces with clean architectural discipline.
                </p>
              </div>

              {/* Technical focus grid */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-5 border-t border-b border-[#1B2938] font-mono text-xs">
                <div className="flex flex-col gap-1">
                  <span className="text-[#9BA7B5]">Primary Focus</span>
                  <span className="text-[#F5F7FA]">AI Agents &amp; RAG</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[#9BA7B5]">Core Stack</span>
                  <span className="text-[#F5F7FA]">Python · LangGraph · TS</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[#9BA7B5]">Base</span>
                  <span className="text-[#F5F7FA]">{PROFILE.location}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[#9BA7B5]">Availability</span>
                  <span className="text-[#00E5FF]">Open to Roles</span>
                </div>
              </div>

              {/* Minimal project navigation */}
              <div className="flex flex-col gap-2.5">
                <span className="font-mono text-[11px] text-[#9BA7B5]">
                  Selected Prototypes
                </span>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  {PROJECTS.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => onSelectProject(proj.id)}
                      className="flex-1 text-left px-4 py-2.5 rounded-[10px] gradient-glow-btn flex items-center justify-between gap-2 group"
                    >
                      <span className="text-xs font-medium text-[#F5F7FA] truncate">
                        {proj.index}. {proj.title}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#00E5FF] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Abstract glowing AI brain visualization */}
            <div className="lg:col-span-6 relative bg-[#05070B] min-h-[300px] overflow-hidden flex items-center justify-center">
              {brainFailed ? (
                <div className="p-8 text-center font-mono text-xs text-[#9BA7B5]">
                  Neural lattice visualization
                </div>
              ) : (
                <img
                  src={PROFILE.aiBrainUrl}
                  alt="Abstract glowing AI brain lattice visualization in electric cyan and soft violet"
                  referrerPolicy="no-referrer"
                  onError={() => setBrainFailed(true)}
                  className="w-full h-full object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#05070B]/80 via-transparent to-[#05070B]/30 pointer-events-none"
              />
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between gap-4 font-mono text-[11px] text-[#9BA7B5]">
                <span>Orchestration · Retrieval · Reasoning</span>
                <a
                  href="#experiments"
                  className="gradient-glow-btn px-3.5 py-1.5 rounded-[10px] text-[11px] font-medium whitespace-nowrap"
                >
                  Explore My Work
                </a>
              </div>
            </div>
          </motion.div>
        )}

        {styleId === 'terminal' && (
          <motion.div
            key="terminal"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <TerminalIntro />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
