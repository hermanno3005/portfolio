/* ── Command Registry ── */

const COMMANDS = {};

function reg(name, fn) { COMMANDS[name] = fn; }

/* What Tab completes after each command: a list of words, or 'files' / 'dirs'.
   A command that is not here takes nothing, so Tab offers nothing. */
const TAKES = {
  lang:      ['en', 'de'],
  cv:        ['en', 'de'],
  open:      ['github', 'linkedin', 'email', 'cv'],
  'open cv': ['en', 'de'],
  uname:     ['-a'],
  ls:        'files',
  cat:       'files',
  cd:        'dirs',
};

/* ── Shared pieces ── */

/* A line of the shell's own voice, in the active language. Values are escaped
   by the caller. */
function msg(key, x = '') {
  return DATA.locales[DATA.lang].msg[key].replace('{x}', x);
}

/* Something that runs a command when clicked, tapped or reached with the
   keyboard. A real button, so the last of those comes for free. */
function cmdButton(cmd, label, cls = 'green run-link') {
  return `<button type="button" class="${cls}" data-cmd="${cmd}">${label}</button>`;
}

/* Something that opens a page. A real link, for the same reason. */
function urlLink(url, label = url) {
  const u = Term.escHtml(url);
  return `<a class="link" href="${u}" data-url="${u}" target="_blank" rel="noopener">${Term.escHtml(label)}</a>`;
}

/* Command names side by side, the way `ls` prints files. */
function menuRow(names) {
  return names.map(name => cmdButton(name, name)).join('  ');
}

/* ─── The first screen ───
   Who this is and where to go next, readable and clickable without knowing what
   a terminal is. Printed at boot, and again after a language switch. */
function printIntro() {
  const l = DATA.locales[DATA.lang];
  const [name, role] = l.about.split('\n');
  Term.printRaw(`<h1 class="intro-name">${name}</h1>`);
  Term.printRaw(role);
  Term.printRaw(l.introLine);
  Term.printRaw('');
  Term.printRaw(menuRow(DATA.menu), 'menu');
}

/* ─── help ─── */
reg('help', ({ printRaw }) => printRaw(menuRow(DATA.help), 'menu'));

/* ─── whoami / about ─── */
const aboutFn = ({ printText }) => printText(DATA.about);
reg('whoami', aboutFn);
reg('about',  aboutFn);

/* ─── pwd ─── */
reg('pwd', ({ cwd, printText }) => printText(cwd));

/* A file a real terminal would refuse to print: name the action instead, and
   make it clickable. Green underline runs something, cyan underline goes
   somewhere — see the note on `.run-link` in style.css. */
function binaryFileLine(label, cmd, tail, { runs = false } = {}) {
  const cls = runs ? 'green run-link' : 'cyan link';
  return `<span class="dim">${msg('binary')}</span>${cmdButton(cmd, label, cls)}<span class="dim"> ${tail}</span>`;
}

/* ─── ls ─── */
reg('ls', ({ args, cwd, printRaw, resolvePath, fsNode, escHtml }) => {
  const target = args[0] ? resolvePath(args[0]) : cwd;
  const node   = fsNode(target);

  if (!node) {
    printRaw(`<span class="red">ls: ${escHtml(args[0] || target)}: ${msg('noEntry')}</span>`);
    return;
  }
  if (node.type === 'file') {
    printRaw(escHtml(target.split('/').pop()));
    return;
  }

  const items = node.children.map(name => {
    const child  = fsNode(resolvePath(`${target}/${name}`));
    const isDir  = child && child.type === 'dir';
    const marker = child && child.exec ? '<span class="heat">*</span>' : '';   /* as `ls -F` marks it */
    return `<span class="${isDir ? 'cyan bold' : 'fg'}">${escHtml(name)}${isDir ? '/' : ''}</span>${marker}`;
  });

  printRaw(items.join('  ') || `<span class="dim">${msg('empty')}</span>`);
});

/* ─── cd ─── */
reg('cd', ({ args, cwd, printRaw, resolvePath, fsNode, escHtml, setCwd }) => {
  const target = resolvePath(args[0] || '/home/hermann');
  const node   = fsNode(target);

  if (!node) {
    printRaw(`<span class="red">cd: ${escHtml(args[0] || target)}: ${msg('noEntry')}</span>`);
    return;
  }
  if (node.type !== 'dir') {
    printRaw(`<span class="red">cd: ${msg('notDir')}: ${escHtml(args[0])}</span>`);
    return;
  }
  setCwd(target);
});

/* ─── cat ─── */
reg('cat', ({ args, cwd, printRaw, printText, resolvePath, fsNode, escHtml }) => {
  if (!args[0]) {
    printRaw(`<span class="dim">${msg('catUsage')}</span>`);
    return;
  }

  const target = resolvePath(args[0]);
  const node   = fsNode(target);

  if (!node) {
    printRaw(`<span class="red">cat: ${escHtml(args[0])}: ${msg('noEntry')}</span>`);
    return;
  }
  if (node.type === 'dir') {
    printRaw(`<span class="red">cat: ${escHtml(args[0])}: ${msg('isDir')}</span>`);
    return;
  }
  if (node.exec) {
    const id = escHtml(node.exec);
    printRaw(binaryFileLine(id, id, msg('toRun'), { runs: true }));
    return;
  }
  if (node.content === '__CV__') {
    printRaw(binaryFileLine('open cv.pdf', 'open cv', msg('toDownload')));
    return;
  }

  printText(node.content || '');
});

/* CV files by language */
const CV_FILES = {
  en: { url: 'assets/CV_Hermann_Aust.pdf',         name: 'Hermann_Aust_CV.pdf' },
  de: { url: 'assets/Lebenslauf_Hermann_Aust.pdf', name: 'Hermann_Aust_Lebenslauf.pdf' },
};

function downloadCv(lang, printRaw) {
  const cv = CV_FILES[lang];
  const a = document.createElement('a');
  a.href = cv.url;
  a.download = cv.name;
  a.click();
  printRaw(msg('downloading', `<span class="cyan">${cv.name}</span>`), 'dim');
}

/* ─── cv ─── */
function openCv(which, printRaw) {
  if (['en', 'english'].includes(which)) return downloadCv('en', printRaw);
  if (['de', 'german', 'deutsch'].includes(which)) return downloadCv('de', printRaw);

  printRaw([['en', 'English'], ['de', 'Deutsch']]
    .map(([lang, label]) => cmdButton(`open cv ${lang}`, label, 'cyan link')).join('  '));
}

reg('cv', ({ args, printRaw }) => openCv((args[0] || '').toLowerCase(), printRaw));

/* ─── open ─── */
reg('open', ({ args, printRaw, escHtml }) => {
  const arg  = (args[0] || '').toLowerCase();
  const arg2 = (args[1] || '').toLowerCase();

  if (arg === 'cv' || arg === 'cv.pdf') { openCv(arg2, printRaw); return; }

  if (arg === 'email') {
    /* mailto in a new tab leaves a blank tab behind in some browsers */
    location.href = `mailto:${DATA.links.email}`;
    printRaw(msg('openMail'), 'dim');
    return;
  }

  /* A configured name, or any web address the visitor typed out. */
  const url = { github: DATA.links.github, linkedin: DATA.links.linkedin }[arg]
    || (/^https?:\/\//.test(arg) ? args[0] : null);
  if (url) {
    window.open(url, '_blank', 'noopener');
    printRaw(msg('opening', `<span class="cyan">${escHtml(url)}</span>`), 'dim');
    return;
  }

  const targets = ['github', 'linkedin', 'email', 'cv']
    .map(t => cmdButton(`open ${t}`, t, 'cyan link')).join('  ');
  printRaw(arg ? `<span class="red">${msg('openUnknown', escHtml(arg))}</span>` : `<span class="dim">${msg('openWhat')}</span>`);
  printRaw(targets);
});

/* ─── experience ─── */
reg('experience', ({ printRaw, escHtml }) => {
  DATA.locales[DATA.lang].experience.forEach(e => {
    printRaw(`<div class="exp"><span class="dim">${escHtml(e.when)}</span><div><span class="bold">${escHtml(e.role)}</span>, ${escHtml(e.org)}<br><span class="dim">${escHtml(e.what)}</span></div></div>`);
  });
});

/* ─── projects ─── */

/* One project, as the projects list renders it — also what a project's own
   command prints, so the two can never describe the same project differently.
   Only the list offers the demo: a project's own command is either that demo,
   or has none to offer. */
function printProjectBlock(p, { printRaw, escHtml }, { offerDemo = false } = {}) {
  printRaw(`<span class="bold">${escHtml(p.name)}</span>  <span class="dim">${p.stack.map(escHtml).join(' · ')}</span>`);
  printRaw(escHtml(p.description));
  const links = [
    offerDemo && p.runnable && cmdButton(escHtml(p.id), 'demo'),
    p.url && urlLink(p.url, p.url.replace(/^https?:\/\//, '')),
  ].filter(Boolean);
  if (links.length) printRaw(links.join('  '), 'menu');
}

reg('projects', (ctx) => {
  DATA.projects.forEach((p, i) => {
    if (i) ctx.printRaw('');
    printProjectBlock(p, ctx, { offerDemo: true });
  });
});

/* ─── skills ─── */
reg('skills', ({ printText }) => printText(DATA.skills));

/* ─── contact ─── */
/* Turn already-escaped plain text into clickable links (URLs + email). */
function linkify(escapedLine) {
  return escapedLine
    .replace(/(https?:\/\/[^\s&<]+)/g,
      '<a class="link" href="$1" target="_blank" rel="noopener">$1</a>')
    .replace(/([\w.+-]+@[\w-]+\.[\w.-]+)(?![^<]*<\/a>)/g,
      '<a class="link" href="mailto:$1">$1</a>');
}

reg('contact', ({ printRaw, escHtml }) => {
  DATA.contact.split('\n').forEach(line => printRaw(linkify(escHtml(line))));
});

/* ─── clear ─── */
reg('clear', ({ clear }) => clear());

/* ─── echo (unlisted, like every command `help` leaves out) ─── */
reg('echo', ({ args, printText }) => printText(args.join(' ')));

/* ─── history ─── */
reg('history', ({ printRaw, escHtml }) => {
  const hist = Term._history;
  /* Kept newest first for the ↑ key; printed oldest first, as a shell does. */
  [...hist].reverse().forEach((cmd, i) => {
    printRaw(`<span class="dim">${String(i + 1).padStart(4, ' ')}</span>  ${escHtml(cmd)}`);
  });
});

/* ─── uname (unlisted) ─── */
reg('uname', ({ args, printRaw }) => {
  const all = args.includes('-a');
  if (all) {
    printRaw('HermannOS 1.0.0 portfolio-kernel #1');
  } else {
    printRaw('HermannOS');
  }
});

/* ─── neofetch ─── */
reg('neofetch', ({ printRaw }) => {
  const upSec = Math.floor((Date.now() - (window._bootTime || Date.now())) / 1000);

  [
    ['OS',        'HermannOS 1.0 (Cloudflare Edge)'],
    [msg('role'), DATA.locales[DATA.lang].neofetchRole],
    ['Shell',     'zsh (portfolio edition)'],
    ['Uptime',    upSec < 60 ? `${upSec}s` : `${Math.floor(upSec / 60)}m ${upSec % 60}s`],
  ].forEach(([key, val]) => printRaw(`<span class="dim">${key.padEnd(8)}</span>${val}`));
});

/* ─── lang ─── */
reg('lang', ({ args, printRaw, escHtml }) => {
  const target = (args[0] || '').toLowerCase();

  const choices = `${cmdButton('lang en', 'lang en')}  ${cmdButton('lang de', 'lang de')}`;

  if (!target) {
    printRaw(`${msg('langNow', `<span class="cyan">${DATA.lang === 'de' ? 'Deutsch' : 'English'}</span>`)}  ${choices}`);
    return;
  }
  if (!DATA.locales[target]) {
    printRaw(`<span class="red">${msg('langUnknown', escHtml(target))}</span>  ${choices}`);
    return;
  }
  if (target === DATA.lang) {
    printRaw(`<span class="dim">${msg('langSame')}</span>`);
    return;
  }

  switchLang(target);
  printRaw(`<span class="green">${msg('langDone')}</span>`);
  printRaw('');
  printIntro();
});

/* Everything that has to follow the language besides the terminal's own output:
   the phone card, the two switches, which name the language they lead to, and the
   legal links. */
function switchLang(lang) {
  DATA.setLang(lang);
  initMobileCard();
  showLangSwitch();
  showLegalLinks();
}

/* The Impressum is one page for both languages; the privacy policy has an
   English half to land on. */
function showLegalLinks() {
  const labels = DATA.locales[DATA.lang].legal;
  document.querySelectorAll('[data-legal]').forEach(a => { a.textContent = labels[a.dataset.legal]; });
  document.querySelectorAll('[data-legal="privacy"]').forEach(a => {
    a.href = DATA.lang === 'de' ? '/datenschutz.html' : '/datenschutz.html#en';
  });
}

function showLangSwitch() {
  const other = DATA.lang === 'de' ? 'en' : 'de';
  for (const id of ['lang-switch', 'mc-lang']) {
    const el = document.getElementById(id);
    el.textContent = other.toUpperCase();
    el.lang = other;
    el.setAttribute('aria-label', other === 'de' ? 'Auf Deutsch umschalten' : 'Switch to English');
  }
}

/* ─── sudo (Easter egg) ─── */
reg('sudo', ({ raw, printRaw, scrollBottom }) => {
  const isRmRf = raw.replace(/\s+/g, ' ').trim() === 'sudo rm -rf /' ||
                 raw.replace(/\s+/g, ' ').trim() === 'sudo rm -rf /*';

  if (!isRmRf) {
    printRaw(`<span class="red">${msg('sudoDenied')}</span>`);
    return;
  }

  /* === Easter egg — show DOM password prompt, hide normal input === */
  const sudoPromptEl = document.getElementById('sudo-prompt');
  const sudoInput    = document.getElementById('sudo-input');
  const inputLineEl  = document.getElementById('input-line');
  const cmdInputEl   = document.getElementById('cmd-input');

  inputLineEl.classList.add('hidden');
  sudoPromptEl.classList.remove('hidden');
  sudoInput.value = '';
  sudoInput.focus();

  /* Enter plays along; Escape or Ctrl+C backs out, as at a real prompt. */
  function onPasswordKey(e) {
    const cancel = e.key === 'Escape' || (e.ctrlKey && e.key.toLowerCase() === 'c');
    if (e.key !== 'Enter' && !cancel) return;
    e.preventDefault();
    sudoInput.removeEventListener('keydown', onPasswordKey);
    sudoPromptEl.classList.add('hidden');
    inputLineEl.classList.remove('hidden');
    cmdInputEl.focus();

    if (cancel) { printRaw('^C'); scrollBottom(); } else runEasterEgg();
  }
  sudoInput.addEventListener('keydown', onPasswordKey);
});

function runEasterEgg() {
  const eggLog = document.getElementById('egglog');
  eggLog.classList.add('active');
  eggLog.innerHTML = '';

  const fakePaths = [
    '/proc/self/mem', '/etc/passwd', '/etc/shadow', '/usr/bin/bash',
    '/lib/systemd/systemd', '/var/log/syslog', '/home/hermann/.bashrc',
    '/boot/vmlinuz', '/dev/sda', '/sys/kernel/mm', '/usr/lib/libssl.so',
    '/etc/hosts', '/var/lib/dpkg/info', '/usr/share/applications',
    '/home/hermann/projects', '/root/.ssh/id_rsa', '/etc/crontab',
    '/lib/x86_64-linux-gnu/libc.so.6', '/usr/bin/python3', '/etc/fstab',
  ];

  let lineCount = 0;
  const maxLines = 60;

  const interval = setInterval(() => {
    const path = fakePaths[Math.floor(Math.random() * fakePaths.length)];
    const line = document.createElement('div');
    line.textContent = `removed '${path}'`;
    eggLog.appendChild(line);
    eggLog.scrollTop = eggLog.scrollHeight;
    lineCount++;

    if (lineCount >= maxLines) {
      clearInterval(interval);
      showDestroyed();
    }
  }, 40);

  function showDestroyed() {
    setTimeout(() => {
      eggLog.classList.remove('active');
      const overlay = document.getElementById('eggoverlay');
      overlay.classList.add('active');

      const art = `
██████╗ ███████╗███████╗████████╗██████╗  ██████╗ ██╗   ██╗███████╗██████╗
██╔══██╗██╔════╝██╔════╝╚══██╔══╝██╔══██╗██╔═══██╗╚██╗ ██╔╝██╔════╝██╔══██╗
██║  ██║█████╗  ███████╗   ██║   ██████╔╝██║   ██║ ╚████╔╝ █████╗  ██║  ██║
██║  ██║██╔══╝  ╚════██║   ██║   ██╔══██╗██║   ██║  ╚██╔╝  ██╔══╝  ██║  ██║
██████╔╝███████╗███████║   ██║   ██║  ██║╚██████╔╝   ██║   ███████╗██████╔╝
╚═════╝ ╚══════╝╚══════╝   ╚═╝   ╚═╝  ╚═╝ ╚═════╝    ╚═╝   ╚══════╝╚═════╝ `;

      overlay.innerHTML = `<pre>${art}</pre><div class="msg">Restarting...</div>`;

      setTimeout(() => { location.reload(); }, 3000);
    }, 400);
  }
}

/* ─── Project names are commands ─── */

/* The demos are the larger half of the code and nobody sees them first, so the
   page holds their script tags in a template and this puts them to work: after
   the first screen, or on demand. A phone showing the card never fetches them.
   Resolves once they are in, or could not be loaded. */
let demosLoading = null;
function loadDemos() {
  demosLoading ??= Promise.all(
    [...document.getElementById('demo-scripts').content.querySelectorAll('script')].map(tag => {
      const script = document.createElement('script');
      script.async = false;   /* in order: the registry comes first */
      script.src = tag.getAttribute('src');
      const settled = new Promise(resolve => { script.onload = script.onerror = resolve; });
      document.body.append(script);
      return settled;
    }));
  return demosLoading;
}

/* Every project id becomes a command, so Tab completion — which completes over
   the registry's keys — offers project names next to the built-ins for free.
   This must stay below the last `reg()` above, or a project id matching a
   command defined further down would clear the collision check and then be
   silently overwritten by it.
   Runs once, at load: `lang` rebuilds the derived content, but it mutates these
   same project objects in place, so the handlers stay current without
   re-registering. */
DATA.projects.forEach(p => {
  if (COMMANDS[p.id]) {
    /* An authoring mistake in a short hand-edited file, so it is caught loudly
       here rather than handled: the built-in keeps the name, because silently
       shadowing `open` or `cat` is the one outcome no visitor could diagnose. */
    console.warn(`projects: id '${p.id}' collides with an existing command — project skipped, built-in kept`);
    return;
  }

  const run = (ctx) => {
    if (p.runnable) {
      /* Runnability is data, the demo is code, and they meet here — at run
         time, so the `js/demos/` group can load in any order relative to this
         file. */
      const demo = typeof DEMOS !== 'undefined' && DEMOS[p.id];
      if (demo) return Term.runDemo(demo, p.id);
      /* Claims to run something and can't — say so, and still show the visitor
         the project rather than nothing. */
      console.warn(`projects: '${p.id}' is marked runnable but has no demo registered — printing its info block instead`);
    }
    printProjectBlock(p, ctx);
  };

  /* Before the demos are in, a project waits for them. */
  reg(p.id, (ctx) => {
    if (p.runnable && (demosLoading || typeof DEMOS === 'undefined')) return loadDemos().then(() => run(ctx));
    return run(ctx);
  });
});

/* ─── Wire up after DOM ready ─── */
window._bootTime = Date.now();

/* ─── Start terminal ─── */
/* Fill the phone card from DATA, in the active language. It is only ever shown
   on touch devices, via CSS; this never affects the desktop. */
function initMobileCard() {
  const card = document.getElementById('mobile-card');
  if (!card) return;

  const l = DATA.locales[DATA.lang];
  const [name, role] = l.about.split('\n');
  const setText = (id, text) => { const el = document.getElementById(id); if (el && text) el.textContent = text; };
  setText('mc-name',  name);
  setText('mc-role',  role);
  setText('mc-bio',   l.cardBio);
  setText('mc-email', `→ ${DATA.links.email}`);

  const setHref = (id, href) => { const el = document.getElementById(id); if (el && href) el.href = href; };
  setHref('mc-linkedin', DATA.links.linkedin);
  setHref('mc-github',   DATA.links.github);
  setHref('mc-email',    DATA.links.email ? `mailto:${DATA.links.email}` : null);

  /* The work, between the CV and the links, so a recruiter reaching for
     LinkedIn passes it. `cardLine` is the gate rather than `runnable`: a
     project belongs here because someone wrote a line for the card, not
     because it happens to have a demo the phone could never play anyway. The
     label is built here with the rows, so a card with nothing to show has no
     empty heading. */
  const projects = document.getElementById('mc-projects');
  if (!projects) return;

  const rows = DATA.projects.filter(p => p.cardLine);
  projects.innerHTML = rows.length === 0 ? '' : `<div class="mc-label">% <span class="mc-cmd">projects</span></div>` + rows.map(p => {
    /* The whole row is the link, so the `›` is the only affordance it needs —
       and it is drawn only when there is somewhere to go. A card line without a
       URL is an authoring mistake rather than a second gate: say so, and still
       show the visitor the project rather than dropping it in silence. */
    if (!p.url) console.warn(`mobile card: '${p.id}' has a cardLine but no url — drawing the row without a link`);
    const link = p.url
      ? ` href="${Term.escHtml(p.url)}" target="_blank" rel="noopener"`
      : '';
    return `
    <a class="mc-proj"${link}>
      <span class="mc-proj-body">
        <span class="mc-proj-top">
          <span class="mc-proj-name">${Term.escHtml(p.name)}</span>
          <span class="mc-proj-stack">${Term.escHtml(p.stack.join(' · '))}</span>
        </span>
        <span class="mc-proj-line">${Term.escHtml(p.cardLine)}</span>
      </span>
      ${p.url ? '<span class="mc-proj-chev">›</span>' : ''}
    </a>`;
  }).join('');
}

/* Clicks on the output: `data-url` opens a link, `data-cmd` runs a command.
   Delegated, so output printed later is covered without re-wiring. Named and
   called from the DOM-ready block below rather than written inline there, so a
   test can wire clicks up without also printing the first screen. */
function wireOutputClicks() {
  document.getElementById('output').addEventListener('click', (e) => {
    const url = e.target.dataset.url;
    if (url) {
      /* Only allow http/https URLs — reject javascript: and other schemes */
      if (/^https?:\/\//i.test(url)) { e.preventDefault(); window.open(url, '_blank', 'noopener'); }
      return;
    }
    const cmd = e.target.dataset.cmd;
    /* Fire and forget, and deliberately not `.catch()`-ed — see the Enter
       branch in terminal.js. */
    if (cmd) Term.run(cmd);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileCard();

  /* Build easter egg overlay elements if not in HTML */
  if (!document.getElementById('eggoverlay')) {
    const ov = document.createElement('div');
    ov.id = 'eggoverlay';
    document.body.appendChild(ov);
  }
  if (!document.getElementById('egglog')) {
    const el = document.createElement('div');
    el.id = 'egglog';
    document.body.appendChild(el);
  }

  wireOutputClicks();
  showLangSwitch();
  showLegalLinks();
  document.getElementById('lang-switch').addEventListener('click', (e) => Term.run(`lang ${e.currentTarget.lang}`));
  document.getElementById('mc-lang').addEventListener('click', (e) => switchLang(e.currentTarget.lang));

  Term.init();

  if (!window.matchMedia('(max-width: 900px) and (pointer: coarse)').matches) {
    window.addEventListener('load', loadDemos);
  }

  /* ── Titlebar buttons ── */
  const win         = document.getElementById('window');
  const titlebar    = document.getElementById('titlebar');
  const closedScreen = document.getElementById('closed-screen');

  /* Red — close: show disconnected screen, click anywhere to restore */
  document.getElementById('btn-close').addEventListener('click', () => {
    closedScreen.classList.add('active');
  });
  function dismissClosedScreen() {
    closedScreen.classList.remove('active');
    document.getElementById('cmd-input').focus();
  }
  closedScreen.addEventListener('click', dismissClosedScreen);
  document.addEventListener('keydown', (e) => {
    if (!closedScreen.classList.contains('active')) return;
    if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); dismissClosedScreen(); }
  });

  /* Yellow — minimize: collapse terminal body, click title bar to restore */
  document.getElementById('btn-minimize').addEventListener('click', () => {
    win.classList.toggle('minimized');
  });
  titlebar.addEventListener('click', (e) => {
    if (win.classList.contains('minimized') && !e.target.closest('.dot')) {
      win.classList.remove('minimized');
      document.getElementById('cmd-input').focus();
    }
  });

  /* Green — fullscreen: toggle browser fullscreen */
  document.getElementById('btn-fullscreen').addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {
        /* Fallback: toggle CSS fullscreen if API unavailable */
        win.classList.toggle('fullscreen');
      });
    } else {
      document.exitFullscreen();
    }
  });

  /* Keep CSS class in sync with fullscreen state for styling hooks */
  document.addEventListener('fullscreenchange', () => {
    win.classList.toggle('fullscreen', !!document.fullscreenElement);
    if (!document.fullscreenElement) {
      document.getElementById('cmd-input').focus();
    }
  });
});
