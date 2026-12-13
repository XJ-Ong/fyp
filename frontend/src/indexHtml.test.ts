import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

describe('index.html', () => {
  it('applies the saved or system dark class before the app mounts', () => {
    expect(html).toContain('clearreview_theme');
    expect(html).toContain('matchMedia');
    expect(html).toContain("classList.toggle('dark'");
    expect(html.indexOf('classList.toggle')).toBeLessThan(html.indexOf('id="root"'));
  });
});
