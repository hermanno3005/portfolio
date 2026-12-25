import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mountTerminal } from './harness.js';

let term;
beforeEach(async () => { term = await mountTerminal(); });
afterEach(() => { term.cleanup(); });

const HOME = ['about.txt', 'experience.txt', 'projects/', 'skills.txt', 'contact.txt', 'cv.pdf'];

describe('Tab after a command', () => {
  it.each([
    ['lang ', ['en', 'de']],
    ['cv ', ['en', 'de']],
    ['open ', ['github', 'linkedin', 'email', 'cv']],
    ['open cv ', ['en', 'de']],
    ['ls ', HOME],
    ['cat ', HOME],
    ['cat projects/', ['pacelab*', 'pacelab.md', 'chalk*', 'chalk.md']],
    ['LANG ', ['en', 'de']],
    ['lang  ', ['en', 'de']],
  ])('%j offers what it takes', (line, offers) => {
    expect(term.complete(line).trim()).toBe(line.trim());
    expect(term.offers()).toEqual(offers);
  });

  it.each([
    ['lang d', 'lang de '],
    ['cv e', 'cv en '],
    ['open g', 'open github '],
    ['open cv d', 'open cv de '],
    ['uname ', 'uname -a '],
    ['cd ', 'cd projects/'],          // the only directory there is
    ['cd /', 'cd /home/'],
    ['cd ~', 'cd ~/'],
    ['cd ..', 'cd ../'],
    ['cat projects/chalk.', 'cat projects/chalk.md '],
    ['cat projects/p', 'cat projects/pacelab'],   // as far as the two agree
    ['  lan', '  lang '],
  ])('%j becomes %j', (line, completed) => {
    expect(term.complete(line)).toBe(completed);
  });

  it('offers nothing where nothing can follow', () => {
    const all = term.window.eval('Object.keys(COMMANDS)');
    const takes = term.window.eval('Object.keys(TAKES)');
    const plain = all.filter(name => !takes.includes(name));

    expect(plain).toContain('experience');
    for (const line of [...plain, 'lang de', 'cat about.txt', 'nope', 'constructor'].map(l => `${l} `)) {
      expect(term.complete(line), line).toBe(line);
      expect(term.offers(), line).toEqual([]);
    }
  });

  it('only completes to something the command accepts', () => {
    const takes = term.window.eval('TAKES');
    for (const lang of takes.lang) expect(Object.keys(term.locales())).toContain(lang);

    term.run('open');
    expect([...term.document.querySelectorAll('#output [data-cmd^="open "]')].map(b => b.textContent)).toEqual([...takes.open]);
  });
});

describe('the list Tab prints', () => {
  const input = () => term.document.getElementById('cmd-input');

  it('stays out of the scrollback, however often Tab is pressed', () => {
    input().value = 'lang ';
    term.press('Tab');
    term.press('Tab');

    expect(term.offers()).toEqual(['en', 'de']);
    expect(term.text()).toBe('');
  });

  it('goes with the next key, and with a command that is clicked', () => {
    input().value = 'lang ';
    term.press('Tab');
    term.press('d');
    expect(term.offers()).toEqual([]);

    term.press('Tab');
    term.run('pwd');
    expect(term.offers()).toEqual([]);
  });

  it('completes at the caret and keeps what follows it', () => {
    input().value = 'la en';
    input().setSelectionRange(2, 2);
    term.press('Tab');

    expect(input().value).toBe('lang  en');
    expect(input().selectionStart).toBe(5);
  });
});
