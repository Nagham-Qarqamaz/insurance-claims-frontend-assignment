import type { ClaimStatus, SortOption } from '../types';

export const CLAIM_STATUSES: ClaimStatus[] = [
  'Submitted',
  'Approved',
  'Processed',
  'Completed',
  'Rejected'
];

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newly_created', label: 'Newest First' },
  { value: 'latest_created', label: 'Oldest First' },
  { value: 'smallest_claim_amount', label: 'Claim Amount (Low to High)' },
  { value: 'largest_claim_amount', label: 'Claim Amount (High to Low)' },
  { value: 'smallest_processing_fee', label: 'Processing Fee (Low to High)' },
  { value: 'largest_processing_fee', label: 'Processing Fee (High to Low)' },
  { value: 'smallest_total_amount', label: 'Total Amount (Low to High)' },
  { value: 'largest_total_amount', label: 'Total Amount (High to Low)' }
];