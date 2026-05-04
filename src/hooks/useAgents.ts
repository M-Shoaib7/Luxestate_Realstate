'use client';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Agent } from '@/lib/types';
import { AGENTS } from '@/lib/seedData';

const STORAGE_KEY = 'luxestate_agents';

function getAgents(): Agent[] {
  if (typeof window === 'undefined') return AGENTS;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  localStorage.setItem(STORAGE_KEY, JSON.stringify(AGENTS));
  return AGENTS;
}

function saveAgents(agents: Agent[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(agents));
}

export function useAgents(searchQuery = '', filterCity = '', filterSpec = '') {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setAgents(getAgents());
    setLoading(false);
  }, []);

  const filtered = useMemo(() => {
    let result = [...agents];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(a =>
        a.name.toLowerCase().includes(q) ||
        a.agency.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q)
      );
    }
    if (filterCity && filterCity !== 'all') {
      result = result.filter(a => a.city === filterCity);
    }
    if (filterSpec && filterSpec !== 'all') {
      result = result.filter(a => a.specializations.includes(filterSpec));
    }
    return result;
  }, [agents, searchQuery, filterCity, filterSpec]);

  const addAgent = useCallback((agent: Agent) => {
    const updated = [...agents, agent];
    setAgents(updated);
    saveAgents(updated);
  }, [agents]);

  const updateAgent = useCallback((id: string, updates: Partial<Agent>) => {
    const updated = agents.map(a => a.id === id ? { ...a, ...updates } : a);
    setAgents(updated);
    saveAgents(updated);
  }, [agents]);

  const deleteAgent = useCallback((id: string) => {
    const updated = agents.filter(a => a.id !== id);
    setAgents(updated);
    saveAgents(updated);
  }, [agents]);

  const getById = useCallback((id: string) => agents.find(a => a.id === id), [agents]);

  return { agents: filtered, allAgents: agents, loading, addAgent, updateAgent, deleteAgent, getById };
}
