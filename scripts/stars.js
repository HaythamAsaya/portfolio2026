/* Star Sync by Haytham Asaya. Loaded only when the game opens. */
(() => {
  const $0 = '#ffdf65',
    $1 = 'translate3d(0,0,0)',
    $2 = 'visibilitychange',
    $4 = 'METEOR SHOWER',
    $5 = 'canvas',
    $6 = 'source-over',
    $7 = '#c6ff3d';
  const B = document.getElementById('star-sync');
  if (!B) return;
  const game = B.closest('dialog');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shake = !RM || matchMedia('(pointer: fine)').matches;
  const aG = matchMedia('(pointer:coarse)').matches;
  const W = [
    ['UI/UX Design', 'Web Apps', 'Motion', 'Branding', 'Graphic Design', 'Strategy'],
    ["Let's create", 'Bold ideas', 'Pixel perfect', 'Fast & clean'],
  ];
  const K = RM ? 0.6 : 1,
    ba = 78 * K,
    cP = 215 * K,
    cn = 9;
  const bB = 100,
    bb = 0.5,
    br = 3;
  const cc = [$7, '#00c2ff', '#ff4fd8', '#7b5cff'];
  const cd = ['#3a5f0b', '#0077b6', '#c41e8a', '#5a38e8'];
  const bg = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
  const bC = [
    { streak: 14, id: 'spark', label: '★ SPARK' },
    { streak: 34, id: 'prism', label: '★ PRISM' },
    { streak: 63, id: 'supernova', label: '★ SUPERNOVA' },
    { streak: 100, id: 'eternal', label: '★ ETERNAL' },
  ];
  const KEY = 'asaya_starsync_badges_v2',
    aR = 'asaya_starsync_best';
  let H = new Set(),
    bD = 0;
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(s)) s.forEach((x) => H.add(x));
  } catch (_) {}
  try {
    bD = +localStorage.getItem(aR) || 0;
  } catch (_) {}
  let badgesDirty = false;
  function remember(id) {
    if (H.has(id)) return false;
    H.add(id);
    badgesDirty = true;
    queueSave();
    return true;
  }
  B.innerHTML =
    '<canvas class="fx" aria-hidden="true"></canvas><div class="hud"><div class="ss-score"><span class="t">Taps</span><b>0</b></div><div class="ss-progress"><div class="ss-meta"><span class="bdg"></span></div><span class="meter" role="progressbar" aria-label="Ascension progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="ss-loss" aria-hidden="true"></span><i><span class="ss-glint"></span></i></span></div><div class="ss-rank"><span class="t">Ascension</span><span class="ss-level">1</span></div></div><div class="ss-celebration" role="status" aria-live="polite"><small></small><strong></strong><span></span><span class="ss-continue">Tap to continue</span></div>';
  // The upper layer is sampled with the ribbons. The lower layer can
  // keep its last frame while the ring, links and score continue moving.
  function layer(element) {
    if (typeof element.transferControlToOffscreen === 'function') {
      try {
        const surface = element.transferControlToOffscreen();
        const context = surface.getContext('2d');
        if (context) return {element, context};
      } catch (_) {}
      const copy = element.cloneNode(false);
      element.replaceWith(copy);
      element = copy;
    }
    return {element, context:element.getContext('2d')};
  }
  const {element:cvs, context:ctx} = layer(B.querySelector('canvas.fx'));
  const back = document.createElement('canvas');
  back.className = 'fx';
  back.setAttribute('aria-hidden', 'true');
  cvs.before(back);
  const {element:burstCanvas, context:burstCtx} = layer(back);
  const hud = B.querySelector('.hud'),
    sc = hud.querySelector('b'),
    bar = hud.querySelector('i'),
    aS = hud.querySelector('.bdg'),
    meter = hud.querySelector('.meter'),
    loss = meter.firstElementChild,
    level = hud.querySelector('.ss-level');
  // Keep the frequently changing HUD layers separate from the tracks.
  cvs.style.willChange = 'transform';
  hud.style.contain = 'layout style';
  hud.style.willChange = sc.style.willChange = bar.firstElementChild.style.willChange = 'transform';
  const I = [
    { name: 'Classic', color: $7, window: 1, rate: 1, gain: 1 },
    { name: 'Rush', color: '#ff9f43', window: 1, rate: 1.6, gain: 2 },
    { name: 'Gravity', color: '#a99aff', window: 1.5, rate: 0.8, gain: 0.85 },
    { name: 'Corruption', color: '#ff4567', window: 0.95, rate: 1.5, gain: 1 },
    { name: '×2', color: $0, window: 1, rate: 1, gain: 1 },
    { name: 'Phantom', color: '#e7d4ff', window: 2.5, rate: 1, gain: 1 },
    { name: 'Reverse', color: '#00c2ff', window: 1, rate: 1, gain: 1.25 },
  ];
  let M = 0,
    reverseFlip = false,
    aw = 1,
    aI = 4,
    bs = 0,
    bt = 0,
    ao = 0,
    z = 0,
    bh = 0,
    aT = 20 + Math.floor(Math.random() * 12),
    ab = 0,
    meteorTaps = 0,
    meteorCooldown = 0,
    tapProgress = 0,
    celebration = 0,
    celebrationAge = 0,
    celebrationBurst = 0;
  const ax = { mystery:'?', purity:'○' };
  const co = ['★', 'ϟ', '☆', '✖', '✷', '✵', '⇄'];
  let O = 'core', offerId = -1, offerEntered = false, offerDir = 0;
  // Logical IDs refer to one repeating half of a track. Odd IDs are
  // permanent glyphs, even IDs are temporary Meteor Shower targets.
  let relayRow = -1, relayId = -1, charge = 0, chain = 0, rescueX = -1, nextRescue = 0;
  const relaySprites = [];
  // The carrier changes on contact. Its single visible ring follows the
  // moving destination, including when a quick second pass redirects it.
  let passStart = -Infinity, passDuration = 120, fromX = 0, fromY = 0;
  let ringX = 0, ringY = 0;
  function locateRing() {
    const row = l[relayRow];
    ringX = position(row, relayId);
    ringY = row.y + row.center;
    const t = (clock - passStart) / passDuration;
    if (t >= 1) return;
    const remaining = (1 - t) * (1 - t) * (1 + 2 * t);
    ringX += (fromX - ringX) * remaining;
    ringY += (fromY - ringY) * remaining;
  }
  function launchRing() {
    if (RM) return;
    locateRing();
    fromX = ringX;
    fromY = ringY;
    passStart = clock;
    passDuration = Math.max(84, Math.min(132, 620 * fs / Math.max(1, vis)));
  }
  const cyan = '#39edff', relayInk = () => V() ? '#006d86' : cyan;
  // Draw without replacement. Exclude the last offer across bag boundaries.
  const powers = [1, 2, 3, 4, 5, 6, 'mystery', 'purity'];
  let remaining = 0;
  function af() {
    if (!remaining) {
      remaining = powers.length;
      const last = powers.indexOf(O === 'core' ? aw : O);
      [powers[0], powers[last]] = [powers[last], powers[0]];
    }
    const start = remaining === powers.length ? 1 : 0;
    const i = start + Math.floor(Math.random() * (remaining - start));
    const a = powers[i];
    powers[i] = powers[--remaining];
    powers[remaining] = a;
    O = typeof a === 'number' ? 'core' : a;
    if (O === 'core') aw = a;
    aI = bs + 4;
    offerId = -1;
    offerEntered = false;
    D();
  }
  function direction(row) {
    return reverseFlip ? -l[row].dir : l[row].dir;
  }
  // Arm one glyph outside the viewport. Keep it through a reversal if it
  // has entered. The outgoing copy must clear the edge before retirement.
  function moveOffer() {
    const row = l[1], dir = direction(1), pad = fs * 0.65;
    if (!row.half) return;
    if (offerId >= 0) {
      const x = position(row, offerId);
      const visible = x <= F + pad || x >= row.half - pad;
      if (visible) offerEntered = true;
      else if (offerEntered) {
        af();
        return;
      } else if (offerDir !== dir || z > 0 || ao) {
        offerId = -1;
        D();
      }
    }
    if (offerId >= 0 || bs < aI || z > 0 || ao) return;
    let nearest = Infinity;
    for (let id = 1; id < row.allStars.length / 2; id += 2) {
      const x = position(row, id);
      if (x <= F + pad || x >= row.half - pad) continue;
      const distance = dir > 0 ? row.half - x : x - F;
      if (distance < nearest) {
        nearest = distance;
        offerId = id;
      }
    }
    if (offerId >= 0) {
      offerDir = dir;
      offerEntered = false;
      D();
    }
  }
  let flipIn = 0;
  function aJ(p) {
    flipIn = p === 3 ? 5 + Math.random() * 5 : 0;
    B.classList.remove('ss-warning');
    reverseFlip = p === 6 ? !reverseFlip : false;
    M = p;
    ab = p === 4 ? 7 : p === 5 ? 10 : 0;
    bt = p === 4 ? 1 : 0;
    ao = p === 5 ? 1 : 0;
    if (ao) prepareCountdown();
    bh = 0;
    S = Q();
    B.classList.toggle('nova', !!bt);
    B.classList.toggle('phantom', !!ao);
    B.classList.remove('phantom-ending');
    if (!z && countdown) clearTimer();
    hud.classList.toggle('corrupted', p === 3);
    D();
  }
  // Cache one text sprite per count, using the same renderer as PERFECT.
  let countdown = 0, countdownText, fading = false;
  function ending(kind, seconds) {
    const n = Math.ceil(seconds);
    // Keep the original star fade windows independent of the three beats.
    if (!fading && seconds <= (kind === 'meteor' ? 2 : 2.5)) {
      B.classList.add(kind + '-ending');
      fading = true;
    }
    if (countdown === n) return;
    if (!countdown) {
      for (const label of av) clearCentre(label);
    }
    countdown = n;
    countdownText = G(String(n), kind === 'meteor' ? gold() : (V() ? '#7045a6' : '#e7d4ff'), 22);
  }
  function clearCentre(label) {
    if (Math.abs(label.x - F / 2) < (18 + label.sp.w / 2) * labelScale && Math.abs(label.y - aN) < 25 * labelScale)
      label.y = aN - 26 * labelScale;
  }
  function clearTimer() {
    countdown = 0;
    fading = false;
    countdownText = null;
  }
  function aU(a) {
    if (celebration > 0) {
      celebrationAge += a;
      if (!RM && celebrationBurst < 2 && celebrationAge > (celebrationBurst + 1) * 0.65) {
        celebrationBurst++;
        celebrateBurst(celebrationBurst);
      }
      return;
    }
    if (z <= 0 && meteorCooldown > 0) meteorCooldown = Math.max(0, meteorCooldown - a);
    moveOffer();
    if (ab > 0) {
      ab -= a;
      if (ao && ab <= 3 && ab > 0) ending('phantom', ab);
      if (ab <= 0) aJ(0);
    }
    if (M === 3) {
      flipIn -= a;
      if (flipIn <= 0) {
        reverseFlip = !reverseFlip;
        flipIn = 5 + Math.random() * 5;
        B.classList.remove('ss-warning');
      } else if (flipIn <= 1.5 && !B.classList.contains('ss-warning')) {
        B.classList.add('ss-warning');
      }
      bh += a;
      if (bh >= 1) {
        bh -= 1;
        T = Math.max(0, T - Math.min(6, 1 + Math.floor(ac / 10)));
        queueSave();
      }
    }
    if (z > 0) {
      z -= a;
      if (z <= 3 && z > 0) ending('meteor', z);
      if (z <= 0) {
        z = 0;
        meteorCooldown = 25;
        bd(!1);
      }
    }
  }
  function aV(j) {
    return offerId >= 0 && slot(l[1], j) === offerId ? O : '';
  }
  function bd(a) {
    B.classList.toggle('meteor', a);
    B.classList.remove('meteor-ending');
    if (!a && countdown) clearTimer();
    for (const r of l) r.stars = a ? r.allStars : r.baseStars;
    if (!a && relayRow >= 0 && !(relayId & 1)) rescueRelay(position(l[relayRow], relayId));
    D();
  }
  let ay = 0,
    S = ba,
    vis = ba,
    medals = 0, qualified = 0,
    taps = 0,
    attempts = 0,
    hits = 0,
    mastery = 0,
    T = 0,
    A = 0,
    best = 0,
    cp = 0, clock = 0, cadence = 1 / 60,
    raf = 0,
    bJ = null;
  const cA = 'starsync_ascension_v1';
  let ac = 0, skyId = 0, tone = 0;
  try {
    const bj = JSON.parse(localStorage.getItem(cA) || 'null');
    if (bj) {
      const cycle = Math.floor(Number(bj.cycle));
      if (Number.isSafeInteger(cycle) && cycle >= 0) ac = cycle;
      skyId = Number.isInteger(bj.skyId) && bj.skyId >= 0 && bj.skyId <= 6 ? bj.skyId : ac % 6;
      tone = Number.isInteger(bj.tone) && bj.tone >= 0 && bj.tone <= 6 ? bj.tone : ac % 7;
      medals = bj.medals & 1023;
      qualified = bj.qualified & 48;
      if (Number.isSafeInteger(bj.taps) && bj.taps > 0) taps = bj.taps;
      if (
        Number.isSafeInteger(bj.attempts) &&
        Number.isSafeInteger(bj.hits) &&
        bj.attempts >= bj.hits &&
        bj.hits >= 0
      ) {
        attempts = bj.attempts;
        hits = bj.hits;
        mastery = Number(bj.mastery) || 0;
      }
      T = Math.max(0, Math.floor(Number(bj.score) || 0));
      const progress = Number(bj.prog);
      ay = progress >= 0 && progress < 100 ? progress : 0;
    }
  } catch (_) {}
  const ranks = [
    ['DISCOVERY', 'I', 1],
    ['MASTERY', 'II', 5],
    ['TRANSCENDENCE', 'III', 10],
    ['CELESTIAL', 'IV', 20],
    ['INFINITE', 'V', 30],
    ['SINGULARITY', 'VI', 50],
  ];
  function rank(n = ac + 1) {
    for (let i = ranks.length - 1; i > 0; i--) if (n >= ranks[i][2]) return ranks[i];
    return ranks[0];
  }
  // Share one immutable set of difficulty values throughout an ascension.
  let difficultyCache;
  function difficulty() {
    if (difficultyCache?.cycle !== ac) {
      difficultyCache = {
        cycle: ac,
        points: Math.round(100 + 12 * Math.pow(ac, 0.8)),
        tolerance: 1 - Math.min(0.25, 0.05 * Math.log2(1 + ac)),
        speed: 1 + Math.min(0.52, 0.08 * Math.min(ac, 4) + 0.04 * Math.log2(1 + Math.max(0, ac - 4))),
      };
    }
    return difficultyCache;
  }
  let cleared = false, savedState, savedBest = bD;
  function E() {
    if (cleared) return;
    try {
      const state = JSON.stringify({ cycle: ac, skyId, tone, score: T, prog: ay, taps, attempts, hits, mastery, medals, qualified });
      if (state === savedState) return;
      localStorage.setItem(cA, state);
      savedState = state;
    } catch (_) {}
  }
  let ar = !1,
    q = RM ? 0.5 : 1,
    busyUntil = 0,
    nextBurst = 0,
    lastBurst = -Infinity,
    cq = !1,
    aL = 0,
    pn = 0;
  let labelScale = 1;
  // 390px mobile viewport in V4.8: a 365-unit field, 28px type and
  // a 49-unit star cell. Freeze word advances, including their padding,
  // so platform font metrics cannot change a match or a meteor slot.
  const F = 365, fs = 28, bk = 24 * 1.3;
  const wordWidths = [
    [181.921875,143.28125,96.96875,124.28125,205.25,117.28125],
    [157.921875,142.609375,169.09375,161.921875]
  ];
  let fieldScale = 1,
    aM = 0,
    bN = 40,
    dpr = 1,
    sx = 1,
    sy = 1,
    aN = 0;
  const V = () => document.documentElement.dataset.theme === 'light';
  // Save the look and sound of this ascension across reloads.
  const skies = [
    [cc, cd],
    [['#c3a2ff','#9281ff','#ebdfff','#aabfff'], ['#7045a6','#5745b4','#764587','#38589f']],
    [['#ffbd55','#ff8552','#ffde86','#ff9678'], ['#985400','#a03910','#825800','#ad4130']],
    [['#52f0d2','#54cbff','#8dffbb','#83e7ff'], ['#007562','#006fa6','#247045','#126887']],
    [['#ff79bd','#ff9991','#f09bff','#ff609c'], ['#b42770','#a63c3c','#932aa3','#ae2653']],
    [['#ffffff','#b8c5df','#e3edf8','#a7b3cd'], ['#222636','#475974','#344052','#384e65']],
    [['#ffdf76','#64f9eb','#ffa3e4','#bfafff'], ['#916000','#007268','#af247e','#6349a4']],
  ];
  let sky, pitch;
  const PAL = () => (ao ? skies[0] : sky)[V() ? 1 : 0];
  function nextSky() {
    // No adjacent repeats. A rare sky can follow any regular one.
    skyId = skyId === 6 ? Math.floor(Math.random() * 6)
      : Math.random() < 1 / 12 ? 6 : (skyId + 1 + Math.floor(Math.random() * 5)) % 6;
    tone = (tone + 1 + Math.floor(Math.random() * 6)) % 7;
    setSky();
  }
  function setSky() {
    const rare = skyId === 6;
    sky = skies[skyId];
    pitch = rare ? 1.25 : [1, 0.944, 1.122, 1.059, 0.891, 1.189, 0.841][tone];
    B.classList.toggle('prismatic', rare);
    const palette = sky[V() ? 1 : 0];
    for (let i = 0; i < 4; i++) B.style.setProperty('--star' + i, palette[i]);
  }
  setSky();
  const lightModes = ['#3a5f0b', '#a14a00', '#5940b0', '#b51e40', '#926000', '#7045a6', '#00628a'];
  const modeColor = (n) => (V() ? lightModes[n] : I[n].color);
  const specialColor = (d) =>
    d === 'purity' ? (V() ? '#39483e' : '#ffffff') : V() ? '#65665d' : '#bdbdbd';
  const gold = () => (V() ? '#926000' : $0);
  const at = (streak = A) => (M ? modeColor(M) : PAL()[Math.floor(streak / 3) % 4]);
  const cr = () => (V() ? '#d92648' : '#ff4f6d');
  const bX = () => (V() ? '#5f5f5c' : '#8a8a88');
  // Preferences live outside the resettable progress record.
  let output;
  const closeButton = game.querySelector('.quit');
  const controls = document.createElement('div');
  controls.className = 'ss-controls';
  closeButton.before(controls);
  controls.append(closeButton);
  function toggle(key, label, icon, change) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'round';
    button.setAttribute('aria-label', label);
    button.innerHTML =
      '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      icon +
      '<path d="M3 3L21 21"/></svg>';
    controls.insertBefore(button, closeButton);
    let enabled = true;
    try {
      enabled = localStorage.getItem(key) !== 'off';
    } catch {}
    function draw() {
      button.setAttribute('aria-pressed', String(enabled));
      button.title = (enabled ? 'Turn off ' : 'Turn on ') + label.toLowerCase();
      button.querySelector('path:last-child').style.display = enabled ? 'none' : '';
    }
    draw();
    button.onclick = (e) => {
      enabled = !enabled;
      draw();
      try {
        localStorage.setItem(key, enabled ? 'on' : 'off');
      } catch {}
      change(enabled, e);
      if (e.detail) B.focus({ preventScroll: true });
    };
    return () => enabled;
  }
  const sound = toggle(
    'starsync.sound',
    'Sound',
    '<path d="M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6M19 6q6 6 0 12"/>',
    (enabled, e) => {
      if (enabled) {
        prepareAudio();
        unlockAudio(e);
      }
      if (output) output.gain.value = enabled ? 1 : 0;
    },
  );
  const haptics =
    aG &&
    typeof navigator.vibrate === 'function' &&
    toggle(
      'starsync.haptics',
      'Haptics',
      '<rect x="7" y="4" width="10" height="16" rx="2"/><path d="M4 8v8M1 10v4M20 8v8M23 10v4"/>',
      () => {},
    );
  const aO = (a) => {
    if (haptics && haptics())
      try {
        navigator.vibrate && navigator.vibrate(a);
      } catch (_) {}
  };
  function bO() {
    return sound() && bJ?.state === 'running' ? bJ : null;
  }
  // Prepare silently outside the input path; browsers may require a trusted gesture to resume.
  let audioPending = false;
  function prepareAudio() {
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!sound() || !C || bJ) return;
      bJ = new C();
      output = bJ.createGain();
      output.connect(bJ.destination);
      aW(bJ, 'sine', bg[0], bJ.currentTime, 0.00001, 0.03);
    } catch (_) {}
  }
  function unlockAudio(e) {
    if (!sound() || !e.isTrusted || !bJ || bJ.state === 'running' || bJ.state === 'closed' || audioPending)
      return;
    audioPending = true;
    try {
      bJ.resume()
        .catch(() => {})
        .finally(() => {
          audioPending = false;
        });
    } catch (_) {
      audioPending = false;
    }
  }

  function aW(a, d, f, b, g, c) {
    const o = a.createOscillator(),
      n = a.createGain();
    o.type = d;
    o.frequency.setValueAtTime(f, b);
    n.gain.setValueAtTime(0.001, b);
    n.gain.linearRampToValueAtTime(g, b + 0.015);
    n.gain.exponentialRampToValueAtTime(0.0008, b + c);
    o.connect(n);
    n.connect(output);
    o.start(b);
    o.stop(b + c + 0.02);
    return o;
  }
  function bl(b, c, d) {
    if (!bO()) return;
    requestAnimationFrame(() => setTimeout(() => playHit(b, c, d), 0));
  }
  function playHit(b, c, d) {
    const a = bO();
    if (!a) return;
    try {
      const t = a.currentTime;
      if (c) {
        aW(a, 'triangle', 140, t, 0.032, 0.17).frequency.exponentialRampToValueAtTime(98, t + 0.15);
        return;
      }
      const f = pitch * bg[Math.min(b, bg.length - 1)];
      aW(a, 'sine', f, t, 0.055, 0.22);
      if (d) aW(a, 'sine', f * 2, t, 0.022, 0.3);
    } catch (_) {}
  }
  const colors = ['#e89969', '#cbeaff', '#ffce63', '#9d8aff', '#73ebca', '#f590c6', '#83e8ff', '#97ec97', '#ff956f', '#ffe793'];
  const shapes = [
    'M20 2L36 10V28L20 42L4 28V10Z',
    'M20 1L39 20L20 41L1 20Z',
    'M20 1L37 7L35 28L20 42L5 28L3 7Z',
    'M12 2H28L38 13V27L20 42L2 27V13Z',
    'M20 1L27 7L37 8L36 19L39 26L30 31L20 42L10 31L1 26L4 19L3 8L13 7Z',
    'M20 1L28 10L39 6L34 29L20 42L6 29L1 6L12 10Z',
    'M20 1L37 13L33 32L20 42L7 32L3 13Z',
    'M6 3H34L39 18L32 32L20 42L8 32L1 18Z',
    'M20 1L29 6H38L35 25L27 36L20 42L13 36L5 25L2 6H11Z',
    'M20 1L27 7L38 4L36 15L40 21L33 31L20 43L7 31L0 21L4 15L2 4L13 7Z',
  ];
  const symbols = [
    'M20 9L22 16L29 18L22 20L20 27L18 20L11 18L18 16Z',
    'M20 10L29 24L20 20L11 24Z',
    'M20 7L23 14L31 15L25 20L27 28L20 24L13 28L15 20L9 15L17 14Z',
    'M20 7L23 15L31 10L26 18L31 24L23 22L20 29L17 22L9 24L14 18L9 10L17 15Z',
    'M20 7L24 15L31 18L24 21L20 29L16 21L9 18L16 15Z',
    'M9 13L16 18L20 9L24 18L31 13L28 24H12Z',
    'M20 8L29 18L20 28L11 18ZM20 13L15 18L20 23L25 18Z',
    'M10 15L20 8L30 15V20L20 13L10 20ZM10 23L20 16L30 23V28L20 21L10 28Z',
    'M20 6L23 13L30 14L25 19L26 25L20 21L14 25L15 19L10 14L17 13ZM6 10L11 13L9 17ZM34 10L29 13L31 17Z',
    'M20 5L22 10L27 11L23 14L24 19L20 16L16 19L17 14L13 11L18 10ZM7 13L14 21L20 18L26 21L33 13L29 27H11Z',
  ];
  function pin(i, id) {
    const c = colors[i],
      s = shapes[i];
    return `<svg viewBox="0 0 40 44"><defs><linearGradient id="m${id}" x2=".45" y2="1"><stop stop-color="#fff"/><stop offset=".26" stop-color="${c}"/><stop offset=".55" stop-color="${c}" stop-opacity=".53"/><stop offset=".72" stop-color="${c}"/><stop offset="1" stop-color="#51391e"/></linearGradient></defs><path fill="#141317" d="${s}"/><path fill="url(#m${id})" d="${s}"/><path transform="translate(2.4 2.4) scale(.88)" fill="#12131a" d="${s}"/><path transform="translate(4 4) scale(.8)" stroke="${c}" stroke-width=".7" fill="${c}" fill-opacity=".12" d="${s}"/><path d="${symbols[i]}" fill="url(#m${id})"/><path d="M14 29l6 4 6-4" fill="none" stroke="${c}" stroke-width="1.3"/></svg>`;
  }
  // The original six bit positions stay stable across upgrades.
  const awards = [
    ['Star Cadet', 500],
    ['Star Pilot', 3000],
    ['Star Commander', 15000],
    ['Star Admiral', 30000],
    ['Stellar Master', '90% accuracy · 10,000+ attempts'],
    ['Cosmic Legend', 'Ascension 100'],
    ['Star Scout', 1500],
    ['Star Captain', 7500],
    ['Star General', 60000],
    ['Galactic Emperor', 100000],
  ];
  const order = [0, 6, 1, 7, 2, 3, 8, 9, 4, 5];
  const tapRanks = order.length - 2;
  const goalText = (i) => {
    const goal = awards[i][1];
    return typeof goal === 'number' ? goal.toLocaleString('en-US') + ' taps' : goal;
  };
  let tier = 0, stars, lastFill = -1;
  // Both the display and the unlock use this one value. Never round up.
  function progress() {
    if (tier === tapRanks) return 1000;
    const start = tier ? awards[order[tier - 1]][1] : 0;
    const end = awards[order[tier]][1];
    return Math.max(0, Math.min(1000, Math.floor(1000 * (taps - start) / (end - start))));
  }
  function rate() {
    const fill = showing ? 1000 : progress();
    if (stars && fill !== lastFill) {
      lastFill = fill;
      stars.style.setProperty('--fill', fill / 10 + '%');
      stars.setAttribute('aria-valuenow', String(fill / 10));
    }
    return fill;
  }
  const instructions = game.querySelector('p');
  const hint = 'Tap or press Space when two stars line up.';
  B.setAttribute('aria-label', hint);
  const reveal = document.createElement('div');
  reveal.className = 'ss-award';
  reveal.setAttribute('role', 'status');
  reveal.hidden = true;
  game.append(reveal);
  let showing = false,
    glowTimer,
    finishTimer,
    flight;
  const pending = [];
  // The book exists only while browsing. It reads the same medal bits and
  // thresholds as the award sequence, including the four-star gate.
  let book = null, paused = [];
  const playArea = [game.querySelector('.modal-head'), instructions, B];
  const earned = i => !!(medals & (1 << i));
  const number = new Intl.NumberFormat('en-US').format;
  const lockIcon = '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="7" width="10" height="8" rx="2"/><path d="M5 7V5a3 3 0 016 0v2"/></svg>';
  function openBook() {
    if (book || showing || !game.open) return;
    finishAward(true);
    sampleRows();
    stopFrames();
    paused = (B.getAnimations?.({subtree:true}) || []).filter(a => a.playState === 'running');
    for (const a of paused) a.pause();
    for (const part of playArea) part.inert = true;
    book = document.createElement('section');
    book.className = 'ss-book';
    book.innerHTML = `
      <div class="ss-book-head">
        <button type="button" class="ss-return" aria-label="Back to game" title="Back to game">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M9 3l-7 7 7 7M2 10h16"/></svg>
        </button>
        <h2 id="ss-book-title">Badge book</h2>
        <span><b>${order.filter(earned).length}</b> / ${order.length} collected</span>
      </div>
      <div class="ss-showcase" aria-live="polite" aria-atomic="true"></div>
      <div class="ss-shelf" role="group" aria-label="Choose a badge">${order.map(i =>
        `<button type="button" aria-label="${awards[i][0]}, ${earned(i) ? 'collected' : 'locked'}">
          ${pin(i, 'shelf' + i)}${earned(i) ? '' : lockIcon}
        </button>`).join('')}</div>`;
    const detail = book.querySelector('.ss-showcase');
    const slots = book.querySelectorAll('.ss-shelf button');
    function select(i) {
      const owned = earned(i), ready = !!(qualified & (1 << i));
      const [name, goal] = awards[i];
      let note = '';
      if (owned && i === order[tier - 1] && tier < tapRanks) {
        const [next, limit] = awards[order[tier]];
        if (limit > taps) note = next + ' in ' + number(limit - taps) + ' taps';
      }
      if (!owned) {
        if (typeof goal === 'number') note = number(Math.max(0, goal - taps)) + ' taps to go';
        else if (ready) note = tier < tapRanks ? 'Unlocks at ' + goalText(order[tier]) : 'Ready to unlock';
        else if (i === 4) note = (attempts ? (100 * hits / attempts).toFixed(1) + '% accuracy · ' : '') + number(attempts) + ' attempts';
        else note = 'Current ascension ' + number(ac + 1);
      }
      const status = owned ? 'Collected' : ready ? 'Qualified' : i === order[tier] ? 'Next rank' : 'Locked';
      const target = typeof goal === 'number'
        ? (owned ? 'Reached ' : number(taps) + ' / ') + goalText(i)
        : goalText(i);
      book.style.setProperty('--gem', colors[i]);
      slots.forEach((slot, j) => slot.setAttribute('aria-pressed', order[j] === i));
      detail.innerHTML = `
        <div class="ss-orbit${owned ? '' : ' ss-locked'}" aria-hidden="true">
          <span>✦</span>${pin(i, 'hero' + i)}<span>✦</span>
        </div>
        <small>${owned ? '✓' : lockIcon} ${status}</small>
        <h3>${name}</h3>
        <div>${target}</div>
        <div class="ss-note">${note}</div>`;
    }
    slots.forEach((slot, j) => {
      slot.onclick = () => select(order[j]);
      slot.onkeydown = e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const next = slots[(j + (e.key === 'ArrowLeft' ? -1 : 1) + slots.length) % slots.length];
        next.focus();
        next.click();
      };
    });
    select(tier ? order[tier - 1] : order.find(earned));
    game.classList.add('ss-reading');
    game.setAttribute('aria-labelledby', 'ss-book-title');
    game.append(book);
    game.scrollTop = 0;
    const back = book.querySelector('.ss-return');
    back.onclick = () => closeBook(true);
    back.focus({ preventScroll:true });
  }
  function closeBook(resume) {
    if (!book) return;
    book.remove();
    book = null;
    game.classList.remove('ss-reading');
    game.setAttribute('aria-labelledby', 'game-title');
    for (const part of playArea) part.inert = false;
    for (const a of paused) if (a.playState === 'paused') a.play();
    paused = [];
    if (resume && game.open) focusGame();
  }
  game.addEventListener('cancel', e => {
    if (book) {
      e.preventDefault();
      closeBook(true);
    }
  });
  game.addEventListener('close', () => closeBook(false));
  function displayPins() {
    lastFill = -1;
    instructions.classList.add('ss-pins');
    const pins = order.filter(i => (medals & (1 << i)) && !pending.includes(i)).map(i => {
      const label = awards[i][0] + ' · ' + goalText(i);
      return `<span role="img" aria-label="${label}" title="${label}" data-pin="${i}">${pin(i, 'pin' + i)}</span>`;
    }).join('');
    if (!pins) {
      instructions.textContent = hint;
      stars = null;
      return;
    }
    const name = tier ? awards[order[tier - 1]][0] : '';
    instructions.innerHTML = '<span class="ss-collection">' + pins + '</span>' +
      `<span class="ss-rating">${name}<span class="ss-stars" role="progressbar" aria-label="Tap progress">★★★★</span></span>`;
    const browse = document.createElement('button');
    browse.className = 'ss-browse';
    browse.type = 'button';
    browse.style.setProperty('--count', instructions.firstElementChild.childElementCount);
    browse.title = 'Open badge book';
    browse.setAttribute('aria-label', browse.title);
    browse.onclick = openBook;
    instructions.append(browse);
    stars = instructions.querySelector('.ss-stars');
    rate();
  }
  function earn() {
    // Qualifying for a special medal is permanent, even if accuracy later dips.
    const before = qualified;
    if (attempts >= 10000 && hits * 10 >= attempts * 9) qualified |= 16;
    if (ac >= 99) qualified |= 32;
    if (before !== qualified) E();
    if (book || showing || glowTimer || finishTimer || !game.open) return;
    if (rate() !== 1000 || celebration || document.hidden) return;
    if (tier === tapRanks && !(qualified & ~medals)) return;
    stars?.classList.add('ss-full');
    // Keep the award locked until the completed bar has actually been painted.
    glowTimer = requestAnimationFrame(() => {
      glowTimer = null;
      if (!game.open || document.hidden) return;
      finishTimer = setTimeout(unlock, 550);
    });
  }
  function unlock() {
    finishTimer = null;
    stars?.classList.remove('ss-full');
    if (!game.open || document.hidden || celebration || progress() !== 1000) return;
    if (tier < tapRanks) pending.push(order[tier++]);
    for (const i of [4, 5]) if ((qualified & ~medals) & (1 << i)) pending.push(i);
    for (const i of pending) medals |= 1 << i;
    E();
    announce();
  }
  function announce() {
    const i = pending.shift(),
      name = awards[i][0],
      goal = goalText(i);
    showing = true;
    displayPins();
    stopFrames();
    const slot = instructions.querySelector('[data-pin="' + i + '"]');
    slot.style.visibility = 'hidden';
    reveal.innerHTML =
      pin(i, 'award') + '<strong>' + name + '</strong><small>' + goal + ' · Badge unlocked</small>';
    reveal.hidden = false;
    B.classList.add('awarding');
    const icon = reveal.firstElementChild;
    const from = icon.getBoundingClientRect(),
      to = slot.getBoundingClientRect();
    const dx = to.left + to.width / 2 - from.left - from.width / 2;
    const dy = to.top + to.height / 2 - from.top - from.height / 2;
    if (!RM)
      flight = icon.animate(
        [
          { opacity: 0, transform: 'scale(.65)' },
          { opacity: 1, transform: 'none', offset: 0.17 },
          { opacity: 1, transform: 'none', offset: 0.72 },
          {
            opacity: 1,
            transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + to.width / from.width + ')',
          },
        ],
        { duration: 1950, easing: 'ease-in-out', fill: 'forwards' },
      );
    finishTimer = setTimeout(() => finishAward(false), 1950);
  }
  function finishAward(cancel) {
    clearTimeout(finishTimer);
    finishTimer = null;
    if (cancel) {
      cancelAnimationFrame(glowTimer);
      glowTimer = null;
      stars?.classList.remove('ss-full');
      pending.length = 0;
    }
    if (!showing) return;
    flight?.cancel();
    reveal.hidden = true;
    reveal.replaceChildren();
    B.classList.remove('awarding');
    showing = false;
    if (pending.length) return announce();
    displayPins();
    cu();
    if (!cancel) earn();
  }
  game.addEventListener('close', () => finishAward(true));
  // Restore ranks from earned medals. A full but interrupted bar must still glow.
  for (let i = 0; i < tapRanks; i++) if (medals & (1 << order[i])) tier = i + 1;
  for (let i = 0; i < tier; i++) medals |= 1 << order[i];
  displayPins();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !showing) finishAward(true);
    else if (!document.hidden && game.open) earn();
  });

  const l = [0, 1].map((k) => {
    const b = document.createElement('div');
    b.className = 'row r' + k;
    const c = document.createElement('div');
    c.className = 'track';
    b.append(c);
    B.append(b);
    const d = W[k].map((w) => `<span>${w}</span><em><i aria-hidden="true"></i>★</em>`).join('');
    // Match the reference loop length, including the two lower phrases.
    const copies = k ? 2 : 1;
    c.innerHTML = d.repeat(copies * 2);
    const allStars = [], baseStars = [], widths = [];
    let left = 0;
    for (let i = 0; i < c.childElementCount; i++) {
      const width = i % 2 ? 49 : wordWidths[k][(i >> 1) % W[k].length];
      widths.push(width);
      allStars.push(left + width / 2);
      if (i % 2) baseStars.push(left + width / 2);
      left += width;
    }
    // One fade surface per ribbon. The original glyphs still define hit positions.
    const ghosts = document.createElement('div');
    ghosts.className = 'ss-ghosts';
    ghosts.setAttribute('aria-hidden', 'true');
    ghosts.innerHTML = '<b>★</b>'.repeat(c.childElementCount / 2);
    c.append(ghosts);
    const half = left / 2;
    return {row:b, tr:c, ghosts, dir:k ? 1 : -1, widths, baseStars, allStars,
      stars:baseStars, half, origin:0, offset:k ? -half : 0, scale:1};
  });
  // Bring the moving text closer to each panel color without changing star or HUD colors.
  function ribbonContrast() {
    l[0].tr.style.setProperty('--m', V() ? '#656b63' : '#959699');
    l[1].tr.style.setProperty('--fg', V() ? '#383a36' : '#d1d1cf');
  }
  ribbonContrast();
  // Keep scoring and FX on the rendered timeline.
  function place(r, offset) {
    if (offset > 0) offset -= r.half;
    else if (offset < -r.half) offset += r.half;
    r.offset = offset;
    r.x = r.origin + offset;
    r.tr.style.transform = 'translate3d(' + offset * r.scale + 'px,0,0)';
  }
  // Reuse each native animation until the strip is resized.
  let ribbonSpeed = 0, lastRateAt = 0;
  let previousSpeed = 0, previousTime = 0, distanceDue = 0;
  let speedChanged = -Infinity, lastTapAt = -Infinity;
  function sampleRows() {
    if (!ribbonSpeed) return;
    for (const r of l) {
      const phase = (r.phase + r.motion.currentTime / r.period) % 1;
      r.offset = (r.forward ? phase - 1 : -phase) * r.half;
      r.x = r.origin + r.offset;
    }
  }
  function stopRows() {
    if (!ribbonSpeed) return;
    ribbonSpeed = 0;
    for (const r of l) {
      place(r, r.offset);
      r.motion.cancel();
    }
  }
  function coast() {
    const sign = reverseFlip ? -1 : 1;
    const speed = sign * vis;
    if (ribbonSpeed * speed > 0) {
      // Accumulate the fractional distance omitted by holding a native rate.
      // Never seek the animation or replay a stall as catch-up motion.
      const dt = Math.min(0.05, Math.max(0, cp - previousTime) / 1000);
      previousTime = cp;
      distanceDue += (previousSpeed - Math.abs(ribbonSpeed)) * dt;
      if (previousSpeed !== vis) speedChanged = cp;
      previousSpeed = vis;
      const diff = vis - Math.abs(ribbonSpeed);
      const error = Math.abs(distanceDue);
      const settled = vis === S && cp - speedChanged >= 480;
      let next = vis;
      if (settled) {
        // Once the target is stable, finish at the exact requested rate.
        if (!diff) return;
      } else {
        const rapid = Math.abs(diff) >= 2 || Math.abs(S - vis) >= 4;
        if (rapid) {
          // Keep the original response for power-ups and large transitions.
          if (!diff || (vis !== S && cp - lastRateAt < 40 && Math.abs(diff) < 0.4)) return;
        } else {
          // Hold a small change through the impact while the error is subpixel.
          if (error < 0.16 || cp - lastRateAt < 85) return;
          if (error < 0.27 && cp - lastTapAt < 85) return;
          if (distanceDue * diff < 0 && error < 0.28) return;
        }
        next += Math.max(-0.65, Math.min(0.65, distanceDue * 2.5));
        if (Math.abs(next - Math.abs(ribbonSpeed)) < 0.08) return;
      }
      lastRateAt = cp;
      ribbonSpeed = sign * next;
      for (const r of l) {
        const rate = next / r.baseSpeed;
        if (r.motion.updatePlaybackRate) r.motion.updatePlaybackRate(rate);
        else r.motion.playbackRate = rate;
      }
      return;
    }
    stopRows();
    distanceDue = 0;
    previousSpeed = vis;
    previousTime = speedChanged = lastRateAt = cp;
    ribbonSpeed = speed;
    for (const r of l) {
      r.forward = r.dir * speed > 0;
      r.baseSpeed = vis;
      r.period = r.half * 1000 / vis;
      r.phase = r.forward ? 1 + r.offset / r.half : -r.offset / r.half;
      const timing = {duration:r.period, iterationStart:r.phase, direction:r.forward ? 'reverse' : 'normal'};
      if (r.motion) {
        r.motion.playbackRate = 1;
        r.motion.effect.updateTiming(timing);
      }
      else r.motion = r.tr.animate({transform:[$1, 'translate3d(' + -r.half * r.scale + 'px,0,0)']},
        {...timing, iterations:Infinity});
      r.motion.startTime = document.timeline.currentTime;
    }
  }
  let headroom = 0, canvasHeight = 0;
  // Independent dirty bounds let a skipped burst retain its pixels.
  function bounds(context) {
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    function span(a, b) { left = Math.min(left, a); right = Math.max(right, b); }
    function painted(y, r) { top = Math.min(top, y - r); bottom = Math.max(bottom, y + r); }
    function clear() {
      if (right > left && bottom > top)
        context.clearRect(left - 4, top - 4, right - left + 8, bottom - top + 8);
      left = top = Infinity;
      right = bottom = -Infinity;
    }
    return {span, painted, clear};
  }
  const {span, painted, clear:clearEffects} = bounds(ctx);
  const bursts = bounds(burstCtx);
  function sizeLayer(context, width, height) {
    const surface = context.canvas;
    if (surface.width !== width) surface.width = width;
    if (surface.height !== height) surface.height = height;
    const x = width / F, y = height / canvasHeight;
    context.setTransform(x, 0, 0, y, 0, headroom * y);
    context.clearRect(-1, -headroom - 1, F + 2, canvasHeight + 2);
  }
  const U = () => {
    if (!game.open || !B.clientWidth) return;
    sampleRows();
    stopRows();
    passStart = -Infinity;
    clearEffects();
    bursts.clear();
    nextBurst = 0;
    const cssWidth = B.getBoundingClientRect().width || B.clientWidth;
    fieldScale = cssWidth / F;
    labelScale = Math.min(1, 1.85 / fieldScale);
    B.style.fontSize = fs * fieldScale + 'px';
    B.style.gap = 12 * fieldScale + 'px';
    for (const r of l) {
      r.tr.style.transform = 'none';
      // Round boundaries, not individual advances, to avoid accumulated
      // subpixel error. Both copies must be exactly the same width.
      let edge = 0, prev = 0;
      const count = r.widths.length / 2;
      for (let i = 0; i < count; i++) {
        edge += r.widths[i];
        const next = Math.round(edge * fieldScale * 64) / 64;
        const width = next - prev + 'px';
        r.tr.children[i].style.width = r.tr.children[i + count].style.width = width;
        prev = next;
      }
    }
    const last = l[1].row,
      first = l[0].row;
    B.style.setProperty('--ribbon-end', last.offsetTop + last.offsetHeight + 'px');
    B.style.setProperty('--ribbon-mid', (first.offsetTop + first.offsetHeight + last.offsetTop) / 2 + 'px');
    B.style.setProperty('--headroom', instructions.getBoundingClientRect().height + 'px');
    B.classList.add('full-fx');
    const c = cvs.getBoundingClientRect();
    headroom = (B.getBoundingClientRect().top - c.top) / fieldScale;
    canvasHeight = c.height / fieldScale;
    const budget = Math.sqrt(1600000 / Math.max(1, cssWidth * c.height));
    dpr = Math.min(aG ? 1.5 : 2, window.devicePixelRatio || 1, Math.max(1, budget));
    sizeLayer(ctx, Math.round(cssWidth * dpr), Math.max(1, Math.round(c.height * dpr)));
    sx = ctx.canvas.width / F;
    sy = ctx.canvas.height / canvasHeight;
    // The pixel-art sheet needs at most 1.5 samples per game unit.
    const density = Math.min(sx, 1.5);
    sizeLayer(burstCtx, Math.round(F * density), Math.max(1, Math.round(canvasHeight * density)));
    burstCtx.imageSmoothingEnabled = false;
    const a = l[0].row,
      b = l[1].row;
    aM = (a.offsetTop + a.offsetHeight * 0.25) / fieldScale;
    bN = Math.max(24, (b.offsetTop + b.offsetHeight * 0.75) / fieldScale - aM);
    aN = (a.offsetTop + b.offsetTop + b.offsetHeight) / (2 * fieldScale);
    l.forEach((r) => {
      const f = r.tr.getBoundingClientRect(),
        k = r.tr.querySelector('em'),
        h = getComputedStyle(k);
      ctx.font = `${h.fontStyle} ${h.fontWeight} ${h.fontSize} ${h.fontFamily}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      const m = ctx.measureText('★');
      const j =
        Number.isFinite(m.actualBoundingBoxAscent) &&
        Number.isFinite(m.actualBoundingBoxDescent) &&
        m.actualBoundingBoxAscent + m.actualBoundingBoxDescent > 0 &&
        Number.isFinite(m.actualBoundingBoxLeft) &&
        Number.isFinite(m.actualBoundingBoxRight) &&
        m.actualBoundingBoxLeft + m.actualBoundingBoxRight > 0;
      let e, p;
      if (j) p = k.firstElementChild.getBoundingClientRect().top;
      else {
        const range = document.createRange();
        range.selectNode(k.lastChild);
        e = range.getBoundingClientRect();
      }
      r.top = j ? p - m.actualBoundingBoxAscent - f.top : e.top - f.top;
      r.bottom = j ? p + m.actualBoundingBoxDescent - f.top : e.bottom - f.top;
      r.top /= fieldScale;
      r.bottom /= fieldScale;
      r.center = (r.top + r.bottom) / 2;
      r.motion = null;
      r.scale = f.width / (2 * r.half);
      r.y = (f.top - c.top) / fieldScale - headroom;
    });
    for (const r of l) {
      r.baseStars.forEach((x, index) => {
        r.ghosts.children[index].style.left = x * r.scale + 'px';
      });
      place(r, r.offset);
    }
    S = Q();
  };
  U();
  if ('ResizeObserver' in window) {
    const geometryKey = () =>
      [B.getBoundingClientRect().width, l[0].row.offsetTop, instructions.offsetHeight, cvs.clientHeight, ...l.flatMap((r) => [r.row.offsetHeight, r.tr.getBoundingClientRect().width])].join(
        ':',
      );
    let aY = geometryKey();
    const ro = new ResizeObserver(() => {
      const a = geometryKey();
      if (a !== aY) {
        aY = a;
        U();
      }
    });
    ro.observe(B);
    ro.observe(cvs);
    ro.observe(instructions);
    for (const r of l) ro.observe(r.tr);
  } else addEventListener('resize', U, { passive: true });
  if (document.fonts) {
    if (document.fonts.status !== 'loaded') document.fonts.ready.then(U);
    document.fonts.addEventListener?.('loadingdone', U);
  }
  // Let CSS handle fades normally. Re-sync only after a pause or delayed frame.
  function syncFade() {
    const ms = (z > 0 ? 2 - z : 2.5 - ab) * 1000;
    for (const r of l) {
      const strip = z > 0 ? r.tr : r.ghosts;
      for (const anim of strip.getAnimations?.() || [])
        if (anim.animationName === 'ss-fade') anim.currentTime = Math.max(0, ms);
    }
  }
  function stopFrames() {
    stopRows();
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function cu() {
    if (!ar || !game.open || document.hidden || showing || book) return stopFrames();
    if (!raf) {
      if (B.classList.contains('on')) warmNext();
      nextBurst = 0;
      if (fading) syncFade();
      cp = performance.now();
      raf = requestAnimationFrame(ch);
    }
  }
  new IntersectionObserver(([entry]) => {
    ar = entry.isIntersecting;
    cu();
  }, { rootMargin: '120px' }).observe(B);
  document.addEventListener($2, cu);
  const BP = { best: 1e9, bx: 0, a: 0, d: 0 };
  // The track repeats twice. Use the same ID across wraps and meteor mode.
  const claimed = [], freePairs = [];
  function slot(row, index) {
    return (row.stars === row.baseStars ? index * 2 + 1 : index) % (row.allStars.length / 2);
  }
  function used(i, j) {
    if (!claimed.length) return false;
    const top = slot(l[0], i),
      bottom = slot(l[1], j);
    for (const pair of claimed) if (pair.top === top && pair.bottom === bottom) return true;
    return false;
  }
  function position(row, id) {
    const x = row.x + row.allStars[id];
    return x < 0 ? x + row.half : x;
  }
  function releasePairs(radius) {
    for (let k = claimed.length - 1; k >= 0; k--) {
      const pair = claimed[k];
      const x = position(l[0], pair.top),
        y = position(l[1], pair.bottom);
      if (x >= F || y >= F || Math.abs(x - y) > Math.max(radius, pair.radius)) {
        // Claimed pairs are a set. Swapping the tail avoids allocating a splice result.
        claimed[k] = claimed[claimed.length - 1];
        claimed.pop();
        if (freePairs.length < 32) freePairs.push(pair);
      }
    }
  }
  function bS(f, g) {
    BP.best = 1e9;
    const b = l[0].stars,
      c = l[1].stars;
    let i = 0,
      j = 0;
    while (i < b.length && j < c.length) {
      const a = f + b[i],
        d = g + c[j];
      if (a <= 0) {
        i++;
        continue;
      }
      if (d <= 0) {
        j++;
        continue;
      }
      if (a >= F || d >= F) break;
      const e = Math.abs(a - d);
      if (e < BP.best && !used(i, j)) {
        BP.best = e;
        BP.a = a;
        BP.d = d;
        BP.bx = (a + d) * 0.5;
        BP.j = j;
      }
      if (a <= d) i++;
      else j++;
    }
    return BP;
  }
  // Scratch storage is consumed synchronously, including on multi-pair taps.
  const pool = [], matches = [];
  const byPriority = (a,b) => Number(!!b.kind) - Number(!!a.kind) || a.diff - b.diff;
  function Y(o, q, c) {
    const e = matches,
      g = l[0].stars,
      h = l[1].stars;
    e.length = 0;
    let start = 0;
    for (let i = 0; i < g.length; i++) {
      const a = o + g[i];
      if (a <= 0) continue;
      if (a >= F) break;
      while (start < h.length && (q + h[start] <= 0 || q + h[start] < a - c)) start++;
      for (let j = start; j < h.length; j++) {
        const d = q + h[j],
          f = Math.abs(a - d);
        if (d <= 0 || d < a - c) continue;
        if (d >= F || d > a + c) break;
        if (used(i, j)) continue;
        const pair = pool[e.length] || (pool[e.length] = {});
        pair.i = i; pair.j = j; pair.a = a; pair.d = d;
        pair.diff = f; pair.x = (a + d) * 0.5; pair.kind = aV(j);
        e.push(pair);
      }
    }
    if (e.length < 2) return e;
    e.sort(byPriority);
    let count = 0;
    next: for (const p of e) {
      for (let k = 0; k < count; k++)
        if (p.i === e[k].i || p.j === e[k].j) continue next;
      e[count++] = p;
    }
    e.length = count;
    return e;
  }
  const aE = () =>
    Math.max(22, Math.max(bk * (1 - Math.min(0.35, A * 0.012)), vis * 0.16) * difficulty().tolerance) *
    I[M].window *
    (z > 0 ? 1.6 : 1);
  function Q() {
    const v = (ba + (cP - ba) * Math.pow(ay / bB, 0.7)) * difficulty().speed;
    return (v / Math.hypot(1, v / (6 * fs * K))) * I[M].rate;
  }
  function cE(d, relayBonus = 0) {
    const a = ay;
    const amount = Math.min(d * I[M].gain, z > 0 ? Math.max(0, 2 - tapProgress) : Infinity);
    tapProgress += amount;
    // Relay awards raw progression points, separate from the Meteor tap cap.
    ay += ((amount + relayBonus) * 100) / difficulty().points;
    if (ay >= bB - 1e-9) ay = bB; // Avoid one extra tap from percentage rounding.
    S = Q();
    let r = null;
    for (const b of bC)
      if (a < b.streak && ay >= b.streak && b.streak < bB) {
        r = { label: b.label, isNew: remember(b.id) };
      }
    return r;
  }
  const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
  const accuracy = document.createElement('span');
  accuracy.className = 'ss-accuracy';
  accuracy.innerHTML = '<strong></strong> ACCURACY';
  hud.append(accuracy);
  const percent = accuracy.firstElementChild;
  // Fade a fixed highlight instead of animating text-shadow through layout.
  const accuracyValue = document.createTextNode('');
  const accuracyGlow = document.createElement('span');
  accuracyGlow.setAttribute('aria-hidden', 'true');
  percent.style.position = 'relative';
  accuracyGlow.style.cssText = 'position:absolute;left:0;top:0;opacity:0;color:var(--a);text-shadow:0 0 10px var(--a);white-space:nowrap';
  percent.append(accuracyValue, accuracyGlow);
  function replay(animation) {
    animation.currentTime = 0;
    if (animation.playState !== 'running') animation.play();
  }
  const accuracyMarks = [100, 95, 90, 80, 70, 50];
  const pulseFrames = [{transform:'scale(1.4)'}, {transform:'scale(1)'}];
  const pulseTiming = {duration:260, easing:'cubic-bezier(.2,.8,.2,1)'};
  let pulse;
  function showAccuracy(earned = false) {
    const value = attempts ? (100 * hits) / attempts : 0;
    const text = attempts ? value.toFixed(1) + '%' : '—';
    if (accuracyValue.data !== text) {
      accuracyValue.data = text;
      accuracyGlow.textContent = text;
    }
    if (!earned || attempts < 10) return;
    if (value <= mastery) return;
    const milestone = accuracyMarks.find((mark) => value >= mark);
    if (!milestone || milestone <= mastery) return;
    mastery = milestone;
    if (!RM) accuracyGlow.animate([{opacity:0}, {opacity:1}, {opacity:0}], {
      duration:950, easing:'ease-out'
    });
  }
  showAccuracy();
  function showTaps(animate) {
    const text = taps < 10000 ? number(taps) : compact.format(taps);
    if (sc.textContent !== text) sc.textContent = text;
    sc.setAttribute('aria-label', String(taps));
    if (!animate || RM) return;
    if (pulse) replay(pulse);
    else pulse = sc.animate(pulseFrames, pulseTiming);
  }
  let shownLevel = -1, shownProgress = -1;
  function X() {
    if (shownProgress !== ay) {
      bar.style.transform = `scaleX(${(ay / bB).toFixed(4)})`;
      if (Math.floor(shownProgress) !== Math.floor(ay)) meter.setAttribute('aria-valuenow', Math.floor(ay));
      shownProgress = ay;
    }
    if (shownLevel !== ac) {
      shownLevel = ac;
      level.textContent = ac + 1;
      const name = rank()[0];
      if (aS.textContent !== name) aS.textContent = name;
    }
  }
  const shakes = new Map();
  const shakeTiming = {duration:320, easing:'ease-out'};
  const shakeFrames = a => [
    {transform:$1},
    {transform:`translate3d(${-a}px,0,0)`},
    {transform:`translate3d(${a * 0.8}px,0,0)`},
    {transform:`translate3d(${-a * 0.4}px,0,0)`},
    {transform:$1}
  ];
  const cF = (b, a) => {
    if (!shake) return;
    if (shakes.has(b)) return replay(shakes.get(b));
    shakes.set(b, b.animate(shakeFrames(a), shakeTiming));
  };
  // Only the offered power-up changes the ribbon glyphs.
  const glyphs = l[1].tr.querySelectorAll('em');
  let drawnId = -1, drawnColor = '';
  function D() {
    const color = offerId < 0 ? '' : O === 'core' ? modeColor(aw) : specialColor(O);
    if (offerId === drawnId && color === drawnColor) return;
    const copies = glyphs.length / 2;
    // Touch only the two copies of the changed glyph, never the whole track.
    function paint(id, on) {
      for (let i = (id - 1) / 2; i < glyphs.length; i += copies) {
        const el = glyphs[i];
        el.classList.toggle('special', on);
        el.style.color = on ? color : '';
        el.lastChild.data = on ? (O === 'core' ? co[aw] : ax[O]) : '★';
      }
    }
    if (drawnId >= 0 && drawnId !== offerId) paint(drawnId, false);
    if (offerId >= 0) paint(offerId, true);
    drawnId = offerId;
    drawnColor = color;
  }
  function perfectText(n, points, badge) {
    if (badge) return `NEW ${badge}! +${points}`;
    return n >= 3 ? `PERFECT ×${n} +${points}` : `PERFECT +${points}`;
  }
  function hit(x, y, f, b, c, transfer = false) {
    bs++;
    const e = T;
    if (c && !ao) {
      const p = c === 'core' ? aw : c === 'purity' ? 0 : 1 + Math.floor(Math.random() * 6);
      aJ(p);
      af();
      floatText(G(I[p].name.toUpperCase(), modeColor(p), 19), ah(x), y - 35 * labelScale, 1.3);
    }

    const d = (bt ? 2 : 1) * (z > 0 ? 2 : 1);
    const g = f <= b * 0.38;
    const bonus = transfer ? relayPoints(chain) : 0;
    if (g) {
      const multiplier = 1 + Math.floor(A / 5);
      T += Math.round(multiplier * I[M].gain) * d;
      const a = cE(Math.min(3, multiplier), bonus);
      const h = perfectText(A, T - e, a?.isNew && a.label);
      ai(x, y, h, bt > 0 ? gold() : at(), !!a, !0);
      bl(A - 1, !1, A >= 5);
    } else {
      T += d;
      cE(bb, bonus);
      ai(x, y, '+' + (T - e), bt > 0 ? gold() : bX(), !1, !1);
      bl(Math.max(0, A - 1), !1, !1);
    }
    if (transfer) signalRelay(x, bonus);
    if (T > bD) bD = T;
  }
  let lossFlash, glint;
  const glintFrames = [{transform:'translateX(-100%)'}, {transform:'translateX(300%)'}];
  const glintTiming = {duration:320, easing:'ease-out'};
  function idleEffect(el, frames, timing) {
    if (!window.KeyframeEffect || !window.Animation) return;
    try {
      return new Animation(new KeyframeEffect(el, frames, timing), document.timeline);
    } catch (_) { /* Fall back to Element.animate on first use. */ }
  }
  function prepareFeedback() {
    if (!RM && !pulse) pulse = idleEffect(sc, pulseFrames, pulseTiming);
    if (!glint) glint = idleEffect(bar.firstElementChild, glintFrames, glintTiming);
    if (shake) for (const [el, amount] of [[hud, 7], [cvs, 6], [burstCanvas, 6]]) {
      if (shakes.has(el)) continue;
      const anim = idleEffect(el, shakeFrames(amount), shakeTiming);
      if (anim) shakes.set(el, anim);
    }
  }
  function shine() {
    if (glint) replay(glint);
    else glint = bar.firstElementChild.animate(glintFrames, glintTiming);
  }
  function clearStreak() {
    best = Math.max(best, A);
    if (A >= 5) delete meter.dataset.streak;
    A = 0;
    glint?.cancel();
    lossFlash?.cancel();
  }
  function cJ(x, y, close) {
    if (ao > 0) {
      ai(x, y, 'PROTECTED', PAL()[Math.floor(Math.random() * 4)], !1, !1);
      return;
    }
    clearStreak();
    // Flash the track, then leave the lost segment behind the receding fill.
    const previous = 'scaleX(' + ay / bB + ')';
    lossFlash = loss.animate([
      { opacity: 0.8, transform: 'scaleX(1)' },
      { opacity: 1, transform: previous, offset: 0.2 },
      { opacity: 1, transform: previous, offset: 0.58 },
      { opacity: 0, transform: previous }
    ], 580);
    ay = Math.max(0, ay - (br * 100) / difficulty().points);
    S = Q();
    const b = cr();
    effect(am, x, y, 0, 0.45, b, 2);
    for (let i = 0, n = Math.round(5 * q); i < n; i++) {
      const a = Math.random() * 6.283,
        s = 50 + Math.random() * 90;
      bZ(x, y, Math.cos(a) * s, Math.sin(a) * s, 0.4, 3 + Math.random() * 2, b, 0);
    }
    floatText(G(close ? 'SO CLOSE!' : 'off-beat', b, 16), ah(x), y, 0.7);
    // Shake the meter and impact, never the moving targets.
    cF(hud, 7);
    cF(cvs, 6);
    cF(burstCanvas, 6);

    bl(0, !0);
    aO(22);
    X();
  }
  function bo() {
    const a = bO();
    if (!a) return;
    try {
      const t = a.currentTime;
      [0, 2, 4, 5, 7].forEach((n, i) => {
        aW(a, 'sine', pitch * bg[n], t + i * 0.09, 0.06, 0.5);
        aW(a, 'sine', pitch * bg[n] * 2, t + i * 0.09, 0.02, 0.6);
      });
    } catch (_) {}
  }
  function celebrateBurst(wave) {
    const P = PAL(),
      n = Math.round((RM ? 12 : wave ? 32 : 80) * q);
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1,
        x = F * (side > 0 ? 0.8 : 0.2),
        y = aN + (Math.random() - 0.5) * Math.min(45, bN * 0.6),
        a = -Math.PI * (0.12 + Math.random() * 0.76),
        e = 130 + Math.random() * 230;
      bZ(
        x,
        y,
        Math.cos(a) * e,
        Math.sin(a) * e - 25,
        1.8 + Math.random() * 0.8,
        4 + Math.random() * 6,
        P[i % 4],
        1,
      );
    }
  }
  function ca() {
    const P = PAL(), b = ac === 0;
    remember('eternal');
    for (let i = 0; i < 6; i++) {
      const x = F * (0.08 + i * 0.168),
        c = P[i % 4];
      effect(aF, x, aN, -i * 0.07, 0.7, c);
      effect(am, x, aN, -i * 0.07, 0.8, c, 3);
    }
    celebrateBurst(0);
    bo();
    if (b) dispatchEvent(new Event('starsync'));
    const previous = rank()[0];
    ac++;
    nextSky();
    aJ(0);
    if (z > 0) {
      z = 0;
      meteorCooldown = 25;
      bd(!1);
    }
    // A visible offer and the relay both stay on their frozen glyphs.
    if (offerId < 0) af();
    ay = 0;
    S = Q();
    clearStreak();
    E();
    X();
    const next = rank()[0],
      d = B.querySelector('.ss-celebration');
    d.querySelector('small').textContent = next !== previous ? '★ NEW RANK · ' + next : '★ ' + previous;
    d.querySelector('strong').textContent = 'ASCENSION ' + ac;
    d.querySelector('span').textContent = best >= 3 ? 'COMPLETE · BEST STREAK ×' + best : 'COMPLETE';
    best = 0;
    stopRows();
    celebration = 1;
    celebrationAge = 0;
    celebrationBurst = 0;
    B.classList.add('celebrating');
    perfectQueued = true;
    for (const color of PAL()) if (!sheets[color] && !warmColors.includes(color)) warmColors.push(color);
  }

  let saveQueued = false;
  function flushSave() {
    saveQueued = false;
    if (cleared) return;
    E();
    if (badgesDirty) {
      try {
        localStorage.setItem(KEY, JSON.stringify([...H]));
        badgesDirty = false;
      } catch (_) {}
    }
    if (savedBest === bD) return;
    try {
      localStorage.setItem(aR, bD);
      savedBest = bD;
    } catch (_) {}
  }
  function queueSave() {
    if (saveQueued) return;
    saveQueued = true;
    if (window.requestIdleCallback) requestIdleCallback(flushSave, { timeout: 1000 });
    else setTimeout(flushSave, 100);
  }
  addEventListener('pagehide', flushSave);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flushSave();
  });
  function bU() {
    if (celebration > 0) {
      if (celebrationAge >= 1.5) {
        celebration = 0;
        B.classList.remove('celebrating');
        cu();
      }
      return 'cool';
    }
    const a = aE();
    releasePairs(a);
    const b = Y(l[0].x, l[1].x, a);
    if (!b.length) {
      // A repeated tap on a still-aligned pair is neutral, never a second score.
      for (const pair of claimed) {
        if (Math.abs(position(l[0], pair.top) - position(l[1], pair.bottom)) <= a) return 'repeat';
      }
      bS(l[0].x, l[1].x);
      return BP.best <= a * 1.25 ? 'close' : 'miss';
    }
    tapProgress = 0;
    let perfect = false;
    for (const p of b) {
      const pair = freePairs.pop() || {};
      pair.top = slot(l[0], p.i);
      pair.bottom = slot(l[1], p.j);
      pair.radius = a;
      claimed.push(pair);
      if (p.diff <= a * 0.38) perfect = true;
    }
    if (perfect) {
      A++;
      if (A === 5 || A === 10 || A === 20) {
        meter.dataset.streak = A;
        shine();
      } else if (A > 20) shine();
    }
    // Resolve against the incoming carrier once, even on multi-pair taps.
    const carrying = relayRow >= 0 || rescueX >= 0;
    const normal = z <= 0 && !ao;
    let c = !1, transferred = false;
    for (const p of b) {
      const d = !c ? p.kind : '';
      if (d) c = !0;
      const transfer = carrying && relayRow >= 0 && !transferred &&
        slot(l[relayRow], relayRow ? p.j : p.i) === relayId;
      if (transfer) {
        transferred = true;
        launchRing();
        relayRow = 1 - relayRow;
        relayId = slot(l[relayRow], relayRow ? p.j : p.i);
        chain++;
      }
      hit(p.x, aN, p.diff, a, d, transfer);
    }
    if (!carrying && perfect) startRelay(b, a);
    if (normal && !ao && meteorCooldown <= 0) meteorTaps++;
    if (normal && !ao && meteorCooldown <= 0 && meteorTaps >= aT && ay < bB) {
      z = 8;
      prepareCountdown();
      meteorTaps = 0;
      aT = 45 + Math.floor(Math.random() * 31);
      bd(!0);
      floatText(G($4, gold(), 22), ah(b[0].x), aN - 45 * labelScale, 2);
      bo();
    }
    if (ay >= bB) ca();
    else X();
    D();
    return 'hit';
  }
  new MutationObserver(() => {
    ribbonContrast();
    setSky();
    D();
    queuePerfect();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  game.addEventListener('close', flushSave);
  function cl(x, y) {
    lastTapAt = document.timeline.currentTime ?? cp;
    // Read the native timeline before changing HUD text or starting effects.
    if (!showing && !celebration) {
      sampleRows();
      checkRelay();
    }
    // Count physical inputs before scoring, including misses and celebration taps.
    cleared = false;
    taps++;
    if (taps % 100 === 0 && (tier === tapRanks || taps !== awards[order[tier]][1]))
      floatText(G(compact.format(taps) + ' TAPS ★', gold(), 15, V(), true), F / 2, aN - 20 * labelScale, 1, -0.25);
    showTaps(true);
    queueSave();
    if (showing) {
      earn();
      return;
    }
    const result = bU();
    // One judgement per tap. Phantom shields accuracy as well as progress.
    if (result === 'hit' || (!ao && (result === 'miss' || result === 'close'))) {
      attempts++;
      if (result === 'hit') hits++;
      showAccuracy(result === 'hit');
    }
    if (result === 'miss' || result === 'close') cJ(x, y, result === 'close');
    if (result === 'hit' || result === 'miss' || result === 'close') queuePerfect();
    if (medals !== 1023) earn();
  }
  // On touchscreens the unused space around the ribbons is playable too.
  game.addEventListener(
    'click',
    (e) => {
      if (e.target === game && (aG || e.pointerType === 'touch')) e.stopImmediatePropagation();
    },
    true,
  );
  game.addEventListener(
    'pointerdown',
    (e) => {
      if (book || !e.isPrimary || e.button !== 0 || e.target.closest('button, a, .win')) return;
      if (e.pointerType === 'mouse' && !B.contains(e.target)) return;
      if (document.activeElement !== B) B.focus({ preventScroll: true });
      // Judge the current alignment once on contact, including the mobile margins.
      if (e.target === B || e.pointerType === 'mouse') cl(e.offsetX / fieldScale, e.offsetY / fieldScale);
      else cl(F / 2, aN);
      unlockAudio(e);
    },
    { passive: true },
  );
  B.addEventListener('contextmenu', (e) => e.preventDefault());
  function focusGame() {
    if (game.open) {
      B.focus({ preventScroll: true });
      if (!l[0].scale || !canvasHeight) U();
      earn();
    }
    cu();
  }
  new MutationObserver(focusGame).observe(game, { attributes: true, attributeFilter: ['open'] });
  focusGame();
  document.addEventListener('keydown', (e) => {
    if (book || !game.open || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('button, a')) return;
    if (e.code !== 'Space' && e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) {
      cl(F * 0.5, aN);
      unlockAudio(e);
    }
  });
  // One bit per live slot keeps the original draw order after wraparound.
  const N = 200,
    live = new Uint32Array(Math.ceil(N / 32)),
    px = new Float32Array(N),
    py = new Float32Array(N),
    pvx = new Float32Array(N),
    pvy = new Float32Array(N),
    pt = new Float32Array(N),
    pd = new Float32Array(N),
    ps = new Float32Array(N),
    pk = new Uint8Array(N),
    particleSprite = new Array(N);
  const aF = [],
    am = [],
    av = [];
  // Rings, beams and floating labels share a small free list. Keep the
  // drawing order stable and never recycle a sprite while it is visible.
  const spareEffects = [], spareText = [], activeText = new Map();
  function effect(list, x, y, t, dur, c, w, sp) {
    const item = spareEffects.pop() || {};
    item.x = x;
    item.y = y;
    item.t = t;
    item.dur = dur;
    item.c = c;
    item.w = w;
    item.sp = sp;
    item.rise = 34;
    list.push(item);
  }
  function release(list, i) {
    const item = list[i];
    if (item.sp?.dynamic) dropText(item.sp);
    item.sp = null;
    if (spareEffects.length < 64) spareEffects.push(item);
    for (; i + 1 < list.length; i++) list[i] = list[i + 1];
    list.pop();
  }
  function floatText(sp, x, y, dur, t = 0) {
    if (sp.dynamic) sp.refs++;
    effect(av, x, y, t, dur, null, 0, sp);
  }
  const ah = (x) => Math.max(70, Math.min(F - 70, x));
  function bZ(x, y, b, d, a, e, c, f, sprite) {
    const i = (pn = (pn + 1) % N);
    live[i >>> 5] |= 1 << (i & 31);
    px[i] = x;
    py[i] = y;
    pvx[i] = b;
    pvy[i] = d;
    pt[i] = 0;
    pd[i] = a;
    ps[i] = e;
    particleSprite[i] = sprite || pixels(c);
    pk[i] = f;
    aL = Math.max(aL, clock + a * 1000 + 60);
  }
  // Stamp a stepped circle once per sprite, never one draw per pixel in play.
  function stampRing(g, x, y, radius, unit) {
    for (let i = -radius; i <= radius; i++) {
      const j = Math.round(Math.sqrt(radius * radius - i * i));
      if (j < Math.abs(i)) continue;
      for (let sign = -1; sign <= 1; sign += 2) {
        g.fillRect(x + i * unit, y + sign * j * unit, unit, unit);
        g.fillRect(x + sign * j * unit, y + i * unit, unit, unit);
      }
    }
  }
  // One 45 x 70 sheet per palette color. The last rows also hold a
  // five-pixel glint and a solid chip. Warm these alongside the labels.
  const sheets = Object.create(null);
  function pixels(color) {
    if (sheets[color]) return sheets[color];
    const cv = document.createElement('canvas');
    cv.width = 45;
    cv.height = 70;
    const g = cv.getContext('2d');
    g.fillStyle = color;
    stampRing(g, 22, 22, 22, 1);
    stampRing(g, 12, 57, 12, 1);
    stampRing(g, 31, 51, 6, 1);
    g.fillRect(27, 60, 1, 5);
    g.fillRect(25, 62, 5, 1);
    g.fillRect(26, 61, 3, 3);
    g.fillRect(31, 60, 1, 1);
    g.fillStyle = '#fff';
    g.fillRect(27, 62, 1, 1);
    return sheets[color] = cv;
  }
  function wave(x, y, radius, color, target = ctx) {
    const n = radius < 22 ? 13 : radius < 45 ? 25 : 45;
    target.drawImage(pixels(color), n === 13 ? 25 : 0, n === 45 ? 0 : 45,
      n, n, x - radius, y - radius, radius * 2, radius * 2);
  }
  // Equal labels share pixels, with independent positions and lifetimes.
  function dropText(sp) {
    if (--sp.refs) return;
    activeText.delete(sp.key);
    if (spareText.length < 12) spareText.push(sp);
  }
  const ae = new Map();
  const measure = document.createElement('canvas').getContext('2d');
  // Fixed phrases share cached pixels. Unique streaks borrow a surface
  // until they fade, so they never evict a countdown or a common label.
  function surface(w = 232, h = 38, dynamic = true) {
    const cv = document.createElement($5);
    cv.width = w * 2;
    cv.height = h * 2;
    return {cv, g: cv.getContext('2d'), w, h, dynamic};
  }
  // Only share metrics for tabular runs. Draw the complete string as one
  // sprite to keep digit kerning, stroke overlap and fractional positions.
  const metrics = new Map(), tabular = new Map();
  function labelWidth(text, font, dynamic) {
    if (!dynamic || !(text.startsWith('PERFECT ×') || text.startsWith('RELAY ×')))
      return Math.ceil(measure.measureText(text).width) + 20;
    if (!tabular.has(font)) {
      const w = measure.measureText('0').width;
      let fixed = true;
      for (let n = 1; n <= 9; n++) if (measure.measureText(String(n)).width !== w) {
        fixed = false;
        break;
      }
      tabular.set(font, fixed);
    }
    if (!tabular.get(font)) return Math.ceil(measure.measureText(text).width) + 20;
    const key = font + '|' + text.replace(/[0-9]/g, '0');
    if (metrics.has(key)) return metrics.get(key);
    const width = Math.ceil(measure.measureText(text).width) + 20;
    if (metrics.size >= 48) metrics.clear();
    metrics.set(key, width);
    return width;
  }
  function G(b, c, d, light = V(), dynamic = false) {
    const a = b + '|' + c + '|' + d + '|' + light;
    const cached = (dynamic ? activeText : ae).get(a);
    if (cached) return cached;
    // Reuse an exact label before recycling its surface. Keeping the full
    // number together preserves system-font kerning and overlapping outlines.
    if (dynamic) {
      for (let i = spareText.length - 1; i >= 0; i--) {
        const sp = spareText[i];
        if (sp.key !== a) continue;
        spareText[i] = spareText[spareText.length - 1];
        spareText.pop();
        activeText.set(a, sp);
        return sp;
      }
    }
    const m = measure,
      f = `700 ${d}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
    m.font = f;
    const w = labelWidth(b, f, dynamic),
      h = Math.ceil(d * 1.7);
    const e = dynamic ? spareText.shift() || surface() : surface(w, h, false);
    const {cv, g} = e;
    if (dynamic) {
      if (cv.width < w * 2) cv.width = w * 2;
      if (cv.height < h * 2) cv.height = h * 2;
      e.w = w;
      e.h = h;
    }
    g.setTransform(2, 0, 0, 2, 0, 0);
    if (dynamic) g.clearRect(0, 0, cv.width / 2, cv.height / 2);
    g.font = f;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 4;
    g.strokeStyle = light ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.45)';
    g.strokeText(b, w / 2, h / 2);
    g.fillStyle = c;
    g.fillText(b, w / 2, h / 2);
    if (dynamic) {
      e.key = a;
      e.refs = 0;
      activeText.set(a, e);
      return e;
    }
    if (ae.size >= 64) ae.delete(ae.keys().next().value);
    ae.set(a, e);
    return e;
  }
  // Speculative sprites, never a speculative score. A different mode,
  // bonus or theme simply misses the cache and uses the normal renderer.
  // Predict once per burst of inputs, independent of storage callbacks.
  let readyText, readyRelay, perfectQueued = false, relayQueued = false;
  function queuePerfect() {
    perfectQueued = true;
    warmNext();
  }
  function primePerfect() {
    const n = A + 1, mult = 1 + Math.floor(n / 5), gain = I[M].gain;
    const points = Math.round(mult * gain) * (bt ? 2 : 1) * (z > 0 ? 2 : 1);
    const step = Math.min(Math.min(3, mult) * gain, z > 0 ? 2 : Infinity);
    const end = ay + step * 100 / difficulty().points;
    const badge = bC.find(b => ay < b.streak && b.streak <= end && b.streak < bB);
    const text = perfectText(n, points, badge && !H.has(badge.id) && badge.label);
    const color = bt > 0 ? gold() : at(n);
    pixels(color);
    const next = G(text, color, badge ? 22 : 17, V(), true);
    next.refs++;
    if (readyText) dropText(readyText);
    readyText = next;
    relayQueued = relayRow >= 0 || !!readyRelay;
  }
  function primeRelay() {
    // Keep at most one prospective relay label, in the existing sprite pool.
    const count = chain + 1;
    const label = relayRow >= 0 ? G(relayLabel(count, relayPoints(count)), relayInk(), 15, V(), true) : null;
    if (label) label.refs++;
    if (readyRelay) dropText(readyRelay);
    readyRelay = label;
  }
  const warmText = [];
  // Font changes invalidate measurements from a fallback face.
  document.fonts?.addEventListener?.('loadingdone', () => {
    metrics.clear();
    tabular.clear();
  });
  for (const light of [false, true]) {
    warmText.push(
      ['+1', light ? '#5f5f5c' : '#8a8a88', 17, light],
      ['off-beat', light ? '#d92648' : '#ff4f6d', 16, light],
      ['SO CLOSE!', light ? '#d92648' : '#ff4f6d', 16, light],
    );
  }
  const warmColors = [
    ...new Set([
      ...PAL(),
      ...cc,
      ...cd,
      ...I.map((p) => p.color),
      ...lightModes,
      $0,
      '#006d86',
      '#ff4f6d',
      '#d92648',
      '#8a8a88',
      '#5f5f5c',
    ]),
  ];
  // Try the same draw operations on a small detached surface. No game
  // objects, random numbers, sound, input or visible pixels are involved.
  function prepareDrawing() {
    const scratch = document.createElement($5);
    scratch.width = 192;
    scratch.height = 96;
    const g = scratch.getContext('2d');
    if (!g || !readyText) return;
    const color = bt > 0 ? gold() : at(A + 1);
    const sheet = pixels(color);
    g.imageSmoothingEnabled = false;
    g.globalAlpha = 0.5;
    g.drawImage(sheet, 0, 0, 45, 45, 64, 16, 64, 64);
    g.drawImage(sheet, 25, 60, 5, 5, 72, 32, 12, 12);
    g.imageSmoothingEnabled = true;
    g.globalCompositeOperation = $6;
    const {cv,w,h} = readyText;
    g.setTransform(0.9, 0, 0, 0.9, 96, 48);
    g.drawImage(cv, 0, 0, w * 2, h * 2, -w / 2, -h / 2, w, h);
  }
  let warmSurfaces = 6, warmPending = false, drawPending = true;
  let warmCountdown = 0;
  function prepareCountdown() {
    // Prepare the three actual labels only when a timed mode is active.
    warmCountdown = 3;
    warmNext();
  }
  function needWarmup() {
    return perfectQueued || relayQueued || drawPending || warmCountdown || warmSurfaces || warmColors.length || warmText.length;
  }
  function warmNext() {
    if (warmPending || !needWarmup() || document.hidden || !game.open) return;
    warmPending = true;
    // At most one optional task per display frame, even on a long idle deadline.
    requestAnimationFrame(() => {
      if (window.requestIdleCallback) requestIdleCallback(cW);
      else setTimeout(cW, 16);
    });
  }
  function cW(deadline) {
    warmPending = false;
    if (document.hidden || !game.open || book || showing || celebration) return;
    if (deadline && deadline.timeRemaining() < 3) {
      setTimeout(warmNext, 80);
      return;
    }
    if (perfectQueued) {
      perfectQueued = false;
      primePerfect();
    } else if (relayQueued) {
      relayQueued = false;
      primeRelay();
    } else if (drawPending) {
      drawPending = false;
      prepareDrawing();
    } else if (warmCountdown) {
      if (z > 0 || ao) G(String(warmCountdown--), z > 0 ? gold() : (V() ? '#7045a6' : '#e7d4ff'), 22);
      else warmCountdown = 0;
    } else {
      const light = V();
      const i = warmText.findIndex(t => t[3] === light);
      if (i >= 0) G(...warmText.splice(i, 1)[0]);
      else if (warmSurfaces) {
        warmSurfaces--;
        if (spareText.length < 6) spareText.push(surface());
      } else if (warmColors.length) {
        const h = warmColors.shift();
        pixels(h);
      } else if (warmText.length) G(...warmText.shift());
    }
    warmNext();
  }
  prepareFeedback();
  prepareRelay();
  for (let i = 0; i < 12; i++) spareEffects.push({});
  for (let i = 0; i < 4; i++) freePairs.push({});
  showTaps(false);
  X();
  D();
  // Prepare the first label before the first playable frame, including on busy devices.
  primePerfect();
  warmNext();
  if (window.requestIdleCallback) requestIdleCallback(prepareAudio);
  else setTimeout(prepareAudio, 250);
  // Some touch browsers only allow audio activation on a trusted click.
  game.addEventListener('click', unlockAudio, { passive: true });
  const highlights = new Map();
  function beamTint(color) {
    if (!highlights.has(color)) {
      const rgb = parseInt(color.slice(1), 16);
      const tint = shift => Math.round(((rgb >> shift) & 255) * 0.55 + 100);
      highlights.set(color, 'rgb(' + tint(16) + ',' + tint(8) + ',' + tint(0) + ')');
    }
    return highlights.get(color);
  }
  function ai(x, y, f, b, d, e) {
    // Taper only decorative streaks and sparks. All bonus targets stay playable.
    const intensity = z > 0 ? Math.min(1, 0.3 + z * 0.35) : 1;
    const spark = pixels(b);
    const accents = e ? PAL() : null;
    if (e) {
      effect(aF, x, y, 0, 0.55 * intensity, b);
      effect(am, x, y, 0, 0.6, b, 3);
      effect(am, x, y, -0.09, 0.7, b, 1.8);
    } else effect(am, x, y, 0, 0.5, b, 1.8);
    for (let i = 0, n = Math.round((e ? (d ? 30 : 16) : 6) * q * intensity); i < n; i++) {
      const a = Math.random() * 6.283,
        s = (70 + Math.random() * (e ? 240 : 120)) * intensity;
      bZ(
        x,
        y,
        Math.cos(a) * s,
        Math.sin(a) * s,
        0.45 + Math.random() * 0.35,
        3 + Math.random() * (e ? 6 : 3),
        b,
        0,
        accents && i % 3 === 0 ? sheets[accents[i % 4]] || spark : spark,
      );
    }
    if (d && q > 0.5) {
      const P = accents || PAL();
      for (let i = 0; i < 14; i++) {
        const a = -Math.PI * (0.15 + Math.random() * 0.7),
          s = 140 + Math.random() * 260;
        bZ(
          x,
          y,
          Math.cos(a) * s,
          Math.sin(a) * s - 40,
          0.9 + Math.random() * 0.5,
          5 + Math.random() * 5,
          P[i % 4],
          1,
        );
      }
    }
    floatText(G(f, b, d ? 22 : 17, V(), e), ah(x), y, d ? 1 : 0.78);
  }
  // STAR RELAY. Only the live session owns a chain; there is no record.
  function resetRelay() {
    passStart = -Infinity;
    relayRow = relayId = rescueX = -1;
    nextRescue = 0;
    charge = chain = 0;
  }
  // Both rows travel at the same speed. The next interception is halfway
  // to an approaching star, including stars entering on the next copy.
  function runway(row, id, permanent = false) {
    const x = position(l[row], id), dir = direction(row);
    if (x <= 0 || x >= F) return -1;
    const room = dir > 0 ? F - x : x, other = l[1 - row], radius = aE();
    const baseOnly = permanent || other.stars === other.baseStars;
    for (let k = baseOnly ? 1 : 0; k < other.allStars.length / 2; k += baseOnly ? 2 : 1) {
      let gap = dir * (position(other, k) - x);
      if (gap < 0) gap += other.half;
      if (gap <= radius || gap / 2 >= room - Math.min(12, fs / 3)) continue;
      const top = row ? k : id, bottom = row ? id : k;
      if (claimed.some(p => p.top === top && p.bottom === bottom)) continue;
      return room;
    }
    return -1;
  }
  function startRelay(pairs, radius) {
    let bestRoom = -1;
    for (const p of pairs) {
      if (p.diff > radius * 0.38) continue;
      charge = Math.min(3, charge + 1);
      if (charge < 3) continue;
      for (let r = 0; r < 2; r++) {
        const id = slot(l[r], r ? p.j : p.i);
        const room = runway(r, id);
        if (room > bestRoom) {
          bestRoom = room;
          relayRow = r;
          relayId = id;
        }
      }
    }
    if (relayRow < 0) return; // Stay fully charged until a playable launch.
    charge = chain = 0;
    signalRelay(position(l[relayRow], relayId), 0);
  }
  function rescueRelay(x) {
    passStart = -Infinity;
    // When a temporary target vanishes, prefer the nearest playable real star.
    // On a very narrow board keep the chain pending until one comes into view.
    let nearest = Infinity;
    relayRow = relayId = -1;
    rescueX = Math.max(0, Math.min(F, x));
    for (let r = 0; r < 2; r++) {
      for (let id = 1; id < l[r].allStars.length / 2; id += 2) {
        const dist = Math.abs(position(l[r], id) - rescueX);
        if (dist >= nearest || runway(r, id, true) < 0) continue;
        nearest = dist;
        relayRow = r;
        relayId = id;
      }
    }
    if (relayRow >= 0) rescueX = -1;
  }
  function checkRelay() {
    if (rescueX >= 0) {
      // Throttle retries on very narrow boards with no reachable star yet.
      if (clock >= nextRescue) {
        nextRescue = clock + 50;
        rescueRelay(rescueX);
      }
      return;
    }
    if (relayRow < 0) return;
    const row = l[relayRow], x = position(row, relayId);
    if (x > 0 && x < F) return;
    const edge = x > (row.half + F) / 2 ? 0 : F;
    if (!RM) {
      for (let i = -1; i <= 1; i++)
        bZ(edge, row.y + row.center, edge ? -58 : 58, i * 55, 0.32, 4, cyan, 0);
    }
    resetRelay();
  }
  function relayPoints(n) {
    return (n >= 10 ? 5 : n >= 5 ? 3 : n >= 3 ? 2 : 1) * (bt ? 2 : 1);
  }
  function relayLabel(n, bonus) {
    return 'RELAY ×' + n + '  +' + bonus;
  }
  function signalRelay(x, bonus) {
    const color = relayInk();
    const text = bonus ? relayLabel(chain, bonus) : 'STAR RELAY';
    const sp = G(text, color, 15, V(), bonus > 0);
    const margin = Math.min(F / 2, sp.w * labelScale * 0.58);
    // Give the carrier a clear path. Keep the chain above the first row
    // and let score and power-up labels use the original flight path.
    const y = l[0].y + l[0].top - 18 * labelScale;
    floatText(sp, Math.max(margin, Math.min(F - margin, x)), y, 0.87);
    av[av.length - 1].rise = 6;
    if (!RM) effect(am, x, aN, 0, 0.34, color, 2);
  }
  function prepareRelay() {
    // Opposite highlights repeat after half a turn. Each theme uses one
    // small strip of 12 frames, with the original star visible underneath.
    for (const light of [false, true]) {
      const cv = document.createElement('canvas');
      cv.width = 40 * 12;
      cv.height = 40;
      const g = cv.getContext('2d');
      for (let i = 0; i < 12; i++) {
        const x = i * 40 + 20, angle = i * Math.PI / 12;
        g.fillStyle = light ? '#006880' : '#32eaff';
        stampRing(g, x - 1, 19, 8, 2);
        const dx = 2 * Math.round(8 * Math.cos(angle));
        const dy = 2 * Math.round(8 * Math.sin(angle));
        g.fillStyle = light ? '#063651' : '#efffff';
        g.fillRect(x + dx - 2, 18 + dy, 4, 4);
        g.fillRect(x - dx - 2, 18 - dy, 4, 4);
      }
      relaySprites.push(cv);
    }
    pixels(cyan);
    G('STAR RELAY', relayInk(), 15);
  }
  function drawRelay() {
    locateRing();
    const x = ringX, y = ringY;
    const radius = fs * 0.785;
    const frame = RM || celebration ? 0 : Math.floor(clock / 85) % 12;
    span(x - radius, x + radius);
    painted(y, radius);
    ctx.globalAlpha = celebration ? 0.58 : 1;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(relaySprites[V() ? 1 : 0], frame * 40, 0, 40, 40,
      x - radius, y - radius, radius * 2, radius * 2);
    ctx.imageSmoothingEnabled = true;
    ctx.globalAlpha = 1;
  }
  // Throttle decorative pixels independently. Advance the original
  // simulation on every tick so skipped paints never delay the next hit.
  function decorate(o, f, L, g) {
    const ctx = burstCtx, {span, painted} = bursts;
    const crowded = am.length >= 5 || av.length >= 5 || aF.length >= 3 || celebration;
    if (crowded) busyUntil = Math.max(busyUntil, cp + 220);
    // Reserve the last third of a tight frame for the browser to present
    // the tracks. Bound the hold so particles still move under sustained load.
    const shortOnTime = performance.now() - cp > cadence * 650;
    if (shortOnTime) busyUntil = Math.max(busyUntil, cp + 450);
    const render = cp + 0.8 >= nextBurst && (!shortOnTime || cp - lastBurst >= 75);
    if (render) {
      bursts.clear();
      lastBurst = cp;
      nextBurst = cp < busyUntil ? cp + 1000 / 30 : cp;
    }
    for (let i = aF.length - 1; i >= 0; i--) {
      const b = aF[i];
      b.t += o;
      if (b.t < 0) continue;
      const p = b.t / b.dur;
      if (p >= 1) {
        release(aF, i);
        continue;
      }
      if (!render) continue;
      const a = (1 - p) * g,
        h = bN * (p < 0.3 ? 0.2 + (p / 0.3) * 0.8 : 1),
        K = aM + (bN - h) / 2,
        w = 3 + 22 * (1 - p);
      ctx.fillStyle = b.c;
      ctx.globalAlpha = a * 0.18;
      span(b.x - w / 2, b.x + w / 2);
      painted(K + h / 2, h / 2);
      ctx.fillRect(b.x - w / 2, K, w, h);
      ctx.globalAlpha = a * 0.5;
      ctx.fillRect(b.x - w / 6, K, w / 3, h);
      ctx.globalAlpha = L ? a * 0.85 : a;
      ctx.fillStyle = L ? b.c : beamTint(b.c);
      ctx.fillRect(b.x - 1, K, 2, h);
    }
    for (let i = am.length - 1; i >= 0; i--) {
      const r = am[i];
      r.t += o;
      if (r.t < 0) continue;
      const p = r.t / r.dur;
      if (p >= 1) {
        release(am, i);
        continue;
      }
      if (!render) continue;
      const radius = 8 + (1 - Math.pow(1 - p, 3)) * fs * 2.4;
      if (r.x + radius < -3 || r.x - radius > F + 3) continue;
      ctx.globalAlpha = (1 - p) * 0.9 * g;
      span(r.x - radius, r.x + radius);
      painted(r.y, radius);
      wave(r.x, r.y, radius, r.c, ctx);
    }
    if (f < aL) {
      const particleGain = L ? g * 0.9 : g;
      const sparkGain = celebration > 0 ? (L ? 0.9 : 1) : particleGain;
      const low = -headroom - 1, high = canvasHeight - headroom + 1;
      for (let word = 0; word < live.length; word++) {
        let bits = live[word];
        while (bits) {
          const bit = bits & -bits;
          bits ^= bit;
          const i = word * 32 + 31 - Math.clz32(bit);
          pt[i] += o;
          const p = pt[i] / pd[i];
          if (p >= 1) {
            live[word] &= ~bit;
            continue;
          }
          pvx[i] *= 0.94;
          pvy[i] = pvy[i] * 0.94 + (pk[i] === 1 ? 180 * o : 0);
          px[i] += pvx[i] * o;
          py[i] += pvy[i] * o;
          if (!render) continue;
          const glint = pk[i] === 1 || (i & 3) === 0;
          const s = glint ? Math.min(6, ps[i]) * (1 - p * 0.52) : (p < 0.48 ? 1.5 : 1);
          // Keep simulating offscreen particles so they can re-enter unchanged.
          if (px[i] + s < -1 || px[i] - s > F + 1 ||
              py[i] + s < low || py[i] - s > high) continue;
          ctx.globalAlpha = (1 - p) * (pk[i] === 1 ? sparkGain : particleGain);
          span(px[i] - s, px[i] + s);
          painted(py[i], s);
          const side = glint ? 5 : 1;
          ctx.drawImage(particleSprite[i], glint ? 25 : 31, 60, side, side,
            px[i] - s, py[i] - s, s * 2, s * 2);
        }
      }
    }
  }
  function da(o) {
    const L = V(),
      E = L ? $6 : 'lighter',
      f = clock,
      g = L ? 0.55 : 1;
    const G = l[0].x,
      H = l[1].x,
      j = aE(),
      M = j * 2.6;
    const B = l[0].y + l[0].center,
      C = l[1].y + l[1].center;
    releasePairs(j);
    bS(G, H);
    const D = BP.best < M;
    const transient = av.length;
    const hasBursts = aF.length || am.length || f < aL;
    if (!D && !transient && !countdown && relayRow < 0) {
      if (hasBursts) decorate(o, f, L, g);
      else bursts.clear();
      if (cq) {
        clearEffects();
        cq = !1;
      }
      return;
    }
    clearEffects();
    if (D) painted(aN, Math.max(Math.abs(B - aN), Math.abs(C - aN),
      Math.abs(l[0].y + l[0].bottom - aN), Math.abs(l[1].y + l[1].top - aN), fs * 1.4) + 2);
    cq = !0;
    const n = bt > 0 || z > 0 ? gold() : ao > 0 ? PAL()[Math.floor(f / 150) % 4] : at();
    ctx.imageSmoothingEnabled = false;
    const additive = !L && D;
    if (additive) ctx.globalCompositeOperation = E;
    if (D) {
      const k = 1 - BP.best / M;
      ctx.globalAlpha = k * 0.75 * g;
      if (!RM && k > 0.4) {
        const size = fs * 0.36;
        span(BP.bx - size, BP.bx + size);
        ctx.drawImage(pixels(n), 25, 60, 5, 5, BP.bx - size / 2, aN - size / 2, size, size);
      }
      ctx.strokeStyle = n;
      ctx.lineWidth = 1 + k * 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      span(Math.min(BP.a, BP.d), Math.max(BP.a, BP.d));
      ctx.moveTo(BP.a, l[0].y + l[0].bottom);
      ctx.lineTo(BP.d, l[1].y + l[1].top);
      ctx.stroke();
      ctx.lineCap = 'butt';
      if (BP.best <= j) {
        const p = (f % 520) / 520;
        ctx.globalAlpha = (1 - p) * 0.8 * g;
        span(BP.bx - fs * 1.4, BP.bx + fs * 1.4);
        wave(BP.bx, aN, fs * (0.5 + p * 0.9), n);
      }
    }
    if (BP.best <= j) {
      for (const p of Y(G, H, j)) {
        if (p.a === BP.a && p.d === BP.d) continue;
        const c = p.kind === 'core' ? modeColor(aw) : p.kind ? specialColor(p.kind) : n;
        ctx.globalAlpha = 0.6 * g;
        ctx.strokeStyle = c;
        ctx.lineWidth = 2;
        ctx.beginPath();
        span(Math.min(p.a, p.d), Math.max(p.a, p.d));
        ctx.moveTo(p.a, l[0].y + l[0].bottom);
        ctx.lineTo(p.d, l[1].y + l[1].top);
        ctx.stroke();
      }
    }
    // Keep alignment highlights additive. Stack bursts with normal alpha
    // so overlapping particles retain their hues instead of clipping to white.
    if (additive) ctx.globalCompositeOperation = $6;
    if (relayRow >= 0) drawRelay();
    else ctx.imageSmoothingEnabled = true;
    for (let i = av.length - 1; i >= 0; i--) {
      const m = av[i];
      if (countdown && m.t <= 0) clearCentre(m);
      m.t += o;
      if (m.t < 0) continue;
      const p = m.t / m.dur;
      if (p >= 1) {
        release(av, i);
        continue;
      }
      const k = p < 0.18 ? 0.6 + (p / 0.18) * 0.55 : 1.15 - Math.min(0.15, (p - 0.18) * 0.4);
      ctx.globalAlpha = 1 - p * p;
      const size = k * labelScale;
      const margin = m.sp.w * labelScale * 0.575;
      const x = labelScale === 1 ? m.x : Math.max(margin, Math.min(F - margin, m.x));
      ctx.setTransform(size * sx, 0, 0, size * sy, x * sx, (m.y + headroom - p * m.rise) * sy);
      const {cv, w, h} = m.sp;
      span(x - size * w / 2, x + size * w / 2);
      painted(m.y - p * m.rise, size * h / 2);
      ctx.drawImage(cv, 0, 0, w * 2, h * 2, -w / 2, -h / 2, w, h);
    }
    if (countdownText && !celebration) {
      const { cv, w, h } = countdownText;
      const beat = countdown - (z > 0 ? z : ab);
      const scale = labelScale * (1 + 0.22 * Math.max(0, 1 - beat * 4));
      ctx.globalAlpha = Math.min(1, (1 - beat) * 4);
      ctx.setTransform(scale * sx, 0, 0, scale * sy, F * sx / 2, (aN + headroom) * sy);
      span(F / 2 - scale * w / 2, F / 2 + scale * w / 2);
      painted(aN, scale * h / 2);
      ctx.drawImage(cv, -w / 2, -h / 2, w, h);
    }
    ctx.setTransform(sx, 0, 0, sy, 0, headroom * sy);
    ctx.globalAlpha = 1;
    if (hasBursts) decorate(o, f, L, g);
    else bursts.clear();
  }
  function ch(t) {
    raf = 0;
    if (!ar || !game.open || document.hidden || showing || book) return stopFrames();
    const elapsed = Math.max(0, t - cp) / 1000;
    cp = t;
    // Keep an isolated late frame to one normal step, even at 90/120 Hz.
    // Adapt to a sustained refresh change without letting a notification skew the estimate.
    const stalled = elapsed > cadence * 1.5;
    const a = stalled ? cadence : Math.min(elapsed, 0.05);
    if (elapsed > 0) {
      const sample = Math.min(elapsed, 0.05, 2 * cadence);
      cadence += (sample - cadence) * (stalled ? 0.08 : 0.18);
      if (stalled || elapsed > 0.024) busyUntil = t + 450;
    }
    clock += a * 1000;
    // Never rewind visible ribbons after a late frame. Scoring and effects
    // sample the native timeline. Actual pauses still go through stopFrames.
    if (ribbonSpeed) sampleRows();
    else if (!celebration && a) {
      const travel = vis * a * (reverseFlip ? -1 : 1);
      for (const r of l) place(r, r.offset + r.dir * travel);
    }
    if (vis !== S) {
      vis += (S - vis) * (1 - Math.exp(-a * cn));
      if (Math.abs(vis - S) < 0.3) vis = S;
    }
    if (!celebration) checkRelay();
    aU(a);
    if (celebration) stopRows();
    else coast();
    if (stalled && fading) syncFade();
    da(a);
    if (
      celebration > 0 &&
      celebrationAge >= 4.5 &&
      clock >= aL &&
      !aF.length &&
      !am.length &&
      !av.length
    ) {
      clearEffects();
      bursts.clear();
      // Leave one static ring when the celebration loop sleeps.
      if (relayRow >= 0) drawRelay();
      cq = relayRow >= 0;
      return;
    }
    raf = requestAnimationFrame(ch);
  }
  function resetProgress() {
    closeBook(false);
    // Prevent queued saves or pagehide from restoring erased data.
    finishAward(true);
    medals = qualified = tier = 0;
    claimed.length = 0;
    cleared = true;
    savedState = undefined;
    savedBest = 0;
    badgesDirty = false;
    H.clear();
    if (readyText) dropText(readyText);
    readyText = null;
    if (readyRelay) dropText(readyRelay);
    readyRelay = null;
    queuePerfect();
    attempts = hits = mastery = 0;
    showAccuracy();
    clearStreak();
    best = taps = T = bD = ac = ay = bs = meteorCooldown = meteorTaps = tapProgress = 0;
    displayPins();
    z = celebration = celebrationAge = celebrationBurst = aL = 0;
    reverseFlip = false;
    remaining = skyId = tone = 0;
    aw = 1;
    O = 'core';
    aI = 4;
    offerId = -1;
    offerEntered = false;
    resetRelay();
    aT = 20 + Math.floor(Math.random() * 12);
    setSky();
    stopRows();
    vis = S = ba;
    cadence = 1 / 60;
    busyUntil = nextBurst = 0;
    lastBurst = -Infinity;
    bursts.clear();
    for (const list of [aF, am, av]) while (list.length) release(list, list.length - 1);
    pd.fill(0);
    live.fill(0);
    clearEffects();
    B.classList.remove('celebrating');
    aJ(0);
    bd(false);
    clearTimer();
    showTaps(false);
    X();
    cu();
  }
  // Resume deferred work after closing a dialog or leaving the page.
  document.addEventListener($2, warmNext);
  game.addEventListener('close', () => { perfectQueued = true; });
  addEventListener('starsync:reset', resetProgress);
  addEventListener('storage', (e) => {
    if (e.key === cA && e.newValue === null) resetProgress();
    else if (e.key === cA) savedState = undefined;
  });
  // Opening the game dialog counts as the start action.
  S = Q();
  B.classList.add('on');
  cu();
})();
