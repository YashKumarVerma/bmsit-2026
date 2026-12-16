// Presenter deck: ←/→ or Space to move, N = notes, F = fullscreen, Home/End.
(function () {
  const slides = Array.from(document.querySelectorAll('.slide'));
  if (!slides.length) return;
  document.body.classList.add('deck');
  const bar = document.createElement('div');
  bar.className = 'deck-bar';
  bar.innerHTML = `<button type="button" data-a="prev" aria-label="Previous">←</button><button type="button" data-a="next" aria-label="Next">→</button>
    <span class="deck-count"></span><div class="deck-prog"><i></i></div>
    <span class="deck-clock" title="Time since first slide change. Click to reset.">0:00</span>
    <span class="deck-target"></span>
    <button type="button" data-a="notes">Notes (N)</button><button type="button" data-a="fs">Full screen (F)</button>
    <a href="technical.html" class="deck-link">Technical ↗</a><a href="../index.html" class="deck-link">Day 1</a>`;
  document.body.append(bar);
  const q = s => bar.querySelector(s);
  let cur = 0, t0 = null;
  try { if (localStorage.getItem('deck-notes') === 'off') document.body.classList.add('no-notes'); } catch (e) {}

  let bc = null; try { bc = new BroadcastChannel('deck:' + location.pathname); bc.onmessage = e => go(e.data); } catch (e) {}
  function nav(n) { if (!t0) t0 = Date.now(); go(n); bc?.postMessage(cur); }
  function go(n) {
    cur = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach((s, i) => s.classList.toggle('active', i === cur));
    q('.deck-count').textContent = `${cur + 1} / ${slides.length}`;
    q('.deck-prog i').style.width = `${(100 * (cur + 1)) / slides.length}%`;
    q('.deck-target').textContent = slides[cur].dataset.time ? `slot ${slides[cur].dataset.time}` : '';
    history.replaceState(null, '', '#' + (cur + 1));
    slides[cur].querySelector('.sc')?.scrollTo(0, 0);
  }
  setInterval(() => { if (!t0) return; const s = Math.floor((Date.now() - t0) / 1000); q('.deck-clock').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000);
  q('.deck-clock').onclick = () => { t0 = Date.now(); };
  const toggleNotes = () => { const off = document.body.classList.toggle('no-notes'); try { localStorage.setItem('deck-notes', off ? 'off' : 'on'); } catch (e) {} };
  const fs = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  bar.addEventListener('click', e => {
    const a = e.target.dataset.a;
    if (a === 'prev') nav(cur - 1); if (a === 'next') nav(cur + 1);
    if (a === 'notes') toggleNotes(); if (a === 'fs') fs();
  });
  document.addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); nav(cur + 1); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); nav(cur - 1); }
    else if (e.key === 'Home') nav(0);
    else if (e.key === 'End') nav(slides.length - 1);
    else if (e.key === 'n' || e.key === 'N') toggleNotes();
    else if (e.key === 'f' || e.key === 'F') fs();
  });
  go((parseInt(location.hash.slice(1), 10) || 1) - 1);
})();
