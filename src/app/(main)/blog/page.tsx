'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Clock, Eye, ArrowRight } from 'lucide-react';
import { BLOG_POSTS } from '@/lib/seedData';
import { formatDate } from '@/lib/utils';

const CATEGORIES = ['All', 'Market Trends', 'Investment Tips', 'Area Guides', 'Legal', 'Renovation', 'Expat Guide'];

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const filtered = activeCategory === 'All' ? BLOG_POSTS : BLOG_POSTS.filter(p => p.category === activeCategory);
  const featured = BLOG_POSTS[0];
  const rest = filtered.slice(1);

  return (
    <div className="min-h-screen bg-[#0A0F1E] pt-16">
      {/* Hero */}
      <div className="bg-[#0D1320] border-b border-white/5 py-16 px-4 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-[#C9A84C] text-sm uppercase tracking-widest font-semibold mb-3">Market Intelligence</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
            Property Market Insights
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">Expert analysis, investment tips, and area guides for Pakistan&apos;s real estate market</p>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Category filter */}
        <div className="flex gap-2 mb-10 flex-wrap">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${activeCategory === cat ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'border border-white/10 text-gray-400 hover:border-[#C9A84C]/40 hover:text-[#C9A84C]'}`}>
              {cat}
            </button>
          ))}
        </div>

        {/* Featured Post */}
        {activeCategory === 'All' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
            <Link href={`/blog/${featured.slug}`} className="group grid grid-cols-1 md:grid-cols-2 bg-[#111827] border border-white/5 rounded-2xl overflow-hidden hover:border-[#C9A84C]/20 transition-all">
              <div className="relative h-64 md:h-auto">
                <Image src={featured.thumbnail} alt={featured.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-7 flex flex-col justify-center">
                <span className="text-xs font-bold uppercase tracking-wider text-[#C9A84C] bg-[#C9A84C]/10 px-3 py-1 rounded-full inline-block mb-4 w-fit">{featured.category}</span>
                <h2 className="text-2xl font-bold text-white mb-3 group-hover:text-[#C9A84C] transition-colors" style={{ fontFamily: "'Playfair Display', serif" }}>{featured.title}</h2>
                <p className="text-gray-400 text-sm leading-relaxed mb-5 line-clamp-3">{featured.excerpt}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#C9A84C]/20 flex items-center justify-center text-[#C9A84C] font-bold text-sm">{featured.author.name[0]}</div>
                    <div>
                      <p className="text-white text-sm font-medium">{featured.author.name}</p>
                      <p className="text-gray-500 text-xs">{formatDate(featured.publishedAt)}</p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 text-gray-500 text-xs"><Clock className="w-3.5 h-3.5" />{featured.readTime} min</span>
                </div>
              </div>
            </Link>
          </motion.div>
        )}

        {/* Post grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {(activeCategory === 'All' ? rest : filtered).map((post, i) => (
            <motion.div key={post.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="group bg-[#111827] border border-white/5 rounded-2xl overflow-hidden hover:border-[#C9A84C]/20 transition-all">
              <div className="relative h-44">
                <Image src={post.thumbnail} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                <span className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider text-[#0A0F1E] bg-[#C9A84C] px-2.5 py-1 rounded-full">{post.category}</span>
              </div>
              <div className="p-5">
                <Link href={`/blog/${post.slug}`}>
                  <h3 className="text-white font-semibold leading-snug mb-3 hover:text-[#C9A84C] transition-colors line-clamp-2">{post.title}</h3>
                </Link>
                <p className="text-gray-400 text-sm line-clamp-2 mb-4">{post.excerpt}</p>
                <div className="flex items-center justify-between pt-3 border-t border-white/5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#C9A84C]/20 text-[#C9A84C] text-[10px] font-bold flex items-center justify-center">{post.author.name[0]}</div>
                    <span className="text-gray-500 text-xs">{post.author.name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-600 text-xs">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{post.readTime}m</span>
                    <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{post.views.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
