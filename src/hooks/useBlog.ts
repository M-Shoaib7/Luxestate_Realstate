'use client';
import { useState, useEffect, useCallback } from 'react';
import { BlogPost } from '@/lib/types';
import { BLOG_POSTS } from '@/lib/seedData';

const STORAGE_KEY = 'luxestate_blog';

function getBlog(): BlogPost[] {
  if (typeof window === 'undefined') return BLOG_POSTS;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  localStorage.setItem(STORAGE_KEY, JSON.stringify(BLOG_POSTS));
  return BLOG_POSTS;
}

function saveBlog(posts: BlogPost[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

export function useBlog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setPosts(getBlog());
    setLoading(false);
  }, []);

  const addPost = useCallback((post: BlogPost) => {
    const updated = [...posts, post];
    setPosts(updated);
    saveBlog(updated);
  }, [posts]);

  const updatePost = useCallback((id: string, updates: Partial<BlogPost>) => {
    const updated = posts.map(p => p.id === id ? { ...p, ...updates } : p);
    setPosts(updated);
    saveBlog(updated);
  }, [posts]);

  const deletePost = useCallback((id: string) => {
    const updated = posts.filter(p => p.id !== id);
    setPosts(updated);
    saveBlog(updated);
  }, [posts]);

  const getBySlug = useCallback((slug: string) => posts.find(p => p.slug === slug), [posts]);

  return { posts, loading, addPost, updatePost, deletePost, getBySlug };
}
