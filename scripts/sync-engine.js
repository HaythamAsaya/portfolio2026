// SYNC: each choice opens a screen or performs a site action.
(() => {
  'use strict';
  const groups = [
    ['Product design', ['p_match', 'p_res', 'p_egg']],
    ['Web development', ['p_purr', 'p_match', 'p_egg']],
    ['Branding', ['p_res', 'p_rise', 'p_bis', 'p_covid']],
    ['Motion', ['p_sgh', 'p_egg', 'p_pop', 'p_covid']],
    ['Conversational UX', ['p_mars']],
    ['Print', ['p_mag', 'p_rise', 'p_bis', 'p_covid']],
  ];
  const paths = {
    project: [
      [
        'What would you like to work on?',
        [
          'Website',
          'Online store',
          'App or prototype',
          'Brand identity',
          'Animation',
          'Digital marketing',
          'Help me decide',
        ],
      ],
      [
        'Where are you starting from?',
        ['Starting from scratch', 'Improving something existing', 'Exploring an idea'],
      ],
      ['Who’s it for?', ['Customers', 'An internal team', 'A community', 'Still deciding']],
    ],
    hire: [
      [
        'What role are you hiring for?',
        [
          'Design engineer',
          'Web developer',
          'Product designer',
          'Digital marketing lead',
          'A different role',
        ],
      ],
      ['What kind of arrangement?', ['Full-time', 'Part-time', 'Contract', 'Open to discussion']],
      ['Where would Haytham work?', ['Remote', 'Hybrid', 'On site', 'Flexible']],
    ],
  };
  const timings = ['As soon as possible', 'Within a month', 'In 1–3 months', 'Flexible'];
  const home = ['Main menu', 'home'],
    contact = ['Contact Haytham', 'contact'],
    hire = ['I’m hiring', 'hire'],
    plan = ['Plan a project', 'project'],
    work = ['Explore work', 'work'],
    skills = ['Skills & tools', 'skills'],
    cv = ['Open CV', 'cv'],
    edit = ['Edit brief', 'edit'],
    review = ['Review message', 'draft'];
  const screen = (text, ...choices) => ({ text, choices });
  function create(projects, caps) {
    let state = { page: 'home' },
      history = [],
      lastPick = -1;
    function move(next) {
      history.push(state);
      if (history.length > 32) history.shift();
      state = next;
    }
    function choose(action, arg) {
      if (action === 'reset') {
        history = [];
        state = { page: 'home' };
        return;
      }
      if (action === 'back') {
        state = history.pop() || { page: 'home' };
        return;
      }
      if (action === 'surprise') {
        const ids = Object.keys(projects);
        lastPick = (lastPick + 1 + Math.floor(Math.random() * (ids.length - 1))) % ids.length;
        return move({ page: 'case', id: ids[lastPick] });
      }
      if (paths[action]) {
        const hire = action === 'hire';
        return move({
          page: 'brief',
          kind: action,
          step: arg ? 1 : 0,
          fields: {
            target: hire ? 'Hiring inquiry' : 'Project inquiry',
            goal: arg || '',
            context: '',
            limits: '',
          },
        });
      }
      if (action === 'answer') {
        const fields = { ...state.fields };
        if (state.step === 0) {
          fields.goal =
            state.kind === 'hire'
              ? arg === 'A different role'
                ? 'I’d like to discuss a role with you.'
                : 'We’re hiring for a ' + arg.toLowerCase() + ' role.'
              : arg === 'Help me decide'
                ? 'I’d like help deciding what to build.'
                : 'I’d like to discuss a project — ' + arg + '.';
        } else if (state.step === 1) fields.context = arg;
        else if (state.step === 2) fields.context += ' · ' + arg;
        else fields.limits = 'Timing: ' + arg;
        return move({ ...state, fields, step: state.step + 1 });
      }
      if (action === 'save') return move({ ...state, fields: arg, step: 4 });
      move({ page: action, id: arg });
    }
    function view() {
      const { page, id, kind, step, fields } = state;
      switch (page) {
        case 'home':
          return screen(
            'I’m SYNC, Haytham’s portfolio guide. What brings you here?',
            work,
            hire,
            plan,
            ['Why Haytham?', 'about'],
            ['Surprise me', 'surprise'],
            contact,
          );
        case 'about':
          return screen(
            'Haytham designs interfaces, writes the code and checks how people use the result. He’s based in Stockholm and brings 15+ years in web development, e-commerce and digital growth.',
            ['Show me an example', 'case', 'p_match'],
            skills,
            ['Career & languages', 'career'],
            cv,
            hire,
            plan,
          );
        case 'career':
          return screen(
            'Haytham leads web and digital marketing at Sweden Green House. Previously, he worked as an assistant art director at Bisnode. He speaks Swedish, English and Arabic.',
            cv,
            ['LinkedIn', 'linkedin'],
            hire,
            contact,
          );
        case 'work':
          return screen(
            'What catches your eye?',
            ...groups.map(([name], i) => [name, 'group', i]),
            skills,
            ['All projects', 'gallery'],
            ['Play Star Sync', 'game'],
          );
        case 'group':
          return screen(
            groups[id][0] + ' — pick a project to see the thinking behind it.',
            ...groups[id][1].map((key) => [projects[key].title, 'case', key]),
            ['Plan something similar', 'project', 'I’m interested in ' + groups[id][0].toLowerCase() + '.'],
            skills,
          );
        case 'skills':
          return screen(
            'Which skill would you like to explore?',
            ...caps.map((c, i) => [c.title, 'cap', i]),
            cv,
            hire,
          );
        case 'cap': {
          const c = caps[id];
          return screen(
            c.title + '\n\n' + c.body + '\n\nTools: ' + c.tools,
            ['Discuss this skill', 'project', 'I’d like help with ' + c.title.toLowerCase() + '.'],
            work,
            hire,
          );
        }
        case 'case':
        case 'build':
        case 'result': {
          const p = projects[id];
          const sections = {
            case: ['The brief', p.brief],
            build: ['How it was built', p.build],
            result: ['Haytham’s contribution', p.result],
          };
          return screen(
            p.title + '\n\n' + sections[page][1],
            ...Object.entries(sections)
              .filter(([k, v]) => k !== page && v[1])
              .map(([k, v]) => [v[0], k, id]),
            ['View ' + p.title, 'open', id],
            [
              'Plan something similar',
              'project',
              'I’d like to discuss a project inspired by ' + p.title + '.',
            ],
            ['Another project', 'surprise'],
            hire,
          );
        }
        case 'brief': {
          if (step === 4)
            return screen(
              [fields.target, fields.goal, fields.context, fields.limits].filter(Boolean).join('\n\n') +
                '\n\nReady to review this in the contact form? You decide when to send it.',
              review,
              edit,
            );
          const [question, labels] = paths[kind][step] || [
            kind === 'hire' ? 'When would the role start?' : 'When would you like to start?',
            timings,
          ];
          return screen(
            [fields.goal, fields.context, question].filter(Boolean).join('\n\n'),
            ...labels.map((label) => [label, 'answer', label]),
            edit,
          );
        }
      }
    }
    return {
      choose,
      fields: () => state.fields,
      view() {
        const reply = view();
        if (history.length) reply.choices.push(['Back', 'back']);
        if (state.page !== 'home') reply.choices.push(home);
        return reply;
      },
    };
  }
  window.__bot = { create };
})();
