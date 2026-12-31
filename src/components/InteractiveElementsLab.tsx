import gsap from 'gsap';
import { ArrowRight, Cpu, ScanLine } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

/* 1. 3D Tilt Effect */
function TiltLabCard() {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [angles, setAngles] = useState({ rx: 0, ry: 0 });
  const [sheen, setSheen] = useState({ x: 50, y: 50, active: false });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (py - 0.5) * -14;
    const ry = (px - 0.5) * 14;
    setAngles({ rx: Number(rx.toFixed(1)), ry: Number(ry.toFixed(1)) });
    setSheen({ x: px * 100, y: py * 100, active: true });
    gsap.to(el, {
      rotateX: rx,
      rotateY: ry,
      transformPerspective: 900,
      duration: 0.35,
      ease: 'power3.out',
    });
  };

  const handleLeave = () => {
    setAngles({ rx: 0, ry: 0 });
    setSheen((prev) => ({ ...prev, active: false }));
    if (cardRef.current) {
      gsap.to(cardRef.current, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.55)',
      });
    }
  };

  return (
    <div
      className="h-56 flex items-center justify-center p-4"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div
        ref={cardRef}
        className="relative w-full max-w-[290px] h-40 rounded-xl border border-[#1B2938] bg-gradient-to-br from-[#0B1018] to-[#080D14] p-5 flex flex-col justify-between overflow-hidden shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)]"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none transition-opacity duration-200"
          style={{
            opacity: sheen.active ? 1 : 0,
            background: `radial-gradient(220px circle at ${sheen.x}% ${sheen.y}%, rgba(0,229,255,0.22), transparent 70%)`,
          }}
        />
        <div className="relative z-10 flex items-center justify-between">
          <Cpu className="w-5 h-5 text-[#00E5FF]" />
          <span className="font-mono text-[11px] text-[#9BA7B5] tabular-nums">
            RX {angles.rx}° · RY {angles.ry}°
          </span>
        </div>
        <div className="relative z-10 flex flex-col gap-0.5">
          <span className="font-display text-lg font-semibold text-[#F5F7FA]">
            Agent Core Node
          </span>
          <span className="font-mono text-[11px] text-[#9B5CFF]">
            Move toward corners to tilt
          </span>
        </div>
      </div>
    </div>
  );
}

/* 2. Particle Attraction Canvas */
function ParticleAttractionPad() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const particles = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 53) % w,
      y: (i * 37) % h,
      vx: Math.sin(i * 1.7) * 0.45,
      vy: Math.cos(i * 1.2) * 0.45,
      cyan: i % 3 !== 0,
    }));

    let rafId = 0;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const ptr = pointerRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reduced) {
          if (ptr.active) {
            const dx = ptr.x - p.x;
            const dy = ptr.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 14 && dist < 130) {
              p.vx += (dx / dist) * 0.08;
              p.vy += (dy / dist) * 0.08;
            }
          }
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 8 || p.x > w - 8) p.vx *= -1;
          if (p.y < 8 || p.y > h - 8) p.vy *= -1;
        }

        if (ptr.active) {
          const d = Math.hypot(p.x - ptr.x, p.y - ptr.y);
          if (d < 105) {
            ctx.strokeStyle = `rgba(0,229,255,${((1 - d / 105) * 0.55).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(ptr.x, ptr.y);
            ctx.stroke();
          }
        }

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 62) {
            ctx.strokeStyle = `rgba(155,92,255,${((1 - d / 62) * 0.25).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = p.cyan ? '#00E5FF' : '#9B5CFF';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) rafId = window.requestAnimationFrame(draw);
    };

    draw();
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="relative h-56 rounded-xl border border-[#1B2938] bg-[#05070B] overflow-hidden">
      <canvas
        ref={canvasRef}
        width={480}
        height={224}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          pointerRef.current = {
            x: ((e.clientX - rect.left) / rect.width) * 480,
            y: ((e.clientY - rect.top) / rect.height) * 224,
            active: true,
          };
        }}
        onPointerLeave={() => {
          pointerRef.current.active = false;
        }}
        className="w-full h-full block"
      />
      <span className="absolute bottom-3 left-4 font-mono text-[11px] text-[#9BA7B5] pointer-events-none">
        Move cursor inside to attract nodes
      </span>
    </div>
  );
}

/* 3. Magnetic Button powered by GSAP elastic quick-follow */
function MagneticButtonPad({ onAction }: { onAction: () => void }) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const zoneRef = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const btn = btnRef.current;
    const zone = zoneRef.current;
    if (!btn || !zone) return;
    const rect = zone.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.28;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
    gsap.to(btn, {
      x: dx,
      y: dy,
      duration: 0.3,
      ease: 'power3.out',
    });
  };

  const handleLeave = () => {
    if (!btnRef.current) return;
    gsap.to(btnRef.current, {
      x: 0,
      y: 0,
      duration: 0.65,
      ease: 'elastic.out(1, 0.42)',
    });
  };

  return (
    <div
      ref={zoneRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="h-56 rounded-xl border border-[#1B2938] bg-[#05070B] lab-grid-bg flex flex-col items-center justify-center gap-4"
    >
      <button
        ref={btnRef}
        type="button"
        onClick={onAction}
        className="gradient-glow-btn inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-medium whitespace-nowrap"
      >
        <span>Explore My Work</span>
        <ArrowRight className="w-4 h-4 text-[#00E5FF]" />
      </button>
      <span className="font-mono text-[11px] text-[#9BA7B5]">
        Elastic GSAP spring capture zone
      </span>
    </div>
  );
}

/* 4. AI Scanning Animation */
function AiScanningPad() {
  const rows = [
    { id: '01', name: 'system_prompt.md', tag: 'Indexed' },
    { id: '02', name: 'vector_chunks.db', tag: 'Matched' },
    { id: '03', name: 'tool_schemas.json', tag: 'Verified' },
    { id: '04', name: 'agent_graph.py', tag: 'Active' },
  ];

  return (
    <div className="relative h-56 rounded-xl border border-[#1B2938] bg-[#05070B] overflow-hidden p-5 flex flex-col justify-between">
      {/* Sweeping cyan laser beam */}
      <div
        aria-hidden="true"
        className="ai-scan-beam absolute left-0 right-0 top-0 h-14 bg-gradient-to-b from-transparent via-[#00E5FF]/16 to-[#00E5FF]/40 border-b border-[#00E5FF] pointer-events-none z-10"
      />

      <div className="flex items-center justify-between font-mono text-[11px] text-[#00E5FF]">
        <span className="inline-flex items-center gap-1.5">
          <ScanLine className="w-3.5 h-3.5" />
          <span>Semantic Index Scan</span>
        </span>
        <span className="text-[#9BA7B5]">RAG Pipeline</span>
      </div>

      <div className="flex flex-col gap-2">
        {rows.map((row) => (
          <div
            key={row.id}
            className="px-3.5 py-2 rounded-lg border border-[#1B2938] bg-[#080D14]/90 flex items-center justify-between font-mono text-xs"
          >
            <span className="text-[#F5F7FA]">
              <span className="text-[#9B5CFF] mr-2.5">{row.id}</span>
              {row.name}
            </span>
            <span className="text-[11px] text-[#9BA7B5]">{row.tag}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function InteractiveElementsLab({ onAction }: { onAction: () => void }) {
  const items = [
    {
      index: '01',
      title: '3D Tilt Effect',
      desc: 'GSAP-smoothed perspective depth responding dynamically with specular cyan sheen.',
      node: <TiltLabCard />,
    },
    {
      index: '02',
      title: 'Particle Attraction',
      desc: 'Synaptic nodes bend and connect smoothly toward your pointer across the field.',
      node: <ParticleAttractionPad />,
    },
    {
      index: '03',
      title: 'Magnetic Button',
      desc: 'Elastic spring pull draws the action toward your cursor and snaps home on leave.',
      node: <MagneticButtonPad onAction={onAction} />,
    },
    {
      index: '04',
      title: 'AI Scanning Animation',
      desc: 'Continuous optical scanline sweeping cleanly across RAG pipeline artifacts.',
      node: <AiScanningPad />,
    },
  ];

  return (
    <section
      id="interactions"
      aria-labelledby="interactions-heading"
      className="flex flex-col gap-10 scroll-mt-24"
    >
      <div className="flex flex-col gap-2 pb-6 border-b border-[#1B2938]">
        <span className="font-mono text-xs text-[#00E5FF]">
          02. Interactive Elements
        </span>
        <h2
          id="interactions-heading"
          className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5F7FA]"
        >
          Physics, light &amp; spatial response.
        </h2>
        <p className="text-sm sm:text-base text-[#9BA7B5] max-w-2xl">
          Dedicated live chambers demonstrating 3D tilt, particle attraction,
          magnetic button physics, and AI optical scanning.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((item) => (
          <div
            key={item.index}
            className="rounded-2xl border border-[#1B2938] bg-[#080D14] p-5 sm:p-6 flex flex-col gap-5 hover:border-[#2A3F55] transition-colors"
          >
            {item.node}
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#00E5FF] tabular-nums">
                  {item.index}
                </span>
                <h3 className="font-display text-xl font-semibold text-[#F5F7FA]">
                  {item.title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-[#9BA7B5] leading-relaxed">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
