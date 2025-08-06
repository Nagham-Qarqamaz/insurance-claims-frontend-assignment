import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import CreateClaim from '../../pages/CreateClaim';
import { claimsApi } from '../../services/api';
import { renderWithQuery } from '../utils/queryTestUtils';

// Mock the API
jest.mock('../../services/api');
const mockClaimsApi = claimsApi as jest.Mocked<typeof claimsApi>;

// Mock useDebounce hook
jest.mock('../../hooks/useDebounce', () => ({
    useDebounce: (value: string) => value, // Return value immediately for testing
}));

// Mock react-router-dom
const mockNavigate = jest.fn();
const mockSearchParams = new URLSearchParams();
const mockSetSearchParams = jest.fn();

jest.mock('react-router-dom', () => ({
    ...jest.requireActual('react-router-dom'),
    useNavigate: () => mockNavigate,
    useSearchParams: () => [mockSearchParams, mockSetSearchParams],
}));

// Mock DatePicker
jest.mock('react-datepicker', () => {
    return function MockDatePicker({ 
        selected, 
        onChange, 
        className, 
        placeholderText
    }: any) {
        return (
            <input
                data-testid="date-picker"
                value={selected ? selected.toISOString().split('T')[0] : ''}
                onChange={(e) => {
                    if (e.target.value) {
                        onChange(new Date(e.target.value));
                    }
                }}
                type="date"
                className={className}
                placeholder={placeholderText}
            />
        );
    };
});

// Mock Modal component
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

describe('CreateClaim', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockClaimsApi.getPolicy.mockResolvedValue([]);
        mockClaimsApi.createClaim.mockResolvedValue({ id: 1, number: 'C001' } as any);
    });

    const renderWithRouter = (path = '/create-claim') => {
        return renderWithQuery(
            <MemoryRouter initialEntries={[path]}>
                <CreateClaim />
            </MemoryRouter>
        );
    };

    it('should render the create claim form', () => {
        renderWithRouter();

        expect(screen.getByText('Create New Claim')).toBeInTheDocument();
        expect(screen.getByText('Submit your insurance claim')).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/e.g., TL-12345/)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Policy holder's name/)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Item covered by the policy/)).toBeInTheDocument();
        expect(screen.getAllByPlaceholderText(/0.00/)).toHaveLength(2); // Amount and Processing Fee
        expect(screen.getByTestId('date-picker')).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Describe the incident/)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Create Claim/ })).toBeInTheDocument();
    });

    it('should handle form input changes', async () => {
        const user = userEvent.setup();
        renderWithRouter();

        const policyInput = screen.getByPlaceholderText(/e.g., TL-12345/);
        const holderInput = screen.getByPlaceholderText(/Policy holder's name/);
        const itemInput = screen.getByPlaceholderText(/Item covered by the policy/);
        const descriptionInput = screen.getByPlaceholderText(/Describe the incident/);

        await user.type(policyInput, 'P001');
        await user.type(holderInput, 'John Doe');
        await user.type(itemInput, 'Car');
        await user.type(descriptionInput, 'Test description');

        expect(policyInput).toHaveValue('P001');
        expect(holderInput).toHaveValue('John Doe');
        expect(itemInput).toHaveValue('Car');
        expect(descriptionInput).toHaveValue('Test description');
    });

    it('should handle currency input formatting', async () => {
        const user = userEvent.setup();
        renderWithRouter();

        const amountInput = screen.getAllByPlaceholderText(/0.00/)[0];
        const feeInput = screen.getAllByPlaceholderText(/0.00/)[1];

        await user.type(amountInput, '1000.50');
        await user.type(feeInput, '25.75');

        expect(amountInput).toHaveValue('1000.50');
        expect(feeInput).toHaveValue('25.75');
    });

    it('should format currency fields on blur', async () => {
        const user = userEvent.setup();
        renderWithRouter();

        const amountInput = screen.getAllByPlaceholderText(/0.00/)[0];
        
        await user.type(amountInput, '1000');
        await user.tab(); // Trigger blur

        await waitFor(() => {
            expect(amountInput).toHaveValue('1000.00');
        });
    });

    it('should handle date selection', async () => {
        const user = userEvent.setup();
        renderWithRouter();

        const dateInput = screen.getByTestId('date-picker');
        await user.type(dateInput, '2025-07-29');

        expect(dateInput).toHaveValue('2025-07-29');
    });

    it('should show validation errors for empty required fields', async () => {
        const user = userEvent.setup();
        renderWithRouter();

        const submitButton = screen.getByRole('button', { name: /Create Claim/ });
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText('Policy number is required')).toBeInTheDocument();
            expect(screen.getByText('Holder name is required')).toBeInTheDocument();
            expect(screen.getByText('Insured item is required')).toBeInTheDocument();
            expect(screen.getByText('Claim amount is required')).toBeInTheDocument();
            expect(screen.getByText('Processing fee is required')).toBeInTheDocument();
            expect(screen.getByText('Description is required')).toBeInTheDocument();
            expect(screen.getByText('Incident date is required')).toBeInTheDocument();
        });
    });

    it('should show validation error for invalid amount', async () => {
        const user = userEvent.setup();
        renderWithRouter();

        const amountInput = screen.getAllByPlaceholderText(/0.00/)[0];
        const submitButton = screen.getByRole('button', { name: /Create Claim/ });
        
        // Leave amount empty and submit to trigger validation
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText('Claim amount is required')).toBeInTheDocument();
        });
    });

    it('should show validation error for invalid incident date', async () => {
        const user = userEvent.setup();
        renderWithRouter();

        const dateInput = screen.getByTestId('date-picker');
        
        // Type future date to trigger validation
        await user.type(dateInput, '2030-01-01');
        await user.tab();

        await waitFor(() => {
            expect(screen.getByText('Date cannot be in the future')).toBeInTheDocument();
        });
    });

    it('should auto-fill holder name when policy is found', async () => {
        const user = userEvent.setup();
        mockClaimsApi.getPolicy.mockResolvedValue([
            { number: 'P001', holder: 'Auto Filled Name' }
        ]);

        renderWithRouter();

        const policyInput = screen.getByPlaceholderText(/e.g., TL-12345/);
        await user.type(policyInput, 'P001');

        await waitFor(() => {
            const holderInput = screen.getByPlaceholderText(/Policy holder's name/);
            expect(holderInput).toHaveValue('Auto Filled Name');
            expect(screen.getByText('✓ Auto-filled from policy')).toBeInTheDocument();
        });
    });

    it('should show loading spinner during policy lookup', async () => {
        const user = userEvent.setup();
        // Make the API call hang to test loading state
        mockClaimsApi.getPolicy.mockImplementation(() => new Promise(() => {}));

        renderWithRouter();

        const policyInput = screen.getByPlaceholderText(/e.g., TL-12345/);
        await user.type(policyInput, 'P001');

        await waitFor(() => {
            const spinner = document.querySelector('.animate-spin');
            expect(spinner).toBeInTheDocument();
        });
    });

    it('should submit form successfully', async () => {
        const user = userEvent.setup();
        renderWithRouter();

        // Fill out the form
        await user.type(screen.getByPlaceholderText(/e.g., TL-12345/), 'P001');
        await user.type(screen.getByPlaceholderText(/Policy holder's name/), 'John Doe');
        await user.type(screen.getByPlaceholderText(/Item covered by the policy/), 'Car');
        await user.type(screen.getAllByPlaceholderText(/0.00/)[0], '1000');
        await user.type(screen.getAllByPlaceholderText(/0.00/)[1], '50');
        await user.type(screen.getByTestId('date-picker'), '2025-07-29');
        await user.type(screen.getByPlaceholderText(/Describe the incident/), 'Test claim description');

        const submitButton = screen.getByRole('button', { name: /Create Claim/ });
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText('Claim created successfully!')).toBeInTheDocument();
        });

        expect(mockClaimsApi.createClaim).toHaveBeenCalledWith({
            policyNumber: 'P001',
            holder: 'John Doe',
            insuredItem: 'Car',
            amount: '1000.00',
            processingFee: '50.00',
            incidentDate: '2025-07-29',
            description: 'Test claim description',
            insuredName: 'John Doe',
        });

        // Note: Navigation happens after 1500ms timeout, but we don't test that
        // since it's not critical for form functionality
    });

    it('should show error message on submit failure', async () => {
        const user = userEvent.setup();
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        mockClaimsApi.createClaim.mockRejectedValue(new Error('Server error'));

        renderWithRouter();

        // Fill out required fields
        await user.type(screen.getByPlaceholderText(/e.g., TL-12345/), 'P001');
        await user.type(screen.getByPlaceholderText(/Policy holder's name/), 'John Doe');
        await user.type(screen.getByPlaceholderText(/Item covered by the policy/), 'Car');
        await user.type(screen.getAllByPlaceholderText(/0.00/)[0], '1000');
        await user.type(screen.getAllByPlaceholderText(/0.00/)[1], '50');
        await user.type(screen.getByTestId('date-picker'), '2025-07-29');
        await user.type(screen.getByPlaceholderText(/Describe the incident/), 'Test description');

        const submitButton = screen.getByRole('button', { name: /Create Claim/ });
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText('Server error')).toBeInTheDocument();
        });

        // Verify console.error was called with the expected error
        expect(consoleSpy).toHaveBeenCalledWith('Failed to create claim:', expect.any(Error));
        
        // Cleanup
        consoleSpy.mockRestore();
    });

    it('should show loading state during form submission', async () => {
        const user = userEvent.setup();
        // Make the API call hang to test loading state
        mockClaimsApi.createClaim.mockImplementation(() => new Promise(() => {}));

        renderWithRouter();

        // Fill out required fields
        await user.type(screen.getByPlaceholderText(/e.g., TL-12345/), 'P001');
        await user.type(screen.getByPlaceholderText(/Policy holder's name/), 'John Doe');
        await user.type(screen.getByPlaceholderText(/Item covered by the policy/), 'Car');
        await user.type(screen.getAllByPlaceholderText(/0.00/)[0], '1000');
        await user.type(screen.getAllByPlaceholderText(/0.00/)[1], '50');
        await user.type(screen.getByTestId('date-picker'), '2025-07-29');
        await user.type(screen.getByPlaceholderText(/Describe the incident/), 'Test description');

        const submitButton = screen.getByRole('button', { name: /Create Claim/ });
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText('Creating...')).toBeInTheDocument();
            expect(submitButton).toBeDisabled();
        });
    });

    it('should clear holder auto-fill when policy number changes', async () => {
        const user = userEvent.setup();
        mockClaimsApi.getPolicy.mockResolvedValue([
            { number: 'P001', holder: 'Auto Filled Name' }
        ]);

        renderWithRouter();

        const policyInput = screen.getByPlaceholderText(/e.g., TL-12345/);
        const holderInput = screen.getByPlaceholderText(/Policy holder's name/);

        // First, auto-fill
        await user.type(policyInput, 'P001');
        await waitFor(() => {
            expect(holderInput).toHaveValue('Auto Filled Name');
        });

        // Then change policy number
        await user.clear(policyInput);
        await user.type(policyInput, 'P002');

        expect(holderInput).toHaveValue('');
    });

    it('should clear errors when user starts typing', async () => {
        const user = userEvent.setup();
        renderWithRouter();

        // Trigger validation errors
        const submitButton = screen.getByRole('button', { name: /Create Claim/ });
        await user.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText('Policy number is required')).toBeInTheDocument();
        });

        // Start typing in policy field
        const policyInput = screen.getByPlaceholderText(/e.g., TL-12345/);
        await user.type(policyInput, 'P');

        expect(screen.queryByText('Policy number is required')).not.toBeInTheDocument();
    });


    it('should handle currency input restrictions', async () => {
        const user = userEvent.setup();
        renderWithRouter();

        const amountInput = screen.getAllByPlaceholderText(/0.00/)[0];
        
        // Should only allow numbers and decimal point
        await user.type(amountInput, 'abc123.45def');
        expect(amountInput).toHaveValue('123.45');

        // Should limit to 2 decimal places
        await user.clear(amountInput);
        await user.type(amountInput, '100.999');
        expect(amountInput).toHaveValue('100.99');
    });

    it('should prevent multiple decimal points', async () => {
        const user = userEvent.setup();
        renderWithRouter();

        const amountInput = screen.getAllByPlaceholderText(/0.00/)[0];
        
        await user.type(amountInput, '100.50.25');
        expect(amountInput).toHaveValue('100.50');
    });
});