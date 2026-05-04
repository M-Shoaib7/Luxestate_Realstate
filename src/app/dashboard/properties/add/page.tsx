'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Save } from 'lucide-react';
import { useProperties } from '@/hooks/useProperties';
import { useAgents } from '@/hooks/useAgents';
import { Property } from '@/lib/types';
import { generateId, sqftToMarla, sqftToKanal } from '@/lib/utils';
import toast from 'react-hot-toast';

const STEPS = ['Basic Info', 'Location', 'Details', 'Pricing', 'Features', 'Media & Agent'];
const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Peshawar', 'Quetta', 'Multan', 'Sialkot', 'Hyderabad', 'Abbottabad'];
const AREAS: Record<string, string[]> = {
  Karachi: ['DHA Phase 1', 'DHA Phase 2', 'DHA Phase 3', 'DHA Phase 4', 'DHA Phase 5', 'DHA Phase 6', 'DHA Phase 7', 'DHA Phase 8', 'Clifton', 'Gulshan', 'PECHS', 'North Nazimabad', 'Bahria Town', 'Malir', 'Korangi'],
  Lahore: ['DHA', 'Gulberg', 'Johar Town', 'Model Town', 'Bahria Town', 'Garden Town', 'Cantt', 'Allama Iqbal Town'],
  Islamabad: ['F-6', 'F-7', 'F-8', 'F-10', 'F-11', 'G-9', 'G-10', 'G-11', 'E-7', 'DHA', 'Bahria Town'],
};
const FEATURES_GROUPS = {
  Interior: ['Marble Flooring', 'Wooden Flooring', 'Modern Kitchen', 'Built-in Wardrobes', 'Walk-in Closet', 'Central AC', 'Split AC', 'Home Theater', 'False Ceiling', 'Modular Kitchen'],
  Exterior: ['Swimming Pool', 'Private Garden', 'Shared Garden', 'BBQ Area', 'Rooftop Terrace', 'Balcony', 'Outdoor Kitchen'],
  Building: ['24/7 Security', 'CCTV Cameras', 'Elevator', 'Generator Backup', 'Solar Panels', 'UPS Backup', 'Gym', 'Sauna', 'Community Club', 'Kids Play Area', 'Mosque', 'Visitor Parking'],
  Nearby: ['School (within 1km)', 'Hospital', 'Shopping Mall', 'Park', 'Public Transport', 'Metro Station'],
};
const DEMO_IMAGES = [
  'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800&h=600&fit=crop',
];

const DRAFT_KEY = 'luxestate_prop_draft';

export default function AddPropertyPage() {
  const router = useRouter();
  const { addProperty } = useProperties();
  const { allAgents } = useAgents();
  const [step, setStep] = useState(0);
  const [propertyId] = useState(() => generateId());

  const [form, setForm] = useState({
    title: '', type: 'Apartment' as Property['type'],
    listingType: 'sale' as Property['listingType'], status: 'active' as Property['status'], description: '',
    city: 'Karachi', area: '', address: '', lat: 24.86, lng: 67.01,
    bedrooms: 2, bathrooms: 2, parking: 1, sqft: 0, coveredArea: 0, floor: 0, totalFloors: 0,
    yearBuilt: 2020, furnishing: 'unfurnished' as Property['furnishing'],
    price: 0, rentPrice: 0, securityDeposit: 0, maintenanceFee: 0, priceNegotiable: false, isFeatured: false,
    features: [] as string[], images: [] as string[], videoUrl: '', agentId: '', internalNotes: '',
  });
  const upd = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));
  const toggleFeature = (f: string) => upd('features', form.features.includes(f) ? form.features.filter(x => x !== f) : [...form.features, f]);

  // Auto-save draft
  useEffect(() => {
    const t = setInterval(() => localStorage.setItem(DRAFT_KEY, JSON.stringify(form)), 30000);
    return () => clearInterval(t);
  }, [form]);

  // Load draft
  useEffect(() => {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (saved) { try { setForm(JSON.parse(saved)); } catch {} }
  }, []);

  const handlePublish = () => {
    const property: Property = {
      id: propertyId, title: form.title, description: form.description,
      type: form.type, listingType: form.listingType, status: form.status,
      price: form.listingType === 'rent' ? form.rentPrice : form.price,
      rentPrice: form.listingType !== 'sale' ? form.rentPrice : undefined,
      securityDeposit: form.securityDeposit || undefined,
      maintenanceFee: form.maintenanceFee || undefined,
      priceNegotiable: form.priceNegotiable,
      pricePerSqft: form.sqft > 0 ? Math.round(form.price / form.sqft) : undefined,
      area: { sqft: form.sqft, marla: sqftToMarla(form.sqft), kanal: sqftToKanal(form.sqft) },
      coveredArea: form.coveredArea || undefined,
      bedrooms: form.bedrooms, bathrooms: form.bathrooms, parking: form.parking,
      floor: form.floor || undefined, totalFloors: form.totalFloors || undefined,
      yearBuilt: form.yearBuilt, furnishing: form.furnishing,
      location: { address: form.address, area: form.area, city: form.city, province: 'Pakistan', coordinates: { lat: form.lat, lng: form.lng } },
      features: form.features,
      images: form.images.length > 0 ? form.images : [DEMO_IMAGES[0]],
      videoUrl: form.videoUrl || undefined,
      agentId: form.agentId || (allAgents[0]?.id ?? 'AGT-001'),
      isFeatured: form.isFeatured,
      views: 0, saves: 0,
      listedAt: new Date().toISOString().split('T')[0],
      priceHistory: [{ date: new Date().toISOString().slice(0, 7), price: form.price }],
      internalNotes: form.internalNotes || undefined,
    };
    addProperty(property);
    localStorage.removeItem(DRAFT_KEY);
    toast.success('Property published successfully!');
    router.push('/dashboard/properties');
  };

  const Input = ({ label, k, type = 'text', placeholder = '', help = '' }: { label: string; k: string; type?: string; placeholder?: string; help?: string }) => (
    <div>
      <label className="text-gray-400 text-xs mb-1 block">{label}</label>
      <input type={type} value={(form as Record<string, unknown>)[k] as string} onChange={e => upd(k, type === 'number' ? +e.target.value : e.target.value)} placeholder={placeholder}
        className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
      {help && <p className="text-gray-600 text-xs mt-0.5">{help}</p>}
    </div>
  );

  const CounterInput = ({ label, k, min = 0, max = 20 }: { label: string; k: string; min?: number; max?: number }) => (
    <div>
      <label className="text-gray-400 text-xs mb-1 block">{label}</label>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => upd(k, Math.max(min, (form as Record<string, unknown>)[k] as number - 1))} className="w-8 h-8 rounded-lg bg-white/5 text-gray-300 hover:bg-white/10 flex items-center justify-center text-lg">−</button>
        <span className="text-white font-semibold w-8 text-center">{(form as Record<string, unknown>)[k] as number}</span>
        <button type="button" onClick={() => upd(k, Math.min(max, (form as Record<string, unknown>)[k] as number + 1))} className="w-8 h-8 rounded-lg bg-white/5 text-gray-300 hover:bg-white/10 flex items-center justify-center text-lg">+</button>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white font-bold text-lg">Add New Property</h2>
          <p className="text-gray-500 text-sm font-mono">{propertyId}</p>
        </div>
        <button onClick={() => { localStorage.setItem(DRAFT_KEY, JSON.stringify(form)); toast.success('Draft saved'); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-gray-400 text-sm hover:bg-white/5 transition-all">
          <Save className="w-3.5 h-3.5" /> Save Draft
        </button>
      </div>

      {/* Progress */}
      <div className="bg-[#111827] border border-white/5 rounded-2xl p-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-1 shrink-0">
              <button onClick={() => i < step && setStep(i)} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${i === step ? 'bg-[#C9A84C] text-[#0A0F1E]' : i < step ? 'text-emerald-400' : 'text-gray-500'}`}>
                {i < step ? <Check className="w-3 h-3" /> : <span>{i + 1}</span>}
                <span className="hidden sm:inline">{s}</span>
              </button>
              {i < STEPS.length - 1 && <div className={`w-4 h-0.5 ${i < step ? 'bg-emerald-400' : 'bg-white/10'}`} />}
            </div>
          ))}
        </div>
        <div className="mt-3 h-1.5 bg-white/5 rounded-full">
          <div className="h-full bg-linear-to-r from-[#C9A84C] to-[#E2C87A] rounded-full transition-all duration-500" style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }} />
        </div>
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
          className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
          {/* Step 0 */}
          {step === 0 && (
            <>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Property Title *</label>
                <input value={form.title} onChange={e => upd('title', e.target.value)} placeholder="e.g. Luxurious 4-Bed Villa in DHA Phase 6" maxLength={100}
                  className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                <p className="text-gray-600 text-xs mt-0.5">{form.title.length}/100</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Property Type</label>
                  <select value={form.type} onChange={e => upd('type', e.target.value)} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm appearance-none focus:outline-none">
                    {['Apartment', 'House', 'Villa', 'Penthouse', 'Plot', 'Commercial', 'Office', 'Warehouse'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Listing Type</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[{ v: 'sale', l: 'Sale' }, { v: 'rent', l: 'Rent' }, { v: 'both', l: 'Both' }].map(({ v, l }) => (
                      <button key={v} onClick={() => upd('listingType', v)} className={`py-2 rounded-lg text-xs font-medium transition-all ${form.listingType === v ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>{l}</button>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Status</label>
                <div className="flex gap-2">
                  {['active', 'pending', 'draft'].map(s => (
                    <button key={s} onClick={() => upd('status', s)} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${form.status === s ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Description</label>
                <textarea value={form.description} onChange={e => upd('description', e.target.value)} rows={4} maxLength={2000} placeholder="Describe the property..."
                  className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50 resize-none" />
                <p className="text-gray-600 text-xs mt-0.5">{form.description.length}/2000</p>
              </div>
            </>
          )}

          {/* Step 1 — Location */}
          {step === 1 && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">City *</label>
                  <select value={form.city} onChange={e => { upd('city', e.target.value); upd('area', ''); }} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm appearance-none focus:outline-none">
                    {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Area / Sector *</label>
                  {AREAS[form.city] ? (
                    <select value={form.area} onChange={e => upd('area', e.target.value)} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm appearance-none focus:outline-none">
                      <option value="">Select area</option>
                      {AREAS[form.city].map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                  ) : (
                    <input value={form.area} onChange={e => upd('area', e.target.value)} placeholder="e.g. Phase 1" className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none" />
                  )}
                </div>
              </div>
              <Input label="Full Address" k="address" placeholder="Street number, block..." />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Latitude" k="lat" type="number" placeholder="24.86" />
                <Input label="Longitude" k="lng" type="number" placeholder="67.01" />
              </div>
            </>
          )}

          {/* Step 2 — Details */}
          {step === 2 && (
            <>
              <div className="grid grid-cols-3 gap-4">
                <CounterInput label="Bedrooms" k="bedrooms" />
                <CounterInput label="Bathrooms" k="bathrooms" min={1} />
                <CounterInput label="Parking" k="parking" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Input label="Total Area (sqft)" k="sqft" type="number" placeholder="2400" />
                  {form.sqft > 0 && <p className="text-gray-500 text-xs mt-0.5">≈ {sqftToMarla(form.sqft)} Marla / {sqftToKanal(form.sqft)} Kanal</p>}
                </div>
                <Input label="Covered Area (sqft)" k="coveredArea" type="number" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <Input label="Floor Number" k="floor" type="number" />
                <Input label="Total Floors" k="totalFloors" type="number" />
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Year Built</label>
                  <select value={form.yearBuilt} onChange={e => upd('yearBuilt', +e.target.value)} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm appearance-none focus:outline-none">
                    {Array.from({ length: 45 }, (_, i) => 2024 - i).map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Furnishing Status</label>
                <div className="flex gap-2">
                  {[{ v: 'unfurnished', l: 'Unfurnished' }, { v: 'semi-furnished', l: 'Semi-Furnished' }, { v: 'fully-furnished', l: 'Fully Furnished' }].map(({ v, l }) => (
                    <button key={v} onClick={() => upd('furnishing', v)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${form.furnishing === v ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>{l}</button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Step 3 — Pricing */}
          {step === 3 && (
            <>
              {(form.listingType === 'sale' || form.listingType === 'both') && <Input label="Sale Price (PKR) *" k="price" type="number" placeholder="25000000" />}
              {(form.listingType === 'rent' || form.listingType === 'both') && <Input label="Monthly Rent (PKR) *" k="rentPrice" type="number" placeholder="85000" />}
              {form.listingType !== 'sale' && <Input label="Security Deposit (PKR)" k="securityDeposit" type="number" />}
              <Input label="Monthly Maintenance Fee (PKR)" k="maintenanceFee" type="number" placeholder="Optional" />
              {form.sqft > 0 && form.price > 0 && <p className="text-gray-400 text-sm">Price per sqft: <span className="text-[#C9A84C] font-semibold">PKR {Math.round(form.price / form.sqft).toLocaleString()}</span></p>}
              <div className="flex flex-col gap-3">
                {[
                  { k: 'priceNegotiable', l: 'Price Negotiable' },
                  { k: 'isFeatured', l: 'Mark as Featured (shown on homepage)' },
                ].map(({ k, l }) => (
                  <label key={k} className="flex items-center gap-3 cursor-pointer">
                    <div onClick={() => upd(k, !(form as Record<string, unknown>)[k])}
                      className={`w-10 h-6 rounded-full transition-all relative ${(form as Record<string, unknown>)[k] ? 'bg-[#C9A84C]' : 'bg-white/10'}`}>
                      <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all`} style={{ left: (form as Record<string, unknown>)[k] ? '22px' : '2px' }} />
                    </div>
                    <span className="text-gray-300 text-sm">{l}</span>
                  </label>
                ))}
              </div>
            </>
          )}

          {/* Step 4 — Features */}
          {step === 4 && (
            <div className="space-y-5">
              {Object.entries(FEATURES_GROUPS).map(([cat, feats]) => (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-[#C9A84C] text-xs uppercase tracking-wider font-semibold">{cat}</h4>
                    <button onClick={() => {
                      const allSelected = feats.every(f => form.features.includes(f));
                      upd('features', allSelected ? form.features.filter(f => !feats.includes(f)) : [...new Set([...form.features, ...feats])]);
                    }} className="text-gray-500 text-[10px] hover:text-[#C9A84C]">Select All</button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {feats.map(f => (
                      <button key={f} onClick={() => toggleFeature(f)}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-left transition-all ${form.features.includes(f) ? 'bg-[#C9A84C]/10 border border-[#C9A84C]/30 text-[#C9A84C]' : 'bg-white/3 border border-white/5 text-gray-400 hover:bg-white/5'}`}>
                        <div className={`w-3 h-3 rounded border flex items-center justify-center shrink-0 ${form.features.includes(f) ? 'bg-[#C9A84C] border-[#C9A84C]' : 'border-gray-600'}`}>
                          {form.features.includes(f) && <Check className="w-2 h-2 text-[#0A0F1E]" />}
                        </div>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Step 5 — Media & Agent */}
          {step === 5 && (
            <>
              <div>
                <label className="text-gray-400 text-xs mb-2 block">Property Photos (select from suggestions)</label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {DEMO_IMAGES.map(url => (
                    <button key={url} onClick={() => { upd('images', form.images.includes(url) ? form.images.filter(i => i !== url) : [...form.images, url]); }}
                      className={`relative rounded-xl overflow-hidden h-20 border-2 transition-all ${form.images.includes(url) ? 'border-[#C9A84C]' : 'border-white/10 opacity-60 hover:opacity-100'}`}>
                      <img src={url} alt="" className="object-cover w-full h-full" />
                      {form.images.includes(url) && <div className="absolute inset-0 bg-[#C9A84C]/20 flex items-center justify-center"><Check className="w-5 h-5 text-white" /></div>}
                    </button>
                  ))}
                </div>
                <p className="text-gray-500 text-xs">{form.images.length} image{form.images.length !== 1 ? 's' : ''} selected</p>
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Video Tour URL</label>
                <input value={form.videoUrl} onChange={e => upd('videoUrl', e.target.value)} placeholder="https://youtube.com/watch?v=..."
                  className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Assign Agent</label>
                <select value={form.agentId} onChange={e => upd('agentId', e.target.value)} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm appearance-none focus:outline-none">
                  <option value="">Select agent</option>
                  {allAgents.map(a => <option key={a.id} value={a.id}>{a.name} — {a.agency}</option>)}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Internal Notes (not shown publicly)</label>
                <textarea value={form.internalNotes} onChange={e => upd('internalNotes', e.target.value)} rows={2} placeholder="Admin notes..."
                  className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50 resize-none" />
              </div>

              {/* Final Review */}
              <div className="bg-white/3 border border-white/5 rounded-xl p-4">
                <h4 className="text-white font-semibold text-sm mb-3">Final Review</h4>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { l: 'ID', v: propertyId },
                    { l: 'Title', v: form.title || '—' },
                    { l: 'Type', v: `${form.type} · ${form.listingType}` },
                    { l: 'City', v: form.city },
                    { l: 'Beds/Baths', v: `${form.bedrooms}/${form.bathrooms}` },
                    { l: 'Area', v: form.sqft > 0 ? `${form.sqft} sqft` : '—' },
                    { l: 'Price', v: form.price > 0 ? `PKR ${form.price.toLocaleString()}` : '—' },
                    { l: 'Features', v: `${form.features.length}` },
                    { l: 'Images', v: `${form.images.length}` },
                  ].map(({ l, v }) => (
                    <div key={l} className="flex justify-between">
                      <span className="text-gray-500">{l}</span>
                      <span className="text-gray-200 font-medium">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Nav */}
      <div className="flex justify-between">
        <button disabled={step === 0} onClick={() => setStep(s => s - 1)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 text-gray-400 text-sm disabled:opacity-30 hover:bg-white/5 transition-all">
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>
        {step < STEPS.length - 1 ? (
          <button onClick={() => setStep(s => s + 1)}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-linear-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-xl transition-all">
            Next <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button onClick={handlePublish}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-linear-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-xl transition-all">
            <Check className="w-4 h-4" /> Publish Property
          </button>
        )}
      </div>
    </div>
  );
}
