import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  QrCode as QrIcon,
  LayoutDashboard,
  PlusCircle,
  BarChart3,
  Settings,
  CreditCard,
  HelpCircle,
  LogOut,
  Moon,
  Sun,
  Menu,
  X,
  Wand2,
  Palette,
  ChevronLeft,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useTheme } from '@/lib/theme';
import { FullPageLoader } from '@/components/ui';
import { BrandMark } from '@/components/logo';
import { getPlan } from '@/lib/plans';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/qr/new', label: 'Create QR', icon: PlusCircle, end: true },
  { to: '/dashboard/codes', label: 'My QR codes', icon: QrIcon },
  { to: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/dashboard/routing', label: 'Smart routing', icon: Wand2, soon: true },
  { to: '/dashboard/builder', label: 'Page builder', icon: Palette, soon: true },
];

const FOOTER_NAV = [
  { to: '/dashboard/templates', label: 'Templates', icon: Sparkles },
  { to: '/pricing', label: 'Plans & pricing', icon: CreditCard },
  { to: '/dashboard/billing', label: 'Billing', icon: CreditCard },
  { to: '/dashboard/settings', label: 'Account settings', icon: Settings },
  { to: '/help', label: 'Help centre', icon: HelpCircle },
];

export function DashboardLayout() {
  const { session, loading, signOut, profile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  if (loading) return <FullPageLoader />;
  if (!session) return <Navigate to="/login" replace />;

  const plan = getPlan(profile?.plan);

  const navItem = (to: string, label: string, Icon: typeof QrIcon, opts?: { end?: boolean; soon?: boolean }) => (
    <NavLink
      key={to}
      to={to}
      end={opts?.end}
      onClick={() => setMobileOpen(false)}
      className={({ isActive }) =>
        `group relative flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all duration-300 ${
          isActive && !opts?.soon
            ? 'bg-white/70 text-ink-900 shadow-card dark:bg-white/10 dark:text-white'
            : 'text-ink-500 hover:bg-white/45 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-white/10 dark:hover:text-white'
        } ${opts?.soon ? 'opacity-60' : ''}`
      }
      title={collapsed ? label : undefined}
    >
      {({ isActive }) => (
        <>
          {/* soft cyan active indicator */}
          {isActive && !opts?.soon && (
            <span className="absolute left-1 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-accent-400 shadow-cyan-glow" />
          )}
          <Icon size={18} className="shrink-0" strokeWidth={1.8} />
          {!collapsed && <span className="flex-1">{label}</span>}
          {!collapsed && opts?.soon && <span className="badge bg-white/60 text-ink-400 dark:bg-white/10 dark:text-ink-400">Soon</span>}
        </>
      )}
    </NavLink>
  );

  const sidebar = (
    <div className={`flex h-full flex-col ${collapsed ? 'w-[76px]' : 'w-64'} transition-[width] duration-300`}>
      <div className="flex items-center justify-between px-3 py-5">
        <NavLink to="/" className="flex items-center gap-2.5 overflow-hidden">
          <BrandMark size={36} />
          {!collapsed && <span className="font-brand text-base font-bold tracking-[0.2em] chrome-text">QRFLOW</span>}
        </NavLink>
        <button className="btn-ghost hidden p-1.5 lg:inline-flex" onClick={() => setCollapsed((c) => !c)} aria-label="Toggle sidebar">
          <ChevronLeft size={16} className={`transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
        </button>
        <button className="btn-ghost p-1.5 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Dashboard">
        {NAV.map(({ to, label, icon, end, soon }) => navItem(to, label, icon, { end, soon }))}
        {!collapsed && <p className="px-3 pb-1 pt-5 text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400">Manage</p>}
        {collapsed && <div className="mx-3 my-2 border-t border-white/60 dark:border-white/10" />}
        {FOOTER_NAV.map(({ to, label, icon }) => navItem(to, label, icon))}
      </nav>

      {!collapsed && (
        <div className="glass-soft mx-3 mb-3 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-400">Current plan</p>
          <p className="mt-1 text-sm font-bold text-ink-900 dark:text-white">{plan.name}</p>
          {/* metallic progress indicator */}
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/60 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary-400 to-accent-400 shadow-cyan-glow transition-all duration-500"
              style={{ width: `${Math.min(100, 30)}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-ink-500 dark:text-ink-300">{plan.qrLimit} dynamic QR codes</p>
        </div>
      )}

      <div className="border-t border-white/60 px-3 py-3 dark:border-white/10">
        <div className={`flex items-center gap-2 ${collapsed ? 'flex-col' : ''}`}>
          <button onClick={toggleTheme} className="btn-ghost p-2" aria-label="Toggle dark mode">
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button onClick={() => void signOut()} className="btn-ghost p-2" aria-label="Sign out" title="Sign out">
            <LogOut size={17} />
          </button>
          {!collapsed && (
            <div className="min-w-0 flex-1 truncate text-sm font-medium text-ink-700 dark:text-ink-200">
              {profile?.full_name || profile?.email || 'Account'}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Desktop floating glass sidebar */}
      <aside
        className={`fixed inset-y-3 left-3 z-30 hidden rounded-[26px] glass glass-edge lg:block ${collapsed ? 'w-[76px]' : 'w-64'} transition-[width] duration-300`}
      >
        {sidebar}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink-900/30 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="glass glass-edge absolute inset-y-3 left-3 w-64">{sidebar}</aside>
        </div>
      )}

      <div className={`transition-[padding] duration-300 ${collapsed ? 'lg:pl-[92px]' : 'lg:pl-[280px]'}`}>
        {/* Mobile glass top bar */}
        <header className="sticky top-3 z-20 mx-3 flex items-center gap-3 rounded-2xl glass glass-edge px-3 py-2 lg:hidden">
          <button className="btn-ghost p-2" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <NavLink to="/dashboard" className="flex items-center gap-2">
            <BrandMark size={30} />
            <span className="font-brand text-sm font-bold tracking-[0.2em] chrome-text">QRFLOW</span>
          </NavLink>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
