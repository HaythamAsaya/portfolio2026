// A ray-traced turntable. Fetch the remaining views only on intent.
(() => {
  const button = document.querySelector('#orbit');
  const poster = button.querySelector('img');
  const canvas = button.querySelector('canvas');
  const context = canvas.getContext('2d');
  const hint = document.querySelector('#drag-hint span');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sheets = new Map(),
    count = 96,
    edge = canvas.width;
  let index = 0,
    last = 0,
    frame = 0,
    drag = null,
    moved = false;
  function sheet(i) {
    if (!sheets.has(i)) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = draw;
      img.onerror = () => {
        sheets.delete(i);
      };
      sheets.set(i, img);
      img.src = 'assets/orbit/spin' + i + '.webp';
    }
    return sheets.get(i);
  }
  function draw() {
    const n = ((Math.round(index) % count) + count) % count;
    if (last === n) return;
    if (n === 0) {
      poster.hidden = false;
      canvas.hidden = true;
      last = 0;
      return;
    }
    const group = Math.floor(n / 16);
    const img = sheet(group);
    if (!img.complete || !img.naturalWidth) return;
    if (n % 16 > 11) sheet((group + 1) % 6);
    if (n % 16 < 4) sheet((group + 5) % 6);
    context.clearRect(0, 0, edge, edge);
    context.drawImage(img, (n % 4) * edge, Math.floor((n % 16) / 4) * edge, edge, edge, 0, 0, edge, edge);
    canvas.hidden = false;
    poster.hidden = true;
    last = n;
  }
  function turn(distance, duration = 640) {
    cancelAnimationFrame(frame);
    const start = index,
      time = performance.now();
    function step(now) {
      const t = reduced.matches ? 1 : Math.min(1, (now - time) / duration);
      index = start + distance * (1 - (1 - t) ** 3);
      draw();
      if (t < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }
  function prime() {
    sheet(0);
    sheet(5);
  }
  button.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(e.key)) return;
    e.preventDefault();
    turn(e.key === 'Home' ? -index : e.key === 'ArrowLeft' ? -8 : 8, 320);
  });
  button.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    prime();
    cancelAnimationFrame(frame);
    drag = { x: e.clientX, start: index, last: e.clientX, time: e.timeStamp, v: 0, id: e.pointerId };
    moved = false;
    button.setPointerCapture(e.pointerId);
  });
  button.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      size = button.clientWidth;
    if (!moved && Math.abs(dx) < 4) return;
    moved = true;
    hint.textContent = 'Rotating';
    drag.v = (e.clientX - drag.last) / Math.max(10, e.timeStamp - drag.time);
    drag.last = e.clientX;
    drag.time = e.timeStamp;
    index = drag.start + (dx * 84) / size;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  });
  function drop(e) {
    if (!drag || drag.id !== e.pointerId) return;
    hint.textContent = 'Drag to rotate';
    if (moved && !reduced.matches && e.timeStamp - drag.time < 65 && Math.abs(drag.v) > 0.08) {
      turn(Math.max(-26, Math.min(26, drag.v * 12)), 550);
    }
    drag = null;
  }
  button.addEventListener('pointerup', drop);
  button.addEventListener('pointercancel', drop);
  button.addEventListener('click', (e) => {
    if (!moved || e.detail === 0) turn(24);
    moved = false;
  });
})();
