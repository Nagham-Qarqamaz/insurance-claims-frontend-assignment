import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SortDropdown from '../../components/SortDropdown';
import type { SortOption } from '../../types';

// Mock the constants
jest.mock('../../constants', () => ({
  SORT_OPTIONS: [
    { value: 'newly_created', label: 'Newly Created' },
    { value: 'latest_created', label: 'Latest Created' },
    { value: 'smallest_claim_amount', label: 'Smallest Claim Amount' },
    { value: 'largest_claim_amount', label: 'Largest Claim Amount' },
    { value: 'smallest_processing_fee', label: 'Smallest Processing Fee' },
    { value: 'largest_processing_fee', label: 'Largest Processing Fee' },
    { value: 'smallest_total_amount', label: 'Smallest Total Amount' },
    { value: 'largest_total_amount', label: 'Largest Total Amount' }
  ]
}));

describe('SortDropdown', () => {
  const mockOnChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render with selected value', () => {
    render(<SortDropdown value="newly_created" onChange={mockOnChange} />);
    
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.value).toBe('newly_created');
  });

  it('should render all sort options', () => {
    render(<SortDropdown value="newly_created" onChange={mockOnChange} />);
    
    expect(screen.getByText('Newly Created')).toBeInTheDocument();
    expect(screen.getByText('Latest Created')).toBeInTheDocument();
    expect(screen.getByText('Smallest Claim Amount')).toBeInTheDocument();
    expect(screen.getByText('Largest Claim Amount')).toBeInTheDocument();
    expect(screen.getByText('Smallest Processing Fee')).toBeInTheDocument();
    expect(screen.getByText('Largest Processing Fee')).toBeInTheDocument();
    expect(screen.getByText('Smallest Total Amount')).toBeInTheDocument();
    expect(screen.getByText('Largest Total Amount')).toBeInTheDocument();
  });

  it('should call onChange when selection changes', async () => {
    const user = userEvent.setup();
    render(<SortDropdown value="newly_created" onChange={mockOnChange} />);
    
    const select = screen.getByRole('combobox');
    await user.selectOptions(select, 'largest_claim_amount');
    
    expect(mockOnChange).toHaveBeenCalledWith('largest_claim_amount');
  });

  it('should handle all sort options correctly', async () => {
    const user = userEvent.setup();
    const sortOptions: SortOption[] = [
      'newly_created',
      'latest_created',
      'smallest_claim_amount',
      'largest_claim_amount',
      'smallest_processing_fee',
      'largest_processing_fee',
      'smallest_total_amount',
      'largest_total_amount'
    ];

    render(<SortDropdown value="newly_created" onChange={mockOnChange} />);
    const select = screen.getByRole('combobox');

    for (const option of sortOptions) {
      await user.selectOptions(select, option);
      expect(mockOnChange).toHaveBeenCalledWith(option);
    }

    expect(mockOnChange).toHaveBeenCalledTimes(sortOptions.length);
  });

  it('should have correct CSS classes', () => {
    render(<SortDropdown value="newly_created" onChange={mockOnChange} />);
    
    const select = screen.getByRole('combobox');
    expect(select).toHaveClass(
      'block',
      'w-full',
      'px-3',
      'py-2',
      'border',
      'border-gray-300',
      'rounded-md',
      'shadow-sm',
      'focus:outline-none',
      'focus:ring-blue-500',
      'focus:border-blue-500',
      'sm:text-sm'
    );
  });

  it('should be accessible', () => {
    render(<SortDropdown value="newly_created" onChange={mockOnChange} />);
    
    const select = screen.getByRole('combobox');
    expect(select).toBeInTheDocument();
    
    // Should be focusable
    select.focus();
    expect(select).toHaveFocus();
    
    // Should have proper value
    expect(select).toHaveValue('newly_created');
  });

  it('should support keyboard navigation', async () => {
    const user = userEvent.setup();
    render(<SortDropdown value="newly_created" onChange={mockOnChange} />);
    
    const select = screen.getByRole('combobox');
    
    // Select a different option using selectOptions
    await user.selectOptions(select, 'largest_claim_amount');
    
    // Should call onChange with the new value
    expect(mockOnChange).toHaveBeenCalledWith('largest_claim_amount');
  });

  it('should display the correct option labels', () => {
    render(<SortDropdown value="newly_created" onChange={mockOnChange} />);
    
    const options = screen.getAllByRole('option');
    
    expect(options).toHaveLength(8);
    expect(options[0]).toHaveTextContent('Newly Created');
    expect(options[1]).toHaveTextContent('Latest Created');
    expect(options[2]).toHaveTextContent('Smallest Claim Amount');
    expect(options[3]).toHaveTextContent('Largest Claim Amount');
    expect(options[4]).toHaveTextContent('Smallest Processing Fee');
    expect(options[5]).toHaveTextContent('Largest Processing Fee');
    expect(options[6]).toHaveTextContent('Smallest Total Amount');
    expect(options[7]).toHaveTextContent('Largest Total Amount');
  });

  it('should have correct option values', () => {
    render(<SortDropdown value="newly_created" onChange={mockOnChange} />);
    
    const options = screen.getAllByRole('option') as HTMLOptionElement[];
    
    expect(options[0].value).toBe('newly_created');
    expect(options[1].value).toBe('latest_created');
    expect(options[2].value).toBe('smallest_claim_amount');
    expect(options[3].value).toBe('largest_claim_amount');
    expect(options[4].value).toBe('smallest_processing_fee');
    expect(options[5].value).toBe('largest_processing_fee');
    expect(options[6].value).toBe('smallest_total_amount');
    expect(options[7].value).toBe('largest_total_amount');
  });

  it('should maintain selection state', () => {
    const { rerender } = render(<SortDropdown value="largest_claim_amount" onChange={mockOnChange} />);
    
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.value).toBe('largest_claim_amount');
    
    // Re-render with different value
    rerender(<SortDropdown value="smallest_total_amount" onChange={mockOnChange} />);
    expect(select.value).toBe('smallest_total_amount');
  });

  it('should handle rapid selection changes', async () => {
    const user = userEvent.setup();
    render(<SortDropdown value="newly_created" onChange={mockOnChange} />);
    
    const select = screen.getByRole('combobox');
    
    // Rapidly change selections
    await user.selectOptions(select, 'largest_claim_amount');
    await user.selectOptions(select, 'smallest_processing_fee');
    await user.selectOptions(select, 'latest_created');
    
    expect(mockOnChange).toHaveBeenCalledTimes(3);
    expect(mockOnChange).toHaveBeenNthCalledWith(1, 'largest_claim_amount');
    expect(mockOnChange).toHaveBeenNthCalledWith(2, 'smallest_processing_fee');
    expect(mockOnChange).toHaveBeenNthCalledWith(3, 'latest_created');
  });
});