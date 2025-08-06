import {
  calculateTotalAmount,
  formatCurrency,
  formatDate,
  sortClaims
} from '../../utils/index';
import type { Claim } from '../../types';

describe('Utils', () => {
  describe('calculateTotalAmount', () => {
    it('should calculate total amount correctly', () => {
      const claim: Claim = {
        id: 1,
        number: 'C001',
        incidentDate: '2024-01-01',
        createdAt: '2024-01-02',
        amount: '100.50',
        holder: 'John Doe',
        policyNumber: 'P001',
        insuredItem: 'Car',
        description: 'Test claim',
        processingFee: '25.75',
        status: 'Submitted'
      };

      expect(calculateTotalAmount(claim)).toBe(126.25);
    });

    it('should handle string numbers', () => {
      const claim: Claim = {
        id: 1,
        number: 'C001',
        incidentDate: '2024-01-01',
        createdAt: '2024-01-02',
        amount: '1000',
        holder: 'John Doe',
        policyNumber: 'P001',
        insuredItem: 'Car',
        description: 'Test claim',
        processingFee: '50',
        status: 'Submitted'
      };

      expect(calculateTotalAmount(claim)).toBe(1050);
    });
  });

  describe('formatCurrency', () => {
    it('should format number to currency', () => {
      expect(formatCurrency(100.5)).toBe('$100.50');
      expect(formatCurrency(1000)).toBe('$1000.00');
      expect(formatCurrency(0)).toBe('$0.00');
    });

    it('should format string to currency', () => {
      expect(formatCurrency('100.5')).toBe('$100.50');
      expect(formatCurrency('1000')).toBe('$1000.00');
      expect(formatCurrency('0')).toBe('$0.00');
    });
  });

  describe('formatDate', () => {
    it('should format date string correctly', () => {
      const result = formatDate('2024-12-25');
      expect(result).toBe('Dec 25, 2024');
    });

    it('should handle different date formats', () => {
      const result = formatDate('2024-01-01T00:00:00.000Z');
      expect(result).toBe('Jan 1, 2024');
    });
  });

  describe('sortClaims', () => {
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
        holder: 'Jane Doe',
        policyNumber: 'P002',
        insuredItem: 'House',
        description: 'Test claim 2',
        processingFee: '20.00',
        status: 'Approved'
      }
    ];

    it('should sort by newly created (descending)', () => {
      const result = sortClaims(mockClaims, 'newly_created');
      expect(result[0].id).toBe(2);
      expect(result[1].id).toBe(1);
    });

    it('should sort by latest created (ascending)', () => {
      const result = sortClaims(mockClaims, 'latest_created');
      expect(result[0].id).toBe(1);
      expect(result[1].id).toBe(2);
    });

    it('should sort by smallest claim amount', () => {
      const result = sortClaims(mockClaims, 'smallest_claim_amount');
      expect(result[0].amount).toBe('100.00');
      expect(result[1].amount).toBe('200.00');
    });

    it('should sort by largest claim amount', () => {
      const result = sortClaims(mockClaims, 'largest_claim_amount');
      expect(result[0].amount).toBe('200.00');
      expect(result[1].amount).toBe('100.00');
    });

    it('should sort by smallest processing fee', () => {
      const result = sortClaims(mockClaims, 'smallest_processing_fee');
      expect(result[0].processingFee).toBe('10.00');
      expect(result[1].processingFee).toBe('20.00');
    });

    it('should sort by largest processing fee', () => {
      const result = sortClaims(mockClaims, 'largest_processing_fee');
      expect(result[0].processingFee).toBe('20.00');
      expect(result[1].processingFee).toBe('10.00');
    });

    it('should sort by smallest total amount', () => {
      const result = sortClaims(mockClaims, 'smallest_total_amount');
      expect(calculateTotalAmount(result[0])).toBe(110);
      expect(calculateTotalAmount(result[1])).toBe(220);
    });

    it('should sort by largest total amount', () => {
      const result = sortClaims(mockClaims, 'largest_total_amount');
      expect(calculateTotalAmount(result[0])).toBe(220);
      expect(calculateTotalAmount(result[1])).toBe(110);
    });

    it('should handle same creation time by using ID for newly_created sort', () => {
      const sameDateClaims: Claim[] = [
        { ...mockClaims[0], id: 3, createdAt: '2024-01-01T10:00:00.000Z' },
        { ...mockClaims[1], id: 1, createdAt: '2024-01-01T10:00:00.000Z' }
      ];
      
      const result = sortClaims(sameDateClaims, 'newly_created');
      expect(result[0].id).toBe(3);
      expect(result[1].id).toBe(1);
    });
  });
});