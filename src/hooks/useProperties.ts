'use client';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Property } from '@/lib/types';
import { PROPERTIES } from '@/lib/seedData';

const STORAGE_KEY = 'luxestate_properties';

function getProperties(): Property[] {
  if (typeof window === 'undefined') return PROPERTIES;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  localStorage.setItem(STORAGE_KEY, JSON.stringify(PROPERTIES));
  return PROPERTIES;
}

function saveProperties(props: Property[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(props));
}

export interface PropertyFilters {
  search?: string;
  listingType?: string;
  type?: string;
  city?: string;
  area?: string;
  minPrice?: number;
  maxPrice?: number;
  minBeds?: number;
  maxBeds?: number;
  minBaths?: number;
  minSqft?: number;
  maxSqft?: number;
  furnishing?: string;
  features?: string[];
  status?: string;
  isFeatured?: boolean;
  agentId?: string;
  sortBy?: string;
}

export function useProperties(filters: PropertyFilters = {}) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const p = getProperties();
    setProperties(p);
    setLoading(false);
  }, []);

  const filtered = useMemo(() => {
    let result = [...properties];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.location.city.toLowerCase().includes(q) ||
        p.location.area.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    }
    if (filters.listingType && filters.listingType !== 'all') {
      result = result.filter(p => p.listingType === filters.listingType || p.listingType === 'both');
    }
    if (filters.type && filters.type !== 'all') {
      result = result.filter(p => p.type === filters.type);
    }
    if (filters.city && filters.city !== 'all') {
      result = result.filter(p => p.location.city === filters.city);
    }
    if (filters.area) {
      result = result.filter(p => p.location.area.toLowerCase().includes(filters.area!.toLowerCase()));
    }
    if (filters.minPrice !== undefined) {
      result = result.filter(p => p.price >= filters.minPrice!);
    }
    if (filters.maxPrice !== undefined) {
      result = result.filter(p => p.price <= filters.maxPrice!);
    }
    if (filters.minBeds !== undefined && filters.minBeds > 0) {
      result = result.filter(p => p.bedrooms >= filters.minBeds!);
    }
    if (filters.minBaths !== undefined && filters.minBaths > 0) {
      result = result.filter(p => p.bathrooms >= filters.minBaths!);
    }
    if (filters.minSqft !== undefined) {
      result = result.filter(p => p.area.sqft >= filters.minSqft!);
    }
    if (filters.maxSqft !== undefined) {
      result = result.filter(p => p.area.sqft <= filters.maxSqft!);
    }
    if (filters.furnishing && filters.furnishing !== 'all') {
      result = result.filter(p => p.furnishing === filters.furnishing);
    }
    if (filters.features && filters.features.length > 0) {
      result = result.filter(p =>
        filters.features!.every(f => p.features.includes(f))
      );
    }
    if (filters.status && filters.status !== 'all') {
      result = result.filter(p => p.status === filters.status);
    }
    if (filters.isFeatured !== undefined) {
      result = result.filter(p => p.isFeatured === filters.isFeatured);
    }
    if (filters.agentId) {
      result = result.filter(p => p.agentId === filters.agentId);
    }

    // Sort
    switch (filters.sortBy) {
      case 'price-asc': result.sort((a, b) => a.price - b.price); break;
      case 'price-desc': result.sort((a, b) => b.price - a.price); break;
      case 'oldest': result.sort((a, b) => new Date(a.listedAt).getTime() - new Date(b.listedAt).getTime()); break;
      case 'popular': result.sort((a, b) => b.views - a.views); break;
      case 'area': result.sort((a, b) => b.area.sqft - a.area.sqft); break;
      default: result.sort((a, b) => new Date(b.listedAt).getTime() - new Date(a.listedAt).getTime());
    }

    return result;
  }, [properties, filters.search, filters.listingType, filters.type, filters.city, filters.area, filters.minPrice, filters.maxPrice, filters.minBeds, filters.minBaths, filters.minSqft, filters.maxSqft, filters.furnishing, filters.features, filters.status, filters.isFeatured, filters.agentId, filters.sortBy]);

  const addProperty = useCallback((property: Property) => {
    const updated = [...properties, property];
    setProperties(updated);
    saveProperties(updated);
  }, [properties]);

  const updateProperty = useCallback((id: string, updates: Partial<Property>) => {
    const updated = properties.map(p => p.id === id ? { ...p, ...updates } : p);
    setProperties(updated);
    saveProperties(updated);
  }, [properties]);

  const deleteProperty = useCallback((id: string) => {
    const updated = properties.filter(p => p.id !== id);
    setProperties(updated);
    saveProperties(updated);
  }, [properties]);

  const getById = useCallback((id: string) => {
    return properties.find(p => p.id === id);
  }, [properties]);

  const incrementViews = useCallback((id: string) => {
    const updated = properties.map(p => p.id === id ? { ...p, views: p.views + 1 } : p);
    setProperties(updated);
    saveProperties(updated);
  }, [properties]);

  return { properties: filtered, allProperties: properties, loading, addProperty, updateProperty, deleteProperty, getById, incrementViews };
}
