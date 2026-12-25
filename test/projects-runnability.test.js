/*
 * The `projects` list is the only surface that offers a project's demo, as a
 * plain `demo` button beside the repo. `help`, the first screen and a project's
 * own block say nothing.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mountTerminal } from './harness.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

let term;

beforeEach(async () => {
  term = await mountTerminal();
});

afterEach(() => {
  term.cleanup();
});

/** The demo buttons currently on screen. */
function demos(term) {
  return [...term.document.querySelectorAll('#output [data-cmd]')].filter(el => el.textContent === 'demo');
}

/* A project with nothing to run. The real list has none left, but the site still
   supports one, so these ask with a stand-in. */
const QUIET = {
  id: 'quiet', name: 'Quiet', description: 'a project with no demo',
  stack: ['HTML', 'CSS'], url: 'https://example.com/quiet',
};

describe('the demo button in the projects list', () => {
  it('is there for each project that runs, green because it runs something', () => {
    for (const lang of ['en', 'de']) {
      term.run(`lang ${lang}`);
      term.run('clear');
      term.run('projects');

      expect(demos(term).map(el => el.dataset.cmd), lang).toEqual(['pacelab', 'chalk']);
      for (const el of demos(term)) expect([...el.classList]).toEqual(['green', 'run-link']);
    }
  });

  it('runs the project and echoes the command into scrollback', () => {
    term.run('projects');
    term.click(demos(term)[0]);

    expect(term.lines().some(l => l.includes('% pacelab'))).toBe(true);
    expect(term.frame()).not.toBeNull();
  });

  it('is absent from a project that does not claim to run', async () => {
    const t = await mountTerminal({ projects: [QUIET] });
    t.run('projects');

    expect(demos(t)).toEqual([]);
    expect(t.text()).toContain('example.com/quiet');
    t.cleanup();
  });
});

describe('runnability is advertised nowhere else', () => {
  it('is not advertised by a project printing its own block', async () => {
    /* Marked runnable with no demo registered, so it falls through to its own
       block: a button there would lead straight back to it. */
    const runnable = await mountTerminal({
      projects: [{ id: 'ghost', name: 'Ghost', description: 'no demo', stack: ['Regret'], runnable: true }],
    });

    runnable.run('ghost');

    expect(runnable.text()).toContain('Ghost  Regret');
    expect(demos(runnable)).toEqual([]);

    runnable.cleanup();
  });

  it('is not mentioned by help, in either language', () => {
    for (const lang of ['en', 'de']) {
      term.run('clear');
      term.run(`lang ${lang}`);
      term.run('help');

      expect(term.text()).not.toContain('*');
    }
  });
});

/* jsdom never applies the stylesheet, so these read the source. That is also the
   honest way to check a checklist item about what must *not* be in a file. */
describe('the palette', () => {
  it('declares --heat with a comment saying what it is really for', () => {
    const css = read('style.css');
    const root = css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {')));

    expect(root).toMatch(/--heat:\s*#ffc799;/);
    expect(root).toMatch(/--heat:[^\n]*\/\*[^\n]*\*\//);
  });

  it('has a .heat utility beside the other colour classes', () => {
    expect(read('style.css')).toMatch(/\.heat\s*\{[^}]*var\(--heat\)/);
  });

  it('introduced no hover state in the output', () => {
    const css = read('style.css');
    const hovers = css.match(/^[^\n]*:hover[^\n]*$/gm) || [];

    /* Every hover on this site belongs to the title bar chrome. */
    for (const rule of hovers) {
      expect(rule, `unexpected hover state: ${rule}`).toMatch(/\.dot|#traffic-lights/);
    }
  });
});
