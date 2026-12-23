/// <reference types="vite/client" />
import { describe, expect, it } from 'vitest';
import manifest from '../package.json';

const sources = import.meta.glob<string>('../src/**/*.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

describe('runtime dependencies', () => {
  // A schema library in core is paid for by every application, and an `arktype` import also
  // fails an application's precompiled ArkType build.
  it('does not depend on a schema library', () => {
    const importers = Object.entries(sources)
      .filter(([, source]) => /from '(arktype|zod|valibot)'/.test(source))
      .map(([file]) => file);

    expect(Object.keys(sources).length).toBeGreaterThan(0);
    expect(importers).toEqual([]);
    expect(Object.keys(manifest.dependencies)).not.toContain('arktype');
  });
});
