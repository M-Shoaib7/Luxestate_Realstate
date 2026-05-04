'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Home, Building2, Plus, Clock, Users, UserPlus, Calendar, MessageSquare,
  Mail, FileText, Megaphone, Settings, User, LogOut, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useDashboardAuth } from '@/hooks/useDashboardAuth';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', href: '/dashboard', icon: Home }],
  },
  {
    label: 'Properties',
    items: [
      { label: 'All Properties', href: '/dashboard/properties', icon: Building2 },
      { label: 'Add Property', href: '/dashboard/properties/add', icon: Plus },
      { label: 'Pending Review', href: '/dashboard/properties/pending', icon: Clock },
    ],
  },
  {
    label: 'Agents',
    items: [
      { label: 'All Agents', href: '/dashboard/agents', icon: Users },
      { label: 'Add Agent', href: '/dashboard/agents/add', icon: UserPlus },
    ],
  },
  {
    label: 'Bookings',
    items: [{ label: 'Viewing Requests', href: '/dashboard/bookings', icon: Calendar }],
  },
  {
    label: 'Users',
    items: [
      { label: 'Enquiries', href: '/dashboard/enquiries', icon: MessageSquare },
    ],
  },
  {
    label: 'Content',
    items: [{ label: 'Blog Posts', href: '/dashboard/blog', icon: FileText }],
  },
  {
    label: 'Settings',
    items: [
      { label: 'Site Settings', href: '/dashboard/settings', icon: Settings },
      { label: 'My Profile', href: '/dashboard/profile', icon: User },
    ],
  },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { logout, session } = useDashboardAuth();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={`relative flex flex-col bg-[#0A0F1E] border-r border-white/5 transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'} hidden lg:flex`}>
      {/* Logo */}
      <div className={`p-4 border-b border-white/5 flex items-center ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed && (
          <div>
            <p className="text-white font-bold text-sm" style={{ fontFamily: "'Playfair Display', serif" }}>Lux<span className="text-[#C9A84C]">Estate</span></p>
            <p className="text-gray-500 text-[10px]">Admin Panel</p>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 transition-all">
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 space-y-0.5 px-2">
        {NAV_GROUPS.map(group => (
          <div key={group.label}>
            {!collapsed && (
              <p className="text-gray-600 text-[10px] uppercase tracking-widest font-semibold px-2 py-2 mt-2">{group.label}</p>
            )}
            {group.items.map(item => {
              const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
              return (
                <Link key={item.href} href={item.href}
                  className={`flex items-center gap-3 px-2 py-2 rounded-lg text-sm transition-all relative
                    ${active ? 'bg-blue-500/10 text-blue-400 border-l-2 border-blue-400' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                  title={collapsed ? item.label : undefined}
                >
                  {active && <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-400 rounded-r-full" />}
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User + logout */}
      <div className="p-3 border-t border-white/5">
        {!collapsed ? (
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#C9A84C] to-[#E2C87A] flex items-center justify-center text-[#0A0F1E] text-xs font-bold">A</div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-medium truncate">{session?.name || 'Admin'}</p>
              <p className="text-gray-500 text-[10px] truncate">{session?.email || ''}</p>
            </div>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#C9A84C] to-[#E2C87A] flex items-center justify-center text-[#0A0F1E] text-xs font-bold mb-2 mx-auto">A</div>
        )}
        <button onClick={logout}
          className={`flex items-center gap-2 text-gray-500 hover:text-red-400 hover:bg-red-500/5 transition-all text-xs px-2 py-1.5 rounded-lg w-full ${collapsed ? 'justify-center' : ''}`}>
          <LogOut className="w-3.5 h-3.5" />
          {!collapsed && 'Logout'}
        </button>
      </div>
    </div>
  );
}
