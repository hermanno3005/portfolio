/* ── Personal content — edit this file to update the portfolio ── */

const DATA = {
  user: 'hermann',
  hostname: 'portfolio',
  lang: 'en',

  /* ── Locales ── */
  locales: {
    en: {
      about: `Hermann Aust
Intelligent Manufacturing Engineer (from 01/2027)

Dipl.-Ing. in Mechanical Engineering — Automotive Engineering, TU Dresden.
From January 2027 at ESMC, the European Semiconductor Manufacturing Company in Dresden, starting with a one-year traineeship at TSMC in Taiwan.
Before that: vehicle integration at Bertrandt, and Python tooling for CAN bus and vehicle sensor data at FSD Fahrzeugsystemdaten.`,

      skills: `Languages & Tools
─────────────────────────────────────────────────────
  Languages     Python
  Data          Data analysis · Signal processing
  Dev Workflows Git · Docker · CI/CD
  Embedded      CAN / LIN / FlexRay · Vector Tools
  OEM-Tools     E-SYS · EDIABAS · SWL · INPA · SWHRL · ZEDIS
  Also used     AWS · Linux · ROS · Selenium

─────────────────────────────────────────────────────`,

      contact: `Contact & Links
─────────────────────────────────────────────────────

  GitHub     https://github.com/hermanno3005
  Email      hermannaust00@gmail.com
  LinkedIn   https://www.linkedin.com/in/hermann-aust/
`,

      projectDescriptions: [
        'Python pipeline that strips weather and terrain out of my running data to show the fitness trend underneath - built on the intervals.icu and Open-Meteo APIs.',
        'iOS strength tracker that reads a rep-max out of every entry and keeps the strength curve up to date, so I know what to load at the rack - everything stays on the phone.',
      ],
      /* What was hard about each one - same order as the descriptions. */
      projectSolved: [
        'telling lost fitness from summer heat. Every run gets the same correction, so a whole season stays comparable.',
        'getting more out of one lift. A best at 5 reps also proves 1 to 4, so a single entry can move several points of the curve.',
      ],
      /* What puts a project on the phone card, and its copy there: one short
         line for a 375px phone. No line, no row. */
      cardLines: [
        'running pace minus hills and heat',
        'what to load, from every past lift',
      ],
      /* Printed under the projects list — the only place the site advertises that
         projects run. Markup, like `help` above: the `*` must be warm to be found.
         Stated as a general rule; naming a project would over-promise. Flush left
         and inside 59 characters, deliberately: that is where the list's horizontal
         rule starts and ends, and the German line fills it exactly. */
      projectsTip: `Tip:  cat projects/&lt;name&gt;.md · run <span class="heat">*</span> projects by name`,

      /* Runner chrome — printed by the foreground-process runner, not by any
         demo, so that no demo has to re-implement (or forget) it. `{cmd}` is
         filled in with the command the visitor typed. */
      demoSkipHint:  'press esc to skip',
      demoTooNarrow: 'terminal too narrow for the animation — widen the window and run {cmd} again',

      neofetchRole: 'Intelligent Manufacturing Engineer (from 01/2027)',
      welcome: 'Hey, nice to meet you.',
      introLine: 'ESMC in Dresden, starting with a one-year traineeship at TSMC in Taiwan.',
      cardBio: 'Joining ESMC in Dresden in January 2027, starting with a one-year traineeship at TSMC in Taiwan.',
      helpHint: "Click a command or type it. 'help' lists the rest.",

      /* Menu rows: the command, what it does, and - only where a click should
         run something other than the bare name - the command to run. */
      introRows: [
        ['experience', 'Where I have worked and studied'],
        ['projects',   'What I build, with live demos'],
        ['cv',         'Download my CV in English or German'],
        ['contact',    'LinkedIn, GitHub and email'],
      ],
      helpTitle: 'Available commands',
      helpRows: [
        ['whoami',     'About me'],
        ['experience', 'Where I have worked and studied'],
        ['projects',   'What I build, with live demos'],
        ['skills',     'What I work with'],
        ['cv',         'Download my CV in English or German'],
        ['contact',    'LinkedIn, GitHub and email'],
        ['open',       'Open a link  (open github / open linkedin)'],
        ['ls',         'Browse the files behind this page'],
        ['lang',       'Auf Deutsch umschalten  (lang de)', 'lang de'],
      ],
      helpFoot: 'Use <span class="cyan">Tab</span> to autocomplete · <span class="cyan">↑ ↓</span> to navigate history',

      experienceTitle: 'Experience',
      experience: [
        { when: 'from 01/2027', role: 'Intelligent Manufacturing Engineer', org: 'ESMC, Dresden',
          what: 'Starting with a one-year traineeship at TSMC in Taiwan.' },
        { when: '02/2026 - 12/2026', role: 'Vehicle Integration Engineer', org: 'Bertrandt',
          what: 'Diagnosed and fixed faults across vehicle networks, upgraded test vehicles and commissioned vehicle functions.' },
        { when: '11/2024 - 05/2025', role: 'Diploma Thesis Student', org: 'FSD Fahrzeugsystemdaten',
          what: 'Built a data logger for evaluating automated driving functions, with the evaluation in Python.' },
        { when: '10/2021 - 11/2024', role: 'Working Student', org: 'FSD Fahrzeugsystemdaten',
          what: 'Automated the evaluation of CAN bus data in Python and wrote ROS nodes for sensors in test vehicles.' },
        { when: '10/2019 - 05/2025', role: 'Dipl.-Ing. Mechanical Engineering', org: 'TU Dresden',
          what: 'Specialised in automotive engineering.' },
      ],
      experienceFoot: 'The full list is in my',

      /* Everything the shell says back. `{x}` is filled in, already escaped. */
      msg: {
        notFound:   'command not found: {x}',
        notFoundTip:'type {help} for a list of commands',
        noEntry:    'No such file or directory',
        notDir:     'not a directory',
        isDir:      'Is a directory',
        empty:      '(empty)',
        catUsage:   'Usage: cat &lt;file&gt;',
        binary:     'Binary file — ',
        toRun:      'to run it.',
        toDownload: 'to download (English or German).',
        chooseCv:   'Choose a version to download:',
        downloading:'Downloading {x}…',
        opening:    'Opening {x} in a new tab…',
        openMail:   'Opening your mail client…',
        openWhat:   'What should I open?',
        openUnknown:"open: unknown target '{x}'",
        projects:   'Projects',
        solved:     'Solved:',
        source:     'Source of this site:',
        langNow:    'Current language: {x}',
        langUnknown:"lang: unknown language '{x}'",
        langSame:   'Language is already English.',
        langDone:   'Language switched to English.',
        sudoDenied: 'sudo: command not found or permission denied',
        role:       'Role',
      },
      legal: { imprint: 'Legal notice', privacy: 'Privacy' },
    },

    de: {
      about: `Hermann Aust
Intelligent Manufacturing Engineer (ab 01/2027)

Diplom-Ingenieur Maschinenbau — Vertiefung Fahrzeugtechnik, TU Dresden.
Ab Januar 2027 bei ESMC, der European Semiconductor Manufacturing Company in Dresden, zum Einstieg mit einem einjährigen Traineeship bei TSMC in Taiwan.
Davor: Fahrzeugintegration bei Bertrandt und Python-Tooling für CAN-Bus- und Fahrzeugsensordaten bei FSD Fahrzeugsystemdaten.`,

      skills: `Sprachen & Werkzeuge
─────────────────────────────────────────────────────
  Sprachen      Python
  Daten         Datenanalyse · Signalverarbeitung
  Dev-Workflows Git · Docker · CI/CD
  Embedded      CAN / LIN / FlexRay · Vector-Tools
  OEM-Tools     E-SYS · EDIABAS · SWL · INPA · SWHRL · ZEDIS
  Außerdem      AWS · Linux · ROS · Selenium

─────────────────────────────────────────────────────`,

      contact: `Kontakt & Links
─────────────────────────────────────────────────────

  GitHub     https://github.com/hermanno3005
  E-Mail     hermannaust00@gmail.com
  LinkedIn   https://www.linkedin.com/in/hermann-aust/
`,

      projectDescriptions: [
        'Python-Pipeline, die Wetter und Topografie aus meinen Laufdaten herausrechnet und den Fitness-Trend darunter sichtbar macht - auf Basis der APIs von intervals.icu und Open-Meteo.',
        'iOS-App fürs Krafttraining, die aus jedem Eintrag ein Rep-Max liest und die Kraftkurve aktuell hält, damit ich weiß, was an der Stange liegen muss - alles bleibt auf dem Gerät.',
      ],
      projectSolved: [
        'verlorene Form von Sommerhitze zu unterscheiden. Jeder Lauf bekommt dieselbe Korrektur, so bleibt eine ganze Saison vergleichbar.',
        'mehr aus einem Eintrag herauszuholen. Ein Bestwert bei 5 Wiederholungen belegt auch 1 bis 4, so kann er mehrere Punkte der Kurve verschieben.',
      ],
      cardLines: [
        'Lauftempo ohne Berge und Hitze',
        'was an die Stange kommt',
      ],

      /* See the English note above. */
      projectsTip: `Tipp: cat projects/&lt;name&gt;.md · <span class="heat">*</span> Projekte per Namen starten`,

      /* See the English note above. */
      demoSkipHint:  'esc zum Überspringen',
      demoTooNarrow: 'Terminal zu schmal für die Animation — Fenster verbreitern und {cmd} erneut ausführen',

      neofetchRole: 'Intelligent Manufacturing Engineer (ab 01/2027)',
      welcome: 'Hey, schön dich kennenzulernen.',
      introLine: 'ESMC in Dresden, zum Einstieg mit einem einjährigen Traineeship bei TSMC in Taiwan.',
      cardBio: 'Ab Januar 2027 bei ESMC in Dresden, zum Einstieg mit einem einjährigen Traineeship bei TSMC in Taiwan.',
      helpHint: "Klick einen Befehl an oder tippe ihn. 'help' zeigt den Rest.",

      introRows: [
        ['experience', 'Wo ich gearbeitet und studiert habe'],
        ['projects',   'Was ich baue, mit Live-Demos'],
        ['cv',         'Lebenslauf auf Deutsch oder Englisch laden'],
        ['contact',    'LinkedIn, GitHub und E-Mail'],
      ],
      helpTitle: 'Verfügbare Befehle',
      helpRows: [
        ['whoami',     'Über mich'],
        ['experience', 'Wo ich gearbeitet und studiert habe'],
        ['projects',   'Was ich baue, mit Live-Demos'],
        ['skills',     'Womit ich arbeite'],
        ['cv',         'Lebenslauf auf Deutsch oder Englisch laden'],
        ['contact',    'LinkedIn, GitHub und E-Mail'],
        ['open',       'Link öffnen  (open github / open linkedin)'],
        ['ls',         'Die Dateien hinter dieser Seite durchsehen'],
        ['lang',       'Switch to English  (lang en)', 'lang en'],
      ],
      helpFoot: '<span class="cyan">Tab</span> zur Autovervollständigung · <span class="cyan">↑ ↓</span> für Befehlsverlauf',

      experienceTitle: 'Erfahrung',
      experience: [
        { when: 'ab 01/2027', role: 'Intelligent Manufacturing Engineer', org: 'ESMC, Dresden',
          what: 'Zum Einstieg einjähriges Traineeship bei TSMC in Taiwan.' },
        { when: '02/2026 - 12/2026', role: 'Fahrzeug-Integrator', org: 'Bertrandt',
          what: 'Fehler im Fahrzeugverbund analysiert und behoben, Versuchsträger hochgerüstet und Fahrzeugfunktionen in Betrieb genommen.' },
        { when: '11/2024 - 05/2025', role: 'Diplomand', org: 'FSD Fahrzeugsystemdaten',
          what: 'Datenlogger zur Bewertung automatisierter Fahrfunktionen entwickelt, mit Auswertung in Python.' },
        { when: '10/2021 - 11/2024', role: 'Werkstudent', org: 'FSD Fahrzeugsystemdaten',
          what: 'Auswertung von CAN-Bus-Daten in Python automatisiert und ROS-Nodes für Sensoren in Testfahrzeugen geschrieben.' },
        { when: '10/2019 - 05/2025', role: 'Dipl.-Ing. Maschinenbau', org: 'TU Dresden',
          what: 'Vertiefung Fahrzeugtechnik.' },
      ],
      experienceFoot: 'Die ganze Liste steht im',

      msg: {
        notFound:   'Befehl nicht gefunden: {x}',
        notFoundTip:'{help} zeigt alle Befehle',
        noEntry:    'Datei oder Verzeichnis nicht gefunden',
        notDir:     'kein Verzeichnis',
        isDir:      'Ist ein Verzeichnis',
        empty:      '(leer)',
        catUsage:   'Verwendung: cat &lt;Datei&gt;',
        binary:     'Binärdatei — ',
        toRun:      'startet sie.',
        toDownload: 'lädt ihn herunter (Deutsch oder Englisch).',
        chooseCv:   'Wähle eine Version zum Herunterladen:',
        downloading:'{x} wird heruntergeladen…',
        opening:    '{x} wird in einem neuen Tab geöffnet…',
        openMail:   'Dein E-Mail-Programm wird geöffnet…',
        openWhat:   'Was soll ich öffnen?',
        openUnknown:"open: unbekanntes Ziel '{x}'",
        projects:   'Projekte',
        solved:     'Gelöst:',
        source:     'Quellcode dieser Seite:',
        langNow:    'Aktuelle Sprache: {x}',
        langUnknown:"lang: unbekannte Sprache '{x}'",
        langSame:   'Sprache ist bereits Deutsch.',
        langDone:   'Sprache auf Deutsch umgestellt.',
        sudoDenied: 'sudo: Befehl nicht gefunden oder Zugriff verweigert',
        role:       'Rolle',
      },
      legal: { imprint: 'Impressum', privacy: 'Datenschutz' },
    },
  },

  projects: [
    {
      id: 'pacelab',
      name: 'PaceLab',
      description: 'normalized pace from grade, heat and wind',
      stack: ['Python', 'SQLite', 'Docker'],
      url: 'https://github.com/hermanno3005/pacelab',
      runnable: true,
    },
    {
      id: 'chalk',
      name: 'Chalk',
      description: 'strength records, read as a curve',
      /* One item that is true beats three that are inferred: an iOS app already
         says Swift. */
      stack: ['iOS'],
      url: 'https://github.com/hermanno3005/Chalk',
      runnable: true,
    },
  ],

  links: {
    github:   'https://github.com/hermanno3005',
    linkedin: 'https://www.linkedin.com/in/hermann-aust/',
    email:    'hermannaust00@gmail.com',
    source:   'https://github.com/hermanno3005/portfolio',
  },

  /* Derived from active locale — do not edit directly */
  about: '',
  skills: '',
  contact: '',

  /* Virtual filesystem tree */
  fs: {},

  /* Switch language and rebuild all derived content */
  setLang(lang) {
    if (!this.locales[lang]) return false;
    this.lang = lang;
    document.documentElement.lang = lang;
    const l = this.locales[lang];

    this.about   = l.about;
    this.skills  = l.skills;
    this.contact = l.contact;

    this.projects.forEach((p, i) => {
      if (l.projectDescriptions[i] !== undefined) {
        p.description = l.projectDescriptions[i];
      }
      if (l.projectSolved[i]) p.solved = l.projectSolved[i];
      if (l.cardLines[i]) p.cardLine = l.cardLines[i];
    });

    this._initFs();
    return true;
  },

  _initFs() {
    this.fs = {
      '/': { type: 'dir', children: ['home'] },
      '/home': { type: 'dir', children: ['hermann'] },
      '/home/hermann': {
        type: 'dir',
        children: ['about.txt', 'experience.txt', 'projects', 'skills.txt', 'contact.txt', 'cv.pdf'],
      },
      '/home/hermann/about.txt':   { type: 'file', content: this.about },
      '/home/hermann/experience.txt': {
        type: 'file',
        content: this.locales[this.lang].experience
          .map(e => `${e.when}\n${e.role}, ${e.org}\n${e.what}`).join('\n\n'),
      },
      '/home/hermann/skills.txt':  { type: 'file', content: this.skills },
      '/home/hermann/contact.txt': { type: 'file', content: this.contact },
      '/home/hermann/cv.pdf':      { type: 'file', content: '__CV__' },
      '/home/hermann/projects':    { type: 'dir', children: [] },
    };

    this.projects.forEach(p => {
      /* A runnable project owns two nodes: the executable and the document
         about it. Runnability lives on the executable, never on the markdown —
         that file is a document, and an executable document is nonsense.
         Pushed before its document: `ls` prints children in insertion order, and
         this is the order a real one would sort them into. */
      if (p.runnable) {
        this.fs['/home/hermann/projects'].children.push(p.id);
        this.fs[`/home/hermann/projects/${p.id}`] = {
          type: 'file',
          exec: p.id,   /* the command it runs when a visitor cats or clicks it */
        };
      }

      const path = `/home/hermann/projects/${p.id}.md`;
      this.fs['/home/hermann/projects'].children.push(`${p.id}.md`);
      this.fs[path] = {
        type: 'file',
        content: [
          `# ${p.name}`,
          '',
          p.description,
          ...(p.solved ? ['', `${this.locales[this.lang].msg.solved} ${p.solved}`] : []),
          '',
          `Stack: ${p.stack.join(' · ')}`,
          p.url ? `URL:   ${p.url}` : '',
        ].filter(l => l !== undefined).join('\n'),
      };
    });
  },
};

/* Boot in the visitor's own language, English unless the browser says German */
DATA.setLang(/^de\b/i.test(navigator.language) ? 'de' : 'en');
