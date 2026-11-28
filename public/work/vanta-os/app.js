/*
 * VANTA OS: interface shell.
 * Live: speaks the same Socket.IO protocol as the Vanta core (chat / orchestrate / status / response).
 * Demo: when no core is reachable, a scripted brain shows how the system behaves.
 */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(location.search);
  const LOCAL = ['localhost', '127.0.0.1', ''].includes(location.hostname);
  // Only try the local core when served locally (or when ?core= is given), so public visitors never get a local-network prompt.
  const CORE_URL = params.get('core') || (LOCAL ? 'http://localhost:5000' : '');

  const el = {
    stream: $('#stream'), input: $('#input'), form: $('#command'), send: $('.send'), mic: $('#mic'),
    status: $('#status'), statusText: $('#statusText'), hello: $('#hello'), clock: $('#clock'),
    tasks: $('#tasks'), watchers: $('#watchers'), guardCount: $('#guardCount'), guardLast: $('#guardLast'),
    kvLink: $('#kvLink'), kvLatency: $('#kvLatency'), kvModel: $('#kvModel'), modeNote: $('#modeNote'),
    systems: $('#systems'), sysBtn: $('#sysBtn'), alertCount: $('#alertCount'), voice: $('#voiceToggle'),
  };

  /* ---------- Orb ---------- */
  const orb = (() => {
    const cv = $('#orb');
    const ctx = cv.getContext('2d');
    const N = matchMedia('(max-width: 640px)').matches ? 150 : 230;
    const pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      pts.push([Math.cos(golden * i) * r, y, Math.sin(golden * i) * r, Math.random() * 6.28]);
    }
    let state = 'idle', energy = 0, rot = 0, raf = 0, size = 0, dpr = 1, last = performance.now();
    const target = { idle: 0.15, listening: 0.55, thinking: 0.8, speaking: 0.65 };
    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      size = cv.clientWidth;
      cv.width = cv.height = Math.round(size * dpr);
    }
    function frame(now) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      energy += ((target[state] ?? 0.15) - energy) * Math.min(1, dt * 3);
      rot += dt * (0.18 + energy * 0.9);
      const t = now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const c = size / 2, R = size * 0.27;
      // halo
      const g = ctx.createRadialGradient(c, c, R * 0.2, c, c, R * 1.9);
      g.addColorStop(0, `rgba(143,211,255,${0.16 + energy * 0.18})`);
      g.addColorStop(1, 'rgba(143,211,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, size, size);
      // HUD rings
      ctx.lineWidth = 1;
      [[1.42, 0.6, 0.22], [1.62, -0.35, 0.12], [1.82, 0.2, 0.07]].forEach(([k, sp, a], i) => {
        ctx.strokeStyle = `rgba(143,211,255,${a + energy * 0.1})`;
        ctx.beginPath();
        const s0 = t * sp + i;
        ctx.arc(c, c, R * k, s0, s0 + Math.PI * (0.6 + i * 0.25));
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(c, c, R * k, s0 + Math.PI, s0 + Math.PI * (1.25 + i * 0.1));
        ctx.stroke();
      });
      // particle sphere
      const cr = Math.cos(rot), sr = Math.sin(rot), tilt = 0.38, ct = Math.cos(tilt), st = Math.sin(tilt);
      for (const [x, y, z, ph] of pts) {
        let X = x * cr - z * sr, Z = x * sr + z * cr;
        let Y = y * ct - Z * st; Z = y * st + Z * ct;
        const wob = 1 + (state === 'speaking' ? Math.sin(t * 9 + ph * 3) * 0.06 * energy : 0) + Math.sin(t * 1.4 + ph) * 0.015;
        const px = c + X * R * wob, py = c + Y * R * wob;
        const depth = (Z + 1) / 2;
        ctx.fillStyle = `rgba(${200 + depth * 55},${230 + depth * 25},255,${0.12 + depth * (0.55 + energy * 0.3)})`;
        const s = 0.6 + depth * 1.5 + energy * 0.5;
        ctx.fillRect(px - s / 2, py - s / 2, s, s);
      }
      // core
      ctx.fillStyle = `rgba(143,211,255,${0.55 + energy * 0.4})`;
      ctx.beginPath();
      ctx.arc(c, c, 2.2 + energy * 3 + (state === 'thinking' ? Math.sin(t * 8) * 1.2 : 0), 0, 7);
      ctx.fill();
      if (!reduce && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    addEventListener('resize', () => { resize(); frame(performance.now()); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
    resize();
    reduce ? frame(performance.now()) : start();
    return {
      set(s) { state = s; document.body.dataset.state = s; if (reduce) frame(performance.now()); },
    };
  })();

  /* ---------- Clock & greeting (Lagos time) ---------- */
  function tick() {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
    el.clock.textContent = `${parts} WAT`;
    const h = +parts.slice(0, 2);
    el.hello.textContent = `${h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'}, Akeem.`;
  }
  tick();
  setInterval(tick, 20000);

  /* ---------- Conversation ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  const stage = $('#stage');
  const scrollDown = () => stage.scrollTo({ top: stage.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });

  function addYou(text) {
    document.body.classList.add('talking');
    const li = document.createElement('li');
    li.className = 'msg you';
    li.innerHTML = `<span class="who">You</span><div class="text">${esc(text)}</div>`;
    el.stream.append(li);
    scrollDown();
  }
  function thinking() {
    const li = document.createElement('li');
    li.className = 'msg vanta';
    li.innerHTML = '<span class="who">Vanta</span><div class="typing" aria-label="Vanta is thinking"><i></i><i></i><i></i></div>';
    el.stream.append(li);
    scrollDown();
    orb.set('thinking');
    return li;
  }
  /** Reveal a reply word by word while the orb "speaks". */
  function say(li, text, cards = '') {
    li.innerHTML = `<span class="who">Vanta</span><div class="text"></div>${cards ? `<div class="cards">${cards}</div>` : ''}`;
    const box = li.querySelector('.text');
    const words = text.split(' ');
    orb.set('speaking');
    speak(text);
    if (reduce) { box.innerHTML = md(text); done(); return; }
    let i = 0;
    const step = () => {
      i = Math.min(words.length, i + 2);
      box.innerHTML = md(words.slice(0, i).join(' '));
      if (i < words.length) setTimeout(step, 28); else done();
    };
    step();
    function done() { setTimeout(() => orb.set('idle'), 500); el.send.disabled = false; scrollDown(); }
  }

  /* ---------- Voice ---------- */
  let voiceOn = false;
  el.voice.addEventListener('click', () => {
    voiceOn = !voiceOn;
    el.voice.setAttribute('aria-pressed', String(voiceOn));
    if (!voiceOn) speechSynthesis?.cancel();
  });
  function speak(text) {
    if (!voiceOn || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\*\*|`/g, ''));
    u.rate = 1.04;
    u.pitch = 0.95;
    const v = speechSynthesis.getVoices().find((x) => /en-GB/i.test(x.lang) && /male|daniel|george|arthur/i.test(x.name)) || speechSynthesis.getVoices().find((x) => /^en/i.test(x.lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  }
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) el.mic.hidden = true;
  let rec = null;
  el.mic.addEventListener('click', () => {
    if (rec) { rec.stop(); return; }
    rec = new Rec();
    rec.lang = 'en-NG';
    rec.interimResults = true;
    el.mic.classList.add('on');
    orb.set('listening');
    rec.onresult = (e) => { el.input.value = [...e.results].map((r) => r[0].transcript).join(''); grow(); };
    rec.onend = () => {
      el.mic.classList.remove('on');
      rec = null;
      orb.set('idle');
      if (el.input.value.trim()) el.form.requestSubmit();
    };
    rec.onerror = () => rec?.stop();
    rec.start();
  });

  /* ---------- Systems panel helpers ---------- */
  let alerts = 1, blocked = 0;
  const flash = (name) => { const c = document.querySelector(`[data-card="${name}"]`); if (!c) return; c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 900); };
  function setAlerts(n) { alerts = n; el.alertCount.textContent = n ? String(n) : ''; }
  function addTask(name, steps, onDone) {
    const empty = el.tasks.querySelector('.empty');
    if (empty) empty.remove();
    const li = document.createElement('li');
    li.innerHTML = `<div class="t-h"><span>${esc(name)}</span><em>running</em></div><div class="progress"><i></i></div>`;
    el.tasks.prepend(li);
    flash('tasks');
    const bar = li.querySelector('.progress i');
    let k = 0;
    const next = () => {
      k++;
      bar.style.transform = `scaleX(${k / steps})`;
      if (k < steps) return setTimeout(next, 700);
      li.querySelector('em').textContent = 'done';
      onDone?.();
    };
    setTimeout(next, 500);
  }

  /* ---------- Demo brain ---------- */
  const BLOCK = /(^|[\s;&|])(sudo|rm|curl|wget|bash|sh|zsh|powershell|pwsh|cmd|del|format|mkfs|chmod|chown)\b|\.\.\//i;
  function demo(text, mode) {
    const li = thinking();
    const lower = text.toLowerCase();
    const wait = 700 + Math.random() * 500;
    setTimeout(() => {
      const hit = text.match(BLOCK);
      if (hit) {
        blocked++;
        el.guardCount.textContent = blocked;
        el.guardLast.innerHTML = `Last blocked: <code>${esc(text.trim().slice(0, 40))}</code>`;
        flash('guard');
        const cmd = (hit[2] || '../').trim();
        return say(li, `I won't run that. **${cmd}** isn't on my allowlist, and nothing I run ever touches a shell. If you need files cleaned up, tell me which ones and I'll stage the change for you to approve.`,
          `<div class="mini bad"><div class="mini-h"><b>Blocked by command guard</b><span>policy · allowlist</span></div><code>${esc(text.trim())}</code></div>`);
      }
      if (/brief|today|morning|status|update|what.?s new/.test(lower)) {
        return say(li, `Here's where things stand. **Mira** is green on main. Your fintech feed has **1 new item** waiting. The portfolio deploy is live. The guard log is ${blocked ? `showing ${blocked} blocked command${blocked > 1 ? 's' : ''}` : 'clean'}.`,
          `<div class="mini"><div class="mini-h"><b>Today</b><span>${el.clock.textContent}</span></div><ol class="steps"><li class="done">Mira · tests on main<em>passing</em></li><li class="run">Fintech news · Nigeria<em>1 new</em></li><li class="done">Portfolio · deploy<em>live</em></li></ol></div>`);
      }
      if (/test/.test(lower)) {
        say(li, `Running the test suite on **Mira**. \`npm\` is on the allowlist, so this goes straight through. I'll report back when it's done.`,
          `<div class="mini"><div class="mini-h"><b>Task</b><span>workspace · mira</span></div><ol class="steps"><li class="done">Resolve workspace<em>~/projects/mira</em></li><li class="run">npm test<em>allowlisted</em></li><li>Summarise results<em>queued</em></li></ol></div>`);
        return addTask('Run tests · Mira', 4, () => {
          const r = thinking();
          setTimeout(() => say(r, `Tests finished on **Mira**: everything passed, and nothing new is failing since the last run.`, `<div class="mini ok"><div class="mini-h"><b>Tests passed</b><span>mira · main</span></div></div>`), 600);
        });
      }
      if (/news|watch|monitor|keep an eye/.test(lower)) {
        const topic = (text.match(/(?:on|about|for)\s+(.+)$/i)?.[1] || 'that topic').replace(/[?.!]+$/, '');
        const li2 = document.createElement('li');
        li2.innerHTML = `<i class="ok"></i><span><b>${esc(topic.charAt(0).toUpperCase() + topic.slice(1))}</b>news · keywords</span><em>new</em>`;
        el.watchers.append(li2);
        flash('watchers');
        setAlerts(alerts + 1);
        return say(li, `Watching **${topic}**. The daemon checks the feeds on a schedule and only pings you when something actually matches, not every time a page changes.`);
      }
      if (mode === 'orchestrate' || /build|plan|create|design|ship/.test(lower)) {
        return say(li, `Here's how I'd route it. I'll split the work, send each part to the right specialist, then merge and check the result before anything touches your files.`,
          `<div class="mini"><div class="mini-h"><b>Orchestration plan</b><span>${mode}</span></div><ol class="steps"><li class="done">Break down the request<em>planner</em></li><li class="run">Research &amp; draft<em>specialists</em></li><li>Merge the strongest answers<em>core</em></li><li>Stage changes for your approval<em>guard</em></li></ol></div>`);
      }
      if (/^(hi|hello|hey|yo)\b/.test(lower)) return say(li, `Hello. I'm here. Ask me for a brief, give me a task, or tell me what to keep an eye on.`);
      if (/who are you|what are you|what is vanta|what can you do/.test(lower)) {
        return say(li, `I'm **Vanta**, a personal AI system Akeem is building: one assistant that watches projects and feeds, runs tasks inside a locked-down workspace, and talks back. You're seeing the interface in demo mode. The full core is still in development.`);
      }
      if (mode === 'task') {
        return say(li, `Task noted: “${text.trim()}”. I'd plan it, run each step inside the workspace, and show you the diff before anything is final.`,
          `<div class="mini"><div class="mini-h"><b>Task plan</b><span>task mode</span></div><ol class="steps"><li class="done">Understand the goal</li><li class="run">Plan the steps</li><li>Run inside the workspace</li><li>Show the result</li></ol></div>`);
      }
      say(li, `I'm in demo mode right now, so I can't reach the model. With the core connected, I'd answer that directly. Try asking for a **brief**, a **test run**, or something to **watch**.`);
    }, wait);
  }

  /* ---------- Live core (Socket.IO) ---------- */
  let socket = null, live = false, pending = null, sentAt = 0;
  function setStatus(kind, text) {
    el.status.className = `status ${kind}`;
    el.statusText.textContent = text;
  }
  function goDemo() {
    live = false;
    setStatus('demo', 'Demo mode · core offline');
    el.kvLink.textContent = 'demo';
    el.kvLatency.textContent = '—';
  }
  function connect() {
    if (!CORE_URL || typeof window.io !== 'function') return goDemo();
    socket = window.io(CORE_URL, { reconnection: true, timeout: 2500 });
    socket.on('connect', () => { live = true; setStatus('live', 'Core online'); el.kvLink.textContent = 'Socket.IO · live'; });
    socket.on('disconnect', goDemo);
    socket.on('connect_error', goDemo);
    socket.on('status', (p = {}) => { if (p.message) el.kvModel.textContent = p.message; orb.set(/think|busy/i.test(p.state) ? 'thinking' : 'idle'); });
    socket.on('response', (p) => {
      const text = typeof p === 'string' ? p : p?.message || p?.response || p?.text || p?.content || '';
      if (!text) return;
      el.kvLatency.textContent = `${Math.round(performance.now() - sentAt)} ms`;
      say(pending || thinking(), text);
      pending = null;
    });
  }

  /* ---------- Input ---------- */
  let mode = 'chat';
  const notes = { chat: 'Chat mode.', task: 'Task mode: every request becomes a plan.', orchestrate: 'Orchestrate: work is split across specialists.' };
  document.querySelectorAll('.modes button').forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    document.querySelectorAll('.modes button').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    el.modeNote.textContent = notes[mode];
  }));
  function grow() { el.input.style.height = 'auto'; el.input.style.height = `${Math.min(el.input.scrollHeight, 140)}px`; }
  el.input.addEventListener('input', grow);
  el.input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); el.form.requestSubmit(); } });
  el.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = el.input.value.trim();
    if (!text || el.send.disabled) return;
    el.input.value = '';
    grow();
    el.send.disabled = true;
    addYou(text);
    if (live && socket) {
      pending = thinking();
      sentAt = performance.now();
      mode === 'orchestrate' ? socket.emit('orchestrate', { message: text }) : socket.emit('chat', { message: text, think: mode === 'task' });
    } else demo(text, mode);
  });
  document.querySelectorAll('.suggest button').forEach((b) => b.addEventListener('click', () => { el.input.value = b.textContent; el.form.requestSubmit(); }));
  addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); el.input.focus(); }
    if (e.key === 'Escape') toggleSystems(false);
  });

  /* ---------- Systems sheet (phones & tablets) ---------- */
  function toggleSystems(open) {
    const on = open ?? !el.systems.classList.contains('open');
    el.systems.classList.toggle('open', on);
    el.sysBtn.setAttribute('aria-expanded', String(on));
    if (on) setAlerts(0);
  }
  el.sysBtn.addEventListener('click', () => toggleSystems());
  $('#systemsHandle').addEventListener('click', () => toggleSystems(false));
  document.querySelectorAll('.rail-btn[data-panel]').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.rail-btn[data-panel]').forEach((x) => x.classList.toggle('active', x === b));
    if (innerWidth <= 1100 && b.dataset.panel !== 'core') toggleSystems(true);
    flash(b.dataset.panel);
    document.querySelector(`[data-card="${b.dataset.panel}"]`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  }));

  if (innerWidth < 500) el.input.placeholder = 'Ask Vanta anything…';
  connect();
  setTimeout(() => { if (!live) goDemo(); }, CORE_URL ? 3000 : 0);
})();
