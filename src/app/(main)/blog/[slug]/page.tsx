'use client';
import { use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Clock, Eye, ArrowLeft, Tag, Share2 } from 'lucide-react';
import { BLOG_POSTS } from '@/lib/seedData';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

interface PageProps { params: Promise<{ slug: string }> }

export default function BlogPostPage({ params }: PageProps) {
  const { slug } = use(params);
  const post = BLOG_POSTS.find(p => p.slug === slug);
  const related = BLOG_POSTS.filter(p => p.slug !== slug).slice(0, 3);

  if (!post) return (
    <div className="min-h-screen bg-[#0A0F1E] flex items-center justify-center pt-16">
      <div className="text-center">
        <h1 className="text-2xl text-white font-bold mb-4">Post Not Found</h1>
        <Link href="/blog" className="px-6 py-2.5 rounded-xl bg-[#C9A84C] text-[#0A0F1E] font-bold">Back to Blog</Link>
      </div>
    </div>
  );

  const paragraphs = post.content.split('\n\n').filter(Boolean);

  return (
    <div className="min-h-screen bg-[#0A0F1E] pt-16">
      {/* Hero */}
      <div className="relative h-72 sm:h-96">
        <Image src={post.thumbnail} alt={post.title} fill className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1E]/40 to-[#0A0F1E]/90" />
        <div className="absolute bottom-6 left-0 right-0 max-w-3xl mx-auto px-4">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0A0F1E] bg-[#C9A84C] px-3 py-1 rounded-full">{post.category}</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-3" style={{ fontFamily: "'Playfair Display', serif" }}>{post.title}</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        {/* Meta */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#C9A84C]/20 flex items-center justify-center text-[#C9A84C] font-bold">{post.author.name[0]}</div>
            <div>
              <p className="text-white font-semibold text-sm">{post.author.name}</p>
              <p className="text-gray-500 text-xs">{post.author.designation}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-gray-500 text-xs">
            <span>{formatDate(post.publishedAt)}</span>
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{post.readTime} min read</span>
            <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{post.views.toLocaleString()}</span>
            <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); }}
              className="flex items-center gap-1 hover:text-[#C9A84C] transition-colors">
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="prose prose-invert prose-sm max-w-none text-gray-300 leading-relaxed space-y-4">
          {paragraphs.map((para, i) => {
            if (para.startsWith('## ')) return <h2 key={i} className="text-xl font-bold text-white mt-8 mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>{para.slice(3)}</h2>;
            if (para.startsWith('**')) return <p key={i} className="font-semibold text-white">{para.replace(/\*\*/g, '')}</p>;
            return <p key={i} className="text-gray-300 leading-relaxed">{para}</p>;
          })}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-white/5">
          <Tag className="w-4 h-4 text-gray-500 mt-0.5" />
          {post.tags.map(tag => (
            <span key={tag} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-gray-400 text-xs hover:text-[#C9A84C] hover:border-[#C9A84C]/30 transition-colors cursor-pointer">{tag}</span>
          ))}
        </div>

        {/* Back + Related */}
        <div className="mt-12">
          <Link href="/blog" className="flex items-center gap-2 text-gray-400 hover:text-[#C9A84C] transition-colors text-sm mb-8">
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </Link>

          <h3 className="text-white font-bold text-xl mb-5" style={{ fontFamily: "'Playfair Display', serif" }}>Related Posts</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map(p => (
              <Link key={p.id} href={`/blog/${p.slug}`} className="group block bg-[#111827] border border-white/5 rounded-xl overflow-hidden hover:border-[#C9A84C]/20 transition-all">
                <div className="relative h-28">
                  <Image src={p.thumbnail} alt={p.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-3">
                  <p className="text-white text-sm font-medium line-clamp-2 group-hover:text-[#C9A84C] transition-colors">{p.title}</p>
                  <p className="text-gray-500 text-xs mt-1">{p.readTime} min read</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
