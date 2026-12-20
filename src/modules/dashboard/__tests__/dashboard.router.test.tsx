// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { DashboardLayoutRouter } from '../dashboard.router';

describe('DashboardLayoutRouter', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders without crashing', () => {
    render(
      <DashboardLayoutRouter>
        <div>dashboard content</div>
      </DashboardLayoutRouter>,
    );
    expect(screen.getByText('QueueOS')).toBeInTheDocument();
    expect(screen.getByText('dashboard content')).toBeInTheDocument();
  });
});
