'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Eye, Edit, Check, X, Clock, AlertCircle } from 'lucide-react';
import { useProperties } from '@/hooks/useProperties';
import { formatPrice, formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function PendingPropertiesPage() {
  const { allProperties, updateProperty } = useProperties();
  const [processing, setProcessing] = useState<string | null>(null);

  const pending = allProperties.filter(p => p.status === 'pending');

  const approve = (id: string) => {
    setProcessing(id);
    updateProperty(id, { status: 'active' });
    toast.success('Property approved and set to active');
    setProcessing(null);
  };

  const reject = (id: string) => {
    setProcessing(id);
    updateProperty(id, { status: 'draft' });
    toast.success('Property rejected and moved to draft');
    setProcessing(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-white font-bold text-lg">Pending Review</h2>
          <p className="text-gray-500 text-sm">{pending.length} properties awaiting approval</p>
        </div>
      </div>

      {pending.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="bg-[#111827] border border-white/5 rounded-2xl p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-400" />
          </div>
          <p className="text-white font-semibold mb-1">All caught up!</p>
          <p className="text-gray-500 text-sm">No properties are currently pending review.</p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {pending.map((p, i) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-[#111827] border border-[#F59E0B]/20 rounded-2xl p-5">
              <div className="flex items-start gap-4">
                {/* Image */}
                <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-white/5">
                  <Image src={p.images[0]} alt={p.title} width={80} height={80} className="object-cover w-full h-full" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[#F59E0B] font-mono text-xs bg-[#F59E0B]/10 px-2 py-0.5 rounded-full">{p.id}</span>
                        <span className="badge badge-active text-[10px]">{p.type}</span>
                        <span className="badge badge-active text-[10px]">{p.listingType === 'sale' ? 'For Sale' : p.listingType === 'rent' ? 'For Rent' : 'Sale & Rent'}</span>
                      </div>
                      <h3 className="text-white font-semibold text-sm mb-1 line-clamp-1">{p.title}</h3>
                      <p className="text-gray-500 text-xs">{p.location.area}, {p.location.city}</p>
                      <p className="text-[#C9A84C] font-semibold text-sm mt-1">{formatPrice(p.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 text-[#F59E0B] text-xs bg-[#F59E0B]/10 px-2.5 py-1 rounded-lg border border-[#F59E0B]/20">
                        <Clock className="w-3 h-3" /> Pending since {formatDate(p.listedAt)}
                      </span>
                    </div>
                  </div>

                  <p className="text-gray-400 text-sm mt-2 line-clamp-2">{p.description}</p>

                  <div className="flex items-center gap-4 mt-3 flex-wrap">
                    {p.bedrooms > 0 && <span className="text-gray-500 text-xs">{p.bedrooms} bed / {p.bathrooms} bath</span>}
                    <span className="text-gray-500 text-xs">{p.area.sqft.toLocaleString()} sqft</span>
                    <span className="text-gray-500 text-xs">{p.furnishing}</span>
                    <span className="text-gray-500 text-xs">{p.yearBuilt}</span>
                  </div>

                  {/* Notes */}
                  {p.internalNotes && (
                    <div className="mt-3 flex items-start gap-2 bg-amber-500/5 border border-amber-500/20 rounded-lg px-3 py-2">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
                      <p className="text-amber-400/80 text-xs">{p.internalNotes}</p>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4 flex-wrap">
                    <button
                      onClick={() => approve(p.id)}
                      disabled={processing === p.id}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-500/20 text-green-400 text-xs font-semibold hover:bg-green-500/30 transition-all border border-green-500/20">
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() => reject(p.id)}
                      disabled={processing === p.id}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/30 transition-all border border-red-500/20">
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                    <Link href={`/dashboard/properties/${p.id}/edit`}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 text-gray-400 text-xs font-semibold hover:text-white hover:bg-white/10 transition-all">
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </Link>
                    <Link href={`/properties/${p.id}`} target="_blank"
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 text-gray-400 text-xs font-semibold hover:text-white hover:bg-white/10 transition-all">
                      <Eye className="w-3.5 h-3.5" /> Preview
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
