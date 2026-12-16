// Presentation layer for the portfolio's on-device SYNC search and brief assistant.
(() => {
  const $ = (id) => document.getElementById(id);
  const api = window.__bot,
    site = window.portfolio,
    guide = $('guide');
  const log = $('thread'),
    options = $('suggestions'),
    editor = $('edit');
  const input = $('query'),
    scroll = guide.querySelector('.scroll');
  const form = document.querySelector('.inquiry');
  const cards = [...document.querySelectorAll('.pj')];
  const quick = (text, handler, primary = false) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.onclick = handler;
    if (primary) b.className = 'go';
    options.append(b);
    return b;
  };
  function external(label, href) {
    const a = document.createElement('a');
    a.textContent = label;
    a.href = href;
    a.rel = 'noopener';
    a.target = '_blank';
    a.className = 'go';
    options.append(a);
  }
  function line(text, mine = false) {
    const box = document.createElement('div');
    if (mine) box.className = 'mine';
    box.textContent = String(text).trim();
    log.append(box);
    while (log.children.length > 24) log.firstElementChild.remove();
    return box;
  }
  function show() {
    if (!log.children.length) reset();
    if (!guide.open) guide.showModal();
    if (matchMedia('(pointer:fine)').matches) input.focus({ preventScroll: true });
  }
  function navigate(section) {
    guide.close();
    if (section === 'star-sync') {
      site.openGame();
      return;
    }
    const target = $(section);
    if (!target) return;
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    target.scrollIntoView();
  }
  const jump = {
    projects: 'View all projects',
    work: 'See capabilities',
    contact: 'Open contact form',
    'star-sync': 'Play Star Sync',
  };
  function navButton(section) {
    if (jump[section])
      quick(
        jump[section],
        () => {
          if (section === 'projects') site.rank(null);
          navigate(section);
        },
        true,
      );
  }
  function choose(action, label) {
    if (action === '@cv' || action === '@resume') {
      window.open('ASAYA.pdf', '_blank', 'noopener');
      return;
    }
    if (action === '@linkedin') {
      window.open(document.querySelector('a[href*=linkedin]').href, '_blank', 'noopener');
      return;
    }
    if (label) line(label, true);
    const reply = api.choose(action);
    display(reply);
  }
  function briefEditor() {
    const task = api.state().task;
    if (!task) return;
    for (const field of editor.elements) if (field.name) field.value = task[field.name] || '';
    options.replaceChildren();
    editor.hidden = false;
    editor.elements.target.focus();
    editor.scrollIntoView({ block: 'nearest' });
  }
  function briefDraft() {
    const conflict = api.applyDraft();
    form.elements.consent.checked = false;
    for (const name of ['name', 'message']) form.elements[name].setCustomValidity('');
    $('draft').hidden = false;
    $('draft').querySelector('span').textContent = conflict
      ? 'Your existing text was kept. Review it before sending.'
      : 'Review your draft before sending.';
    $('outcome').hidden = true;
    navigate('contact');
  }
  function display(reply) {
    if (!reply) return;
    editor.hidden = true;
    options.replaceChildren();
    if (reply.actions?.some((a) => a.type === 'reset')) {
      reset();
      return;
    }
    const text = reply.text.replace(/\s*\[(?:Projects|Capabilities|Portfolio|LinkedIn|CV)\]/g, '').trim();
    const response = line(text);
    const added = new Set();
    function seeProject(id) {
      const match = cards.find((a) => a.dataset.project === id);
      if (!match || added.has(id)) return;
      added.add(id);
      quick(
        'View ' + match.querySelector('h3').textContent,
        () => {
          guide.close();
          site.openCase(id);
        },
        true,
      );
    }
    const state = api.state();
    if (state.lens && !reply.actions?.some((a) => a.type === 'rank'))
      for (const id of state.lens) seeProject(id);
    for (const action of reply.actions || []) {
      if (action.type === 'navigate') navButton(action.value);
      if (action.type === 'map') navButton('projects');
      if (action.type === 'rank' && action.ids?.length)
        quick(
          'Show matching projects',
          () => {
            guide.close();
            site.rank(action.ids);
          },
          true,
        );
      if (action.type === 'theme') site.setTheme(action.value);
      if (action.type === 'edit') {
        briefEditor();
        return;
      }
      if (action.type === 'draft') {
        briefDraft();
        quick('Edit brief', briefEditor);
        return;
      }
    }
    if (reply.openCV) external('Open CV (SV / EN)', 'ASAYA.pdf');
    for (const ref of reply.references || []) {
      if (ref.external && ref.label === 'LinkedIn')
        external('View LinkedIn', document.querySelector('a[href*=linkedin]').href);
      else if ($(ref.target)?.dataset.project) seeProject($(ref.target).dataset.project);
    }
    for (const { label, token } of reply.choices || []) {
      if (token === '@cv' && reply.openCV) continue;
      if (token === '@cv') {
        external('Open CV (SV / EN)', 'ASAYA.pdf');
        continue;
      }
      if (token === '@game') {
        navButton('star-sync');
        continue;
      }
      if (token === '@projects') {
        navButton('projects');
        continue;
      }
      if (token === '@contact') {
        navButton('contact');
        continue;
      }
      if (token === '@capabilities') {
        navButton('work');
        continue;
      }
      if (token.startsWith('@project:')) {
        seeProject(token.slice(9));
        continue;
      }
      quick(label, () => choose(token, label));
    }
    if (state.task && !state.replacement) {
      const tokens = (reply.choices || []).map((c) => c.token);
      if (!tokens.includes('@refine')) quick('Edit brief', briefEditor);
      if (!tokens.includes('@review')) quick('Review message', briefDraft);
    }
    if (!options.children.length) home();
    scroll.scrollTop += response.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 18;
  }
  function mode(name, label) {
    line(label, true);
    const reply = api.switchExperience(api.state().mode, name);
    display(reply);
  }
  const groups = [
    ['Product design', ['p_match', 'p_res', 'p_egg']],
    ['Web development', ['p_purr', 'p_match', 'p_egg']],
    ['Branding', ['p_res', 'p_rise', 'p_bis', 'p_covid']],
    ['Motion', ['p_sgh', 'p_egg', 'p_pop', 'p_covid']],
    ['Conversational UX', ['p_mars']],
    ['Print', ['p_mag', 'p_rise', 'p_bis', 'p_covid']],
  ];
  function bySkill(label, ids) {
    api.closeProject();
    const matches = cards.filter((c) => ids.includes(c.dataset.project));
    const text =
      label +
      ' projects\n\n' +
      matches
        .map(
          (c) =>
            c.querySelector('h3').textContent + ' — ' + c.querySelector('.pj-info div>span').textContent,
        )
        .join('\n');
    display({
      text,
      actions: [{ type: 'rank', ids }],
      choices: matches.map((c) => ({ token: '@project:' + c.dataset.project })),
    });
    quick('Other skills', directory);
  }
  function directory() {
    line('Choose a skill to see related work.');
    options.replaceChildren();
    for (const [label, ids] of groups) quick(label, () => bySkill(label, ids));
    scroll.scrollTop = scroll.scrollHeight;
  }
  function home() {
    quick('I’m hiring', () => mode('hire', 'I’m hiring'));
    quick('Plan a project', () => mode('project', 'Plan a project'));
    quick('Find work by skill', directory);
    quick('What’s your experience?', () => question('What’s your experience?'));
    quick('Play Star Sync', () => {
      guide.close();
      site.openGame();
    });
  }
  function reset() {
    api.reset();
    input.value = '';
    $('draft').hidden = true;
    log.replaceChildren();
    options.replaceChildren();
    editor.hidden = true;
    line('I’m SYNC, Haytham’s portfolio guide. Ask about his work, find a project or draft a brief.');
    home();
  }
  async function question(q) {
    const text = q.trim();
    if (!text) return;
    line(text, true);
    input.value = '';
    editor.hidden = true;
    const state = api.state();
    if (!state.task || state.task.paused || text.endsWith('?')) {
      if (/^(?:who are you|what is sync|how does sync work)\??$/i.test(text)) {
        display({
          text: 'I’m SYNC, a local guide to Haytham’s portfolio. I search project notes, answer questions about his background and help you write a message. You can review it before sending.',
        });
        return;
      }
      if (
        /\b(?:tech stack|technolog(?:y|ies)|programming languages?|software|(?:design |developer )?tools|frameworks?|skills)\b/i.test(
          text,
        ) &&
        !cards.some((c) => text.toLowerCase().includes(c.querySelector('h3').textContent.toLowerCase()))
      ) {
        display({
          text: 'Haytham builds sites with HTML, CSS, JavaScript and PHP, and works with WordPress and Shopify. For design he uses Figma and Adobe tools. For analytics and testing he uses GA4, Microsoft Clarity and A/B testing.',
          choices: [{ token: '@capabilities' }, { token: '@cv' }],
        });
        quick('Find work by skill', directory);
        return;
      }
      const group = groups.find(([name]) => text.toLowerCase().includes(name.toLowerCase()));
      if (
        group &&
        /\b(?:projects?|work|show|examples?|find|portfolio)\b/i.test(text) &&
        !cards.some((c) => text.toLowerCase().includes(c.querySelector('h3').textContent.toLowerCase()))
      ) {
        bySkill(...group);
        return;
      }
      const answers = [
        [/\b(languages?|speak|fluent)\b/i, 'Haytham works in Swedish, English and Arabic.'],
        [/\b(located|based|location|live|stockholm)\b/i, 'Haytham is based in Nacka, Stockholm, Sweden.'],
        [
          /\b(degree|education|college|university|study|studied|qualifications)\b/i,
          'Haytham has a bachelor’s degree in Management Information Systems from Prince Sultan College in Jeddah. His CV also lists Google Analytics and Agile Project Management certifications.',
        ],
        [
          /\b(email|e-mail)\b/i,
          'Email Haytham at ' +
            document.querySelector('.email-row a').textContent +
            ' or use the contact form below.',
        ],
        [
          /\b(experience|career|background|current job|years|about haytham|who is haytham|who are you|who is he)\b/i,
          'Haytham is a Stockholm-based design engineer with 15+ years across web development, e-commerce, analytics and digital growth. He leads web and digital marketing at Sweden Green House and previously worked as an assistant art director at Bisnode.',
        ],
      ];
      for (const [pattern, answer] of answers)
        if (
          pattern.test(text) &&
          !/(user experience|years? old|project|game|how (?:would|do|can)|code|programming)/i.test(text)
        ) {
          display({
            text: answer,
            choices: [
              { label: 'CV', token: '@cv' },
              { label: 'Projects', token: '@projects' },
              { label: 'Contact', token: '@contact' },
            ],
          });
          return;
        }
      const match = cards.find((card) =>
        text.toLowerCase().includes(card.querySelector('h3').textContent.toLowerCase()),
      );
      if (match) {
        let response = api.openProject(match.dataset.project).response;
        if (/build|built|tools|technolog/i.test(text)) response = api.choose('@detail:build');
        if (/impact|results?|metrics?|outcome/i.test(text)) response = api.choose('@detail:outcome');
        display(response);
        return;
      }
    }
    try {
      display(await api.ask(text));
    } catch {
      display({ text: 'Try a project name, a skill or a question about Haytham’s experience.' });
    }
  }
  window.askGuide = ({ project, capability, experience } = {}) => {
    show();
    if (project) display(api.openProject(project)?.response);
    else if (capability) display(api.openCapability(capability.split(','))?.response);
    else if (experience) mode(experience, 'Plan a project');
    else if (!log.children.length) reset();
  };
  $('clear').onclick = reset;
  $('ask-form').onsubmit = (e) => {
    e.preventDefault();
    question(input.value);
  };
  editor.onsubmit = (e) => {
    e.preventDefault();
    display(api.dispatch('editBrief', Object.fromEntries(new FormData(editor))));
  };
  $('cancel-edit').onclick = () => {
    editor.hidden = true;
    display({
      text: 'Your brief is unchanged.',
      choices: [{ token: '@continue', label: 'Continue brief' }],
    });
  };
  document.querySelectorAll('[data-ask],[data-mode],[data-cap-ids]').forEach((button) => {
    button.onclick = () =>
      window.askGuide({ capability: button.dataset.capIds, experience: button.dataset.mode });
  });
  addEventListener('sync:sent', reset);
})();
