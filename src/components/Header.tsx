import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PROFILE } from '../data/portfolio';

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'experiments', label: 'Experiments' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'journey', label: 'Journey' },
  { id: 'drive', label: 'Drive' },
  { id: 'ui-lab', label: 'UI Lab' },
];

interface HeaderProps {
  onOpenContact: () => void;
}

export function Header({ onOpenContact }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('heroes');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? Math.min(Math.max(window.scrollY / total, 0), 1) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const els = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!els.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const best = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (best?.target.id) setActiveId(best.target.id);
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1B2938]/90 bg-[#05070B]/88 backdrop-blur-xl">
      <div className="h-[2px] w-full bg-transparent overflow-hidden" aria-hidden="true">
        <div
          className="h-full origin-left bg-gradient-to-r from-[#00E5FF] via-[#268BFF] to-[#9B5CFF] transition-transform duration-100 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#heroes"
          className="font-display text-sm sm:text-[15px] font-bold tracking-[0.14em] text-[#F5F7FA] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00E5FF] rounded-sm"
        >
          {PROFILE.brandMark}
        </a>

        <nav aria-label="Primary sections" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const active = activeId === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`relative py-1 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active ? 'text-[#00E5FF]' : 'text-[#9BA7B5] hover:text-[#F5F7FA]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-[2px] h-[1.5px] bg-[#00E5FF] transition-opacity duration-200 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenContact}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-[10px] gradient-glow-btn text-xs font-medium whitespace-nowrap shrink-0"
          >
            Let&apos;s Connect
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden gradient-glow-btn inline-flex items-center justify-center w-10 h-10 rounded-[10px]"
          >
            {mobileOpen ? <X className="w-5 h-5 text-[#00E5FF]" /> : <Menu className="w-5 h-5 text-[#00E5FF]" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#1B2938] bg-[#05070B] px-5 py-4 flex flex-col gap-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={() => setMobileOpen(false)}
              className={`py-2.5 text-sm font-medium border-b border-[#1B2938]/70 last:border-b-0 ${
                activeId === link.id ? 'text-[#00E5FF]' : 'text-[#9BA7B5]'
              }`}
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenContact();
            }}
            className="mt-3 w-full py-2.5 rounded-[10px] gradient-glow-btn text-sm font-semibold"
          >
            Let&apos;s Connect
          </button>
        </nav>
      )}
    </header>
  );
}
