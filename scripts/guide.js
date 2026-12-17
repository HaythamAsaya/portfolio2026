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
  function line(content, mine = false) {
    const el = document.createElement('div');
    if (mine) el.className = 'mine';
    el.textContent = content;
    log.append(el);
    while (log.children.length > 24) log.firstElementChild.remove();
    return el;
  }
  function render() {
    editor.hidden = true;
    options.replaceChildren();
    const { text, choices } = bot.view();
    const answer = line(text);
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
    const message = [goal, context && 'Context: ' + context, limits && 'Constraints: ' + limits]
      .filter(Boolean)
      .join('\n');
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
    $('outcome').hidden = true;
    $('draft').hidden = false;
    $('draft').querySelector('span').textContent = conflict
      ? 'Your existing text was kept. Review it before sending.'
      : 'Review your draft before sending.';
    contact();
  }
  function select(label, action, arg) {
    switch (action) {
      case 'edit':
        for (const [key, value] of Object.entries(bot.fields())) editor.elements[key].value = value;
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
    line(label, true);
    bot.choose(action, arg);
    render();
  }
  editor.onsubmit = (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(editor));
    fields.target = fields.target.trim() || bot.fields().target;
    select('Save changes', 'save', fields);
  };
  $('cancel-edit').onclick = () => {
    line('Cancel', true);
    render();
  };
  function reset() {
    for (const [field, value] of generated)
      if (field.value === value) {
        field.value = '';
        form.elements.consent.checked = false;
      }
    generated.clear();
    $('draft').hidden = true;
    log.replaceChildren();
    editor.reset();
    bot.choose('reset');
    render();
  }
  $('clear').onclick = reset;
  window.askGuide = ({ project, capability, experience } = {}) => {
    if (!guide.open) guide.showModal();
    if (!log.children.length) reset();
    const cap = caps.findIndex((c) => c.id === capability);
    if (project && projects[project]) select(projects[project].title, 'case', project);
    else if (cap >= 0) select(caps[cap].title, 'cap', cap);
    else if (experience === 'project' || experience === 'hire')
      select(experience === 'hire' ? 'I’m hiring' : 'Plan a project', experience);
    else if (editor.hidden) options.firstElementChild?.focus({ preventScroll: true });
  };
  document.querySelectorAll('[data-ask],[data-mode],[data-cap-ids]').forEach((button) => {
    button.onclick = () =>
      window.askGuide({ capability: button.dataset.capIds, experience: button.dataset.mode });
  });
  addEventListener('sync:sent', reset);
})();
