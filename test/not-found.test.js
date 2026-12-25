import fs from 'node:fs';
import { describe, it, expect } from 'vitest';
import { JSDOM } from 'jsdom';

const file = name => new URL(`../${name}`, import.meta.url);
const html = fs.readFileSync(file('404.html'), 'utf8');

/** The page as a visitor to `path` gets it. */
const visit = (path, language = 'en-US') => new JSDOM(html, {
  url: `https://hermann-aust.com${path}`,
  runScripts: 'dangerously',
  beforeParse: w => Object.defineProperty(w.navigator, 'language', { value: language }),
}).window.document;

describe('the page for an address that does not exist', () => {
  it('is the one Cloudflare serves', () => {
    const config = fs.readFileSync(file('wrangler.jsonc'), 'utf8');
    expect(JSON.parse(config).assets.not_found_handling).toBe('404-page');
  });

  it('names the address and leads back, in the visitor\'s language', () => {
    const en = visit('/nope');
    expect(en.querySelector('h1').textContent).toBe('cd: No such file or directory: /nope');
    expect(en.getElementById('back').textContent).toBe('Back to the portfolio');

    const de = visit('/a/b', 'de-DE');
    expect(de.documentElement.lang).toBe('de');
    expect(de.querySelector('h1').textContent).toBe('cd: Datei oder Verzeichnis nicht gefunden: /a/b');
    expect(de.getElementById('back').textContent).toBe('Zum Portfolio');

    for (const doc of [en, de]) expect(doc.getElementById('back').getAttribute('href')).toBe('/');
  });

  it('works from any depth: every path starts at the root and leads somewhere', () => {
    for (const el of visit('/a/b/c').querySelectorAll('[href]')) {
      const href = el.getAttribute('href');
      expect(href).toMatch(/^\/(?!\/)/);
      expect(fs.existsSync(file(href === '/' ? 'index.html' : href.slice(1).split('#')[0])), href).toBe(true);
    }
  });

  it('prints an address as text, never as markup', () => {
    const doc = visit('/<img src=x>');
    expect(doc.querySelector('img')).toBeNull();
  });
});
