/* SYNC by Haytham Asaya. Local intent matching, portfolio search and project brief state. */

(() => {
  'use strict';
  const $0 = 'Hiring inquiry',
    $1 = 'Project inquiry',
    $2 = 'project',
    $3 = 'Continue existing brief',
    $4 = '@capabilities',
    $5 = '@continue',
    $6 = 'Projects',
    $7 = 'overview',
    $8 = 'Open CV',
    $9 = 'Capabilities',
    $a = 'Explore capabilities',
    $b = 'Discuss a project',
    $c = ' Your brief is unchanged.',
    $d = 'context',
    $e = '@projects',
    $f = 'Contact Haytham',
    $g = 'Review message',
    $h = 'insight',
    $i = 'method',
    $j = 'limits',
    $k = 'professional profile',
    $l = 'Refine brief',
    $m = 'View capabilities',
    $n = 'Plan this project',
    $o = 'Not decided',
    $p = '@contact',
    $q = 'navigate',
    $r = '.hero-statement',
    $s = '@review',
    $t = 'outcome',
    $u = 'measure',
    $v = '@refine',
    $w = 'Play Star Sync',
    $x = '@project:',
    $y = 'Selected work',
    $z = 'View projects',
    $11 = 'resume',
    $12 = 'website';
  const $ = (a) => document.getElementById(a),
    am = (e) => e?.textContent.replace(/\s+/g, ' ').trim() || '',
    F = (s) =>
      String(s)
        .normalize('NFKD')
        .replace(/\p{M}/gu, '')
        .toLowerCase()
        .replace(/[’‘]/g, "'")
        .replace(/\b(?:c\s*\.\s*v\.?|ui\s*[/&-]\s*ux)\b/g, (x) => (x[0] === 'c' ? 'cv' : 'uiux'))
        .replace(/\b(?:u|r|ur|pls)\b/g, (x) => ({ u: 'you', r: 'are', ur: 'your', pls: 'please' })[x])
        .replace(/\bdevs?\b/g, 'developer')
        .replace(/\b(?:plz|plse)\b/g, 'please')
        .replace(/\bmsg\b/g, 'message')
        .replace(/\bweb site\b/g, $12)
        .replace(/\b(?:the hell|freaking|fucking)\s+(?=[\p{L}\p{N}])/gu, '')
        .replace(/\b(?:lemme|gimme)\b/g, 'give me')
        .replace(/^(?:im|i am|i'm|am)\s+(?=\S)/, 'i am ')
        .replace(
          /^(?:were|we are|we're)\s+(?=(?:looking|seeking|searching|hiring|recruiting|planning)\b)/,
          'we are ',
        );
  const cz = new Set(
    'a an the i me my we our you your he him his she her it its they their is are was were be been being do does did have has had can could would should will what which who whom how why when where about of to for in on at with from by and or but as so if any some more tell show please know want need looking someone something haytham asaya s t m re ve ll d don doesn didn isn aren haven hasn couldn wouldn shouldn won cant cannot see get find open view give lets hi hey hello that this these those here there like actually really also'.split(
      ' ',
    ),
  );
  const cA = (w) =>
    w.length > 5 ? w.replace(/(?:ing|ed|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w;
  const z = (s) => [
    ...new Set(
      (F(s).match(/[\p{L}\p{N}]+/gu) || [])
        .filter((w) => !cz.has(w))
        .map((w) =>
          cA(
            {
              hemsida: $12,
              webbplats: $12,
              erfarenhet: 'experience',
              formgivning: 'design',
              projekt: $2,
              utbildning: 'education',
              sprak: 'language',
            }[w] || w,
          ),
        ),
    ),
  ];
  const bO = [
    'background career biography profile experience professional employment roles work years',
    'education degree bachelor university college study qualification certification training',
    'website web webpage site frontend developer development code coding programming javascript html css php',
    'shop store ecommerce e-commerce commerce retail shopify wordpress',
    'design designer ux ui interface prototype figma adobe usability user experience',
    'marketing advertising ads campaign promotion growth acquisition seo visibility',
    'analytics measurement tracking ga4 clarity testing performance optimization conversion',
    'ai artificial intelligence chatbot assistant automation intelligent',
    'language fluent speak swedish english arabic',
    'location based stockholm sweden city',
    'entrepreneur founder cofounder startup business venture',
    'hire hiring recruit job candidate employment',
    'contact email reach message inquiry',
    'project portfolio showcase examples case study work samples',
    'skill skills capability capabilities expertise competency specialization',
    'uiux ux ui usability',
    'seo search visibility organic',
    'cms wordpress content platform',
    'achievement results impact growth improved metrics percent',
    'current present recent latest employer role',
    'budget cost price rate quote pricing fee',
    'mobile responsive phone tablet',
    'ordering checkout payment cart transaction purchase ecommerce',
    'restaurant hospitality food ordering menu booking',
    'audience customer visitor user client',
    'speed latency performance loading',
    'accessibility inclusive keyboard screen reader',
    'security privacy consent tracking',
    'timeline deadline delivery schedule launch',
    'risk limitation scope constraint',
    'animation motion video graphics visual branding identity',
  ];
  const lex = bO.map(z);
  const bP = (b) => {
    const a = new Map();
    for (const t of b) {
      for (const g of lex.filter((g) => g.includes(t))) for (const x of g) a.set(x, 0.28);
    }
    for (const t of b) a.set(t, 1);
    return a;
  };
  function ae(a, b) {
    if (a.length === b.length) {
      let i = 0;
      while (i < a.length && a[i] === b[i]) i++;
      if (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) return 1;
    }
    if (Math.abs(a.length - b.length) > 1) return 2;
    let d = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      let c = [i];
      for (let j = 1; j <= b.length; j++)
        c[j] = Math.min(c[j - 1] + 1, d[j] + 1, d[j - 1] + (a[i - 1] !== b[j - 1]));
      d = c;
    }
    return d[b.length];
  }
  const cc = (s) => String(s).replace(/\s+/g, ' ').trim();
  const R = [];
  const add = (b, c, a, d, id = '', e = '') => {
    a = cc(a);
    if (a && !b.some((x) => x.body === a))
      b.push({ title: c, body: a, source: d, id, target: e, words: z(c + ' ' + a) });
  };
  let az = 0;
  const aA = (a) => {
    if (!a) return '';
    if (!a.id) a.id = 'sync-source-' + ++az;
    a.dataset.syncSource = '';
    return a.id;
  };
  const bQ = am(document.querySelector('.hero h1')).replace(/(Haytham)(Asaya)/, '$1 $2');
  add(
    R,
    'Professional profile / background',
    [bQ, am($('sync-tag')), am(document.querySelector($r)), am($('sync-intro'))].join(' — '),
    'Portfolio',
    '',
    aA(document.querySelector('.hero')),
  );
  for (const el of document.querySelectorAll('.cap-card'))
    add(
      R,
      am(el.querySelector('h3')),
      [am(el.querySelector('.cap-tools')), am(el.querySelector('.cap-body p:not(.cap-tools)'))]
        .filter(Boolean)
        .join('. '),
      $9,
      el.querySelector('[data-cap-ids]')?.dataset.capIds || '',
      aA(el),
    );
  for (const el of document.querySelectorAll('#projects [data-project]')) {
    const bC = am(el.querySelector('.pj-title'));
    add(
      R,
      bC,
      [bC, am(el.querySelector('.pj-info')), el.querySelector('img')?.alt]
        .filter((x, i, a) => x && a.indexOf(x) === i)
        .join(' — '),
      $6,
      el.dataset.project,
      aA(el),
    );
  }
  for (const el of document.querySelectorAll('.bio p, .bio h2')) {
    if (
      el.closest('#sync-console,.cap-card,.pj,form,#sync-map,#sync-context,#sync-draft-banner') ||
      el.hidden ||
      el.closest('[hidden]') ||
      el.id === 'sync-intro' ||
      el.matches($r)
    )
      continue;
    const bR = am(el);
    if (bR.length > 12 && !/^back to top/i.test(bR))
      add(R, am(el.closest('section')?.querySelector('h2')) || 'Website', bR, 'Portfolio', '', aA(el));
  }
  const aj = [];
  for (const el of $('sync-editorial').content.querySelectorAll('article')) {
    const id = el.dataset.id;
    const bS = R.find((d) => d.id.split(',').includes(id));
    if (!bS) continue;
    for (const p of el.querySelectorAll('[data-part]')) {
      const body = am(p),
        part = p.dataset.part;
      const bc = { ...bS, id, body, part, words: z(bS.title + ' ' + part + ' ' + body) };
      aj.push(bc);
      R.push(bc);
    }
  }
  const aG = new WeakMap();
  let an = [],
    D = new Map(),
    ap = [],
    ax = new Map();
  function aQ(d) {
    let f = aG.get(d);
    if (!f) {
      f = { words: new Set(d.words), title: new Set(z(d.title)) };
      aG.set(d, f);
    }
    return f;
  }
  function aR() {
    if (an.length === R.length) return;
    an = [...R];
    D = new Map();
    for (const d of an)
      for (const w of aQ(d).words) {
        if (!D.has(w)) D.set(w, []);
        D.get(w).push(d);
      }
    ap = [...D.keys()];
    ax.clear();
  }
  function aM(q, k) {
    aR();
    const g = z(q),
      l = bP(g);
    if (!g.length) return [];
    const h = k || an,
      e = k ? new Set(h) : null,
      i = new Map(),
      j = new Map(),
      f = new Map();
    const n = h.length;
    for (const t of l.keys()) {
      const m = D.get(t) || [];
      const o = e ? m.filter((d) => e.has(d)) : m;
      j.set(t, o);
      i.set(t, o.length);
    }
    const p = (d, a, b = 0) => {
      let r = f.get(d);
      if (!r) {
        r = { score: 0, exact: 0 };
        f.set(d, r);
      }
      r.score += a;
      r.exact += b;
    };
    for (const t of g) {
      let c = j.get(t);
      if (!c.length && t.length >= 6) {
        let X = ax.get(t);
        if (!X) {
          X = ap.filter((w) => w.length >= 6 && Math.abs(w.length - t.length) <= 1 && ae(w, t) === 1);
          if (ax.size >= 128) ax.clear();
          ax.set(t, X);
        }
        c = X.length === 1 ? D.get(X[0]) : [];
        if (e) c = c.filter((d) => e.has(d));
      }
      const s = 2 + Math.log(1 + n / (1 + i.get(t)));
      for (const d of c) p(d, s + (aQ(d).title.has(t) ? 1.2 : 0), 1);
    }
    for (const [t, w] of l)
      if (w !== 1) {
        const u = w * (1 + Math.log(1 + n / (1 + i.get(t))));
        for (const d of j.get(t)) p(d, u);
      }
    return h
      .filter((d) => f.has(d))
      .map((d) => ({ ...d, ...f.get(d) }))
      .filter((d) => d.score >= 1.15 && (d.exact || d.score >= 2.4))
      .sort((a, b) => b.score + (b.part === $7 ? 0.65 : 0) - (a.score + (a.part === $7 ? 0.65 : 0)));
  }
  const be = () => ({
    mode: 'explore',
    task: null,
    last: null,
    history: [],
    topic: '',
    seen: [],
    pending: '',
    lens: null,
    focus: [],
    interest: [],
    aliases: {},
    lastQuestion: '',
  });
  let m = be();
  const c = (a, b) => ({ label: a, token: b });
  const choices = [c($a, $4), c($y, $e), c($8, '@cv')];
  function h(a, b = {}) {
    const r = { text: a, choices: [], actions: [], ...b };
    if (m.replacement) r.choices = [...new Map([...V(), ...r.choices].map((o) => [o.token, o])).values()];
    m.last = r;
    return r;
  }
  function ba(f, q, g = '') {
    const e = f[0],
      I = [],
      i = new Set();
    for (const d of f) {
      if (d.score < e.score * 0.6 || (!d.exact && e.exact && d.score < e.score * 0.85)) continue;
      const a = d.target + '|' + d.title;
      if (
        i.has(a) ||
        I.some((x) => x.body === d.body || x.body.includes(d.body) || d.body.includes(x.body))
      )
        continue;
      i.add(a);
      I.push(d);
      if (I.length === 3) break;
    }
    m.focus = I.map((d) => ({ title: d.title, id: d.id, target: d.target }));
    m.seen = [...new Set([...m.seen, ...I.map((d) => d.body)])].slice(-30);
    const j = I.map(
      (d) => `${d.title && !d.body.startsWith(d.title) ? d.title + ' — ' : ''}${d.body}\n[${d.source}]`,
    );
    const b = I.filter((d) => d.source === $6 && d.id).map((d) => c('Explore ' + d.title, $x + d.id));
    if (I.some((d) => d.source === $6)) b.push(c($z, $e));
    if (I.some((d) => d.source === $9)) b.push(c($m, $4));
    b.push(c(m.task ? $g : $b, m.task ? $s : '@lead'));
    const k = R.filter((d) => d.source === $6 && !d.part && !I.some((x) => x.id === d.id));
    const J = aM(q, k)
      .filter((d) => d.exact)
      .slice(0, 1);
    if (J.length) b.splice(0, 0, c('Explore ' + J[0].title, $x + J[0].id));
    return h(j.join('\n\n') + (g ? '\n\n' + g : ''), {
      choices: b,
      references: I.map((d) => ({ label: d.source, target: d.target, external: !1 })),
      trace: { operation: 'retrieve', query: q, sources: I.map((d) => d.source) },
    });
  }
  const Y = {
    project: [
      ['What stands out?', $h],
      ['How was it built?', 'build'],
      ['What was the outcome?', $t],
    ],
    capability: [
      ['How would you approach it?', $i],
      ['How would you measure success?', $u],
      ['What are the risks?', 'scope'],
    ],
  };
  function S(b, f = $7) {
    const a = aj.filter((d) => b.includes(d.id));
    if (!a.length) return null;
    const g = a[0].source === $6;
    const j = Y[g ? $2 : 'capability'];
    const e = a.filter((d) => d.part === f);
    if (!e.length) return null;
    m.lens = b;
    m.focus = a.filter((d) => d.part === $7).map((d) => ({ title: d.title, id: d.id, target: d.target }));
    m.topic = a[0].title;
    m.seen = e.map((d) => d.body);
    const k = f === $7 && !g ? 'Here’s how Haytham could help:\n\n' : '';
    const i = e.map((d) => d.body + '\n[' + d.source + ']');
    if (f === $7 && !g) {
      for (const d of a.filter((d) => d.part === $i || d.part === $u)) {
        i.push((d.part === $i ? 'Approach: ' : 'Measure: ') + d.body + '\n[' + d.source + ']');
        e.push(d);
      }
    }
    return h(k + i.join('\n\n'), {
      choices: [...j.filter((x) => x[1] !== f).map(([h, d]) => c(h, '@detail:' + d)), c($b, '@lead')],
      references: e.map((d) => ({ label: d.source, target: d.target, external: !1 })),
    });
  }
  function aD() {
    return m.pending
      ? [c($g, $s), c('Skip this detail', '@skip'), c('Pause brief', '@pause')]
      : [c($g, $s), c($l, $v)];
  }
  function C(b = '') {
    const a = m.pending;
    if (!m.task.paused) m.mode = m.task.kind === 'hire' ? 'hire' : $2;
    const c =
      a === 'goal'
        ? m.task.target === $0
          ? 'What role are you hiring for, and what would the person do?'
          : m.task.subject
            ? 'What would you like to achieve with “' + m.task.subject + '”?'
            : 'What would you like to build or improve?'
        : a === $d
          ? m.task.target === $0
            ? 'What team, company or working environment is this for?'
            : 'Who is the intended audience, and what context should Haytham know?'
          : a === $j
            ? 'What constraints should Haytham know about — budget, timing or other requirements?'
            : 'Your brief is ready to review or refine.';
    return h((b ? b + '\n\n' : '') + c, {
      choices: aD(),
      actions: m.task.paused ? [] : [{ type: 'mode', value: m.mode }],
    });
  }
  function y() {
    m.pending = ['goal', $d, $j].find((k) => !m.task[k]) || '';
    return C();
  }
  function M(a, b = '') {
    m.replacement = null;
    if (m.task) {
      if (m.task.target !== a) {
        m.replacement = { target: a, seed: b };
        m.task.paused = !0;
        return Z();
      }
      m.task.paused = !1;
      return y();
    }
    m.task = { target: a, kind: a === $0 ? 'hire' : $2, subject: '', goal: '', context: '', limits: '' };
    return y();
  }
  const av = {
    cv: 'cv|resume|curriculum vitae|meritforteckning',
    linkedin: 'linkedin|linked in|linkedin profile',
    profile: 'experience|background|career|profile|professional experience|work experience',
    projects: 'portfolio|projects|work|work samples|selected work|case studies|project gallery|projekt',
    capabilities: 'capabilities|skills|expertise|services|skillset|kompetenser',
    contact:
      'contact|contact form|get in touch|kontakt|contact him|contact haytham|contact you|reach him|reach haytham|book him|send a message|send message',
    game: 'game|star sync|starsync|play game',
    map: 'map|knowledge map|connections|explore connections',
    explore: 'explore|explore mode',
    hire: 'hire|hiring|recruiter|hiring mode|i am hiring|im hiring|hire him|hire haytham|hire you',
    project: 'project mode|i have a project|start a project',
    surprise: 'surprise|surprise me|surprise mode',
    lead: 'brief|project brief|inquiry|start brief',
    pause: 'pause|pause brief',
    continue: 'continue|resume brief|continue brief|continue inquiry',
    review: 'review|review message|review brief|draft',
    refine: 'refine|refine brief|edit brief|edit details',
    skip: 'skip|skip detail',
    reset: 'reset|start over|clear chat',
    dark: 'dark|dark mode|dark theme',
    light: 'light|light mode|light theme',
  };
  const N = new Map(Object.entries(av).flatMap(([k, v]) => v.split('|').map((w) => [w, k])));
  function E(q) {
    let x = q
      .replace(/[^\p{L}\p{N}\s']/gu, ' ')
      .replace(/'/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (/\b(?:not|dont|never|without|no)\b/.test(x)) return '';
    if (N.has(x)) return N.get(x);
    if (/^(?:build|create|start|write|prepare) (?:a |my |the )?(?:project )?brief$/.test(x)) return 'lead';
    x = x
      .replace(
        /^(?:(?:hi|hey|hello|please|can you|could you|would you|may i|can i|could i|i would like to|id like to|i want to|i need to|i want|where can i|where is|how can i|how do i|show|open|view|download|get|see|find|go to|take me to|give me|send me|access|switch to|enable|play|visa|oppna|ladda ner|me|a|my|the|his|your|haythams)\s+)+/,
        '',
      )
      .replace(/\s+(?:please|thanks|now|for me|tack)$/, '')
      .trim();
    if (N.has(x)) return N.get(x);
    if (O(q)) return '';
    if (x.length >= 5 && !x.includes(' ')) {
      const a = [...N.keys()].filter((w) => w.length >= 5 && !w.includes(' ') && ae(w, x) === 1);
      if (a.length === 1) return N.get(a[0]);
    }
    return bh(x);
  }
  const al = ['cv', 'linkedin', 'profile', 'projects', 'capabilities', 'contact', 'game', 'map'],
    W = [...N].filter(([w, k]) => al.includes(k)).sort((a, b) => b[0].length - a[0].length);
  function ar(q) {
    let x = ' ' + q.replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ',
      a = [];
    for (const [w, k] of W) {
      if (x.includes(' ' + w + ' ')) {
        a.push(k);
        x = x.replace(' ' + w + ' ', ' ');
      }
    }
    if (!a.length)
      for (const b of x.trim().split(' ')) {
        if (b.length < 5) continue;
        const c = [
          ...new Set(
            W.filter(([w]) => w.length >= 5 && !w.includes(' ') && ae(w, b) === 1).map(([, k]) => k),
          ),
        ];
        if (c.length === 1) {
          a.push(c[0]);
          x = x.replace(' ' + b + ' ', ' ');
        }
      }
    return { keys: [...new Set(a)], rest: x.trim() };
  }
  const G = (q) => /\b(?:not|dont|don.t|never|without|no|cannot|cant|can.t)\b/.test(q);
  function aE(a, c = !1) {
    if (
      /\b(?:build|design|create|write|make|develop|edit|improve|update|change|replace|summarize|summarise|review|analyse|analyze|compare|missing|hire|hiring|job|role|budget|salary|cost|price|education|what|why|how|when|who|does|can|is|are|should|my|our|mean|means|refers|say|template|format|feedback|tips|advice|critique|examples?|sample|analysis)\b/.test(
        a,
      )
    )
      return !1;
    const b = z(a).filter((w) => !['up', 'down', 'out', 'off', 'back', 'now', 'tack', 'plz'].includes(w));
    aR();
    return b.length <= 3 && !b.some((w) => (!c && D.has(w)) || lex.some((g) => g.includes(w)));
  }
  function bh(q) {
    if (G(q)) return '';
    const { keys: a, rest: b } = ar(q);
    return a.length === 1 && aE(b, ['cv', 'linkedin'].includes(a[0])) ? a[0] : '';
  }
  function K(q) {
    return G(q)
      ? []
      : ar(q).keys.map((k) =>
          c(
            {
              cv: $8,
              linkedin: 'Open LinkedIn',
              profile: 'Professional background',
              projects: $z,
              capabilities: $m,
              contact: $f,
              game: $w,
              map: 'Explore connections',
            }[k],
            '@' + k,
          ),
        );
  }
  function O(q) {
    if (
      /\b(?:do not|dont|don.t|not|never|no longer|cannot|cant|can.t)\s+(?:need|want|plan|hire|recruit|hiring|recruiting|building|looking|starting)\b/.test(
        q.split(/[;,]|\band\b|\bbut\b/)[0],
      ) ||
      /^(?:what|who|where|when|why|how|can|could|does|do|is|are|has|have)\b/.test(q) ||
      /\b(?:want|need) to (?:know|see|learn|understand|find out)\b|\b(?:looking for|seeking|searching for|in search of) (?:information|examples?|advice|inspiration)\b|\b(?:wonder|maybe|not sure|might|considering)\b/.test(
        q,
      )
    )
      return '';
    const x = q
      .replace(/^i'm\b/, 'i am')
      .replace(/^we're\b/, 'we are')
      .replace(/^(?=(?:looking for|seeking|searching for|need|want|would like|planning to)\b)/, 'i am ')
      .replace(/\b(?:seeking|searching for|in search of)\b/g, 'looking for');
    if (
      !/^(?:i|we|our (?:team|company|business)|my (?:team|company|business|website|site|shop|app))\b/.test(
        x,
      )
    )
      return '';
    if (
      /\b(?:am|are|is) (?:hiring|recruiting)\b|\b(?:need|want|would like|plan) to (?:hire|recruit)\b|\b(?:looking for|need|want|would like) (?:an? )?(?:[\w-]+ ){0,3}(?:designer|developer|engineer|candidate|employee|specialist)\b/.test(
        x,
      ) &&
      !/\b(?:website|app|store|shop|platform) (?:for|to help)\b/.test(x)
    )
      return 'hire';
    return /\b(?:need|want|looking|planning|plan|starting|would like|help|require|have|got)\b/.test(x) &&
      /\b(?:build|launch|project|develop|design|create|improve|website|site|shop|store|app|branding|marketing|platform|automation|workflow|campaign|conversion|calculator|ecommerce|prototype|idea)\b/.test(
        x,
      )
      ? $2
      : '';
  }
  function ag(b, a) {
    if (
      /^(?:i|we|our (?:team|company))\s+(?:(?:am|are|is)\s+(?:hiring|recruiting)|(?:have|got|am planning|are planning) (?:a |an )?(?:new )?(?:project|idea))[.!?]*$/i.test(
        F(a)
          .replace(/^i'm\b/, 'i am')
          .replace(/^we're\b/, 'we are'),
      )
    )
      return M(b === 'hire' ? $0 : $1);
    m.task = { target: b === 'hire' ? $0 : $1, kind: b, subject: '', goal: a, context: '', limits: '' };
    m.task.goal = a
      .split(
        /\s*(?:;|\n|[,.]\s*(?=(?:budget|deadline|timeline|audience|target audience|context|full[- ]time|part[- ]time|starting|start date|contract|remote|hybrid)\b))\s*/i,
      )
      .filter(Boolean)
      .map((d, i) => {
        if (!i) return d;
        const f =
          /^(?:budget|deadline|timeline|constraints?)\b/i.test(d) ||
          (b === 'hire' &&
            /^(?:full[- ]time|part[- ]time|starting|start date|contract|remote|hybrid)\b/i.test(d))
            ? $j
            : /^(?:audience|target audience|context|for)\b/i.test(d)
              ? $d
              : '';
        if (!f) return d;
        m.task[f] = [m.task[f], d].filter(Boolean).join('\n');
        return '';
      })
      .filter(Boolean)
      .join('\n');
    if (b === 'hire' && !m.task.context) {
      const x = a.match(
        /^(?:we are|we['’]re)\s+((?:an?|the)\s+(?:[^.;,]{1,90}?\s+)?(?:startup|company|team|agency|business|studio))\s+(?:looking|seeking|hiring|recruiting|searching)\b/i,
      );
      if (x) m.task.context = x[1];
    }
    const c = y(),
      e = aM(
        a,
        R.filter((d) => d.source === $9 && !d.part),
      ).filter((d) => d.exact);
    if (!e.length) return c;
    const r = ba(e, a, c.text);
    r.actions = c.actions;
    r.choices = [...new Map([...c.choices, ...r.choices].map((x) => [x.token, x])).values()];
    return r;
  }
  function act(k) {
    if (['explore', 'hire', $2, 'surprise'].includes(k)) {
      const r = window.__bot.switchExperience(m.mode, k);
      if (!r.actions.some((a) => a.type === 'mode')) r.actions.unshift({ type: 'mode', value: k });
      return r;
    }
    if (k === 'map')
      return h('Explore the connections between disciplines and projects.', { actions: [{ type: 'map' }] });
    if (k === 'reset') return h('', { actions: [{ type: 'reset' }] });
    if (k === 'light' || k === 'dark')
      return h('Theme switched.', { actions: [{ type: 'theme', value: k }] });
    if (k === 'continue' && !m.task) return null;
    if (['pause', 'skip', 'review'].includes(k) && !m.task)
      return h('There is no active brief yet.', { choices: [c('Start a brief', '@lead'), ...choices] });
    return L('@' + k);
  }
  function V() {
    return [
      c($3, $5),
      c('Replace with ' + m.replacement.target.toLowerCase(), '@new:' + m.replacement.target),
    ];
  }
  function Z() {
    return h(
      'Your ' +
        m.task.target.toLowerCase() +
        ' is still saved. Continue it, or replace it with a new inquiry?',
    );
  }
  function aN(q, b) {
    const d = m.replacement,
      f = d ? V() : m.last?.choices || [];
    if (O(q)) return null;
    if (d) {
      if (/^(?:cancel|never mind|nevermind|keep it|keep|carry on)$/.test(q)) return L($5);
      if (/^(?:yes|no|ok|okay|sure|please do|yes please|maybe)$/.test(q)) return Z();
      if (/^(?:first(?: one| option)?|1)$/.test(q)) return L($5);
      if (/^(?:second(?: one| option)?|2|start fresh|new(?: one)?)$/.test(q)) return L('@new:' + d.target);
      if (b === 'skip') return Z();
    }
    if (G(q)) return null;
    const e = z(q);
    if (b === 'lead' && m.task && e.length === 1)
      return d ? Z() : h('Your brief is saved. What would you like to do?', { choices: aD() });
    if (b && b !== 'continue') return null;
    if (!e.length) return null;
    const a = (h, g) =>
      h.filter((o) => {
        const j = z(o.label),
          i = o.token.split(':').pop().replace('@', '');
        return (
          F(o.label) === q ||
          e.every(
            (w) =>
              j.includes(w) ||
              w === i ||
              (g &&
                !o.token.startsWith('@new:') &&
                w.length >= 5 &&
                ((i.length >= 4 && ae(w, i) === 1) || j.some((l) => l.length >= 5 && ae(w, l) === 1))),
          )
        );
      });
    let c = a(f, !1);
    if (!c.length) c = a(f, !0);
    if (!c.length && !d && m.task && (!m.task.paused || !m.pending) && !m.lens) c = a(aD(), !0);
    if (!c.length) return null;
    if (c.length > 1) return h('Which would you prefer?', { choices: c });
    const o = c[0];
    if (o.token.startsWith('@new:') && !e.includes('replace') && F(o.label) !== q) return Z();
    if (
      o.token === '@skip' &&
      !e.some((w) => w === 'skip' || (w.length >= 5 && ae(w, 'skip') === 1)) &&
      F(o.label) !== q
    )
      return h('Do you want to skip this detail?', { choices: f });
    return L(o.token);
  }
  function goal(q, h) {
    if (!/\b(?:my|our|we|i|me|us|customers?|visitors?|users?|people)\b/.test(q)) return null;
    q = q.replace(
      /\b(?:no (?:problems?|issues?)|(?:do not|don.t|no longer) (?:want|need) (?:any )?more|(?:not|never|no longer|isn.t|aren.t)\s+(?:\w+\s+){0,2}(?:slow|sluggish|laggy|broken|low|poor|difficult|hard))\b/g,
      '',
    );
    const p =
        /\b(?:website|site|shop|store|shopify|checkout|carts?|payments?|ecommerce|app|product|landing page)\b/.test(
          q,
        ),
      g =
        /\b(?:nobody|no one|no|few|zero|high bounce|not enough|hardly|barely|low|poor|losing|lose|lost|leave|drop\w*|abandon\w*|don.t|doesn.t|won.t|can.t|more|increase|boost|improve)\b/.test(
          q,
        ),
      b =
        /\b(?:buy\w*|sales|orders?|conversion\w*|checkout|carts?|signups?|bounce|purchases?|paying|payments?)\b/.test(
          q,
        ),
      e =
        /\b(?:slow|sluggish|takes (?:ages|forever)|laggy|crash\w*|broken|faster|loading issues?|speed issues?)\b/;
    const a = [
      [
        g && b && (p || /\b(?:sales|carts?|checkout|purchases?|buy\w*)\b/.test(q)),
        [$h, 'design', 'commerce'],
      ],
      [p && (e.test(q) || (g && /\b(?:loading|speed|performance)\b/.test(q))), ['web', $h]],
      [
        g &&
          /\b(?:traffic|visitors?|visibility|search|customers?|leads|find)\b/.test(q) &&
          (!b || /\b(?:traffic|visibility|leads|find)\b/.test(q)),
        ['growth', $h],
      ],
      [
        /\b(?:manual|repetitive|repeating|copying|spreadsheets?|paperwork)\b/.test(q) &&
          /\b(?:hours|time|process|work|tasks?|workflow|reporting|every day)\b/.test(q),
        ['ops', 'ai'],
      ],
      [
        p &&
          /\b(?:confus\w*|struggl\w*|difficult|hard|can.t)\b/.test(q) &&
          /\b(?:navigate|navigation|mobile|usability|forms?|use)\b/.test(q),
        ['design', 'web'],
      ],
    ];
    const f = [...new Set(a.flatMap(([d, c]) => (d ? c : [])))].slice(0, 4);
    if (!f.length) return null;
    const r = S(f, $i);
    if (!r) return null;
    m.offer = h;
    m.discovery = !1;
    r.text =
      'Possible starting points:\n\n' +
      aj
        .filter((d) => f.includes(d.id) && d.part === $i)
        .map((d) => d.title + ' — ' + d.body + '\n[Capabilities]')
        .join('\n\n') +
      '\n\n' +
      (m.task ? 'Your existing brief is unchanged.' : 'Would you like to plan this together?');
    r.choices = [c($n, '@goal'), ...r.choices.filter((x) => x.token !== '@lead'), ...(m.task ? aD() : [])];
    r.trace = { operation: 'goal', ids: f };
    return r;
  }
  function bY(b, cq = !0) {
    b = String(b).trim().slice(0, 4000);
    if (cq) {
      const s = al;
      let e = b.split(/\?\s*(?=\S)|;\s*|\s+and\s+(?=(?:what|how|where|who|can|could|does|do|is|are)\b)/i);
      if (e.length === 1) {
        const a = b.split(/\s+and\s+/i);
        if (a.every((x) => s.includes(E(F(x))))) e = a;
      }
      if (
        e.length > 1 &&
        e.length <= 3 &&
        e.every(
          (x) =>
            s.includes(E(F(x))) ||
            (!m.task &&
              !E(F(x)) &&
              /^(?:what|how|where|who|can|could|does|do|is|are|has|have)\b/i.test(x.trim())),
        )
      ) {
        const bu = m.history.slice(),
          u = e.map((x) => bY(x, !1)),
          cr = u.flatMap((r, i) => [
            ...r.choices,
            ...(s.includes(E(F(e[i])))
              ? [c('Open ' + (E(F(e[i])) === 'cv' ? 'CV' : E(F(e[i]))), '@' + E(F(e[i])))]
              : []),
          ]);
        m.history = [...bu, b].slice(-40);
        return h(u.map((r) => r.text).join('\n\n'), {
          choices: [...new Map(cr.map((x) => [x.token, x])).values()],
          references: u.flatMap((r) => r.references || []),
        });
      }
    }
    const q = F(b)
        .replace(/^(?:(?:yo|lol|lmao|bro|hey|hi|hello|hmm|ok(?:ay)?)\s+)+(?=\S)/, '')
        .replace(/\s+/g, ' ')
        .trim(),
      Q = q.replace(/[.!?,;:]+$/, '');
    m.history.push(b);
    if (m.history.length > 40) m.history.shift();
    if (
      !/[\p{L}\p{N}]/u.test(Q) ||
      /^(?:(?:lol|lmao|rofl|ha(?:ha)+|wtf|wow|nice|cool|awesome|nah|bro|whatever)(?:\s+|$))+$/i.test(Q) ||
      /^(?:you suck|shut up|fuck (?:you|off|this)|i hate you|(?:you are|youre|you're|are you) (?:stupid|dumb|useless|a bot))$/.test(
        Q,
      )
    )
      return h('I’m here to help. What would you like to explore?', {
        choices: m.last?.choices?.length ? m.last.choices : m.task ? aD() : choices,
      });
    if (/^(?:hi|hey|hello|yo|hiya|sup|good morning|good evening)(?: sync)?$/.test(Q))
      return h('Hi! I’m SYNC. Explore work, find answers or let’s shape your next project.', {
        choices: m.last?.choices?.length ? m.last.choices : choices,
      });
    if (/^(thanks|thank you|thx)$/.test(Q)) return h('You’re welcome.', { choices: m.last?.choices || [] });
    if (
      /^(?:(?:who|what) (?:are you|is sync)|how (?:do you|does sync) work|help|sync)$/.test(Q) ||
      (/\b(?:help|assist|do|offer|provide|support)\b/.test(Q) &&
        !Q.replace(
          /\b(?:what|how|in|which|ways?|can|could|would|will|do|does|are|able|to|you|sync|help|assist|offer|provide|support|me|us|for|even|please|exactly|actually|with|anything|i|we|need|want)\b|[\s?.,!]/g,
          '',
        ))
    )
      return h(
        'I’m SYNC, the portfolio’s local assistant. I can find work and skills, explain project details, guide hiring or project inquiries, and help you navigate. My answers come from this page, not a live AI model.',
        { choices },
      );
    if (/^(how are you|how are you doing|how is it going)$/.test(Q))
      return h('Ready to help you explore. What brings you here?', { choices });
    if (/^(reset|start over)$/.test(Q)) return h('', { actions: [{ type: 'reset' }] });
    if (
      /\b(?:time|date|day)\b/.test(q) &&
      /\b(?:now|today|current|what)\b/.test(q) &&
      !/\b(?:experience|work|project|hire)\b/.test(q)
    )
      return h(
        new Date().toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' }) +
          ' · ' +
          Intl.DateTimeFormat().resolvedOptions().timeZone,
      );
    if (/\b(?:timezone|time zone)\b/.test(q)) return h(Intl.DateTimeFormat().resolvedOptions().timeZone);
    if (Q === $11 && m.task?.paused)
      return h('Do you mean the CV or your paused brief?', {
        choices: [c($8, '@cv'), c('Resume brief', $5)],
      });
    const l = b.match(
      /^\s*(?:by |when I say )?([\w -]{2,40})\s+(?:I mean|means|refers to)\s+(.{2,120})[.!]?$/i,
    );
    if (l) {
      const n = F(l[1]).trim();
      if (!['__proto__', 'constructor', 'prototype'].includes(n) && Object.keys(m.aliases).length < 30)
        m.aliases[n] = l[2];
      return h('Understood — I’ll use “' + l[2] + '” when you refer to “' + l[1] + '” in this session.', {
        choices,
      });
    }
    const f = E(Q) || (al.includes(E(F(m.aliases[Q] || ''))) ? E(F(m.aliases[Q])) : '');
    const V = aN(Q, f);
    if (V) return V;
    if (f) {
      const r = act(f);
      if (r) return r;
    }
    const correction = Q.match(
      /^(?:no[, ]+|not (?:that|quite)[, ]+|actually[, ]+|i meant[, ]+|i mean[, ]+)(.+)$/,
    );
    if (correction && m.task && !m.replacement) {
      const x = correction[1],
        kind =
          O(x) ||
          (/\b(?:for|design|build|improve|help with)\b.*\b(?:website|site|shop|store|app|project)\b/.test(x)
            ? $2
            : '');
      if (kind && kind !== m.task.kind)
        return M(kind === 'hire' ? $0 : $1, [m.task.goal, b].filter(Boolean).join('\nCorrection: '));
      if (
        /^(?:no|not|actually|i meant|i mean)\b/.test(Q) &&
        !kind &&
        !/\b(?:budget|deadline|timeline|audience)\b/.test(x)
      )
        return h('Thanks for clarifying. What should I change?', { choices: [c($l, $v), c($3, $5)] });
    }
    if (
      !m.replacement &&
      m.last?.choices?.some((x) => x.token === '@goal') &&
      /^(?:yes|sure|okay|ok|yes please|please do|let.s do it|plan this project)$/.test(Q)
    )
      return L('@goal');
    const A = ar(q);
    if (
      G(q) &&
      A.keys.length &&
      aE(A.rest.replace(/\b(?:no|not|never|without|cannot|cant|don t|do not)\b/g, ''), !0)
    )
      return h('Understood. I’ll leave that resource aside.' + (m.task ? $c : ''), {
        choices: [c($a, $4), c($y, $e)],
      });
    if (!G(q) && A.keys.length > 1 && !O(q) && aE(A.rest, !0))
      return h('Here are the resources you mentioned.', { choices: K(q) });
    if (
      !G(q) &&
      A.keys.includes('cv') &&
      /\b(?:summari[sz]e|missing|content|contains?|written|review|analy[sz]e|compare)\b/.test(q) &&
      !/\b(?:build|design|create|make|write)\b/.test(q)
    ) {
      const r = ba(
        [{ ...R[0], score: 1, exact: 1 }],
        $k,
        'I can summarize the page’s professional profile, but I cannot read or assess the full CV PDF.',
      );
      r.choices.unshift(c($8, '@cv'));
      return r;
    }
    if (/^(?:what do you remember|what have we discussed)/.test(q))
      return h(m.history.slice(0, -1).slice(-8).join('\n') || 'We have just started.');
    if (
      /^(?:no thanks|not interested|(?:(?:i|we)(?: am| are)? )?(?:dont|don't|do not|not) (?:want|need|looking|planning|interested|hire|build|contact))\b/.test(
        Q,
      )
    )
      return h('Understood. You can explore the portfolio without starting an inquiry.', { choices });
    if (
      /\b(?:salary|compensation|hourly rate|day rate|pricing|price|cost|quote|how much|available|availability|phone number|telephone|email address|age|birthday|married)\b/.test(
        q,
      ) &&
      (/\?|^(?:what|how|and how|is|does|can|where)\b/.test(q) || (!m.task && z(q).length <= 2)) &&
      !/\b(?:cost per|price comparison|pricing page|availability of|conversion|ad spend|budget for|measure|reduce|calculator|build|design)\b/.test(
        q,
      )
    ) {
      const W = /\b(?:age|birthday|married)\b/.test(q);
      return h(
        W
          ? 'That personal information is not provided in the portfolio.'
          : 'The portfolio does not publish that detail. Haytham can confirm it directly for your role or project.',
        { choices: W ? choices : [c($f, $p), c($8, '@cv')] },
      );
    }
    if (
      /^(?:education|qualifications?|employment history|career history|spoken languages?|languages?|location|work history|years of experience)$/.test(
        Q,
      ) ||
      /\b(?:his (?:education|qualifications?|employment history|career history|work history|location)|how many years|where (?:is he|does he live|is haytham) based|what languages? (?:does he|can he) speak|where did he study)\b/.test(
        q,
      )
    )
      return h(
        'Haytham is based in Stockholm and works in Swedish, English and Arabic. He has 15+ years of experience and a degree in Management Information Systems. His CV has the full timeline.',
        { choices: [c($8, '@cv'), c($f, $p)] },
      );
    if (
      /\b(?:he|haytham)\b/.test(Q) &&
      /\b(?:help|assist|do|offer|provide|support)\b/.test(Q) &&
      !Q.replace(
        /\b(?:what|how|in|which|ways?|can|could|would|will|do|does|is|able|to|he|haytham|help|assist|offer|provide|support|me|us|for|even|please|exactly|actually|with|anything)\b|[\s?.,!]/g,
        '',
      )
    )
      return L($4);
    if (/^(?:what does he do|what is his (?:work experience|background|career|experience))$/.test(Q))
      return L('@profile');
    if (Array.isArray(m.lens)) {
      const bv = [...Y.project, ...Y.capability];
      const o = bv.find(([a]) => F(a).replace(/[.!?]+$/, '') === Q);
      if (o) {
        const r = S(m.lens, o[1]);
        if (r) return r;
      }
    }
    const op =
      /^(?:(?:i|we)(?:'ve|ve)? (?:(?:have(?: got)?|got|am considering|are considering|(?:am|are) thinking (?:of|about)|(?:want|hope|plan) to (?:start|launch)) )?|(?:thinking (?:of|about)|got) )(?:starting |launching )?(?:(?:an?|the|my|our|new|some) )*(?:business(?: plan| idea| proposition| opportunity)?|startup|venture|idea|vision|concept|something)(?: (?:in mind|for\b.*|to\b.*))?$/.test(
        Q,
      ) ||
      /^(?:(?:i|we) (?:am |are )?)?(?:not sure|don.t know) where to start$|^(?:my|our) (?:company|business) needs? help$/.test(
        Q,
      );
    const j =
      O(q) ||
      (!G(q) &&
      /^\s*(?:(?:how )?(?:can|could|would) (?:you|sync) )?(?:help|assist) (?:me|us) (?:with |to )?/.test(q)
        ? O(
            q
              .replace(/^.*?\b(?:help|assist) (?:me|us) (?:with |to )?/, 'i need ')
              .replace(/^i need (?:my|our) /, 'i need ')
              .replace(/^i need (hiring|recruiting)\b/, 'i am $1'),
          )
        : '') ||
      (/^(?:i|we)(?:'ve|ve)? (?:have |got )?(?:a |an )?(?:hiring|recruitment) plan$/.test(Q) ? 'hire' : '');
    if (!A.keys.length && !m.replacement) {
      const active = m.discovery && m.last?.choices?.some((x) => x.token === '@goal'),
        advance =
          active &&
          (!m.task || m.task.kind === 'hire') &&
          j !== 'hire' &&
          !G(q) &&
          ((j === $2 && !op) ||
            /^(?:to |(?:build|launch|create|sell|develop|start|grow)\b|an? (?:app|website|site|shop|store|platform|product) (?:for|to|that)\b)/.test(
              q,
            ) ||
            (op &&
              z(q).some(
                (w) =>
                  !z(m.offer).includes(w) &&
                  !/^(?:idea|concept|vision|someth|something|new|have|got|want|hope|plan|think|start|launch|consider)$/.test(
                    w,
                  ),
              )));
      if (advance) {
        const seed = m.offer;
        m.offer = '';
        m.discovery = !1;
        return m.task ? M($1, seed + '\n' + b) : ag($2, seed + '\n' + b);
      }
      if (
        op &&
        (!j || !/[;\n]|\b(?:budget|deadline|timeline|audience|constraints?)\s*:/i.test(b)) &&
        (!m.task || m.task.kind === 'hire' || m.task.paused)
      ) {
        if (active) return m.last;
        m.offer = b;
        m.discovery = !0;
        return h(
          'Tell me a little about your idea. What would you like to achieve? We can explore how Haytham could help.' +
            (m.task ? ' Your existing brief is unchanged.' : ''),
          {
            choices: [c($n, '@goal'), c($a, $4), ...(m.task ? aD() : [])],
            trace: { operation: 'opportunity' },
          },
        );
      }
    }
    if (!j && !A.keys.length && !m.replacement) {
      const r = goal(q, b);
      if (r) return r;
    }
    if (j) {
      if (!m.task) return ag(j, b);
      if (m.task.kind !== j) return M(j === 'hire' ? $0 : $1, b);
    }
    let H = b;
    for (const [v, ct] of Object.entries(m.aliases)) {
      if (
        (' ' + F(H).replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ').includes(
          ' ' + v.replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ',
        )
      )
        H += ' ' + ct;
    }
    const T = R.filter((d) => d.source === $6 && !d.part).filter((d) => {
      const a = F(d.title.split('—')[0]).trim();
      return (' ' + F(H).replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ').includes(
        ' ' + a.replace(/[^\p{L}\p{N}]+/gu, ' ') + ' ',
      );
    });
    if (
      T.length === 1 &&
      !j &&
      !G(q) &&
      (!m.task ||
        m.task.paused ||
        aE(F(H).replace(F(T[0].title.split('—')[0]).trim(), '')) ||
        /^(?:what|how|where|why|show|tell|explain)\b/.test(q))
    ) {
      const cD = /\b(?:outcome|results?|impact|metrics?)\b/.test(q)
        ? $t
        : /\b(?:built|build|made|stack|technology|tools|software)\b/.test(q)
          ? 'build'
          : /\b(?:insight|stand out|why)\b/.test(q)
            ? $h
            : $7;
      const r = S([T[0].id], cD);
      if (r) return r;
    }
    if (m.task && !m.task.paused) {
      const aO =
        /\b(?:budget|cost limit|deadline|timeline|constraints?|by next|within \d+|\d[\d ,.]*\s*(?:sek|eur|usd|kr|weeks?|months?))\b/i.test(
          b,
        );
      const bw =
        /^(?:in |based in |for (?:our|my|a|the) |our audience|target audience|audience|customers|it is for|it's for)/i.test(
          b,
        );
      const bk =
        /[?]$/.test(b) ||
        (/\b(?:summari[sz]e|analy[sz]e|compare|what|why|how|where|when|who|missing)\b/.test(q) &&
          K(q).length > 0) ||
        /^(?:show|tell me|find|view|open|download|where|explain|examples|more about|what about|how about|and what|and how)\b/i.test(
          q,
        ) ||
        /^(?:experience|education|skills|portfolio|cv|resume|background|languages|projects|capabilities|examples)$/i.test(
          Q,
        ) ||
        /^(?:contact|hire|book|reach) (?:him|haytham|you)$|^(?:get in touch|contact form|send (?:a |an )?message)$/i.test(
          b,
        ) ||
        /^(?:what|who|where|when|why|how|can|could|does|do|is|are|has|have)\b/i.test(q);
      if (!bk) {
        if (['goal', $d, $j].includes(m.pending) && /^(?:yes|no|ok|okay|sure|yep|nope)$/i.test(Q))
          return C('Could you give me a little more detail?');
        const k = aO ? $j : bw ? $d : j ? 'goal' : m.pending;
        if (['goal', $d, $j].includes(k)) {
          if (/^(?:skip|not sure|not decided|unknown)$/i.test(b)) {
            m.task[k] = $o;
            return y();
          }
          if (
            m.history.slice(0, -1).some((x) => F(x) === q) &&
            Object.values(m.task).some((x) => typeof x === 'string' && F(x) === q)
          )
            return C('That detail is already in your brief.');
          if (
            k === 'goal' &&
            z(b).length < 2 &&
            !/\b(?:website|shop|branding|design|marketing|app|ecommerce|developer|designer)\b/i.test(b)
          ) {
            if (!m.task.subject) {
              m.task.subject = b;
              return C('I’ve noted “' + b + '” as the topic.');
            }
            if (F(m.task.subject) === q)
              return C(
                'I’ve already noted that topic. Tell me the intended outcome, even in a few words, or skip this detail.',
              );
          }
          const ca =
            k === 'goal' && m.task.subject ? 'Topic: ' + m.task.subject + '\nGoal detail: ' + b : b;
          m.task[k] = [m.task[k], ca]
            .filter((x) => x && x !== $o)
            .join('\n')
            .slice(-4000);
          return y();
        }
      }
    }
    if (/^(?:yes|sure|okay|ok|yes please|please do)$/.test(Q) && m.pending === 'offer') return L('@lead');
    if (
      /^(?:(?:i|we) (?:want|need|would like) to )?(?:contact|book|reach) (?:him|haytham|you)$/.test(Q) ||
      /\b(?:get in touch|contact form|send (?:a |an )?message)\b/.test(q)
    )
      return L($p);
    if (/^(?:tell me more|more|continue|anything else|what else|elaborate)$/.test(Q) && m.topic) {
      const X = aM(m.topic).filter((d) => !m.seen.includes(d.body));
      return X.length
        ? ba(X, m.topic)
        : h(
            'Those are the closest documented matches. You can explore the full sources or ask about a specific detail.',
            { choices },
          );
    }
    const B =
      /^(?:and\b|what about\b|how about\b|how did\b|what were\b|why\b|how was\b|what was\b|examples?\b|more\b)/.test(
        q,
      ) || /\b(?:it|that project|this project|those|them|the same)\b/.test(q);
    const bb =
      /\b(?:outcome|result|impact|success|built|build|approach|method|risk|measure|stand out)\b/.test(q);
    if (B && m.topic) {
      const I = aM(H);
      const bx = z(H).filter(
        (w) =>
          ![
            'example',
            $2,
            'work',
            $t,
            'result',
            'impact',
            'built',
            'build',
            'approach',
            $i,
            'risk',
            $u,
            'succes',
            'stand',
            'out',
            'about',
            'more',
            'else',
            'same',
            'that',
          ].includes(w),
      );
      if (!bx.length || (!I.some((d) => d.exact) && /\b(?:it|that|this|those|them)\b/.test(q)))
        H += ' ' + (m.lens ? m.topic : m.focus[0]?.title || m.topic).slice(0, 160);
    }
    const at = F(bQ).match(/[\p{L}\p{N}]+/gu) || [];
    const J = Q.replace(/\bwho(?:['’]?s)\b/g, 'who is')
      .replace(/^(?:who is|tell me about|about|tell me more about)\s+/, '')
      .trim();
    const aw = (F(b).match(/[\p{L}\p{N}]+/gu) || []).some((w) => at.includes(w));
    if (J === F(bQ) || at.includes(J) || Q === 'who is he' || (aw && !z(J).length)) {
      const bz = R[0];
      m.topic = 'professional profile background experience';
      m.seen = [];
      m.lens = null;
      return ba([{ ...bz, score: 1, exact: 1 }], m.topic);
    }
    if (!B) {
      m.seen = [];
      m.lens = null;
    }
    m.interest = [...new Set([...m.interest, ...z(b)])].slice(-40);
    const bl =
      Array.isArray(m.lens) && /\b(?:it|this|that|they|these|those|here)\b/.test(q)
        ? aM(
            H,
            aj.filter((d) => m.lens.includes(d.id)),
          )
        : [];
    const U = /\b(?:examples?|case studies|work samples|similar projects)\b/.test(q);
    if (U) {
      H = b.replace(/\b(?:examples?|case studies|work samples|similar projects|of)\b/gi, '').trim();
      if (!z(H).length) H = m.topic || '';
      H = H.replace(/\b(?:build|make|create|develop|help)\b/gi, '').trim();
      if (!z(H).length) return L($e);
    }
    const p = U
      ? aM(
          H,
          R.filter((d) => d.source === $6 && (!d.part || d.part === $7)),
        ).filter((d) => d.exact)
      : bl.length
        ? bl
        : aM(H);
    m.topic = H.slice(0, 500);
    if (bb && B && (m.lens || m.focus[0]?.id)) {
      const N = m.lens || m.focus[0].id.split(',');
      const cE = /outcome|result|impact/.test(q)
        ? $t
        : /built|build/.test(q)
          ? 'build'
          : /risk/.test(q)
            ? 'scope'
            : /measure|success/.test(q)
              ? $u
              : /stand out/.test(q)
                ? $h
                : $i;
      const bm = S(N, cE);
      if (bm) return bm;
    }
    let P = '';
    if (
      p.length &&
      !(
        !m.task &&
        !B &&
        !A.keys.length &&
        !U &&
        p[0].exact === 1 &&
        z(H).filter(
          (t) => t.length >= 4 && !D.has(t) && !lex.some((g) => g.includes(t)) && !ax.get(t)?.length,
        ).length &&
        !z(H).some((t) => lex.some((g) => g.includes(t)))
      )
    ) {
      if (
        !P &&
        z(H).some(
          (t) => t.length >= 4 && !D.has(t) && !lex.some((g) => g.includes(t)) && !ax.get(t)?.length,
        )
      )
        P = 'This is related portfolio information; not every detail of your question is documented.';
      const r = ba(p, H, P);
      if (
        A.keys.includes('cv') &&
        !G(q) &&
        !r.choices.some((c) => c.token === '@cv') &&
        !/\b(?:build|design|create|make|write)\b/.test(q)
      )
        r.choices.unshift(c($8, '@cv'));
      if (U)
        r.actions.push({
          type: 'rank',
          ids: [...new Set(p.filter((d) => d.score >= p[0].score * 0.6).map((d) => d.id))].slice(0, 5),
          label: 'Relevant projects',
        });
      return r;
    }
    if (m.replacement && !A.keys.length) return Z();
    const aX = K(q);
    if (aX.length)
      return h(
        'I recognize the resource, but the page may not contain the specific detail you asked for. You can explore it below.' +
          (m.task ? $c : ''),
        { choices: aX, trace: { operation: 'resource-recovery', query: H } },
      );
    if (m.task && !m.task.paused)
      return C('I couldn’t find a reliable answer to that. Your brief is still saved.');
    return h(
      'I’m not sure I have the right match. Try a skill, project name, or tell me what you want to achieve.',
      { choices: [...choices, c($b, '@lead')], trace: { operation: 'no-match', query: H } },
    );
  }
  function L(t) {
    if (t === '@goal') {
      const a = m.offer,
        e = m.discovery;
      m.offer = '';
      m.discovery = !1;
      if (!a || !m.last?.choices?.some((x) => x.token === '@goal'))
        return h('Tell me what you would like to achieve.', { choices });
      if (m.task?.kind === $2)
        return h('Your project brief is saved. Add this goal in the editor.', {
          choices: [c($l, $v), c($3, $5)],
        });
      m.lens = null;
      if (e && !m.task) {
        M($1);
        m.task.subject = a;
        return y();
      }
      return m.task ? M($1, a) : ag($2, a);
    }
    if (t.startsWith('@new:')) {
      const a = t.slice(5);
      if (m.replacement?.target !== a) return h('That decision is no longer active.', { choices });
      const b = m.replacement?.target === a ? m.replacement.seed : '';
      m.replacement = null;
      m.task = null;
      m.pending = '';
      return b ? ag(a === $0 ? 'hire' : $2, b) : M(a);
    }
    if (t.startsWith($x)) return S([t.slice(9)]) || h('Explore the selected work.', { choices });
    if (t.startsWith('@detail:') && Array.isArray(m.lens)) {
      const a = m.last?.choices.find((x) => x.token === '@goal'),
        r = S(m.lens, t.slice(8));
      if (a && r)
        r.choices = [...r.choices.map((x) => (x.token === '@lead' ? a : x)), ...(m.task ? aD() : [])];
      return r || h('Ask about another detail.');
    }
    switch (t) {
      case '@profile': {
        const r = ba(
          [{ ...R[0], score: 1, exact: 1 }],
          $k,
          'For detailed employment history, open the original CV.',
        );
        r.choices.unshift(c($8, '@cv'));
        return r;
      }
      case '@linkedin':
        return h('View Haytham’s LinkedIn profile.\n[LinkedIn]', {
          references: [
            { label: 'LinkedIn', target: document.querySelector('a[href*=linkedin]').href, external: !0 },
          ],
        });
      case '@cv':
      case '@resume':
        return h('Open the original CV for the complete details.', { openCV: !0, choices: [c($8, '@cv')] });
      case $e:
      case '@portfolio':
        return h(
          R.filter((d) => d.source === $6 && !d.part)
            .map((d) => d.title)
            .join('\n'),
          { actions: [{ type: $q, value: 'projects' }] },
        );
      case $4:
        return h(
          R.filter((d) => d.source === $9 && !d.part)
            .map((d) => d.title + ' — ' + d.body)
            .join('\n\n'),
          { actions: [{ type: $q, value: 'work' }] },
        );
      case $p:
        return h(
          'You can contact Haytham using the form. Nothing is sent until you review and submit it.',
          { actions: [{ type: $q, value: 'contact' }] },
        );
      case '@game':
        return h('Open Star Sync and tap when the stars line up.', {
          actions: [{ type: $q, value: 'star-sync' }],
        });
      case '@lead':
        return M(m.task?.target || (m.mode === 'hire' ? $0 : $1));
      case $5:
        m.replacement = null;
        if (!m.task) return L('@lead');
        m.task.paused = !1;
        return y();
      case '@skip':
        if (m.replacement) return Z();
        if (m.task && ['goal', $d, $j].includes(m.pending))
          m.task[m.pending] =
            m.pending === 'goal' && m.task.subject
              ? 'Topic: ' + m.task.subject + ' (goal not decided)'
              : $o;
        return m.task ? y() : L('@lead');
      case '@pause':
        return aY('pause');
      case $v:
        return m.replacement
          ? Z()
          : m.task
            ? h('Edit and save your brief.', { actions: [{ type: 'edit' }] })
            : L('@lead');
      case $s:
        return aY('review');
      default:
        return bY(t);
    }
  }
  function aY(k, v) {
    switch (k) {
      case 'capabilities':
        return h(
          R.filter((d) => d.source === $9 && !d.part)
            .map((d) => d.title + ' — ' + d.body)
            .join('\n\n'),
        );
      case 'editBrief':
        m.replacement = null;
        m.task = { ...m.task, ...v };
        return y();
      case 'pause':
      case $11:
        if (k === $11) m.replacement = null;
        if (m.task) m.task.paused = k === 'pause';
        return k === $11 && m.task
          ? y()
          : h('Brief paused. You can explore without changing it.', { choices: [c($3, $5)] });
      case 'review':
        if (!m.task) return L('@lead');
        return h('Review your message before sending.', { actions: [{ type: 'draft' }] });
      default:
        return h('Ask about the portfolio or a project.', { choices });
    }
  }
  async function ask(a) {
    return bY(a);
  }
  const P = document.querySelector('#contact form'),
    B = new Map();
  P.addEventListener('input', (e) => {
    if (B.has(e.target.name)) B.delete(e.target.name);
  });
  function ah() {
    let b = !1;
    for (const [a, d] of B) {
      const c = P.elements[a];
      if (c.value === d) {
        c.value = '';
        b = !0;
      }
    }
    B.clear();
    if (b) P.elements.consent.checked = !1;
  }
  function ai() {
    if (!m.task) return !1;
    const e = {
      subject: m.task.target || $1,
      message: [
        m.task.goal,
        m.task.context && 'Context: ' + m.task.context,
        m.task.limits && 'Constraints: ' + m.task.limits,
      ]
        .filter(Boolean)
        .join('\n'),
    };
    let c = !1;
    for (const [a, d] of Object.entries(e)) {
      const b = P.elements[a];
      if (b.value && b.value !== B.get(a)) {
        c = !0;
        continue;
      }
      b.value = d;
      B.set(a, d);
    }
    return c;
  }
  window.__bot = {
    command: (s) => E(F(s)),
    state: () => m,
    reset: () => {
      m = be();
      ah();
    },
    decorate: (r) => r,
    ask,
    dispatch: aY,
    choose: L,
    hasParkedMode: () => !1,
    switchExperience: (b, a) => {
      m.mode = a;
      if (a === $2 || a === 'hire') return M(a === 'hire' ? $0 : $1);
      if (m.task) m.task.paused = !0;
      if (a === 'surprise')
        return h('Explore the interactive Star Sync game.', { choices: [c($w, '@game')] });
      return h('Explore Haytham’s work or ask a question.', { choices });
    },
    openProject: (b) => {
      const a = S([b]);
      return a ? { busy: !1, response: a } : null;
    },
    openCapability: (a) => {
      const b = S(a);
      return b ? { busy: !1, response: b } : null;
    },
    closeProject: () => {
      m.lens = null;
    },
    applyDraft: ai,
    diagnostics: () => ({ pageRecords: R.length }),
  };
  addEventListener('sync:sent', () => {
    m = be();
    B.clear();
  });
})();
