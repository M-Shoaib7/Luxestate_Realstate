'use client';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Plus, Search, Filter, Trash2, Edit, Eye, ChevronDown, Star } from 'lucide-react';
import { useProperties } from '@/hooks/useProperties';
import { formatPrice, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

const PAGE_SIZE = 15;

export default function DashboardPropertiesPage() {
  const { allProperties, deleteProperty, updateProperty } = useProperties();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [listingFilter, setListingFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let result = [...allProperties];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(p => p.title.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.location.city.toLowerCase().includes(q));
    }
    if (statusFilter !== 'all') result = result.filter(p => p.status === statusFilter);
    if (typeFilter !== 'all') result = result.filter(p => p.type === typeFilter);
    if (listingFilter !== 'all') result = result.filter(p => p.listingType === listingFilter);
    switch (sortBy) {
      case 'oldest': result.sort((a, b) => new Date(a.listedAt).getTime() - new Date(b.listedAt).getTime()); break;
      case 'price-desc': result.sort((a, b) => b.price - a.price); break;
      case 'price-asc': result.sort((a, b) => a.price - b.price); break;
      case 'views': result.sort((a, b) => b.views - a.views); break;
      default: result.sort((a, b) => new Date(b.listedAt).getTime() - new Date(a.listedAt).getTime());
    }
    return result;
  }, [allProperties, search, statusFilter, typeFilter, listingFilter, sortBy]);

  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  const toggleSelect = (id: string) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const toggleAll = () => setSelected(selected.length === paged.length ? [] : paged.map(p => p.id));

  const handleDelete = (id: string) => {
    deleteProperty(id);
    setDeleteConfirm(null);
    toast.success('Property deleted');
  };

  const handleBulkDelete = () => {
    selected.forEach(id => deleteProperty(id));
    setSelected([]);
    toast.success(`${selected.length} properties deleted`);
  };

  const toggleFeatured = (id: string, current: boolean) => {
    updateProperty(id, { isFeatured: !current });
    toast.success(!current ? 'Marked as featured' : 'Removed from featured');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-white font-bold text-lg">All Properties</h2>
          <p className="text-gray-500 text-sm">{allProperties.length} total listings</p>
        </div>
        <Link href="/dashboard/properties/add"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-lg transition-all">
          <Plus className="w-4 h-4" /> Add New Property
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-[#111827] border border-white/5 rounded-2xl p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search title, ID, city..."
            className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
        </div>
        {[
          { val: statusFilter, set: setStatusFilter, opts: [{ v: 'all', l: 'All Status' }, { v: 'active', l: 'Active' }, { v: 'pending', l: 'Pending' }, { v: 'sold', l: 'Sold' }, { v: 'rented', l: 'Rented' }] },
          { val: typeFilter, set: setTypeFilter, opts: [{ v: 'all', l: 'All Types' }, ...['Apartment', 'House', 'Villa', 'Penthouse', 'Plot', 'Commercial', 'Office', 'Warehouse'].map(t => ({ v: t, l: t }))] },
          { val: listingFilter, set: setListingFilter, opts: [{ v: 'all', l: 'All Listing' }, { v: 'sale', l: 'For Sale' }, { v: 'rent', l: 'For Rent' }, { v: 'both', l: 'Both' }] },
          { val: sortBy, set: setSortBy, opts: [{ v: 'newest', l: 'Newest' }, { v: 'oldest', l: 'Oldest' }, { v: 'price-desc', l: 'Price High' }, { v: 'price-asc', l: 'Price Low' }, { v: 'views', l: 'Most Views' }] },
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

      {/* Bulk actions */}
      {selected.length > 0 && (
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl px-4 py-3 flex items-center gap-3 flex-wrap">
          <span className="text-blue-400 text-sm font-medium">{selected.length} selected</span>
          <button onClick={handleBulkDelete} className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/30 transition-all border border-red-500/20 flex items-center gap-1">
            <Trash2 className="w-3.5 h-3.5" /> Delete Selected
          </button>
          <button onClick={() => { selected.forEach(id => updateProperty(id, { isFeatured: true })); setSelected([]); toast.success('Marked as featured'); }}
            className="px-3 py-1.5 rounded-lg bg-[#C9A84C]/20 text-[#C9A84C] text-xs font-semibold hover:bg-[#C9A84C]/30 transition-all border border-[#C9A84C]/20 flex items-center gap-1">
            <Star className="w-3.5 h-3.5" /> Feature Selected
          </button>
          <button onClick={() => setSelected([])} className="ml-auto text-gray-500 text-xs hover:text-white">Clear</button>
        </div>
      )}

      {/* Table */}
      <div className="bg-[#111827] border border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th><input type="checkbox" checked={selected.length === paged.length && paged.length > 0} onChange={toggleAll} className="rounded" /></th>
                <th>Property</th>
                <th>ID</th>
                <th>Location</th>
                <th>Type</th>
                <th>Price</th>
                <th>Beds/Baths</th>
                <th>Status</th>
                <th>Featured</th>
                <th>Views</th>
                <th>Listed</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.map(p => (
                <tr key={p.id}>
                  <td><input type="checkbox" checked={selected.includes(p.id)} onChange={() => toggleSelect(p.id)} className="rounded" /></td>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                        <Image src={p.images[0]} alt={p.title} width={40} height={40} className="object-cover w-full h-full" />
                      </div>
                      <p className="text-white font-medium text-sm line-clamp-2 max-w-[160px]">{p.title}</p>
                    </div>
                  </td>
                  <td><span className="font-mono text-[#C9A84C] text-xs">{p.id}</span></td>
                  <td className="text-gray-400 text-sm">{p.location.area}, {p.location.city}</td>
                  <td><span className="badge badge-active text-[10px]">{p.type}</span></td>
                  <td className="text-white font-semibold text-sm">{formatPrice(p.price)}</td>
                  <td className="text-gray-400 text-sm">{p.bedrooms > 0 ? `${p.bedrooms}/${p.bathrooms}` : '—'}</td>
                  <td><span className={`badge badge-${p.status}`}>{p.status}</span></td>
                  <td>
                    <button onClick={() => toggleFeatured(p.id, p.isFeatured)}
                      className={`relative w-9 h-5 rounded-full transition-all ${p.isFeatured ? 'bg-[#C9A84C]' : 'bg-white/10'}`}>
                      <div className={`w-3.5 h-3.5 rounded-full bg-white absolute top-0.5 transition-all ${p.isFeatured ? 'left-4.5' : 'left-0.5'}`} style={{ left: p.isFeatured ? '20px' : '2px' }} />
                    </button>
                  </td>
                  <td className="text-gray-400 text-sm">{p.views.toLocaleString()}</td>
                  <td className="text-gray-500 text-xs">{formatDate(p.listedAt)}</td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <Link href={`/properties/${p.id}`} target="_blank" className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white transition-all">
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <Link href={`/dashboard/properties/${p.id}/edit`} className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-[#C9A84C] transition-all">
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                      <button onClick={() => setDeleteConfirm(p.id)} className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-red-400 transition-all">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-white/5">
            <p className="text-gray-500 text-xs">Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}</p>
            <div className="flex gap-1">
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 rounded-lg bg-white/5 text-gray-400 text-xs disabled:opacity-30 hover:bg-white/10">Prev</button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => (
                <button key={i + 1} onClick={() => setPage(i + 1)} className={`w-8 h-8 rounded-lg text-xs ${page === i + 1 ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>{i + 1}</button>
              ))}
              <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 rounded-lg bg-white/5 text-gray-400 text-xs disabled:opacity-30 hover:bg-white/10">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDeleteConfirm(null)} />
          <div className="relative bg-[#111827] border border-white/10 rounded-2xl p-6 max-w-sm w-full z-10">
            <h3 className="text-white font-bold text-lg mb-2">Delete Property?</h3>
            <p className="text-gray-400 text-sm mb-2">{allProperties.find(p => p.id === deleteConfirm)?.title}</p>
            <p className="text-red-400 text-sm mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-400 text-sm hover:bg-white/5 transition-all">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm!)} className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-semibold text-sm hover:bg-red-600 transition-all">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
