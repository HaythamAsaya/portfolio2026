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
  // The card names the work. Each follow-up adds one different detail.
  const stories = {
    p_egg: {
      intro: 'an interactive web story told through the changing shape of an egg.',
      brief: 'The challenge was to tell a story with a single shape that stays recognisable as it changes.',
      build: 'The coloured layers share an outline but vary in width. That gives the egg depth as its silhouette changes.',
      result: 'Haytham designed the motion and built the responsive layout so the animation stays in focus on any screen.',
    },
    p_match: {
      intro: 'an app that helps friends pick a sport and find a place to play.',
      brief: 'The team wanted to make it easier for friends to go from “Let’s play” to choosing a venue.',
      build: 'The map stays visible while you pick a sport. Choose tennis, for example, and you go straight to a list of venues.',
      result: 'Haytham redesigned the onboarding experience and built an interactive prototype. The project reported a 40% lift in onboarding and engagement after the redesign.',
    },
    p_mag: {
      intro: 'a magazine full of ideas for growing plants and spending time in a greenhouse.',
      brief: 'Readers should be able to spot an idea for their own greenhouse just by flipping through the pages.',
      build: 'Foliage draws you in on the cover. Inside, large photos and generous white space make the practical advice easy to scan.',
      result: 'Haytham designed the cover, chose the typography and laid out the pages.',
    },
    p_pop: {
      intro: 'a looping animation that brings a pop-art print to life.',
      brief: 'The aim was to capture the movement of an elephant while keeping the bold look of a print.',
      build: 'The elephant stays dark against a backdrop that jumps from yellow to purple, green and red. Your eye follows the silhouette through each change.',
      result: 'Haytham explored the colour combinations and animated the elephant in a continuous loop.',
    },
    p_res: {
      intro: 'a visual identity and website for an architecture studio.',
      brief: 'The studio needed a recognisable signature that could sit alongside detailed photographs of its buildings.',
      build: 'A single diagonal stroke joins the R and A in the logo. The website uses the same simple lines to keep the architecture in focus.',
      result: 'Haytham created the monogram and brand identity, then designed how visitors browse the studio’s work online.',
    },
    p_sgh: {
      intro: 'an animated guide to assembling a greenhouse, from the base to the roof.',
      brief: 'The tricky part was showing exactly where each new piece fits into the frame.',
      build: 'The viewpoint stays fixed. As each part appears, you can still see the frame behind it and where the two connect.',
      result: 'Haytham created the step-by-step animation, showing how the base, walls and roof come together.',
    },
    p_mars: {
      intro: 'a chatbot prototype with a hand-drawn robot as its guide.',
      brief: 'The goal was to give the bot a personality and make it easy to decide what to ask next.',
      build: 'The prototype uses natural language processing to interpret questions. Each reply gives visitors a clue about where the conversation can go.',
      result: 'Haytham explored the character design, built the conversational prototype and tested it with users.',
    },
    p_bis: {
      intro: 'an event campaign that pairs a web banner with a printed roll-up.',
      brief: 'The invitation had to be recognisable both on a screen and from across a room.',
      build: 'A green ring frames the photos in both layouts. The web banner leaves room for details, while the tall sign puts the event name first.',
      result: 'Haytham adapted Bisnode’s existing identity for the online invitation and the printed event display.',
    },
    p_purr: {
      intro: 'a one-tap browser game set among high-contrast clouds.',
      brief: 'The challenge was to make every tap feel satisfying, even with just one action to play with.',
      build: 'JavaScript updates the game with each tap. Responsive CSS adapts the scene to smaller screens, where the contrast keeps the clouds easy to see.',
      result: 'Haytham built the game for the browser, including the tap interaction and the layout for different screen sizes.',
    },
    p_rise: {
      intro: 'an illustrated poster for a night patrol event in Ronneby.',
      brief: 'The poster had to catch your eye from a distance and make the meeting time and place easy to find up close.',
      build: 'Oversized yellow lettering sits alongside a warm-toned lion. The smaller details stay at the edges so the illustration holds together.',
      result: 'Haytham designed the print poster, combining the illustration, headline and event details.',
    },
    p_covid: {
      intro: 'a public health campaign that carries one visual idea from posters to animated social posts.',
      brief: 'The campaign needed to feel familiar whether you saw it in print or scrolling through a feed.',
      build: 'A branching ink pattern ties the pieces together. In motion, shifts in colour and rhythm make the image recognisable even without a logo.',
      result: 'Haytham developed the visual identity and created the posters, digital ads and social artwork.',
    },
  };
  const skillsCopy = {
    web: 'Haytham builds sites and browser tools that work across screen sizes, then checks them on real devices.',
    'design,brand': 'Haytham maps the steps your customers take, prototypes the tricky parts and gives the experience a consistent visual identity.',
    'cms,commerce': 'Haytham designs stores that shoppers can browse easily and gives your team a practical way to keep products and content up to date.',
    'insight,growth': 'Haytham can find where visitors drop out, test a change and check whether more people complete the action you care about.',
    'ops,ai': 'Haytham builds small tools for repetitive tasks. He also prototypes guides like me to help visitors decide what to do next.',
  };
  const examples = {
    p_match: 'Notice how choosing a sport takes you straight to venues. That’s the kind of shortcut I’d look for in your task.',
    p_res: 'For your inquiry page, I’d borrow the way the studio lets its work speak first. Then I’d put a contact option beside the example.',
    p_sgh: 'The useful idea for your animation is to reveal one step at a time so people can see what changed.',
    p_mars: 'The part I’d borrow for your guide is how each reply helps visitors choose their next question.',
  };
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
    review = ['Open contact form', 'draft'];
  // Short labels, visitor sentences and draft fields serve different purposes.
  const discover = ['Help me decide', 'discover'],
    sync = ['A SYNC for my site', 'sync'];
  const services = {
    Website: ['a website', 'Who will visit the site?', 'launch'],
    'Online store': ['an online store', 'Who will be shopping there?', 'launch'],
    'App or prototype': ['an app or prototype', 'Who will use it?', 'try the first version'],
    'Brand identity': ['a brand identity', 'Who should the brand speak to?', 'introduce the new identity'],
    Animation: ['an animation', 'Who will watch it?', 'share the animation'],
    'Digital marketing': ['digital marketing', 'Who are you trying to reach?', 'start the campaign'],
    SYNC: ['a guide like SYNC', 'Who will the guide help?', 'launch the guide'],
  };
  const phrases = {
    'Starting from scratch': 'I’m starting from scratch.',
    'Improving something existing': 'I want to improve what I already have.',
    'Exploring an idea': 'I’m still exploring the idea.',
    Customers: 'It’s for customers.',
    'An internal team': 'It’s for our team.',
    'A community': 'It’s for a community.',
    'Still deciding': 'I’m still deciding.',
    'Individual shoppers': 'Mostly individual shoppers.',
    Businesses: 'Mostly businesses.',
    Both: 'Both individuals and businesses.',
    'Full-time': 'It’s a full-time position.',
    'Part-time': 'It’s a part-time position.',
    Contract: 'It’s a contract role.',
    'Open to discussion': 'We’re open to different arrangements.',
    Remote: 'The role is remote.',
    Hybrid: 'It’s a hybrid role.',
    'On site': 'We’d like someone on site.',
    Flexible: 'We’re flexible.',
    'As soon as possible': 'As soon as possible.',
    'Within a month': 'Ideally within a month.',
    'In 1–3 months': 'In the next one to three months.',
  };
  const voices = {
    work: 'I’d like to explore Haytham’s work.',
    project: 'I have a project in mind.',
    hire: 'I’m hiring.',
    about: 'What makes Haytham stand out?',
    career: 'Tell me about his background.',
    skills: 'What tools and skills does he use?',
    discover: 'Help me figure out what I need.',
    surprise: 'Surprise me.',
    related: 'Show me something related.',
    build: 'How did Haytham build it?',
    result: 'What did Haytham contribute?',
    sync: 'Could a guide like SYNC work on my site?',
    recommend: 'Let’s turn that into a brief.',
    fresh: 'Show me something new.',
  };
  const audiences = [
    ['A shop', 'I run a shop.', 'shoppers', 'help me choose a product'],
    ['A service business', 'I offer services.', 'prospective clients', 'help me choose a service'],
    ['A team', 'I’m working with a team.', 'team members', 'help me find the right resource'],
    ['A creative project', 'I’m working on a creative project.', 'visitors', 'show me relevant work'],
    ['Something else', 'My situation is a little different.', 'visitors', 'guide me to the right place'],
  ];
  // Each recommendation connects a visitor goal to a first step and a real case.
  const outcomes = [
    [
      'More inquiries',
      'I’d like more inquiries.',
      'Website',
      'Make one service easy to understand, show a relevant example and offer a short inquiry form.',
      'p_res',
    ],
    [
      'More sales',
      'I want to increase sales.',
      'Online store',
      'Start with one product category. Show the differences between options and make the path to checkout clear.',
      null,
    ],
    [
      'Explain an idea',
      'I’d like to explain an idea.',
      'Animation',
      'Show the hardest step in a short animation before asking people to take action.',
      'p_sgh',
    ],
    [
      'Guide visitors',
      'I want people to find the right next step.',
      'SYNC',
      'Offer a few choices and use the answers to suggest a next step, just as this guide does.',
      'p_mars',
    ],
    [
      'Make a task easier',
      'I want to simplify a task.',
      'App or prototype',
      'Prototype the most frequent task first and watch someone try it before building the rest.',
      'p_match',
    ],
  ];
  // The same goal can call for different first steps in different businesses.
  function solution(audience, outcome) {
    const [, intent, base, tip, example] = outcomes[outcome];
    let subject = base,
      advice = tip,
      project = example;
    if (outcome === 0) {
      advice = [
        'Put a short question form on the product page and include the item name automatically.',
        tip,
        'Show what the team does and give each type of request a clear destination.',
        'Let visitors start a message from a piece they like so you know what inspired them.',
        'Give visitors one clear example and a short way to ask about it.',
      ][audience];
    }
    if (outcome === 1) {
      if (audience !== 0) {
        subject = 'Website';
        advice = [
          tip,
          'Show how the services differ, who each one suits and how to book a first call.',
          'Give the sales team a page they can share with prospects, with a specific offer and a clear next step.',
          'Pair each featured piece with a way to buy it or request a commission.',
          'Explain one offer and track where people stop between interest and purchase.',
        ][audience];
      }
    }
    if (outcome === 4)
      advice = [
        'Try a simple product comparison with two items before building a full catalog.',
        'Test the booking flow from choosing a service to receiving confirmation.',
        'Pick a task the team repeats and test a shorter way to complete it.',
        'Prototype a way to shortlist favorite pieces and send them in one inquiry.',
        tip,
      ][audience];
    return { subject, advice, project, intent };
  }
  const stages = paths.project[1][1];
  const screen = (text, ...choices) => ({ text, choices });
  const memoryKey = 'asaya.sync.choices.v1';
  function create(projects, caps) {
    const ids = Object.keys(projects);
    let seen = [],
      interest = -1,
      saved = null,
      history = [],
      state = { page: 'home' },
      returning = false;
    // Only predefined selections are persisted. Form edits live in this tab.
    try {
      const data = JSON.parse(localStorage.getItem(memoryKey));
      if (data) {
        seen = ids.filter((id) => data.seen?.includes(id));
        if (Number.isInteger(data.interest) && groups[data.interest]) interest = data.interest;
        if (
          data.saved &&
          ['brief', 'discover', 'recommendation'].includes(data.saved.page) &&
          ['project', 'hire'].includes(data.saved.kind) &&
          Number.isInteger(data.saved.step) &&
          data.saved.step >= 0 &&
          data.saved.step <= 4 &&
          data.saved.fields &&
          ['target', 'goal', 'context', 'limits'].every((k) => typeof data.saved.fields[k] === 'string') &&
          (data.saved.page !== 'discover' ||
            (data.saved.step <= 2 &&
              (!data.saved.step || audiences[data.saved.audience]) &&
              (data.saved.step !== 2 || outcomes[data.saved.outcome]))) &&
          (data.saved.page !== 'recommendation' ||
            (audiences[data.saved.audience] && outcomes[data.saved.outcome] && stages[data.saved.stage]))
        )
          saved = data.saved;
        returning = !!(saved || seen.length || interest >= 0);
      }
    } catch {}
    let resumable = saved;
    function persist() {
      try {
        localStorage.setItem(memoryKey, JSON.stringify({ seen, interest, saved }));
      } catch {}
    }
    function remember() {
      if (state.fields) {
        resumable = state;
        if (!state.edited) saved = state;
      }
      persist();
    }
    function move(next) {
      history.push(state);
      if (history.length > 24) history.shift();
      state = next;
      remember();
    }
    function choose(action, arg, introduce = false) {
      const modal = action === 'modal';
      if (modal) action = 'case';
      if (action === 'reset' || action === 'sent') {
        history = [];
        saved = resumable = null;
        state = { page: 'home' };
        if (action === 'reset') {
          seen = [];
          interest = -1;
          returning = false;
          try {
            localStorage.removeItem(memoryKey);
          } catch {}
        } else persist();
        return;
      }
      if (action === 'home') {
        history = [];
        state = { page: 'home' };
        return;
      }
      if (action === 'back') {
        state = history.pop() || { page: 'home' };
        if (state.page === 'group') interest = state.id;
        if (Number.isInteger(state.interest)) interest = state.interest;
        remember();
        return;
      }
      if (action === 'resume') return move(resumable);
      if (action === 'surprise' || action === 'fresh' || action === 'related') {
        const pool = action === 'related' ? groups[interest][1] : ids;
        let candidates = pool.filter((x) => x !== state.id && !seen.includes(x));
        if (action === 'fresh' && interest >= 0) {
          const matches = candidates.filter((key) => groups[interest][1].includes(key));
          if (matches.length) candidates = matches;
        }
        if (!candidates.length) candidates = pool.filter((x) => x !== state.id);
        if (!candidates.length) candidates = ids.filter((x) => x !== state.id);
        return choose('case', candidates[Math.floor(Math.random() * candidates.length)], true);
      }
      if (action === 'group') interest = arg;
      if (action === 'case') {
        if (!seen.includes(arg)) seen.push(arg);
        if (!groups[interest]?.[1].includes(arg)) interest = groups.findIndex((g) => g[1].includes(arg));
      }
      if (action === 'cap') interest = [1, 0, 1, -1, 4][arg] ?? -1;
      if (action === 'project' || action === 'hire' || action === 'discover') {
        const kind = action === 'hire' ? 'hire' : 'project';
        return move({
          page: action === 'discover' ? 'discover' : 'brief',
          kind,
          step: arg ? 1 : 0,
          subject: arg?.subject || '',
          source: ['case', 'build', 'result'].includes(state.page)
            ? 'case:' + state.id
            : state.page === 'cap' ? 'cap:' + state.id : undefined,
          fields: {
            target: kind === 'hire' ? 'Hiring inquiry' : 'Project inquiry',
            goal: arg?.goal || arg || '',
            context: '',
            limits: '',
          },
        });
      }
      if (action === 'answer') {
        const fields = { ...state.fields };
        const { step, kind } = state;
        if (!step) fields.goal = answerText(arg);
        else if (step === 1) fields.context = arg;
        else if (step === 2) fields.context += ' · ' + arg;
        else fields.limits = (kind === 'hire' ? 'Start' : deadline(state)) + ' — ' + arg.toLowerCase();
        return move({ ...state, fields, subject: step ? state.subject : arg, step: step + 1 });
      }
      if (action === 'pick') {
        if (!state.step) return move({ ...state, step: 1, audience: arg });
        if (state.step === 1) return move({ ...state, step: 2, outcome: arg });
        const a = audiences[state.audience],
          { subject, intent } = solution(state.audience, state.outcome);
        return move({
          ...state,
          page: 'recommendation',
          stage: arg,
          subject,
          step: 3,
          fields: {
            ...state.fields,
            goal: 'I’d like to discuss ' + services[subject][0] + '. ' + intent,
            context: a[0] + ' · ' + stages[arg],
          },
        });
      }
      if (action === 'recommend') return move({ ...state, page: 'brief' });
      if (action === 'save') {
        const updated = { ...state, fields: arg, step: 4, edited: true };
        if (state.step === 4) {
          state = updated;
          remember();
          return;
        }
        return move(updated);
      }
      move({ page: action, id: arg, interest, introduce, modal });
    }
    function deadline(s) {
      if (s.stage === 2 || s.fields.context.startsWith(stages[2])) return 'First discussion';
      const verb = services[s.subject]?.[2] || 'start';
      return verb[0].toUpperCase() + verb.slice(1);
    }
    function answerText(label) {
      if (label === 'Flexible' && state.step === 2) return 'We’re flexible about location.';
      if (label === 'Flexible' && state.kind === 'project') return 'My timing is flexible.';
      if (state.step) return phrases[label] || label;
      if (state.kind === 'hire')
        return label === 'A different role'
          ? 'I’d like to discuss a different role.'
          : 'We’re hiring a ' + label.toLowerCase() + '.';
      return 'I’d like to discuss ' + services[label][0] + '.';
    }
    function voice(label, action, arg) {
      if (['back', 'home', 'resume', 'save'].includes(action)) return '';
      if (action === 'surprise' && label === 'Another project') return 'Show me another project.';
      if (action === 'case' && label === 'The brief') return 'What was the original brief?';
      if (action === 'answer') return answerText(arg);
      if (action === 'pick')
        return state.step === 0
          ? audiences[arg][1]
          : state.step === 1
            ? outcomes[arg][1]
            : phrases[stages[arg]];
      if (action === 'project' && arg) return arg.goal || arg;
      if (action === 'modal') return 'What was the idea behind “' + projects[arg].title + '”?';
      if (action === 'case') return 'Tell me about “' + projects[arg].title + '”.';
      if (action === 'cap') return 'Tell me about ' + caps[arg].title.toLowerCase() + '.';
      if (action === 'group') return 'I’m interested in ' + label[0].toLowerCase() + label.slice(1) + '.';
      if (action === 'sample') return label + '.';
      if (action === 'demo') return 'Show me how that would work.';
      return voices[action] || label;
    }
    function view() {
      const { page, id, kind, step, subject } = state;
      const related = ['Related work', 'related'];
      switch (page) {
        case 'home': {
          const choices = [];
          const canResume = resumable && (resumable.step || resumable.page === 'discover');
          if (canResume)
            choices.push([
              resumable.kind === 'hire'
                ? 'Continue hiring'
                : resumable.page === 'discover'
                  ? 'Continue discovery'
                  : 'Continue my project',
              'resume',
            ]);
          if (returning && interest >= 0 && !choices.length)
            choices.push(seen.length < ids.length ? ['Show me something new', 'fresh'] : related);
          choices.push(work, hire, plan, discover);
          if (!canResume && (!returning || interest < 0)) choices.push(['Surprise me', 'surprise']);
          choices.push(contact);
          return screen(
            returning
              ? 'Welcome back. What would you like to explore today?'
              : 'I’m SYNC, Haytham’s portfolio guide. What brings you here?',
            ...choices,
          );
        }
        case 'discover': {
          const list = step === 0 ? audiences : step === 1 ? outcomes : stages;
          const question =
            step === 0
              ? 'What are you working on?'
              : step === 1
                ? 'What would make the biggest difference for ' + audiences[state.audience][2] + '?'
                : 'Where are you starting from?';
          return screen(question, ...list.map((item, i) => [step === 2 ? item : item[0], 'pick', i]));
        }
        case 'recommendation': {
          const a = audiences[state.audience],
            { project, advice } = solution(state.audience, state.outcome);
          const lead = [
            'I’d start with ',
            'I’d improve the existing experience with ',
            'I’d test the idea with ',
          ][state.stage];
          const example =
            subject === 'SYNC' ? ' For example, “' + a[3] + '” could be the first button.' : '';
          return screen(
            lead + services[subject][0] + ' for ' + a[2] + '. ' + advice + example,
            ['Make this my brief', 'recommend'],
            project
              ? ['See ' + projects[project].title, 'case', project]
              : ['Relevant skills', 'cap', subject === 'Online store' ? 2 : 0],
            subject === 'SYNC' ? ['Try a demo', 'demo'] : contact,
          );
        }
        case 'sync':
          return screen(
            'A guide like this can help people choose a service, find an answer or start a message. Want to try it from a customer’s point of view?',
            ['Try a demo', 'demo'],
            [
              'Plan my guide',
              'project',
              { subject: 'SYNC', goal: 'I’d like a guide like SYNC for my site.' },
            ],
            ['See Mars Bot', 'case', 'p_mars'],
          );
        case 'demo':
          return screen(
            'Imagine this is your site. What would your visitors ask first?',
            ...audiences
              .slice(0, 4)
              .map((a, i) => [a[3].replace(/^./, (c) => c.toUpperCase()), 'sample', i]),
          );
        case 'sample': {
          const goal = audiences[id][3];
          return screen(
            [
              'I’d ask about budget and priorities, then suggest a product and explain why it fits.',
              'I’d ask about the outcome and timeline, then suggest a service and prepare a quote request.',
              'I’d ask about the task, then take the team straight to the right guide or tool.',
              'I’d narrow the portfolio by style and show a relevant project with an inquiry option.',
            ][id],
            [
              'Build this for my site',
              'project',
              {
                subject: 'SYNC',
                goal: 'I’d like a guide for ' + audiences[id][2] + ' who ask, “' + goal + '.”',
              },
            ],
            ['Try another example', 'demo'],
            contact,
          );
        }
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
            ['Why Haytham?', 'about'],
            ...groups
              .map(([name], i) => [name, 'group', i])
              .sort((a, b) => Number(b[2] === interest) - Number(a[2] === interest)),
            sync,
            skills,
            ['All projects', 'gallery'],
            ['Play Star Sync', 'game'],
          );
        case 'group':
          return screen(
            'Pick a project to see the thinking behind it.',
            ...groups[id][1]
              .slice()
              .sort((a, b) => Number(seen.includes(a)) - Number(seen.includes(b)))
              .map((key) => [projects[key].title, 'case', key]),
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
            (skillsCopy[c.id] || c.body) + (c.tools ? '\n\nTools: ' + c.tools : ''),
            ['Discuss this skill', 'project', 'I’d like help with ' + c.title.toLowerCase() + '.'],
            id === 4 ? sync : id === 3 ? discover : related,
            hire,
          );
        }
        case 'case':
        case 'build':
        case 'result': {
          const p = projects[id];
          const story = stories[id] || p;
          const sections = {
            case: ['The brief', story.brief],
            build: ['How it was built', story.build],
            result: ['Haytham’s contribution', story.result],
          };
          const previous = history.at(-1);
          // Only offer details that are new in this run of project questions.
          const answered = new Set([page]);
          for (let i = history.length - 1; i >= 0 && history[i].id === id; i--) {
            const turn = history[i];
            if (turn.page !== 'case' || turn.modal || history[i - 1]?.id === id) answered.add(turn.page);
          }
          const followUp = previous?.id === id;
          let answer = sections[page][1];
          if (page === 'case' && !state.modal && !followUp) {
            const lead = state.introduce ? '“' + p.title + '” is ' : 'It’s ';
            answer = story.intro ? lead + story.intro : p.title + ' — ' + p.brief;
            if (previous?.page === 'recommendation' && examples[id]) answer += ' ' + examples[id];
          }
          return screen(
            answer,
            ...Object.entries(sections)
              .filter(([k, v]) => !answered.has(k) && v[1])
              .map(([k, v]) => [v[0], k, id]),
            ['View project', 'open', id],
            [
              'Plan something similar',
              'project',
              'I’d like to discuss a project inspired by ' + p.title + '.',
            ],
            id === 'p_mars'
              ? sync
              : groups[interest]?.[1].length > 1
                ? related
                : ['Another project', 'surprise'],
            hire,
          );
        }
        case 'brief': {
          if (step === 4)
            return screen(
              'Here’s your draft. You can edit it before opening the contact form.',
              review,
              edit,
            );
          const service = services[subject];
          let [question, labels] = paths[kind][step] || [
            kind === 'hire'
              ? 'When would the role start?'
              : deadline(state) === 'First discussion'
                ? 'When would you like to talk through the idea?'
                : 'When would you like to ' + deadline(state).toLowerCase() + '?',
            timings,
          ];
          if (step === 1 && kind === 'hire' && subject !== 'A different role')
            question = 'What arrangement do you have in mind for the ' + subject.toLowerCase() + ' role?';
          if (step === 2 && service) {
            question = service[1];
            if (subject === 'Online store')
              labels = ['Individual shoppers', 'Businesses', 'Both', 'Still deciding'];
          }
          const choices = labels.map((label) =>
            label === 'Help me decide' ? discover : [label, 'answer', label],
          );
          if (kind === 'project' && !step) choices.splice(-1, 0, sync);
          return screen(question, ...choices, edit);
        }
      }
    }
    // Launchers describe where the visitor came from, not a new conversation turn.
    function entry(action, id) {
      if (action === 'project' || action === 'hire') {
        if (state.fields && (action === 'project' || state.kind === action)) return null;
        if (resumable && (action === 'project' || resumable.kind === action)) return 'resume';
      }
      if (action === 'case' && state.id === id && ['case', 'build', 'result'].includes(state.page))
        return null;
      if (action === 'cap' && state.page === 'cap' && state.id === id) return null;
      if (state.fields && state.source === action + ':' + id) return null;
      return action === 'case' ? 'modal' : action;
    }
    return {
      entry,
      choose,
      voice,
      fields: () => state.fields,
      view() {
        const reply = view();
        if (state.page === 'brief' && state.step === 4) reply.preview = state.fields;
        if (
          state.page === 'home' &&
          resumable?.step && resumable.subject &&
          resumable.page === 'brief' &&
          resumable.step !== 4
        ) {
          const resume = reply.choices[0];
          resume[0] = 'Continue · ' + resumable.subject;
        }
        if (history.length) reply.choices.push(['Back', 'back']);
        if (state.page !== 'home') reply.choices.push(home);
        return reply;
      },
    };
  }
  window.__bot = { create };
})();
