'use client';
import { useState, useEffect, useCallback } from 'react';
import { Booking } from '@/lib/types';
import { generateBookingId } from '@/lib/utils';

const STORAGE_KEY = 'luxestate_bookings';

function getBookings(): Booking[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return [];
}

function saveBookings(bookings: Booking[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

export function useBookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setBookings(getBookings());
    setLoading(false);
  }, []);

  const addBooking = useCallback((data: Omit<Booking, 'id' | 'status' | 'createdAt'>) => {
    const booking: Booking = {
      ...data,
      id: generateBookingId(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    const updated = [...bookings, booking];
    setBookings(updated);
    saveBookings(updated);
    return booking;
  }, [bookings]);

  const updateStatus = useCallback((id: string, status: Booking['status'], notes?: string) => {
    const updated = bookings.map(b => b.id === id ? { ...b, status, notes: notes ?? b.notes } : b);
    setBookings(updated);
    saveBookings(updated);
  }, [bookings]);

  const deleteBooking = useCallback((id: string) => {
    const updated = bookings.filter(b => b.id !== id);
    setBookings(updated);
    saveBookings(updated);
  }, [bookings]);

  const getByPropertyId = useCallback((pid: string) => bookings.filter(b => b.propertyId === pid), [bookings]);

  return { bookings, loading, addBooking, updateStatus, deleteBooking, getByPropertyId };
}
