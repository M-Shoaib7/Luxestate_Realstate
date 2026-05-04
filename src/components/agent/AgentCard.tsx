import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Star, BadgeCheck, MapPin, Phone } from 'lucide-react';
import { Agent } from '@/lib/types';

export default function AgentCard({ agent }: { agent: Agent }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="bg-[#111827] border border-white/5 rounded-2xl p-5 flex flex-col items-center text-center group hover:border-[#C9A84C]/30 transition-all duration-300 hover:shadow-xl hover:shadow-[#C9A84C]/5"
    >
      {/* Avatar */}
      <div className="relative mb-4">
        <div className="w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-[#C9A84C] to-[#E2C87A] flex items-center justify-center">
          {agent.avatar ? (
            <Image src={agent.avatar} alt={agent.name} width={80} height={80} className="object-cover w-full h-full" />
          ) : (
            <span className="text-2xl font-bold text-[#0A0F1E]">{agent.name[0]}</span>
          )}
        </div>
        {agent.isVerified && (
          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-[#111827]">
            <BadgeCheck className="w-3.5 h-3.5 text-white" />
          </div>
        )}
      </div>

      {/* Info */}
      <h3 className="font-semibold text-white text-base mb-0.5">{agent.name}</h3>
      <p className="text-[#C9A84C] text-xs font-medium mb-1">{agent.designation}</p>
      <p className="text-gray-500 text-xs mb-3">{agent.agency}</p>

      {/* Rating */}
      <div className="flex items-center gap-1.5 mb-3">
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map(s => (
            <Star key={s} className={`w-3 h-3 ${s <= Math.round(agent.rating) ? 'text-[#C9A84C] fill-[#C9A84C]' : 'text-gray-600'}`} />
          ))}
        </div>
        <span className="text-gray-400 text-xs">({agent.reviewCount})</span>
      </div>

      {/* Location */}
      <div className="flex items-center gap-1 text-gray-400 text-xs mb-4">
        <MapPin className="w-3 h-3" />
        <span>{agent.city}</span>
      </div>

      {/* Stats */}
      <div className="w-full grid grid-cols-2 gap-2 mb-4">
        <div className="bg-white/5 rounded-lg p-2">
          <p className="text-white font-bold text-base">{agent.propertiesListed}</p>
          <p className="text-gray-500 text-[10px]">Listed</p>
        </div>
        <div className="bg-white/5 rounded-lg p-2">
          <p className="text-white font-bold text-base">{agent.dealsClosed}</p>
          <p className="text-gray-500 text-[10px]">Closed</p>
        </div>
      </div>

      {/* Specializations */}
      <div className="flex flex-wrap justify-center gap-1 mb-4">
        {agent.specializations.slice(0, 3).map(s => (
          <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-[#C9A84C]/10 text-[#C9A84C] border border-[#C9A84C]/20">{s}</span>
        ))}
      </div>

      {/* Actions */}
      <div className="w-full flex gap-2">
        <a href={`tel:${agent.phone}`}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-white/10 text-gray-300 hover:border-[#C9A84C]/40 hover:text-[#C9A84C] transition-colors text-xs font-medium">
          <Phone className="w-3.5 h-3.5" /> Contact
        </a>
        <Link href={`/agents/${agent.id}`}
          className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] text-xs font-bold hover:shadow-lg hover:shadow-[#C9A84C]/20 transition-all text-center">
          View Profile
        </Link>
      </div>
    </motion.div>
  );
}
