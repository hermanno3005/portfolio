import fs from 'node:fs';
import { describe, it, expect } from 'vitest';
import { mountTerminal, SCRIPTS } from './harness.js';

const read = file => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const isDemo = src => src.startsWith('js/demos/');
const FONT = 'assets/fonts/jetbrains-mono-latin-wght-normal.woff2';

describe('the demos', () => {
  it('stay out of the first load', async () => {
    const term = await mountTerminal();
    const held = [...term.document.getElementById('demo-scripts').content.querySelectorAll('script')];

    expect(held.map(s => s.getAttribute('src'))).toEqual(SCRIPTS.filter(isDemo));
    expect(term.document.querySelector('script[src^="js/demos/"]')).toBeNull();
    term.cleanup();
  });

  it('are fetched once, in order, by a project run before they arrived, which then plays once', async () => {
    const term = await mountTerminal({ scripts: SCRIPTS.filter(src => !isDemo(src)) });
    const runs = [term.run('pacelab'), term.run('pacelab')];

    const fetched = [...term.document.querySelectorAll('script[src^="js/demos/"]')];
    expect(fetched.map(s => s.getAttribute('src'))).toEqual(SCRIPTS.filter(isDemo));
    expect(fetched.every(s => !s.async)).toBe(true);
    expect(term.frame()).toBeNull();

    for (const script of fetched) {
      const code = term.document.createElement('script');
      code.textContent = read(script.getAttribute('src'));
      term.document.body.append(code);
      script.dispatchEvent(new term.window.Event('load'));
    }
    await term.flush();
    expect(term.document.querySelectorAll('.demo-frame')).toHaveLength(1);

    term.press('Escape');
    await Promise.all(runs);
    expect(term.busy()).toBe(false);
    term.cleanup();
  });

  it('that cannot be fetched leave the project itself', async () => {
    const term = await mountTerminal({ scripts: SCRIPTS.filter(src => !isDemo(src)) });
    const done = term.run('pacelab');
    for (const s of term.document.querySelectorAll('script[src^="js/demos/"]')) s.dispatchEvent(new term.window.Event('error'));
    await done;

    expect(term.text()).toContain('github.com/hermanno3005/pacelab');
    term.cleanup();
  });
});

describe('the font', () => {
  it('is preloaded by every page that uses it, under the name that is cached for good', () => {
    expect(fs.existsSync(new URL(`../${FONT}`, import.meta.url))).toBe(true);
    expect(read('style.css')).toContain(FONT);
    for (const page of ['index.html', 'impressum.html', 'datenschutz.html']) {
      expect(read(page), page).toMatch(new RegExp(`rel="preload" href="/?${FONT}"`));
    }
    expect(read('_headers')).toMatch(/\/assets\/fonts\/\*\n\s+Cache-Control: .*immutable/);
  });
});
