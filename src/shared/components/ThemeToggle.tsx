'use client';

import { Segmented } from 'antd';
import {
  useTheme,
  type ThemePreference,
} from './providers/ThemeProvider';

export const ThemeToggle = () => {
  const { preference, setPreference } = useTheme();

  return (
    <Segmented<ThemePreference>
      aria-label="Theme"
      size="small"
      value={preference}
      onChange={(val) => setPreference(val)}
      options={[
        { label: 'Light', value: 'light' },
        { label: 'Dark', value: 'dark' },
        { label: 'System', value: 'system' },
      ]}
    />
  );
};
