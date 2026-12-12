import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, LifeBuoy, MessageCircle, Mail } from 'lucide-react';
import { Logo } from '@/components/logo';

const HELP_SECTIONS = [
  {
    title: 'Getting started',
    items: [
      {
        q: 'How do I create my first dynamic QR code?',
        a: 'Sign in, open "Create QR" from the sidebar, give it a name and paste your destination URL. Download the QR and print it — the printed pattern never changes, even when you update the destination later.',
      },
      {
        q: 'What is a dynamic QR code?',
        a: 'A dynamic QR code stores a permanent QRFlow link instead of your final URL. When someone scans it, our server checks your rules and redirects them to the right place. You can change the destination whenever you like.',
      },
      {
        q: 'Where do I find the link my QR code points to?',
        a: 'Every code has a permanent link in the format qrflow.app/r/your-code. You can copy it from the QR editor or the "My QR codes" page.',
      },
    ],
  },
  {
    title: 'Managing QR codes',
    items: [
      {
        q: 'How do I change where a QR code points?',
        a: 'Open the code from "My QR codes", edit the Destination URL, and save. All printed copies update instantly — no reprinting needed.',
      },
      {
        q: 'Can I customise how the QR code looks?',
        a: 'Yes. In the editor you can set colours, enable gradients and add your logo. Download the result as PNG, SVG or a print-ready PDF.',
      },
      {
        q: 'What happens when I delete a QR code?',
        a: 'The permanent link stops resolving and scanners see a "QR code not found" page. If the code is already printed, consider pointing it at a "moved" page instead of deleting it.',
      },
    ],
  },
  {
    title: 'Plans and limits',
    items: [
      {
        q: 'What does the Free plan include?',
        a: '3 dynamic QR codes with basic analytics. Existing codes keep working forever — even if you downgrade, printed codes are never disabled.',
      },
      {
        q: 'How do paid plans work?',
        a: 'Starter (₹99/mo), Pro (₹299/mo) and Business (₹799/mo) raise your QR code limit and unlock branding, scheduling and routing features. Visit the Pricing page for the full comparison.',
      },
    ],
  },
  {
    title: 'Privacy and security',
    items: [
      {
        q: 'What data do you collect from scanners?',
        a: 'Only what is needed for aggregate analytics: scan counts, device type and a daily-rotating estimate of unique visitors. We never store IP addresses or precise locations.',
      },
      {
        q: 'Are destination links checked for safety?',
        a: 'Yes. Only http:// and https:// destinations are allowed, and every redirect is validated server-side before a visitor is sent anywhere.',
      },
    ],
  },
];

export function HelpPage() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="min-h-screen">
      <header className="fixed inset-x-0 top-3 z-50 px-4 sm:top-4 sm:px-6">
        <div className="glass glass-edge mx-auto flex max-w-5xl items-center justify-between rounded-full px-4 py-2">
          <Logo />
          <Link to="/dashboard" className="btn-secondary">Open dashboard</Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-14 pt-28 sm:px-6">
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/85 bg-white/50 text-accent-500 shadow-card dark:border-white/10 dark:bg-white/10 dark:text-accent-400">
            <LifeBuoy size={28} />
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-ink-900 dark:text-white">Help centre</h1>
          <p className="mt-3 text-ink-500 dark:text-ink-400">Answers to the questions we hear most often.</p>
        </div>

        <div className="mt-12 space-y-10">
          {HELP_SECTIONS.map((section) => (
            <div key={section.title}>
              <h2 className="font-display text-lg font-bold text-ink-900 dark:text-white">{section.title}</h2>
              <div className="mt-3 space-y-2">
                {section.items.map((item) => {
                  const key = section.title + item.q;
                  const isOpen = open === key;
                  return (
                <div key={key} className="glass glass-edge overflow-hidden">
                      <button
                        onClick={() => setOpen(isOpen ? null : key)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                        aria-expanded={isOpen}
                      >
                        <span className="text-sm font-semibold text-ink-900 dark:text-white">{item.q}</span>
                        <ChevronDown size={17} className={`shrink-0 text-ink-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>
                      {isOpen && <p className="animate-fade-up px-5 pb-5 text-sm leading-relaxed text-ink-600 dark:text-ink-400">{item.a}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="glass glass-edge mt-12 p-6 text-center">
          <h2 className="font-display font-bold text-ink-900 dark:text-white">Still stuck?</h2>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            In-app chat and email support are planned. For now, reach us at:
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-sm">
            <span className="badge border border-white/80 bg-white/50 text-ink-600 dark:border-white/10 dark:bg-white/10 dark:text-ink-300">
              <Mail size={13} /> support@qrflow.app
            </span>
            <span className="badge border border-amber-300/60 bg-amber-50/70 text-amber-700 backdrop-blur-md dark:border-amber-500/25 dark:bg-amber-950/50 dark:text-amber-300">
              <MessageCircle size={13} /> Live chat — coming soon
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
