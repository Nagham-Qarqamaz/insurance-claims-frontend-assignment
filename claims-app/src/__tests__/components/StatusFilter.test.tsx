import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StatusFilter from '../../components/StatusFilter';
import type { ClaimStatus } from '../../types';

// Mock the constants
jest.mock('../../constants', () => ({
  CLAIM_STATUSES: ['Submitted', 'Approved', 'Processed', 'Completed', 'Rejected']
}));

describe('StatusFilter', () => {
  const mockOnChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render all status buttons', () => {
    render(<StatusFilter value="" onChange={mockOnChange} />);
    
    expect(screen.getByText('All Statuses')).toBeInTheDocument();
    expect(screen.getByText('Submitted')).toBeInTheDocument();
    expect(screen.getByText('Approved')).toBeInTheDocument();
    expect(screen.getByText('Processed')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.getByText('Rejected')).toBeInTheDocument();
  });

  it('should highlight "All Statuses" when value is empty', () => {
    render(<StatusFilter value="" onChange={mockOnChange} />);
    
    const allStatusesButton = screen.getByText('All Statuses');
    expect(allStatusesButton).toHaveClass('bg-blue-600', 'text-white');
  });

  it('should highlight selected status', () => {
    render(<StatusFilter value="Submitted" onChange={mockOnChange} />);
    
    const submittedButton = screen.getByText('Submitted');
    expect(submittedButton).toHaveClass('bg-blue-600', 'text-white');
    
    const allStatusesButton = screen.getByText('All Statuses');
    expect(allStatusesButton).toHaveClass('bg-gray-100', 'text-gray-700');
  });

  it('should call onChange with empty string when "All Statuses" is clicked', async () => {
    const user = userEvent.setup();
    render(<StatusFilter value="Submitted" onChange={mockOnChange} />);
    
    const allStatusesButton = screen.getByText('All Statuses');
    await user.click(allStatusesButton);
    
    expect(mockOnChange).toHaveBeenCalledWith('');
  });

  it('should call onChange with status when status button is clicked', async () => {
    const user = userEvent.setup();
    render(<StatusFilter value="" onChange={mockOnChange} />);
    
    const submittedButton = screen.getByText('Submitted');
    await user.click(submittedButton);
    
    expect(mockOnChange).toHaveBeenCalledWith('Submitted');
  });

  it('should handle clicking the same status again', async () => {
    const user = userEvent.setup();
    render(<StatusFilter value="Approved" onChange={mockOnChange} />);
    
    const approvedButton = screen.getByText('Approved');
    await user.click(approvedButton);
    
    expect(mockOnChange).toHaveBeenCalledWith('Approved');
  });

  it('should apply correct hover classes for unselected buttons', () => {
    render(<StatusFilter value="Submitted" onChange={mockOnChange} />);
    
    const approvedButton = screen.getByText('Approved');
    expect(approvedButton).toHaveClass('bg-gray-100', 'text-gray-700', 'hover:bg-gray-200');
  });

  it('should be keyboard accessible', async () => {
    const user = userEvent.setup();
    render(<StatusFilter value="" onChange={mockOnChange} />);
    
    const submittedButton = screen.getByText('Submitted');
    
    // Focus and press Enter
    submittedButton.focus();
    await user.keyboard('{Enter}');
    
    expect(mockOnChange).toHaveBeenCalledWith('Submitted');
  });

  it('should support tab navigation', async () => {
    const user = userEvent.setup();
    render(<StatusFilter value="" onChange={mockOnChange} />);
    
    // Tab through buttons
    await user.tab();
    expect(screen.getByText('All Statuses')).toHaveFocus();
    
    await user.tab();
    expect(screen.getByText('Submitted')).toHaveFocus();
    
    await user.tab();
    expect(screen.getByText('Approved')).toHaveFocus();
  });

  it('should handle different status types', async () => {
    const user = userEvent.setup();
    const statuses: (ClaimStatus | '')[] = ['', 'Submitted', 'Approved', 'Processed', 'Completed', 'Rejected'];
    
    for (const status of statuses) {
      const { rerender } = render(<StatusFilter value={status} onChange={mockOnChange} />);
      
      if (status === '') {
        expect(screen.getByText('All Statuses')).toHaveClass('bg-blue-600', 'text-white');
      } else {
        expect(screen.getByText(status)).toHaveClass('bg-blue-600', 'text-white');
      }
      
      rerender(<div />); // Clean up
    }
  });

  it('should maintain button functionality after multiple clicks', async () => {
    const user = userEvent.setup();
    render(<StatusFilter value="" onChange={mockOnChange} />);
    
    const submittedButton = screen.getByText('Submitted');
    const approvedButton = screen.getByText('Approved');
    const allStatusesButton = screen.getByText('All Statuses');
    
    // Click multiple buttons in sequence
    await user.click(submittedButton);
    await user.click(approvedButton);
    await user.click(allStatusesButton);
    await user.click(submittedButton);
    
    expect(mockOnChange).toHaveBeenCalledTimes(4);
    expect(mockOnChange).toHaveBeenNthCalledWith(1, 'Submitted');
    expect(mockOnChange).toHaveBeenNthCalledWith(2, 'Approved');
    expect(mockOnChange).toHaveBeenNthCalledWith(3, '');
    expect(mockOnChange).toHaveBeenNthCalledWith(4, 'Submitted');
  });

  it('should have proper flexbox layout', () => {
    render(<StatusFilter value="" onChange={mockOnChange} />);
    
    const container = screen.getByText('All Statuses').parentElement;
    expect(container).toHaveClass('flex', 'flex-wrap', 'gap-2');
  });

  it('should have consistent button styling', () => {
    render(<StatusFilter value="" onChange={mockOnChange} />);
    
    const buttons = screen.getAllByRole('button');
    
    buttons.forEach(button => {
      expect(button).toHaveClass(
        'px-3',
        'py-1',
        'rounded-md',
        'text-sm',
        'font-medium',
        'transition-colors'
      );
    });
  });
});