// ponytail: vanilla JS, no CDN, so pages work on offline lab machines.
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const el = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); Object.assign(e, attrs); if (html) e.innerHTML = html; return e; };

  // ---------- Interactive flow: any .flow whose spans have data-d ----------
  function upgradeFlow(flow) {
    const nodes = $$('span', flow).filter(n => n.dataset.d);
    if (!nodes.length) return;
    flow.classList.add('iflow');
    const scenario = flow.dataset.scenario ? JSON.parse(flow.dataset.scenario) : nodes.map((_, i) => ({ i }));
    const panel = el('div', { className: 'iflow-panel' }, '<span class="muted">Click a box, or press ▶ Play to walk through the flow.</span>');
    const bar = el('div', { className: 'iflow-bar' });
    const play = el('button', { type: 'button' }, '▶ Play');
    const step = el('button', { type: 'button' }, 'Step →');
    const reset = el('button', { type: 'button' }, 'Reset');
    const counter = el('span', { className: 'iflow-count' });
    bar.append(play, step, reset, counter);
    flow.after(bar); bar.after(panel);
    let pos = -1, timer = null;
    const show = (i, text, label) => {
      nodes.forEach(n => n.classList.remove('on'));
      nodes[i].classList.add('on');
      panel.innerHTML = `<b>${label || nodes[i].textContent}</b><br>${text || nodes[i].dataset.d}`;
    };
    const advance = () => {
      if (pos >= scenario.length - 1) { stop(); return false; }
      pos++;
      const s = scenario[pos];
      show(s.i, s.t, s.l);
      counter.textContent = `step ${pos + 1} / ${scenario.length}`;
      return true;
    };
    const stop = () => { clearInterval(timer); timer = null; play.textContent = '▶ Play'; };
    play.onclick = () => {
      if (timer) return stop();
      if (pos >= scenario.length - 1) pos = -1;
      advance(); play.textContent = '❚❚ Pause';
      timer = setInterval(() => advance() || stop(), 1800);
    };
    step.onclick = () => { stop(); if (pos >= scenario.length - 1) pos = -1; advance(); };
    reset.onclick = () => { stop(); pos = -1; counter.textContent = ''; nodes.forEach(n => n.classList.remove('on')); panel.innerHTML = '<span class="muted">Click a box, or press ▶ Play.</span>'; };
    nodes.forEach((n, i) => { n.tabIndex = 0; n.setAttribute('role', 'button');
      n.onclick = () => { stop(); show(i); };
      n.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); n.click(); } };
    });
  }

  // ---------- Embedding 2D playground ----------
  function embed2d(root) {
    const docs = [
      { t: 'Students must maintain 75% attendance to sit exams', x: .9, y: .1, s: 'faq.txt line 3' },
      { t: 'Scholarship: 80 marks and 75% attendance', x: .7, y: .05, s: 'policy.pdf p.1' },
      { t: 'Library open Mon–Fri, 9 AM to 6 PM', x: .05, y: .9, s: 'faq.txt line 2' },
      { t: 'Exam registration closes 7 days before exam', x: .45, y: .7, s: 'policy.pdf p.1' },
      { t: 'AI elective: minimum 60 marks', x: .3, y: .2, s: 'policy.pdf p.1' },
    ];
    const presets = [
      ['How many classes can I skip?', .8, .2], ['When can I visit the library?', .1, .8],
      ['Last date to register for exams?', .4, .75], ['Can I join the AI course?', .3, .3],
    ];
    const W = 340, P = 30;
    const sx = v => P + v * (W - 2 * P), sy = v => W - P - v * (W - 2 * P);
    const inv = (px, py) => [Math.min(1, Math.max(0, (px - P) / (W - 2 * P))), Math.min(1, Math.max(0, (W - P - py) / (W - 2 * P)))];
    root.innerHTML = `<div class="e2d"><svg viewBox="0 0 ${W} ${W}" role="img" aria-label="2D embedding plot"></svg>
      <div><div class="e2d-presets"></div><p class="muted" style="margin:6px 0">Drag the ★ or pick a question. Lines join the 3 nearest documents (top-k = 3).</p><p class="muted" style="margin:4px 0"></p><ol class="e2d-list"></ol></div></div>`;
    const svg = $('svg', root), list = $('.e2d-list', root);
    let q = { x: .8, y: .2, label: presets[0][0] };
    presets.forEach(([l, x, y]) => { const b = el('button', { type: 'button' }, l); b.onclick = () => { q = { x, y, label: l }; draw(); }; $('.e2d-presets', root).append(b); });
    function draw() {
      const ranked = docs.map(d => ({ ...d, dist: Math.hypot(d.x - q.x, d.y - q.y) })).sort((a, b) => a.dist - b.dist);
      let g = `<line x1="${P}" y1="${W - P}" x2="${W - P}" y2="${W - P}" class="axis"/><line x1="${P}" y1="${P}" x2="${P}" y2="${W - P}" class="axis"/>
        <text x="${W / 2}" y="${W - 6}" class="axl">about attendance →</text><text x="12" y="${W / 2}" class="axl" transform="rotate(-90 12 ${W / 2})">about time / dates →</text>`;
      ranked.slice(0, 3).forEach((d, i) => g += `<line x1="${sx(q.x)}" y1="${sy(q.y)}" x2="${sx(d.x)}" y2="${sy(d.y)}" class="nn n${i}"/>`);
      docs.forEach((d, i) => g += `<circle cx="${sx(d.x)}" cy="${sy(d.y)}" r="7" class="doc"/><text x="${sx(d.x) + 10}" y="${sy(d.y) + 4}" class="dl">D${i + 1}</text>`);
      g += `<text x="${sx(q.x)}" y="${sy(q.y) + 8}" class="star" text-anchor="middle">★</text>`;
      svg.innerHTML = g;
      list.previousElementSibling.innerHTML = `<b>Query:</b> “${q.label}”`;
      list.innerHTML = ranked.map((d, i) => `<li class="${i < 3 ? 'hit' : 'miss'}">D${docs.indexOf(docs.find(x => x.t === d.t)) + 1} · ${d.t} <span class="muted">[${d.s}] dist ${d.dist.toFixed(2)}</span></li>`).join('');
    }
    let drag = false;
    const move = e => { if (!drag) return; const r = svg.getBoundingClientRect(); const [x, y] = inv((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * W / r.height); q = { x, y, label: 'your custom point' }; draw(); };
    svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); move(e); });
    svg.addEventListener('pointermove', move);
    svg.addEventListener('pointerup', () => drag = false);
    draw();
  }

  // ---------- Chunking visualiser ----------
  function chunker(root) {
    const text = 'CampusIQ fictional academic policy. AI elective: minimum 60 marks in prerequisite course. Cloud Computing: minimum 55 marks. Data Analytics: minimum 50 marks. Scholarship: minimum 80 marks and 75 percent attendance. Exam registration closes 7 days before the examination. Attendance requirement: students must maintain at least 75 percent attendance to sit the semester examination.';
    root.innerHTML = `<div class="ck-ctl"><label>chunk_size <input type="range" min="40" max="300" value="120" data-k="size"> <b data-v="size"></b></label>
      <label>chunk_overlap <input type="range" min="0" max="80" value="20" data-k="ov"> <b data-v="ov"></b></label></div>
      <div class="ck-out"></div><p class="ck-note muted"></p>`;
    const out = $('.ck-out', root), note = $('.ck-note', root);
    const draw = () => {
      const size = +$('[data-k=size]', root).value; let ov = +$('[data-k=ov]', root).value;
      if (ov >= size) ov = size - 1;
      $('[data-v=size]', root).textContent = size; $('[data-v=ov]', root).textContent = ov;
      const chunks = [];
      for (let s = 0; s < text.length; s += size - ov) { chunks.push([s, Math.min(text.length, s + size)]); if (s + size >= text.length) break; }
      out.innerHTML = chunks.map(([a, b], i) => {
        const prevEnd = i ? chunks[i - 1][1] : a; const o = Math.max(a, Math.min(prevEnd, b));
        return `<div class="ck c${i % 4}"><span class="ck-n">#${i + 1}</span>${o > a ? `<mark>${text.slice(a, o)}</mark>` : ''}${text.slice(o, b)}</div>`;
      }).join('');
      const broken = chunks.filter(([a, b]) => b < text.length && /\w/.test(text[b]) && /\w/.test(text[b - 1])).length;
      note.innerHTML = `${chunks.length} chunks. Highlighted text = overlap repeated from the previous chunk. ${broken} chunks end mid-word. ` +
        `This toy splitter cuts at exact character counts; LangChain's <code>RecursiveCharacterTextSplitter</code> prefers to cut at paragraph, line, then space boundaries.`;
    };
    $$('input', root).forEach(i => i.oninput = draw); draw();
  }

  // ---------- Agent simulator (mirrors campusiq/tools.py) ----------
  function agentsim(root) {
    const catalogue = [
      { name: 'Artificial Intelligence', aliases: ['AI', 'AI elective'], minimum: 60 },
      { name: 'Cloud Computing', aliases: ['cloud'], minimum: 55 },
      { name: 'Data Analytics', aliases: ['analytics'], minimum: 50 },
    ];
    const search = n => catalogue.find(c => [c.name, ...c.aliases].map(x => x.toLowerCase()).includes(n.trim().toLowerCase())) || { error: 'Course not found' };
    root.innerHTML = `<div class="as-ctl"><label>Course <input value="AI" data-k="c" size="12"></label>
      <label>Marks <input value="72" data-k="m" size="5"></label><button type="button" data-a="run">Run agent</button><button type="button" data-a="next" disabled>Next step →</button></div>
      <ol class="as-trace"></ol><div class="as-approve" hidden><button type="button" data-a="yes" class="ok">✔ Approve (human)</button><button type="button" data-a="no" class="no">✘ Reject (human)</button></div><div class="as-out"></div>`;
    const trace = $('.as-trace', root), out = $('.as-out', root), appr = $('.as-approve', root), next = $('[data-a=next]', root);
    let steps = [], i = 0, draft = null;
    const add = (who, html) => { const li = el('li', { className: 'as-' + who }, `<span class="as-who">${who}</span> ${html}`); trace.append(li); };
    $('[data-a=run]', root).onclick = () => {
      trace.innerHTML = out.innerHTML = ''; appr.hidden = true; draft = null; i = 0;
      const course = $('[data-k=c]', root).value, raw = $('[data-k=m]', root).value.trim();
      const marks = /^-?\d+$/.test(raw) ? +raw : raw;
      steps = [['user', `Check ${course} eligibility for ${raw} marks and draft a ticket.`],
               ['model', `requests tool <code>search_course(name="${course}")</code>`]];
      const c = search(course);
      steps.push(['host', `validates + runs it → <code>${JSON.stringify(c.error ? c : { name: c.name, minimum: c.minimum })}</code>`]);
      if (c.error) steps.push(['model', 'Final: I could not find that course. Which course did you mean?']);
      else {
        steps.push(['model', `requests tool <code>check_eligibility(name="${c.name}", marks=${JSON.stringify(marks)})</code>`]);
        if (typeof marks !== 'number' || marks < 0 || marks > 100) {
          steps.push(['host', '<code>{"error": "Marks must be an integer from 0 to 100"}</code> (no action taken)']);
          steps.push(['model', 'Final: marks must be a whole number from 0 to 100. Please re-enter.']);
        } else {
          const ok = marks >= c.minimum;
          steps.push(['host', `catalogue minimum = ${c.minimum} → <code>{"eligible": ${ok}}</code>`]);
          steps.push(['model', 'requests tool <code>draft_ticket(category="academic", …)</code>']);
          draft = { category: 'academic', description: `Eligibility query for ${c.name}: ${ok ? 'eligible' : 'not eligible'}`, status: 'pending_approval' };
          steps.push(['host', `<code>${JSON.stringify(draft)}</code>`]);
          steps.push(['model', `Final: You are ${ok ? '' : '<b>not</b> '}eligible (${marks} vs minimum ${c.minimum}). I drafted a ticket; it is <b>pending your approval</b>. I cannot submit it.`]);
        }
      }
      next.disabled = false; next.click();
    };
    next.onclick = () => {
      if (i < steps.length) { add(...steps[i]); i++; }
      if (i >= steps.length) { next.disabled = true; if (draft) appr.hidden = false; out.innerHTML = `<p class="muted">${i} messages · recursion_limit 12 · decide_ticket is <b>not</b> in the model's tool list.</p>`; }
    };
    const decide = ok => { appr.hidden = true; out.innerHTML = ok
      ? `<div class="fact">Host calls <code>decide_ticket(draft, True)</code> → <code>{"status": "simulated_created", "ticket_id": "DEMO-${Math.random().toString(16).slice(2, 10)}"}</code></div>`
      : `<div class="myth">Host calls <code>decide_ticket(draft, False)</code> → <code>{"status": "rejected"}</code>. No ticket ID created.</div>`; };
    $('[data-a=yes]', root).onclick = () => decide(true);
    $('[data-a=no]', root).onclick = () => decide(false);
  }

  // ---------- Streamlit rerun visualiser ----------
  function rerun(root) {
    const lines = ['page = st.sidebar.radio(...)', "if page == 'Support ticket':", "  if st.button('Check and draft'):", "    st.session_state['draft'] = draft", "  if st.session_state.get('draft'):", "    show draft + Approve / Reject", "    if Approve: receipt = decide_ticket(...)"];
    root.innerHTML = `<div class="rr-ctl"><button type="button" data-e="load">Page loads</button><button type="button" data-e="check">Click “Check and draft”</button><button type="button" data-e="approve">Click “Approve”</button>
      <label><input type="checkbox" checked data-k="ss"> use st.session_state</label></div><div class="rr"><pre class="rr-code"></pre><div class="rr-state"></div></div>`;
    let state = {}, run = 0;
    const paint = (hit, msg) => {
      $('.rr-code', root).innerHTML = lines.map((l, i) => `<span class="${hit.includes(i) ? 'rr-on' : ''}">${l.replace(/</g, '&lt;')}</span>`).join('\n');
      $('.rr-state', root).innerHTML = `<b>Rerun #${run}</b> (whole script, top to bottom)<br>session_state = <code>${JSON.stringify(state)}</code><br><span class="muted">${msg}</span>`;
    };
    $$('button', root).forEach(b => b.onclick = () => {
      const ss = $('[data-k=ss]', root).checked; run++;
      if (!ss) state = {};
      if (b.dataset.e === 'load') { state = {}; run = 1; paint([0, 1, 4], 'Fresh start. Nothing drafted yet.'); }
      if (b.dataset.e === 'check') { state.draft = 'pending_approval'; paint([0, 1, 2, 3, 4, 5], 'Draft saved. Approve/Reject buttons appear.'); }
      if (b.dataset.e === 'approve') {
        if (!state.draft) return paint([0, 1, 4], ss ? 'No draft pending, so nothing to approve.' : 'Without session_state the draft was forgotten on rerun, so the Approve click does nothing. This is the classic Streamlit bug.');
        delete state.draft; state.receipt = 'simulated_created'; paint([0, 1, 4, 5, 6], 'Draft popped and receipt stored. A double click cannot create two tickets.');
      }
    });
    paint([], 'Press “Page loads”.');
  }

  // ---------- Rubric calculator ----------
  function rubric(root) {
    const items = [[30, 'Functionality', ['Works for expected inputs', 'Works live in the app or CLI', 'Plugged into CampusIQ']],
      [25, 'Grounding', ['Answer cites file/page/line', 'Rule lives in data, not prompt', 'Unknowns return "insufficient evidence"']],
      [25, 'Safety & testing', ['Input validation', 'Boundary tests (at and below threshold)', 'Tests actually executed', 'Approval before any action']],
      [20, 'Design & demo', ['Flow diagram shown', 'Roles explained', 'At least one limitation stated']]];
    root.innerHTML = items.map(([pts, name, checks], k) => `<div class="card rb"><h3>${name} <span class="muted">/ ${pts}</span></h3>${checks.map(c => `<label><input type="checkbox" data-g="${k}"> ${c}</label>`).join('')}</div>`).join('') + '<div class="rb-total"></div>';
    const calc = () => { let t = 0; items.forEach(([pts], k) => { const cs = $$(`[data-g="${k}"]`, root); t += pts * cs.filter(c => c.checked).length / cs.length; });
      $('.rb-total', root).innerHTML = `Estimated score: <b>${Math.round(t)}</b> / 100`; };
    $$('input', root).forEach(c => c.onchange = calc); calc();
  }

  document.addEventListener('DOMContentLoaded', () => {
    $$('.flow').forEach(upgradeFlow);
    $$('[data-widget=embed2d]').forEach(embed2d);
    $$('[data-widget=chunker]').forEach(chunker);
    $$('[data-widget=agentsim]').forEach(agentsim);
    $$('[data-widget=rerun]').forEach(rerun);
    $$('[data-widget=rubric]').forEach(rubric);
  });
})();
