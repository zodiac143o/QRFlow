import { Link } from 'react-router-dom';
import { Wrench, Palette, CreditCard, Wand2, MonitorSmartphone, Bell, UserPlus, AlertTriangle, Radar } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { getPlan } from '@/lib/plans';

export function UnderConstructionPage({
  title,
  description,
  icon,
  eta,
}: {
  title: string;
  description: string;
  icon: 'routing' | 'builder' | 'billing' | 'templates';
  eta: string;
}) {
  const { user } = useAuth();
  const icons = {
    routing: <Wand2 size={26} />,
    builder: <Palette size={26} />,
    billing: <CreditCard size={26} />,
    templates: <Wrench size={26} />,
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="glass glass-edge p-8 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/85 bg-white/50 text-accent-500 shadow-card dark:border-white/10 dark:bg-white/10 dark:text-accent-400">
          {icons[icon]}
        </span>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-ink-900 dark:text-white">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500 dark:text-ink-300">{description}</p>
        <span className="badge mt-4 border border-amber-300/60 bg-amber-50/70 text-amber-700 backdrop-blur-md dark:border-amber-500/25 dark:bg-amber-950/50 dark:text-amber-300">
          Under development · target: {eta}
        </span>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/dashboard" className="btn-secondary">Back to dashboard</Link>
          {!user && (
            <Link to="/register" className="btn-primary">Create free account</Link>
          )}
        </div>
      </div>
    </div>
  );
}

export function RoutingPage() {
  return (
    <UnderConstructionPage
      icon="routing"
      title="Smart routing builder"
      description="Route scanners by time of day, weekday, device, language and scan counts — with priority ordering and a preview simulator to test every rule before it goes live."
      eta="Phase 2"
    />
  );
}

export function BuilderPage() {
  return (
    <UnderConstructionPage
      icon="builder"
      title="Mini landing page builder"
      description="Build a mobile-friendly page with your logo, socials, catalogue, WhatsApp button, map link and gallery — all linked from your QR codes."
      eta="Phase 3"
    />
  );
}

export function TemplatesPage() {
  return (
    <UnderConstructionPage
      icon="templates"
      title="QR templates"
      description="Ready-made setups for restaurants, college events, portfolios, retail stores, workshops and small businesses — one click to a fully-configured QR code."
      eta="Phase 3"
    />
  );
}

export function BillingPage() {
  const { profile } = useAuth();
  const plan = getPlan(profile?.plan);
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-2xl font-extrabold text-ink-900 dark:text-white">Billing</h1>
      <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">Your subscription and payment history.</p>

      <div className="card mt-6 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-ink-900 dark:text-white">{plan.name} plan</h2>
            <p className="mt-0.5 text-sm text-ink-500 dark:text-ink-400">
              {plan.priceMonthly === 0 ? 'Free forever' : `₹${plan.priceMonthly}/month`} · {plan.qrLimit} QR codes
            </p>
          </div>
          <Link to="/pricing" className="btn-primary">Change plan</Link>
        </div>
      </div>

      <div className="card mt-5 p-6 text-center">
        <CreditCard size={26} className="mx-auto text-ink-300 dark:text-ink-600" />
        <h3 className="mt-3 font-display font-bold text-ink-900 dark:text-white">Payments coming soon</h3>
        <p className="mx-auto mt-1 max-w-sm text-sm text-ink-500 dark:text-ink-400">
          Card payments via Razorpay (test mode) are being wired up. Until then, plan limits follow the
          Free plan and you can explore everything else.
        </p>
        <span className="badge mt-4 border border-amber-300/60 bg-amber-50/70 text-amber-700 backdrop-blur-md dark:border-amber-500/25 dark:bg-amber-950/50 dark:text-amber-300">
          Requires Razorpay credentials · Phase 3
        </span>
      </div>
    </div>
  );
}

export function AdminPage() {
  return (
    <UnderConstructionPage
      icon="templates"
      title="Admin dashboard"
      description="Abuse reports, moderation queues and platform-wide statistics will live here once operator tooling ships."
      eta="Phase 3"
    />
  );
}

export function ComingSoonChips() {
  const items = [
    { icon: MonitorSmartphone, label: 'Preview simulator' },
    { icon: AlertTriangle, label: 'Health monitor' },
    { icon: Radar, label: 'Flow builder' },
    { icon: Bell, label: 'Emergency redirect' },
    { icon: UserPlus, label: 'Team collaboration' },
  ];
  return (
    <div className="flex flex-wrap gap-2">
      {items.map(({ icon: Icon, label }) => (
        <span key={label} className="badge border border-white/80 bg-white/40 text-ink-500 backdrop-blur-md dark:border-white/10 dark:bg-white/10 dark:text-ink-300">
          <Icon size={12} /> {label} · soon
        </span>
      ))}
    </div>
  );
}
