'use client';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Bell, Search, ExternalLink } from 'lucide-react';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard Overview',
  '/dashboard/properties': 'All Properties',
  '/dashboard/properties/add': 'Add New Property',
  '/dashboard/properties/pending': 'Pending Review',
  '/dashboard/agents': 'All Agents',
  '/dashboard/agents/add': 'Add New Agent',
  '/dashboard/bookings': 'Viewing Requests',
  '/dashboard/enquiries': 'Enquiries',
  '/dashboard/blog': 'Blog Posts',
  '/dashboard/settings': 'Site Settings',
  '/dashboard/profile': 'My Profile',
};

function getTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (/\/dashboard\/properties\/[^/]+\/edit/.test(pathname)) return 'Edit Property';
  if (/\/dashboard\/agents\/[^/]+\/edit/.test(pathname)) return 'Edit Agent';
  if (/\/dashboard\/properties\/[^/]+/.test(pathname)) return 'Property Details';
  return 'Dashboard';
}

export default function DashboardTopBar() {
  const pathname = usePathname();
  const title = getTitle(pathname);

  return (
    <div className="h-14 bg-[#0A0F1E] border-b border-white/5 flex items-center justify-between px-6 shrink-0">
      <div>
        <h1 className="text-white font-semibold text-sm">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" />
          <input placeholder="Quick search..." className="pl-9 pr-4 py-1.5 bg-white/5 border border-white/10 rounded-lg text-gray-300 text-xs w-48 focus:outline-none focus:border-[#C9A84C]/50 placeholder-gray-600" />
        </div>
        <button className="relative p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all">
          <Bell className="w-4 h-4" />
          <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-[#C9A84C] rounded-full" />
        </button>
        <Link href="/" target="_blank" className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all" title="View Site">
          <ExternalLink className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
