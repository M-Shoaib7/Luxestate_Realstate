'use client';
import { useState, useEffect, useMemo, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, Grid3X3, List, Map as MapIcon, Search, X, ChevronDown, Filter } from 'lucide-react';
import { useProperties, PropertyFilters } from '@/hooks/useProperties';
import PropertyCard from '@/components/property/PropertyCard';
import dynamic from 'next/dynamic';

const MapView = dynamic(() => import('@/components/map/PropertiesMapView'), { ssr: false, loading: () => <div className="h-full bg-[#111827] animate-pulse rounded-2xl" /> });

const PROPERTY_TYPES = ['Apartment', 'House', 'Villa', 'Penthouse', 'Plot', 'Commercial', 'Office', 'Warehouse'];
const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Peshawar', 'Quetta', 'Multan', 'Sialkot', 'Hyderabad'];
const FEATURES = ['Swimming Pool', 'Garden', 'Parking', 'Gym', 'Generator', '24/7 Security', 'CCTV Cameras', 'Solar Panels', 'Elevator', 'Rooftop Terrace'];

const PAGE_SIZE = 12;

function PropertiesPageInner() {
  const searchParams = useSearchParams();
  const [view, setView] = useState<'grid' | 'list' | 'map'>('grid');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState(1);

  // Filter states
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [listingType, setListingType] = useState(searchParams.get('listingType') || 'all');
  const [type, setType] = useState(searchParams.get('type') || 'all');
  const [city, setCity] = useState(searchParams.get('city') || 'all');
  const [minBeds, setMinBeds] = useState(0);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(500000000);
  const [furnishing, setFurnishing] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);

  const filters: PropertyFilters = useMemo(() => ({
    search: search || undefined,
    listingType: listingType !== 'all' ? listingType : undefined,
    type: type !== 'all' ? type : undefined,
    city: city !== 'all' ? city : undefined,
    minBeds: minBeds > 0 ? minBeds : undefined,
    minPrice: minPrice > 0 ? minPrice : undefined,
    maxPrice: maxPrice < 500000000 ? maxPrice : undefined,
    furnishing: furnishing !== 'all' ? furnishing : undefined,
    features: selectedFeatures.length > 0 ? selectedFeatures : undefined,
    status: 'active',
    sortBy,
  }), [search, listingType, type, city, minBeds, minPrice, maxPrice, furnishing, selectedFeatures, sortBy]);

  const { properties, loading } = useProperties(filters);
  const totalPages = Math.ceil(properties.length / PAGE_SIZE);
  const paged = properties.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); }, [filters]);

  const toggleFeature = useCallback((f: string) => {
    setSelectedFeatures(prev => prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]);
  }, []);

  const clearFilters = () => {
    setSearch(''); setListingType('all'); setType('all'); setCity('all');
    setMinBeds(0); setMinPrice(0); setMaxPrice(500000000);
    setFurnishing('all'); setSelectedFeatures([]); setSortBy('newest');
  };

  const activeFilterCount = [
    search, listingType !== 'all', type !== 'all', city !== 'all',
    minBeds > 0, minPrice > 0, maxPrice < 500000000, furnishing !== 'all',
    selectedFeatures.length > 0,
  ].filter(Boolean).length;

  const FilterSidebar = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-2 block">Search</label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Location, title, ID..."
            className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
        </div>
      </div>

      {/* Listing Type */}
      <div>
        <label className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-2 block">Listing Type</label>
        <div className="grid grid-cols-3 gap-1.5">
          {[{ v: 'all', l: 'All' }, { v: 'sale', l: 'For Sale' }, { v: 'rent', l: 'For Rent' }].map(({ v, l }) => (
            <button key={v} onClick={() => setListingType(v)}
              className={`py-2 rounded-lg text-xs font-medium transition-all ${listingType === v ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Property Type */}
      <div>
        <label className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-2 block">Property Type</label>
        <select value={type} onChange={e => setType(e.target.value)}
          className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm appearance-none focus:outline-none focus:border-[#C9A84C]/50">
          <option value="all">All Types</option>
          {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {/* City */}
      <div>
        <label className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-2 block">City</label>
        <select value={city} onChange={e => setCity(e.target.value)}
          className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm appearance-none focus:outline-none focus:border-[#C9A84C]/50">
          <option value="all">All Cities</option>
          {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Bedrooms */}
      <div>
        <label className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-2 block">Min Bedrooms</label>
        <div className="flex gap-1.5">
          {[0, 1, 2, 3, 4, 5].map(n => (
            <button key={n} onClick={() => setMinBeds(n)}
              className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${minBeds === n ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
              {n === 0 ? 'Any' : n === 5 ? '5+' : n}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-3 block">
          Price Range: <span className="text-[#C9A84C]">PKR {(minPrice / 1000000).toFixed(0)}M – {(maxPrice / 1000000).toFixed(0)}M</span>
        </label>
        <input type="range" min={0} max={500000000} step={1000000} value={minPrice} onChange={e => setMinPrice(+e.target.value)} className="w-full mb-2" />
        <input type="range" min={0} max={500000000} step={1000000} value={maxPrice} onChange={e => setMaxPrice(+e.target.value)} className="w-full" />
      </div>

      {/* Furnishing */}
      <div>
        <label className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-2 block">Furnishing</label>
        <select value={furnishing} onChange={e => setFurnishing(e.target.value)}
          className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm appearance-none focus:outline-none focus:border-[#C9A84C]/50">
          <option value="all">Any</option>
          <option value="unfurnished">Unfurnished</option>
          <option value="semi-furnished">Semi-Furnished</option>
          <option value="fully-furnished">Fully Furnished</option>
        </select>
      </div>

      {/* Features */}
      <div>
        <label className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-2 block">Features</label>
        <div className="space-y-1.5">
          {FEATURES.map(f => (
            <label key={f} className="flex items-center gap-2.5 cursor-pointer group">
              <div onClick={() => toggleFeature(f)}
                className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${selectedFeatures.includes(f) ? 'bg-[#C9A84C] border-[#C9A84C]' : 'border-white/20 group-hover:border-[#C9A84C]/50'}`}>
                {selectedFeatures.includes(f) && <svg className="w-2.5 h-2.5 text-[#0A0F1E]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
              </div>
              <span className="text-sm text-gray-400 group-hover:text-gray-200 transition-colors">{f}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-2">
        <button onClick={clearFilters} className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-400 text-sm hover:border-red-500/40 hover:text-red-400 transition-all">
          Reset All
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0A0F1E] pt-16">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 py-8 flex gap-8">

        {/* ── Desktop Sidebar ── */}
        <aside className="hidden lg:block w-72 shrink-0">
          <div className="sticky top-24 bg-[#111827] border border-white/5 rounded-2xl p-5 max-h-[calc(100vh-120px)] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-semibold flex items-center gap-2">
                <Filter className="w-4 h-4 text-[#C9A84C]" /> Filters
                {activeFilterCount > 0 && <span className="bg-[#C9A84C] text-[#0A0F1E] text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">{activeFilterCount}</span>}
              </h2>
            </div>
            <FilterSidebar />
          </div>
        </aside>

        {/* ── Main Content ── */}
        <div className="flex-1 min-w-0">
          {/* Results header */}
          <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
            <div>
              <h1 className="text-white font-semibold text-lg">
                {loading ? 'Loading...' : <><span className="text-[#C9A84C]">{properties.length.toLocaleString()}</span> Properties Found</>}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              {/* Mobile filter toggle */}
              <button onClick={() => setSidebarOpen(true)}
                className="lg:hidden flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-300 text-sm">
                <SlidersHorizontal className="w-4 h-4" />
                Filters {activeFilterCount > 0 && <span className="bg-[#C9A84C] text-[#0A0F1E] text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">{activeFilterCount}</span>}
              </button>

              {/* Sort */}
              <div className="relative">
                <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                  className="pl-3 pr-8 py-2 bg-white/5 border border-white/10 rounded-xl text-gray-300 text-sm appearance-none focus:outline-none">
                  <option value="newest">Newest</option>
                  <option value="price-asc">Price Low–High</option>
                  <option value="price-desc">Price High–Low</option>
                  <option value="popular">Most Popular</option>
                  <option value="area">Largest Area</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none" />
              </div>

              {/* View toggles */}
              <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1 border border-white/10">
                {[{ v: 'grid', Icon: Grid3X3 }, { v: 'list', Icon: List }, { v: 'map', Icon: MapIcon }].map(({ v, Icon }) => (
                  <button key={v} onClick={() => setView(v as typeof view)}
                    className={`p-2 rounded-lg transition-all ${view === v ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'text-gray-400 hover:text-white'}`}>
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Map view */}
          {view === 'map' && (
            <div className="h-150 rounded-2xl overflow-hidden">
              <MapView properties={properties} />
            </div>
          )}

          {/* Grid / List view */}
          {view !== 'map' && (
            <>
              {loading ? (
                <div className={`grid gap-5 ${view === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="skeleton h-80 rounded-2xl" />
                  ))}
                </div>
              ) : paged.length === 0 ? (
                <div className="text-center py-20">
                  <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-600" />
                  </div>
                  <h3 className="text-white font-semibold text-xl mb-2">No properties found</h3>
                  <p className="text-gray-400 mb-6">Try adjusting your filters to see more results</p>
                  <button onClick={clearFilters} className="px-6 py-2.5 rounded-xl bg-[#C9A84C] text-[#0A0F1E] font-semibold text-sm">Clear Filters</button>
                </div>
              ) : (
                <div className={`grid gap-5 ${view === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                  <AnimatePresence>
                    {paged.map(p => (
                      <motion.div key={p.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <PropertyCard property={p} variant={view} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                    className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 text-sm disabled:opacity-30 hover:bg-white/10 transition-all">
                    Prev
                  </button>
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    const p = i + 1;
                    return (
                      <button key={p} onClick={() => setPage(p)}
                        className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${page === p ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10'}`}>
                        {p}
                      </button>
                    );
                  })}
                  <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)}
                    className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 text-sm disabled:opacity-30 hover:bg-white/10 transition-all">
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
            <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="absolute left-0 top-0 bottom-0 w-80 bg-[#111827] border-r border-white/5 overflow-y-auto p-5">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-white font-semibold flex items-center gap-2"><Filter className="w-4 h-4 text-[#C9A84C]" /> Filters</h2>
                <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-lg bg-white/5 text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>
              </div>
              <FilterSidebar />
              <button onClick={() => setSidebarOpen(false)} className="w-full mt-4 py-3 rounded-xl bg-[#C9A84C] text-[#0A0F1E] font-bold text-sm">
                Apply Filters ({properties.length} results)
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0A0F1E]" />}>
      <PropertiesPageInner />
    </Suspense>
  );
}
