import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mountTerminal } from './harness.js';

let term;

beforeEach(async () => {
  term = await mountTerminal();
});

afterEach(() => {
  term.cleanup();
});

describe('the harness', () => {
  it('provides the DOM index.html provides', () => {
    for (const id of ['output', 'input-line', 'prompt-display', 'cmd-input', 'terminal']) {
      expect(term.document.getElementById(id), `#${id}`).not.toBeNull();
    }
  });

  it('hands over a terminal at the prompt, with the boot sequence not run', () => {
    expect(term.text()).toBe('');
    expect(term.prompt()).toBe('hermann@portfolio ~ %');
  });

  it('echoes each command back at the prompt, as the real terminal does', () => {
    term.run('pwd');

    expect(term.lines()[0]).toBe('hermann@portfolio ~ % pwd');
  });

  it('gives every mount its own state', async () => {
    term.run('lang de');
    term.run('cd projects');
    term.run('help');

    const second = await mountTerminal();
    try {
      /* Language, cwd, output and history all start over. */
      expect(second.text()).toBe('');
      expect(second.prompt()).toBe('hermann@portfolio ~ %');

      second.run('help');
      expect(second.text()).toContain('experience');

      /* Only what was typed into this terminal — oldest first, as a shell has it. */
      second.run('history');
      expect(second.lines().slice(-2).map(l => l.trim())).toEqual(['1  help', '2  history']);
    } finally {
      second.cleanup();
    }

    /* …and the first terminal is untouched by the second. */
    expect(term.prompt()).toBe('hermann@portfolio projects %');
    expect(term.text()).toContain('Sprache auf Deutsch umgestellt.');
  });
});

describe('smoke', () => {
  it('runs help and prints the commands', () => {
    term.run('help');

    expect(term.lines().at(-1)).toBe('whoami  experience  projects  skills  cv  contact  open  ls  lang');
  });

  it('runs lang de and answers in German', () => {
    term.run('lang de');

    expect(term.text()).toContain('Sprache auf Deutsch umgestellt.');
    expect(term.text()).toContain('zum Einstieg mit einem einjährigen Traineeship');
  });
});
