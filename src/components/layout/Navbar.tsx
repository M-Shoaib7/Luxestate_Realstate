'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Menu, X, Heart, GitCompare, User, ChevronDown, Search } from 'lucide-react';
import { useSaved } from '@/hooks/useSaved';
import { useCompare } from '@/hooks/useCompare';

const NAV_LINKS = [
  { label: 'Buy', href: '/properties?listingType=sale' },
  { label: 'Rent', href: '/properties?listingType=rent' },
  { label: 'Commercial', href: '/properties?type=Commercial' },
  { label: 'New Projects', href: '/properties?type=newprojects' },
  { label: 'Agents', href: '/agents' },
  { label: 'Blog', href: '/blog' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { count: savedCount } = useSaved();
  const { count: compareCount } = useCompare();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const isHome = pathname === '/';
  const navBg = (!isHome || scrolled)
    ? 'bg-[#0A0F1E]/95 backdrop-blur-xl border-b border-white/5 shadow-2xl'
    : 'bg-transparent';

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${navBg}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-18">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#C9A84C] to-[#E2C87A] flex items-center justify-center shadow-lg">
                <Home className="w-4 h-4 text-[#0A0F1E]" strokeWidth={2.5} />
              </div>
              <span style={{ fontFamily: "'Playfair Display', serif" }} className="text-xl font-700 text-white tracking-tight">
                Lux<span className="text-[#C9A84C]">Estate</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map(link => {
                const active = pathname.startsWith(link.href.split('?')[0]) && link.href !== '/';
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={`relative px-4 py-2 text-sm font-medium transition-colors duration-200 rounded-lg
                      ${active ? 'text-[#C9A84C]' : 'text-gray-300 hover:text-white hover:bg-white/5'}`}
                  >
                    {link.label}
                    {active && (
                      <motion.div layoutId="nav-indicator"
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#C9A84C]"
                      />
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              {/* Compare */}
              <Link href="/compare" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-colors text-sm">
                <GitCompare className="w-4 h-4" />
                <span className="hidden md:inline">Compare</span>
                {compareCount > 0 && (
                  <span className="bg-blue-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">{compareCount}</span>
                )}
              </Link>

              {/* Saved */}
              <Link href="/saved" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-colors text-sm">
                <Heart className="w-4 h-4" />
                <span className="hidden md:inline">Saved</span>
                {savedCount > 0 && (
                  <span className="bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">{savedCount}</span>
                )}
              </Link>

              {/* Sign In */}
              <Link href="/dashboard/login" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-colors text-sm">
                <User className="w-4 h-4" />
                <span>Sign In</span>
              </Link>

              {/* List Property CTA */}
              <Link
                href="/list-property"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E] hover:shadow-lg hover:shadow-[#C9A84C]/20 transition-all duration-200"
              >
                List Property
              </Link>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-[#0A0F1E]/98 backdrop-blur-xl pt-16 overflow-y-auto"
          >
            <div className="px-6 py-8 space-y-2">
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link
                    href={link.href}
                    className="flex items-center justify-between py-4 px-4 rounded-xl text-lg font-medium text-gray-200 hover:text-white hover:bg-white/5 transition-colors border-b border-white/5"
                  >
                    {link.label}
                    <ChevronDown className="w-4 h-4 -rotate-90 text-gray-500" />
                  </Link>
                </motion.div>
              ))}
              <div className="pt-6 flex flex-col gap-3">
                <Link href="/saved" className="flex items-center gap-3 py-3 px-4 rounded-xl text-gray-300 hover:text-white bg-white/5">
                  <Heart className="w-5 h-5" /> Saved Properties
                  {savedCount > 0 && <span className="ml-auto bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{savedCount}</span>}
                </Link>
                <Link href="/compare" className="flex items-center gap-3 py-3 px-4 rounded-xl text-gray-300 hover:text-white bg-white/5">
                  <GitCompare className="w-5 h-5" /> Compare
                  {compareCount > 0 && <span className="ml-auto bg-blue-500 text-white text-xs px-2 py-0.5 rounded-full">{compareCount}</span>}
                </Link>
                <Link href="/dashboard/login" className="flex items-center gap-3 py-3 px-4 rounded-xl text-gray-300 hover:text-white bg-white/5">
                  <User className="w-5 h-5" /> Sign In
                </Link>
                <Link href="/list-property" className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold bg-gradient-to-r from-[#C9A84C] to-[#E2C87A] text-[#0A0F1E]">
                  List Your Property
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
