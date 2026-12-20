// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { ShareRouter, PublicBranchRouter } from '../share.router';

describe('Share Routers', () => {
  afterEach(() => {
    cleanup();
  });

  it('ShareRouter renders without crashing', () => {
    render(<ShareRouter />);
    expect(screen.getByText('Share Branch Queue')).toBeInTheDocument();
  });

  it('PublicBranchRouter renders without crashing', async () => {
    const element = await PublicBranchRouter({
      params: Promise.resolve({ branchId: 'branch-123' }),
    });
    render(element);
    expect(screen.getByText('Live Queue Coming Soon')).toBeInTheDocument();
    expect(screen.getByText('branch-123')).toBeInTheDocument();
  });
});
