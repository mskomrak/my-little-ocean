import { defineConfig } from 'vitest/config';

// Tests cover deterministic logic (progress, registry, localization, activity
// rules, target selection). Rendering/lifecycle behaviour is verified on real
// devices instead, so the default node environment is enough.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    globals: false
  }
});
