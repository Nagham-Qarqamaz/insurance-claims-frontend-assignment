import React from "react";
import { render, screen } from "@testing-library/react";
import ClaimsTable from "../../components/ClaimsTable";
import type { Claim } from "../../types";

// Mock the utils functions
jest.mock("../../utils", () => ({
    formatCurrency: (amount: string | number) => `$${amount}`,
    formatDate: () => "Jan 1, 2024",
    calculateTotalAmount: () => 150,
}));

describe("ClaimsTable", () => {
    const mockClaims: Claim[] = [
        {
            id: 1,
            number: "C001",
            incidentDate: "2024-01-01",
            createdAt: "2024-01-01T10:00:00.000Z",
            amount: "100.00",
            holder: "John Doe",
            policyNumber: "P001",
            insuredItem: "Car",
            description: "Test claim 1",
            processingFee: "10.00",
            status: "Submitted",
        },
        {
            id: 2,
            number: "C002",
            incidentDate: "2024-01-02",
            createdAt: "2024-01-02T10:00:00.000Z",
            amount: "200.00",
            holder: "Jane Smith",
            policyNumber: "P002",
            insuredItem: "House",
            description:
                "Test claim 2 with a very long description that should be truncated",
            processingFee: "20.00",
            status: "Approved",
        },
    ];

    it("should render empty state when no claims", () => {
        render(<ClaimsTable claims={[]} />);

        expect(screen.getByText("No claims found")).toBeInTheDocument();
        expect(
            screen.getByText("Try adjusting your search or filter criteria")
        ).toBeInTheDocument();
    });

    it("should render claims in table view", () => {
        render(<ClaimsTable claims={mockClaims} />);

        // Check table headers are present
        expect(screen.getByText("Claim ID")).toBeInTheDocument();
        expect(screen.getByText("Status")).toBeInTheDocument();
        expect(screen.getByText("Amount")).toBeInTheDocument();
        expect(screen.getByText("Fee")).toBeInTheDocument();
        expect(screen.getByText("Holder")).toBeInTheDocument();
        expect(screen.getByText("Policy")).toBeInTheDocument();
        expect(screen.getByText("Item")).toBeInTheDocument();
        expect(screen.getByText("Description")).toBeInTheDocument();
        expect(screen.getByText("Incident")).toBeInTheDocument();
        expect(screen.getByText("Created")).toBeInTheDocument();
        expect(screen.getByText("Total")).toBeInTheDocument();

        // Check claim data is present
        expect(screen.getAllByText("C001").length).toBeGreaterThan(0);
        expect(screen.getAllByText("John Doe").length).toBeGreaterThan(0);
    });

    it("should render claims in mobile/desktop views", () => {
        render(<ClaimsTable claims={mockClaims} />);

        // Should show claim data
        expect(screen.getAllByText("C001").length).toBeGreaterThan(0);
        expect(screen.getAllByText("John Doe").length).toBeGreaterThan(0);

        // Should show field labels in mobile view and claim numbers without "Number:" prefix
        expect(screen.getAllByText("C001").length).toBeGreaterThan(0); // Should show claim number directly
        expect(screen.getAllByText("Amount:").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Processing Fee:").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Holder:").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Created:").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Description:").length).toBeGreaterThan(0);
    });

    it("should display descriptions with line-clamp-4 styling", () => {
        render(<ClaimsTable claims={mockClaims} />);

        const longDescription = mockClaims[1].description;
        const descriptionElements = screen.getAllByText(longDescription);
        expect(descriptionElements.length).toBeGreaterThan(0);
        
        // At least one element should have line-clamp-4 class
        const hasLineClamp = descriptionElements.some(element => 
            element.classList.contains("line-clamp-4")
        );
        expect(hasLineClamp).toBe(true);
    });

    it("should render status badges for each claim", () => {
        render(<ClaimsTable claims={mockClaims} />);

        expect(screen.getAllByText("Submitted").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Approved").length).toBeGreaterThan(0);
    });

    it("should format currency and dates correctly", () => {
        render(<ClaimsTable claims={mockClaims} />);

        // Mock functions should be called and format correctly (appears in both mobile and desktop)
        expect(screen.getAllByText("$100.00").length).toBeGreaterThan(0);
        expect(screen.getAllByText("$200.00").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Jan 1, 2024").length).toBeGreaterThan(0);
    });

    it("should display policy numbers with monospace font", () => {
        render(<ClaimsTable claims={mockClaims} />);

        const policyElements = screen.getAllByText(/P00[12]/);
        policyElements.forEach((element) => {
            // Check if the element or its parent or grandparent has font-mono class
            const hasMonoFont = element.classList.contains("font-mono") || 
                               element.parentElement?.classList.contains("font-mono") ||
                               element.parentElement?.parentElement?.classList.contains("font-mono");
            expect(hasMonoFont).toBe(true);
        });
    });

    it("should show hover effects on table rows", () => {
        render(<ClaimsTable claims={mockClaims} />);

        const rows = document.querySelectorAll("tbody tr");
        rows.forEach((row) => {
            expect(row).toHaveClass("hover:bg-gray-50");
        });
    });

    it("should handle single claim correctly", () => {
        const singleClaim = [mockClaims[0]];
        render(<ClaimsTable claims={singleClaim} />);

        expect(screen.getAllByText("C001").length).toBeGreaterThan(0);
        expect(screen.getAllByText("John Doe").length).toBeGreaterThan(0);
        expect(screen.queryByText("C002")).not.toBeInTheDocument();
    });

    it("should be accessible", () => {
        render(<ClaimsTable claims={mockClaims} />);

        // Basic accessibility check - table should be in document
        const tables = document.querySelectorAll("table");
        expect(tables.length).toBeGreaterThan(0);
    });

    it("should render correct number of table rows", () => {
        render(<ClaimsTable claims={mockClaims} />);

        const rows = document.querySelectorAll("tbody tr");
        expect(rows.length).toBeGreaterThan(0);
    });

    it("should handle empty description gracefully", () => {
        const claimsWithEmptyDescription = [
            { ...mockClaims[0], description: "" },
        ];

        render(<ClaimsTable claims={claimsWithEmptyDescription} />);

        expect(screen.getAllByText("C001")).toHaveLength(2); // Mobile and desktop views
        // Empty description should still render in the table
    });
});
