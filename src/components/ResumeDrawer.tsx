import { Download, Printer } from 'lucide-react';
import {
  CERTIFICATES,
  PROFILE,
  PROJECTS,
  RESUME_TEXT,
  SKILLS,
} from '../data/portfolio';
import { Drawer } from './Drawer';

interface ResumeDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeDrawer({ open, onClose }: ResumeDrawerProps) {
  const handleDownload = () => {
    const blob = new Blob([RESUME_TEXT], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Abhijit_Arvind_More_Resume.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const groups = ['AI & LLM', 'Development', 'AI Infrastructure'] as const;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      titleId="resume-drawer-title"
      eyebrow="Curriculum Vitae"
      title={PROFILE.name}
      widthClass="max-w-2xl"
    >
      <div className="flex flex-col gap-6 pb-6">
        <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-[#1B2938]">
          <button
            type="button"
            onClick={handleDownload}
            className="gradient-glow-btn inline-flex items-center gap-2 px-4 py-2 rounded-[10px] text-sm font-semibold whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#00E5FF]" />
            <span>Download .txt</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="gradient-glow-btn inline-flex items-center gap-2 px-4 py-2 rounded-[10px] text-sm font-medium whitespace-nowrap"
          >
            <Printer className="w-4 h-4 text-[#00E5FF]" />
            <span>Print / Save PDF</span>
          </button>
        </div>

        <div
          id="printable-resume"
          className="bg-[#080D14] border border-[#1B2938] rounded-xl p-6 flex flex-col gap-6"
        >
          <div className="flex flex-col gap-1 pb-4 border-b border-[#1B2938]">
            <h3 className="font-display text-2xl font-bold text-[#F5F7FA]">
              {PROFILE.name}
            </h3>
            <p className="text-sm font-medium text-[#00E5FF]">
              {PROFILE.role} · {PROFILE.specializations.join(' · ')}
            </p>
            <p className="font-mono text-xs text-[#9BA7B5] mt-1">
              {PROFILE.location} · {PROFILE.email}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <span className="font-mono text-[11px] text-[#9BA7B5]">
              Core Capabilities
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {groups.map((group) => (
                <div key={group} className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#F5F7FA]">
                    {group}
                  </span>
                  <p className="text-xs leading-relaxed text-[#9BA7B5]">
                    {SKILLS.filter((s) => s.group === group)
                      .map((s) => s.name)
                      .join(', ')}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <span className="font-mono text-[11px] text-[#9BA7B5]">
              Selected Projects
            </span>
            <div className="flex flex-col gap-4">
              {PROJECTS.map((proj) => (
                <div key={proj.id} className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-[#F5F7FA]">
                      {proj.title}
                    </span>
                    <span className="font-mono text-[11px] text-[#9BA7B5]">
                      {proj.stack.join(' · ')}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#9BA7B5]">
                    {proj.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-4 border-t border-[#1B2938]">
            <span className="font-mono text-[11px] text-[#9BA7B5]">
              Certifications
            </span>
            {CERTIFICATES.map((cert) => (
              <div
                key={cert.id}
                className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
              >
                <span className="text-[#F5F7FA]">
                  <span className="font-medium">{cert.title}</span> — {cert.issuer}
                </span>
                <span className="font-mono text-[#9BA7B5] tabular-nums">
                  ID: {cert.credentialId}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Drawer>
  );
}
