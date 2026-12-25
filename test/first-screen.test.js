/*
 * What a visitor meets before typing anything, and the ways round the site that
 * need no knowledge of a terminal: clickable menus, the language switch, and
 * the keyboard.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mountTerminal } from './harness.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

let term;

beforeEach(async () => {
  term = await mountTerminal();
});

afterEach(() => {
  term.cleanup();
});

const buttons = t => [...t.document.querySelectorAll('#output button[data-cmd]')];

describe('the first screen', () => {
  it('says who this is and where to go, all at once', () => {
    term.window.eval('printIntro()');

    expect(term.document.querySelector('#output h1').textContent).toBe('Hermann Aust');
    expect(term.text()).toContain('Intelligent Manufacturing Engineer');
    expect(term.text()).toContain('ESMC');
    expect(buttons(term).map(b => b.dataset.cmd)).toEqual(['experience', 'projects', 'cv', 'contact', 'help']);
  });
});

describe('every menu entry', () => {
  it('is a real button that runs a command which exists', () => {
    const known = Object.keys(term.window.eval('COMMANDS'));
    for (const name of term.window.eval('[...DATA.menu, ...DATA.help]')) expect(known).toContain(name);

    term.run('help');
    term.click(buttons(term).find(b => b.textContent === 'skills'));
    expect(term.lines().some(l => l.endsWith('% skills'))).toBe(true);
  });
});

describe('experience', () => {
  it('lists ESMC as upcoming and Bertrandt as finished', () => {
    term.run('experience');

    expect(term.text()).toMatch(/from 01\/2027.*Intelligent Manufacturing Engineer.*ESMC/);
    expect(term.text()).toMatch(/02\/2026 - 12\/2026.*Bertrandt/);
  });

  it('carries the same entries in both languages, and as a file', () => {
    const { en, de } = term.locales();
    expect(de.experience.map(e => e.org)).toEqual(en.experience.map(e => e.org));

    term.run('cat experience.txt');
    expect(term.text()).toContain('Vehicle Integration Engineer, Bertrandt');
  });
});

describe('the language', () => {
  it('follows a German browser, and stays English for any other', async () => {
    for (const [language, lang] of [['de', 'de'], ['de-AT', 'de'], ['fr-FR', 'en']]) {
      const t = await mountTerminal({ language });
      expect(t.window.eval('DATA.lang'), language).toBe(lang);
      expect(t.document.documentElement.lang, language).toBe(lang);
      t.cleanup();
    }
  });

  it('has a German line for everything the shell says', () => {
    const { en, de } = term.locales();
    expect(Object.keys(de.msg)).toEqual(Object.keys(en.msg));

    term.run('lang de');
    term.run('clear');
    term.run('nope');
    term.run('ls nope');
    expect(term.text()).toContain('Befehl nicht gefunden: nope');
    expect(term.text()).toContain('Datei oder Verzeichnis nicht gefunden');
  });

  it('offers the other language on both switches', () => {
    term.run('lang de');
    for (const id of ['lang-switch', 'mc-lang']) {
      expect(term.document.getElementById(id).textContent, id).toBe('EN');
      expect(term.document.getElementById(id).lang, id).toBe('en');
    }
  });
});

describe('cv and open', () => {
  it('cv offers both languages', () => {
    term.run('cv');
    expect(buttons(term).map(b => b.dataset.cmd)).toEqual(['open cv en', 'open cv de']);
  });

  it('open with nothing to open offers its targets rather than an error', () => {
    term.run('open');
    expect(buttons(term).map(b => b.dataset.cmd))
      .toEqual(['open github', 'open linkedin', 'open email', 'open cv']);
    expect(term.document.querySelector('#output .red')).toBeNull();
  });

  it('escapes whatever it is given', () => {
    term.run('open <img/src=x>');
    term.run('<img/src=x>');
    term.run('lang <img/src=x>');
    expect(term.document.querySelector('#output img')).toBeNull();
  });
});

describe('the keyboard', () => {
  it('leaves the prompt with Shift+Tab, and still completes with Tab', () => {
    expect(term.press('Tab', { shiftKey: true }).defaultPrevented).toBe(false);
    expect(term.press('Tab').defaultPrevented).toBe(true);
  });

  it('reaches the window controls, each with a name', () => {
    for (const id of ['btn-close', 'btn-minimize', 'btn-fullscreen', 'lang-switch']) {
      const el = term.document.getElementById(id);
      expect(el.tagName, id).toBe('BUTTON');
      expect(el.getAttribute('aria-label') || el.textContent, id).toBeTruthy();
    }
  });

  it('announces output to a screen reader', () => {
    expect(term.document.getElementById('output').getAttribute('aria-live')).toBe('polite');
  });
});

describe('the prompt', () => {
  it('names the directory it is in, and so does the window title', () => {
    term.run('cd projects');
    expect(term.prompt()).toBe('hermann@portfolio projects %');
    expect(term.document.getElementById('window-title').textContent).toBe('projects');

    term.run('cd /');
    expect(term.prompt()).toBe('hermann@portfolio / %');
  });
});

describe('the sudo prompt', () => {
  const key = (init) => term.document.getElementById('sudo-input')
    .dispatchEvent(new term.window.KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));
  const open = () => !term.document.getElementById('sudo-prompt').classList.contains('hidden');

  it.each([['Escape', { key: 'Escape' }], ['Ctrl+C', { key: 'c', ctrlKey: true }]])('is left with %s', (_, init) => {
    term.run('sudo rm -rf /');
    expect(open()).toBe(true);

    key(init);
    expect(open()).toBe(false);
    expect(term.lines().at(-1)).toBe('^C');
    expect(term.document.activeElement.id).toBe('cmd-input');
  });
});

describe('the link preview', () => {
  it('points at an image that is really there, at the size it claims', () => {
    const url = term.document.querySelector('meta[property="og:image"]').content;
    const png = fs.readFileSync(path.join(ROOT, new URL(url).pathname));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });
});

describe('chart labels', () => {
  it('stay readable on the terminal background', () => {
    const css = fs.readFileSync(path.join(ROOT, 'style.css'), 'utf8');
    const lum = (name) => {
      const hex = css.match(new RegExp(`--${name}:\\s*#([0-9a-f]{6})`))[1];
      const [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    for (const name of ['dim', 'chart-tick', 'chart-muted']) {
      expect((lum(name) + 0.05) / (lum('bg') + 0.05), name).toBeGreaterThanOrEqual(4.5);
    }
  });
});

/* jsdom applies no stylesheet, so this reads it. The switch-off rules are no
   more specific than the rules they override: anywhere but last, they lose. */
it('switches motion off at the very end of the stylesheet', () => {
  const css = fs.readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  const off = css.lastIndexOf('@media (prefers-reduced-motion: reduce)');

  expect(off).toBeGreaterThan(css.lastIndexOf('@keyframes'));
  expect(css.slice(off)).toContain('#window');
  expect(css.slice(off).split('\n}')[1].trim(), 'nothing follows it').toBe('');
});

it('blinks the cursor, unless motion is unwanted', async () => {
  const still = await mountTerminal({ reducedMotion: true });
  const off = t => t.document.getElementById('cursor').classList.contains('off');
  for (const t of [term, still]) t.window.eval('Term.init()');

  await new Promise(resolve => setTimeout(resolve, 700));
  expect(off(term)).toBe(true);
  expect(off(still)).toBe(false);
  still.cleanup();
});
