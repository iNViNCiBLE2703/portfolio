import {
  ArrowUpRight,
  BadgeCheck,
  Check,
  Copy,
  Download,
  ExternalLink,
} from 'lucide-react';
import { useState } from 'react';
import { ContactDrawer } from './components/ContactDrawer';
import {
  type CursorKind,
  CursorShowcase,
  GlobalCustomCursor,
} from './components/CursorShowcase';
import { GoogleDriveSection } from './components/GoogleDriveSection';
import { Header } from './components/Header';
import { HeroShowcase } from './components/HeroShowcase';
import { InteractiveElementsLab } from './components/InteractiveElementsLab';
import { ProjectDrawer } from './components/ProjectDrawer';
import { ResumeDrawer } from './components/ResumeDrawer';
import {
  ARCHITECTURE_STAGES,
  CERTIFICATES,
  JOURNEY_PHASES,
  PROFILE,
  type ProjectItem,
  PROJECTS,
  SKILLS,
} from './data/portfolio';

export default function App() {
  const [activeCursor, setActiveCursor] = useState<CursorKind>('none');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeSkill, setActiveSkill] = useState(SKILLS[1]); // LangGraph default
  const [activeStageIndex, setActiveStageIndex] = useState(0);

  const activeStage = ARCHITECTURE_STAGES[activeStageIndex];

  const scrollToExperiments = () => {
    const el = document.getElementById('experiments');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectProjectById = (id: 'voice' | 'codereview') => {
    const found = PROJECTS.find((p) => p.id === id) ?? null;
    setSelectedProject(found);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#05070B] text-[#F5F7FA]">
      <GlobalCustomCursor kind={activeCursor} />
      <Header onOpenContact={() => setContactOpen(true)} />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-24 flex flex-col gap-24 sm:gap-28">
        {/* Three Switchable Hero Design Concepts */}
        <HeroShowcase
          onOpenContact={() => setContactOpen(true)}
          onSelectProject={handleSelectProjectById}
        />

        {/* 01. About Section: Beyond the Algorithm */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-12 border-t border-[#1B2938] items-start scroll-mt-24"
        >
          <div className="lg:col-span-5 flex flex-col gap-3">
            <span className="font-mono text-xs text-[#9B5CFF]">
              01. Philosophy
            </span>
            <h2
              id="about-heading"
              className="font-display text-3xl sm:text-[42px] font-bold leading-[1.1] tracking-tight text-[#F5F7FA] text-balance"
            >
              Beyond the Algorithm.
            </h2>
            <p className="font-mono text-xs text-[#9BA7B5]">
              Practical Intelligence · Orchestration · Human Utility
            </p>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-[#1B2938] bg-[#080D14] p-7 sm:p-9 flex flex-col gap-5">
            <p className="text-base sm:text-lg leading-relaxed text-[#F5F7FA]">
              {PROFILE.aboutLead}
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-[#9BA7B5]">
              {PROFILE.aboutBody}
            </p>
          </div>
        </section>

        {/* 02. Featured Projects: Experiments into Intelligence */}
        <section
          id="experiments"
          aria-labelledby="projects-heading"
          className="flex flex-col gap-8 pt-12 border-t border-[#1B2938] scroll-mt-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-xs text-[#00E5FF]">
                02. Selected Labs
              </span>
              <h2
                id="projects-heading"
                className="font-display text-3xl sm:text-[42px] font-bold leading-[1.1] tracking-tight text-[#F5F7FA] text-balance"
              >
                Experiments into Intelligence.
              </h2>
            </div>
            <span className="font-mono text-xs text-[#9BA7B5]">
              System Architecture &amp; Prototypes
            </span>
          </div>

          <div className="flex flex-col gap-8">
            {PROJECTS.map((project, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <article
                  key={project.id}
                  className="rounded-2xl border border-[#1B2938] bg-[#080D14] overflow-hidden grid grid-cols-1 lg:grid-cols-12 hover:border-[#2A3F55] transition-colors"
                >
                  <div
                    className={`lg:col-span-6 bg-[#05070B] p-4 sm:p-5 flex items-center ${
                      reversed
                        ? 'lg:order-2 border-b lg:border-b-0 lg:border-l border-[#1B2938]'
                        : 'border-b lg:border-b-0 lg:border-r border-[#1B2938]'
                    }`}
                  >
                    <img
                      src={project.imageUrl}
                      alt={project.imageAlt}
                      referrerPolicy="no-referrer"
                      className="w-full aspect-video object-cover rounded-xl"
                    />
                  </div>

                  <div
                    className={`lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6 ${
                      reversed ? 'lg:order-1' : ''
                    }`}
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1.5">
                        <span className="font-mono text-xs text-[#9B5CFF]">
                          Experiment {project.index} · {project.discipline}
                        </span>
                        <h3 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-[#F5F7FA]">
                          {project.title}
                        </h3>
                      </div>

                      <p className="text-sm sm:text-[15px] leading-relaxed text-[#9BA7B5]">
                        {project.summary}
                      </p>

                      <div className="rounded-xl border border-[#1B2938] bg-[#05070B] p-4 flex flex-col gap-1.5">
                        <span className="font-mono text-[11px] text-[#00E5FF]">
                          Architecture Highlights
                        </span>
                        <p className="text-xs sm:text-[13px] leading-relaxed text-[#9BA7B5]">
                          {project.architectureHighlights}
                        </p>
                      </div>

                      <p className="font-mono text-xs text-[#F5F7FA] pt-1">
                        {project.stack.join(' · ')}
                      </p>
                    </div>

                    <div className="pt-5 border-t border-[#1B2938] flex items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="group gradient-glow-btn inline-flex items-center gap-2 px-4 py-2 rounded-[10px] font-mono text-xs font-medium whitespace-nowrap"
                      >
                        <span>View Project</span>
                        <ArrowUpRight className="w-4 h-4 text-[#00E5FF] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 03. Technical Expertise: Interactive Constellation Grid (All 15 Original Skills) */}
        <section
          id="expertise"
          aria-labelledby="expertise-heading"
          className="flex flex-col gap-8 pt-12 border-t border-[#1B2938] scroll-mt-24"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-xs text-[#9B5CFF]">
                03. Capabilities
              </span>
              <h2
                id="expertise-heading"
                className="font-display text-3xl sm:text-[42px] font-bold leading-[1.1] tracking-tight text-[#F5F7FA]"
              >
                Technical Expertise
              </h2>
            </div>

            <div className="rounded-xl border border-[#1B2938] bg-[#080D14] px-4 py-2.5 font-mono text-xs max-w-xl">
              <span className="text-[#00E5FF]">{activeSkill.name}</span>
              <span className="text-[#9BA7B5]"> — {activeSkill.role}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {(['AI & LLM', 'Development', 'AI Infrastructure'] as const).map(
              (group, gIdx) => {
                const isViolet = gIdx === 1;
                return (
                  <div
                    key={group}
                    className="rounded-2xl border border-[#1B2938] bg-[#080D14] p-6 flex flex-col gap-5 h-full"
                  >
                    <span
                      className={`font-mono text-xs font-medium ${
                        isViolet ? 'text-[#9B5CFF]' : 'text-[#00E5FF]'
                      }`}
                    >
                      {group}
                    </span>

                    <div className="flex flex-wrap gap-2">
                      {SKILLS.filter((s) => s.group === group).map((skill) => {
                        const selected = skill.name === activeSkill.name;
                        return (
                          <button
                            key={skill.name}
                            type="button"
                            onClick={() => setActiveSkill(skill)}
                            aria-pressed={selected}
                            className={`gradient-glow-btn px-3.5 py-2 rounded-[10px] font-mono text-xs whitespace-nowrap ${
                              selected
                                ? isViolet
                                  ? 'gradient-glow-btn-active text-[#E9D5FF]'
                                  : 'gradient-glow-btn-active text-[#00E5FF]'
                                : 'text-[#F5F7FA]'
                            }`}
                          >
                            {skill.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </section>

        {/* 04. AI Architecture Visualization: Inside My AI Thinking */}
        <section
          id="architecture"
          aria-labelledby="arch-heading"
          className="flex flex-col gap-8 pt-12 border-t border-[#1B2938] scroll-mt-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-xs text-[#00E5FF]">
                04. System Pipeline
              </span>
              <h2
                id="arch-heading"
                className="font-display text-3xl sm:text-[42px] font-bold leading-[1.1] tracking-tight text-[#F5F7FA] text-balance"
              >
                Inside My AI Thinking.
              </h2>
            </div>
            <span className="font-mono text-xs text-[#9BA7B5]">
              Click any node to inspect stage
            </span>
          </div>

          <div className="rounded-2xl border border-[#1B2938] bg-[#080D14] p-6 sm:p-8 flex flex-col gap-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-stretch">
              {ARCHITECTURE_STAGES.map((stage, idx) => {
                const selected = idx === activeStageIndex;
                const isCyan = stage.accent === 'cyan';
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setActiveStageIndex(idx)}
                    aria-pressed={selected}
                    className={`gradient-glow-btn rounded-xl p-4 text-left flex flex-col gap-1.5 ${
                      selected ? 'gradient-glow-btn-active' : ''
                    }`}
                  >
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isCyan ? 'text-[#00E5FF]' : 'text-[#9B5CFF]'
                      }`}
                    >
                      {stage.index}
                    </span>
                    <span className="text-sm font-semibold text-[#F5F7FA] whitespace-nowrap">
                      {stage.title}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="h-[2px] w-full bg-[#1B2938] overflow-hidden" aria-hidden="true">
              <div
                className="h-full origin-left bg-gradient-to-r from-[#00E5FF] via-[#268BFF] to-[#9B5CFF] transition-transform duration-300 ease-out"
                style={{
                  transform: `scaleX(${(activeStageIndex + 1) / ARCHITECTURE_STAGES.length})`,
                }}
              />
            </div>

            <div className="rounded-xl border border-[#1B2938] bg-[#05070B] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm sm:text-base leading-relaxed text-[#F5F7FA]">
                <span className="font-semibold text-[#00E5FF]">
                  {activeStage.title}:{' '}
                </span>
                {activeStage.description}
              </p>
              <span className="font-mono text-xs text-[#9BA7B5] tabular-nums shrink-0">
                {activeStage.index} / 0{ARCHITECTURE_STAGES.length}
              </span>
            </div>
          </div>
        </section>

        {/* 05. My Engineering Journey */}
        <section
          id="journey"
          aria-labelledby="journey-heading"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-12 border-t border-[#1B2938] items-start scroll-mt-24"
        >
          <div className="lg:col-span-4 flex flex-col gap-3">
            <span className="font-mono text-xs text-[#9B5CFF]">
              05. Progression
            </span>
            <h2
              id="journey-heading"
              className="font-display text-3xl sm:text-[42px] font-bold leading-[1.1] tracking-tight text-[#F5F7FA] text-balance"
            >
              My Engineering Journey
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#9BA7B5]">
              Continuous learning, hands-on experimentation, and building personal
              AI systems from first principles.
            </p>
          </div>

          <div className="lg:col-span-8 flex flex-col gap-4">
            {JOURNEY_PHASES.map((phase) => (
              <div
                key={phase.label}
                className="rounded-2xl border border-[#1B2938] bg-[#080D14] p-6 flex flex-col gap-2"
              >
                <span
                  className={`font-mono text-xs ${
                    phase.accent === 'cyan' ? 'text-[#00E5FF]' : 'text-[#9B5CFF]'
                  }`}
                >
                  {phase.label}
                </span>
                <h3 className="font-display text-xl font-semibold text-[#F5F7FA]">
                  {phase.title}
                </h3>
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#9BA7B5]">
                  {phase.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 06. Collaborate Banner */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="rounded-2xl border border-[#1B2938] bg-gradient-to-br from-[#0B1018] via-[#080D14] to-[#05070B] p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 scroll-mt-24"
        >
          <div className="flex flex-col gap-3">
            <span className="font-mono text-xs text-[#00E5FF]">
              06. Collaborate
            </span>
            <h2
              id="contact-heading"
              className="font-display text-3xl sm:text-[42px] font-bold leading-[1.1] tracking-tight text-[#F5F7FA] text-balance"
            >
              Have an intelligent idea?
            </h2>
            <div className="flex flex-wrap items-center gap-2.5 text-sm sm:text-base text-[#9BA7B5]">
              <span>Reach out at</span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="gradient-glow-btn inline-flex items-center gap-2 px-3 py-1.5 rounded-[10px] font-mono text-xs whitespace-nowrap"
                title="Copy email address"
              >
                <span>{PROFILE.email}</span>
                {copiedEmail ? (
                  <Check className="w-3.5 h-3.5 text-[#34D399]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#00E5FF]" />
                )}
              </button>
              {copiedEmail && (
                <span className="font-mono text-xs text-[#34D399]">Copied</span>
              )}
              <span>or connect below.</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="gradient-glow-btn inline-flex items-center gap-2 px-5 py-3 rounded-[10px] text-sm font-medium whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#00E5FF]" />
              <span>Download Resume</span>
            </button>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="gradient-glow-btn inline-flex items-center gap-2 px-5 py-3 rounded-[10px] text-sm font-medium whitespace-nowrap"
            >
              <span>Send Message</span>
            </button>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gradient-glow-btn inline-flex items-center gap-1.5 px-4 py-3 rounded-[10px] font-mono text-xs whitespace-nowrap"
            >
              <span>GitHub</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#00E5FF]" />
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="gradient-glow-btn inline-flex items-center gap-1.5 px-4 py-3 rounded-[10px] font-mono text-xs whitespace-nowrap"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#00E5FF]" />
            </a>
          </div>
        </section>

        {/* 07. Certifications & Credentials */}
        <section
          id="certificates"
          aria-labelledby="certificates-heading"
          className="flex flex-col gap-8 pt-12 border-t border-[#1B2938] scroll-mt-24"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-xs text-[#00E5FF]">
                07. Certificates
              </span>
              <h2
                id="certificates-heading"
                className="font-display text-3xl sm:text-[42px] font-bold leading-[1.1] tracking-tight text-[#F5F7FA] text-balance"
              >
                Certifications &amp; Credentials.
              </h2>
            </div>
            <p className="text-sm sm:text-[15px] text-[#9BA7B5] max-w-md lg:text-right">
              Direct on-page credential previews covering Generative AI, agent
              orchestration, and backend engineering.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {CERTIFICATES.map((cert, idx) => {
              const isViolet = idx === 1;
              return (
                <article
                  key={cert.id}
                  className="rounded-2xl border border-[#1B2938] bg-[#080D14] p-6 flex flex-col justify-between gap-5 h-full hover:border-[#2A3F55] transition-colors"
                >
                  <div className="flex flex-col gap-4">
                    <div className="rounded-xl border border-[#1B2938] bg-[#05070B] p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-xs ${
                            isViolet ? 'text-[#9B5CFF]' : 'text-[#00E5FF]'
                          }`}
                        >
                          {cert.credentialLabel}
                        </span>
                        <BadgeCheck
                          className={`w-4 h-4 ${
                            isViolet ? 'text-[#9B5CFF]' : 'text-[#00E5FF]'
                          }`}
                          aria-hidden="true"
                        />
                      </div>

                      <div className="pt-3 border-t border-[#1B2938] flex flex-col gap-1">
                        <h3 className="font-display text-base font-semibold text-[#F5F7FA]">
                          {cert.title}
                        </h3>
                        <span className="text-xs text-[#9BA7B5]">
                          {cert.issuer}
                        </span>
                      </div>

                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#9BA7B5]">
                        <span>{cert.recipient}</span>
                        <span>{cert.organization}</span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-[13px] leading-relaxed text-[#9BA7B5]">
                      {cert.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#1B2938] flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-[#9BA7B5] tabular-nums">
                      ID: {cert.credentialId}
                    </span>
                    <a
                      href={cert.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gradient-glow-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] font-mono text-xs font-medium whitespace-nowrap"
                    >
                      <span>View Certificate</span>
                      <ExternalLink className="w-3.5 h-3.5 text-[#00E5FF]" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 08. Google Drive Workspace Vault */}
        <GoogleDriveSection />

        {/* Interactive UI Laboratory: Cursors & Interactive Elements */}
        <div
          id="ui-lab"
          className="pt-16 border-t border-[#1B2938] flex flex-col gap-24 sm:gap-28 scroll-mt-24"
        >
          <CursorShowcase
            activeCursor={activeCursor}
            onSelectCursor={setActiveCursor}
          />
          <InteractiveElementsLab onAction={scrollToExperiments} />
        </div>
      </main>

      <footer className="border-t border-[#1B2938] bg-[#05070B]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs text-[#9BA7B5]">
          <span>
            {PROFILE.name} · {PROFILE.role}
          </span>
          <span>{PROFILE.location}</span>
        </div>
      </footer>

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
      <ContactDrawer open={contactOpen} onClose={() => setContactOpen(false)} />
      <ResumeDrawer open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
