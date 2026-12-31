import { Check, MousePointer2 } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';

export type CursorKind = 'none' | 'orbit' | 'liquid' | 'target' | 'trail';

interface CursorShowcaseProps {
  activeCursor: CursorKind;
  onSelectCursor: (cursor: CursorKind) => void;
}

const CURSOR_SPECS: {
  id: Exclude<CursorKind, 'none'>;
  letter: string;
  name: string;
  details: string[];
}[] = [
  {
    id: 'orbit',
    letter: 'A',
    name: 'Orbit Cursor',
    details: [
      'Small white central dot with thin cyan ring',
      'Secondary rotating violet orbit and soft glow',
    ],
  },
  {
    id: 'liquid',
    letter: 'B',
    name: 'Liquid Cursor',
    details: [
      'Organic morphing cyan-to-violet gradient shape',
      'Fluid smoothing with subtle velocity stretch',
    ],
  },
  {
    id: 'target',
    letter: 'C',
    name: 'Target Cursor',
    details: [
      'Futuristic reticle with four corner brackets',
      'Central glowing cyan dot and scanning pulse',
    ],
  },
  {
    id: 'trail',
    letter: 'D',
    name: 'Trail Cursor',
    details: [
      'Minimal glowing arrow pointer',
      'Smooth fading cyan particle trail on movement',
    ],
  },
];

function CursorVisualGlyph({
  kind,
  stretch = 1,
  angle = 0,
}: {
  kind: Exclude<CursorKind, 'none'>;
  stretch?: number;
  angle?: number;
}) {
  if (kind === 'orbit') {
    return (
      <div className="relative w-12 h-12 flex items-center justify-center pointer-events-none">
        <div
          className="absolute inset-0 rounded-full border border-[#00E5FF]/85 shadow-[0_0_16px_rgba(0,229,255,0.45)]"
        />
        <div className="absolute -inset-1.5 orbit-spin">
          <span className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#9B5CFF] shadow-[0_0_10px_#9B5CFF]" />
        </div>
        <span className="w-1.5 h-1.5 rounded-full bg-[#F5F7FA]" />
      </div>
    );
  }

  if (kind === 'liquid') {
    return (
      <div
        className="pointer-events-none transition-transform duration-75"
        style={{ transform: `rotate(${angle}deg) scaleX(${stretch}) scaleY(${(1 / Math.max(stretch, 1)).toFixed(2)})` }}
      >
        <div className="liquid-blob w-11 h-11 bg-gradient-to-br from-[#00E5FF]/80 via-[#268BFF]/70 to-[#9B5CFF]/80 blur-[0.5px] shadow-[0_0_24px_rgba(0,229,255,0.45)] border border-white/25" />
      </div>
    );
  }

  if (kind === 'target') {
    return (
      <div className="relative w-11 h-11 flex items-center justify-center pointer-events-none reticle-scan">
        <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#00E5FF]" />
        <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#00E5FF]" />
        <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#00E5FF]" />
        <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#00E5FF]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#00E5FF] shadow-[0_0_10px_#00E5FF]" />
      </div>
    );
  }

  return (
    <div className="pointer-events-none drop-shadow-[0_0_8px_rgba(0,229,255,0.85)]">
      <svg width="20" height="22" viewBox="0 0 20 22" fill="none">
        <path
          d="M2 2L17 10.5L10.2 12.2L8.2 19.5L2 2Z"
          fill="#05070B"
          stroke="#00E5FF"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/* Dedicated interactive preview pad where each cursor animates live locally */
function CursorPreviewPad({ kind }: { kind: Exclude<CursorKind, 'none'> }) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hovering, setHovering] = useState(false);
  const [pos, setPos] = useState({ x: 120, y: 84 });
  const [vel, setVel] = useState({ stretch: 1, angle: 0 });
  const lastRef = useRef({ x: 120, y: 84, t: 0 });
  const particlesRef = useRef<
    { x: number; y: number; life: number; r: number }[]
  >([]);

  useEffect(() => {
    if (kind !== 'trail') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life -= 0.032;
        if (p.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 229, 255, ${(p.life * 0.72).toFixed(3)})`;
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(render);
    };
    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [kind]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = padRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dx = x - lastRef.current.x;
    const dy = y - lastRef.current.y;
    const speed = Math.hypot(dx, dy);

    if (kind === 'liquid') {
      const stretch = Math.min(1 + speed * 0.018, 1.45);
      const angle = speed > 1 ? Math.atan2(dy, dx) * (180 / Math.PI) : vel.angle;
      setVel({ stretch, angle });
    }

    if (kind === 'trail') {
      particlesRef.current.push({
        x,
        y,
        life: 1,
        r: 4 + Math.min(speed * 0.08, 3),
      });
      if (particlesRef.current.length > 36) {
        particlesRef.current.shift();
      }
    }

    lastRef.current = { x, y, t: performance.now() };
    setPos({ x, y });
  };

  return (
    <div
      ref={padRef}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => {
        setHovering(false);
        setVel({ stretch: 1, angle: 0 });
      }}
      onPointerMove={handleMove}
      className="relative h-44 rounded-xl border border-[#1B2938] bg-[#05070B] lab-grid-bg overflow-hidden flex items-center justify-center select-none cursor-none"
    >
      {kind === 'trail' && (
        <canvas
          ref={canvasRef}
          width={360}
          height={176}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
      )}

      {!hovering ? (
        <div className="flex flex-col items-center gap-3 pointer-events-none">
          <CursorVisualGlyph kind={kind} />
          <span className="font-mono text-[11px] text-[#9BA7B5]">
            Move pointer here to preview
          </span>
        </div>
      ) : (
        <div
          className="absolute top-0 left-0 pointer-events-none"
          style={{
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`,
          }}
        >
          <CursorVisualGlyph
            kind={kind}
            stretch={vel.stretch}
            angle={vel.angle}
          />
        </div>
      )}
    </div>
  );
}

export function CursorShowcase({
  activeCursor,
  onSelectCursor,
}: CursorShowcaseProps) {
  return (
    <section
      id="cursors"
      aria-labelledby="cursors-heading"
      className="flex flex-col gap-10 scroll-mt-24"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#1B2938]">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs text-[#00E5FF]">
            01. Custom Cursor Showcase
          </span>
          <h2
            id="cursors-heading"
            className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F7FA]"
          >
            Four precision cursor concepts.
          </h2>
          <p className="text-sm sm:text-base text-[#9BA7B5] max-w-2xl">
            Move your pointer inside any preview chamber to test it live, or
            activate one across the entire website.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectCursor('none')}
          className={`gradient-glow-btn inline-flex items-center gap-2 px-4 py-2 rounded-[10px] text-xs font-medium whitespace-nowrap ${
            activeCursor === 'none' ? 'gradient-glow-btn-active text-[#00E5FF]' : ''
          }`}
        >
          <MousePointer2 className="w-3.5 h-3.5 text-[#00E5FF]" />
          <span>{activeCursor === 'none' ? 'System cursor active' : 'Reset to system cursor'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {CURSOR_SPECS.map((spec) => {
          const isGlobalActive = activeCursor === spec.id;
          return (
            <div
              key={spec.id}
              className={`rounded-2xl border p-5 sm:p-6 flex flex-col gap-5 transition-colors bg-[#080D14] ${
                isGlobalActive
                  ? 'border-[#00E5FF]/80 shadow-[0_0_24px_-10px_rgba(0,229,255,0.45)]'
                  : 'border-[#1B2938] hover:border-[#2A3F55]'
              }`}
            >
              <CursorPreviewPad kind={spec.id} />

              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#9B5CFF]">
                      {spec.letter}.
                    </span>
                    <h3 className="font-display text-xl font-semibold text-[#F5F7FA]">
                      {spec.name}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#9BA7B5] leading-relaxed">
                    {spec.details.join(' · ')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSelectCursor(isGlobalActive ? 'none' : spec.id)
                  }
                  className={`gradient-glow-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] text-xs font-medium whitespace-nowrap shrink-0 ${
                    isGlobalActive ? 'gradient-glow-btn-active text-[#00E5FF]' : ''
                  }`}
                >
                  {isGlobalActive ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#00E5FF]" />
                      <span>Active</span>
                    </>
                  ) : (
                    <span>Use on site</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Cursor Behavior States */}
      <CursorBehaviorStates />
    </section>
  );
}

/* Section 6 from brief: Four Cursor Behavior States */
function CursorBehaviorStates() {
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const nextId = useRef(1);

  const spawnRipple = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = nextId.current++;
    setRipples((prev) => [
      ...prev.slice(-4),
      { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
    ]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 750);
  };

  const stateCard = (title: string, desc: string, children: ReactNode) => (
    <div className="rounded-xl border border-[#1B2938] bg-[#080D14] p-5 flex flex-col gap-4">
      {children}
      <div className="flex flex-col gap-1">
        <h4 className="font-display text-base font-semibold text-[#F5F7FA]">
          {title}
        </h4>
        <p className="text-xs text-[#9BA7B5] leading-relaxed">{desc}</p>
      </div>
    </div>
  );

  return (
    <div className="pt-8 border-t border-[#1B2938] flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <span className="font-mono text-xs text-[#9B5CFF]">
          Cursor Behavior States
        </span>
        <h3 className="font-display text-2xl font-semibold text-[#F5F7FA]">
          Response across every interaction state.
        </h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stateCard(
          'Normal Pointer',
          'Calm resting ring and crisp white center dot during idle navigation.',
          <div className="h-28 rounded-lg border border-[#1B2938] bg-[#05070B] flex items-center justify-center">
            <div className="relative w-7 h-7 rounded-full border border-[#00E5FF]/60 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F5F7FA]" />
            </div>
          </div>
        )}

        {stateCard(
          'Hover Interaction',
          'Ring expands smoothly with soft cyan aura when entering action surfaces.',
          <div className="group h-28 rounded-lg border border-[#1B2938] bg-[#05070B] flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border border-[#00E5FF] bg-[#00E5FF]/10 shadow-[0_0_20px_rgba(0,229,255,0.4)] flex items-center justify-center transition-transform duration-200 group-hover:scale-125">
              <span className="font-mono text-[10px] text-[#00E5FF]">View</span>
            </div>
          </div>
        )}

        {stateCard(
          'Click Ripple',
          'Click anywhere inside this box to trigger an expanding concentric ripple.',
          <div
            onClick={spawnRipple}
            className="relative h-28 rounded-lg border border-[#1B2938] bg-[#05070B] overflow-hidden flex items-center justify-center cursor-pointer select-none"
          >
            <span className="font-mono text-[11px] text-[#9BA7B5]">
              Click to ripple
            </span>
            {ripples.map((r) => (
              <span
                key={r.id}
                className="animate-ripple absolute w-10 h-10 rounded-full border border-[#00E5FF] pointer-events-none"
                style={{ left: r.x, top: r.y }}
              />
            ))}
          </div>
        )}

        {stateCard(
          'Clickable Links',
          'Subtle violet lock-ring and underline highlight clarify navigational targets.',
          <div className="h-28 rounded-lg border border-[#1B2938] bg-[#05070B] flex items-center justify-center">
            <a
              href="#experiments"
              className="group relative inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-[#F5F7FA] hover:text-[#00E5FF] transition-colors"
            >
              <span className="relative">
                Explore Work
                <span className="absolute left-0 right-0 -bottom-0.5 h-[1px] bg-gradient-to-r from-[#00E5FF] to-[#9B5CFF] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-200" />
              </span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

/* Global Custom Cursor overlay when user clicks "Use on site" */
export function GlobalCustomCursor({ kind }: { kind: CursorKind }) {
  const [supported, setSupported] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoveringLink, setHoveringLink] = useState(false);
  const [vel, setVel] = useState({ stretch: 1, angle: 0 });
  const ref = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetRef = useRef({ x: -100, y: -100 });
  const posRef = useRef({ x: -100, y: -100 });
  const particlesRef = useRef<{ x: number; y: number; life: number; r: number }[]>([]);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ok = kind !== 'none' && fine && !reduced;
    setSupported(ok);

    if (ok) {
      document.body.classList.add('custom-cursor-active');
    } else {
      document.body.classList.remove('custom-cursor-active');
    }
    return () => document.body.classList.remove('custom-cursor-active');
  }, [kind]);

  useEffect(() => {
    if (!supported || kind === 'none') return;

    let rafId = 0;

    const resizeCanvas = () => {
      const c = canvasRef.current;
      if (!c) return;
      c.width = window.innerWidth;
      c.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - targetRef.current.x;
      const dy = e.clientY - targetRef.current.y;
      const speed = Math.hypot(dx, dy);

      targetRef.current = { x: e.clientX, y: e.clientY };
      setVisible(true);

      const el = e.target as HTMLElement | null;
      setHoveringLink(Boolean(el?.closest('a, button, [role="tab"], input, textarea')));

      if (kind === 'liquid') {
        const stretch = Math.min(1 + speed * 0.015, 1.4);
        if (speed > 1.5) {
          setVel({ stretch, angle: Math.atan2(dy, dx) * (180 / Math.PI) });
        }
      }

      if (kind === 'trail') {
        particlesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          life: 1,
          r: 4 + Math.min(speed * 0.06, 2.5),
        });
        if (particlesRef.current.length > 30) particlesRef.current.shift();
      }
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      posRef.current.x += (targetRef.current.x - posRef.current.x) * 0.24;
      posRef.current.y += (targetRef.current.y - posRef.current.y) * 0.24;
      if (ref.current) {
        ref.current.style.transform = `translate3d(${posRef.current.x.toFixed(1)}px, ${posRef.current.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${hoveringLink ? 1.18 : 1})`;
      }

      if (kind === 'trail' && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          const list = particlesRef.current;
          for (let i = list.length - 1; i >= 0; i--) {
            const p = list[i];
            p.life -= 0.04;
            if (p.life <= 0) {
              list.splice(i, 1);
              continue;
            }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 229, 255, ${(p.life * 0.65).toFixed(3)})`;
            ctx.fill();
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('resize', resizeCanvas);
      window.cancelAnimationFrame(rafId);
    };
  }, [supported, kind, hoveringLink]);

  if (!supported || kind === 'none') return null;

  return (
    <>
      {kind === 'trail' && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 z-[99] pointer-events-none"
        />
      )}
      <div
        ref={ref}
        aria-hidden="true"
        className={`fixed top-0 left-0 z-[100] pointer-events-none transition-opacity duration-150 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <CursorVisualGlyph
          kind={kind}
          stretch={vel.stretch}
          angle={vel.angle}
        />
      </div>
    </>
  );
}
