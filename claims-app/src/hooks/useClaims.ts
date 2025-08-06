import { useState, useMemo } from "react";
import type { ClaimStatus, SortOption } from "../types";
import { useClaimsQuery } from "../queries/claimsQueries";
import { sortClaims } from "../utils";
import { useDebounce } from "./useDebounce";

export const useClaims = () => {
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<ClaimStatus | "">("");
    const [sortBy, setSortBy] = useState<SortOption>("newly_created");

    // Debounce the search term
    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    // Use React Query for data fetching
    const { 
        data: claims = [], 
        isLoading: loading, 
        error: queryError, 
        refetch 
    } = useClaimsQuery();

    // Convert React Query error to string format
    const error = queryError ? "Failed to fetch claims" : null;

    const filteredAndSortedClaims = useMemo(() => {
        let filtered = claims;

        // Apply search filter using debounced search term
        if (debouncedSearchTerm) {
            const search = debouncedSearchTerm.toLowerCase();
            filtered = filtered.filter(
                (claim) =>
                    claim.number.toLowerCase().includes(search) ||
                    claim.holder.toLowerCase().includes(search) ||
                    claim.policyNumber.toLowerCase().includes(search)
            );
        }

        // Apply status filter
        if (statusFilter) {
            filtered = filtered.filter(
                (claim) => claim.status === statusFilter
            );
        }

        // Apply sorting
        return sortClaims(filtered, sortBy);
    }, [claims, debouncedSearchTerm, statusFilter, sortBy]);

    return {
        claims: filteredAndSortedClaims,
        loading,
        error,
        searchTerm,
        setSearchTerm,
        statusFilter,
        setStatusFilter,
        sortBy,
        setSortBy,
        refetch,
    };
};
