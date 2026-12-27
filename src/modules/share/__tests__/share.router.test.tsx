// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { ShareRouter } from '../share.router';

describe('Share Routers', () => {
  afterEach(() => {
    cleanup();
  });

  it('ShareRouter renders without crashing', () => {
    render(<ShareRouter />);
    expect(screen.getByText('Share Branch Queue')).toBeInTheDocument();
  });
});
