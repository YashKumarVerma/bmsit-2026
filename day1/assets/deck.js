// Presenter deck: ←/→ or Space to move, P = presenter window, N = notes, F = fullscreen, Home/End.
(function () {
  const slides = Array.from(document.querySelectorAll('.slide'));
  if (!slides.length) return;
  const presenter = new URLSearchParams(location.search).has('presenter');
  document.body.classList.add('deck', presenter ? 'presenter' : 'audience');
  if (presenter) document.title = 'Notes · ' + document.title;
  const bar = document.createElement('div');
  bar.className = 'deck-bar';
  bar.innerHTML = `<button type="button" data-a="prev" aria-label="Previous">←</button><button type="button" data-a="next" aria-label="Next">→</button>
    <span class="deck-count"></span><div class="deck-prog"><i></i></div>
    <span class="deck-clock" title="Time since first slide change. Click to reset.">0:00</span>
    <span class="deck-target"></span>
    <button type="button" data-a="pv">Presenter view (P)</button><button type="button" data-a="notes">Notes (N)</button><button type="button" data-a="fs">Full screen (F)</button>
    <a href="technical.html" class="deck-link">Technical ↗</a><a href="../index.html" class="deck-link">Day 1</a>`;
  document.body.append(bar);
  const q = s => bar.querySelector(s);
  let cur = 0, t0 = null;
  // audience window starts with notes hidden; presenter window always shows them
  if (!presenter) document.body.classList.add('no-notes');
  slides.forEach((sl, i) => {
    const n = sl.querySelector('.notes'), nx = slides[i + 1]?.querySelector('h1,h2');
    if (n) n.insertAdjacentHTML('beforeend', `<div class="n-upnext">Next slide: <b>${nx ? nx.textContent : '(end)'}</b></div>`);
  });
  let peer = presenter ? window.opener : null;
  addEventListener('message', e => { if (e.data && e.data.deck !== undefined) go(e.data.deck); });

  let bc = null; try { bc = new BroadcastChannel('deck:' + location.pathname); bc.onmessage = e => go(e.data); } catch (e) {}
  function nav(n) { if (!t0) t0 = Date.now(); go(n); bc?.postMessage(cur); try { peer && !peer.closed && peer.postMessage({ deck: cur }, '*'); } catch (e) {} }
  const openPresenter = () => { peer = window.open(location.pathname + '?presenter#' + (cur + 1), 'deck-presenter', 'popup,width=1100,height=750'); };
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
  const toggleNotes = () => document.body.classList.toggle('no-notes');
  const fs = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  bar.addEventListener('click', e => {
    const a = e.target.dataset.a;
    if (a === 'prev') nav(cur - 1); if (a === 'next') nav(cur + 1);
    if (a === 'notes') toggleNotes(); if (a === 'pv') openPresenter(); if (a === 'fs') fs();
  });
  document.addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); nav(cur + 1); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); nav(cur - 1); }
    else if (e.key === 'Home') nav(0);
    else if (e.key === 'End') nav(slides.length - 1);
    else if (e.key === 'n' || e.key === 'N') toggleNotes();
    else if ((e.key === 'p' || e.key === 'P') && !presenter) openPresenter();
    else if (e.key === 'f' || e.key === 'F') fs();
  });
  go((parseInt(location.hash.slice(1), 10) || 1) - 1);
})();
