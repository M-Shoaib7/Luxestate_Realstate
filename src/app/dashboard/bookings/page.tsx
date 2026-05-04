'use client';
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, Calendar, Check, X, Clock, Eye, Trash2, ChevronDown, Video, MapPin } from 'lucide-react';
import { useBookings } from '@/hooks/useBookings';
import { useProperties } from '@/hooks/useProperties';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

const STATUS_COLORS: Record<string, string> = {
  pending: 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/20',
  confirmed: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  completed: 'text-green-400 bg-green-500/10 border-green-500/20',
  cancelled: 'text-red-400 bg-red-500/10 border-red-500/20',
};

export default function BookingsPage() {
  const { bookings, updateStatus, deleteBooking } = useBookings();
  const { allProperties } = useProperties();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selected, setSelected] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    let result = [...bookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(b => b.userName.toLowerCase().includes(q) || b.userEmail.toLowerCase().includes(q) || b.propertyId.toLowerCase().includes(q));
    }
    if (statusFilter !== 'all') result = result.filter(b => b.status === statusFilter);
    if (typeFilter !== 'all') result = result.filter(b => b.viewingType === typeFilter);
    return result;
  }, [bookings, search, statusFilter, typeFilter]);

  const getProperty = (id: string) => allProperties.find(p => p.id === id);

  const handleStatus = (id: string, status: 'confirmed' | 'completed' | 'cancelled') => {
    updateStatus(id, status, notes || undefined);
    setSelected(null);
    setNotes('');
    toast.success(`Booking ${status}`);
  };

  const handleDelete = (id: string) => {
    deleteBooking(id);
    setDeleteConfirm(null);
    toast.success('Booking deleted');
  };

  const counts = {
    all: bookings.length,
    pending: bookings.filter(b => b.status === 'pending').length,
    confirmed: bookings.filter(b => b.status === 'confirmed').length,
    completed: bookings.filter(b => b.status === 'completed').length,
    cancelled: bookings.filter(b => b.status === 'cancelled').length,
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-white font-bold text-lg">Viewing Requests</h2>
        <p className="text-gray-500 text-sm">{bookings.length} total bookings</p>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const).map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${statusFilter === s ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
            {s} <span className="ml-1 opacity-60">{counts[s]}</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-[#111827] border border-white/5 rounded-2xl p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, property ID..."
            className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
        </div>
        <div className="relative">
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
            className="pl-3 pr-8 py-2 bg-white/5 border border-white/10 rounded-xl text-gray-300 text-sm appearance-none focus:outline-none">
            <option value="all">All Types</option>
            <option value="in-person">In-Person</option>
            <option value="virtual">Virtual</option>
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
        </div>
      </div>

      {/* Bookings List */}
      {filtered.length === 0 ? (
        <div className="bg-[#111827] border border-white/5 rounded-2xl p-12 text-center">
          <Calendar className="w-10 h-10 text-gray-700 mx-auto mb-3" />
          <p className="text-gray-500">No bookings found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((booking, i) => {
            const property = getProperty(booking.propertyId);
            return (
              <motion.div key={booking.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                className="bg-[#111827] border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <span className="text-gray-500 font-mono text-xs">{booking.id}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border capitalize ${STATUS_COLORS[booking.status]}`}>
                        {booking.status}
                      </span>
                      <span className="flex items-center gap-1 text-gray-500 text-xs">
                        {booking.viewingType === 'virtual' ? <Video className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                        {booking.viewingType === 'virtual' ? 'Virtual Tour' : 'In-Person'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                      <div>
                        <p className="text-gray-600 text-[10px] uppercase tracking-wider mb-0.5">Client</p>
                        <p className="text-white font-medium text-sm">{booking.userName}</p>
                        <p className="text-gray-500 text-xs">{booking.userPhone}</p>
                        <p className="text-gray-500 text-xs">{booking.userEmail}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-[10px] uppercase tracking-wider mb-0.5">Property</p>
                        <p className="text-[#C9A84C] font-mono text-xs">{booking.propertyId}</p>
                        {property && <p className="text-gray-400 text-xs line-clamp-2">{property.title}</p>}
                      </div>
                      <div>
                        <p className="text-gray-600 text-[10px] uppercase tracking-wider mb-0.5">Preferred Date</p>
                        <div className="flex items-center gap-1 text-white text-sm">
                          <Calendar className="w-3 h-3 text-gray-500" />
                          {booking.preferredDate}
                        </div>
                        <div className="flex items-center gap-1 text-gray-400 text-xs">
                          <Clock className="w-3 h-3" />
                          {booking.preferredTime}
                        </div>
                      </div>
                      <div>
                        <p className="text-gray-600 text-[10px] uppercase tracking-wider mb-0.5">Submitted</p>
                        <p className="text-gray-400 text-sm">{formatDate(booking.createdAt)}</p>
                      </div>
                    </div>

                    {booking.message && (
                      <p className="text-gray-500 text-xs italic border-l-2 border-white/10 pl-2">{booking.message}</p>
                    )}
                    {booking.notes && (
                      <p className="text-blue-400 text-xs mt-1 italic border-l-2 border-blue-400/30 pl-2">Note: {booking.notes}</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2">
                    {booking.status === 'pending' && (
                      <>
                        <button onClick={() => handleStatus(booking.id, 'confirmed')}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/20 text-blue-400 text-xs font-semibold hover:bg-blue-500/30 transition-all border border-blue-500/20">
                          <Check className="w-3.5 h-3.5" /> Confirm
                        </button>
                        <button onClick={() => handleStatus(booking.id, 'cancelled')}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/30 transition-all border border-red-500/20">
                          <X className="w-3.5 h-3.5" /> Cancel
                        </button>
                      </>
                    )}
                    {booking.status === 'confirmed' && (
                      <button onClick={() => handleStatus(booking.id, 'completed')}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/20 text-green-400 text-xs font-semibold hover:bg-green-500/30 transition-all border border-green-500/20">
                        <Check className="w-3.5 h-3.5" /> Mark Done
                      </button>
                    )}
                    <button onClick={() => setDeleteConfirm(booking.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 text-gray-400 text-xs hover:text-red-400 transition-all">
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDeleteConfirm(null)} />
          <div className="relative bg-[#111827] border border-white/10 rounded-2xl p-6 max-w-sm w-full z-10">
            <h3 className="text-white font-bold text-lg mb-2">Delete Booking?</h3>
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
