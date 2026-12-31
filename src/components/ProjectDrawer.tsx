import { CheckCircle2 } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { Drawer } from './Drawer';

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  return (
    <Drawer
      open={Boolean(project)}
      onClose={onClose}
      titleId="project-drawer-title"
      eyebrow={
        project
          ? `Case Study ${project.index} · ${project.discipline} · ${project.year}`
          : undefined
      }
      title={project?.title ?? ''}
      widthClass="max-w-2xl"
    >
      {project && (
        <div className="flex flex-col gap-7 pb-6">
          <div className="rounded-xl overflow-hidden border border-[#1B2938] bg-[#05070B]">
            <img
              src={project.imageUrl}
              alt={project.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full aspect-video object-cover"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-[#1B2938]">
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-xs text-[#00E5FF]">Problem</span>
              <p className="text-sm leading-relaxed text-[#F5F7FA]">
                {project.problem}
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-xs text-[#9B5CFF]">Approach</span>
              <p className="text-sm leading-relaxed text-[#F5F7FA]">
                {project.approach}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <span className="font-mono text-xs text-[#9BA7B5]">
              Execution pipeline
            </span>
            <div className="flex flex-col divide-y divide-[#1B2938] border-t border-b border-[#1B2938]">
              {project.pipelineSteps.map((step) => (
                <div
                  key={step.step}
                  className="py-3.5 grid grid-cols-12 gap-3 items-baseline"
                >
                  <span className="col-span-2 sm:col-span-1 font-mono text-xs text-[#00E5FF] tabular-nums">
                    {step.step}
                  </span>
                  <span className="col-span-10 sm:col-span-3 text-sm font-semibold text-[#F5F7FA]">
                    {step.label}
                  </span>
                  <p className="col-span-12 sm:col-span-8 text-sm leading-relaxed text-[#9BA7B5]">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <span className="font-mono text-xs text-[#9BA7B5]">
              Engineering decisions
            </span>
            <ul className="flex flex-col gap-2.5">
              {project.decisions.map((decision) => (
                <li
                  key={decision}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-[#F5F7FA]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#00E5FF] shrink-0 mt-0.5" />
                  <span>{decision}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 border-t border-[#1B2938] flex flex-wrap items-center justify-between gap-4">
            <span className="font-mono text-xs text-[#9BA7B5]">
              {project.stack.join(' · ')}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="gradient-glow-btn px-5 py-2.5 rounded-[10px] text-sm font-semibold whitespace-nowrap"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
