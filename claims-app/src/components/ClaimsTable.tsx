import React, { useState, useMemo, useEffect } from "react";
import type { Claim } from "../types";
import StatusBadge from "./StatusBadge";
import { formatCurrency, formatDate, calculateTotalAmount } from "../utils";

interface ClaimsTableProps {
    claims: Claim[];
    itemsPerPage?: number;
}

const ClaimsTable: React.FC<ClaimsTableProps> = ({
    claims,
    itemsPerPage = 10,
}) => {
    const [currentPage, setCurrentPage] = useState(1);

    const totalPages = Math.ceil(claims.length / itemsPerPage);

    const paginatedClaims = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return claims.slice(startIndex, endIndex);
    }, [claims, currentPage, itemsPerPage]);

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    const handlePreviousPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const getPageNumbers = () => {
        const pages = [];
        const maxVisiblePages = 5;
        let startPage = Math.max(
            1,
            currentPage - Math.floor(maxVisiblePages / 2)
        );
        const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }

        return pages;
    };

    // Reset to first page when claims data changes
    useEffect(() => {
        setCurrentPage(1);
    }, [claims]);

    if (claims.length === 0) {
        return (
            <div className="p-12 text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No claims found
                </h3>
                <p className="text-gray-500">
                    Try adjusting your search or filter criteria
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden">
            {/* Mobile view */}
            <div className="block md:hidden">
                <div className="space-y-4 p-4">
                    {paginatedClaims.map((claim) => (
                        <div
                            key={claim.id}
                            className="bg-gray-50 rounded-lg p-4 border"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div className="font-medium text-gray-900 text-lg">
                                    {claim.number}
                                </div>
                                <StatusBadge status={claim.status} />
                            </div>

                            {/* Two-column layout for mobile */}
                            <div className="grid grid-cols-2 gap-4">
                                {/* Left Column */}
                                <div className="space-y-2 text-sm">
                                    <div>
                                        <div className="text-gray-500">
                                            Holder:
                                        </div>{" "}
                                        <div className="font-medium">
                                            {claim.holder}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-gray-500">
                                            Policy:
                                        </div>{" "}
                                        <div className="font-medium font-mono">
                                            {claim.policyNumber}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-gray-500">
                                            Item:
                                        </div>{" "}
                                        <div>{claim.insuredItem}</div>
                                    </div>
                                    <div>
                                        <div className="text-gray-500">
                                            Incident:
                                        </div>{" "}
                                        <div>
                                            {formatDate(claim.incidentDate)}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column */}
                                <div className="space-y-2 text-sm">
                                    <div>
                                        <div className="text-gray-500">
                                            Amount:
                                        </div>{" "}
                                        <div className="font-medium">
                                            {formatCurrency(claim.amount)}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-gray-500">
                                            Processing Fee:
                                        </div>{" "}
                                        <div className="font-medium">
                                            {formatCurrency(
                                                claim.processingFee
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-gray-500">
                                            Total:
                                        </div>{" "}
                                        <div className="font-semibold text-green-600">
                                            {formatCurrency(
                                                calculateTotalAmount(claim)
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-gray-500">
                                            Created:
                                        </div>{" "}
                                        <div>{formatDate(claim.createdAt)}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Description spans full width */}
                            <div className="mt-3 text-sm">
                                <span className="text-gray-500">
                                    Description:
                                </span>
                                <div className="mt-1 text-gray-700 break-words line-clamp-4">
                                    {claim.description}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Desktop view */}
            <div className="hidden md:block overflow-x-auto">
                <table
                    className="min-w-full divide-y divide-gray-200 table-fixed"
                    style={{ minWidth: "1200px" }}
                >
                    <thead className="bg-gray-50">
                        <tr>
                            <th
                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                style={{ width: "90px" }}
                            >
                                Claim ID
                            </th>
                            <th
                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                style={{ width: "100px" }}
                            >
                                Status
                            </th>
                            <th
                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                style={{ width: "100px" }}
                            >
                                Amount
                            </th>
                            <th
                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                style={{ width: "140px" }}
                            >
                                Holder
                            </th>
                            <th
                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                style={{ width: "100px" }}
                            >
                                Policy
                            </th>
                            <th
                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                style={{ width: "150px" }}
                            >
                                Item
                            </th>
                            <th
                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                style={{ width: "240px" }}
                            >
                                Description
                            </th>
                            <th
                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                style={{ width: "110px" }}
                            >
                                Incident
                            </th>
                            <th
                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                style={{ width: "80px" }}
                            >
                                Fee
                            </th>
                            <th
                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                style={{ width: "100px" }}
                            >
                                Total
                            </th>
                            <th
                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                style={{ width: "110px" }}
                            >
                                Created
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {paginatedClaims.map((claim) => (
                            <tr key={claim.id} className="hover:bg-gray-50">
                                <td className="px-3 py-4 text-sm font-medium text-gray-900 align-top">
                                    <div className="break-words">
                                        {claim.number}
                                    </div>
                                </td>
                                <td className="px-3 py-4 align-top">
                                    <StatusBadge status={claim.status} />
                                </td>
                                <td className="px-3 py-4 text-sm text-gray-900 align-top">
                                    {formatCurrency(claim.amount)}
                                </td>
                                <td className="px-3 py-4 text-sm text-gray-900 align-top">
                                    <div className="break-words">
                                        {claim.holder}
                                    </div>
                                </td>
                                <td className="px-3 py-4 text-sm text-gray-500 font-mono align-top">
                                    <div className="break-words">
                                        {claim.policyNumber}
                                    </div>
                                </td>
                                <td className="px-3 py-4 text-sm text-gray-900 align-top">
                                    <div className="break-words">
                                        {claim.insuredItem}
                                    </div>
                                </td>
                                <td className="px-3 py-4 text-sm text-gray-500 align-top">
                                    <div className="break-words line-clamp-3">
                                        {claim.description}
                                    </div>
                                </td>
                                <td className="px-3 py-4 text-sm text-gray-500 align-top">
                                    <div className="break-words">
                                        {formatDate(claim.incidentDate)}
                                    </div>
                                </td>
                                <td className="px-3 py-4 text-sm text-gray-900 align-top">
                                    {formatCurrency(claim.processingFee)}
                                </td>
                                <td className="px-3 py-4 text-sm font-semibold text-green-600 align-top">
                                    {formatCurrency(
                                        calculateTotalAmount(claim)
                                    )}
                                </td>
                                <td className="px-3 py-4 text-sm text-gray-500 align-top">
                                    <div className="break-words">
                                        {formatDate(claim.createdAt)}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="px-4 py-3 border-t border-gray-200 md:px-6">
                    <div className="flex items-center justify-between">
                        <div className="flex flex-1 items-center justify-between md:hidden">
                            <button
                                onClick={handlePreviousPage}
                                disabled={currentPage === 1}
                                className={`relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                                    currentPage === 1
                                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                        : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 cursor-pointer"
                                }`}
                            >
                                Previous
                            </button>
                            <span className="text-sm text-gray-700">
                                Page {currentPage} of {totalPages}
                            </span>
                            <button
                                onClick={handleNextPage}
                                disabled={currentPage === totalPages}
                                className={`relative inline-flex items-center px-4 py-2 ml-3 text-sm font-medium rounded-md ${
                                    currentPage === totalPages
                                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                                        : "bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 cursor-pointer"
                                }`}
                            >
                                Next
                            </button>
                        </div>
                        <div className="hidden md:flex md:flex-1 md:items-center md:justify-between">
                            <div>
                                <p className="text-sm text-gray-700">
                                    Showing{" "}
                                    <span className="font-medium">
                                        {(currentPage - 1) * itemsPerPage + 1}
                                    </span>{" "}
                                    to{" "}
                                    <span className="font-medium">
                                        {Math.min(
                                            currentPage * itemsPerPage,
                                            claims.length
                                        )}
                                    </span>{" "}
                                    of{" "}
                                    <span className="font-medium">
                                        {claims.length}
                                    </span>{" "}
                                    results
                                </p>
                            </div>
                            <div>
                                <nav
                                    className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                                    aria-label="Pagination"
                                >
                                    <button
                                        onClick={handlePreviousPage}
                                        disabled={currentPage === 1}
                                        className={`relative inline-flex items-center px-2 py-2 rounded-l-md border text-sm font-medium ${
                                            currentPage === 1
                                                ? "bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed"
                                                : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50 cursor-pointer"
                                        }`}
                                    >
                                        <span className="sr-only">
                                            Previous
                                        </span>
                                        <svg
                                            className="h-5 w-5"
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    </button>
                                    {currentPage > 2 && (
                                        <>
                                            <button
                                                onClick={() =>
                                                    handlePageChange(1)
                                                }
                                                className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                                            >
                                                1
                                            </button>
                                            {currentPage > 3 && (
                                                <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                                                    ...
                                                </span>
                                            )}
                                        </>
                                    )}
                                    {getPageNumbers().map((page) => (
                                        <button
                                            key={page}
                                            onClick={() =>
                                                handlePageChange(page)
                                            }
                                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                                page === currentPage
                                                    ? "z-10 bg-blue-50 border-blue-500 text-blue-600 cursor-pointer"
                                                    : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50 cursor-pointer"
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    ))}
                                    {currentPage < totalPages - 1 && (
                                        <>
                                            {currentPage < totalPages - 2 && (
                                                <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                                                    ...
                                                </span>
                                            )}
                                            <button
                                                onClick={() =>
                                                    handlePageChange(totalPages)
                                                }
                                                className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                                            >
                                                {totalPages}
                                            </button>
                                        </>
                                    )}
                                    <button
                                        onClick={handleNextPage}
                                        disabled={currentPage === totalPages}
                                        className={`relative inline-flex items-center px-2 py-2 rounded-r-md border text-sm font-medium ${
                                            currentPage === totalPages
                                                ? "bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed"
                                                : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50 cursor-pointer"
                                        }`}
                                    >
                                        <span className="sr-only">Next</span>
                                        <svg
                                            className="h-5 w-5"
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClaimsTable;
