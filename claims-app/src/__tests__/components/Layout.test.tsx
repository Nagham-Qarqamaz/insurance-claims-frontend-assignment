import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import Layout from '../../components/Layout';

// Mock the Modal component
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

describe('Layout Component', () => {
  const renderWithRouter = (path = '/') => {
    return render(
      <MemoryRouter initialEntries={[path]}>
        <Layout />
      </MemoryRouter>
    );
  };

  it('renders the header with Claims Portal title', () => {
    renderWithRouter();
    expect(screen.getByText('Claims Portal')).toBeInTheDocument();
  });

  it('renders navigation links', () => {
    renderWithRouter();
    expect(screen.getByText('Claims List')).toBeInTheDocument();
    expect(screen.getByText('Create Claim')).toBeInTheDocument();
  });

  it('navigation links have correct href attributes', () => {
    renderWithRouter();
    const claimsListLink = screen.getByText('Claims List');
    const createClaimLink = screen.getByText('Create Claim');
    
    expect(claimsListLink.closest('a')).toHaveAttribute('href', '/');
    expect(createClaimLink.closest('a')).toHaveAttribute('href', '/create');
  });

  it('should show admin welcome modal when admin=true in URL', () => {
    renderWithRouter('/?admin=true');

    expect(screen.getByTestId('modal')).toBeInTheDocument();
    expect(screen.getByText('Welcome Admin!')).toBeInTheDocument();
    expect(screen.getByText('Welcome to Claims Admin Portal')).toBeInTheDocument();
    expect(screen.getByText(/You have administrative access/)).toBeInTheDocument();
  });

  it('should not show admin modal by default', () => {
    renderWithRouter();

    expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
  });

  it('should close admin modal when close button is clicked', async () => {
    const user = userEvent.setup();
    renderWithRouter('/?admin=true');

    expect(screen.getByTestId('modal')).toBeInTheDocument();

    const closeButton = screen.getByText('Close');
    await user.click(closeButton);

    await waitFor(() => {
      expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
    });
  });

  it('should highlight active navigation link', () => {
    renderWithRouter('/');
    
    const claimsListLink = screen.getByText('Claims List');
    const createClaimLink = screen.getByText('Create Claim');
    
    expect(claimsListLink.closest('a')).toHaveClass('bg-blue-100', 'text-blue-700');
    expect(createClaimLink.closest('a')).not.toHaveClass('bg-blue-100', 'text-blue-700');
  });

  it('should highlight create claim link when on create page', () => {
    renderWithRouter('/create');
    
    const claimsListLink = screen.getByText('Claims List');
    const createClaimLink = screen.getByText('Create Claim');
    
    expect(claimsListLink.closest('a')).not.toHaveClass('bg-blue-100', 'text-blue-700');
    expect(createClaimLink.closest('a')).toHaveClass('bg-blue-100', 'text-blue-700');
  });
});