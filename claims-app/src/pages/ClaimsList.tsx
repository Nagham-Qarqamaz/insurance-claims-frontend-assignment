import React from "react";
import { useClaims } from "../hooks/useClaims";
import SearchBar from "../components/SearchBar";
import StatusFilter from "../components/StatusFilter";
import SortDropdown from "../components/SortDropdown";
import ClaimsTable from "../components/ClaimsTable";

const ClaimsList: React.FC = () => {
    const {
        claims,
        loading,
        error,
        searchTerm,
        setSearchTerm,
        statusFilter,
        setStatusFilter,
        sortBy,
        setSortBy,
    } = useClaims();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-64">
                <div className="text-center">
                    <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading claims...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-md mx-auto mt-16 text-center">
                <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-red-900 mb-2">
                        Error loading claims
                    </h3>
                    <p className="text-red-700 text-sm mb-4">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                    Insurance Claims
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Search Claims
                        </label>
                        <SearchBar
                            value={searchTerm}
                            onChange={setSearchTerm}
                            placeholder="Search by claim ID, holder name, or policy number"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Sort By
                        </label>
                        <SortDropdown value={sortBy} onChange={setSortBy} />
                    </div>
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Filter by Status
                    </label>
                    <StatusFilter
                        value={statusFilter}
                        onChange={setStatusFilter}
                    />
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border">
                <div className="px-6 py-4 border-b">
                    <p className="text-sm text-gray-600">
                        Found{" "}
                        <span className="font-medium text-gray-900">
                            {claims.length}
                        </span>{" "}
                        claims
                    </p>
                </div>
                <ClaimsTable claims={claims} />
            </div>
        </div>
    );
};

export default ClaimsList;
