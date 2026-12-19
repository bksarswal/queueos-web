// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { ServiceForm } from '../components/ServiceForm';

describe('ServiceForm', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('rejects duration_mins 4 and 481, and accepts 5 and 480', async () => {
    const onSubmit = vi.fn();
    render(<ServiceForm open onCancel={vi.fn()} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText(/service name/i), {
      target: { value: 'Haircut' },
    });
    fireEvent.change(screen.getByLabelText(/price/i), {
      target: { value: '300' },
    });

    const durationInput = screen.getByLabelText(/duration/i);

    fireEvent.change(durationInput, { target: { value: '4' } });
    fireEvent.click(screen.getByRole('button', { name: /save/i }));
    await waitFor(() => {
      expect(onSubmit).not.toHaveBeenCalled();
    });

    fireEvent.change(durationInput, { target: { value: '481' } });
    fireEvent.click(screen.getByRole('button', { name: /save/i }));
    await waitFor(() => {
      expect(onSubmit).not.toHaveBeenCalled();
    });

    fireEvent.change(durationInput, { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: /save/i }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        name: 'Haircut',
        duration_mins: 5,
        price: 300,
      });
    });

    onSubmit.mockClear();
    fireEvent.change(screen.getByLabelText(/service name/i), {
      target: { value: 'Bridal' },
    });
    fireEvent.change(screen.getByLabelText(/price/i), {
      target: { value: '2000' },
    });
    fireEvent.change(screen.getByLabelText(/duration/i), {
      target: { value: '480' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save/i }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        name: 'Bridal',
        duration_mins: 480,
        price: 2000,
      });
    });
  });
});
