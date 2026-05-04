import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  if (price >= 10000000) return `PKR ${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `PKR ${(price / 100000).toFixed(2)} L`;
  return `PKR ${price.toLocaleString('en-PK')}`;
}

export function formatPriceRaw(price: number): string {
  return price.toLocaleString('en-PK');
}

export function sqftToMarla(sqft: number): number {
  return parseFloat((sqft / 272.25).toFixed(2));
}

export function sqftToKanal(sqft: number): number {
  return parseFloat((sqft / 5445).toFixed(2));
}

export function generateId(prefix = 'LUX'): string {
  return `${prefix}-${Math.floor(10000 + Math.random() * 90000)}`;
}

export function generateBookingId(): string {
  return `LUX-BK-${Math.floor(1000 + Math.random() * 9000)}`;
}

export function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  return `${Math.floor(diff / 2592000)}mo ago`;
}

export function daysAgo(dateString: string): number {
  const date = new Date(dateString);
  const now = new Date();
  return Math.floor((now.getTime() - date.getTime()) / 86400000);
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-PK', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function truncate(text: string, len: number): string {
  return text.length > len ? text.slice(0, len) + '…' : text;
}
