'use client';
import { useState, useEffect, useCallback } from 'react';
import { Enquiry } from '@/lib/types';

const STORAGE_KEY = 'luxestate_enquiries';

const SEED_ENQUIRIES: Enquiry[] = [
  {
    id: 'ENQ-001', name: 'Bilal Farooq', email: 'bilal@email.com', phone: '+92-300-1112233',
    propertyId: 'PROP-001', message: 'I am interested in this property. Can you please share more details about the payment plan and possession date?',
    status: 'new', createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: 'ENQ-002', name: 'Sara Khan', email: 'sara.khan@gmail.com', phone: '+92-321-9988776',
    propertyId: 'PROP-005', message: 'Is this property still available for rent? I would like to schedule a viewing this weekend.',
    status: 'read', createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 'ENQ-003', name: 'Ahmed Malik', email: 'ahmed.malik@hotmail.com', phone: '+92-333-4455667',
    message: 'I am looking for a 3-bedroom apartment in DHA Karachi. Do you have anything under PKR 2 crore?',
    status: 'replied', createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
  {
    id: 'ENQ-004', name: 'Fatima Noor', email: 'fatima.noor@email.com', phone: '+92-312-6677889',
    propertyId: 'PROP-003', message: 'What is the maintenance fee for this apartment? Is the building pet-friendly?',
    status: 'new', createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'ENQ-005', name: 'Usman Cheema', email: 'usman.cheema@gmail.com', phone: '+92-345-3322110',
    message: 'We are relocating from Islamabad to Lahore. Looking for a villa with at least 4 bedrooms in a gated community.',
    status: 'new', createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
];

function getEnquiries(): Enquiry[] {
  if (typeof window === 'undefined') return SEED_ENQUIRIES;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_ENQUIRIES));
  return SEED_ENQUIRIES;
}

function saveEnquiries(enquiries: Enquiry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(enquiries));
}

export function useEnquiries() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setEnquiries(getEnquiries());
    setLoading(false);
  }, []);

  const updateStatus = useCallback((id: string, status: Enquiry['status']) => {
    const updated = enquiries.map(e => e.id === id ? { ...e, status } : e);
    setEnquiries(updated);
    saveEnquiries(updated);
  }, [enquiries]);

  const deleteEnquiry = useCallback((id: string) => {
    const updated = enquiries.filter(e => e.id !== id);
    setEnquiries(updated);
    saveEnquiries(updated);
  }, [enquiries]);

  const addEnquiry = useCallback((data: Omit<Enquiry, 'id' | 'status' | 'createdAt'>) => {
    const enquiry: Enquiry = {
      ...data,
      id: `ENQ-${Date.now()}`,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    const updated = [...enquiries, enquiry];
    setEnquiries(updated);
    saveEnquiries(updated);
    return enquiry;
  }, [enquiries]);

  return { enquiries, loading, updateStatus, deleteEnquiry, addEnquiry };
}
