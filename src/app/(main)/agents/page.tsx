'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Users } from 'lucide-react';
import { useAgents } from '@/hooks/useAgents';
import AgentCard from '@/components/agent/AgentCard';

const SPECS = ['All', 'Residential', 'Commercial', 'Luxury', 'Rental', 'Plots', 'New Projects'];
const CITIES = ['All', 'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan'];

export default function AgentsPage() {
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('All');
  const [spec, setSpec] = useState('All');

  const { agents, loading } = useAgents(search, city === 'All' ? '' : city, spec === 'All' ? '' : spec);

  return (
    <div className="min-h-screen bg-[#0A0F1E] pt-16">
      {/* Hero */}
      <div className="bg-[#0D1320] border-b border-white/5 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-[#C9A84C] text-sm uppercase tracking-widest font-semibold mb-3">Expert Team</p>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
              Find Your Perfect Agent
            </h1>
            <p className="text-gray-400 text-lg mb-8">Connect with Pakistan&apos;s most trusted real estate professionals</p>
          </motion.div>

          {/* Search */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-[#111827] border border-white/5 rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or agency..."
                className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
            </div>
            <select value={city} onChange={e => setCity(e.target.value)}
              className="px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-300 text-sm appearance-none focus:outline-none">
              {CITIES.map(c => <option key={c} value={c}>{c === 'All' ? 'All Cities' : c}</option>)}
            </select>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Spec filter */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {SPECS.map(s => (
            <button key={s} onClick={() => setSpec(s)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${spec === s ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'border border-white/10 text-gray-400 hover:border-[#C9A84C]/40 hover:text-[#C9A84C]'}`}>
              {s}
            </button>
          ))}
        </div>

        {/* Count */}
        <div className="flex items-center gap-2 mb-6">
          <Users className="w-4 h-4 text-[#C9A84C]" />
          <p className="text-gray-400 text-sm"><span className="text-white font-semibold">{agents.length}</span> agents found</p>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-80 rounded-2xl" />)}
          </div>
        ) : agents.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-white font-semibold text-xl mb-2">No agents found</p>
            <p className="text-gray-400">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {agents.map((agent, i) => (
              <motion.div key={agent.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                <AgentCard agent={agent} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
