'use client';
import { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Plus, Search, Trash2, Edit, Eye, ChevronDown, FileText, Globe, EyeOff } from 'lucide-react';
import { useBlog } from '@/hooks/useBlog';
import { BlogPost } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

const CATEGORIES = ['all', 'Market Trends', 'Investment Tips', 'Area Guides', 'Legal', 'Renovation', 'Expat Guide'];

export default function BlogDashboardPage() {
  const { posts, updatePost, deletePost, addPost } = useBlog();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', excerpt: '', category: 'Market Trends' as BlogPost['category'], content: '', tags: '', status: 'draft' as BlogPost['status'] });

  const filtered = useMemo(() => {
    let result = [...posts].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(p => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }
    if (catFilter !== 'all') result = result.filter(p => p.category === catFilter);
    if (statusFilter !== 'all') result = result.filter(p => p.status === statusFilter);
    return result;
  }, [posts, search, catFilter, statusFilter]);

  const handleDelete = (id: string) => {
    deletePost(id);
    setDeleteConfirm(null);
    toast.success('Post deleted');
  };

  const toggleStatus = (id: string, current: BlogPost['status']) => {
    const next = current === 'published' ? 'draft' : 'published';
    updatePost(id, { status: next });
    toast.success(next === 'published' ? 'Post published' : 'Post moved to draft');
  };

  const handleAddPost = () => {
    if (!newPost.title.trim()) { toast.error('Title is required'); return; }
    const post: BlogPost = {
      id: `POST-${Date.now()}`,
      slug: newPost.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: newPost.title,
      excerpt: newPost.excerpt,
      content: newPost.content || newPost.excerpt,
      category: newPost.category,
      thumbnail: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&h=500&fit=crop',
      author: { name: 'Admin', designation: 'Editor' },
      tags: newPost.tags.split(',').map(t => t.trim()).filter(Boolean),
      readTime: Math.ceil((newPost.content || newPost.excerpt).split(' ').length / 200) || 3,
      views: 0,
      status: newPost.status,
      publishedAt: new Date().toISOString(),
    };
    addPost(post);
    toast.success('Post created successfully');
    setShowAddForm(false);
    setNewPost({ title: '', excerpt: '', category: 'Market Trends', content: '', tags: '', status: 'draft' });
  };

  const counts = {
    all: posts.length,
    published: posts.filter(p => p.status === 'published').length,
    draft: posts.filter(p => p.status === 'draft').length,
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-white font-bold text-lg">Blog Posts</h2>
          <p className="text-gray-500 text-sm">{counts.published} published, {counts.draft} drafts</p>
        </div>
        <button onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-linear-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] font-bold text-sm hover:shadow-lg transition-all">
          <Plus className="w-4 h-4" /> New Post
        </button>
      </div>

      {/* Quick Add Form */}
      {showAddForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-[#111827] border border-[#C9A84C]/20 rounded-2xl p-5 space-y-4">
          <h3 className="text-white font-semibold text-sm">Quick Create Post</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-gray-400 text-xs mb-1 block">Title *</label>
              <input value={newPost.title} onChange={e => setNewPost(p => ({ ...p, title: e.target.value }))} placeholder="Post title..."
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Category</label>
              <select value={newPost.category} onChange={e => setNewPost(p => ({ ...p, category: e.target.value as BlogPost['category'] }))}
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm appearance-none focus:outline-none">
                {CATEGORIES.slice(1).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-gray-400 text-xs mb-1 block">Status</label>
              <div className="flex gap-2">
                {['draft', 'published'].map(s => (
                  <button key={s} onClick={() => setNewPost(p => ({ ...p, status: s as BlogPost['status'] }))}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium capitalize transition-all ${newPost.status === s ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div className="col-span-2">
              <label className="text-gray-400 text-xs mb-1 block">Excerpt</label>
              <textarea value={newPost.excerpt} onChange={e => setNewPost(p => ({ ...p, excerpt: e.target.value }))} rows={2} placeholder="Brief summary..."
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50 resize-none" />
            </div>
            <div className="col-span-2">
              <label className="text-gray-400 text-xs mb-1 block">Tags (comma-separated)</label>
              <input value={newPost.tags} onChange={e => setNewPost(p => ({ ...p, tags: e.target.value }))} placeholder="e.g. real estate, investment, DHA"
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowAddForm(false)} className="px-4 py-2 rounded-xl border border-white/10 text-gray-400 text-sm hover:bg-white/5 transition-all">Cancel</button>
            <button onClick={handleAddPost} className="px-4 py-2 rounded-xl bg-[#C9A84C] text-[#0A0F1E] font-bold text-sm hover:bg-[#E2C87A] transition-all">Create Post</button>
          </div>
        </motion.div>
      )}

      {/* Filters */}
      <div className="bg-[#111827] border border-white/5 rounded-2xl p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search posts..."
            className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-gray-200 text-sm placeholder-gray-600 focus:outline-none focus:border-[#C9A84C]/50" />
        </div>
        <div className="relative">
          <select value={catFilter} onChange={e => setCatFilter(e.target.value)}
            className="pl-3 pr-8 py-2 bg-white/5 border border-white/10 rounded-xl text-gray-300 text-sm appearance-none focus:outline-none">
            {CATEGORIES.map(c => <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>)}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
        </div>
        <div className="flex gap-1">
          {['all', 'published', 'draft'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${statusFilter === s ? 'bg-[#C9A84C] text-[#0A0F1E]' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
              {s} {s !== 'all' && <span className="opacity-60">{counts[s as keyof typeof counts]}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Posts Table */}
      <div className="bg-[#111827] border border-white/5 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Post</th>
                <th>Category</th>
                <th>Author</th>
                <th>Status</th>
                <th>Views</th>
                <th>Published</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((post, i) => (
                <motion.tr key={post.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-white/5">
                        <Image src={post.thumbnail} alt={post.title} width={40} height={40} className="object-cover w-full h-full" />
                      </div>
                      <div>
                        <p className="text-white font-medium text-sm line-clamp-1 max-w-50">{post.title}</p>
                        <p className="text-gray-600 text-xs">{post.readTime} min read · {post.tags.slice(0, 2).join(', ')}</p>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-active text-[10px]">{post.category}</span></td>
                  <td className="text-gray-400 text-sm">{post.author.name}</td>
                  <td>
                    <button onClick={() => toggleStatus(post.id, post.status)}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-all ${post.status === 'published' ? 'bg-green-500/20 text-green-400 border border-green-500/20' : 'bg-gray-500/20 text-gray-400 border border-gray-500/20'}`}>
                      {post.status === 'published' ? <Globe className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      {post.status}
                    </button>
                  </td>
                  <td className="text-gray-400 text-sm">{post.views.toLocaleString()}</td>
                  <td className="text-gray-500 text-xs">{formatDate(post.publishedAt)}</td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <Link href={`/blog/${post.slug}`} target="_blank" className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-white transition-all">
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <button className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-[#C9A84C] transition-all">
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setDeleteConfirm(post.id)} className="p-1.5 rounded-lg bg-white/5 text-gray-400 hover:text-red-400 transition-all">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="py-12 text-center">
            <FileText className="w-10 h-10 text-gray-700 mx-auto mb-3" />
            <p className="text-gray-500">No posts found.</p>
          </div>
        )}
      </div>

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDeleteConfirm(null)} />
          <div className="relative bg-[#111827] border border-white/10 rounded-2xl p-6 max-w-sm w-full z-10">
            <h3 className="text-white font-bold text-lg mb-2">Delete Post?</h3>
            <p className="text-gray-400 text-sm mb-2">{posts.find(p => p.id === deleteConfirm)?.title}</p>
            <p className="text-red-400 text-sm mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 rounded-xl border border-white/10 text-gray-400 text-sm hover:bg-white/5 transition-all">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm!)} className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-semibold text-sm hover:bg-red-600 transition-all">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
