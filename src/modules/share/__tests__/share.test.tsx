// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { buildBranchPublicUrl } from '../share.utils';
import { BranchQr } from '../components/BranchQr';

describe('Share module', () => {
  afterEach(() => {
    cleanup();
  });

  it('buildBranchPublicUrl returns ${origin}/b/${branchId} exactly', () => {
    expect(buildBranchPublicUrl('https://queueos.app', 'branch-123')).toBe(
      'https://queueos.app/b/branch-123',
    );
  });

  it('BranchQr renders with the link value', () => {
    const url = 'https://queueos.app/b/branch-123';
    render(<BranchQr url={url} />);

    expect(screen.getByTestId('branch-qr')).toHaveAttribute(
      'data-qr-value',
      url,
    );
    expect(screen.getByLabelText('Branch public link')).toHaveValue(url);
  });
});
