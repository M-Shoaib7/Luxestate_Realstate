'use client';
import { useState, use } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { BadgeCheck, Star, MapPin, Phone, MessageCircle, Mail, Building2, HandshakeIcon, Clock, Award } from 'lucide-react';
import { useAgents } from '@/hooks/useAgents';
import { useProperties } from '@/hooks/useProperties';
import PropertyCard from '@/components/property/PropertyCard';
import { formatDate } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';
import Link from 'next/link';

const COLORS = ['#C9A84C', '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444'];

interface PageProps { params: Promise<{ id: string }> }

export default function AgentProfilePage({ params }: PageProps) {
  const { id } = use(params);
  const { getById } = useAgents();
  const { properties } = useProperties({ agentId: id, status: 'active' });
  const agent = getById(id);
  const [activeTab, setActiveTab] = useState('about');
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' });

  if (!agent) return (
    <div className="min-h-screen bg-[#0A0F1E] flex items-center justify-center pt-16">
      <div className="text-center">
        <h1 className="text-2xl text-white font-bold mb-2">Agent Not Found</h1>
        <Link href="/agents" className="px-6 py-2.5 rounded-xl bg-[#C9A84C] text-[#0A0F1E] font-bold">Browse Agents</Link>
      </div>
    </div>
  );

  const monthlyDeals = Array.from({ length: 6 }, (_, i) => ({
    month: ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'][i],
    deals: Math.floor(Math.random() * 8) + 2,
  }));

  const typeDistribution = ['Residential', 'Commercial', 'Luxury'].map((name, i) => ({
    name, value: Math.floor(Math.random() * 40) + 20,
  }));

  const reviews = [
    { reviewer: 'Ahmed K.', date: '2024-03-10', propertyType: 'Villa', rating: 5, text: `Working with ${agent.name.split(' ')[0]} was an absolute pleasure. Professional, knowledgeable, and always available.` },
    { reviewer: 'Sara J.', date: '2024-02-22', propertyType: 'Apartment', rating: 5, text: 'Found our dream apartment within 2 weeks. Very honest and transparent throughout the process.' },
    { reviewer: 'Bilal M.', date: '2024-01-15', propertyType: 'Commercial', rating: 4, text: 'Excellent knowledge of the market. Helped us negotiate a great price for our office space.' },
  ];

  return (
    <div className="min-h-screen bg-[#0A0F1E] pt-16">
      {/* Profile Header */}
      <div className="bg-[#0D1320] border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="w-28 h-28 rounded-2xl overflow-hidden bg-linear-to-br from-[#C9A84C] to-[#E2C87A] flex items-center justify-center">
                {agent.avatar ? (
                  <Image src={agent.avatar} alt={agent.name} width={112} height={112} className="object-cover w-full h-full" />
                ) : (
                  <span className="text-4xl font-bold text-[#0A0F1E]">{agent.name[0]}</span>
                )}
              </div>
              {agent.isVerified && (
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center border-4 border-[#0D1320]">
                  <BadgeCheck className="w-4 h-4 text-white" />
                </div>
              )}
            </div>

            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
                <h1 className="text-2xl sm:text-3xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>{agent.name}</h1>
                {agent.isVerified && <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">Verified Agent</span>}
              </div>
              <p className="text-[#C9A84C] font-medium mb-1">{agent.designation}</p>
              <p className="text-gray-400 text-sm mb-3">{agent.agency}</p>
              <div className="flex items-center justify-center sm:justify-start gap-1 mb-4">
                {[1,2,3,4,5].map(s => <Star key={s} className={`w-4 h-4 ${s <= Math.round(agent.rating) ? 'text-[#C9A84C] fill-[#C9A84C]' : 'text-gray-600'}`} />)}
                <span className="text-gray-400 text-sm ml-2">{agent.rating} ({agent.reviewCount} reviews)</span>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap justify-center sm:justify-start gap-6 text-center">
                {[
                  { icon: Building2, value: agent.propertiesListed, label: 'Listed' },
                  { icon: HandshakeIcon, value: agent.dealsClosed, label: 'Closed' },
                  { icon: Clock, value: `${agent.yearsActive}y`, label: 'Experience' },
                ].map(({ icon: Icon, value, label }) => (
                  <div key={label} className="flex flex-col items-center">
                    <p className="text-white font-bold text-xl">{value}</p>
                    <p className="text-gray-400 text-xs">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Contact */}
            <div className="flex flex-col gap-2">
              <a href={`tel:${agent.phone}`} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 text-sm hover:border-[#C9A84C]/40 hover:text-[#C9A84C] transition-all">
                <Phone className="w-4 h-4" /> {agent.phone}
              </a>
              <a href={`https://wa.me/${agent.whatsapp.replace(/[^0-9]/g,'')}`} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600/10 border border-emerald-600/20 text-emerald-400 text-sm hover:bg-emerald-600 hover:text-white transition-all">
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
              <a href={`mailto:${agent.email}`}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600/10 border border-blue-600/20 text-blue-400 text-sm hover:bg-blue-600 hover:text-white transition-all">
                <Mail className="w-4 h-4" /> Email
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {/* Tabs */}
        <div className="flex gap-1 mb-8 border-b border-white/5 overflow-x-auto">
          {['about', 'listings', 'reviews', 'stats'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-3 text-sm font-medium capitalize whitespace-nowrap transition-all border-b-2 ${activeTab === tab ? 'border-[#C9A84C] text-[#C9A84C]' : 'border-transparent text-gray-400 hover:text-white'}`}>
              {tab === 'listings' ? `Listings (${properties.length})` : tab === 'reviews' ? `Reviews (${agent.reviewCount})` : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === 'about' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <h3 className="text-white font-semibold text-lg mb-3">About</h3>
              <p className="text-gray-300 text-sm leading-relaxed mb-6">{agent.bio}</p>

              <h4 className="text-[#C9A84C] text-sm uppercase tracking-wider font-semibold mb-3">Specializations</h4>
              <div className="flex flex-wrap gap-2 mb-5">
                {agent.specializations.map(s => (
                  <span key={s} className="px-3 py-1 rounded-full bg-[#C9A84C]/10 border border-[#C9A84C]/20 text-[#C9A84C] text-xs">{s}</span>
                ))}
              </div>

              <h4 className="text-[#C9A84C] text-sm uppercase tracking-wider font-semibold mb-3">Languages</h4>
              <div className="flex flex-wrap gap-2 mb-5">
                {agent.languages.map(l => <span key={l} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300 text-xs">{l}</span>)}
              </div>

              <h4 className="text-[#C9A84C] text-sm uppercase tracking-wider font-semibold mb-3">Areas Covered</h4>
              <div className="flex flex-wrap gap-2">
                {agent.areas.map(a => <span key={a} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 text-gray-400 text-xs"><MapPin className="w-2.5 h-2.5" />{a}</span>)}
              </div>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-3">Certifications</h4>
              <div className="space-y-2 mb-6">
                {agent.certifications.map(c => (
                  <div key={c} className="flex items-center gap-2 text-sm text-gray-300">
                    <Award className="w-4 h-4 text-[#C9A84C] shrink-0" /> {c}
                  </div>
                ))}
              </div>

              {/* Contact form */}
              <h4 className="text-white font-semibold mb-3">Send Enquiry</h4>
              <div className="space-y-2.5">
                <input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Your Name"
                  className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                <input value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} placeholder="Phone Number"
                  className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                <textarea value={form.message} onChange={e => setForm(f => ({...f, message: e.target.value}))} placeholder="How can I help you?" rows={3}
                  className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50 resize-none" />
                <button onClick={() => { toast.success('Enquiry sent!'); setForm({ name: '', phone: '', email: '', message: '' }); }}
                  className="w-full py-2.5 rounded-xl bg-linear-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm">
                  Send Enquiry
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'listings' && (
          properties.length === 0 ? (
            <p className="text-center text-gray-500 py-12">No active listings.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {properties.map(p => <PropertyCard key={p.id} property={p} />)}
            </div>
          )
        )}

        {activeTab === 'reviews' && (
          <div className="space-y-4">
            <div className="flex items-center gap-6 mb-6">
              <div className="text-center">
                <p className="text-5xl font-bold text-white">{agent.rating}</p>
                <div className="flex justify-center gap-1 my-1">
                  {[1,2,3,4,5].map(s => <Star key={s} className="w-4 h-4 text-[#C9A84C] fill-[#C9A84C]" />)}
                </div>
                <p className="text-gray-400 text-xs">{agent.reviewCount} reviews</p>
              </div>
              <div className="flex-1 space-y-1">
                {[5,4,3,2,1].map(s => (
                  <div key={s} className="flex items-center gap-2 text-xs">
                    <span className="text-gray-500 w-2">{s}</span>
                    <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-[#C9A84C] rounded-full" style={{ width: `${s === 5 ? 70 : s === 4 ? 20 : 5 + s}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {reviews.map((r, i) => (
              <div key={i} className="bg-[#111827] border border-white/5 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-white font-semibold">{r.reviewer}</p>
                    <p className="text-gray-500 text-xs">{r.propertyType} · {formatDate(r.date)}</p>
                  </div>
                  <div className="flex gap-0.5">{[1,2,3,4,5].map(s => <Star key={s} className={`w-3.5 h-3.5 ${s <= r.rating ? 'text-[#C9A84C] fill-[#C9A84C]' : 'text-gray-600'}`} />)}</div>
                </div>
                <p className="text-gray-300 text-sm">{r.text}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <h3 className="text-white font-semibold mb-4">Monthly Deals Closed</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={monthlyDeals}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" tick={{ fill: '#6B7280', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#6B7280', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10 }} />
                  <Bar dataKey="deals" fill="#C9A84C" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4">Property Type Distribution</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={typeDistribution} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                    {typeDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
