'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Save, UserPlus } from 'lucide-react';
import { useAgents } from '@/hooks/useAgents';
import { Agent } from '@/lib/types';
import toast from 'react-hot-toast';

const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Peshawar', 'Quetta', 'Multan', 'Sialkot', 'Hyderabad'];
const SPECIALIZATIONS = ['Luxury', 'Residential', 'Commercial', 'Rental', 'New Projects', 'Plots', 'Investment'];
const LANGUAGES = ['Urdu', 'English', 'Punjabi', 'Sindhi', 'Pashto', 'Balochi', 'French', 'Arabic'];
const CERTIFICATIONS = ['RERA Certified', 'CDA Approved Consultant', 'CFA Level 1', 'Pakistan Real Estate Certification', 'Luxury Marketing Council', 'Diplomatic Housing Specialist'];

const DEMO_AVATARS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop',
];

export default function AddAgentPage() {
  const router = useRouter();
  const { addAgent, allAgents } = useAgents();

  const [form, setForm] = useState({
    name: '', designation: 'Property Consultant', agency: 'LuxEstate Realty',
    city: 'Karachi', areas: [] as string[], specializations: [] as string[], languages: ['Urdu', 'English'],
    phone: '', email: '', whatsapp: '', bio: '',
    rating: 4.5, reviewCount: 0, propertiesListed: 0, dealsClosed: 0, yearsActive: 1,
    isVerified: false, certifications: [] as string[], avatar: '',
  });

  const upd = (k: string, v: unknown) => setForm(f => ({ ...f, [k]: v }));
  const toggle = (k: 'specializations' | 'languages' | 'certifications', val: string) =>
    upd(k, form[k].includes(val) ? form[k].filter(x => x !== val) : [...form[k], val]);

  const handleSubmit = () => {
    if (!form.name.trim()) { toast.error('Agent name is required'); return; }
    if (!form.phone.trim()) { toast.error('Phone number is required'); return; }
    if (!form.email.trim()) { toast.error('Email is required'); return; }

    const nextNum = allAgents.length + 1;
    const agent: Agent = {
      id: `AGT-${String(nextNum).padStart(3, '0')}`,
      name: form.name.trim(), designation: form.designation, agency: form.agency,
      city: form.city, areas: form.areas, specializations: form.specializations, languages: form.languages,
      phone: form.phone, email: form.email, whatsapp: form.whatsapp || form.phone, bio: form.bio,
      rating: form.rating, reviewCount: form.reviewCount, propertiesListed: form.propertiesListed,
      dealsClosed: form.dealsClosed, yearsActive: form.yearsActive,
      isVerified: form.isVerified, certifications: form.certifications,
      avatar: form.avatar || undefined,
      joinedAt: new Date().toISOString().split('T')[0],
    };
    addAgent(agent);
    toast.success('Agent added successfully!');
    router.push('/dashboard/agents');
  };

  const Input = ({ label, k, type = 'text', placeholder = '', required = false }: { label: string; k: string; type?: string; placeholder?: string; required?: boolean }) => (
    <div>
      <label className="text-gray-400 text-xs mb-1 block">{label}{required && <span className="text-red-400 ml-0.5">*</span>}</label>
      <input type={type} value={(form as Record<string, unknown>)[k] as string} onChange={e => upd(k, type === 'number' ? +e.target.value : e.target.value)} placeholder={placeholder}
        className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white font-bold text-lg">Add New Agent</h2>
          <p className="text-gray-500 text-sm">Register a new property consultant</p>
        </div>
        <button onClick={handleSubmit}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-lg transition-all">
          <UserPlus className="w-4 h-4" /> Add Agent
        </button>
      </div>

      {/* Personal Info */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
        <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3">Personal Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Full Name" k="name" placeholder="e.g. Zain ul Abideen" required />
          <Input label="Designation" k="designation" placeholder="e.g. Senior Property Consultant" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Agency / Company" k="agency" placeholder="e.g. LuxEstate Realty" />
          <div>
            <label className="text-gray-400 text-xs mb-1 block">City</label>
            <select value={form.city} onChange={e => upd('city', e.target.value)} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm appearance-none focus:outline-none">
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="text-gray-400 text-xs mb-1 block">Bio</label>
          <textarea value={form.bio} onChange={e => upd('bio', e.target.value)} rows={3} maxLength={500}
            placeholder="Write a brief professional bio..."
            className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50 resize-none" />
          <p className="text-gray-600 text-xs mt-0.5">{form.bio.length}/500</p>
        </div>
      </motion.div>

      {/* Contact */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
        <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3">Contact Details</h3>
        <div className="grid grid-cols-3 gap-4">
          <Input label="Phone" k="phone" placeholder="+92-300-1234567" required />
          <Input label="Email" k="email" type="email" placeholder="name@agency.pk" required />
          <Input label="WhatsApp" k="whatsapp" placeholder="+92-300-1234567" />
        </div>
      </motion.div>

      {/* Professional */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
        <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3">Professional Stats</h3>
        <div className="grid grid-cols-4 gap-4">
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Rating</label>
            <select value={form.rating} onChange={e => upd('rating', +e.target.value)} className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm appearance-none focus:outline-none">
              {[5, 4.9, 4.8, 4.7, 4.5, 4.0, 3.5].map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <Input label="Review Count" k="reviewCount" type="number" placeholder="0" />
          <Input label="Properties Listed" k="propertiesListed" type="number" placeholder="0" />
          <Input label="Deals Closed" k="dealsClosed" type="number" placeholder="0" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Years Active" k="yearsActive" type="number" placeholder="1" />
          <div className="flex items-end pb-0.5">
            <label className="flex items-center gap-3 cursor-pointer">
              <div onClick={() => upd('isVerified', !form.isVerified)}
                className={`w-10 h-6 rounded-full transition-all relative cursor-pointer ${form.isVerified ? 'bg-[#C9A84C]' : 'bg-white/10'}`}>
                <div className="w-4 h-4 rounded-full bg-white absolute top-1 transition-all" style={{ left: form.isVerified ? '22px' : '2px' }} />
              </div>
              <span className="text-gray-300 text-sm">Mark as Verified</span>
            </label>
          </div>
        </div>
      </motion.div>

      {/* Specializations */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
        <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3">Specializations & Languages</h3>
        <div>
          <label className="text-gray-400 text-xs mb-2 block">Specializations</label>
          <div className="flex flex-wrap gap-2">
            {SPECIALIZATIONS.map(s => (
              <button key={s} onClick={() => toggle('specializations', s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${form.specializations.includes(s) ? 'bg-[#C9A84C]/20 border border-[#C9A84C]/30 text-[#C9A84C]' : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/5'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-gray-400 text-xs mb-2 block">Languages</label>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map(l => (
              <button key={l} onClick={() => toggle('languages', l)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${form.languages.includes(l) ? 'bg-blue-500/20 border border-blue-500/30 text-blue-400' : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/5'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-gray-400 text-xs mb-2 block">Certifications</label>
          <div className="flex flex-wrap gap-2">
            {CERTIFICATIONS.map(c => (
              <button key={c} onClick={() => toggle('certifications', c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${form.certifications.includes(c) ? 'bg-green-500/20 border border-green-500/30 text-green-400' : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/5'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Avatar */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
        <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3">Profile Photo</h3>
        <div className="grid grid-cols-6 gap-2">
          {DEMO_AVATARS.map(url => (
            <button key={url} onClick={() => upd('avatar', form.avatar === url ? '' : url)}
              className={`relative rounded-xl overflow-hidden aspect-square border-2 transition-all ${form.avatar === url ? 'border-[#C9A84C]' : 'border-white/10 opacity-60 hover:opacity-100'}`}>
              <img src={url} alt="" className="object-cover w-full h-full" />
            </button>
          ))}
        </div>
        <Input label="Or paste avatar URL" k="avatar" placeholder="https://..." />
      </motion.div>

      {/* Submit */}
      <div className="flex justify-end">
        <button onClick={handleSubmit}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-lg transition-all">
          <Save className="w-4 h-4" /> Add Agent
        </button>
      </div>
    </div>
  );
}
