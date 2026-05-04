'use client';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Heart, GitCompare, MapPin, Bed, Bath, Square, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { Property } from '@/lib/types';
import { formatPrice, daysAgo } from '@/lib/utils';
import { useSaved } from '@/hooks/useSaved';
import { useCompare } from '@/hooks/useCompare';
import { useAgents } from '@/hooks/useAgents';
import toast from 'react-hot-toast';

interface PropertyCardProps {
  property: Property;
  variant?: 'grid' | 'list';
}

export default function PropertyCard({ property, variant = 'grid' }: PropertyCardProps) {
  const [imgIndex, setImgIndex] = useState(0);
  const { toggle: toggleSaved, isSaved } = useSaved();
  const { toggle: toggleCompare, isInCompare, canAdd } = useCompare();
  const { getById } = useAgents();
  const agent = getById(property.agentId);
  const saved = isSaved(property.id);
  const inCompare = isInCompare(property.id);
  const days = daysAgo(property.listedAt);

  const nextImg = (e: React.MouseEvent) => {
    e.preventDefault();
    setImgIndex(i => (i + 1) % property.images.length);
  };
  const prevImg = (e: React.MouseEvent) => {
    e.preventDefault();
    setImgIndex(i => (i - 1 + property.images.length) % property.images.length);
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!inCompare && !canAdd) {
      toast.error('You can compare up to 3 properties at a time');
      return;
    }
    toggleCompare(property.id);
    toast.success(inCompare ? 'Removed from compare' : 'Added to compare');
  };

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleSaved(property.id);
    toast.success(saved ? 'Removed from saved' : 'Saved to favourites');
  };

  if (variant === 'list') {
    return (
      <motion.div
        whileHover={{ y: -2 }}
        className="property-card bg-[#111827] border border-white/5 rounded-2xl overflow-hidden flex flex-col sm:flex-row group"
      >
        <Link href={`/properties/${property.id}`} className="relative sm:w-64 h-48 sm:h-auto flex-shrink-0">
          <Image
            src={property.images[imgIndex]}
            alt={property.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, 256px"
          />
          {property.isFeatured && (
            <div className="ribbon text-[10px]">Featured</div>
          )}
        </Link>
        <div className="flex-1 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 mb-2">
              <Link href={`/properties/${property.id}`}>
                <h3 className="font-semibold text-white line-clamp-2 hover:text-[#C9A84C] transition-colors">{property.title}</h3>
              </Link>
              <p className="text-[#C9A84C] font-bold text-lg whitespace-nowrap">{formatPrice(property.price)}</p>
            </div>
            <div className="flex items-center gap-1.5 text-gray-400 text-sm mb-3">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{property.location.area}, {property.location.city}</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              {property.bedrooms > 0 && <span className="flex items-center gap-1"><Bed className="w-3.5 h-3.5" />{property.bedrooms} Beds</span>}
              {property.bathrooms > 0 && <span className="flex items-center gap-1"><Bath className="w-3.5 h-3.5" />{property.bathrooms} Baths</span>}
              <span className="flex items-center gap-1"><Square className="w-3.5 h-3.5" />{property.area.sqft.toLocaleString()} sqft</span>
            </div>
          </div>
          <div className="flex items-center justify-between mt-4">
            <span className="text-xs text-gray-500">{days === 0 ? 'Today' : `${days}d ago`} · <Eye className="w-3 h-3 inline" /> {property.views}</span>
            <div className="flex items-center gap-2">
              <button onClick={handleSave} className={`p-1.5 rounded-lg transition-colors ${saved ? 'text-red-400' : 'text-gray-500 hover:text-red-400'}`}>
                <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
              </button>
              <Link href={`/properties/${property.id}`} className="px-4 py-1.5 rounded-lg bg-[#C9A84C] text-[#0A0F1E] text-sm font-semibold hover:bg-[#E2C87A] transition-colors">
                View
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="property-card bg-[#111827] border border-white/5 rounded-2xl overflow-hidden group flex flex-col"
    >
      {/* Image */}
      <div className="relative h-52 overflow-hidden flex-shrink-0">
        <Link href={`/properties/${property.id}`}>
          <Image
            src={property.images[imgIndex]}
            alt={property.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-110"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </Link>

        {/* Badges */}
        {property.isFeatured && <div className="ribbon text-[9px]">Featured</div>}
        {days <= 7 && !property.isFeatured && (
          <div className="absolute top-3 left-3 bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded-md">NEW</div>
        )}

        {/* Actions top right */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button onClick={handleSave}
            className={`w-8 h-8 rounded-full backdrop-blur-sm flex items-center justify-center transition-all ${saved ? 'bg-red-500 text-white' : 'bg-black/40 text-white hover:bg-red-500'}`}>
            <Heart className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} />
          </button>
          <button onClick={handleCompare}
            className={`w-8 h-8 rounded-full backdrop-blur-sm flex items-center justify-center transition-all ${inCompare ? 'bg-blue-500 text-white' : 'bg-black/40 text-white hover:bg-blue-500'}`}>
            <GitCompare className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Carousel nav */}
        {property.images.length > 1 && (
          <>
            <button onClick={prevImg} className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={nextImg} className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60">
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
              {property.images.map((_, i) => (
                <div key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === imgIndex ? 'bg-white' : 'bg-white/40'}`} />
              ))}
            </div>
          </>
        )}

        {/* Price overlay */}
        <div className="absolute bottom-3 left-3">
          <p className="text-white font-bold text-lg leading-tight">
            {formatPrice(property.price)}
            {property.listingType === 'rent' && <span className="text-sm font-normal text-gray-300">/mo</span>}
          </p>
        </div>

        {/* Type badge */}
        <div className="absolute top-3 left-3 mt-7">
          {property.isFeatured ? null : (
            <span className="bg-[#0A0F1E]/80 backdrop-blur-sm text-gray-200 text-[10px] font-semibold px-2 py-0.5 rounded-md">
              {property.listingType === 'sale' ? 'FOR SALE' : property.listingType === 'rent' ? 'FOR RENT' : 'SALE/RENT'}
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <div className="mb-1">
          <span className="text-[10px] font-semibold text-[#C9A84C] uppercase tracking-wider">{property.type}</span>
        </div>
        <Link href={`/properties/${property.id}`}>
          <h3 className="font-semibold text-white text-sm leading-snug line-clamp-2 hover:text-[#C9A84C] transition-colors mb-2">
            {property.title}
          </h3>
        </Link>
        <div className="flex items-center gap-1 text-gray-400 text-xs mb-3">
          <MapPin className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{property.location.area}, {property.location.city}</span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3 text-xs text-gray-400 pb-3 border-b border-white/5">
          {property.bedrooms > 0 && <span className="flex items-center gap-1"><Bed className="w-3.5 h-3.5" />{property.bedrooms}</span>}
          {property.bathrooms > 0 && <span className="flex items-center gap-1"><Bath className="w-3.5 h-3.5" />{property.bathrooms}</span>}
          <span className="flex items-center gap-1"><Square className="w-3.5 h-3.5" />{property.area.sqft.toLocaleString()}</span>
        </div>

        {/* Agent + date */}
        <div className="flex items-center justify-between mt-3">
          {agent ? (
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#C9A84C] to-[#E2C87A] flex items-center justify-center text-[#0A0F1E] text-[10px] font-bold flex-shrink-0">
                {agent.name[0]}
              </div>
              <span className="text-xs text-gray-500 truncate max-w-[90px]">{agent.name.split(' ')[0]}</span>
            </div>
          ) : <div />}
          <span className="text-xs text-gray-600">{days === 0 ? 'Today' : `${days}d ago`}</span>
        </div>
      </div>

      {/* CTA */}
      <div className="px-4 pb-4">
        <Link
          href={`/properties/${property.id}`}
          className="block w-full text-center py-2.5 rounded-xl bg-white/5 hover:bg-[#C9A84C] hover:text-[#0A0F1E] text-white text-sm font-semibold transition-all duration-200 border border-white/10 hover:border-[#C9A84C]"
        >
          View Details
        </Link>
      </div>
    </motion.div>
  );
}
