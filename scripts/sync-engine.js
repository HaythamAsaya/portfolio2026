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
