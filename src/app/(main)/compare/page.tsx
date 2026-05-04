'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { X, GitCompare, Plus, Check } from 'lucide-react';
import { useCompare } from '@/hooks/useCompare';
import { useProperties } from '@/hooks/useProperties';
import { formatPrice } from '@/lib/utils';

export default function ComparePage() {
  const { compareIds, remove, clear } = useCompare();
  const { allProperties } = useProperties();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const compared = compareIds.map(id => allProperties.find(p => p.id === id)).filter(Boolean) as typeof allProperties;

  const ROWS = [
    { label: 'Price', key: (p: typeof allProperties[0]) => formatPrice(p.price) },
    { label: 'Price/sqft', key: (p: typeof allProperties[0]) => p.pricePerSqft ? formatPrice(p.pricePerSqft) : '—' },
    { label: 'Type', key: (p: typeof allProperties[0]) => p.type },
    { label: 'Listing', key: (p: typeof allProperties[0]) => p.listingType.toUpperCase() },
    { label: 'Bedrooms', key: (p: typeof allProperties[0]) => p.bedrooms || '—' },
    { label: 'Bathrooms', key: (p: typeof allProperties[0]) => p.bathrooms || '—' },
    { label: 'Area (sqft)', key: (p: typeof allProperties[0]) => p.area.sqft.toLocaleString() },
    { label: 'Parking', key: (p: typeof allProperties[0]) => p.parking || '—' },
    { label: 'Year Built', key: (p: typeof allProperties[0]) => p.yearBuilt || '—' },
    { label: 'Furnishing', key: (p: typeof allProperties[0]) => p.furnishing.replace('-', ' ') },
    { label: 'City', key: (p: typeof allProperties[0]) => p.location.city },
    { label: 'Area', key: (p: typeof allProperties[0]) => p.location.area },
  ];

  const filteredSearch = allProperties.filter(p =>
    !compareIds.includes(p.id) &&
    (p.title.toLowerCase().includes(searchTerm.toLowerCase()) || p.id.toLowerCase().includes(searchTerm.toLowerCase()))
  ).slice(0, 5);

  if (compared.length === 0) {
    return (
      <div className="min-h-screen bg-[#0A0F1E] pt-16 flex items-center justify-center">
        <div className="text-center px-4">
          <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-5">
            <GitCompare className="w-10 h-10 text-gray-600" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">No Properties to Compare</h1>
          <p className="text-gray-400 mb-6">Add properties from the listings to compare them side by side</p>
          <Link href="/properties" className="px-6 py-2.5 rounded-xl bg-[#C9A84C] text-[#0A0F1E] font-bold">Browse Properties</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0F1E] pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>Compare Properties</h1>
            <p className="text-gray-400 text-sm mt-1">Side-by-side comparison of {compared.length} properties</p>
          </div>
          <button onClick={clear} className="px-4 py-2 rounded-xl border border-red-500/30 text-red-400 text-sm hover:bg-red-500/10 transition-all">
            Clear All
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            {/* Property header row */}
            <thead>
              <tr>
                <th className="text-left text-gray-500 text-xs uppercase tracking-wider py-3 pr-6 w-32">Property</th>
                {compared.map(p => (
                  <th key={p.id} className="pb-4 px-3">
                    <div className="bg-[#111827] border border-white/5 rounded-2xl overflow-hidden">
                      <div className="relative h-40">
                        <Image src={p.images[0]} alt={p.title} fill className="object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                        <button onClick={() => remove(p.id)} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-red-500 transition-all">
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <p className="absolute bottom-2 left-3 text-white font-bold text-sm">{formatPrice(p.price)}</p>
                      </div>
                      <div className="p-3">
                        <p className="text-white font-semibold text-sm line-clamp-2 mb-1">{p.title}</p>
                        <p className="text-gray-500 text-xs">{p.location.area}, {p.location.city}</p>
                        <div className="flex gap-2 mt-3">
                          <Link href={`/properties/${p.id}`} className="flex-1 py-1.5 rounded-lg bg-[#C9A84C] text-[#0A0F1E] text-xs font-bold text-center hover:bg-[#E2C87A] transition-all">View</Link>
                        </div>
                      </div>
                    </div>
                  </th>
                ))}
                {compared.length < 3 && (
                  <th className="pb-4 px-3">
                    <div className="relative">
                      <button onClick={() => setSearchOpen(!searchOpen)}
                        className="w-full h-40 rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center text-gray-600 hover:border-[#C9A84C]/40 hover:text-[#C9A84C] transition-all">
                        <Plus className="w-8 h-8 mb-2" />
                        <span className="text-sm">Add Property</span>
                      </button>
                      {searchOpen && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-[#111827] border border-white/10 rounded-2xl p-3 z-10 shadow-2xl">
                          <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Search property..."
                            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none mb-2" />
                          <div className="space-y-1 max-h-48 overflow-y-auto">
                            {filteredSearch.map(p => (
                              <button key={p.id} onClick={() => { require('@/hooks/useCompare').useCompare().toggle(p.id); setSearchOpen(false); setSearchTerm(''); }}
                                className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/5 text-gray-300 text-sm">
                                <p className="font-medium line-clamp-1">{p.title}</p>
                                <p className="text-xs text-gray-500">{formatPrice(p.price)} · {p.location.city}</p>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </th>
                )}
              </tr>
            </thead>

            {/* Comparison rows */}
            <tbody className="divide-y divide-white/5">
              {ROWS.map(({ label, key }) => (
                <tr key={label} className="hover:bg-white/2 transition-colors">
                  <td className="py-3 pr-6 text-gray-500 text-xs uppercase tracking-wider font-semibold">{label}</td>
                  {compared.map(p => (
                    <td key={p.id} className="py-3 px-3 text-center text-white text-sm font-medium capitalize">
                      {String(key(p))}
                    </td>
                  ))}
                  {compared.length < 3 && <td />}
                </tr>
              ))}
              {/* Features row */}
              <tr>
                <td className="py-4 pr-6 text-gray-500 text-xs uppercase tracking-wider font-semibold align-top">Features</td>
                {compared.map(p => {
                  const allFeatures = ['Swimming Pool', 'Gym', 'Generator Backup', 'Solar Panels', 'Elevator', '24/7 Security', 'Garden'];
                  return (
                    <td key={p.id} className="py-4 px-3">
                      <div className="space-y-1.5">
                        {allFeatures.map(f => (
                          <div key={f} className="flex items-center gap-2 text-xs">
                            {p.features.includes(f)
                              ? <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                              : <X className="w-3.5 h-3.5 text-red-500/50 flex-shrink-0" />}
                            <span className={p.features.includes(f) ? 'text-gray-300' : 'text-gray-600'}>{f}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
