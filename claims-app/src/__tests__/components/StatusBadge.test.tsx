import React from 'react';
import { render, screen } from '@testing-library/react';
import StatusBadge from '../../components/StatusBadge';
import type { ClaimStatus } from '../../types';

describe('StatusBadge', () => {
  const statuses: ClaimStatus[] = ['Submitted', 'Approved', 'Processed', 'Completed', 'Rejected'];

  it.each(statuses)('should render %s status correctly', (status) => {
    render(<StatusBadge status={status} />);
    
    const badge = screen.getByText(status);
    expect(badge).toBeInTheDocument();
  });

  it('should render Submitted status with correct classes', () => {
    render(<StatusBadge status="Submitted" />);
    
    const badge = screen.getByText('Submitted');
    expect(badge).toHaveClass('bg-blue-100', 'text-blue-800');
  });

  it('should render Approved status with correct classes', () => {
    render(<StatusBadge status="Approved" />);
    
    const badge = screen.getByText('Approved');
    expect(badge).toHaveClass('bg-green-100', 'text-green-800');
  });

  it('should render Processed status with correct classes', () => {
    render(<StatusBadge status="Processed" />);
    
    const badge = screen.getByText('Processed');
    expect(badge).toHaveClass('bg-yellow-100', 'text-yellow-800');
  });

  it('should render Completed status with correct classes', () => {
    render(<StatusBadge status="Completed" />);
    
    const badge = screen.getByText('Completed');
    expect(badge).toHaveClass('bg-emerald-100', 'text-emerald-800');
  });

  it('should render Rejected status with correct classes', () => {
    render(<StatusBadge status="Rejected" />);
    
    const badge = screen.getByText('Rejected');
    expect(badge).toHaveClass('bg-red-100', 'text-red-800');
  });

  it('should have base CSS classes', () => {
    render(<StatusBadge status="Submitted" />);
    
    const badge = screen.getByText('Submitted');
    expect(badge).toHaveClass(
      'inline-flex',
      'items-center',
      'px-2.5',
      'py-0.5',
      'rounded-full',
      'text-xs',
      'font-medium'
    );
  });

  it('should be a span element', () => {
    render(<StatusBadge status="Submitted" />);
    
    const badge = screen.getByText('Submitted');
    expect(badge.tagName).toBe('SPAN');
  });

  it('should handle unknown status gracefully', () => {
    // This tests the default case in the switch statement
    const unknownStatus = 'Unknown' as ClaimStatus;
    render(<StatusBadge status={unknownStatus} />);
    
    const badge = screen.getByText('Unknown');
    expect(badge).toHaveClass('bg-gray-100', 'text-gray-800');
  });

  it('should be accessible', () => {
    render(<StatusBadge status="Submitted" />);
    
    const badge = screen.getByText('Submitted');
    
    // Should be readable by screen readers
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent('Submitted');
  });

  it('should maintain consistent styling across all statuses', () => {
    const { rerender } = render(<StatusBadge status="Submitted" />);
    
    statuses.forEach(status => {
      rerender(<StatusBadge status={status} />);
      const badge = screen.getByText(status);
      
      // All badges should have the same base classes
      expect(badge).toHaveClass(
        'inline-flex',
        'items-center',
        'px-2.5',
        'py-0.5',
        'rounded-full',
        'text-xs',
        'font-medium'
      );
    });
  });

  it('should render with proper contrast for accessibility', () => {
    // Test that each status has a background and text color combination
    const statusColorMap = {
      'Submitted': { bg: 'bg-blue-100', text: 'text-blue-800' },
      'Approved': { bg: 'bg-green-100', text: 'text-green-800' },
      'Processed': { bg: 'bg-yellow-100', text: 'text-yellow-800' },
      'Completed': { bg: 'bg-emerald-100', text: 'text-emerald-800' },
      'Rejected': { bg: 'bg-red-100', text: 'text-red-800' }
    };

    Object.entries(statusColorMap).forEach(([status, colors]) => {
      const { rerender } = render(<StatusBadge status={status as ClaimStatus} />);
      const badge = screen.getByText(status);
      
      expect(badge).toHaveClass(colors.bg, colors.text);
      
      rerender(<div />); // Clean up
    });
  });
});