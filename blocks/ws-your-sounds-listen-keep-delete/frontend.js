// ── EsaSim block ──────────────────────────────────────────────────────
// Your sounds · listen, keep, delete (ws-your-sounds-listen-keep-delete) · version 1 · view, JavaScript: function render(ctx)
// Every sound take made while the page is open, newest first and kept across runs: play, seek on the waveform, MP3/WAV downloads, what made it, trash with Undo, Save all
// Workspace: Gianluca De Novi's workspace · Author: Gianluca De Novi
// Saved: 2026-11-30
//
// Inputs   ctx.input("id") gives { files, stream }; ctx.rows("id"), ctx.json("id"), ctx.text("id")
//   sounds      Files (wav)               Sounds · several · optional
//   mp3         Files (mp3)               MP3 · several · optional
//   table       Table (csv)               Table · several · optional
//   manifest    Files (json)              Manifest · several · optional
//   live        Stream                    Live · several · optional · The Live telemetry of Text to sound effects: the take being made
// Settings ctx.params.key
//   volume      number    Volume = 80
// EsaSim rewrites these lines from the block's definition each time it is saved: change the definition, not them.
// ── end of EsaSim block header ────────────────────────────────────────

/* Your sounds: every take made while this page is open, newest first, on the same sunset sky as the Sound Studio. Each
 * take is copied into the browser as soon as its run delivers it, so a new run adds to the list instead of replacing
 * it (keepAcrossRuns). Play, seek on the waveform, download MP3 or WAV, see what made it, or trash it (with Undo).
 * While a take plays its levels go to the Studio's rings (peer topic ttm-level).
 * Only ASCII in this file: special characters are HTML entities or String.fromCharCode. */
function render(ctx) {
  var el = ctx.el, p = ctx.params;
  var U = function (n) { return String.fromCharCode(n); }, DOT = U(183), ELL = U(8230);
  try { if (ctx.keepAcrossRuns) ctx.keepAcrossRuns(); } catch (e) {}
  try { if (window.__soundList) window.__soundList.dispose(); } catch (e) {}
  var timers = [], alive = true;
  var PLAY = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    PAUSE = '<svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',
    DL = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    INFO = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".6" fill="currentColor"/></svg>',
    TRASH = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
  var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var SKY = 'radial-gradient(40% 180% at 40% 0%,#ffae62 0%,rgba(255,174,98,0) 70%),radial-gradient(30% 170% at 62% 100%,#c4b1dd 0%,rgba(196,177,221,0) 70%),linear-gradient(90deg,#d4463a 0%,#ee7848 22%,#e9987c 45%,#7f98c6 70%,#2c64a0 88%,#1a3a60 100%)';
  var ACC = 'linear-gradient(135deg,#ee6b43,#3f74c9)';
  el.innerHTML = '<style>'
    + '.sl{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;font:13px/1.4 ' + FONT + ';color:#151d2e;background:#f7f8fb;border-radius:14px;overflow:hidden}.sl *{box-sizing:border-box}'
    + '.sl-head{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 14px;color:#fff;background:' + SKY + '}'
    + '.sl-title{font-weight:800;font-size:15px;text-shadow:0 1px 10px rgba(20,25,50,.4)}.sl-sum{font-size:12px;margin-right:auto;text-shadow:0 1px 10px rgba(20,25,50,.4)}'
    + '.sl-hb{border:1px solid rgba(255,255,255,.75);background:rgba(255,255,255,.22);color:#fff;border-radius:999px;padding:5px 12px;font:600 12px ' + FONT + ';cursor:pointer;display:inline-flex;gap:5px;align-items:center;text-shadow:0 1px 6px rgba(20,25,50,.35)}'
    + '.sl-hb:hover{background:rgba(255,255,255,.36)}.sl-hb:disabled{opacity:.45;cursor:default}'
    + '.sl-list{flex:1;overflow:auto;padding:10px;display:flex;flex-direction:column;gap:8px}'
    + '.sl-row{display:grid;grid-template-columns:44px minmax(150px,230px) 1fr auto auto 30px 30px;gap:12px;align-items:center;padding:10px 12px;border-radius:14px;background:#fff;border:1px solid #e3e6ef;box-shadow:0 6px 20px rgba(15,25,55,.1),0 1px 3px rgba(15,25,55,.08);outline:none}'
    + '.sl-row:focus-visible,.sl-row.cur{border-color:#f08a62;box-shadow:0 8px 24px rgba(238,107,67,.2)}'
    + '.sl-play{width:40px;height:40px;border-radius:50%;border:0;color:#fff;cursor:pointer;display:grid;place-items:center;padding:0;background:' + ACC + ';box-shadow:0 3px 10px rgba(63,116,201,.3)}'
    + '.sl-play:disabled{opacity:.35;cursor:default;box-shadow:none}.sl-play.busy{position:relative;opacity:.75;cursor:progress}.sl-play.busy svg{opacity:0}'
    + '.sl-play.busy::after{content:"";position:absolute;inset:11px;border-radius:50%;border:2.5px solid rgba(255,255,255,.35);border-top-color:#fff;animation:slspin .8s linear infinite}@keyframes slspin{to{transform:rotate(360deg)}}'
    + '.sl-info{min-width:0}.sl-info b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sl-info>span{display:block;font-size:11.5px;color:#68718a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.sl-new{display:inline-block;margin-left:6px;font:800 9.5px ' + FONT + ';letter-spacing:.06em;color:#fff;background:' + ACC + ';padding:1px 6px;border-radius:999px;vertical-align:2px}'
    + '.sl-wave{position:relative;height:46px;min-width:120px;cursor:pointer;border-radius:8px;background:#f1f3f8;overflow:hidden}.sl-wave canvas{position:absolute;inset:0;width:100%;height:100%}'
    + '.sl-wave .wait{position:absolute;inset:0;display:grid;place-items:center;font-size:11px;color:#7a8296}'
    + '.sl-wave .tip{position:absolute;top:2px;transform:translateX(-50%);font-size:10.5px;padding:1px 5px;border-radius:5px;background:#1b2436;color:#fff;pointer-events:none;display:none;white-space:nowrap}'
    + '.sl-time{font-size:11.5px;color:#47506a;font-variant-numeric:tabular-nums;white-space:nowrap}'
    + '.sl-dl{display:flex;gap:5px}.sl-dl button{display:inline-flex;align-items:center;gap:4px;border:1px solid #d8dce8;background:#fff;color:#2d5aa8;border-radius:8px;padding:6px 9px;font:700 11.5px ' + FONT + ';cursor:pointer}'
    + '.sl-dl button:hover{background:#eef3fc}.sl-dl button:disabled{opacity:.35;cursor:default}'
    + '.sl-ic{width:30px;height:30px;border:0;border-radius:8px;background:transparent;color:#7a8296;cursor:pointer;display:grid;place-items:center;padding:0}.sl-ic:hover,.sl-ic.on{background:#eef1f8;color:#2d5aa8}'
    + '.sl-ic.del:hover{background:#ffe8ec;color:#d0304f}'
    + '.sl-det{grid-column:1/-1;display:none;border-top:1px dashed #dfe2ec;padding:10px 4px 2px;font-size:12px}.sl-row.open .sl-det{display:block}'
    + '.sl-det dl{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px 14px;margin:0}.sl-det .pp{grid-column:1/-1}'
    + '.sl-det dt{font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;color:#7a8296;font-weight:700}.sl-det dd{margin:0;word-break:break-word}'
    + '.sl-ph{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;color:#fff;background:' + SKY + ';background-size:200% 200%;animation:slsky 6s ease-in-out infinite alternate;box-shadow:0 6px 20px rgba(15,25,55,.16)}'
    + '@keyframes slsky{from{background-position:0% 50%}to{background-position:100% 50%}}'
    + '.sl-ph .sp{width:24px;height:24px;border-radius:50%;border:3px solid rgba(255,255,255,.4);border-top-color:#fff;animation:slspin .9s linear infinite;flex-shrink:0}'
    + '.sl-ph b{display:block;text-shadow:0 1px 8px rgba(20,25,50,.4)}.sl-ph span{font-size:12px;text-shadow:0 1px 8px rgba(20,25,50,.4)}'
    + '.sl-ph .bar{margin-left:auto;width:30%;min-width:90px;height:6px;border-radius:6px;background:rgba(255,255,255,.35);overflow:hidden}.sl-ph .bar i{display:block;height:100%;width:0;background:#fff;transition:width .4s}'
    + '.sl-empty{padding:40px 20px;text-align:center;color:#68718a}'
    + '.sl-undo{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);display:none;align-items:center;gap:12px;padding:8px 8px 8px 16px;border-radius:999px;background:#1b2436;color:#fff;font-size:12.5px;box-shadow:0 8px 24px rgba(10,20,50,.35);z-index:6;white-space:nowrap}'
    + '.sl-undo.on{display:flex}.sl-undo button{border:0;border-radius:999px;padding:4px 12px;font:700 12px ' + FONT + ';cursor:pointer;background:#fff;color:#1b2436}'
    + '@media (max-width:760px){.sl-row{grid-template-columns:44px 1fr auto 30px 30px}.sl-wave{grid-column:1/-1;order:5}.sl-dl{grid-column:1/-1;order:6;justify-content:flex-end}}'
    // dark mode
    + '.sl.dk{background:var(--bg,var(--panel,#15161c));color:var(--ink,#e7e5ef)}'
    + '.sl.dk .sl-head{background:radial-gradient(40% 180% at 40% 0%,#7a4224 0%,rgba(122,66,36,0) 70%),linear-gradient(90deg,#5c1f1b 0%,#6d3423 22%,#5a4250 45%,#33456a 70%,#16365a 88%,#0b1a2c 100%)}'
    + '.sl.dk .sl-row{background:var(--panel,#1d1e26);border-color:rgba(255,170,130,.22);box-shadow:0 0 0 1px rgba(255,170,130,.06),0 0 24px rgba(255,140,90,.16),0 10px 30px rgba(0,0,0,.45)}.sl.dk .sl-row.cur{border-color:#f08a62}'
    + '.sl.dk .sl-info>span,.sl.dk .sl-wave .wait,.sl.dk .sl-empty,.sl.dk .sl-det dt{color:var(--ink-3,#8d8a9e)}.sl.dk .sl-time{color:var(--ink-2,#b9b6c8)}'
    + '.sl.dk .sl-wave{background:var(--panel-2,#252632)}.sl.dk .sl-dl button{background:var(--panel-2,#252632);border-color:var(--line,#2e2f3a);color:#a9c6ff}'
    + '.sl.dk .sl-ic{color:var(--ink-3,#8d8a9e)}.sl.dk .sl-ic:hover,.sl.dk .sl-ic.on{background:var(--panel-2,#252632);color:#a9c6ff}.sl.dk .sl-ic.del:hover{background:rgba(208,48,79,.2);color:#ff8fa3}'
    + '.sl.dk .sl-det{border-top-color:var(--line,#2e2f3a)}.sl.dk .sl-undo{background:#3f74c9}'
    + '</style><div class="sl"><div class="sl-head"><span class="sl-title">Your sounds</span><span class="sl-sum"></span>'
    + '<button class="sl-hb sl-all" type="button" title="Every take in the list (WAV and MP3) with a table of what made each: into a dataset, or as one zip">' + DL + 'Save all</button></div>'
    + '<div class="sl-list"></div><div class="sl-undo"><span></span><button type="button">Undo</button></div></div>';
  var $ = function (s) { return el.querySelector(s); };
  var root = $('.sl'), list = $('.sl-list'), dark = false;

  // ---------------------------------------------------------------- state kept with the view: deleted takes, the counter
  var st0 = ctx.state || {}, hidden = st0.hidden || {}, counter = +st0.counter || 0, names = st0.names || {};
  function keep() {
    var a = Object.keys(hidden); while (a.length > 400) delete hidden[a.shift()];
    var b = Object.keys(names); while (b.length > 400) delete names[b.shift()];
    if (ctx.saveState) ctx.saveState({ hidden: hidden, counter: counter, names: names }, true);
  }

  // ---------------------------------------------------------------- the takes
  var items = {}, order = [], csvRead = {}, rowsBy = {}, manifest = {}, playing = null, actx = null, an = null, fbuf = null, meterT = 0, raf = 0;
  function runId() { return String((ctx.run && ctx.run.id) || 'files'); }
  function base(n) { return String(n || '').split('/').pop(); }
  // When a run starts, the view keeps the previous run's data until the new run sends some: that data is not the new run's.
  var stale = { run: null, sig: null, files: {} };
  function sigOf(stream) { var s = stream && stream[0]; return s ? String(s.id) + '|' + s.channel + '|' + JSON.stringify(s.data || '').slice(0, 160) : ''; }
  function checkStale() {
    var run = runId(), stream = ((ctx.input('live') || {}).stream || []);
    if (stale.run === null) { stale.run = run; return; }
    if (run !== stale.run) {
      stale.run = run; stale.sig = sigOf(stream) || null; stale.files = {};
      ['sounds', 'mp3', 'table', 'manifest'].forEach(function (k) { ((ctx.input(k) || {}).files || []).forEach(function (f) { stale.files[f.id || f.name] = 1; }); });
    }
    if (stale.sig && sigOf(stream) !== stale.sig) stale.sig = null;
  }
  function freshFiles(port) { return ((ctx.input(port) || {}).files || []).filter(function (f) { return !stale.files[f.id || f.name]; }); }
  function stem(n) { return base(n).replace(/\.[^.]+$/, ''); }
  function item(run, s) {
    var k = run + '|' + s;
    if (!items[k]) {
      if (!names[k]) { counter += 1; names[k] = counter; keep(); }
      items[k] = { key: k, run: run, stem: s, n: names[k], wav: null, mp3: null, src: null, peaks: null, row: null, fresh: true };
      order.push(items[k]);
    }
    return items[k];
  }
  function grab(it, kind, f) {                      // a copy in the browser, so the take stays after this run
    if (it[kind] || it[kind + 'Loading']) return;
    it[kind + 'Loading'] = true;
    ctx.files.buffer(f).then(function (buf) {
      it[kind] = new Blob([buf], { type: kind === 'wav' ? 'audio/wav' : 'audio/mpeg' }); it[kind + 'Loading'] = false;
      if (!it.src) { it.src = URL.createObjectURL(it[kind]); decode(it, buf); }
      paint(it); summary();
    }, function () { it[kind + 'Loading'] = false; it.failed = !it.src; paint(it); });
  }
  function decode(it, buf) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      actx.decodeAudioData(buf.slice(0), function (ab) {
        var n = 700, len = ab.length, step = Math.max(1, Math.floor(len / n)), pk = new Float32Array(n), top = 0;
        for (var c = 0; c < ab.numberOfChannels; c++) { var d = ab.getChannelData(c); for (var i = 0; i < n; i++) { var m = 0, a = i * step, b = Math.min(len, a + step); for (var j = a; j < b; j += 2) { var x = Math.abs(d[j]); if (x > m) m = x; } if (m > pk[i]) pk[i] = m; } }
        for (i = 0; i < n; i++) if (pk[i] > top) top = pk[i];
        if (top > 0) for (i = 0; i < n; i++) pk[i] /= top;
        it.peaks = pk; it.secs = ab.duration; paint(it);
      }, function () {});
    } catch (e) {}
  }
  var live = { last: null, total: 0, made: 0 };
  function load() {
    theme();
    checkStale();
    var run = runId();
    live = { last: null, total: 0, made: 0 };
    (stale.sig ? [] : ((ctx.input('live') || {}).stream || [])).forEach(function (s) {
      var d = s.data || {};
      if (s.channel === 'studio_status') { live.last = d; if (d.total) live.total = +d.total; if (d.phase === 'generated' && d.current) live.made = Math.max(live.made, +d.current); }
    });
    freshFiles('sounds').forEach(function (f) { if (/\.wav$/i.test(f.name)) grab(item(run, stem(f.name)), 'wav', f); });
    freshFiles('mp3').forEach(function (f) { if (/\.mp3$/i.test(f.name)) grab(item(run, stem(f.name)), 'mp3', f); });
    freshFiles('table').forEach(function (f) {
      if (!/\.csv$/i.test(f.name)) return;
      var k = f.id || f.name; if (csvRead[k]) return; csvRead[k] = 1;
      ctx.files.text(f).then(function (t) { ctx.parseCsv(t).forEach(function (r) { if (r.file) rowsBy[run + '|' + stem(r.file)] = r; }); layout(); }, function () {});
    });
    freshFiles('manifest').forEach(function (f) {
      if (!/\.json$/i.test(f.name)) return;
      var k = f.id || f.name; if (csvRead[k]) return; csvRead[k] = 1;
      ctx.files.text(f).then(function (t) { try { manifest[run] = JSON.parse(t); } catch (e) {} layout(); }, function () {});
    });
    layout();
  }

  // ---------------------------------------------------------------- rows
  function shown() { return order.filter(function (it) { return !hidden[it.key]; }).sort(function (a, b) { return b.n - a.n; }); }
  function fmt(s) { s = Math.max(0, s || 0); var m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1); }
  function modelName(r) { var m = (r && r.model) || ''; return { 'cvssp/audioldm2': 'AudioLDM 2', 'cvssp/audioldm2-large': 'AudioLDM 2 Large', 'cvssp/audioldm-l-full': 'AudioLDM', 'stabilityai/stable-audio-open-1.0': 'Stable Audio Open' }[m] || String(m).split('/').pop(); }
  function seedOf(it) { var m = /seed(\d+)/.exec(it.stem); return it.row && it.row.seed ? it.row.seed : m ? m[1] : ''; }
  function fileName(it, ext) { return 'Sound_' + it.n + (seedOf(it) ? '_seed' + seedOf(it) : '') + '.' + ext; }
  function promptOf(it) { return (it.row && it.row.prompt) || (manifest[it.run] && manifest[it.run].prompt) || ''; }
  var rowsEl = {};
  function row(it) {
    if (rowsEl[it.key]) return rowsEl[it.key];
    var r = document.createElement('div'); r.className = 'sl-row'; r.tabIndex = 0;
    r.innerHTML = '<button class="sl-play" type="button" title="Play (Space)">' + PLAY + '</button>'
      + '<div class="sl-info"><b></b><span></span></div>'
      + '<div class="sl-wave"><canvas></canvas><div class="wait">loading' + ELL + '</div><div class="tip"></div></div>'
      + '<span class="sl-time">0:00.0</span>'
      + '<div class="sl-dl"><button type="button" data-d="mp3" title="Download the MP3">' + DL + 'MP3</button><button type="button" data-d="wav" title="Download the WAV">' + DL + 'WAV</button></div>'
      + '<button class="sl-ic info" type="button" title="What made it">' + INFO + '</button>'
      + '<button class="sl-ic del" type="button" title="Delete this take (Del)">' + TRASH + '</button><div class="sl-det"></div>';
    var audio = new Audio(); audio.preload = 'auto'; audio.volume = (p.volume == null ? 80 : +p.volume) / 100; it.audio = audio;
    var pb = r.querySelector('.sl-play'), wave = r.querySelector('.sl-wave'), tip = r.querySelector('.tip');
    pb.onclick = function () { toggle(it); };
    audio.addEventListener('timeupdate', function () { time(it); if (audio.paused) draw(it); });
    audio.addEventListener('play', function () { pb.innerHTML = PAUSE; r.classList.add('cur'); tick(); meter(it); });
    audio.addEventListener('pause', function () { pb.innerHTML = PLAY; draw(it); });
    audio.addEventListener('ended', function () { pb.innerHTML = PLAY; audio.currentTime = 0; draw(it); time(it); });
    audio.addEventListener('loadedmetadata', function () { time(it); });
    function frac(e) { var b = wave.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)); }
    var dragging = false;
    wave.addEventListener('pointerdown', function (e) { dragging = true; try { wave.setPointerCapture(e.pointerId); } catch (x) {} it.hover = frac(e); draw(it); });
    wave.addEventListener('pointermove', function (e) { var f = frac(e), d = audio.duration || it.secs || 0; it.hover = f; tip.style.display = d ? 'block' : 'none'; tip.style.left = (f * 100) + '%'; tip.textContent = fmt(f * d); if (audio.paused) draw(it); });
    wave.addEventListener('pointerleave', function () { tip.style.display = 'none'; it.hover = null; if (audio.paused) draw(it); });
    wave.addEventListener('pointerup', function (e) {
      if (!dragging || !it.src) return; dragging = false; var f = frac(e);
      if (audio.src !== it.src) audio.src = it.src;
      var go = function () { audio.currentTime = f * (audio.duration || 0); draw(it); time(it); if (audio.paused) toggle(it); };
      if (audio.readyState >= 1) go(); else audio.addEventListener('loadedmetadata', go, { once: true });
    });
    r.querySelector('[data-d="wav"]').onclick = function () { if (it.wav) ctx.save(fileName(it, 'wav'), it.wav); };
    r.querySelector('[data-d="mp3"]').onclick = function () { if (it.mp3) ctx.save(fileName(it, 'mp3'), it.mp3); };
    r.querySelector('.info').onclick = function () { var on = r.classList.toggle('open'); this.classList.toggle('on', on); details(it); };
    r.querySelector('.del').onclick = function () { remove(it); };
    r.addEventListener('mouseenter', function () { if (it.fresh && it.src) { it.fresh = false; paint(it); } });
    r.addEventListener('keydown', function (e) {
      if (e.target !== r) return;
      if (e.key === ' ' || e.key === 'Enter') { toggle(it); e.preventDefault(); }
      else if (e.key === 'Delete' || e.key === 'Backspace') { remove(it); e.preventDefault(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (audio.duration) { audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + (e.key === 'ArrowRight' ? 2 : -2))); draw(it); } e.preventDefault(); }
    });
    rowsEl[it.key] = r; return r;
  }
  function paint(it) {
    var r = row(it); it.row = rowsBy[it.key] || it.row;
    var rr = it.row || {};
    r.querySelector('.sl-info b').innerHTML = 'Sound ' + it.n + (it.fresh && it.src ? '<span class="sl-new">NEW</span>' : '');
    r.querySelector('.sl-info > span').textContent = [seedOf(it) ? 'seed ' + seedOf(it) : '', rr.seconds ? (+rr.seconds).toFixed(1) + ' s' : (it.secs ? it.secs.toFixed(1) + ' s' : ''), modelName(rr)].filter(Boolean).join(' ' + DOT + ' ');
    r.title = promptOf(it);
    r.querySelector('[data-d="wav"]').disabled = !it.wav; r.querySelector('[data-d="mp3"]').disabled = !it.mp3;
    var pb = r.querySelector('.sl-play'); pb.disabled = !it.src && !!it.failed; pb.classList.toggle('busy', !it.src && !it.failed);
    var w = r.querySelector('.wait');
    if (it.peaks) w.style.display = 'none'; else { w.style.display = ''; w.textContent = it.failed ? 'could not load this take' : 'loading' + ELL; }
    if (r.classList.contains('open')) details(it);
    time(it); draw(it);
  }
  function details(it) {
    var r = it.row || {}, d = rowsEl[it.key].querySelector('.sl-det');
    var kv = [['Model', modelName(r)], ['Seed', seedOf(it)], ['Length', r.seconds ? r.seconds + ' s' : ''], ['Sample rate', r.rate ? (+r.rate / 1000) + ' kHz' : ''], ['Steps', r.steps],
      ['Guidance', r.guidance], ['Candidates', r.candidates], ['Made in', r.made_in_s ? r.made_in_s + ' s' : ''], ['Ran on', r.device], ['Run', it.run !== 'files' ? '#' + it.run : '']]
      .filter(function (x) { return x[1] !== undefined && x[1] !== null && x[1] !== ''; });
    d.innerHTML = '<dl><div class="pp"><dt>Prompt</dt><dd></dd></div>' + kv.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + String(x[1]).replace(/[&<>"]/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]; }) + '</dd></div>'; }).join('') + '</dl>';
    d.querySelector('.pp dd').textContent = promptOf(it);
  }
  function toggle(it) {
    if (!it.src) return;
    try { if (actx && actx.state === 'suspended') actx.resume(); } catch (e) {}
    if (playing && playing !== it) { playing.audio.pause(); if (rowsEl[playing.key]) rowsEl[playing.key].classList.remove('cur'); }
    playing = it; it.fresh = false;
    if (!it.audio.paused) { it.audio.pause(); return; }
    if (it.audio.src !== it.src) it.audio.src = it.src;
    it.audio.play().catch(function (e) { ctx.status && ctx.status('Cannot play: ' + (e && e.message ? e.message : e)); });
    paint(it);
  }
  function time(it) { var r = rowsEl[it.key]; if (!r) return; var a = it.audio; r.querySelector('.sl-time').textContent = fmt(a && a.currentTime) + ' / ' + fmt((a && a.duration) || it.secs || 0); }
  function tick() { cancelAnimationFrame(raf); var step = function () { if (playing && !playing.audio.paused) { draw(playing); raf = requestAnimationFrame(step); } }; raf = requestAnimationFrame(step); }
  function draw(it) {
    var r = rowsEl[it.key]; if (!it.peaks || !r || !r.isConnected) return;
    var cv = r.querySelector('canvas'), rc = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    var w = Math.max(10, Math.round(rc.width * dpr)), h = Math.max(10, Math.round(rc.height * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var g = cv.getContext('2d'), a = it.audio, dur = a && a.duration ? a.duration : 0, pos = dur ? a.currentTime / dur : 0;
    var bars = Math.max(40, Math.floor(w / (3 * dpr))), bw = w / bars, n = it.peaks.length;
    var grad = g.createLinearGradient(0, 0, w, 0); grad.addColorStop(0, '#ee6b43'); grad.addColorStop(1, '#3f74c9');
    g.clearRect(0, 0, w, h);
    for (var i = 0; i < bars; i++) {
      var k0 = Math.floor(i * n / bars), k1 = Math.max(k0 + 1, Math.floor((i + 1) * n / bars)), v = 0;
      for (var k = k0; k < k1; k++) if (it.peaks[k] > v) v = it.peaks[k];
      var bh = Math.max(2 * dpr, v * h * 0.86);
      g.fillStyle = (i + 0.5) / bars <= pos ? grad : (dark ? 'rgba(200,205,230,.24)' : 'rgba(80,95,130,.3)');
      g.fillRect(i * bw + bw * 0.15, (h - bh) / 2, Math.max(1, bw * 0.7), bh);
    }
    if (it.hover != null) { g.fillStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(20,30,50,.25)'; g.fillRect(Math.round(it.hover * w), 0, Math.max(1, dpr), h); }
    if (dur && (pos > 0 || !a.paused)) { var cx = Math.round(pos * w); g.fillStyle = dark ? '#fff' : '#1b2436'; g.fillRect(cx - dpr, 0, 2 * dpr, h); g.beginPath(); g.arc(cx, 3 * dpr, 3.5 * dpr, 0, Math.PI * 2); g.fill(); }
  }
  var phEl = null;
  function placeholder() {                          // the take being made now
    if (!(ctx.run && ctx.run.active)) return null;
    var d = live.last || {}, total = live.total, cur = order.filter(function (it) { return it.run === runId(); }).length;
    if (d.phase === 'idle' || d.phase === 'done') return null;
    var c = phEl || (phEl = document.createElement('div'));
    if (!c.firstChild) { c.className = 'sl-ph'; c.innerHTML = '<div class="sp"></div><div><b></b><span></span></div><div class="bar"><i></i></div>'; }
    var made = Math.max(live.made, cur);
    c.querySelector('b').textContent = d.phase === 'generating' || d.phase === 'generated' ? 'Generating take ' + Math.min(made + 1, total || 99) + (total ? ' of ' + total : '') + ELL
      : d.phase === 'loading' ? 'Loading the model' + ELL : d.phase === 'auth_required' ? 'Hugging Face access needed' : 'Starting' + ELL;
    c.querySelector('span').textContent = String(d.message || 'Run #' + ctx.run.id).replace(/\s+\S\s+still working$/, '');
    c.querySelector('.bar i').style.width = (+d.percent || 0) + '%';
    return c;
  }
  function summary() {
    var vis = shown(), ready = vis.filter(function (it) { return it.src; }).length;
    $('.sl-sum').textContent = vis.length ? vis.length + ' take' + (vis.length > 1 ? 's' : '') + (ready < vis.length ? ' ' + DOT + ' ' + (vis.length - ready) + ' loading' : '') + ' ' + DOT + ' kept while this page is open' : '';
    $('.sl-all').disabled = !ready;
  }
  function layout() {
    var vis = shown(), ph = placeholder();
    var kids = (ph ? [ph] : []).concat(vis.map(row));
    var now = Array.prototype.slice.call(list.children);
    if (now.length !== kids.length || kids.some(function (k, i) { return now[i] !== k; })) list.replaceChildren.apply(list, kids);
    vis.forEach(paint);
    if (!kids.length) { var e = document.createElement('div'); e.className = 'sl-empty'; e.textContent = order.length ? 'You deleted every take. Make new ones in the Sound Studio.' : 'No sounds yet: describe one in the Sound Studio and press Generate. The takes appear here when the run delivers them.'; list.appendChild(e); }
    summary();
  }

  // ---------------------------------------------------------------- delete, save all
  var undoT = 0;
  function remove(it) {
    if (it.audio) it.audio.pause();
    if (playing === it) playing = null;
    hidden[it.key] = 1; keep(); layout();
    var u = $('.sl-undo');
    u.querySelector('span').textContent = 'Sound ' + it.n + ' deleted';
    u.querySelector('button').onclick = function () { delete hidden[it.key]; keep(); layout(); u.classList.remove('on'); };
    u.classList.add('on'); clearTimeout(undoT); undoT = setTimeout(function () { u.classList.remove('on'); }, 7000);
  }
  function csvCell(v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  $('.sl-all').onclick = function () {
    var vis = shown().filter(function (it) { return it.wav || it.mp3; }); if (!vis.length) return;
    var files = [];
    vis.forEach(function (it) { if (it.wav) files.push({ name: fileName(it, 'wav'), blob: it.wav }); if (it.mp3) files.push({ name: fileName(it, 'mp3'), blob: it.mp3 }); });
    var lines = ['file,sound,seed,seconds,prompt,model,made_in_s,run'];
    vis.forEach(function (it) { var r = it.row || {}; lines.push([fileName(it, it.wav ? 'wav' : 'mp3'), it.n, seedOf(it), r.seconds || '', promptOf(it), r.model || '', r.made_in_s || '', it.run].map(csvCell).join(',')); });
    files.push({ name: 'sounds.csv', blob: new Blob([lines.join('\n') + '\n'], { type: 'text/csv' }) });
    var b = this, t = b.innerHTML; b.disabled = true; b.textContent = 'Gathering' + ELL;
    var done = function () { b.innerHTML = t; b.disabled = false; };
    (ctx.saveFiles ? ctx.saveFiles(files, vis.length + ' sound' + (vis.length > 1 ? 's' : '')) : Promise.reject(new Error('this EsaSim version cannot save several files at once'))).then(done).catch(function (e) { done(); ctx.status && ctx.status('Could not gather the sounds: ' + e.message); });
  };

  // ---------------------------------------------------------------- levels for the Studio's rings
  function meter(it) {
    if (!ctx.peer || !it.src) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (!an) { an = actx.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = 0.55; an.connect(actx.destination); fbuf = new Uint8Array(an.frequencyBinCount); }
      if (!it.mnode) { it.mnode = actx.createMediaElementSource(it.audio); it.mnode.connect(an); }
      if (actx.state === 'suspended') actx.resume();
    } catch (e) { return; }
    if (meterT) return;
    meterT = setInterval(function () {
      if (!alive || !playing || playing.audio.paused || !playing.mnode) { clearInterval(meterT); meterT = 0; try { ctx.peer('ttm-level', { stop: true }); } catch (e) {} return; }
      an.getByteFrequencyData(fbuf);
      var n = fbuf.length, hz = actx.sampleRate / 2 / n;
      var band = function (lo, hi) { var a = Math.max(1, Math.floor(lo / hz)), b = Math.min(n - 1, Math.ceil(hi / hz)), s = 0; for (var i = a; i <= b; i++) s += fbuf[i]; return s / Math.max(1, b - a + 1) / 255; };
      var bs = [band(40, 250), band(250, 2500), band(2500, 9000)];
      try { ctx.peer('ttm-level', { b: bs, l: bs[0] * 0.45 + bs[1] * 0.4 + bs[2] * 0.15 }); } catch (e) {}
    }, 50);
  }
  function theme() { var d = ctx.theme === 'dark'; if (d !== dark || root.classList.contains('dk') !== d) { dark = d; root.classList.toggle('dk', d); order.forEach(draw); } }
  ctx.on('update', load);
  ctx.on('run', load);
  ctx.on('resize', function () { order.forEach(draw); });
  try { ctx.on('theme', theme); } catch (e) {}
  timers.push(setInterval(theme, 1500));
  timers.push(setInterval(function () { if (ctx.run && ctx.run.active) layout(); }, 3000));
  window.__soundList = { dispose: function () {
    alive = false; timers.forEach(clearInterval); if (meterT) clearInterval(meterT);
    order.forEach(function (it) { if (it.audio) it.audio.pause(); });
    try { if (root && root.parentNode) root.parentNode.removeChild(root); } catch (e) {}
  } };
  load();
}
