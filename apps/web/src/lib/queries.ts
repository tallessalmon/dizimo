import { useQuery } from '@tanstack/react-query';
import { api } from './api';
import type { Bank, Community, Tither } from './types';

export const useCommunities = () =>
  useQuery({
    queryKey: ['communities'],
    queryFn: () => api.get<Community[]>('communities').then((r) => r.data),
  });

export const useActiveCommunities = () => {
  const q = useCommunities();
  return { ...q, data: (q.data ?? []).filter((c) => c.status) };
};

export const useBanks = () =>
  useQuery({ queryKey: ['banks'], queryFn: () => api.get<Bank[]>('banks').then((r) => r.data) });

export const useTithers = () =>
  useQuery({
    queryKey: ['tithers'],
    queryFn: () => api.get<Tither[]>('tithers').then((r) => r.data),
  });
