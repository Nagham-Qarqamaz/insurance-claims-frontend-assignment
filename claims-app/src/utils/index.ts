import type { Claim, SortOption } from "../types";

export const calculateTotalAmount = (claim: Claim): number => {
    return parseFloat(claim.amount) + parseFloat(claim.processingFee);
};

export const formatCurrency = (amount: string | number): string => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return `$${num.toFixed(2)}`;
};

export const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
};

export const sortClaims = (claims: Claim[], sortBy: SortOption): Claim[] => {
    const sorted = [...claims];

    switch (sortBy) {
        case "newly_created":
            return sorted.sort((a, b) => {
                const dateDiff =
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime();
                if (dateDiff !== 0) return dateDiff;
                return b.id - a.id;
            });
        case "latest_created":
            return sorted.sort(
                (a, b) =>
                    new Date(a.createdAt).getTime() -
                    new Date(b.createdAt).getTime()
            );
        case "smallest_claim_amount":
            return sorted.sort(
                (a, b) => parseFloat(a.amount) - parseFloat(b.amount)
            );
        case "largest_claim_amount":
            return sorted.sort(
                (a, b) => parseFloat(b.amount) - parseFloat(a.amount)
            );
        case "smallest_processing_fee":
            return sorted.sort(
                (a, b) =>
                    parseFloat(a.processingFee) - parseFloat(b.processingFee)
            );
        case "largest_processing_fee":
            return sorted.sort(
                (a, b) =>
                    parseFloat(b.processingFee) - parseFloat(a.processingFee)
            );
        case "smallest_total_amount":
            return sorted.sort(
                (a, b) => calculateTotalAmount(a) - calculateTotalAmount(b)
            );
        case "largest_total_amount":
            return sorted.sort(
                (a, b) => calculateTotalAmount(b) - calculateTotalAmount(a)
            );
        default:
            return sorted;
    }
};
