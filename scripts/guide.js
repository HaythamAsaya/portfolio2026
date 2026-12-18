(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const site = window.portfolio,
    guide = $('guide'),
    log = $('thread'),
    options = $('suggestions'),
    editor = $('edit'),
    scroll = guide.querySelector('.scroll'),
    form = document.querySelector('.inquiry');
  $('ask-form').remove();
  const text = (el) => el?.textContent.trim() || '';
  const projects = {};
  for (const link of document.querySelectorAll('.pj[data-project]')) {
    const notes = link.closest('article').querySelector('.case-notes');
    const paragraphs = [...notes.querySelectorAll('p')].map(text);
    projects[link.dataset.project] = {
      title: text(link.querySelector('h3')),
      brief: paragraphs[0],
      build: paragraphs.slice(1, 3).join('\n\n'),
      result: paragraphs.slice(3).join('\n\n'),
    };
  }
  const caps = [...document.querySelectorAll('.cap-card')].map((el) => ({
    id: el.querySelector('[data-cap-ids]').dataset.capIds,
    title: text(el.querySelector('h3')),
    body: text(el.querySelector('p')),
    tools: text(el.querySelector('.cap-tools')),
  }));
  const bot = window.__bot.create(projects, caps);
  const generated = new Map();
  let unsaved = new WeakMap();
  // Pair each engine snapshot with the visible turn it opened.
  const turns = [];
  const note = guide.querySelector('.local-note');
  note.textContent = 'Choices stay in this browser. Reset clears them. Typed edits stay in this tab.';
  $('clear').title = 'Clear SYNC history and saved choices';
  function messageFor({ goal, context, limits }) {
    return [goal, context && 'Context: ' + context, limits].filter(Boolean).join('\n');
  }
  function line(content, mine = false) {
    const el = document.createElement('div');
    if (mine) el.className = 'mine';
    el.textContent = content;
    log.append(el);
    return el;
  }
  function render(restore = false) {
    editor.hidden = true;
    options.replaceChildren();
    const { text, choices, preview } = bot.view();
    let answer = log.lastElementChild;
    if (!restore || !answer) {
      answer = line(text);
      if (preview) {
        const card = document.createElement('div');
        card.style.cssText = 'margin-top:1rem;padding:1rem;border-radius:1rem;background:var(--c)';
        card.textContent = preview.target + '\n\n' + messageFor(preview);
        answer.append(card);
      }
    }
    for (const [label, action, arg] of choices) {
      const href =
        action === 'cv'
          ? 'ASAYA.pdf'
          : action === 'linkedin'
            ? document.querySelector('a[href*=linkedin]').href
            : null;
      const b = document.createElement(href ? 'a' : 'button');
      b.textContent = label;
      if (href) {
        b.href = href;
        b.target = '_blank';
        b.rel = 'noopener';
      } else {
        b.type = 'button';
        b.onclick = () => select(label, action, arg);
      }
      if (['draft', 'open', 'contact'].includes(action)) b.className = 'go';
      options.append(b);
    }
    if (unsaved.has(bot.fields())) return select('', 'edit');
    if (guide.open) {
      options.firstElementChild.focus({ preventScroll: true });
      scroll.scrollTop += answer.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 18;
    }
  }
  function contact() {
    guide.close();
    const target = $('contact');
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView();
  }
  function draft() {
    const { target, goal, context, limits } = bot.fields();
    const message = messageFor({ goal, context, limits });
    let conflict = false;
    for (const [key, value] of Object.entries({ subject: target, message })) {
      const field = form.elements[key];
      if (field.value && field.value !== generated.get(field)) {
        conflict = true;
        continue;
      }
      field.value = value;
      generated.set(field, field.value);
    }
    form.elements.consent.checked = false;
    for (const key of ['name', 'message']) form.elements[key].setCustomValidity('');
    const outcome = $('outcome');
    outcome.hidden = !conflict;
    if (conflict) outcome.textContent = 'Your existing text was kept.';
    contact();
  }
  function select(label, action, arg) {
    switch (action) {
      case 'edit':
        for (const [key, value] of Object.entries(unsaved.get(bot.fields()) || bot.fields())) editor.elements[key].value = value;
        options.replaceChildren();
        editor.hidden = false;
        editor.elements.target.focus();
        editor.scrollIntoView({ block: 'nearest' });
        return;
      case 'draft':
        return draft();
      case 'contact':
        return contact();
      case 'gallery':
        guide.close();
        return site.rank(null);
      case 'game':
        guide.close();
        return site.openGame();
      case 'open':
        guide.close();
        return site.openCase(arg);
    }
    if (action === 'home') {
      turns.length = 0;
      log.replaceChildren();
      bot.choose('home');
      render();
      return;
    }
    if (action === 'back') {
      const previous = turns.pop();
      bot.choose('back');
      if (!previous || !log.contains(previous)) {
        log.replaceChildren();
        render();
        return;
      }
      while (log.lastElementChild !== previous) log.lastElementChild.remove();
      render(true);
      return;
    }
    if (action === 'save' && bot.view().preview) {
      log.lastElementChild.remove();
      bot.choose(action, arg);
      render();
      return;
    }
    // Trim whole turns to match the engine's 24 Back steps.
    if (turns.length === 24) {
      turns.shift();
      while (log.firstElementChild !== turns[0]) log.firstElementChild.remove();
    }
    turns.push(log.lastElementChild);
    const sentence = bot.voice(label, action, arg);
    if (sentence) line(sentence, true);
    bot.choose(action, arg);
    render();
  }
  editor.onsubmit = (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(editor));
    if (!fields.goal.trim() && !fields.context.trim() && !fields.limits.trim()) {
      editor.elements.goal.setCustomValidity('Add a short goal for this inquiry.');
      editor.elements.goal.reportValidity();
      editor.elements.goal.setCustomValidity('');
      return;
    }
    fields.target = fields.target.trim() || bot.fields().target;
    unsaved.delete(bot.fields());
    select('Save changes', 'save', fields);
  };
  $('cancel-edit').onclick = () => {
    unsaved.delete(bot.fields());
    render(true);
  };
  function reset(event) {
    turns.length = 0;
    for (const [field, value] of generated)
      if (field.value === value) {
        field.value = '';
        form.elements.consent.checked = false;
      }
    generated.clear();
    unsaved = new WeakMap();
    if ($('outcome').textContent === 'Your existing text was kept.') $('outcome').hidden = true;
    $('draft').hidden = true;
    log.replaceChildren();
    editor.reset();
    bot.choose(event?.type === 'sync:sent' ? 'sent' : 'reset');
    render();
  }
  $('clear').onclick = reset;
  window.askGuide = ({ project, capability, experience } = {}) => {
    if (!guide.open) guide.showModal();
    if (!log.children.length) render();
    const cap = caps.findIndex((c) => c.id === capability);
    let request;
    if (project && projects[project]) request = [projects[project].title, 'case', project];
    else if (cap >= 0) request = [caps[cap].title, 'cap', cap];
    else if (experience === 'project' || experience === 'hire')
      request = [experience === 'hire' ? 'I’m hiring' : 'Plan a project', experience];
    const action = request && bot.entry(request[1], request[2]);
    if (!action) {
      const focus = editor.hidden ? options.firstElementChild : editor.elements.target;
      focus?.focus({ preventScroll: true });
      return;
    }
    if (!editor.hidden) unsaved.set(bot.fields(), Object.fromEntries(new FormData(editor)));
    select(request[0], action, request[2]);
  };
  document.querySelectorAll('[data-ask],[data-mode],[data-cap-ids]').forEach((button) => {
    button.onclick = () =>
      window.askGuide({ capability: button.dataset.capIds, experience: button.dataset.mode });
  });
  addEventListener('sync:sent', reset);
})();
