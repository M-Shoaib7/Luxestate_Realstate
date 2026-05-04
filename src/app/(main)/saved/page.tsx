'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useSaved } from '@/hooks/useSaved';
import { useProperties } from '@/hooks/useProperties';
import PropertyCard from '@/components/property/PropertyCard';

export default function SavedPage() {
  const { savedIds } = useSaved();
  const { allProperties } = useProperties();
  const savedProperties = allProperties.filter(p => savedIds.includes(p.id));

  return (
    <div className="min-h-screen bg-[#0A0F1E] pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>Saved Properties</h1>
            <p className="text-gray-400 text-sm mt-1">{savedProperties.length} properties saved</p>
          </div>
        </div>

        {savedProperties.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-5">
              <Heart className="w-10 h-10 text-gray-600" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">No Saved Properties</h2>
            <p className="text-gray-400 mb-6">Start saving properties you love by clicking the heart icon</p>
            <Link href="/properties" className="px-6 py-2.5 rounded-xl bg-[#C9A84C] text-[#0A0F1E] font-bold">Browse Properties</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {savedProperties.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                <PropertyCard property={p} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
