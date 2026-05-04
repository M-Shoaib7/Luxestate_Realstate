'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Building2, TrendingUp, Users, Calendar, MessageSquare, Star, Plus, Eye, Edit } from 'lucide-react';
import { useProperties } from '@/hooks/useProperties';
import { useAgents } from '@/hooks/useAgents';
import { useBookings } from '@/hooks/useBookings';
import { formatPrice, formatDate, timeAgo } from '@/lib/utils';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const COLORS = ['#C9A84C', '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B'];

function KPICard({ icon: Icon, label, value, color = '#C9A84C', subtitle }: { icon: React.ElementType; label: string; value: string | number; color?: string; subtitle?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="bg-[#111827] border border-white/5 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
      </div>
      <p className="text-2xl font-bold text-white mb-1">{value}</p>
      <p className="text-gray-400 text-sm">{label}</p>
      {subtitle && <p className="text-gray-600 text-xs mt-0.5">{subtitle}</p>}
    </motion.div>
  );
}

export default function DashboardPage() {
  const { allProperties } = useProperties();
  const { allAgents } = useAgents();
  const { bookings } = useBookings();

  const activeProps = allProperties.filter(p => p.status === 'active');
  const forSale = allProperties.filter(p => p.listingType === 'sale');
  const forRent = allProperties.filter(p => p.listingType === 'rent');
  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const featured = allProperties.filter(p => p.isFeatured);

  // Chart data
  const monthlyListings = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (11 - i));
    return { month: d.toLocaleString('default', { month: 'short' }), listings: Math.floor(Math.random() * 20) + 5 };
  });

  const bookingsChart = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (5 - i));
    return { month: d.toLocaleString('default', { month: 'short' }), bookings: Math.floor(Math.random() * 15) + 3 };
  });

  const typeDistribution = [
    { name: 'Apartment', value: allProperties.filter(p => p.type === 'Apartment').length },
    { name: 'House', value: allProperties.filter(p => p.type === 'House').length },
    { name: 'Villa', value: allProperties.filter(p => p.type === 'Villa').length },
    { name: 'Plot', value: allProperties.filter(p => p.type === 'Plot').length },
    { name: 'Commercial', value: allProperties.filter(p => ['Commercial', 'Office', 'Warehouse'].includes(p.type)).length },
  ];

  const cityData = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad'].map(city => ({
    city,
    count: allProperties.filter(p => p.location.city === city).length,
  })).sort((a, b) => b.count - a.count);

  const recentActivity = allProperties.slice(0, 5).map(p => ({
    type: 'property',
    description: `New property listed: ${p.title.slice(0, 40)}...`,
    time: p.listedAt,
    link: `/dashboard/properties`,
  }));

  const topProperties = [...allProperties].sort((a, b) => b.views - a.views).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <KPICard icon={Building2} label="Total Properties" value={allProperties.length} subtitle={`${activeProps.length} active`} />
        <KPICard icon={TrendingUp} label="For Sale" value={forSale.length} color="#3B82F6" />
        <KPICard icon={Building2} label="For Rent" value={forRent.length} color="#10B981" />
        <KPICard icon={Users} label="Total Agents" value={allAgents.length} color="#8B5CF6" />
        <KPICard icon={Calendar} label="Pending Bookings" value={pendingBookings.length} color="#F59E0B" />
        <KPICard icon={MessageSquare} label="Enquiries" value={Math.floor(Math.random() * 40) + 10} color="#EF4444" subtitle="This month" />
        <KPICard icon={Star} label="Featured" value={featured.length} />
        <KPICard icon={Building2} label="Pending Review" value={allProperties.filter(p => p.status === 'pending').length} color="#6B7280" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Monthly listings */}
        <div className="bg-[#111827] border border-white/5 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4 text-sm">Properties Listed (12 Months)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthlyListings}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: '#6B7280', fontSize: 10 }} />
              <YAxis tick={{ fill: '#6B7280', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0D1320', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="listings" stroke="#C9A84C" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Bookings */}
        <div className="bg-[#111827] border border-white/5 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4 text-sm">Viewing Requests (6 Months)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={bookingsChart}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: '#6B7280', fontSize: 10 }} />
              <YAxis tick={{ fill: '#6B7280', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0D1320', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="bookings" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Type donut */}
        <div className="bg-[#111827] border border-white/5 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4 text-sm">Property Type Distribution</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={typeDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value"
                label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                {typeDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#0D1320', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* City bar */}
        <div className="bg-[#111827] border border-white/5 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4 text-sm">Top Cities by Listings</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={cityData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" tick={{ fill: '#6B7280', fontSize: 10 }} />
              <YAxis type="category" dataKey="city" tick={{ fill: '#6B7280', fontSize: 10 }} width={80} />
              <Tooltip contentStyle={{ background: '#0D1320', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="count" fill="#C9A84C" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Actions + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Quick Actions */}
        <div className="bg-[#111827] border border-white/5 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4 text-sm">Quick Actions</h3>
          <div className="space-y-2">
            {[
              { label: 'Add New Property', href: '/dashboard/properties/add', icon: Plus, color: '#C9A84C' },
              { label: 'Add New Agent', href: '/dashboard/agents/add', icon: Plus, color: '#3B82F6' },
              { label: 'View Pending Bookings', href: '/dashboard/bookings', icon: Calendar, color: '#F59E0B' },
              { label: 'View Enquiries', href: '/dashboard/enquiries', icon: MessageSquare, color: '#10B981' },
            ].map(({ label, href, icon: Icon, color }) => (
              <Link key={href} href={href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/3 hover:bg-white/5 text-gray-300 hover:text-white transition-all text-sm border border-white/5">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${color}15` }}>
                  <Icon className="w-3.5 h-3.5" style={{ color }} />
                </div>
                {label}
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-[#111827] border border-white/5 rounded-2xl p-5">
          <h3 className="text-white font-semibold mb-4 text-sm">Recent Activity</h3>
          <div className="space-y-3">
            {recentActivity.map((act, i) => (
              <div key={i} className="flex items-start gap-3 pb-3 border-b border-white/5 last:border-0 last:pb-0">
                <div className="w-7 h-7 rounded-lg bg-[#C9A84C]/10 flex items-center justify-center shrink-0">
                  <Building2 className="w-3.5 h-3.5 text-[#C9A84C]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-300 text-sm truncate">{act.description}</p>
                  <p className="text-gray-600 text-xs mt-0.5">{formatDate(act.time)}</p>
                </div>
                <Link href={act.link} className="text-blue-400 text-xs hover:underline shrink-0">View</Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Performing Properties */}
      <div className="bg-[#111827] border border-white/5 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <h3 className="text-white font-semibold text-sm">Top Performing Properties</h3>
          <Link href="/dashboard/properties" className="text-[#C9A84C] text-xs hover:underline">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Property</th>
                <th>City</th>
                <th>Type</th>
                <th>Price</th>
                <th>Views</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {topProperties.map(p => (
                <tr key={p.id}>
                  <td>
                    <div>
                      <p className="text-white font-medium text-sm line-clamp-1">{p.title}</p>
                      <p className="text-gray-500 text-xs font-mono">{p.id}</p>
                    </div>
                  </td>
                  <td className="text-gray-400 text-sm">{p.location.city}</td>
                  <td><span className="badge badge-active">{p.type}</span></td>
                  <td className="text-[#C9A84C] font-semibold text-sm">{formatPrice(p.price)}</td>
                  <td className="text-gray-300 text-sm flex items-center gap-1"><Eye className="w-3.5 h-3.5 text-gray-600" />{p.views.toLocaleString()}</td>
                  <td><span className={`badge badge-${p.status}`}>{p.status}</span></td>
                  <td>
                    <div className="flex items-center gap-2">
                      <Link href={`/properties/${p.id}`} target="_blank" className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white transition-all">
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <Link href={`/dashboard/properties/${p.id}/edit`} className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-[#C9A84C] transition-all">
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
