export type ClaimStatus = 'Submitted' | 'Approved' | 'Processed' | 'Completed' | 'Rejected';

export interface Claim {
  id: number;
  number: string;
  incidentDate: string;
  createdAt: string;
  amount: string;
  holder: string;
  policyNumber: string;
  insuredItem: string;
  description: string;
  processingFee: string;
  status: ClaimStatus;
}

export interface Policy {
  number: string;
  holder: string;
}

export interface CreateClaimForm {
  policyNumber: string;
  holder: string;
  insuredItem: string;
  amount: string;
  description: string;
  incidentDate: string;
  processingFee: string;
}

export interface CreateClaimPayload {
  policyNumber: string;
  holder: string;
  insuredItem: string;
  insuredName: string;
  amount: string;
  description: string;
  incidentDate: string;
  processingFee: string;
}

export type SortOption = 
  | 'newly_created'
  | 'latest_created'
  | 'smallest_claim_amount'
  | 'largest_claim_amount'
  | 'smallest_processing_fee'
  | 'largest_processing_fee'
  | 'smallest_total_amount'
  | 'largest_total_amount';