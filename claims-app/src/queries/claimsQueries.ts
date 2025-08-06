import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { claimsApi } from "../services/api";
import type { CreateClaimPayload } from "../types";

// Query Keys
export const claimsKeys = {
    all: ["claims"] as const,
    lists: () => [...claimsKeys.all, "list"] as const,
    list: (filters: string) => [...claimsKeys.lists(), { filters }] as const,
    details: () => [...claimsKeys.all, "detail"] as const,
    detail: (id: number) => [...claimsKeys.details(), id] as const,
} as const;

export const policiesKeys = {
    all: ["policies"] as const,
    lists: () => [...policiesKeys.all, "list"] as const,
    list: (query: string) => [...policiesKeys.lists(), { query }] as const,
} as const;

// Claims Queries
export const useClaimsQuery = () => {
    return useQuery({
        queryKey: claimsKeys.lists(),
        queryFn: claimsApi.getClaims,
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    });
};

// Policy Query with debouncing handled by the component
export const usePolicyQuery = (policyNumber: string, enabled = true) => {
    return useQuery({
        queryKey: policiesKeys.list(policyNumber),
        queryFn: () => claimsApi.getPolicy(policyNumber),
        enabled: enabled && policyNumber.length >= 3,
        staleTime: 10 * 60 * 1000, // 10 minutes
        gcTime: 15 * 60 * 1000, // 15 minutes
    });
};

// Create Claim Mutation
export const useCreateClaimMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (claimData: CreateClaimPayload) =>
            claimsApi.createClaim(claimData),
        onSuccess: () => {
            // Simply invalidate and refetch the claims list
            queryClient.invalidateQueries({ queryKey: claimsKeys.lists() });
        },
        onError: (error) => {
            console.error("Failed to create claim:", error);
        },
    });
};
