import { Check, Copy, ExternalLink, Send } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import { PROFILE } from '../data/portfolio';
import { Drawer } from './Drawer';

interface ContactDrawerProps {
  open: boolean;
  onClose: () => void;
}

const DRAFT_KEY = 'aam-contact-draft';

interface DraftState {
  name: string;
  email: string;
  topic: string;
  message: string;
}

const EMPTY_DRAFT: DraftState = {
  name: '',
  email: '',
  topic: 'Full-time GenAI role',
  message: '',
};

const TOPICS = [
  'Full-time GenAI role',
  'AI agent collaboration',
  'RAG or prototype build',
  'General question',
];

export function ContactDrawer({ open, onClose }: ContactDrawerProps) {
  const [form, setForm] = useState<DraftState>(EMPTY_DRAFT);
  const [error, setError] = useState<string | null>(null);
  const [sentMailto, setSentMailto] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        setForm({ ...EMPTY_DRAFT, ...JSON.parse(saved) });
      }
    } catch {
      // Ignore invalid stored draft
    }
  }, []);

  const updateField = <K extends keyof DraftState>(key: K, value: DraftState[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    if (error) setError(null);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Please enter your name, email, and a short message.');
      return;
    }
    if (!form.email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    const subject = encodeURIComponent(`[Portfolio] ${form.topic} — ${form.name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\nTopic: ${form.topic}\n\n${form.message.trim()}`
    );
    const mailtoUrl = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    setSentMailto(mailtoUrl);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleReset = () => {
    setForm(EMPTY_DRAFT);
    setSentMailto(null);
    setError(null);
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      titleId="contact-drawer-title"
      eyebrow="Contact"
      title="Start a conversation"
      widthClass="max-w-xl"
    >
      <div className="flex flex-col gap-6 pb-6">
        <div className="bg-[var(--surface)] border border-[var(--rule)] rounded-md p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-[11px] text-[var(--ink-muted)]">
              Direct email
            </span>
            <span className="font-mono text-sm text-[var(--ink)]">
              {PROFILE.email}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="gradient-glow-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-medium whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--ok)]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#00E5FF]" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {sentMailto ? (
          <div className="bg-[var(--surface)] border border-[var(--rule)] rounded-md p-6 flex flex-col gap-4 animate-fade-rise">
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-xs text-[var(--ok)]">
                Draft ready
              </span>
              <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
                Your message is formatted and ready to send.
              </h3>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                Click below to open your email client with everything pre-filled
                to <span className="text-[var(--ink)]">{PROFILE.email}</span>.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={sentMailto}
                className="gradient-glow-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] text-sm font-semibold whitespace-nowrap"
              >
                <ExternalLink className="w-4 h-4 text-[#00E5FF]" />
                <span>Open email client</span>
              </a>
              <button
                type="button"
                onClick={handleReset}
                className="gradient-glow-btn px-4 py-2.5 rounded-[10px] text-sm font-medium whitespace-nowrap"
              >
                Write another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-[var(--ink)]">
                  Your name
                </span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="Riya Sharma"
                  className="px-3.5 py-2.5 rounded-md border border-[var(--rule)] bg-[var(--surface)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:outline-none focus:border-[var(--accent)]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-[var(--ink)]">
                  Email address
                </span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="you@company.com"
                  className="px-3.5 py-2.5 rounded-md border border-[var(--rule)] bg-[var(--surface)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:outline-none focus:border-[var(--accent)]"
                />
              </label>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-[var(--ink)]">
                What are we discussing?
              </span>
              <div className="flex flex-wrap gap-2">
                {TOPICS.map((topic) => {
                  const active = form.topic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => updateField('topic', topic)}
                      className={`gradient-glow-btn px-3 py-1.5 rounded-[10px] text-xs font-medium whitespace-nowrap ${
                        active ? 'gradient-glow-btn-active text-[#00E5FF]' : ''
                      }`}
                    >
                      {topic}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[var(--ink)]">
                Message
              </span>
              <textarea
                rows={5}
                value={form.message}
                onChange={(e) => updateField('message', e.target.value)}
                placeholder="Share a quick note about the role, project, or problem you're working on."
                className="px-3.5 py-2.5 rounded-md border border-[var(--rule)] bg-[var(--surface)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:outline-none focus:border-[var(--accent)] resize-y"
              />
            </label>

            {error && (
              <p role="alert" className="text-xs font-medium text-[var(--accent)]">
                {error}
              </p>
            )}

            <div className="pt-2 flex items-center justify-between gap-4">
              <span className="text-xs text-[var(--ink-muted)]">
                Draft saves automatically in your browser.
              </span>
              <button
                type="submit"
                className="gradient-glow-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] text-sm font-semibold whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5 text-[#00E5FF]" />
                <span>Prepare email</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </Drawer>
  );
}
