import axios from 'axios';
import type { Claim, Policy, CreateClaimPayload } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const claimsApi = {
  getClaims: async (): Promise<Claim[]> => {
    const response = await api.get<Claim[]>('/claims');
    return response.data;
  },

  createClaim: async (claim: CreateClaimPayload): Promise<Claim> => {
    const response = await api.post<Claim>('/claims', claim);
    return response.data;
  },

  getPolicy: async (policyNumber: string): Promise<Policy[]> => {
    const response = await api.get<Policy[]>(`/policies?q=${policyNumber}`);
    return response.data;
  },
};