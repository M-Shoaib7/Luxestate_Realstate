'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, User, Lock, Eye, EyeOff, Shield, Bell, Key } from 'lucide-react';
import { useDashboardAuth } from '@/hooks/useDashboardAuth';
import toast from 'react-hot-toast';

const STORAGE_KEY = 'luxestate_profile';

interface Profile {
  name: string;
  email: string;
  phone: string;
  avatar: string;
  role: string;
  bio: string;
  notifyNewEnquiry: boolean;
  notifyNewBooking: boolean;
  notifyNewProperty: boolean;
}

const DEFAULT_PROFILE: Profile = {
  name: 'Admin',
  email: 'admin@luxestate.pk',
  phone: '+92-300-0000000',
  avatar: '',
  role: 'Super Admin',
  bio: 'Platform administrator for LuxEstate real estate portal.',
  notifyNewEnquiry: true,
  notifyNewBooking: true,
  notifyNewProperty: false,
};

export default function ProfilePage() {
  const { session } = useDashboardAuth();
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setProfile(JSON.parse(stored));
      else if (session) setProfile(p => ({ ...p, name: session.name || p.name, email: session.email || p.email }));
    } catch {}
  }, [session]);

  const upd = (k: keyof Profile, v: unknown) => setProfile(p => ({ ...p, [k]: v }));

  const handleSaveProfile = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    toast.success('Profile updated');
  };

  const handleChangePassword = () => {
    if (!passwords.current) { toast.error('Enter current password'); return; }
    if (passwords.newPass.length < 8) { toast.error('New password must be at least 8 characters'); return; }
    if (passwords.newPass !== passwords.confirm) { toast.error('Passwords do not match'); return; }
    setPasswords({ current: '', newPass: '', confirm: '' });
    toast.success('Password changed successfully');
  };

  const DEMO_AVATARS = [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=200&h=200&fit=crop',
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#C9A84C] to-[#E2C87A] flex items-center justify-center text-[#0A0F1E] text-2xl font-bold overflow-hidden">
          {profile.avatar ? <img src={profile.avatar} alt="" className="w-full h-full object-cover" /> : profile.name[0].toUpperCase()}
        </div>
        <div>
          <h2 className="text-white font-bold text-lg">{profile.name}</h2>
          <p className="text-gray-500 text-sm">{profile.role} · {profile.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1">
        {[{ id: 'profile', label: 'Profile', icon: User }, { id: 'security', label: 'Security', icon: Lock }, { id: 'notifications', label: 'Notifications', icon: Bell }].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all ${activeTab === tab.id ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
            <tab.icon className="w-3.5 h-3.5" /> {tab.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
          <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3">Profile Information</h3>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Full Name</label>
              <input value={profile.name} onChange={e => upd('name', e.target.value)}
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#C9A84C]/50" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Role</label>
              <input value={profile.role} onChange={e => upd('role', e.target.value)}
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#C9A84C]/50" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Email</label>
              <input type="email" value={profile.email} onChange={e => upd('email', e.target.value)}
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#C9A84C]/50" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Phone</label>
              <input value={profile.phone} onChange={e => upd('phone', e.target.value)}
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#C9A84C]/50" />
            </div>
          </div>

          <div>
            <label className="text-gray-400 text-xs mb-1 block">Bio</label>
            <textarea value={profile.bio} onChange={e => upd('bio', e.target.value)} rows={2}
              className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#C9A84C]/50 resize-none" />
          </div>

          <div>
            <label className="text-gray-400 text-xs mb-2 block">Profile Photo</label>
            <div className="flex gap-2 mb-2">
              {DEMO_AVATARS.map(url => (
                <button key={url} onClick={() => upd('avatar', profile.avatar === url ? '' : url)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${profile.avatar === url ? 'border-[#C9A84C]' : 'border-white/10 opacity-60 hover:opacity-100'}`}>
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
            <input value={profile.avatar} onChange={e => upd('avatar', e.target.value)} placeholder="Or paste avatar URL..."
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white text-xs placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
          </div>

          <div className="flex justify-end">
            <button onClick={handleSaveProfile}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-lg transition-all">
              <Save className="w-3.5 h-3.5" /> Save Profile
            </button>
          </div>
        </motion.div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="space-y-4">
          <div className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
            <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3 flex items-center gap-2">
              <Key className="w-4 h-4 text-[#C9A84C]" /> Change Password
            </h3>
            {[
              { label: 'Current Password', k: 'current' as const, show: showPasswords.current, toggle: () => setShowPasswords(p => ({ ...p, current: !p.current })) },
              { label: 'New Password', k: 'newPass' as const, show: showPasswords.new, toggle: () => setShowPasswords(p => ({ ...p, new: !p.new })) },
              { label: 'Confirm New Password', k: 'confirm' as const, show: showPasswords.confirm, toggle: () => setShowPasswords(p => ({ ...p, confirm: !p.confirm })) },
            ].map(({ label, k, show, toggle }) => (
              <div key={k}>
                <label className="text-gray-400 text-xs mb-1 block">{label}</label>
                <div className="relative">
                  <input type={show ? 'text' : 'password'} value={passwords[k]} onChange={e => setPasswords(p => ({ ...p, [k]: e.target.value }))}
                    className="w-full px-3 pr-10 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-[#C9A84C]/50" />
                  <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ))}
            {passwords.newPass && (
              <div className="flex items-center gap-2">
                <div className={`h-1 flex-1 rounded-full ${passwords.newPass.length >= 8 ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-xs text-gray-500">{passwords.newPass.length < 8 ? 'Too short' : 'Strong'}</span>
              </div>
            )}
            <div className="flex justify-end">
              <button onClick={handleChangePassword}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-lg transition-all">
                <Lock className="w-3.5 h-3.5" /> Update Password
              </button>
            </div>
          </div>

          <div className="bg-[#111827] border border-white/5 rounded-2xl p-6">
            <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3 flex items-center gap-2 mb-4">
              <Shield className="w-4 h-4 text-green-400" /> Session Info
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-gray-500">Current Session</span>
                <span className="text-green-400 font-medium">Active</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-gray-500">Logged in as</span>
                <span className="text-gray-300">{session?.email || profile.email}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-500">Role</span>
                <span className="text-[#C9A84C]">{profile.role}</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-[#111827] border border-white/5 rounded-2xl p-6 space-y-4">
          <h3 className="text-white font-semibold text-sm border-b border-white/5 pb-3">Email Notifications</h3>
          {[
            { k: 'notifyNewEnquiry' as keyof Profile, label: 'New Enquiry Received', desc: 'Get notified when a visitor submits an enquiry' },
            { k: 'notifyNewBooking' as keyof Profile, label: 'New Viewing Request', desc: 'Get notified when a property viewing is booked' },
            { k: 'notifyNewProperty' as keyof Profile, label: 'New Property Submitted', desc: 'Get notified when a new property is submitted for review' },
          ].map(({ k, label, desc }) => (
            <div key={k} className="flex items-start justify-between gap-4 py-3 border-b border-white/5 last:border-0">
              <div>
                <p className="text-white text-sm font-medium">{label}</p>
                <p className="text-gray-500 text-xs mt-0.5">{desc}</p>
              </div>
              <div onClick={() => upd(k, !profile[k])}
                className={`w-10 h-6 rounded-full transition-all relative cursor-pointer flex-shrink-0 ${profile[k] ? 'bg-[#C9A84C]' : 'bg-white/10'}`}>
                <div className="w-4 h-4 rounded-full bg-white absolute top-1 transition-all" style={{ left: profile[k] ? '22px' : '2px' }} />
              </div>
            </div>
          ))}
          <div className="flex justify-end pt-2">
            <button onClick={handleSaveProfile}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-lg transition-all">
              <Save className="w-3.5 h-3.5" /> Save Preferences
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
