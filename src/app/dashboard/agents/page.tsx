'use client';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Plus, Search, Trash2, Edit, Star, ChevronDown, UserCheck, Phone, Mail } from 'lucide-react';
import { useAgents } from '@/hooks/useAgents';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

const CITIES = ['all', 'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad'];
const SPECS = ['all', 'Luxury', 'Residential', 'Commercial', 'Rental', 'New Projects', 'Plots'];

export default function DashboardAgentsPage() {
  const { allAgents, deleteAgent, updateAgent } = useAgents();
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [specFilter, setSpecFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let result = [...allAgents];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(a => a.name.toLowerCase().includes(q) || a.agency.toLowerCase().includes(q) || a.city.toLowerCase().includes(q));
    }
    if (cityFilter !== 'all') result = result.filter(a => a.city === cityFilter);
    if (specFilter !== 'all') result = result.filter(a => a.specializations.includes(specFilter));
    switch (sortBy) {
      case 'rating': result.sort((a, b) => b.rating - a.rating); break;
      case 'deals': result.sort((a, b) => b.dealsClosed - a.dealsClosed); break;
      case 'listings': result.sort((a, b) => b.propertiesListed - a.propertiesListed); break;
      default: result.sort((a, b) => new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime());
    }
    return result;
  }, [allAgents, search, cityFilter, specFilter, sortBy]);

  const handleDelete = (id: string) => {
    deleteAgent(id);
    setDeleteConfirm(null);
    toast.success('Agent removed');
  };

  const toggleVerified = (id: string, current: boolean) => {
    updateAgent(id, { isVerified: !current });
    toast.success(!current ? 'Agent verified' : 'Verification removed');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-white font-bold text-lg">All Agents</h2>
          <p className="text-gray-500 text-sm">{allAgents.length} registered agents</p>
        </div>
        <Link href="/dashboard/agents/add"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-lg transition-all">
          <Plus className="w-4 h-4" /> Add New Agent
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-[#111827] border border-white/5 rounded-2xl p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, agency, city..."
            className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
        </div>
        {[
          { val: cityFilter, set: setCityFilter, opts: CITIES.map(c => ({ v: c, l: c === 'all' ? 'All Cities' : c })) },
          { val: specFilter, set: setSpecFilter, opts: SPECS.map(s => ({ v: s, l: s === 'all' ? 'All Specializations' : s })) },
          { val: sortBy, set: setSortBy, opts: [{ v: 'newest', l: 'Newest' }, { v: 'rating', l: 'Top Rated' }, { v: 'deals', l: 'Most Deals' }, { v: 'listings', l: 'Most Listings' }] },
        ].map(({ val, set, opts }, i) => (
          <div key={i} className="relative">
            <select value={val} onChange={e => set(e.target.value)}
              className="pl-3 pr-8 py-2 bg-white/5 border border-white/10 rounded-xl text-gray-300 text-sm appearance-none focus:outline-none">
              {opts.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
          </div>
        ))}
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((agent, i) => (
          <motion.div key={agent.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
            className="bg-[#111827] border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-[#C9A84C]/20 to-[#C9A84C]/5">
                {agent.avatar ? (
                  <Image src={agent.avatar} alt={agent.name} width={56} height={56} className="object-cover w-full h-full" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#C9A84C] text-xl font-bold">{agent.name[0]}</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <p className="text-white font-semibold text-sm truncate">{agent.name}</p>
                  {agent.isVerified && <UserCheck className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />}
                </div>
                <p className="text-gray-500 text-xs truncate">{agent.designation}</p>
                <p className="text-gray-600 text-xs truncate">{agent.agency}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4 text-center">
              <div className="bg-white/5 rounded-lg py-2">
                <p className="text-white font-bold text-sm">{agent.propertiesListed}</p>
                <p className="text-gray-600 text-[10px]">Listed</p>
              </div>
              <div className="bg-white/5 rounded-lg py-2">
                <p className="text-white font-bold text-sm">{agent.dealsClosed}</p>
                <p className="text-gray-600 text-[10px]">Deals</p>
              </div>
              <div className="bg-white/5 rounded-lg py-2">
                <div className="flex items-center justify-center gap-0.5">
                  <Star className="w-3 h-3 text-[#C9A84C] fill-[#C9A84C]" />
                  <p className="text-white font-bold text-sm">{agent.rating}</p>
                </div>
                <p className="text-gray-600 text-[10px]">Rating</p>
              </div>
            </div>

            <div className="space-y-1 mb-4">
              <div className="flex items-center gap-2 text-gray-500 text-xs">
                <Phone className="w-3 h-3" /> {agent.phone}
              </div>
              <div className="flex items-center gap-2 text-gray-500 text-xs">
                <Mail className="w-3 h-3" /> {agent.email}
              </div>
            </div>

            <div className="flex flex-wrap gap-1 mb-4">
              {agent.specializations.map(s => (
                <span key={s} className="px-2 py-0.5 rounded-full bg-[#C9A84C]/10 text-[#C9A84C] text-[10px] border border-[#C9A84C]/20">{s}</span>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-600 text-[10px]">Joined {formatDate(agent.joinedAt)}</span>
              <div className="flex items-center gap-1.5">
                <button onClick={() => toggleVerified(agent.id, agent.isVerified)}
                  className={`p-1.5 rounded-lg text-xs transition-all ${agent.isVerified ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-gray-500 hover:text-blue-400'}`}
                  title={agent.isVerified ? 'Remove verification' : 'Verify agent'}>
                  <UserCheck className="w-3.5 h-3.5" />
                </button>
                <Link href={`/agents/${agent.id}`} target="_blank" className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white transition-all">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                </Link>
                <Link href={`/dashboard/agents/${agent.id}/edit`} className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-[#C9A84C] transition-all">
                  <Edit className="w-3.5 h-3.5" />
                </Link>
                <button onClick={() => setDeleteConfirm(agent.id)} className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-red-400 transition-all">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="bg-[#111827] border border-white/5 rounded-2xl p-12 text-center">
          <p className="text-gray-500">No agents found matching your filters.</p>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDeleteConfirm(null)} />
          <div className="relative bg-[#111827] border border-white/10 rounded-2xl p-6 max-w-sm w-full z-10">
            <h3 className="text-white font-bold text-lg mb-2">Remove Agent?</h3>
            <p className="text-gray-400 text-sm mb-2">{allAgents.find(a => a.id === deleteConfirm)?.name}</p>
            <p className="text-red-400 text-sm mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-400 text-sm hover:bg-white/5 transition-all">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm!)} className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-semibold text-sm hover:bg-red-600 transition-all">Remove</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
