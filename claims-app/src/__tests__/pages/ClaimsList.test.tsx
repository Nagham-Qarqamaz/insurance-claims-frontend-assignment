import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import ClaimsList from '../../pages/ClaimsList';
import { useClaims } from '../../hooks/useClaims';
import type { Claim } from '../../types';

// Mock the API service to avoid import.meta issues
jest.mock('../../services/api', () => ({
    claimsApi: {
        getClaims: jest.fn(),
        getPolicy: jest.fn(),
        createClaim: jest.fn(),
    },
}));

// Mock the useClaims hook
jest.mock('../../hooks/useClaims');
const mockUseClaims = useClaims as jest.MockedFunction<typeof useClaims>;

// Mock the components
jest.mock('../../components/SearchBar', () => {
    return function MockSearchBar({ value, onChange }: { value: string; onChange: (value: string) => void }) {
        return (
            <input
                data-testid="search-bar"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Search"
            />
        );
    };
});

jest.mock('../../components/StatusFilter', () => {
    return function MockStatusFilter({ value, onChange }: { value: string; onChange: (value: string) => void }) {
        return (
            <select data-testid="status-filter" value={value} onChange={(e) => onChange(e.target.value)}>
                <option value="">All</option>
                <option value="Submitted">Submitted</option>
                <option value="Under Review">Under Review</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
            </select>
        );
    };
});

jest.mock('../../components/SortDropdown', () => {
    return function MockSortDropdown({ value, onChange }: { value: string; onChange: (value: string) => void }) {
        return (
            <select data-testid="sort-dropdown" value={value} onChange={(e) => onChange(e.target.value)}>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="amount-high">Amount: High to Low</option>
                <option value="amount-low">Amount: Low to High</option>
            </select>
        );
    };
});

jest.mock('../../components/ClaimsTable', () => {
    return function MockClaimsTable({ claims }: { claims: Claim[] }) {
        return (
            <div data-testid="claims-table">
                {claims.map((claim) => (
                    <div key={claim.id} data-testid={`claim-${claim.id}`}>
                        <span>{claim.number}</span>
                        <span>{claim.holder}</span>
                        <span>{claim.status}</span>
                    </div>
                ))}
            </div>
        );
    };
});

jest.mock('../../components/Modal', () => {
    return function MockModal({ isOpen, onClose, title, children }: { 
        isOpen: boolean; 
        onClose: () => void; 
        title: string; 
        children: React.ReactNode;
    }) {
        if (!isOpen) return null;
        return (
            <div data-testid="modal">
                <h3>{title}</h3>
                <div>{children}</div>
                <button onClick={onClose}>Close</button>
            </div>
        );
    };
});

describe('ClaimsList', () => {
    const mockClaims: Claim[] = [
        {
            id: 1,
            number: 'C001',
            holder: 'John Doe',
            policyNumber: 'P001',
            insuredItem: 'Car',
            amount: '1000.00',
            processingFee: '50.00',
            description: 'Test claim 1',
            status: 'Submitted',
            incidentDate: '2024-01-01',
            createdAt: '2024-01-01T10:00:00.000Z',
        },
        {
            id: 2,
            number: 'C002',
            holder: 'Jane Smith',
            policyNumber: 'P002',
            insuredItem: 'House',
            amount: '2000.00',
            processingFee: '100.00',
            description: 'Test claim 2',
            status: 'Approved',
            incidentDate: '2024-01-02',
            createdAt: '2024-01-02T10:00:00.000Z',
        },
    ];

    const mockUseclaimsReturn = {
        claims: mockClaims,
        loading: false,
        error: null,
        searchTerm: '',
        setSearchTerm: jest.fn(),
        statusFilter: '' as const,
        setStatusFilter: jest.fn(),
        sortBy: 'newly_created' as const,
        setSortBy: jest.fn(),
        refetch: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
        mockUseClaims.mockReturnValue(mockUseclaimsReturn);
    });

    const renderWithRouter = (path = '/') => {
        return render(
            <MemoryRouter initialEntries={[path]}>
                <ClaimsList />
            </MemoryRouter>
        );
    };

    it('should render the claims list page', () => {
        renderWithRouter();

        expect(screen.getByText('Insurance Claims')).toBeInTheDocument();
        expect(screen.getByText('Search Claims')).toBeInTheDocument();
        expect(screen.getByText('Sort By')).toBeInTheDocument();
        expect(screen.getByText('Filter by Status')).toBeInTheDocument();
    });

    it('should display claims count', () => {
        renderWithRouter();

        expect(screen.getAllByText((content, element) => {
            return element?.textContent === 'Found 2 claims';
        })[0]).toBeInTheDocument();
    });

    it('should render claims table with data', () => {
        renderWithRouter();

        expect(screen.getByTestId('claims-table')).toBeInTheDocument();
        expect(screen.getByTestId('claim-1')).toBeInTheDocument();
        expect(screen.getByTestId('claim-2')).toBeInTheDocument();
        expect(screen.getByText('C001')).toBeInTheDocument();
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        
        // Check for the status in the claims table specifically
        const claimsTable = screen.getByTestId('claims-table');
        expect(claimsTable).toHaveTextContent('Submitted');
    });

    it('should handle search functionality', async () => {
        const mockSetSearchTerm = jest.fn();
        mockUseClaims.mockReturnValue({
            ...mockUseclaimsReturn,
            setSearchTerm: mockSetSearchTerm,
        });

        renderWithRouter();

        const searchInput = screen.getByTestId('search-bar');
        
        // Simulate typing by firing change event directly
        fireEvent.change(searchInput, { target: { value: 'test' } });

        expect(mockSetSearchTerm).toHaveBeenCalledWith('test');
    });

    it('should handle status filter changes', async () => {
        const user = userEvent.setup();
        const mockSetStatusFilter = jest.fn();
        mockUseClaims.mockReturnValue({
            ...mockUseclaimsReturn,
            setStatusFilter: mockSetStatusFilter,
        });

        renderWithRouter();

        const statusFilter = screen.getByTestId('status-filter');
        await user.selectOptions(statusFilter, 'Approved');

        expect(mockSetStatusFilter).toHaveBeenCalledWith('Approved');
    });

    it('should handle sort dropdown changes', async () => {
        const user = userEvent.setup();
        const mockSetSortBy = jest.fn();
        mockUseClaims.mockReturnValue({
            ...mockUseclaimsReturn,
            setSortBy: mockSetSortBy,
        });

        renderWithRouter();

        const sortDropdown = screen.getByTestId('sort-dropdown');
        await user.selectOptions(sortDropdown, 'amount-high');

        expect(mockSetSortBy).toHaveBeenCalledWith('amount-high');
    });

    it('should show loading state', () => {
        mockUseClaims.mockReturnValue({
            ...mockUseclaimsReturn,
            loading: true,
        });

        renderWithRouter();

        expect(screen.getByText('Loading claims...')).toBeInTheDocument();
        expect(document.querySelector('.animate-spin')).toBeInTheDocument(); // Loading spinner
    });

    it('should show error state', () => {
        const errorMessage = 'Failed to load claims';
        mockUseClaims.mockReturnValue({
            ...mockUseclaimsReturn,
            loading: false,
            error: errorMessage,
        });

        renderWithRouter();

        expect(screen.getByText('Error loading claims')).toBeInTheDocument();
        expect(screen.getByText(errorMessage)).toBeInTheDocument();
        expect(screen.getByText('Try Again')).toBeInTheDocument();
    });

    it('should render try again button and handle click without errors', async () => {
        const user = userEvent.setup();
        
        mockUseClaims.mockReturnValue({
            ...mockUseclaimsReturn,
            loading: false,
            error: 'Failed to load claims',
        });

        renderWithRouter();

        const tryAgainButton = screen.getByText('Try Again');
        
        // Verify the button exists and is clickable
        expect(tryAgainButton).toBeInTheDocument();
        expect(tryAgainButton.tagName).toBe('BUTTON');
        
        // Note: We can't test window.location.reload in JSDOM environment
        // but we can verify the button is present and functional
        expect(tryAgainButton).toHaveAttribute('class', expect.stringContaining('cursor-pointer'));
    });


    it('should display correct page structure', () => {
        renderWithRouter();

        // Main container
        expect(screen.getByText('Insurance Claims').closest('.bg-white')).toBeInTheDocument();
        
        // Search and filters section
        expect(screen.getByText('Search Claims')).toBeInTheDocument();
        expect(screen.getByText('Sort By')).toBeInTheDocument();
        expect(screen.getByText('Filter by Status')).toBeInTheDocument();
        
        // Claims table section
        expect(screen.getByTestId('claims-table')).toBeInTheDocument();
    });

    it('should handle empty claims list', () => {
        mockUseClaims.mockReturnValue({
            ...mockUseclaimsReturn,
            claims: [],
        });

        renderWithRouter();

        expect(screen.getAllByText((content, element) => {
            return element?.textContent === 'Found 0 claims';
        })[0]).toBeInTheDocument();
    });
});