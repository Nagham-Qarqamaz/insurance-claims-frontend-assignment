import { renderHook, act, waitFor } from '@testing-library/react';
import { useClaims } from '../../hooks/useClaims';
import { claimsApi } from '../../services/api';
import type { Claim } from '../../types';
import { createQueryWrapper } from '../utils/queryTestUtils';

// Mock the API to avoid import.meta issues
jest.mock('../../services/api');
const mockedClaimsApi = claimsApi as jest.Mocked<typeof claimsApi>;

// Mock useDebounce
jest.mock('../../hooks/useDebounce', () => ({
  useDebounce: <T>(value: T) => value // Return value immediately for testing
}));

describe('useClaims', () => {
  const mockClaims: Claim[] = [
    {
      id: 1,
      number: 'C001',
      incidentDate: '2024-01-01',
      createdAt: '2024-01-01T10:00:00.000Z',
      amount: '100.00',
      holder: 'John Doe',
      policyNumber: 'P001',
      insuredItem: 'Car',
      description: 'Test claim 1',
      processingFee: '10.00',
      status: 'Submitted'
    },
    {
      id: 2,
      number: 'C002',
      incidentDate: '2024-01-02',
      createdAt: '2024-01-02T10:00:00.000Z',
      amount: '200.00',
      holder: 'Jane Smith',
      policyNumber: 'P002',
      insuredItem: 'House',
      description: 'Test claim 2',
      processingFee: '20.00',
      status: 'Approved'
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch claims on mount', async () => {
    mockedClaimsApi.getClaims.mockResolvedValue(mockClaims);

    const { result } = renderHook(() => useClaims(), { wrapper: createQueryWrapper() });

    expect(result.current.loading).toBe(true);
    expect(result.current.claims).toEqual([]);
    expect(result.current.error).toBe(null);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.claims).toHaveLength(mockClaims.length);
    expect(result.current.claims.map(c => c.id)).toEqual(expect.arrayContaining([1, 2]));
    expect(result.current.error).toBe(null);
    expect(mockedClaimsApi.getClaims).toHaveBeenCalledTimes(1);
  });

  it('should handle API errors', async () => {
    const errorMessage = 'Failed to fetch claims';
    mockedClaimsApi.getClaims.mockRejectedValue(new Error(errorMessage));

    const { result } = renderHook(() => useClaims(), { wrapper: createQueryWrapper() });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.claims).toEqual([]);
    expect(result.current.error).toBe('Failed to fetch claims');
  });

  it('should filter claims by search term', async () => {
    mockedClaimsApi.getClaims.mockResolvedValue(mockClaims);

    const { result } = renderHook(() => useClaims(), { wrapper: createQueryWrapper() });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Search by claim number
    act(() => {
      result.current.setSearchTerm('C001');
    });

    expect(result.current.claims).toHaveLength(1);
    expect(result.current.claims[0].number).toBe('C001');

    // Search by holder name
    act(() => {
      result.current.setSearchTerm('Jane');
    });

    expect(result.current.claims).toHaveLength(1);
    expect(result.current.claims[0].holder).toBe('Jane Smith');

    // Search by policy number
    act(() => {
      result.current.setSearchTerm('P002');
    });

    expect(result.current.claims).toHaveLength(1);
    expect(result.current.claims[0].policyNumber).toBe('P002');

    // Clear search
    act(() => {
      result.current.setSearchTerm('');
    });

    expect(result.current.claims).toHaveLength(2);
  });

  it('should filter claims by status', async () => {
    mockedClaimsApi.getClaims.mockResolvedValue(mockClaims);

    const { result } = renderHook(() => useClaims(), { wrapper: createQueryWrapper() });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Filter by Submitted status
    act(() => {
      result.current.setStatusFilter('Submitted');
    });

    expect(result.current.claims).toHaveLength(1);
    expect(result.current.claims[0].status).toBe('Submitted');

    // Filter by Approved status
    act(() => {
      result.current.setStatusFilter('Approved');
    });

    expect(result.current.claims).toHaveLength(1);
    expect(result.current.claims[0].status).toBe('Approved');

    // Clear filter
    act(() => {
      result.current.setStatusFilter('');
    });

    expect(result.current.claims).toHaveLength(2);
  });

  it('should sort claims', async () => {
    mockedClaimsApi.getClaims.mockResolvedValue(mockClaims);

    const { result } = renderHook(() => useClaims(), { wrapper: createQueryWrapper() });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Sort by largest claim amount
    act(() => {
      result.current.setSortBy('largest_claim_amount');
    });

    expect(result.current.claims[0].amount).toBe('200.00');
    expect(result.current.claims[1].amount).toBe('100.00');

    // Sort by smallest claim amount
    act(() => {
      result.current.setSortBy('smallest_claim_amount');
    });

    expect(result.current.claims[0].amount).toBe('100.00');
    expect(result.current.claims[1].amount).toBe('200.00');
  });

  it('should combine search, filter, and sort', async () => {
    const extendedMockClaims: Claim[] = [
      ...mockClaims,
      {
        id: 3,
        number: 'C003',
        incidentDate: '2024-01-03',
        createdAt: '2024-01-03T10:00:00.000Z',
        amount: '150.00',
        holder: 'John Smith',
        policyNumber: 'P003',
        insuredItem: 'Bike',
        description: 'Test claim 3',
        processingFee: '15.00',
        status: 'Submitted'
      }
    ];

    mockedClaimsApi.getClaims.mockResolvedValue(extendedMockClaims);

    const { result } = renderHook(() => useClaims(), { wrapper: createQueryWrapper() });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Search for "John" and filter by "Submitted" status
    act(() => {
      result.current.setSearchTerm('John');
      result.current.setStatusFilter('Submitted');
      result.current.setSortBy('largest_claim_amount');
    });

    expect(result.current.claims).toHaveLength(2); // John Doe and John Smith, both Submitted
    expect(result.current.claims[0].amount).toBe('150.00'); // John Smith (larger amount)
    expect(result.current.claims[1].amount).toBe('100.00'); // John Doe (smaller amount)
  });

  it('should provide refetch function', async () => {
    mockedClaimsApi.getClaims.mockResolvedValue(mockClaims);

    const { result } = renderHook(() => useClaims(), { wrapper: createQueryWrapper() });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(mockedClaimsApi.getClaims).toHaveBeenCalledTimes(1);

    // Call refetch
    await act(async () => {
      await result.current.refetch();
    });

    expect(mockedClaimsApi.getClaims).toHaveBeenCalledTimes(2);
  });

  it('should handle case-insensitive search', async () => {
    mockedClaimsApi.getClaims.mockResolvedValue(mockClaims);

    const { result } = renderHook(() => useClaims(), { wrapper: createQueryWrapper() });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Search with different cases
    act(() => {
      result.current.setSearchTerm('john');
    });
    expect(result.current.claims).toHaveLength(1);

    act(() => {
      result.current.setSearchTerm('JOHN');
    });
    expect(result.current.claims).toHaveLength(1);

    act(() => {
      result.current.setSearchTerm('JoHn');
    });
    expect(result.current.claims).toHaveLength(1);
  });
});