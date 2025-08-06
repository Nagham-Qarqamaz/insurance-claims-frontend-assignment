import React from "react";
import type { ClaimStatus } from "../types";

interface StatusBadgeProps {
    status: ClaimStatus;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
    const getStatusStyles = () => {
        switch (status) {
            case "Submitted":
                return "bg-blue-100 text-blue-800";
            case "Approved":
                return "bg-green-100 text-green-800";
            case "Processed":
                return "bg-yellow-100 text-yellow-800";
            case "Completed":
                return "bg-emerald-100 text-emerald-800";
            case "Rejected":
                return "bg-red-100 text-red-800";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusStyles()}`}>
            {status}
        </span>
    );
};

export default StatusBadge;
