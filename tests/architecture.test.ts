/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { expect, it } from 'vitest';

// What each layer may import from. A new wrong-way import fails here.
const allowed: Record<string, string[]> = {
  domain: ['domain'],
  data: ['data', 'domain'],
  services: ['services', 'domain'],
  state: ['state', 'data', 'domain'],
  ui: ['ui', 'services', 'domain'],
  app: ['app', 'ui', 'state', 'domain'],
};
const src = resolve('src');

it('keeps imports pointing in the allowed direction', () => {
  const wrong: string[] = [];
  for (const file of readdirSync(src, { recursive: true, encoding: 'utf8' }).filter(f => /\.tsx?$/.test(f) && !f.endsWith('.d.ts'))) {
    const layer = file.split(/[\\/]/)[0];
    for (const [, path] of readFileSync(join(src, file), 'utf8').matchAll(/(?:from |import\()'(\.[^']+)'/g)) {
      const target = relative(src, resolve(src, dirname(file), path)).split(/[\\/]/)[0];
      if (!allowed[layer]?.includes(target)) wrong.push(`${file} imports ${path}`);
    }
  }
  expect(wrong).toEqual([]);
});
