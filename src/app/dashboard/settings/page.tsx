'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Globe, Phone, Mail, MapPin, BarChart2, Star } from 'lucide-react';
import { SiteSettings } from '@/lib/types';
import toast from 'react-hot-toast';

const FacebookIcon = () => <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>;
const InstagramIcon = () => <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>;
const LinkedinIcon = () => <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>;
const YoutubeIcon = () => <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M23.495 6.205a3.007 3.007 0 00-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 00.527 6.205a31.247 31.247 0 00-.522 5.805 31.247 31.247 0 00.522 5.783 3.007 3.007 0 002.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 002.088-2.088 31.247 31.247 0 00.5-5.783 31.247 31.247 0 00-.5-5.805zM9.609 15.601V8.408l6.264 3.602z"/></svg>;

const STORAGE_KEY = 'luxestate_settings';

const DEFAULT_SETTINGS: SiteSettings = {
  siteName: 'LuxEstate',
  tagline: "Pakistan's Premier Luxury Real Estate Platform",
  contactEmail: 'info@luxestate.pk',
  contactPhone: '+92-21-111-589-786',
  whatsapp: '+92-300-1234567',
  address: 'Suite 1401, The Forum, Clifton, Karachi, Pakistan',
  socialFacebook: 'https://facebook.com/luxestate',
  socialInstagram: 'https://instagram.com/luxestate',
  socialLinkedIn: 'https://linkedin.com/company/luxestate',
  socialYoutube: 'https://youtube.com/@luxestate',
  heroHeading: 'Find Your Dream Property in Pakistan',
  heroSubheading: 'Explore thousands of premium properties across Karachi, Lahore, Islamabad and beyond.',
  featuredPropertyIds: [],
  statsProperties: 2500,
  statsFamilies: 1800,
  statsAgents: 120,
  statsCities: 15,
  metaTitle: 'LuxEstate — Luxury Real Estate Pakistan',
  metaDescription: 'Buy, sell and rent premium properties across Pakistan. Trusted by thousands of families.',
  analyticsId: '',
};

function loadSettings(): SiteSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
  } catch {}
  return DEFAULT_SETTINGS;
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState('general');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  const upd = (k: keyof SiteSettings, v: unknown) => setSettings(s => ({ ...s, [k]: v }));

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setSaved(true);
    toast.success('Settings saved successfully');
    setTimeout(() => setSaved(false), 2000);
  };

  const TABS = [
    { id: 'general', label: 'General' },
    { id: 'contact', label: 'Contact' },
    { id: 'social', label: 'Social Media' },
    { id: 'homepage', label: 'Homepage' },
    { id: 'seo', label: 'SEO & Analytics' },
  ];

  const Input = ({ label, k, type = 'text', placeholder = '' }: { label: string; k: keyof SiteSettings; type?: string; placeholder?: string }) => (
    <div>
      <label className="text-gray-400 text-xs mb-1 block">{label}</label>
      <input type={type} value={settings[k] as string} onChange={e => upd(k, e.target.value)} placeholder={placeholder}
        className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
    </div>
  );

  const NumberInput = ({ label, k, icon: Icon }: { label: string; k: keyof SiteSettings; icon: React.ElementType }) => (
    <div className="bg-white/3 border border-white/5 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-4 h-4 text-[#C9A84C]" />
        <label className="text-gray-400 text-xs">{label}</label>
      </div>
      <input type="number" value={settings[k] as number} onChange={e => upd(k, +e.target.value)}
        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-lg font-bold focus:outline-none focus:border-[#C9A84C]/50" />
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-white font-bold text-lg">Site Settings</h2>
          <p className="text-gray-500 text-sm">Configure your platform settings</p>
        </div>
        <button onClick={handleSave}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all ${saved ? 'bg-green-500 text-white' : 'bg-linear-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] hover:shadow-lg'}`}>
          <Save className="w-3.5 h-3.5" /> {saved ? 'Saved!' : 'Save Settings'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 flex-wrap">
        {TABS.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${activeTab === tab.id ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* General */}
      {activeTab === 'general' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
          <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3">General Settings</h3>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Site Name" k="siteName" placeholder="LuxEstate" />
            <Input label="Tagline" k="tagline" placeholder="Tagline shown in header" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Hero Heading</label>
              <textarea value={settings.heroHeading} onChange={e => upd('heroHeading', e.target.value)} rows={2}
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50 resize-none" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Hero Subheading</label>
              <textarea value={settings.heroSubheading} onChange={e => upd('heroSubheading', e.target.value)} rows={2}
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50 resize-none" />
            </div>
          </div>
        </motion.div>
      )}

      {/* Contact */}
      {activeTab === 'contact' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
          <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3">Contact Information</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600 mt-4" style={{ top: '2.3rem' }} />
              <label className="text-gray-400 text-xs mb-1 block">Contact Email</label>
              <input type="email" value={settings.contactEmail} onChange={e => upd('contactEmail', e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#C9A84C]/50" />
            </div>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600 mt-4" style={{ top: '2.3rem' }} />
              <label className="text-gray-400 text-xs mb-1 block">Phone</label>
              <input value={settings.contactPhone} onChange={e => upd('contactPhone', e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#C9A84C]/50" />
            </div>
          </div>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600 mt-4" style={{ top: '2.3rem' }} />
            <label className="text-gray-400 text-xs mb-1 block">WhatsApp Number</label>
            <input value={settings.whatsapp} onChange={e => upd('whatsapp', e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#C9A84C]/50" />
          </div>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600 mt-4" style={{ top: '2.3rem' }} />
            <label className="text-gray-400 text-xs mb-1 block">Office Address</label>
            <input value={settings.address} onChange={e => upd('address', e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#C9A84C]/50" />
          </div>
        </motion.div>
      )}

      {/* Social */}
      {activeTab === 'social' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
          <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3">Social Media Links</h3>
          {[
            { label: 'Facebook', k: 'socialFacebook' as keyof SiteSettings, icon: FacebookIcon, color: '#1877F2' },
            { label: 'Instagram', k: 'socialInstagram' as keyof SiteSettings, icon: InstagramIcon, color: '#E4405F' },
            { label: 'LinkedIn', k: 'socialLinkedIn' as keyof SiteSettings, icon: LinkedinIcon, color: '#0A66C2' },
            { label: 'YouTube', k: 'socialYoutube' as keyof SiteSettings, icon: YoutubeIcon, color: '#FF0000' },
          ].map(({ label, k, icon: Icon, color }) => (
            <div key={k} className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: `${color}15`, color }}>
                <Icon />
              </div>
              <div className="flex-1">
                <label className="text-gray-400 text-xs mb-1 block">{label}</label>
                <input value={settings[k] as string} onChange={e => upd(k, e.target.value)} placeholder={`https://${label.toLowerCase()}.com/luxestate`}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Homepage Stats */}
      {activeTab === 'homepage' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
          <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3">Homepage Stats Counter</h3>
          <p className="text-gray-500 text-xs">These numbers appear in the stats section on the homepage.</p>
          <div className="grid grid-cols-2 gap-4">
            <NumberInput label="Properties Listed" k="statsProperties" icon={Globe} />
            <NumberInput label="Families Served" k="statsFamilies" icon={Star} />
            <NumberInput label="Active Agents" k="statsAgents" icon={Star} />
            <NumberInput label="Cities Covered" k="statsCities" icon={MapPin} />
          </div>
        </motion.div>
      )}

      {/* SEO */}
      {activeTab === 'seo' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
          <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3">SEO & Analytics</h3>
          <Input label="Meta Title" k="metaTitle" placeholder="LuxEstate — Luxury Real Estate Pakistan" />
          <div>
            <label className="text-gray-400 text-xs mb-1 block">Meta Description</label>
            <textarea value={settings.metaDescription} onChange={e => upd('metaDescription', e.target.value)} rows={3} maxLength={160}
              className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50 resize-none" />
            <p className="text-gray-600 text-xs mt-0.5">{settings.metaDescription.length}/160</p>
          </div>
          <div className="flex items-start gap-3 bg-blue-500/5 border border-blue-500/20 rounded-xl p-4">
            <BarChart2 className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
            <div className="flex-1">
              <label className="text-gray-300 text-xs mb-1 block">Google Analytics ID</label>
              <input value={settings.analyticsId} onChange={e => upd('analyticsId', e.target.value)} placeholder="G-XXXXXXXXXX"
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm placeholder-gray-600 focus:outline-none focus:border-blue-400/50" />
              <p className="text-gray-600 text-xs mt-1">Leave blank to disable analytics tracking.</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Save Button */}
      <div className="flex justify-end">
        <button onClick={handleSave}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all ${saved ? 'bg-green-500 text-white' : 'bg-linear-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] hover:shadow-lg'}`}>
          <Save className="w-4 h-4" /> {saved ? 'Saved!' : 'Save All Settings'}
        </button>
      </div>
    </div>
  );
}
