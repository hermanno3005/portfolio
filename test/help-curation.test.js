/*
 * The help list is curated — see the note above `help` in js/commands.js.
 *
 * The second half of this file carries as much weight as the first: once the
 * names are gone from `help`, the commands look unreferenced, and the natural
 * next cleanup is to delete them.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mountTerminal } from './harness.js';

let term;

beforeEach(async () => {
  term = await mountTerminal();
});

afterEach(() => {
  term.cleanup();
});

describe('the help list', () => {
  it('is names only, side by side, and the same in either language', () => {
    for (const lang of ['en', 'de']) {
      term.run(`lang ${lang}`);
      term.run('clear');
      term.run('help');

      const names = [...term.document.querySelectorAll('#output [data-cmd]')].map(el => el.textContent);
      expect(names, lang).toEqual(['whoami', 'experience', 'projects', 'skills', 'cv', 'contact', 'open', 'ls', 'lang']);
      expect(term.lines().at(-1), lang).toBe(names.join('  '));
    }
  });
});

describe('the unadvertised commands', () => {
  it('runs echo and prints back what it was given', () => {
    term.run('echo hello');

    expect(term.lines().at(-1)).toBe('hello');
  });

  it('runs uname and prints HermannOS', () => {
    term.run('uname');

    expect(term.lines().at(-1)).toBe('HermannOS');
  });

  it('runs uname -a and prints the longer kernel string', () => {
    term.run('uname -a');

    expect(term.lines().at(-1)).toBe('HermannOS 1.0.0 portfolio-kernel #1');
  });

  it('completes both from a prefix, so muscle memory still works', () => {
    expect(term.complete('ech')).toBe('echo ');
    expect(term.complete('una')).toBe('uname ');
  });
});
