/*
 * The Impressum and the privacy policy. What matters is that they can always be
 * reached, that they carry what the law asks for, and that what the policy
 * promises about the site is still true of the site.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { JSDOM } from 'jsdom';
import { mountTerminal, SCRIPTS } from './harness.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const page = name => new JSDOM(read(`${name}.html`)).window.document;

describe.each(['impressum', 'datenschutz'])('%s.html', name => {
  const doc = page(name);

  it('is a plain document that loads nothing from anyone else', () => {
    expect(doc.querySelectorAll('script, img, iframe')).toHaveLength(0);
    for (const link of doc.querySelectorAll('link')) expect(link.getAttribute('href')).toMatch(/^\/[^/]/);
  });

  it('names the owner and an email address', () => {
    expect(doc.body.textContent).toContain('Hermann Aust');
    expect(doc.querySelector('a[href="mailto:hermannaust00@gmail.com"]')).not.toBeNull();
  });

  it('has no local link to a page that is not there', () => {
    for (const a of doc.querySelectorAll('a[href^="/"]')) {
      const file = a.getAttribute('href').split('#')[0];
      expect(fs.existsSync(path.join(ROOT, file === '/' ? 'index.html' : file)), file).toBe(true);
    }
  });
});

it('gives a full postal address in the Impressum, with nothing left to fill in', () => {
  const address = page('impressum').querySelector('address').textContent;
  expect(address).toMatch(/\S+ \d+\w?\s+\d{5} \S+/);
  expect(address).not.toMatch(/[[\]]/);
});

it('covers the same ground in German and in English', () => {
  const doc = page('datenschutz');
  const count = id => ['h2', 'p', 'a'].map(tag => doc.querySelectorAll(`#${id} ${tag}`).length);
  expect(count('en')).toEqual(count('de'));
});

describe('the links to them', () => {
  it('stand below the terminal window and on the phone card, in either language', async () => {
    const term = await mountTerminal();
    const shown = root => [...term.document.querySelectorAll(`${root} [data-legal]`)]
      .map(a => [a.textContent, a.getAttribute('href')]);

    for (const root of ['#window-legal', '#mobile-card']) {
      term.window.eval("switchLang('de')");
      expect(shown(root), root).toEqual([['Impressum', '/impressum.html'], ['Datenschutz', '/datenschutz.html']]);
      term.window.eval("switchLang('en')");
      expect(shown(root), root).toEqual([['Legal notice', '/impressum.html'], ['Privacy', '/datenschutz.html#en']]);
    }
    term.cleanup();
  });
});

describe('what the policy promises', () => {
  it('is still true: no cookies, no storage, no requests, no outside resources', () => {
    for (const src of SCRIPTS) {
      expect(read(src), src).not.toMatch(/document\.cookie|localStorage|sessionStorage|indexedDB|\bfetch\(|XMLHttpRequest|sendBeacon/);
    }
    const doc = new JSDOM(read('index.html')).window.document;
    for (const el of doc.querySelectorAll('script[src], link[rel="stylesheet"], link[rel="preload"], img, iframe')) {
      expect(el.getAttribute('src') || el.getAttribute('href')).not.toMatch(/^(https?:)?\/\//);
    }
    expect(doc.querySelector('form')).toBeNull();
    expect(read('style.css')).not.toMatch(/url\(['"]?(https?:)?\/\//);
  });
});
