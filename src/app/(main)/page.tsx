'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useInView } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Search, ChevronDown, ArrowRight, Star, MapPin, TrendingUp, Shield, Users, Building2, Sparkles, Play, Home, Building, TreePine, Warehouse } from 'lucide-react';
import { useProperties } from '@/hooks/useProperties';
import { useAgents } from '@/hooks/useAgents';
import { BLOG_POSTS, PROJECTS } from '@/lib/seedData';
import PropertyCard from '@/components/property/PropertyCard';
import AgentCard from '@/components/agent/AgentCard';
import { formatPrice } from '@/lib/utils';

// Animated counter
function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const step = target / 60;
    let cur = 0;
    const timer = setInterval(() => {
      cur += step;
      if (cur >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(cur));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

const CITIES = [
  { name: 'Karachi', count: '1,247', image: 'https://images.unsplash.com/photo-1606914679737-ffd988b5f7c3?w=800&h=600&fit=crop', avgPrice: '₨12,500/sqft' },
  { name: 'Lahore', count: '989', image: 'https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?w=800&h=600&fit=crop', avgPrice: '₨9,800/sqft' },
  { name: 'Islamabad', count: '754', image: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=800&h=600&fit=crop', avgPrice: '₨11,200/sqft' },
  { name: 'Rawalpindi', count: '421', image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop', avgPrice: '₨7,400/sqft' },
  { name: 'Faisalabad', count: '382', image: 'https://images.unsplash.com/photo-1567521464027-f127ff144326?w=800&h=600&fit=crop', avgPrice: '₨5,200/sqft' },
  { name: 'Peshawar', count: '291', image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&h=600&fit=crop', avgPrice: '₨4,800/sqft' },
];

const PROPERTY_TYPES = [
  { label: 'Apartments', icon: Building2, count: '4,821', type: 'Apartment', image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&h=400&fit=crop' },
  { label: 'Houses & Villas', icon: Home, count: '3,247', type: 'House', image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&h=400&fit=crop' },
  { label: 'Commercial', icon: Building, count: '1,892', type: 'Commercial', image: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600&h=400&fit=crop' },
  { label: 'Plots & Land', icon: TreePine, count: '2,134', type: 'Plot', image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&h=400&fit=crop' },
  { label: 'New Projects', icon: Sparkles, count: '148', type: 'newprojects', image: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=600&h=400&fit=crop' },
  { label: 'Penthouses', icon: Warehouse, count: '312', type: 'Penthouse', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&h=400&fit=crop' },
];

const HOW_STEPS = [
  { n: '01', icon: Search, title: 'Search & Discover', desc: 'Browse thousands of verified listings with powerful filters. Explore by area, price, type, and amenities.' },
  { n: '02', icon: Users, title: 'Connect with Agent', desc: 'Schedule viewings instantly with our network of 450+ certified property agents across Pakistan.' },
  { n: '03', icon: Shield, title: 'Close the Deal', desc: 'Get expert guidance through every step — from offer to paperwork to keys in your hand.' },
];

const TESTIMONIALS = [
  { name: 'Asad Mirza', city: 'Karachi', type: 'Bought 4-Bed Villa, DHA', rating: 5, text: 'LuxEstate made finding our dream home effortless. The verified listings saved us so much time, and our agent Zain was absolutely exceptional throughout the process.' },
  { name: 'Noor Fatima', city: 'Lahore', type: 'Rented Apartment, Gulberg', rating: 5, text: 'Incredible platform! Found my perfect apartment in Gulberg within a week. The virtual tour feature was a game-changer as I was relocating from abroad.' },
  { name: 'Imtiaz Khan', city: 'Islamabad', type: 'Sold Commercial Plot, F-8', rating: 5, text: 'Sold my commercial plot at a great price within 3 weeks. The dashboard analytics showed me exactly how many serious buyers were viewing my listing.' },
  { name: 'Samina Akhtar', city: 'Karachi', type: 'Bought Apartment, Clifton', rating: 4, text: 'The mortgage calculator and price comparison tools helped me make a confident investment decision. Highly recommend LuxEstate to anyone buying property in Pakistan.' },
  { name: 'Tariq Butt', city: 'Lahore', type: 'Listed Villa, DHA Phase 5', rating: 5, text: 'Listed my villa and started getting serious inquiries within 48 hours. The quality of buyers on this platform is unmatched — no time wasters.' },
];

export default function HomePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'sale' | 'rent' | 'commercial' | 'new'>('sale');
  const [featuredTab, setFeaturedTab] = useState('all');
  const [searchCity, setSearchCity] = useState('');
  const [searchType, setSearchType] = useState('');
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const { properties: featuredProps } = useProperties({ isFeatured: true, status: 'active' });
  const { agents } = useAgents();

  useEffect(() => {
    const t = setInterval(() => setTestimonialIdx(i => (i + 1) % TESTIMONIALS.length), 5000);
    return () => clearInterval(t);
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (activeTab !== 'new') params.set('listingType', activeTab === 'commercial' ? 'sale' : activeTab);
    if (activeTab === 'commercial') params.set('type', 'Commercial');
    if (searchCity) params.set('city', searchCity);
    if (searchType) params.set('type', searchType);
    router.push(`/properties?${params.toString()}`);
  };

  const popularSearches = ['DHA Karachi', 'Gulberg Lahore', 'F-7 Islamabad', '2 Bed Apartment', 'Villa with Pool'];

  const filteredFeatured = featuredTab === 'all'
    ? featuredProps
    : featuredProps.filter(p =>
        featuredTab === 'sale' ? p.listingType === 'sale' :
        featuredTab === 'rent' ? p.listingType === 'rent' :
        p.listingType === 'both'
      );

  return (
    <div className="bg-[#0A0F1E]">

      {/* ─── HERO ─── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1920&h=1080&fit=crop"
            alt="Luxury residential area"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-b from-[#0A0F1E]/70 via-[#0A0F1E]/50 to-[#0A0F1E]" />
        </div>

        <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 text-center pt-24 pb-16">
          {/* Label */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#C9A84C]/30 bg-[#C9A84C]/10 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-[#C9A84C]" />
            <span className="text-[#C9A84C] text-xs font-semibold tracking-widest uppercase">Pakistan&apos;s #1 Premium Property Portal</span>
          </motion.div>

          {/* Heading */}
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white mb-5 leading-tight"
            style={{ fontFamily: "'Playfair Display', serif" }}>
            Discover Your
            <span className="block text-gold-gradient">Dream Home</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="text-gray-300 text-lg sm:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Explore thousands of verified properties across Pakistan&apos;s top cities — from cosy apartments to grand villas
          </motion.p>

          {/* Mega Search Bar */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="glass rounded-2xl p-5 max-w-4xl mx-auto shadow-2xl">
            {/* Tabs */}
            <div className="flex gap-1 mb-4 bg-white/5 p-1 rounded-xl">
              {[
                { key: 'sale', label: 'Buy' },
                { key: 'rent', label: 'Rent' },
                { key: 'commercial', label: 'Commercial' },
                { key: 'new', label: 'New Projects' },
              ].map(tab => (
                <button key={tab.key}
                  onClick={() => setActiveTab(tab.key as typeof activeTab)}
                  className={`flex-1 py-2 px-3 rounded-lg text-sm font-semibold transition-all ${activeTab === tab.key ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'text-gray-300 hover:text-white'}`}>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search fields */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select value={searchCity} onChange={e => setSearchCity(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm appearance-none focus:outline-none focus:border-[#C9A84C]/50">
                  <option value="">Any City</option>
                  {['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Peshawar', 'Quetta', 'Multan'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select value={searchType} onChange={e => setSearchType(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm appearance-none focus:outline-none focus:border-[#C9A84C]/50">
                  <option value="">Property Type</option>
                  {['Apartment', 'House', 'Villa', 'Penthouse', 'Plot', 'Commercial', 'Office', 'Warehouse'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <button onClick={handleSearch}
                className="flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-linear-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-xl hover:shadow-[#C9A84C]/25 transition-all duration-200">
                <Search className="w-4 h-4" />
                Search Properties
              </button>
            </div>

            {/* Popular searches */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-gray-500 text-xs">Popular:</span>
              {popularSearches.map(s => (
                <Link key={s} href={`/properties?search=${encodeURIComponent(s)}`}
                  className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-gray-300 text-xs hover:border-[#C9A84C]/40 hover:text-[#C9A84C] transition-colors">
                  {s}
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
            className="mt-16 flex flex-col items-center gap-2">
            <span className="text-gray-500 text-xs uppercase tracking-widest">Scroll to explore</span>
            <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>
              <ChevronDown className="w-5 h-5 text-gray-500" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ─── STATS STRIP ─── */}
      <section className="py-14 border-y border-white/5 bg-[#0D1320]">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[
              { target: 15000, suffix: '+', label: 'Properties Listed', icon: Building2 },
              { target: 8500, suffix: '+', label: 'Happy Families', icon: Users },
              { target: 450, suffix: '+', label: 'Verified Agents', icon: Shield },
              { target: 12, suffix: '', label: 'Major Cities', icon: MapPin },
            ].map(({ target, suffix, label, icon: Icon }) => (
              <motion.div key={label}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-[#C9A84C]/10 flex items-center justify-center mb-1">
                  <Icon className="w-5 h-5 text-[#C9A84C]" />
                </div>
                <p className="text-3xl lg:text-4xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
                  <AnimatedCounter target={target} suffix={suffix} />
                </p>
                <p className="text-gray-400 text-sm">{label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PROPERTY TYPES ─── */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-12">
            <p className="text-[#C9A84C] text-sm uppercase tracking-widest font-semibold mb-3">Browse by Category</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
              Find What You&apos;re Looking For
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {PROPERTY_TYPES.map(({ label, icon: Icon, count, type, image }, i) => (
              <motion.div key={label}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.07 }}>
                <Link href={`/properties?type=${type}`}
                  className="group relative block rounded-2xl overflow-hidden h-40 cursor-pointer">
                  <Image src={image} alt={label} fill className="object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent group-hover:from-black/70 transition-all" />
                  <div className="absolute inset-0 border border-white/0 group-hover:border-[#C9A84C]/40 rounded-2xl transition-all" />
                  <div className="absolute bottom-0 left-0 right-0 p-3 text-center">
                    <Icon className="w-5 h-5 text-[#C9A84C] mx-auto mb-1.5" />
                    <p className="text-white font-semibold text-sm leading-tight">{label}</p>
                    <p className="text-gray-400 text-[10px] mt-0.5">{count} listings</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FEATURED PROPERTIES ─── */}
      <section className="py-20 px-4 bg-[#0D1320]">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="flex items-center justify-between mb-10 flex-wrap gap-4">
            <div>
              <p className="text-[#C9A84C] text-sm uppercase tracking-widest font-semibold mb-2">Hand-Picked For You</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
                Featured Properties
              </h2>
            </div>
            <Link href="/properties?isFeatured=true" className="flex items-center gap-2 text-[#C9A84C] hover:text-[#E2C87A] transition-colors text-sm font-semibold">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          {/* Filter tabs */}
          <div className="flex gap-2 mb-8 flex-wrap">
            {[
              { key: 'all', label: 'All' },
              { key: 'sale', label: 'For Sale' },
              { key: 'rent', label: 'For Rent' },
              { key: 'both', label: 'New Launch' },
            ].map(tab => (
              <button key={tab.key}
                onClick={() => setFeaturedTab(tab.key)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${featuredTab === tab.key ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'border border-white/10 text-gray-400 hover:border-[#C9A84C]/40 hover:text-[#C9A84C]'}`}>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFeatured.slice(0, 6).map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
                <PropertyCard property={p} />
              </motion.div>
            ))}
          </div>

          {filteredFeatured.length === 0 && (
            <p className="text-center text-gray-500 py-12">No featured properties in this category yet.</p>
          )}

          <div className="text-center mt-10">
            <Link href="/properties"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl border border-[#C9A84C]/30 text-[#C9A84C] hover:bg-[#C9A84C] hover:text-[#0A0F1E] font-semibold transition-all duration-200">
              Load More Properties <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ─── CITY EXPLORER ─── */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-12">
            <p className="text-[#C9A84C] text-sm uppercase tracking-widest font-semibold mb-3">Explore Nationwide</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
              Find Properties by City
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {CITIES.map(({ name, count, image, avgPrice }, i) => (
              <motion.div key={name}
                initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className={i === 0 ? 'md:col-span-2 row-span-2' : ''}>
                <Link href={`/properties?city=${name}`}
                  className="group relative block rounded-2xl overflow-hidden h-44 md:h-full min-h-44 cursor-pointer">
                  <Image src={image} alt={name} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-white font-bold text-xl" style={{ fontFamily: "'Playfair Display', serif" }}>{name}</h3>
                    <p className="text-gray-300 text-sm">{count} properties</p>
                    <p className="text-[#C9A84C] text-xs mt-1">Avg. {avgPrice}</p>
                  </div>
                  <div className="absolute inset-0 border-2 border-transparent group-hover:border-[#C9A84C]/40 rounded-2xl transition-all" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="py-20 px-4 bg-[#0D1320]">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-14">
            <p className="text-[#C9A84C] text-sm uppercase tracking-widest font-semibold mb-3">Simple Process</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>
              Buy or Rent in 3 Simple Steps
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-1/3 right-1/3 h-px bg-linear-to-r from-transparent via-[#C9A84C]/40 to-transparent" />
            {HOW_STEPS.map(({ n, icon: Icon, title, desc }, i) => (
              <motion.div key={n}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                className="flex flex-col items-center text-center p-6 rounded-2xl bg-white/3 border border-white/5 hover:border-[#C9A84C]/20 transition-all">
                <div className="relative mb-5">
                  <div className="w-16 h-16 rounded-2xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center">
                    <Icon className="w-7 h-7 text-[#C9A84C]" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#C9A84C] text-[#0A0F1E] text-xs font-bold flex items-center justify-center">{n.slice(-1)}</span>
                </div>
                <h3 className="text-white font-bold text-lg mb-3">{title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── NEW PROJECTS ─── */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="flex items-center justify-between mb-10 flex-wrap gap-4">
            <div>
              <p className="text-[#C9A84C] text-sm uppercase tracking-widest font-semibold mb-2">New Developments</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>New Launch Projects</h2>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROJECTS.slice(0, 3).map((proj, i) => (
              <motion.div key={proj.id}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="group bg-[#111827] border border-white/5 rounded-2xl overflow-hidden hover:border-[#C9A84C]/20 transition-all duration-300">
                <div className="relative h-48">
                  <Image src={proj.image} alt={proj.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent" />
                  <div className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider
                    ${proj.status === 'new-launch' ? 'bg-emerald-500 text-white' : proj.status === 'pre-launch' ? 'bg-blue-500 text-white' : 'bg-amber-500 text-[#0A0F1E]'}`}>
                    {proj.status.replace('-', ' ')}
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-white font-bold text-lg mb-1">{proj.name}</h3>
                  <p className="text-[#C9A84C] text-xs font-medium mb-2">{proj.developer}</p>
                  <p className="text-gray-400 text-sm flex items-center gap-1 mb-3"><MapPin className="w-3.5 h-3.5" />{proj.location}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-xs">Starting from</p>
                      <p className="text-white font-bold">{formatPrice(proj.startingPrice)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-500 text-xs">Completion</p>
                      <p className="text-white font-medium text-sm">{proj.completionDate}</p>
                    </div>
                  </div>
                  <button className="w-full mt-4 py-2.5 rounded-xl border border-[#C9A84C]/30 text-[#C9A84C] text-sm font-semibold hover:bg-[#C9A84C] hover:text-[#0A0F1E] transition-all">
                    Register Interest
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TOP AGENTS ─── */}
      <section className="py-20 px-4 bg-[#0D1320]">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="flex items-center justify-between mb-10 flex-wrap gap-4">
            <div>
              <p className="text-[#C9A84C] text-sm uppercase tracking-widest font-semibold mb-2">Expert Team</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>Our Top Performing Agents</h2>
            </div>
            <Link href="/agents" className="flex items-center gap-2 text-[#C9A84C] hover:text-[#E2C87A] transition-colors text-sm font-semibold">
              View All Agents <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {agents.slice(0, 4).map((agent, i) => (
              <motion.div key={agent.id}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <AgentCard agent={agent} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-12">
            <p className="text-[#C9A84C] text-sm uppercase tracking-widest font-semibold mb-3">Client Stories</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>What Our Clients Say</h2>
          </motion.div>

          <div className="relative">
            <motion.div key={testimonialIdx}
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
              className="bg-[#111827] border border-white/5 rounded-2xl p-8 text-center">
              <div className="flex justify-center gap-1 mb-4">
                {[1, 2, 3, 4, 5].map(s => (
                  <Star key={s} className={`w-4 h-4 ${s <= TESTIMONIALS[testimonialIdx].rating ? 'text-[#C9A84C] fill-[#C9A84C]' : 'text-gray-600'}`} />
                ))}
              </div>
              <p className="text-gray-200 text-lg leading-relaxed mb-6 italic">&ldquo;{TESTIMONIALS[testimonialIdx].text}&rdquo;</p>
              <div className="flex flex-col items-center gap-1">
                <p className="text-white font-semibold">{TESTIMONIALS[testimonialIdx].name}</p>
                <p className="text-gray-400 text-sm">{TESTIMONIALS[testimonialIdx].city} · {TESTIMONIALS[testimonialIdx].type}</p>
              </div>
            </motion.div>

            <div className="flex justify-center gap-2 mt-5">
              {TESTIMONIALS.map((_, i) => (
                <button key={i} onClick={() => setTestimonialIdx(i)}
                  className={`w-2 h-2 rounded-full transition-all ${i === testimonialIdx ? 'bg-[#C9A84C] w-5' : 'bg-white/20'}`} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── BLOG SECTION ─── */}
      <section className="py-20 px-4 bg-[#0D1320]">
        <div className="max-w-7xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="flex items-center justify-between mb-10 flex-wrap gap-4">
            <div>
              <p className="text-[#C9A84C] text-sm uppercase tracking-widest font-semibold mb-2">Stay Informed</p>
              <h2 className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: "'Playfair Display', serif" }}>Property Market Insights</h2>
            </div>
            <Link href="/blog" className="flex items-center gap-2 text-[#C9A84C] hover:text-[#E2C87A] text-sm font-semibold">
              View All Posts <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BLOG_POSTS.slice(0, 3).map((post, i) => (
              <motion.div key={post.id}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="group bg-[#111827] border border-white/5 rounded-2xl overflow-hidden hover:border-[#C9A84C]/20 transition-all">
                <div className="relative h-44">
                  <Image src={post.thumbnail} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                  <span className="absolute top-3 left-3 bg-[#C9A84C] text-[#0A0F1E] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">{post.category}</span>
                </div>
                <div className="p-5">
                  <Link href={`/blog/${post.slug}`}>
                    <h3 className="text-white font-semibold leading-snug mb-3 hover:text-[#C9A84C] transition-colors line-clamp-2">{post.title}</h3>
                  </Link>
                  <p className="text-gray-400 text-sm line-clamp-2 mb-4">{post.excerpt}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-[#C9A84C]/20 flex items-center justify-center text-[#C9A84C] text-[10px] font-bold">
                        {post.author.name[0]}
                      </div>
                      <span className="text-gray-500 text-xs">{post.author.name}</span>
                    </div>
                    <span className="text-gray-600 text-xs">{post.readTime} min read</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── NEWSLETTER CTA ─── */}
      <section className="py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0">
          <Image src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1920&h=600&fit=crop" alt="Luxury home" fill className="object-cover" />
          <div className="absolute inset-0 bg-[#0A0F1E]/85" />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="w-14 h-14 rounded-2xl bg-[#C9A84C]/20 border border-[#C9A84C]/30 flex items-center justify-center mx-auto mb-5">
              <TrendingUp className="w-7 h-7 text-[#C9A84C]" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>Stay Ahead of the Market</h2>
            <p className="text-gray-300 mb-2">Join 50,000+ property seekers getting weekly market updates</p>
            <p className="text-gray-500 text-sm mb-8">Market trends · New listings · Investment opportunities · Area guides</p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input type="email" placeholder="Your email address"
                className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:border-[#C9A84C]/50 text-sm" />
              <button className="px-6 py-3 rounded-xl bg-linear-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-xl hover:shadow-[#C9A84C]/20 transition-all whitespace-nowrap">
                Subscribe Free
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
