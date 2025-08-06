import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from '../../components/SearchBar';

describe('SearchBar', () => {
  const mockOnChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render with default placeholder', () => {
    render(<SearchBar value="" onChange={mockOnChange} />);
    
    const input = screen.getByPlaceholderText('Search by claim ID, holder name, or policy number');
    expect(input).toBeInTheDocument();
  });

  it('should render with custom placeholder', () => {
    render(<SearchBar value="" onChange={mockOnChange} placeholder="Custom placeholder" />);
    
    const input = screen.getByPlaceholderText('Custom placeholder');
    expect(input).toBeInTheDocument();
  });

  it('should display the current value', () => {
    render(<SearchBar value="test search" onChange={mockOnChange} />);
    
    const input = screen.getByDisplayValue('test search');
    expect(input).toBeInTheDocument();
  });

  it('should call onChange when typing', async () => {
    const user = userEvent.setup();
    render(<SearchBar value="" onChange={mockOnChange} />);
    
    const input = screen.getByRole('textbox');
    await user.type(input, 'test');
    
    expect(mockOnChange).toHaveBeenCalledTimes(4); // Once for each character
    expect(mockOnChange).toHaveBeenCalledWith('t');
    expect(mockOnChange).toHaveBeenCalledWith('e');
    expect(mockOnChange).toHaveBeenCalledWith('s');
    expect(mockOnChange).toHaveBeenCalledWith('t');
  });

  it('should show clear button when value is not empty', () => {
    render(<SearchBar value="search term" onChange={mockOnChange} />);
    
    const clearButton = screen.getByRole('button');
    expect(clearButton).toBeInTheDocument();
    expect(clearButton).toHaveTextContent('×');
  });

  it('should not show clear button when value is empty', () => {
    render(<SearchBar value="" onChange={mockOnChange} />);
    
    const clearButton = screen.queryByRole('button');
    expect(clearButton).not.toBeInTheDocument();
  });

  it('should clear value when clear button is clicked', async () => {
    const user = userEvent.setup();
    render(<SearchBar value="search term" onChange={mockOnChange} />);
    
    const clearButton = screen.getByRole('button');
    await user.click(clearButton);
    
    expect(mockOnChange).toHaveBeenCalledWith('');
  });

  it('should handle onChange with empty string', () => {
    render(<SearchBar value="test" onChange={mockOnChange} />);
    
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '' } });
    
    expect(mockOnChange).toHaveBeenCalledWith('');
  });

  it('should have correct CSS classes', () => {
    render(<SearchBar value="" onChange={mockOnChange} />);
    
    const container = screen.getByRole('textbox').parentElement;
    expect(container).toHaveClass('relative');
    
    const input = screen.getByRole('textbox');
    expect(input).toHaveClass('block', 'w-full', 'px-3', 'py-2', 'border', 'border-gray-300', 'rounded-md');
  });

  it('should be accessible', () => {
    render(<SearchBar value="" onChange={mockOnChange} />);
    
    const input = screen.getByRole('textbox');
    expect(input).toBeInTheDocument();
    
    // Should be focusable
    input.focus();
    expect(input).toHaveFocus();
  });

  it('should handle special characters', async () => {
    const user = userEvent.setup();
    render(<SearchBar value="" onChange={mockOnChange} />);
    
    const input = screen.getByRole('textbox');
    await user.type(input, 'T-1');
    
    expect(mockOnChange).toHaveBeenCalledTimes(3);
    expect(mockOnChange).toHaveBeenCalledWith('T');
    expect(mockOnChange).toHaveBeenCalledWith('-');
    expect(mockOnChange).toHaveBeenCalledWith('1');
  });

  it('should handle paste events', () => {
    render(<SearchBar value="" onChange={mockOnChange} />);
    
    const input = screen.getByRole('textbox');
    fireEvent.paste(input, {
      clipboardData: {
        getData: () => 'pasted content'
      }
    });
    
    fireEvent.change(input, { target: { value: 'pasted content' } });
    expect(mockOnChange).toHaveBeenCalledWith('pasted content');
  });
});