import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Wand2,
  BarChart3,
  Palette,
  CalendarClock,
  ShieldCheck,
  Check,
  ChevronDown,
  ArrowRight,
  Sun,
  Moon,
  Play,
  Menu,
  X,
  Twitter,
  Linkedin,
  Github,
  Mail,
  QrCode as QrIcon,
  Route,
  Activity,
  LayoutTemplate,
} from 'lucide-react';
import { Logo } from '@/components/logo';
import { CrystalQrSculpture } from '@/components/qr-sculpture';
import { useTheme } from '@/lib/theme';
import { useAuth } from '@/lib/auth';
import { PLANS } from '@/lib/plans';
import { QrPreview } from '@/components/qr-preview';
import { qrUrl } from '@/lib/types';

const FEATURES = [
  {
    icon: QrIcon,
    title: 'Dynamic QR codes',
    text: 'Print once, redirect forever. Change the destination any time without reprinting a single poster.',
  },
  {
    icon: Wand2,
    title: 'Smart routing',
    text: 'Send weekday scanners to your menu and Friday scanners to happy hour. Rules, not reprints.',
  },
  {
    icon: BarChart3,
    title: 'Privacy-friendly analytics',
    text: 'Scans, devices, peak hours and trends — with no personal data collected, ever.',
  },
  {
    icon: Palette,
    title: 'Brandable design',
    text: 'Custom colours, gradients and your logo baked into the code. Download as PNG, SVG or PDF.',
  },
  {
    icon: CalendarClock,
    title: 'QR scheduling',
    text: 'Plan campaigns ahead. Your code switches destinations automatically at the right moment.',
  },
  {
    icon: ShieldCheck,
    title: 'Never break a print',
    text: 'Subscriptions can change, but your printed codes keep working. That is a QRFlow promise.',
  },
];

const STATS = [
  { icon: QrIcon, title: 'Dynamic QR Codes', text: 'Permanent printed patterns with destinations you can change instantly.' },
  { icon: Route, title: 'Smart Routing', text: 'Time, day, device and language rules that decide where each scan lands.' },
  { icon: Activity, title: 'Real-Time Analytics', text: 'Live scan trends, devices and peak hours — with zero personal data.' },
  { icon: LayoutTemplate, title: 'Custom Landing Pages', text: 'A mobile page with your catalogue, contacts and map — no website needed.' },
];

const USE_CASES = [
  { title: 'Restaurants & cafés', text: 'Menus that switch to breakfast, lunch and dinner service automatically.' },
  { title: 'Colleges & events', text: 'One code on campus posters that routes to registration, schedules or results.' },
  { title: 'Freelancers & portfolios', text: 'A code on your business card that always shows your latest work.' },
  { title: 'Retail stores', text: 'Point shoppers to catalogues, offers or WhatsApp support by time and device.' },
  { title: 'Small businesses', text: 'A mini landing page with your catalogue, contacts and map — no website needed.' },
  { title: 'Workshops', text: 'Share material during the session and feedback forms after it ends.' },
];

const FAQS = [
  {
    q: 'How can one QR code point to different places?',
    a: 'Your QR code never stores the destination directly. It stores a permanent QRFlow link, and our server decides where each scan goes based on your rules — time, day, device, and more. Change the rules, and every printed code updates instantly.',
  },
  {
    q: 'What happens if I stop paying?',
    a: 'Your QR codes keep working. On the Free plan they simply redirect to their default destination, and QRFlow branding appears. We never break codes that are already printed in the real world.',
  },
  {
    q: 'Is any personal data collected from scanners?',
    a: 'No. We record scan counts, device type and a daily-rotating estimate of unique visitors. We never store IP addresses, user agents or precise locations.',
  },
  {
    q: 'Can I use my own branding?',
    a: 'Yes. Custom colours, gradients and your logo are available on paid plans, with downloads as PNG, SVG and print-ready PDF.',
  },
];

function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return { ref, inView };
}

function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`${inView ? 'animate-fade-up' : 'opacity-0'} ${className}`} style={delay ? { animationDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}

export function LandingPage() {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [mobileNav, setMobileNav] = useState(false);
  const { scrollY } = useScroll();
  const sculptureY = useTransform(scrollY, [0, 600], [0, 70]);

  const dashboardHref = user ? '/dashboard' : '/register';

  const navLinks: [string, string][] = [
    ['Features', '#features'],
    ['Use cases', '#use-cases'],
    ['Pricing', '#pricing'],
    ['FAQ', '#faq'],
  ];

  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Floating glass navigation */}
      <header className="fixed inset-x-0 top-3 z-50 px-4 sm:top-4 sm:px-6">
        <nav className="glass glass-edge mx-auto flex max-w-5xl items-center justify-between rounded-full py-2 pl-4 pr-2" aria-label="Main">
          <Logo />
          <div className="hidden items-center gap-6 md:flex">
            {navLinks.map(([label, href]) => (
              <a key={href} href={href} className="text-sm font-medium text-ink-600 transition-colors duration-200 hover:text-ink-900 dark:text-ink-300 dark:hover:text-white">
                {label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={toggleTheme} className="btn-ghost p-2" aria-label="Toggle dark mode">
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            {user ? (
              <Link to="/dashboard" className="btn-primary">
                Open dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-ghost hidden sm:inline-flex">Sign in</Link>
                <Link to="/register" className="btn-primary">
                  Get Started <ArrowRight size={15} />
                </Link>
              </>
            )}
            <button className="btn-ghost p-2 md:hidden" onClick={() => setMobileNav((o) => !o)} aria-label="Toggle menu" aria-expanded={mobileNav}>
              {mobileNav ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </nav>
        {mobileNav && (
          <div className="glass glass-edge mx-auto mt-2 max-w-5xl rounded-3xl p-3 md:hidden">
            {navLinks.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMobileNav(false)} className="block rounded-xl px-4 py-2.5 text-sm font-medium text-ink-700 hover:bg-white/50 dark:text-ink-200 dark:hover:bg-white/10">
                {label}
              </a>
            ))}
            <Link to={user ? '/dashboard' : '/register'} className="btn-primary mt-2 w-full">
              {user ? 'Open dashboard' : 'Get started free'}
            </Link>
          </div>
        )}
      </header>

      {/* ============ HERO ============ */}
      <section className="px-4 pt-28 sm:px-6 sm:pt-32">
        <div className="glass glass-edge sheen-sweep mx-auto max-w-6xl rounded-[28px] p-7 sm:p-10 lg:p-14">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            {/* Left — copy */}
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/50 px-3 py-1.5 text-xs font-semibold text-ink-700 dark:border-white/10 dark:bg-white/10 dark:text-ink-200">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-400 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-400" />
                </span>
                Smart routing · Live in seconds
              </span>

              <h1 className="mt-5 font-brand text-6xl font-black tracking-[0.08em] chrome-text sm:text-7xl lg:text-[5.5rem]">
                QRFLOW
              </h1>
              <p className="mt-3 font-display text-2xl font-bold text-ink-900 dark:text-white sm:text-3xl">
                One Scan. Endless Possibilities.
              </p>
              <p className="mt-4 max-w-md leading-relaxed text-ink-500 dark:text-ink-300">
                QRFlow makes your printed QR codes intelligent. Point one poster at your menu on
                weekdays, your happy hour on Fridays, and your booking page on weekends — without
                ever reprinting.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to={dashboardHref} className="btn-primary px-6 py-3 text-base">
                  Create Free QR <ArrowRight size={17} />
                </Link>
                <a href="#demo" className="btn-secondary px-6 py-3 text-base">
                  <Play size={16} /> Try Live Demo
                </a>
              </div>
              <p className="mt-4 text-sm text-ink-400 dark:text-ink-400">
                Free plan includes 3 dynamic QR codes. No credit card required.
              </p>
            </div>

            {/* Right — crystal QR sculpture */}
            <motion.div style={{ y: sculptureY }} id="demo" className="animate-fade-up [animation-delay:150ms]">
              <CrystalQrSculpture />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============ FEATURE STATISTICS PANEL ============ */}
      <section className="px-4 pt-6 sm:px-6">
        <Reveal>
          <div className="glass glass-edge mx-auto grid max-w-6xl grid-cols-1 divide-y divide-white/60 rounded-[26px] dark:divide-white/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {STATS.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className={`p-6 lg:p-7 ${i < 2 ? 'sm:border-b sm:border-white/60 sm:dark:border-white/10 lg:border-b-0 lg:dark:border-0' : ''}`}>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/80 bg-white/40 text-primary-600 shadow-card dark:border-white/10 dark:bg-white/10 dark:text-accent-400">
                  <Icon size={19} />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-ink-900 dark:text-white">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-500 dark:text-ink-300">{text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ============ INTERACTIVE SMART ROUTING DEMO ============ */}
      <section className="px-4 pt-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <RoutingDemo />
          </Reveal>
        </div>
      </section>

      {/* ============ BENTO FEATURE GRID ============ */}
      <section id="features" className="px-4 pt-24 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Features"
            title="Everything a printed code could never do"
            subtitle="QRFlow turns static print into live, measurable, programmable connections."
          />
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            <BentoCard className="lg:col-span-2" visual={<RoutingVisual />} title="Smart routing" text="Transparent branching pathways send every scan down the right route — by time, weekday, device and language." icon={<Wand2 size={18} />} />
            <BentoCard visual={<BarsVisual />} title="Real-time analytics" text="Floating crystalline charts of scans, devices and peak hours. No personal data, ever." icon={<BarChart3 size={18} />} />
            <BentoCard visual={<CustomiseVisual />} title="QR customisation" text="Metallic codes with your colours, gradients and logo. Export as PNG, SVG or print-ready PDF." icon={<Palette size={18} />} />
            <BentoCard visual={<ClockVisual />} title="QR scheduling" text="A transparent clock switches your destination the moment a campaign begins." icon={<CalendarClock size={18} />} delay={60} />
            <BentoCard className="lg:col-span-2" visual={<WindowsVisual />} title="Landing page builder" text="Layered glass windows stack into a mobile page with your catalogue, contacts and map." icon={<LayoutTemplate size={18} />} delay={120} />
            <BentoCard visual={<ShieldVisual />} title="QR health monitor" text="A glass shield with a living cyan pulse — watching every destination, around the clock." icon={<ShieldCheck size={18} />} delay={180} />
          </div>
        </div>
      </section>

      {/* ============ USE CASES ============ */}
      <section id="use-cases" className="px-4 pt-24 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Use cases"
            title="Built for real businesses"
            subtitle="From café counters to campus notice boards — one code, many moments."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {USE_CASES.map(({ title, text }, i) => (
              <Reveal key={title} delay={i * 60}>
                <div className="glass glass-edge card-hover h-full p-6">
                  <h3 className="font-display font-bold text-ink-900 dark:text-white">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-500 dark:text-ink-300">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ PRICING ============ */}
      <section id="pricing" className="px-4 pt-24 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            eyebrow="Pricing"
            title="Plans that grow with you"
            subtitle="Start free. Upgrade when your prints need superpowers."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {Object.values(PLANS).map((plan, i) => (
              <Reveal key={plan.id} delay={i * 70} className="h-full">
                <div
                  className={`glass glass-edge card-hover relative flex h-full flex-col p-6 ${
                    plan.popular
                      ? 'border-accent-400/70 shadow-[0_18px_55px_rgba(115,217,245,0.30)] lg:-translate-y-3'
                      : ''
                  }`}
                >
                  {plan.popular && (
                    <span className="badge absolute -top-3 left-1/2 -translate-x-1/2 border border-white/70 bg-gradient-to-r from-primary-500 to-accent-400 text-ink-950 shadow-cyan-glow">
                      Most popular
                    </span>
                  )}
                  <h3 className="font-display font-bold text-ink-900 dark:text-white">{plan.name}</h3>
                  <p className="mt-2">
                    <span className="font-display text-3xl font-extrabold text-ink-900 dark:text-white">
                      {plan.priceMonthly === 0 ? '₹0' : `₹${plan.priceMonthly}`}
                    </span>
                    <span className="text-sm text-ink-400">/month</span>
                  </p>
                  <ul className="mt-5 flex-1 space-y-2.5">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-ink-600 dark:text-ink-200">
                        <Check size={15} className="mt-0.5 shrink-0 text-accent-500" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Link to={dashboardHref} className={`mt-6 w-full ${plan.popular ? 'btn-primary' : 'btn-secondary'}`}>
                    {plan.priceMonthly === 0 ? 'Start free' : 'Choose plan'}
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section id="faq" className="px-4 pt-24 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Questions, answered" subtitle="" />
          <div className="mt-10 space-y-3">
            {FAQS.map((faq, i) => (
              <Reveal key={faq.q} delay={i * 50}>
                <div className="glass glass-edge overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    aria-expanded={openFaq === i}
                  >
                    <span className="font-display font-semibold text-ink-900 dark:text-white">{faq.q}</span>
                    <ChevronDown size={18} className={`shrink-0 text-ink-400 transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === i && <p className="animate-fade-up px-5 pb-5 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{faq.a}</p>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FINAL CTA ============ */}
      <section className="px-4 pt-24 sm:px-6">
        <Reveal>
          <div className="glass glass-edge sheen-sweep relative mx-auto max-w-6xl overflow-hidden rounded-[28px] px-6 py-14 text-center sm:px-12">
            <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent-400/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-primary-500/20 blur-3xl" />
            <div className="relative mx-auto w-fit">
              <h2 className="font-display text-3xl font-extrabold text-ink-900 dark:text-white sm:text-4xl">
                Print once. Update forever.
              </h2>
            </div>
            <p className="relative mx-auto mt-3 max-w-xl text-ink-500 dark:text-ink-300">
              Create your first dynamic QR code in under a minute and see where one scan can take your business.
            </p>
            <Link to={dashboardHref} className="btn-primary relative mt-8 px-7 py-3 text-base">
              Create Free QR <ArrowRight size={17} />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="px-4 pt-20 pb-10 sm:px-6">
        <Reveal>
          <div className="glass glass-edge relative mx-auto max-w-6xl overflow-hidden rounded-[28px] p-8 sm:p-10">
            {/* decorative crystal ring */}
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 animate-float-slow rounded-full border-[10px] border-white/60 shadow-glass sm:h-80 sm:w-80 dark:border-white/10" />
            <div className="pointer-events-none absolute -right-8 -top-12 h-48 w-48 animate-float rounded-full border-[6px] border-accent-300/40 sm:h-60 sm:w-60" />

            <div className="relative grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_auto]">
              <div>
                <Logo size="lg" />
                <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-500 dark:text-ink-300">
                  One Scan. Endless Possibilities. Intelligent dynamic QR codes for businesses,
                  creators and event organisers.
                </p>
                <a href="mailto:hello@qrflow.app" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-ink-600 transition-colors hover:text-ink-900 dark:text-ink-300 dark:hover:text-white">
                  <Mail size={15} /> hello@qrflow.app
                </a>
                <div className="mt-4 flex items-center gap-2">
                  {[Twitter, Linkedin, Github].map((Icon, i) => (
                    <span key={i} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/80 bg-white/40 text-ink-500 transition-all duration-300 hover:-translate-y-0.5 hover:text-accent-500 dark:border-white/10 dark:bg-white/10 dark:text-ink-300">
                      <Icon size={16} />
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink-400">Product</h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {[['Features', '#features'], ['Pricing', '#pricing'], ['Use cases', '#use-cases'], ['FAQ', '#faq']].map(([label, href]) => (
                    <li key={href}><a href={href} className="text-ink-600 transition-colors hover:text-ink-900 dark:text-ink-300 dark:hover:text-white">{label}</a></li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-ink-400">Company</h3>
                <ul className="mt-3 space-y-2 text-sm">
                  <li><Link to="/help" className="text-ink-600 transition-colors hover:text-ink-900 dark:text-ink-300 dark:hover:text-white">Help centre</Link></li>
                  <li><Link to="/login" className="text-ink-600 transition-colors hover:text-ink-900 dark:text-ink-300 dark:hover:text-white">Sign in</Link></li>
                  <li><Link to="/register" className="text-ink-600 transition-colors hover:text-ink-900 dark:text-ink-300 dark:hover:text-white">Create account</Link></li>
                </ul>
              </div>

              <div className="flex flex-col items-start lg:items-end">
                <div className="glass-soft rounded-2xl bg-white/70 p-3 dark:bg-white/90">
                  <QrPreview value={qrUrl('homefoot')} size={96} />
                </div>
                <p className="mt-2 text-xs text-ink-400">Scan to try QRFlow</p>
              </div>
            </div>

            <div className="relative mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/60 pt-6 text-sm text-ink-400 sm:flex-row dark:border-white/10">
              <p>© {new Date().getFullYear()} QRFlow. All rights reserved.</p>
              <div className="flex gap-5">
                <a href="#faq" className="transition-colors hover:text-ink-700 dark:hover:text-ink-200">Privacy</a>
                <a href="#faq" className="transition-colors hover:text-ink-700 dark:hover:text-ink-200">Terms</a>
              </div>
            </div>
          </div>
        </Reveal>
      </footer>
    </div>
  );
}

/* ---------- Sub-sections ---------- */

function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <Reveal>
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-accent-600 dark:text-accent-400">{eyebrow}</span>
        <h2 className="mt-2 font-display text-3xl font-extrabold text-ink-900 dark:text-white">{title}</h2>
        {subtitle && <p className="mt-3 text-ink-500 dark:text-ink-300">{subtitle}</p>}
      </div>
    </Reveal>
  );
}

function BentoCard({
  visual,
  title,
  text,
  icon,
  className = '',
  delay,
}: {
  visual: React.ReactNode;
  title: string;
  text: string;
  icon: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <Reveal delay={delay} className={`h-full ${className}`}>
      <div className="glass glass-edge card-hover group flex h-full flex-col overflow-hidden">
        <div className="relative min-h-[180px] flex-1 overflow-hidden">{visual}</div>
        <div className="relative p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/80 bg-white/50 text-primary-600 dark:border-white/10 dark:bg-white/10 dark:text-accent-400">
              {icon}
            </span>
            <h3 className="font-display font-bold text-ink-900 dark:text-white">{title}</h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-ink-500 dark:text-ink-300">{text}</p>
        </div>
      </div>
    </Reveal>
  );
}

const ROUTE_SCENARIOS = [
  { id: 'weekday', label: 'Mon–Thu, 9–18', destination: 'https://cafe.example.com/menu', note: 'Regular menu' },
  { id: 'friday', label: 'Fri after 18', destination: 'https://cafe.example.com/happy-hour', note: 'Happy hour deals' },
  { id: 'weekend', label: 'Sat–Sun', destination: 'https://cafe.example.com/brunch', note: 'Weekend brunch' },
  { id: 'fallback', label: 'Anything else', destination: 'https://cafe.example.com', note: 'Default destination' },
];

function RoutingDemo() {
  const [selected, setSelected] = useState('weekday');
  const match = ROUTE_SCENARIOS.find((s) => s.id === selected)!;

  return (
    <div className="glass glass-edge overflow-hidden">
      <div className="grid lg:grid-cols-[1.1fr_1fr]">
        <div className="border-b border-white/60 p-7 dark:border-white/10 lg:border-b-0 lg:border-r">
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-accent-600 dark:text-accent-400">Interactive</span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-ink-900 dark:text-white">See smart routing decide</h2>
          <p className="mt-2 text-sm text-ink-500 dark:text-ink-300">
            Pick a moment. Watch the routing engine send the same printed code somewhere completely different.
          </p>
          <div className="mt-6 space-y-2">
            {ROUTE_SCENARIOS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelected(s.id)}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-all duration-200 ${
                  selected === s.id
                    ? 'border-accent-400/80 bg-white/60 text-ink-900 shadow-cyan-glow dark:bg-white/10 dark:text-white'
                    : 'border-white/70 bg-white/30 text-ink-600 hover:bg-white/50 dark:border-white/10 dark:bg-white/5 dark:text-ink-300 dark:hover:bg-white/10'
                }`}
                aria-pressed={selected === s.id}
              >
                <span className="font-semibold">{s.label}</span>
                <span className="text-xs opacity-70">{s.note}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col justify-center bg-white/25 p-7 dark:bg-white/5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Scan resolved</p>
          <div key={selected} className="mt-3 animate-fade-up">
            <p className="font-mono text-xs text-ink-500 dark:text-ink-300">rule matched →</p>
            <p className="mt-1 break-all rounded-xl border border-accent-400/40 bg-white/50 px-4 py-3 font-mono text-sm font-semibold text-ink-800 shadow-cyan-glow dark:bg-white/10 dark:text-accent-300">
              {match.destination}
            </p>
          </div>
          <p className="mt-4 text-xs text-ink-400 dark:text-ink-400">
            A visitor scanned just now. Priority rules were checked top to bottom; the first match won.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Bento visuals (pure CSS/SVG, consistent materials) ---------- */

const VIS_SILVER = ['url(#vs-silver)', 'url(#vs-cyan)'];

function VisualDefs() {
  return (
    <defs>
      <linearGradient id="vs-silver" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F8FCFF" />
        <stop offset="0.45" stopColor="#C5D3E2" />
        <stop offset="0.62" stopColor="#8CA3B8" />
        <stop offset="1" stopColor="#E2EBF4" />
      </linearGradient>
      <linearGradient id="vs-cyan" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#A9EAFB" />
        <stop offset="1" stopColor="#73D9F5" />
      </linearGradient>
      <linearGradient id="vs-glass" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="rgba(255,255,255,0.9)" />
        <stop offset="1" stopColor="rgba(220,238,255,0.35)" />
      </linearGradient>
    </defs>
  );
}

function RoutingVisual() {
  return (
    <svg viewBox="0 0 400 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <VisualDefs />
      {/* glass pathways */}
      <path d="M20 90 H140" stroke="url(#vs-silver)" strokeWidth="14" strokeLinecap="round" opacity="0.85" />
      <path d="M140 90 C 190 90, 200 40, 260 40 H 370" stroke="url(#vs-cyan)" strokeWidth="8" strokeLinecap="round" fill="none" opacity="0.9" />
      <path d="M140 90 C 190 90, 200 90, 260 90 H 370" stroke="url(#vs-silver)" strokeWidth="8" strokeLinecap="round" fill="none" opacity="0.7" />
      <path d="M140 90 C 190 90, 200 140, 260 140 H 340" stroke="url(#vs-silver)" strokeWidth="8" strokeLinecap="round" fill="none" opacity="0.5" />
      {/* travelling cyan light */}
      <path d="M140 90 C 190 90, 200 40, 260 40 H 370" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" fill="none" strokeDasharray="16 110" className="animate-flow" />
      {/* nodes */}
      <circle cx="20" cy="90" r="12" fill="url(#vs-silver)" />
      <circle cx="140" cy="90" r="16" fill="url(#vs-glass)" stroke="white" strokeWidth="2" />
      <circle cx="260" cy="40" r="11" fill="url(#vs-cyan)" />
      <circle cx="260" cy="90" r="11" fill="url(#vs-silver)" opacity="0.9" />
      <circle cx="260" cy="140" r="11" fill="url(#vs-silver)" opacity="0.6" />
    </svg>
  );
}

function BarsVisual() {
  const bars = [58, 84, 44, 96, 66, 78];
  return (
    <div className="flex h-full items-end justify-center gap-4 px-10 pb-10 pt-8">
      {bars.map((h, i) => (
        <div key={i} className="relative w-9" style={{ height: '100%' }}>
          <div
            className="absolute bottom-0 w-full animate-float rounded-xl border border-white/85"
            style={{
              height: `${h}%`,
              animationDelay: `${i * 0.5}s`,
              background: i === 3
                ? 'linear-gradient(180deg, rgba(169,234,251,0.95), rgba(115,217,245,0.55))'
                : 'linear-gradient(180deg, rgba(255,255,255,0.95), rgba(197,211,226,0.45))',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 8px 22px rgba(102,153,204,0.25), inset 0 1px 2px rgba(255,255,255,0.95)',
            }}
          />
        </div>
      ))}
    </div>
  );
}

function CustomiseVisual() {
  return (
    <div className="relative flex h-full items-center justify-center py-8">
      <div className="grid grid-cols-5 gap-1 rounded-2xl border border-white/85 bg-white/40 p-3 shadow-glass" style={{ backdropFilter: 'blur(10px)' }}>
        {Array.from({ length: 25 }).map((_, i) => (
          <span
            key={i}
            className="h-4 w-4 rounded-[4px]"
            style={{
              background: [2, 7, 11, 13, 17, 21].includes(i)
                ? 'linear-gradient(135deg, #A9EAFB, #73D9F5)'
                : 'linear-gradient(135deg, #F8FCFF, #C5D3E2 55%, #8CA3B8)',
              opacity: i % 4 === 0 ? 0.55 : 1,
            }}
          />
        ))}
      </div>
      {/* colour controls */}
      {['#73D9F5', '#829BFF', '#A5D8F5'].map((c, i) => (
        <div
          key={c}
          className="absolute h-9 w-9 animate-float rounded-full border-2 border-white/90 shadow-cyan-glow"
          style={{ background: c, left: `${14 + i * 8}%`, top: `${18 + i * 22}%`, animationDelay: `${i * 0.8}s` }}
        />
      ))}
    </div>
  );
}

function ClockVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <div
        className="relative h-36 w-36 animate-float-slow rounded-full border border-white/90"
        style={{
          background: 'radial-gradient(circle at 32% 26%, rgba(255,255,255,0.95), rgba(220,238,255,0.35) 55%, rgba(165,216,245,0.25))',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 14px 36px rgba(102,153,204,0.3), inset 0 2px 4px rgba(255,255,255,0.95), inset 0 -4px 10px rgba(115,217,245,0.25)',
        }}
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className="absolute left-1/2 top-1/2 h-[42px] w-[2px] origin-top rounded bg-silver-400/70"
            style={{ transform: `rotate(${i * 30}deg) translateY(-18px)`, transformOrigin: '50% 0' }}
          />
        ))}
        <span className="absolute left-1/2 top-1/2 h-11 w-[3px] -translate-x-1/2 origin-bottom rounded-full bg-gradient-to-t from-accent-400 to-white" style={{ transform: 'translate(-50%,-100%) rotate(50deg)', transformOrigin: 'bottom' }} />
        <span className="absolute left-1/2 top-1/2 h-14 w-[3px] -translate-x-1/2 origin-bottom rounded-full bg-gradient-to-t from-silver-500 to-white" style={{ transform: 'translate(-50%,-100%) rotate(-70deg)', transformOrigin: 'bottom' }} />
        <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-400 shadow-cyan-glow" />
      </div>
    </div>
  );
}

function WindowsVisual() {
  return (
    <div className="relative h-full min-h-[190px]">
      {[
        { l: '8%', t: '26%', w: '58%', delay: '0s', o: 1 },
        { l: '22%', t: '44%', w: '58%', delay: '1.2s', o: 0.75 },
        { l: '36%', t: '62%', w: '52%', delay: '2.4s', o: 0.5 },
      ].map((win, i) => (
        <div
          key={i}
          className="absolute animate-float rounded-2xl border border-white/85 p-2.5 shadow-glass"
          style={{
            left: win.l, top: win.t, width: win.w, animationDelay: win.delay, opacity: win.o,
            background: 'linear-gradient(180deg, rgba(255,255,255,0.92), rgba(220,238,255,0.5))',
            backdropFilter: 'blur(10px)',
          }}
        >
          <div className="flex gap-1">
            {[0, 1, 2].map((d) => <span key={d} className="h-1.5 w-1.5 rounded-full bg-silver-400/80" />)}
          </div>
          <div className="mt-2 space-y-1.5">
            <div className="h-2 w-3/4 rounded-full bg-gradient-to-r from-accent-300/90 to-primary-300/70" />
            <div className="h-2 w-1/2 rounded-full bg-silver-300/80" />
            <div className="h-2 w-2/3 rounded-full bg-silver-200/70" />
          </div>
        </div>
      ))}
      <span className="sparkle animate-twinkle" style={{ right: '10%', top: '18%', animationDelay: '0.8s' }} />
    </div>
  );
}

function ShieldVisual() {
  return (
    <div className="relative flex h-full items-center justify-center">
      <svg viewBox="0 0 200 200" className="h-40 w-40 animate-float-slow">
        <VisualDefs />
        <defs>
          <linearGradient id="shield-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(255,255,255,0.95)" />
            <stop offset="0.6" stopColor="rgba(220,238,255,0.55)" />
            <stop offset="1" stopColor="rgba(165,216,245,0.35)" />
          </linearGradient>
        </defs>
        <path
          d="M100 22 L162 46 V 104 C 162 142, 134 166, 100 178 C 66 166, 38 142, 38 104 V 46 Z"
          fill="url(#shield-grad)"
          stroke="rgba(255,255,255,0.95)"
          strokeWidth="2.5"
          style={{ filter: 'drop-shadow(0 10px 24px rgba(102,153,204,0.35))' }}
        />
        {/* cyan pulse */}
        <path
          d="M100 22 L162 46 V 104 C 162 142, 134 166, 100 178 C 66 166, 38 142, 38 104 V 46 Z"
          fill="none"
          stroke="#73D9F5"
          strokeWidth="3"
          className="animate-pulse-soft"
        />
        <path d="M74 100 L94 120 L130 78" fill="none" stroke="url(#vs-cyan)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 2px 6px rgba(115,217,245,0.6))' }} />
      </svg>
      <span className="sparkle animate-twinkle" style={{ right: '18%', top: '16%', animationDelay: '1.4s' }} />
    </div>
  );
}

/* keep VIS_SILVER referenced for potential icon tinting reuse */
export const __visualTokens = VIS_SILVER;
