'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AdminRoute } from '@/lib/AdminRoute';
import { useAdminAuth } from '@/lib/adminAuthContext';
import { useState } from 'react';
import { SocietyLogo } from '@/components/PublicForm';
import { LayoutDashboard, Droplet, HeartPulse, History, CalendarDays, BookOpen, HandHeart, Users, Settings, ShieldCheck, Menu, X, LogOut, type LucideIcon } from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  overview: LayoutDashboard, donors: Droplet, requests: HeartPulse, history: History,
  events: CalendarDays, stories: BookOpen, volunteers: HandHeart, team: Users,
  accounts: ShieldCheck, settings: Settings,
};

const sections = [
  {
    title: 'Dashboard',
    items: [
      { href: '/admin/overview', label: 'Overview' },
    ],
  },
  {
    title: 'Core Management',
    items: [
      { href: '/admin/donors', label: 'Donors' },
      { href: '/admin/requests', label: 'Blood Requests' },
      { href: '/admin/history', label: 'Donation History' },
      { href: '/admin/events', label: 'Events' },
      { href: '/admin/stories', label: 'Stories' },
    ],
  },
  {
    title: 'Community',
    items: [
      { href: '/admin/volunteers', label: 'Volunteers' },
      { href: '/admin/team', label: 'Team Management' },
    ],
  },
  {
    title: 'System',
    items: [
      { href: '/admin/accounts', label: 'Portal Access' },
      { href: '/admin/settings', label: 'Settings' },
    ],
  },
];



export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { admin, logout } = useAdminAuth();
  const navSections = sections.map(section => ({
    ...section,
    items: section.items.filter(({ href }) =>
      admin?.owner || href === '/admin/settings' ||
      (href !== '/admin/accounts' && admin?.permissions.includes(href.split('/')[2])))
  })).filter(section => section.items.length);
  const navItems = navSections.flatMap(section => section.items);
  const allowed = navItems.some(item => item.href === pathname);

  const [open, setOpen] = useState(false);
  const navigation = (
    <nav aria-label="Portal sections" className="space-y-5">
      {navSections.map(section => (
        <div key={section.title}>
          <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-stone-500">{section.title}</p>
          {section.items.map(({ href, label }) => {
            const Icon = icons[href.split('/')[2]];
            return <Link key={href} href={href} onClick={() => setOpen(false)}
              aria-current={pathname === href ? 'page' : undefined}
              className="flex items-center gap-3 px-3 min-h-11 rounded-xl text-sm font-medium text-stone-700 hover:bg-stone-50 aria-[current=page]:bg-rose-50 aria-[current=page]:text-primary aria-[current=page]:font-bold">
              <Icon size={18} strokeWidth={1.8} />{label}
            </Link>;
          })}
        </div>
      ))}
    </nav>
  );

  return (
    <AdminRoute>
      <div className="min-h-dvh bg-[#faf8f7] text-[#211e27]">
        <header className="sticky top-0 z-40 bg-white border-b">
          <div className="flex h-17 items-center justify-between gap-3 px-3 sm:px-6">
            <div className="flex items-center gap-4">
              <SocietyLogo />
              <span className="hidden sm:block border-l pl-4 text-sm font-semibold text-stone-500">Staff portal</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <span className="hidden sm:inline text-sm font-semibold truncate max-w-48">{admin?.username}</span>
              <button onClick={logout} className="flex min-h-11 items-center gap-2 px-3 text-sm font-semibold rounded-full text-primary hover:bg-rose-50">
                <LogOut size={17} />Logout
              </button>
              <button className="lg:hidden size-11 grid place-items-center rounded-full bg-stone-100" aria-label="Portal menu"
                aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
            </div>
          </div>
          {open && <div className="absolute inset-x-0 top-full bg-white border-t p-5 max-h-[calc(100dvh-4.25rem)] overflow-y-auto shadow-xl lg:hidden">
            <p className="text-sm mb-4 px-3 break-all">Signed in as {admin?.username}</p>
            {navigation}
          </div>}
        </header>
        <div className="flex">
          <aside className="hidden lg:block sticky top-17 h-[calc(100dvh-4.25rem)] w-60 shrink-0 overflow-y-auto border-r bg-white px-4 py-6">
            {navigation}
          </aside>
          <main className="portal mx-auto w-full max-w-[1500px] min-w-0 px-4 py-6 sm:px-7 lg:py-9">
              {allowed ? children : (
                <div className="rounded-xl bg-white p-6">
                  <h1 className="text-xl font-bold">Your portal</h1>
                  {pathname !== '/admin' && <p>You don’t have access to this section.</p>}
                  {navItems.length === 1 && <p>No management access assigned. Contact your administrator.</p>}
                  <Link className="text-red-700 underline" href={navItems[0].href}>Open {navItems[0].label}</Link>
                </div>
              )}
          </main>
        </div>
      </div>
    </AdminRoute>
  );
}
