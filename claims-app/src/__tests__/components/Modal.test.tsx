import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Modal from '../../components/Modal';

describe('Modal', () => {
  const mockOnClose = jest.fn();
  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    title: 'Test Modal',
    children: <div>Modal content</div>
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render when isOpen is true', () => {
    render(<Modal {...defaultProps} />);
    
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Modal content')).toBeInTheDocument();
  });

  it('should not render when isOpen is false', () => {
    render(<Modal {...defaultProps} isOpen={false} />);
    
    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
    expect(screen.queryByText('Modal content')).not.toBeInTheDocument();
  });

  it('should call onClose when close button is clicked', async () => {
    const user = userEvent.setup();
    render(<Modal {...defaultProps} />);
    
    const closeButton = screen.getByText('×');
    await user.click(closeButton);
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when Close button is clicked', async () => {
    const user = userEvent.setup();
    render(<Modal {...defaultProps} />);
    
    const closeButton = screen.getByRole('button', { name: /close/i });
    await user.click(closeButton);
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should call onClose when backdrop is clicked', async () => {
    const user = userEvent.setup();
    render(<Modal {...defaultProps} />);
    
    // Click on the backdrop (the overlay)
    const backdrop = document.querySelectorAll('.fixed.inset-0')[1]; // Get the second one (backdrop)
    expect(backdrop).toBeInTheDocument();
    
    if (backdrop) {
      await user.click(backdrop);
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    }
  });

  it('should call onClose when Escape key is pressed', async () => {
    const user = userEvent.setup();
    render(<Modal {...defaultProps} />);
    
    await user.keyboard('{Escape}');
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should not call onClose when modal content is clicked', async () => {
    const user = userEvent.setup();
    render(<Modal {...defaultProps} />);
    
    const modalContent = screen.getByText('Modal content');
    await user.click(modalContent);
    
    expect(mockOnClose).not.toHaveBeenCalled();
  });

  it('should render custom title', () => {
    render(<Modal {...defaultProps} title="Custom Title" />);
    
    expect(screen.getByText('Custom Title')).toBeInTheDocument();
    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
  });

  it('should render custom children', () => {
    const customChildren = (
      <div>
        <h2>Custom Content</h2>
        <p>This is custom modal content</p>
      </div>
    );
    
    render(<Modal {...defaultProps} children={customChildren} />);
    
    expect(screen.getByText('Custom Content')).toBeInTheDocument();
    expect(screen.getByText('This is custom modal content')).toBeInTheDocument();
  });

  it('should have proper ARIA attributes', () => {
    render(<Modal {...defaultProps} />);
    
    const modal = screen.getByRole('dialog', { hidden: true });
    expect(modal).toBeInTheDocument();
  });

  it('should trap focus within modal', async () => {
    const user = userEvent.setup();
    render(<Modal {...defaultProps} />);
    
    const closeButtonX = screen.getByText('×').closest('button');
    const closeButtonText = screen.getByRole('button', { name: /close/i });
    
    // Tab should cycle through focusable elements
    await user.tab();
    expect(closeButtonX).toHaveFocus();
    
    await user.tab();
    expect(closeButtonText).toHaveFocus();
  });

  it('should handle multiple escape key presses', async () => {
    const user = userEvent.setup();
    render(<Modal {...defaultProps} />);
    
    await user.keyboard('{Escape}');
    await user.keyboard('{Escape}');
    
    // Should only call onClose once per press
    expect(mockOnClose).toHaveBeenCalledTimes(2);
  });

  it('should clean up event listeners on unmount', () => {
    const addEventListenerSpy = jest.spyOn(document, 'addEventListener');
    const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');
    
    const { unmount } = render(<Modal {...defaultProps} />);
    
    expect(addEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
    
    unmount();
    
    expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
    
    addEventListenerSpy.mockRestore();
    removeEventListenerSpy.mockRestore();
  });

  it('should not add event listeners when modal is closed', () => {
    const addEventListenerSpy = jest.spyOn(document, 'addEventListener');
    
    render(<Modal {...defaultProps} isOpen={false} />);
    
    expect(addEventListenerSpy).not.toHaveBeenCalled();
    
    addEventListenerSpy.mockRestore();
  });

  it('should handle re-opening after closing', () => {
    const { rerender } = render(<Modal {...defaultProps} isOpen={false} />);
    
    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
    
    rerender(<Modal {...defaultProps} isOpen={true} />);
    
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Modal content')).toBeInTheDocument();
  });

  it('should have correct CSS classes for layout', () => {
    render(<Modal {...defaultProps} />);
    
    // Check for modal container classes
    const container = document.querySelector('.fixed.inset-0.z-50.overflow-y-auto');
    expect(container).toBeInTheDocument();
    
    // Check for backdrop classes
    const backdrop = document.querySelectorAll('.fixed.inset-0')[1]; // Get the second one (backdrop)
    expect(backdrop).toBeInTheDocument();
    
    // Check for modal content classes
    const modalContent = document.querySelector('.bg-white.rounded-lg');
    expect(modalContent).toBeInTheDocument();
  });

  it('should handle complex children content', () => {
    const complexChildren = (
      <div>
        <form>
          <input type="text" placeholder="Test input" />
          <button type="submit">Submit</button>
        </form>
        <ul>
          <li>Item 1</li>
          <li>Item 2</li>
        </ul>
      </div>
    );
    
    render(<Modal {...defaultProps} children={complexChildren} />);
    
    expect(screen.getByPlaceholderText('Test input')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument();
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });
});