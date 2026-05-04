'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Check, ChevronRight, ChevronLeft, Upload, Plus, X } from 'lucide-react';
import { useProperties } from '@/hooks/useProperties';
import { Property } from '@/lib/types';
import { generateId, sqftToMarla, sqftToKanal } from '@/lib/utils';
import toast from 'react-hot-toast';

const STEPS = ['Listing Type', 'Details', 'Features', 'Pricing & Media', 'Review'];
const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Peshawar', 'Quetta', 'Multan', 'Sialkot', 'Hyderabad'];
const FEATURES_LIST = [
  'Marble Flooring', 'Modern Kitchen', 'Built-in Wardrobes', 'Central AC', 'Walk-in Closet', 'Home Theater',
  'Swimming Pool', 'Private Garden', 'BBQ Area', 'Rooftop Terrace', 'Balcony',
  '24/7 Security', 'CCTV Cameras', 'Elevator', 'Generator Backup', 'Solar Panels', 'Gym', 'Community Club', 'Kids Play Area', 'Mosque',
  'School (within 1km)', 'Hospital', 'Shopping Mall', 'Park', 'Public Transport',
];

const DEMO_IMAGES = [
  'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop',
];

export default function ListPropertyPage() {
  const router = useRouter();
  const { addProperty } = useProperties();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    listingType: 'sale' as 'sale' | 'rent' | 'both',
    category: 'Residential',
    type: 'Apartment' as Property['type'],
    title: '',
    city: 'Karachi',
    area: '',
    address: '',
    bedrooms: 0,
    bathrooms: 1,
    parking: 1,
    sqft: 0,
    yearBuilt: 2020,
    floor: 0,
    totalFloors: 0,
    furnishing: 'unfurnished' as Property['furnishing'],
    features: [] as string[],
    additionalFeatures: '',
    price: 0,
    rentPrice: 0,
    priceNegotiable: false,
    images: [] as string[],
    videoUrl: '',
    contactName: '',
    contactPhone: '',
    contactEmail: '',
  });

  const upd = (key: string, val: unknown) => setForm(f => ({ ...f, [key]: val }));
  const toggleFeature = (f: string) => upd('features', form.features.includes(f) ? form.features.filter(x => x !== f) : [...form.features, f]);

  const handleSubmit = async () => {
    if (!form.title || !form.price || form.images.length < 1) {
      toast.error('Please fill all required fields and add at least one image');
      return;
    }
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1200));

    const property: Property = {
      id: generateId(),
      title: form.title,
      description: `${form.type} for ${form.listingType} in ${form.area}, ${form.city}. Contact ${form.contactName} for details.`,
      type: form.type,
      listingType: form.listingType,
      status: 'pending',
      price: form.listingType === 'rent' ? form.rentPrice : form.price,
      rentPrice: form.listingType !== 'sale' ? form.rentPrice : undefined,
      priceNegotiable: form.priceNegotiable,
      pricePerSqft: form.sqft > 0 ? Math.round(form.price / form.sqft) : undefined,
      area: { sqft: form.sqft, marla: sqftToMarla(form.sqft), kanal: sqftToKanal(form.sqft) },
      bedrooms: form.bedrooms,
      bathrooms: form.bathrooms,
      parking: form.parking,
      yearBuilt: form.yearBuilt,
      furnishing: form.furnishing,
      floor: form.floor || undefined,
      totalFloors: form.totalFloors || undefined,
      location: {
        address: form.address,
        area: form.area,
        city: form.city,
        province: 'Pakistan',
        coordinates: { lat: 30.5, lng: 69.3 },
      },
      features: form.features,
      images: form.images.length > 0 ? form.images : [DEMO_IMAGES[0]],
      agentId: 'AGT-001',
      isFeatured: false,
      views: 0,
      saves: 0,
      listedAt: new Date().toISOString().split('T')[0],
      priceHistory: [{ date: new Date().toISOString().slice(0, 7), price: form.price }],
    };

    addProperty(property);
    setSubmitting(false);
    toast.success('Listing submitted! Pending review by our team.');
    router.push('/properties');
  };

  const canGoNext = () => {
    if (step === 0) return form.listingType && form.type;
    if (step === 1) return form.title && form.city;
    if (step === 3) return (form.listingType === 'rent' ? form.rentPrice > 0 : form.price > 0);
    if (step === 4) return form.contactName && form.contactPhone;
    return true;
  };

  return (
    <div className="min-h-screen bg-[#0A0F1E] pt-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>List Your Property</h1>
          <p className="text-gray-400">Reach thousands of verified buyers and tenants</p>
        </div>

        {/* Progress */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-3">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/10 text-gray-500'}`}>
                  {i < step ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 ${i < step ? 'bg-emerald-500' : 'bg-white/10'} hidden sm:block`} style={{ width: '40px' }} />}
              </div>
            ))}
          </div>
          <div className="w-full bg-white/10 h-1.5 rounded-full">
            <motion.div className="h-full bg-gradient-to-r from-[#C9A84C] to-[#E2C87A] rounded-full" style={{ width: `${((step) / (STEPS.length - 1)) * 100}%` }} />
          </div>
          <p className="text-center text-[#C9A84C] text-sm font-medium mt-2">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            className="bg-[#111827] border border-white/5 rounded-2xl p-6 sm:p-8">

            {/* Step 0 — Listing Type */}
            {step === 0 && (
              <div className="space-y-6">
                <div>
                  <label className="text-white font-semibold mb-3 block">Listing Type</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[{ v: 'sale', l: 'For Sale' }, { v: 'rent', l: 'For Rent' }, { v: 'both', l: 'Sale & Rent' }].map(({ v, l }) => (
                      <button key={v} onClick={() => upd('listingType', v)}
                        className={`py-4 rounded-xl border text-sm font-semibold transition-all ${form.listingType === v ? 'border-[#C9A84C] bg-[#C9A84C]/10 text-[#C9A84C]' : 'border-white/10 text-gray-400 hover:border-white/20'}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-white font-semibold mb-3 block">Property Type</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {['Apartment', 'House', 'Villa', 'Penthouse', 'Plot', 'Commercial', 'Office', 'Warehouse'].map(t => (
                      <button key={t} onClick={() => upd('type', t)}
                        className={`py-2.5 rounded-xl text-sm font-medium transition-all ${form.type === t ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10'}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 1 — Details */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Property Title *</label>
                  <input value={form.title} onChange={e => upd('title', e.target.value)} placeholder="e.g. Luxurious 3-Bedroom Apartment in DHA"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-gray-400 text-sm mb-1 block">City *</label>
                    <select value={form.city} onChange={e => upd('city', e.target.value)}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-200 appearance-none focus:outline-none focus:border-[#C9A84C]/50">
                      {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm mb-1 block">Area/Sector</label>
                    <input value={form.area} onChange={e => upd('area', e.target.value)} placeholder="e.g. DHA Phase 6"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                  </div>
                </div>
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Full Address</label>
                  <input value={form.address} onChange={e => upd('address', e.target.value)} placeholder="Street number, block, sector..."
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Bedrooms', key: 'bedrooms', min: 0, max: 10 },
                    { label: 'Bathrooms', key: 'bathrooms', min: 1, max: 10 },
                    { label: 'Parking', key: 'parking', min: 0, max: 10 },
                  ].map(({ label, key, min, max }) => (
                    <div key={key}>
                      <label className="text-gray-400 text-sm mb-1 block">{label}</label>
                      <div className="flex items-center gap-2">
                        <button onClick={() => upd(key, Math.max(min, (form[key as keyof typeof form] as number) - 1))} className="w-8 h-8 rounded-lg bg-white/5 text-gray-300 hover:bg-white/10 flex items-center justify-center">-</button>
                        <span className="text-white font-semibold text-center w-8">{form[key as keyof typeof form] as number}</span>
                        <button onClick={() => upd(key, Math.min(max, (form[key as keyof typeof form] as number) + 1))} className="w-8 h-8 rounded-lg bg-white/5 text-gray-300 hover:bg-white/10 flex items-center justify-center">+</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-gray-400 text-sm mb-1 block">Total Area (sqft)</label>
                    <input type="number" value={form.sqft || ''} onChange={e => upd('sqft', +e.target.value)} placeholder="e.g. 2400"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                    {form.sqft > 0 && <p className="text-gray-500 text-xs mt-1">≈ {sqftToMarla(form.sqft)} Marla / {sqftToKanal(form.sqft)} Kanal</p>}
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm mb-1 block">Furnishing</label>
                    <select value={form.furnishing} onChange={e => upd('furnishing', e.target.value)}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-200 appearance-none focus:outline-none focus:border-[#C9A84C]/50">
                      <option value="unfurnished">Unfurnished</option>
                      <option value="semi-furnished">Semi-Furnished</option>
                      <option value="fully-furnished">Fully Furnished</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2 — Features */}
            {step === 2 && (
              <div>
                <p className="text-gray-400 text-sm mb-4">Select all features that apply to your property</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {FEATURES_LIST.map(f => (
                    <button key={f} onClick={() => toggleFeature(f)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-left transition-all border ${form.features.includes(f) ? 'border-[#C9A84C] bg-[#C9A84C]/10 text-[#C9A84C]' : 'border-white/10 text-gray-400 hover:border-white/20 hover:text-white'}`}>
                      <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center flex-shrink-0 ${form.features.includes(f) ? 'bg-[#C9A84C] border-[#C9A84C]' : 'border-gray-600'}`}>
                        {form.features.includes(f) && <Check className="w-2 h-2 text-[#0A0F1E]" />}
                      </div>
                      {f}
                    </button>
                  ))}
                </div>
                <p className="text-gray-500 text-xs mt-4">{form.features.length} features selected</p>
              </div>
            )}

            {/* Step 3 — Pricing & Media */}
            {step === 3 && (
              <div className="space-y-5">
                {(form.listingType === 'sale' || form.listingType === 'both') && (
                  <div>
                    <label className="text-gray-400 text-sm mb-1 block">{form.listingType === 'both' ? 'Sale Price' : 'Price'} (PKR) *</label>
                    <input type="number" value={form.price || ''} onChange={e => upd('price', +e.target.value)} placeholder="e.g. 25000000"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                  </div>
                )}
                {(form.listingType === 'rent' || form.listingType === 'both') && (
                  <div>
                    <label className="text-gray-400 text-sm mb-1 block">Monthly Rent (PKR) *</label>
                    <input type="number" value={form.rentPrice || ''} onChange={e => upd('rentPrice', +e.target.value)} placeholder="e.g. 85000"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                  </div>
                )}

                <label className="flex items-center gap-3 cursor-pointer">
                  <div onClick={() => upd('priceNegotiable', !form.priceNegotiable)}
                    className={`w-10 h-6 rounded-full transition-all relative ${form.priceNegotiable ? 'bg-[#C9A84C]' : 'bg-white/10'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${form.priceNegotiable ? 'left-5' : 'left-1'}`} />
                  </div>
                  <span className="text-gray-300 text-sm">Price Negotiable</span>
                </label>

                {/* Images */}
                <div>
                  <label className="text-gray-400 text-sm mb-2 block">Property Photos</label>
                  <p className="text-gray-600 text-xs mb-3">Click to add suggested images (demo)</p>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mb-3">
                    {DEMO_IMAGES.map(url => (
                      <button key={url} onClick={() => { if (!form.images.includes(url)) upd('images', [...form.images, url]); }}
                        className={`relative rounded-xl overflow-hidden h-16 border-2 transition-all ${form.images.includes(url) ? 'border-[#C9A84C] opacity-100' : 'border-white/10 opacity-60 hover:opacity-100'}`}>
                        <img src={url} alt="" className="object-cover w-full h-full" />
                        {form.images.includes(url) && <div className="absolute inset-0 bg-[#C9A84C]/30 flex items-center justify-center"><Check className="w-4 h-4 text-white" /></div>}
                      </button>
                    ))}
                  </div>
                  {form.images.length > 0 && <p className="text-[#C9A84C] text-xs">{form.images.length} image{form.images.length !== 1 ? 's' : ''} selected</p>}
                </div>

                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Video Tour URL (YouTube/Vimeo)</label>
                  <input value={form.videoUrl} onChange={e => upd('videoUrl', e.target.value)} placeholder="https://youtube.com/..."
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                </div>
              </div>
            )}

            {/* Step 4 — Contact & Review */}
            {step === 4 && (
              <div className="space-y-5">
                <h3 className="text-white font-semibold mb-2">Contact Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-gray-400 text-sm mb-1 block">Your Name *</label>
                    <input value={form.contactName} onChange={e => upd('contactName', e.target.value)} placeholder="Full Name"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                  </div>
                  <div>
                    <label className="text-gray-400 text-sm mb-1 block">Phone *</label>
                    <input value={form.contactPhone} onChange={e => upd('contactPhone', e.target.value)} placeholder="+92-300-..."
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                  </div>
                </div>
                <div>
                  <label className="text-gray-400 text-sm mb-1 block">Email</label>
                  <input type="email" value={form.contactEmail} onChange={e => upd('contactEmail', e.target.value)} placeholder="your@email.com"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
                </div>

                {/* Summary */}
                <div className="bg-white/3 border border-white/5 rounded-xl p-4 mt-4">
                  <h4 className="text-white font-semibold text-sm mb-3">Listing Summary</h4>
                  <div className="space-y-2 text-sm">
                    {[
                      { l: 'Type', v: `${form.type} · ${form.listingType.toUpperCase()}` },
                      { l: 'Title', v: form.title || '—' },
                      { l: 'Location', v: form.area ? `${form.area}, ${form.city}` : form.city },
                      { l: 'Beds/Baths', v: `${form.bedrooms} bed / ${form.bathrooms} bath` },
                      { l: 'Area', v: form.sqft > 0 ? `${form.sqft.toLocaleString()} sqft` : '—' },
                      { l: 'Price', v: form.price > 0 ? `PKR ${form.price.toLocaleString()}` : '—' },
                      { l: 'Features', v: `${form.features.length} selected` },
                      { l: 'Images', v: `${form.images.length} attached` },
                    ].map(({ l, v }) => (
                      <div key={l} className="flex justify-between">
                        <span className="text-gray-500">{l}</span>
                        <span className="text-gray-200 font-medium text-right max-w-[60%]">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Nav buttons */}
        <div className="flex justify-between mt-6">
          <button disabled={step === 0} onClick={() => setStep(s => s - 1)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 text-gray-400 text-sm disabled:opacity-30 hover:bg-white/5 transition-all">
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>
          {step < STEPS.length - 1 ? (
            <button disabled={!canGoNext()} onClick={() => setStep(s => s + 1)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm disabled:opacity-50 hover:shadow-xl transition-all">
              Continue <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={submitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm disabled:opacity-60 hover:shadow-xl transition-all">
              {submitting ? 'Submitting...' : 'Submit Listing'}
              {!submitting && <Check className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
