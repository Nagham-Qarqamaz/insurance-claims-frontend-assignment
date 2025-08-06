import { render, screen, waitFor } from "@testing-library/react";
import {
    useClaimsQuery,
    useCreateClaimMutation,
} from "../../queries/claimsQueries";
import { claimsApi } from "../../services/api";
import type { Claim } from "../../types";
import { createQueryWrapper } from "../utils/queryTestUtils";

// Mock the API
jest.mock("../../services/api");
const mockedClaimsApi = claimsApi as jest.Mocked<typeof claimsApi>;

// Test component that uses the hooks
const TestComponent = () => {
    const { data: claims, isLoading, error } = useClaimsQuery();
    const createMutation = useCreateClaimMutation();

    if (isLoading) return <div>Loading...</div>;
    if (error) return <div>Error occurred</div>;

    return (
        <div>
            <div data-testid="claims-count">Claims: {claims?.length || 0}</div>
            <div data-testid="mutation-status">
                Mutation: {createMutation.isPending ? "pending" : "idle"}
            </div>
        </div>
    );
};

const createWrapper = createQueryWrapper;

describe("Claims Queries", () => {
    it("should provide claims data through useClaimsQuery hook", async () => {
        const mockClaims: Claim[] = [
            {
                id: 1,
                number: "C001",
                holder: "John Doe",
                policyNumber: "P001",
                insuredItem: "Car",
                amount: "1000.00",
                processingFee: "50.00",
                description: "Test claim",
                status: "Submitted",
                incidentDate: "2024-01-01",
                createdAt: "2024-01-01T10:00:00.000Z",
            },
        ];

        mockedClaimsApi.getClaims.mockResolvedValue(mockClaims);

        render(<TestComponent />, { wrapper: createWrapper() });

        // Initially loading
        expect(screen.getByText("Loading...")).toBeInTheDocument();

        // Wait for data to load
        await waitFor(() => {
            expect(screen.getByTestId("claims-count")).toHaveTextContent(
                "Claims: 1"
            );
        });

        expect(mockedClaimsApi.getClaims).toHaveBeenCalledTimes(1);
    });

    it("should handle mutation states correctly", async () => {
        mockedClaimsApi.getClaims.mockResolvedValue([]);

        render(<TestComponent />, { wrapper: createWrapper() });

        // Wait for loading to complete
        await waitFor(() => {
            expect(screen.getByTestId("mutation-status")).toHaveTextContent(
                "Mutation: idle"
            );
        });
    });
});
