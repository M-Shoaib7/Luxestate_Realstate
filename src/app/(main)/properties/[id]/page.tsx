'use client';
import { useState, useEffect, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useProperties } from '@/hooks/useProperties';
import { useAgents } from '@/hooks/useAgents';
import { useSaved } from '@/hooks/useSaved';
import { useCompare } from '@/hooks/useCompare';
import { formatPrice, formatDate, daysAgo, sqftToMarla, sqftToKanal } from '@/lib/utils';
import {
  Bed, Bath, Square, Car, Calendar, Building, MapPin, Heart, GitCompare,
  Share2, Phone, MessageCircle, Mail, Star, BadgeCheck, ChevronLeft,
  ChevronRight, Check, X, Eye, Bookmark, ExternalLink
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import dynamic from 'next/dynamic';
import toast from 'react-hot-toast';
import PropertyCard from '@/components/property/PropertyCard';

const MapView = dynamic(() => import('@/components/map/SinglePropertyMap'), { ssr: false });

interface PageProps { params: Promise<{ id: string }> }

export default function PropertyDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const { getById, incrementViews, properties } = useProperties();
  const { getById: getAgent } = useAgents();
  const { toggle: toggleSaved, isSaved } = useSaved();
  const { toggle: toggleCompare, isInCompare, canAdd } = useCompare();
  const [imgIndex, setImgIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('description');
  const [bookingOpen, setBookingOpen] = useState(false);
  const [showMortgage, setShowMortgage] = useState(false);
  const [downPayment, setDownPayment] = useState(20);
  const [tenure, setTenure] = useState(20);
  const [rate, setRate] = useState(18);
  const [msgForm, setMsgForm] = useState({ name: '', email: '', phone: '', message: '' });

  const property = getById(id);
  const agent = property ? getAgent(property.agentId) : null;
  const saved = property ? isSaved(property.id) : false;
  const inCompare = property ? isInCompare(property.id) : false;

  useEffect(() => {
    if (property) incrementViews(property.id);
  }, [id]);

  if (!property) {
    return (
      <div className="min-h-screen bg-[#0A0F1E] flex items-center justify-center pt-16">
        <div className="text-center">
          <h1 className="text-2xl text-white font-bold mb-2">Property Not Found</h1>
          <p className="text-gray-400 mb-6">This listing may have been removed.</p>
          <Link href="/properties" className="px-6 py-2.5 rounded-xl bg-[#C9A84C] text-[#0A0F1E] font-bold">Browse Properties</Link>
        </div>
      </div>
    );
  }

  // Mortgage calc
  const loanAmount = property.price * (1 - downPayment / 100);
  const monthlyRate = rate / 100 / 12;
  const months = tenure * 12;
  const monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
  const totalPayable = monthlyPayment * months;

  const similar = properties.filter(p => p.id !== property.id && p.type === property.type && p.location.city === property.location.city).slice(0, 3);

  const handleSave = () => {
    toggleSaved(property.id);
    toast.success(saved ? 'Removed from saved' : 'Saved to favourites');
  };
  const handleCompare = () => {
    if (!inCompare && !canAdd) { toast.error('Max 3 properties in compare'); return; }
    toggleCompare(property.id);
    toast.success(inCompare ? 'Removed from compare' : 'Added to compare');
  };
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  const featureGroups = [
    { label: 'Interior', features: property.features.filter(f => ['Marble Flooring', 'Wooden Flooring', 'Modern Kitchen', 'Modular Kitchen', 'Built-in Wardrobes', 'Walk-in Closet', 'Central AC', 'Split AC', 'Home Theater', 'False Ceiling'].includes(f)) },
    { label: 'Exterior', features: property.features.filter(f => ['Swimming Pool', 'Private Garden', 'Shared Garden', 'BBQ Area', 'Rooftop Terrace', 'Balcony', 'Outdoor Kitchen'].includes(f)) },
    { label: 'Building', features: property.features.filter(f => ['24/7 Security', 'CCTV Cameras', 'Elevator', 'Generator Backup', 'Solar Panels', 'UPS Backup', 'Gym', 'Sauna', 'Community Club', 'Kids Play Area', 'Mosque', 'Visitor Parking'].includes(f)) },
    { label: 'Nearby', features: property.features.filter(f => ['School (within 1km)', 'Hospital', 'Shopping Mall', 'Park', 'Mosque', 'Public Transport', 'Metro Station'].includes(f)) },
  ].filter(g => g.features.length > 0);

  return (
    <div className="min-h-screen bg-[#0A0F1E] pt-16">
      {/* Gallery */}
      <div className="relative bg-black h-[55vh] min-h-100 overflow-hidden">
        <Image src={property.images[imgIndex]} alt={property.title} fill className="object-cover opacity-90" priority />
        <div className="absolute inset-0 bg-linear-to-b from-[#0A0F1E]/30 to-[#0A0F1E]/80" />

        {/* Nav arrows */}
        {property.images.length > 1 && (
          <>
            <button onClick={() => setImgIndex(i => (i - 1 + property.images.length) % property.images.length)}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-all">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={() => setImgIndex(i => (i + 1) % property.images.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-all">
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* Thumbnails */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {property.images.map((img, i) => (
            <button key={i} onClick={() => setImgIndex(i)}
              className={`w-14 h-10 rounded-lg overflow-hidden border-2 transition-all ${i === imgIndex ? 'border-[#C9A84C]' : 'border-transparent opacity-60 hover:opacity-100'}`}>
              <Image src={img} alt="" width={56} height={40} className="object-cover w-full h-full" />
            </button>
          ))}
        </div>

        {/* Action bar */}
        <div className="absolute top-4 right-4 flex gap-2">
          {[
            { icon: Heart, onClick: handleSave, active: saved, activeColor: 'bg-red-500', label: 'Save' },
            { icon: GitCompare, onClick: handleCompare, active: inCompare, activeColor: 'bg-blue-500', label: 'Compare' },
            { icon: Share2, onClick: handleShare, active: false, activeColor: '', label: 'Share' },
          ].map(({ icon: Icon, onClick, active, activeColor, label }) => (
            <button key={label} onClick={onClick}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg backdrop-blur-sm text-sm font-medium transition-all ${active ? `${activeColor} text-white` : 'bg-black/40 text-white hover:bg-black/60'}`}>
              <Icon className="w-4 h-4" fill={active && label !== 'Compare' && label !== 'Share' ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        {property.isFeatured && (
          <div className="absolute top-4 left-4 bg-linear-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 fill-current" /> Featured
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* ── Left (2/3) ── */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="badge badge-active text-xs">{property.type}</span>
                <span className={`badge text-xs ${property.listingType === 'sale' ? 'bg-blue-500/15 text-blue-400 border-blue-400/30' : 'bg-purple-500/15 text-purple-400 border-purple-400/30'}`}>
                  {property.listingType === 'sale' ? 'FOR SALE' : property.listingType === 'rent' ? 'FOR RENT' : 'SALE / RENT'}
                </span>
                {property.status !== 'active' && <span className={`badge badge-${property.status} text-xs`}>{property.status.toUpperCase()}</span>}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>{property.title}</h1>
              <div className="flex items-center gap-2 text-gray-400 text-sm mb-4">
                <MapPin className="w-4 h-4 text-[#C9A84C]" />
                <span>{property.location.address}, {property.location.area}, {property.location.city}</span>
              </div>
              <div className="flex flex-wrap items-baseline gap-3">
                <p className="text-3xl font-bold text-[#C9A84C]">
                  {formatPrice(property.price)}
                  {property.listingType === 'rent' && <span className="text-base font-normal text-gray-400">/month</span>}
                </p>
                {property.pricePerSqft && (
                  <p className="text-gray-400 text-sm">{formatPrice(property.pricePerSqft)}/sqft</p>
                )}
              </div>
            </div>

            {/* Key Stats */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {[
                { icon: Bed, label: 'Bedrooms', value: property.bedrooms || '—' },
                { icon: Bath, label: 'Bathrooms', value: property.bathrooms || '—' },
                { icon: Square, label: 'Area', value: `${property.area.sqft.toLocaleString()} sqft` },
                { icon: Car, label: 'Parking', value: property.parking || '—' },
                { icon: Calendar, label: 'Year Built', value: property.yearBuilt || '—' },
                { icon: Building, label: 'Floor', value: property.floor !== undefined ? `${property.floor}/${property.totalFloors}` : '—' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="bg-[#111827] border border-white/5 rounded-xl p-3 text-center">
                  <Icon className="w-4 h-4 text-[#C9A84C] mx-auto mb-1.5" />
                  <p className="text-white font-semibold text-sm">{value}</p>
                  <p className="text-gray-500 text-[10px] mt-0.5">{label}</p>
                </div>
              ))}
            </div>
            {property.area.marla && (
              <p className="text-gray-400 text-sm -mt-4">
                ≈ {sqftToMarla(property.area.sqft)} Marla / {sqftToKanal(property.area.sqft)} Kanal · Furnishing: <span className="text-white capitalize">{property.furnishing.replace('-', ' ')}</span>
              </p>
            )}

            {/* Tabs */}
            <div className="border-b border-white/5">
              <div className="flex gap-1 overflow-x-auto">
                {['description', 'features', 'location', 'price-history', 'mortgage'].map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`px-4 py-3 text-sm font-medium whitespace-nowrap transition-all border-b-2 ${activeTab === tab ? 'border-[#C9A84C] text-[#C9A84C]' : 'border-transparent text-gray-400 hover:text-white'}`}>
                    {tab === 'price-history' ? 'Price History' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab content */}
            <div>
              {activeTab === 'description' && (
                <div>
                  <p className="text-gray-300 leading-relaxed text-sm whitespace-pre-line">{property.description}</p>
                </div>
              )}

              {activeTab === 'features' && (
                <div className="space-y-6">
                  {featureGroups.map(({ label, features }) => (
                    <div key={label}>
                      <h3 className="text-[#C9A84C] text-sm font-semibold uppercase tracking-wider mb-3">{label}</h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {features.map(f => (
                          <div key={f} className="flex items-center gap-2 text-gray-300 text-sm">
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> {f}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  {property.features.length === 0 && <p className="text-gray-500">No features listed.</p>}
                </div>
              )}

              {activeTab === 'location' && (
                <div className="h-80 rounded-2xl overflow-hidden">
                  <MapView lat={property.location.coordinates.lat} lng={property.location.coordinates.lng} title={property.title} />
                </div>
              )}

              {activeTab === 'price-history' && (
                <div>
                  <h3 className="text-white font-semibold mb-4">Price History (Last 12 Months)</h3>
                  <ResponsiveContainer width="100%" height={260}>
                    <AreaChart data={property.priceHistory}>
                      <defs>
                        <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="date" tick={{ fill: '#6B7280', fontSize: 11 }} />
                      <YAxis tick={{ fill: '#6B7280', fontSize: 11 }} tickFormatter={v => `${(v / 1000000).toFixed(0)}M`} />
                      <Tooltip
                        contentStyle={{ background: '#111827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }}
                        formatter={(v) => [formatPrice(Number(v ?? 0)), 'Price']}
                      />
                      <Area type="monotone" dataKey="price" stroke="#C9A84C" strokeWidth={2} fill="url(#priceGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              {activeTab === 'mortgage' && (
                <div>
                  <h3 className="text-white font-semibold mb-6">Mortgage Calculator</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-5">
                      <div>
                        <label className="text-gray-400 text-sm mb-1 block">Down Payment: <span className="text-[#C9A84C]">{downPayment}% ({formatPrice(property.price * downPayment / 100)})</span></label>
                        <input type="range" min={10} max={50} value={downPayment} onChange={e => setDownPayment(+e.target.value)} className="w-full" />
                      </div>
                      <div>
                        <label className="text-gray-400 text-sm mb-1 block">Loan Tenure: <span className="text-[#C9A84C]">{tenure} years</span></label>
                        <input type="range" min={5} max={30} value={tenure} onChange={e => setTenure(+e.target.value)} className="w-full" />
                      </div>
                      <div>
                        <label className="text-gray-400 text-sm mb-1 block">Interest Rate: <span className="text-[#C9A84C]">{rate}% p.a.</span></label>
                        <input type="range" min={10} max={30} step={0.5} value={rate} onChange={e => setRate(+e.target.value)} className="w-full" />
                      </div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
                      <div className="text-center pb-3 border-b border-white/5">
                        <p className="text-gray-400 text-sm mb-1">Monthly Payment</p>
                        <p className="text-3xl font-bold text-[#C9A84C]">{formatPrice(Math.round(monthlyPayment))}</p>
                      </div>
                      {[
                        { label: 'Property Price', value: formatPrice(property.price) },
                        { label: 'Down Payment', value: formatPrice(Math.round(property.price * downPayment / 100)) },
                        { label: 'Loan Amount', value: formatPrice(Math.round(loanAmount)) },
                        { label: 'Total Payable', value: formatPrice(Math.round(totalPayable)) },
                      ].map(({ label, value }) => (
                        <div key={label} className="flex justify-between text-sm">
                          <span className="text-gray-400">{label}</span>
                          <span className="text-white font-medium">{value}</span>
                        </div>
                      ))}
                      <button className="w-full mt-2 py-2.5 rounded-xl bg-[#C9A84C] text-[#0A0F1E] font-bold text-sm">Contact Agent for Financing</button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Similar properties */}
            {similar.length > 0 && (
              <div>
                <h3 className="text-white font-bold text-xl mb-5" style={{ fontFamily: "'Playfair Display', serif" }}>Similar Properties</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {similar.map(p => <PropertyCard key={p.id} property={p} />)}
                </div>
              </div>
            )}
          </div>

          {/* ── Right Sidebar (1/3) ── */}
          <div className="space-y-5">
            {/* Agent Card */}
            {agent && (
              <div className="bg-[#111827] border border-white/5 rounded-2xl p-5 sticky top-24">
                <div className="flex items-start gap-3 mb-4">
                  <div className="relative shrink-0">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-linear-to-br from-[#C9A84C] to-[#E2C87A] flex items-center justify-center">
                      {agent.avatar ? (
                        <Image src={agent.avatar} alt={agent.name} width={56} height={56} className="object-cover w-full h-full" />
                      ) : (
                        <span className="text-[#0A0F1E] text-xl font-bold">{agent.name[0]}</span>
                      )}
                    </div>
                    {agent.isVerified && (
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-[#111827]">
                        <BadgeCheck className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-white font-semibold">{agent.name}</p>
                    <p className="text-[#C9A84C] text-xs">{agent.designation}</p>
                    <p className="text-gray-500 text-xs">{agent.agency}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {[1,2,3,4,5].map(s => <Star key={s} className={`w-3 h-3 ${s <= Math.round(agent.rating) ? 'text-[#C9A84C] fill-[#C9A84C]' : 'text-gray-600'}`} />)}
                      <span className="text-gray-500 text-xs ml-1">({agent.reviewCount})</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4">
                  <a href={`tel:${agent.phone}`} className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 text-sm hover:border-[#C9A84C]/40 hover:text-[#C9A84C] transition-all">
                    <Phone className="w-4 h-4" /> Call
                  </a>
                  <a href={`https://wa.me/${agent.whatsapp.replace(/[^0-9]/g,'')}`} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600/20 border border-emerald-600/30 text-emerald-400 text-sm hover:bg-emerald-600 hover:text-white transition-all">
                    <MessageCircle className="w-4 h-4" /> WhatsApp
                  </a>
                </div>

                <button onClick={() => setBookingOpen(true)}
                  className="w-full py-3 rounded-xl bg-linear-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-xl hover:shadow-[#C9A84C]/20 transition-all mb-3">
                  Schedule Viewing
                </button>

                {/* Contact form */}
                <div className="space-y-2.5">
                  <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">Send a Message</p>
                  <input value={msgForm.name} onChange={e => setMsgForm(f => ({...f, name: e.target.value}))} placeholder="Your Name"
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                  <input value={msgForm.phone} onChange={e => setMsgForm(f => ({...f, phone: e.target.value}))} placeholder="Phone Number"
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                  <textarea value={msgForm.message} onChange={e => setMsgForm(f => ({...f, message: e.target.value}))} placeholder="I'm interested in this property..." rows={3}
                    className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50 resize-none" />
                  <button onClick={() => { toast.success('Message sent! Agent will contact you shortly.'); setMsgForm({ name: '', email: '', phone: '', message: '' }); }}
                    className="w-full py-2.5 rounded-xl border border-[#C9A84C]/30 text-[#C9A84C] text-sm font-semibold hover:bg-[#C9A84C] hover:text-[#0A0F1E] transition-all">
                    Send Message
                  </button>
                </div>
              </div>
            )}

            {/* Property Summary */}
            <div className="bg-[#111827] border border-white/5 rounded-2xl p-5">
              <h3 className="text-white font-semibold text-sm mb-4">Property Summary</h3>
              <div className="space-y-3 text-sm">
                {[
                  { label: 'Property ID', value: property.id, mono: true },
                  { label: 'Listed', value: `${daysAgo(property.listedAt)} days ago` },
                  { label: 'Views', value: property.views.toLocaleString() },
                  { label: 'Saves', value: property.saves.toLocaleString() },
                  { label: 'Status', value: property.status.charAt(0).toUpperCase() + property.status.slice(1) },
                ].map(({ label, value, mono }) => (
                  <div key={label} className="flex justify-between items-center">
                    <span className="text-gray-400">{label}</span>
                    <span className={`text-white font-medium ${mono ? 'font-mono text-[#C9A84C] text-xs' : ''}`}>{value}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => toast('Report submitted. Thank you.', { icon: '🚩' })}
                className="w-full mt-4 text-center text-xs text-gray-600 hover:text-red-400 transition-colors">
                Report this listing
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {bookingOpen && (
        <BookingModal property={property} agentId={property.agentId} onClose={() => setBookingOpen(false)} />
      )}
    </div>
  );
}

function BookingModal({ property, agentId, onClose }: { property: { id: string; title: string; price: number; images: string[]; location: { area: string; city: string } }; agentId: string; onClose: () => void }) {
  const { addBooking } = useBookings();
  const [form, setForm] = useState<{ name: string; phone: string; email: string; date: string; time: string; type: 'in-person' | 'virtual'; message: string }>({ name: '', phone: '', email: '', date: '', time: '10:00 AM', type: 'in-person', message: '' });
  const [submitted, setSubmitted] = useState<{ id: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const booking = addBooking({
      propertyId: property.id, agentId,
      userName: form.name, userPhone: form.phone, userEmail: form.email,
      preferredDate: form.date, preferredTime: form.time,
      viewingType: form.type as 'in-person' | 'virtual', message: form.message,
    });
    setSubmitted({ id: booking.id });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="relative bg-[#111827] border border-white/10 rounded-2xl p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto z-10">
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white"><X className="w-4 h-4" /></button>

        {submitted ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-emerald-400" />
            </div>
            <h3 className="text-white font-bold text-xl mb-2">Viewing Requested!</h3>
            <p className="text-gray-400 text-sm mb-1">Booking Ref: <span className="text-[#C9A84C] font-mono">{submitted.id}</span></p>
            <p className="text-gray-400 text-sm">Agent will confirm within 2 hours via WhatsApp</p>
          </div>
        ) : (
          <>
            <h3 className="text-white font-bold text-lg mb-1">Schedule a Viewing</h3>
            <p className="text-gray-400 text-sm mb-5 line-clamp-1">{property.title}</p>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input required value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Full Name *"
                  className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                <input required value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} placeholder="Phone *"
                  className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input required type="date" value={form.date} onChange={e => setForm(f => ({...f, date: e.target.value}))} min={new Date().toISOString().split('T')[0]}
                  className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#C9A84C]/50" />
                <select value={form.time} onChange={e => setForm(f => ({...f, time: e.target.value}))}
                  className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-300 text-sm appearance-none focus:outline-none focus:border-[#C9A84C]/50">
                  {['9:00 AM','10:00 AM','11:00 AM','12:00 PM','1:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM','6:00 PM','7:00 PM'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[{ v: 'in-person', l: 'In-Person' }, { v: 'virtual', l: 'Virtual Tour' }].map(({ v, l }) => (
                  <button key={v} type="button" onClick={() => setForm(f => ({...f, type: v as 'in-person' | 'virtual'}))}
                    className={`py-2.5 rounded-xl text-sm font-medium transition-all border ${form.type === v ? 'border-[#C9A84C] bg-[#C9A84C]/10 text-[#C9A84C]' : 'border-white/10 text-gray-400 hover:border-white/20'}`}>
                    {l}
                  </button>
                ))}
              </div>
              <textarea value={form.message} onChange={e => setForm(f => ({...f, message: e.target.value}))} placeholder="Message to agent (optional)" rows={2}
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50 resize-none" />
              <button type="submit"
                className="w-full py-3 rounded-xl bg-linear-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-xl transition-all">
                Confirm Viewing Request
              </button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-var-requires
function useBookings() { return require('@/hooks/useBookings').useBookings(); }
