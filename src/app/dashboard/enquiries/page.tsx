'use client';
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, MessageSquare, Check, Trash2, ChevronDown, Mail, Phone, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { useEnquiries } from '@/hooks/useEnquiries';
import { useProperties } from '@/hooks/useProperties';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

const STATUS_COLORS: Record<string, string> = {
  new: 'text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/20',
  read: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  replied: 'text-green-400 bg-green-500/10 border-green-500/20',
};

export default function EnquiriesPage() {
  const { enquiries, updateStatus, deleteEnquiry } = useEnquiries();
  const { allProperties } = useProperties();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let result = [...enquiries].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(e => e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.message.toLowerCase().includes(q));
    }
    if (statusFilter !== 'all') result = result.filter(e => e.status === statusFilter);
    return result;
  }, [enquiries, search, statusFilter]);

  const getProperty = (id?: string) => id ? allProperties.find(p => p.id === id) : null;

  const counts = {
    all: enquiries.length,
    new: enquiries.filter(e => e.status === 'new').length,
    read: enquiries.filter(e => e.status === 'read').length,
    replied: enquiries.filter(e => e.status === 'replied').length,
  };

  const handleExpand = (id: string, status: 'new' | 'read' | 'replied') => {
    setExpanded(expanded === id ? null : id);
    if (status === 'new') updateStatus(id, 'read');
  };

  const handleDelete = (id: string) => {
    deleteEnquiry(id);
    setDeleteConfirm(null);
    toast.success('Enquiry deleted');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-white font-bold text-lg">Enquiries</h2>
          <p className="text-gray-500 text-sm">{counts.new} new, {enquiries.length} total</p>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'new', 'read', 'replied'] as const).map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${statusFilter === s ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
            {s} <span className="ml-1 opacity-60">{counts[s]}</span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="bg-[#111827] border border-white/5 rounded-2xl p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, or message..."
            className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
        </div>
      </div>

      {/* Enquiries */}
      {filtered.length === 0 ? (
        <div className="bg-[#111827] border border-white/5 rounded-2xl p-12 text-center">
          <MessageSquare className="w-10 h-10 text-gray-700 mx-auto mb-3" />
          <p className="text-gray-500">No enquiries found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((enq, i) => {
            const property = getProperty(enq.propertyId);
            const isOpen = expanded === enq.id;
            return (
              <motion.div key={enq.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                className={`bg-[#111827] border rounded-2xl overflow-hidden transition-all ${enq.status === 'new' ? 'border-[#F59E0B]/20' : 'border-white/5'}`}>
                {/* Header row */}
                <div className="flex items-center gap-4 p-4 cursor-pointer hover:bg-white/2 transition-all"
                  onClick={() => handleExpand(enq.id, enq.status)}>
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#C9A84C]/20 to-[#C9A84C]/5 flex items-center justify-center flex-shrink-0">
                    <span className="text-[#C9A84C] font-bold text-sm">{enq.name[0].toUpperCase()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <p className="text-white font-medium text-sm">{enq.name}</p>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border capitalize ${STATUS_COLORS[enq.status]}`}>
                        {enq.status}
                      </span>
                      {property && (
                        <span className="text-gray-600 text-xs font-mono">{enq.propertyId}</span>
                      )}
                    </div>
                    <p className="text-gray-500 text-xs truncate">{enq.message}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-gray-600 text-xs">{formatDate(enq.createdAt)}</p>
                    <ChevronDown className={`w-4 h-4 text-gray-600 ml-auto mt-1 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </div>
                </div>

                {/* Expanded */}
                {isOpen && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    className="border-t border-white/5 p-4 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-gray-600 text-[10px] uppercase tracking-wider mb-2">Contact</p>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-gray-400 text-sm">
                            <Mail className="w-3.5 h-3.5 text-gray-600" />
                            <a href={`mailto:${enq.email}`} className="hover:text-[#C9A84C]">{enq.email}</a>
                          </div>
                          <div className="flex items-center gap-2 text-gray-400 text-sm">
                            <Phone className="w-3.5 h-3.5 text-gray-600" />
                            <a href={`tel:${enq.phone}`} className="hover:text-[#C9A84C]">{enq.phone}</a>
                          </div>
                        </div>
                      </div>
                      {property && (
                        <div>
                          <p className="text-gray-600 text-[10px] uppercase tracking-wider mb-2">Property</p>
                          <p className="text-[#C9A84C] text-xs font-mono mb-0.5">{enq.propertyId}</p>
                          <p className="text-gray-300 text-xs line-clamp-2">{property.title}</p>
                          <Link href={`/properties/${enq.propertyId}`} target="_blank" className="flex items-center gap-1 text-blue-400 text-xs mt-1 hover:underline">
                            <ExternalLink className="w-3 h-3" /> View Property
                          </Link>
                        </div>
                      )}
                      <div>
                        <p className="text-gray-600 text-[10px] uppercase tracking-wider mb-2">Actions</p>
                        <div className="flex flex-col gap-2">
                          {enq.status !== 'replied' && (
                            <button onClick={() => { updateStatus(enq.id, 'replied'); toast.success('Marked as replied'); }}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/20 text-green-400 text-xs font-semibold hover:bg-green-500/30 transition-all border border-green-500/20">
                              <Check className="w-3.5 h-3.5" /> Mark as Replied
                            </button>
                          )}
                          <a href={`mailto:${enq.email}?subject=Re: Your Property Enquiry&body=Dear ${enq.name},%0D%0A%0D%0AThank you for your enquiry.`}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500/20 text-blue-400 text-xs font-semibold hover:bg-blue-500/30 transition-all border border-blue-500/20">
                            <Mail className="w-3.5 h-3.5" /> Reply via Email
                          </a>
                          <button onClick={() => setDeleteConfirm(enq.id)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 text-gray-400 text-xs hover:text-red-400 transition-all">
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                    <div>
                      <p className="text-gray-600 text-[10px] uppercase tracking-wider mb-1">Message</p>
                      <p className="text-gray-300 text-sm bg-white/3 rounded-xl p-3 border border-white/5">{enq.message}</p>
                    </div>
                  </motion.div>
                )}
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
            <h3 className="text-white font-bold text-lg mb-2">Delete Enquiry?</h3>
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
