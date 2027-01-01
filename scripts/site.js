(() => {
  const $ = (id) => document.getElementById(id);
  const all = (selector) => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const fmt = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Stockholm',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  function tick() {
    const now = new Date();
    $('clock').dateTime = now.toISOString();
    $('clock').textContent = fmt.format(now);
    $('year').textContent = now.getFullYear();
  }
  tick();
  setInterval(tick, 1000);
  function setTheme(theme) {
    root.dataset.theme = theme;
    $('theme').setAttribute(
      'aria-label',
      theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
    );
    document.querySelector('[name="theme-color"]').content = getComputedStyle(root)
      .getPropertyValue('--bg')
      .trim();
    try {
      localStorage.theme = theme;
    } catch {}
  }
  setTheme(root.dataset.theme);
  $('theme').onclick = () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  const menu = $('toggle-nav');
  function openMenu(on) {
    $('nav').classList.toggle('open', on);
    menu.setAttribute('aria-expanded', on);
    menu.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
  }
  menu.onclick = () => openMenu(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) openMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      openMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', (e) => {
    if (!e.target.closest('.mast')) openMenu(false);
  });
  matchMedia('(max-width:800px)').addEventListener('change', () => openMenu(false));
  const getLink = (el) => el.querySelector('a');
  const cards = all('.project');
  const filters = all('#filters button');
  let category = 'All',
    expanded = false,
    ranked = null;
  function showCards(announce = true) {
    const selected = cards.filter((card) =>
      ranked
        ? ranked.includes(getLink(card).dataset.project)
        : category === 'All' || card.dataset.categories.split(' ').includes(category),
    );
    const total = selected.length;
    const visible = category === 'All' && !expanded && !ranked ? selected.slice(0, 4) : selected;
    for (const card of cards) card.hidden = !visible.includes(card);
    for (const chip of filters) chip.setAttribute('aria-pressed', !ranked && chip.textContent === category);
    $('total').textContent = '(' + total + ')';
    $('more').parentElement.hidden = category !== 'All' || !!ranked;
    $('more').setAttribute('aria-expanded', expanded);
    $('more').querySelector('span').textContent = expanded
      ? 'Show fewer projects'
      : 'View all ' + total + ' projects';
    if (announce) $('count').textContent = 'Showing ' + visible.length + ' of ' + total + ' projects';
  }
  showCards(false);
  filters.forEach(
    (chip) =>
      (chip.onclick = () => {
        ranked = null;
        category = chip.textContent;
        expanded = category === 'All';
        showCards();
      }),
  );
  $('more').onclick = () => {
    expanded = !expanded;
    showCards();
    if (expanded) {
      const target = getLink(cards[4]);
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start' });
    } else {
      $('projects').scrollIntoView();
      filters[0].focus({ preventScroll: true });
    }
  };
  function rank(ids) {
    ranked = ids && ids.some((id) => cards.some((c) => getLink(c).dataset.project === id)) ? ids : null;
    category = 'All';
    expanded = true;
    showCards();
    $('projects').scrollIntoView();
  }
  const viewer = $('project'),
    zoom = $('zoom'),
    visual = viewer.querySelector('.visual');
  const share = $('share').querySelector('span');
  let current = null,
    previousFocus = null,
    resetTimer;
  function setCase(card) {
    if (!card) return;
    const link = getLink(card);
    const notes = card.querySelector('.case-notes');
    current = card;
    $('kind').textContent = link.querySelector('.pj-info div>span').textContent;
    $('project-title').textContent = link.querySelector('h3').textContent;
    viewer
      .querySelector('.copy')
      .replaceChildren(...Array.from(notes.children, (el) => el.cloneNode(true)));
    share.textContent = 'Copy link';
    $('share-fallback').hidden = true;
    const img = link.querySelector('img');
    visual.replaceChildren();
    if (notes.dataset.video) {
      const player = document.createElement('video');
      player.controls = false;
      player.autoplay = true;
      player.defaultMuted = true;
      // Let the frame follow the clip's aspect ratio at every viewport width.
      Object.assign(player.style, {
        display: 'block',
        height: 'auto',
        minHeight: '0',
        maxHeight: 'none',
        background: 'transparent',
      });
      player.muted = true;
      player.loop = true;
      player.playsInline = true;
      player.setAttribute('aria-label', img.alt);
      player.poster = img.src;
      player.src = 'assets/work/' + notes.dataset.video;
      player.preload = 'auto';
      visual.append(player);
    } else {
      const large = new Image();
      large.src = img.src;
      large.alt = img.alt;
      Object.assign(large.style, { display: "block", width: "100%", height: "auto", minHeight: "0", maxHeight: "none" });
      const btn = document.createElement('button');
      btn.className = 'enlarge';
      btn.setAttribute('aria-label', 'Enlarge ' + img.alt);
      btn.innerHTML =
        '<span class="round"><svg class="ic" aria-hidden="true"><use href="#i-zoom"/></svg></span>';
      btn.prepend(large);
      btn.onclick = () => {
        zoom.querySelector('img').src = img.src;
        zoom.querySelector('img').alt = img.alt;
        zoom.showModal();
      };
      visual.append(btn);
    }
    $('next-project').hidden = cards.filter((c) => !c.hidden).length < 2;
    if (!viewer.open) viewer.showModal();
    const video = visual.querySelector('video');
    if (video) {
      // A browser may block autoplay even for muted clips. Allow a tap to start.
      const play = () => video.play().catch(() => {
        if (!video.isConnected) return;
        video.tabIndex = 0;
        video.setAttribute('role', 'button');
        video.setAttribute('aria-label', 'Play ' + img.alt);
        video.style.cursor = 'pointer';
        video.onclick = play;
        video.onkeydown = (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            play();
          }
        };
      });
      video.onplaying = () => {
        video.onclick = video.onkeydown = null;
        video.removeAttribute('tabindex');
        video.removeAttribute('role');
        video.setAttribute('aria-label', img.alt);
        video.style.cursor = '';
      };
      play();
    }
    viewer.scrollTop = 0;
  }
  function openCase(card) {
    if (!card) return;
    if (card.hidden) {
      category = 'All';
      ranked = null;
      expanded = true;
      showCards();
    }
    if (!viewer.open) {
      previousFocus = document.activeElement;
      history.pushState({ portfolioCase: true, from: location.href }, '', getLink(card).hash);
    } else history.replaceState(history.state, '', getLink(card).hash);
    setCase(card);
  }
  function route() {
    const card = cards.find((c) => getLink(c).hash === location.hash);
    if (card) {
      if (card.hidden) {
        ranked = null;
        expanded = true;
        category = 'All';
        showCards(false);
      }
      setCase(card);
    } else if (viewer.open) viewer.close();
  }
  cards.forEach(
    (c) =>
      (getLink(c).onclick = (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
        e.preventDefault();
        openCase(c);
      }),
  );
  $('next-project').onclick = () => {
    const active = cards.filter((c) => !c.hidden);
    openCase(active[(active.indexOf(current) + 1) % active.length]);
    viewer.querySelector('.quit').focus({ preventScroll: true });
  };
  $('project-ask').onclick = () => {
    const id = getLink(current).dataset.project;
    viewer.close();
    window.askGuide({ project: id });
  };
  viewer.addEventListener('close', () => {
    if (viewer.open) return;
    visual.replaceChildren();
    if (location.hash.startsWith('#project/')) {
      history.replaceState(null, '', history.state?.from || '#projects');
    }
    if (!document.querySelector('dialog[open]') && previousFocus?.isConnected)
      previousFocus.focus({ preventScroll: true });
    previousFocus = null;
  });
  addEventListener('hashchange', route);
  all('dialog').forEach((box) => {
    box.querySelector('.quit').onclick = () => box.close();
    box.addEventListener('click', (e) => {
      if (e.target !== box) return;
      const b = box.getBoundingClientRect();
      if (e.clientX < b.left || e.clientY < b.top || e.clientX > b.right || e.clientY > b.bottom)
        box.close();
    });
  });
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      const text = document.createElement('textarea');
      text.value = value;
      text.style.cssText = 'position:fixed;left:0;top:0;opacity:0';
      const parent = document.querySelector('dialog[open]') || document.body;
      const restore = document.activeElement;
      parent.append(text);
      text.select();
      let done = false;
      try {
        done = document.execCommand('copy');
      } catch {}
      text.remove();
      restore?.focus({ preventScroll: true });
      return done;
    }
  }
  $('share').onclick = async () => {
    const ok = await copy(location.href);
    share.textContent = ok ? 'Link copied' : 'Select link below';
    $('share-fallback').hidden = ok;
    $('share-fallback').textContent = ok ? '' : location.href;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => (share.textContent = 'Copy link'), 2400);
  };
  const address = document.querySelector('.email-row a').textContent.trim();
  $('copy-email').onclick = async () => {
    $('copy-status').textContent = (await copy(address))
      ? 'Email copied'
      : 'Select the address above to copy it.';
    setTimeout(() => ($('copy-status').textContent = ''), 2500);
  };
  let stopGameAnalytics;
  function openGame() {
    const game = $('game');
    if (!game.open) {
      game.showModal();
      stopGameAnalytics?.();
    }
    $('star-sync').focus();
    if (!document.querySelector('script[data-game]')) {
      const s = document.createElement('script');
      s.src = 'scripts/stars.js';
      s.dataset.game = '';
      document.head.append(s);
      s.onerror = () => {
        s.remove();
        game.querySelector('p').textContent = 'Couldn’t load the game. Please reopen it to try again.';
      };
    }
  }
  all('.game-open').forEach((btn) => (btn.onclick = openGame));
  const form = document.querySelector('.inquiry'),
    report = $('outcome');
  const useNetlify = location.hostname.endsWith('.netlify.app');
  const submit = form.querySelector('button[type=submit]');
  if (!useNetlify) {
    submit.querySelector('span').textContent = 'Open email draft';
    $('method').textContent = 'Review and send from your email app.';
  }
  form.addEventListener('input', (e) => {
    if (e.target.required && ['name', 'message'].includes(e.target.name)) {
      e.target.setCustomValidity(e.target.value.trim() ? '' : 'Please fill in this field.');
    }
    report.hidden = true;
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    if (submit.disabled || data.get('website')) return;
    if (!useNetlify) {
      const subject = encodeURIComponent(data.get('subject') || 'Portfolio inquiry');
      const body = encodeURIComponent(
        data.get('message') + '\n\n' + data.get('name') + '\n' + data.get('email'),
      );
      report.textContent =
        'If your email app didn’t open, email ' + address + ' directly. Your draft is still here.';
      report.hidden = false;
      location.href = 'mailto:' + address + '?subject=' + subject + '&body=' + body;
      return;
    }
    submit.disabled = true;
    report.hidden = false;
    report.textContent = 'Sending…';
    const control = new AbortController(),
      timeout = setTimeout(() => control.abort(), 15000);
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(data),
        signal: control.signal,
      });
      if (!res.ok) throw Error('Submission failed');
      form.reset();
      $('draft').hidden = true;
      report.textContent = 'Thanks for getting in touch. I’ll reply by email.';
      dispatchEvent(new Event('sync:sent'));
    } catch {
      report.textContent =
        'I couldn’t confirm delivery. Your message is still here. Please try again or email ' +
        address +
        '.';
    } finally {
      clearTimeout(timeout);
      submit.disabled = false;
    }
  });
  window.portfolio = {
    rank,
    setTheme,
    openGame,
    openCase: (id) => openCase(cards.find((c) => getLink(c).dataset.project === id)),
  };
  // The game is lazy-loaded. Reset must also work before the first play.
  const privacy = $('privacy');
  $('privacy-choice').hidden = false;
  $('privacy-choice').onclick = () => privacy.showModal();
  $('privacy-title').textContent = 'Privacy & data';
  const resetArea = document.createElement('p');
  resetArea.style.borderTop = '1px solid var(--line)';
  resetArea.innerHTML = '<button type="button" class="text-btn">Reset Star Sync progress</button><span role="status"></span>';
  privacy.append(resetArea);
  const status = resetArea.lastElementChild;
  privacy.addEventListener('close', () => { status.textContent = ''; });
  resetArea.firstElementChild.onclick = () => {
    if (!confirm('Reset Star Sync on this browser? This permanently deletes taps, ascensions, badges, scores and progress. Sound and haptic settings will stay the same.')) return;
    try {
      for (const key of ['asaya_starsync_badges_v2', 'asaya_starsync_best', 'starsync_ascension_v1'])
        localStorage.removeItem(key);
      dispatchEvent(new Event('starsync:reset'));
      status.textContent = ' Progress reset.';
    } catch {
      status.textContent = ' Could not clear browser storage.';
    }
  };
  if (location.hostname !== 'asaya.netlify.app') {
    privacy.querySelector('p').hidden = true;
    $('analytics').closest('label').hidden = true;
  } else {
    const analytics = $('analytics');
    let enabled = false;
    try {
      enabled = localStorage.getItem('asaya.analytics') !== 'no';
    } catch {}
    const game = $('game');
    const projectId = 'zsyfiayj0n';
    let running = false, waitingForClose = false, pendingStop = null;
    // Keep the initial tag queue distinct from Clarity's own stopped state.
    function enqueue() {
      (enqueue.q = enqueue.q || []).push(arguments);
    }
    function startAnalytics() {
      if (!analytics.checked || running) return;
      if (game.open) {
        waitingForClose = true;
        return;
      }
      try {
        if (!window.clarity) {
          window.clarity = enqueue;
          const script = document.createElement('script');
          script.async = true;
          script.src = 'https://www.clarity.ms/tag/' + projectId;
          document.head.append(script);
        } else if (window.clarity === enqueue && pendingStop) {
          // A quick open/close before the tag loaded needs no restart.
          const index = enqueue.q.indexOf(pendingStop);
          if (index >= 0) enqueue.q.splice(index, 1);
        } else {
          window.clarity('start', { projectId });
        }
        pendingStop = null;
        running = true;
      } catch (_) {} // Optional analytics must never block the game.
    }
    function stopAnalytics() {
      if (!running || typeof window.clarity !== 'function') return;
      try {
        window.clarity('stop');
        if (window.clarity === enqueue) pendingStop = enqueue.q[enqueue.q.length - 1];
        running = false;
      } catch (_) {}
    }
    // Stop observers for the entire game rather than pausing the task queue.
    stopGameAnalytics = () => {
      if (!running) return;
      waitingForClose = true;
      stopAnalytics();
    };
    game.addEventListener('close', () => {
      if (game.open || !waitingForClose) return;
      waitingForClose = false;
      startAnalytics();
    });
    function disableAnalytics() {
      waitingForClose = false;
      try { window.clarity?.('consent', false); } catch (_) {}
      stopAnalytics();
    }
    analytics.checked = enabled;
    if (enabled) startAnalytics();
    analytics.addEventListener('change', () => {
      try {
        localStorage.setItem('asaya.analytics', analytics.checked ? 'yes' : 'no');
      } catch {}
      if (analytics.checked) startAnalytics();
      else disableAnalytics();
    });
    addEventListener('storage', (event) => {
      if (event.key === 'asaya.analytics' && event.newValue === 'no') {
        analytics.checked = false;
        disableAnalytics();
      }
    });
  }
  route();
})();
