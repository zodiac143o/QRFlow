import { Link } from 'react-router-dom';
import { Check, Building2, Rocket, Zap, Leaf } from 'lucide-react';
import { Logo } from '@/components/logo';
import { PLANS, type PlanId } from '@/lib/plans';
import { useAuth } from '@/lib/auth';

const PLAN_ICONS: Record<PlanId, typeof Leaf> = {
  free: Leaf,
  starter: Zap,
  pro: Rocket,
  business: Building2,
};

export function PricingPage() {
  const { user, profile } = useAuth();
  const currentPlan = (profile?.plan ?? 'free') as PlanId;

  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="fixed inset-x-0 top-3 z-50 px-4 sm:top-4 sm:px-6">
        <div className="glass glass-edge mx-auto flex max-w-5xl items-center justify-between rounded-full px-4 py-2">
          <Logo />
          <Link to={user ? '/dashboard' : '/login'} className="btn-secondary">
            {user ? 'Open dashboard' : 'Sign in'}
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-14 pt-28 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-4xl font-extrabold text-ink-900 dark:text-white">Plans & pricing</h1>
          <p className="mt-3 text-ink-500 dark:text-ink-400">
            Upgrade or downgrade any time. Your printed QR codes keep working on every plan — we never
            break a code that exists in the real world.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(PLANS) as PlanId[]).map((id) => {
            const plan = PLANS[id];
            const Icon = PLAN_ICONS[id];
            const isCurrent = user && currentPlan === id;
            return (
              <div key={id} className={`card card-hover relative flex h-full flex-col p-6 ${plan.popular ? 'border-accent-400/70 shadow-[0_18px_55px_rgba(115,217,245,0.30)] lg:-translate-y-3' : ''}`}>
                {plan.popular && (
                  <span className="badge absolute -top-3 left-1/2 -translate-x-1/2 border border-white/70 bg-gradient-to-r from-primary-500 to-accent-400 text-ink-950 shadow-cyan-glow">Most popular</span>
                )}
                <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400">
                  <Icon size={18} />
                  <h2 className="font-display font-bold text-ink-900 dark:text-white">{plan.name}</h2>
                </div>
                <p className="mt-3">
                  <span className="font-display text-3xl font-extrabold text-ink-900 dark:text-white">
                    {plan.priceMonthly === 0 ? '₹0' : `₹${plan.priceMonthly}`}
                  </span>
                  <span className="text-sm text-ink-400">/month</span>
                </p>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-ink-600 dark:text-ink-300">
                      <Check size={15} className="mt-0.5 shrink-0 text-accent-500" /> {f}
                    </li>
                  ))}
                </ul>
                {isCurrent ? (
                  <button className="btn-secondary mt-6 w-full" disabled>
                    Current plan
                  </button>
                ) : (
                  <Link to={user ? '/dashboard/billing' : '/register'} className={`mt-6 w-full ${plan.popular ? 'btn-primary' : 'btn-secondary'}`}>
                    {user ? 'Manage in billing' : 'Start now'}
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        <div className="glass glass-edge mx-auto mt-12 max-w-3xl p-6 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
          <h2 className="font-display font-bold text-ink-900 dark:text-white">Our printed-code promise</h2>
          <p className="mt-2">
            If a subscription expires, existing QR codes are never disabled. They continue redirecting to
            their default destination, and on the Free plan QRFlow branding may appear before the redirect.
            You keep full access to edit destinations and export your codes at any time.
          </p>
        </div>
      </main>
    </div>
  );
}
