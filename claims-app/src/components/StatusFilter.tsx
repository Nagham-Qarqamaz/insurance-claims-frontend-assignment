import React from "react";
import type { ClaimStatus } from "../types";
import { CLAIM_STATUSES } from "../constants";

interface StatusFilterProps {
    value: ClaimStatus | "";
    onChange: (value: ClaimStatus | "") => void;
}

const StatusFilter: React.FC<StatusFilterProps> = ({ value, onChange }) => {
    return (
        <div className="flex flex-wrap gap-2">
            <button
                onClick={() => onChange("")}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    value === ""
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200 cursor-pointer"
                }`}
            >
                All Statuses
            </button>
            {CLAIM_STATUSES.map((status) => (
                <button
                    key={status}
                    onClick={() => onChange(status)}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                        value === status
                            ? "bg-blue-600 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200 cursor-pointer"
                    }`}
                >
                    {status}
                </button>
            ))}
        </div>
    );
};

export default StatusFilter;
