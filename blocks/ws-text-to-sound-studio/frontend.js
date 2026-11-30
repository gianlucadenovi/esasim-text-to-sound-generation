// ── EsaSim block ──────────────────────────────────────────────────────
// Sound Studio (ws-text-to-sound-studio) · version 7 · view, JavaScript: function render(ctx)
// Three steps to sound effects: what it sounds like, where and how (space, character, what to leave out), how long and how many; a gear for the model; Generate starts a run and follows it with wavy ring
// Workspace: Gianluca De Novi's workspace · Author: Gianluca De Novi
// Saved: 2026-11-30
//
// Inputs   ctx.input("id") gives { files, stream }; ctx.rows("id"), ctx.json("id"), ctx.text("id")
//   status      Live telemetry            Live progress · several · optional
// Settings ctx.params.key
//   gen_node    text      Text to sound node id = "generate"
// EsaSim rewrites these lines from the block's definition each time it is saved: change the definition, not them.
// ── end of EsaSim block header ────────────────────────────────────────

/* Sound Studio: three steps to a set of sound effects, on a sunset sky (coral and orange, a lilac haze, deep blue, night).
 * A gear opens the model and its fine settings; 1 what it sounds like, 2 where and how (space, character, what to leave
 * out), 3 how long and how many, then Generate: a run with those settings for that run only, followed on a run screen
 * with wavy rings around the logo. The view stays as it is when a run starts (keepAcrossRuns).
 * Only ASCII in this file: special characters are HTML entities or String.fromCharCode. */
function render(ctx) {
  var GEN = ctx.params.gen_node || 'generate';
  var U = function (n) { return String.fromCharCode(n); }, DOT = U(183), ELL = U(8230), TIMES = U(215);
  try { if (ctx.keepAcrossRuns) ctx.keepAcrossRuns(); } catch (e) {}
  try { if (window.__soundStudio) window.__soundStudio.dispose(); } catch (e) {}
  var timers = [], alive = true;

  // ---------- catalogues
  var MODELS = [
    { id: 'AudioLDM 2', name: 'AudioLDM 2', size: '350M', tag: 'Balanced', note: 'Good general sound effects; on a GPU a few seconds per take, keeps the best of 3 candidates.', hw: 'GPU or CPU', lic: 'CC-BY-NC-SA 4.0', max: 10 },
    { id: 'AudioLDM 2 Large', name: 'AudioLDM 2 Large', size: '750M', tag: 'Richer detail', note: 'The larger AudioLDM 2: fuller, more detailed sounds, a little slower.', hw: 'GPU or CPU', lic: 'CC-BY-NC-SA 4.0', max: 10 },
    { id: 'AudioLDM', name: 'AudioLDM', size: '740M', tag: 'Fastest', note: 'The first AudioLDM: quick, about a minute per take even on a CPU.', hw: 'GPU or CPU', lic: 'CC-BY-NC-SA 4.0', max: 10 },
    { id: 'Stable Audio Open 1.0', name: 'Stable Audio Open', size: '1.2B', tag: 'Up to 47 s, 44 kHz stereo', note: 'Long, high-fidelity stereo sounds. Gated: accept its licence on Hugging Face and save your token in Profile > Keys.', hw: 'GPU recommended', lic: 'Stability AI Community', max: 47 }
  ];
  var BY = {}; MODELS.forEach(function (m) { BY[m.id] = m; });
  var IDEAS = [
    ['Thunderstorm', 'A sudden powerful thunderclap directly overhead, followed by a long low rolling rumble that slowly fades into a quiet rainstorm'],
    ['Ocean waves', 'Waves rolling onto a pebble beach and pulling back over the stones, seagulls far away'],
    ['Forest at dawn', 'A forest at dawn: birdsong from many directions, a light breeze in the leaves, a woodpecker in the distance'],
    ['Crackling fire', 'A campfire crackling and popping, logs shifting, embers hissing'],
    ['City traffic', 'Busy city street: cars passing, a bus braking, distant horns, footsteps on the pavement'],
    ['Spaceship engine', 'The deep humming engine of a large spaceship, slowly powering up with metallic resonances'],
    ['Footsteps on gravel', 'Slow footsteps on gravel, coming closer and stopping'],
    ['Creaking door', 'An old wooden door creaking open slowly, then slamming shut'],
    ['Laser blasts', 'Retro sci-fi laser blasts, short and bright, with a quick echo'],
    ['Crowd cheering', 'A stadium crowd erupting in cheers and applause, whistles and chanting']
  ];
  var SPACES = [['Any', ''], ['Close-up', 'close-up, recorded near the microphone'], ['Small room', 'in a small room'], ['Large hall', 'in a large reverberant hall'],
    ['Outdoors', 'outdoors, open air'], ['Underwater', 'heard underwater, muffled'], ['Far away', 'heard from far away']];
  var CHARACTER = [['Field recording', 'photorealistic field recording'], ['Cinematic', 'cinematic sound design, big and polished'], ['Foley', 'clean studio foley'],
    ['Lo-fi', 'lo-fi, slightly distorted'], ['Retro game', '8-bit retro video game sound effect'], ['Slow and heavy', 'slow and heavy'], ['Fast and sharp', 'fast and sharp']];
  var LEAVE = [['No music', 'no music'], ['No voices', 'no voices'], ['No background noise', 'no background noise']];
  var COUNTS = [1, 2, 3, 4, 6, 8];

  // ---------- state
  var defaults = { text: '', model: 'AudioLDM 2', space: 'Any', character: ['Field recording'], leave: ['No music', 'No voices'], seconds: 8, count: 4,
    seed: 1, steps: 0, guidance: 0, candidates: 0, negative: 'low quality, distorted, speech, music' };
  var saved = (ctx.state && ctx.state.settings) || {};
  var st = Object.assign({}, defaults, saved);
  if (!BY[st.model]) st.model = 'AudioLDM 2';
  if (!Array.isArray(st.character)) st.character = [];
  if (!Array.isArray(st.leave)) st.leave = [];
  var page = (ctx.state && ctx.state.page) || 1, gear = false, busy = false, lastRun = (ctx.state && ctx.state.lastRun) || null;
  function persist(sync) { if (ctx.saveState) ctx.saveState({ settings: st, page: page, lastRun: lastRun }, !!sync); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pick(list, k) { for (var i = 0; i < list.length; i++) if (list[i][0] === k) return list[i]; return list[0]; }
  function lengths() { var m = BY[st.model]; return m.max > 10 ? [2, 5, 8, 10, 20, 30, 47] : [2, 4, 6, 8, 10]; }

  // ---------- look
  var FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  var GEAR = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var BACK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
  var WAVE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 12h2M7 8v8M11 4v16M15 7v10M19 10v4M21 12h0"/></svg>';
  var SHADOW = 'text-shadow:0 1px 14px rgba(20,25,50,.42)';
  var ACC = 'linear-gradient(135deg,#ee6b43,#3f74c9)';
  var css = '<style>'
    + '.ss{position:relative;display:flex;flex-direction:column;height:100%;min-height:560px;overflow:hidden;color:#fff;border-radius:14px;'
    + 'font:14px/1.45 ' + FONT + ';box-sizing:border-box;'
    + 'background:radial-gradient(46% 28% at 42% 16%,#ffae62 0%,rgba(255,174,98,0) 72%),'
    + 'radial-gradient(40% 20% at 28% 44%,#c4b1dd 0%,rgba(196,177,221,0) 72%),'
    + 'radial-gradient(36% 22% at 56% 36%,#f3a99a 0%,rgba(243,169,154,0) 72%),'
    + 'radial-gradient(46% 34% at 52% 96%,#1572b8 0%,rgba(21,114,184,0) 75%),'
    + 'radial-gradient(42% 36% at 0% 86%,#0d1622 0%,rgba(13,22,34,0) 75%),'
    + 'radial-gradient(38% 36% at 100% 82%,#0b1420 0%,rgba(11,20,32,0) 75%),'
    + 'linear-gradient(180deg,#d4463a 0%,#ee7848 14%,#f2a888 30%,#93a6cd 46%,#5281b4 62%,#205f98 80%,#10243a 100%)}'
    + '.ss *{box-sizing:border-box}'
    + '.ss-logo{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);height:min(34vh,180px);width:auto;opacity:.14;pointer-events:none;z-index:0;display:none}'
    + '.ss-ring{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}'
    + '.ss-top{position:relative;z-index:2;display:flex;align-items:center;gap:10px;padding:14px 16px 0;min-height:58px}'
    + '.ss-gear{width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.55);background:rgba(255,255,255,.22);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(8px);transition:transform .25s,background .2s}'
    + '.ss-gear:hover{background:rgba(255,255,255,.36)}.ss-gear.on{transform:rotate(60deg)}'
    + '.ss-model{display:flex;flex-direction:column;min-width:0;cursor:pointer;' + SHADOW + '}.ss-model b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.ss-model span{font-size:11.5px;opacity:.95;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.ss-dots{margin-left:auto;display:flex;gap:6px;align-items:center}.ss-dot{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.5);transition:all .3s}.ss-dot.on{width:22px;border-radius:4px;background:#fff}'
    + '.ss-badge{font-size:11.5px;background:rgba(20,25,50,.32);border-radius:999px;padding:3px 10px;cursor:pointer;white-space:nowrap}'
    + '.ss-page{position:relative;z-index:1;flex:1;display:none;flex-direction:column;padding:0 22px 22px;min-height:0;overflow:auto;animation:ss-in .35s ease}.ss-page.on{display:flex}'
    + '@keyframes ss-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'
    + '.ss-hero{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:22px 4px 14px}.ss-hero.grow{flex:1;min-height:140px}'
    + '.ss-kicker{font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.96);' + SHADOW + '}'
    + '.ss-q{font-size:clamp(26px,4.2vw,40px);font-weight:800;letter-spacing:-.03em;line-height:1.1;margin:6px 0 0;text-shadow:0 2px 26px rgba(20,25,50,.45)}'
    + '.ss-qs{color:#fff;margin-top:8px;font-size:14px;max-width:620px;' + SHADOW + '}'
    + '.ss-bottom{display:flex;flex-direction:column;gap:12px}'
    + '.ss-glass{background:rgba(255,255,255,.84);border:1px solid rgba(255,255,255,.95);border-radius:18px;box-shadow:0 16px 46px rgba(15,25,55,.32),0 2px 8px rgba(15,25,55,.14);backdrop-filter:blur(14px);color:#1b2436}'
    + '.ss-box{display:flex;align-items:flex-end;gap:10px;padding:10px 10px 10px 16px}'
    + '.ss-box textarea{flex:1;border:0;outline:0;background:transparent;resize:none;font:16px/1.5 ' + FONT + ';color:#151d2e;min-height:52px;max-height:200px;padding:6px 0}'
    + '.ss-box textarea::placeholder{color:#7a8296}'
    + '.ss-count{font-size:11.5px;color:#7a8296;align-self:center;white-space:nowrap}'
    + '.ss-send{width:46px;height:46px;border-radius:50%;border:0;cursor:pointer;color:#fff;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:' + ACC + ';box-shadow:0 6px 18px rgba(63,116,201,.35);transition:transform .15s,opacity .2s}'
    + '.ss-send:hover{transform:translateX(2px)}.ss-send:disabled{opacity:.4;cursor:default;transform:none}'
    + '.ss-chips{display:flex;flex-wrap:wrap;gap:7px}'
    + '.ss-chip{font:600 12.5px ' + FONT + ';border:1px solid rgba(255,255,255,.92);background:rgba(255,255,255,.6);color:#1b2436;border-radius:999px;padding:6px 13px;cursor:pointer;transition:background .15s,transform .15s}'
    + '.ss-chip:hover{background:#fff;transform:translateY(-1px)}.ss-chip.on{background:#1b2436;color:#fff;border-color:#1b2436}'
    + '.ss-glass .ss-chip{background:#fff;border-color:#dfe2ec}.ss-glass .ss-chip:hover{border-color:#a9b5d6}.ss-glass .ss-chip.on{background:' + ACC + ';border-color:transparent;color:#fff}'
    + '.ss-card{padding:14px 16px;display:flex;flex-direction:column;gap:10px}'
    + '.ss-lab{font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#59627a;display:flex;justify-content:space-between;gap:8px;align-items:center}'
    + '.ss-seg{display:inline-flex;flex-wrap:wrap;background:#eef0f6;border-radius:12px;padding:3px;gap:3px}.ss-seg button{border:0;background:transparent;border-radius:9px;padding:7px 13px;font:600 12.5px ' + FONT + ';color:#47506a;cursor:pointer}'
    + '.ss-seg button.on{background:#fff;color:#151d2e;box-shadow:0 1px 4px rgba(15,25,55,.16)}'
    + '.ss-row{display:flex;flex-wrap:wrap;gap:16px 22px;align-items:flex-start}'
    + '.ss-f{display:flex;flex-direction:column;gap:6px}.ss-f>span{font-size:11.5px;font-weight:700;color:#59627a}'
    + '.ss input[type=number],.ss input[type=text]{padding:8px 10px;border-radius:10px;border:1px solid #d8dce8;background:#fff;color:#151d2e;font:inherit}'
    + '.ss-hint{font-size:12px;color:#59627a}'
    + '.ss-read{font-size:12.5px;color:#36405a;background:#f3f4f9;border-radius:10px;padding:8px 12px;line-height:1.45}.ss-read b{color:#c8532f}'
    + '.ss-hint-w{font-size:12.5px;color:#1b2436;background:rgba(255,255,255,.8);border:1px solid rgba(255,255,255,.95);border-radius:999px;padding:6px 14px;align-self:flex-start}'
    + '.ss-nav{display:flex;align-items:center;gap:10px;margin-top:4px;flex-wrap:wrap}'
    + '.ss-back{display:flex;align-items:center;gap:6px;border:1px solid rgba(255,255,255,.95);background:rgba(255,255,255,.68);color:#1b2436;font:600 13px ' + FONT + ';padding:9px 14px;border-radius:999px;cursor:pointer}.ss-back:hover{background:#fff}'
    + '.ss-next{margin-left:auto;display:flex;align-items:center;gap:8px;border:0;cursor:pointer;color:#fff;font:700 15px ' + FONT + ';padding:12px 18px 12px 22px;border-radius:999px;background:' + ACC + ';box-shadow:0 8px 22px rgba(30,60,130,.38)}'
    + '.ss-next:disabled{opacity:.45;cursor:default}'
    + '.ss-msg{padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.94);color:#a02238;font-weight:600;font-size:13px}'
    + '.ss-prog{height:8px;background:rgba(20,30,50,.12);border-radius:8px;overflow:hidden;flex:1}.ss-prog>div{height:100%;width:0;border-radius:8px;background:linear-gradient(90deg,#ee6b43,#f2a888,#3f74c9);transition:width .4s}'
    + '.ss-pulse{width:14px;height:14px;border-radius:50%;background:#ee6b43;animation:ss-pulse 1.6s infinite;flex-shrink:0}'
    + '@keyframes ss-pulse{0%{box-shadow:0 0 0 0 rgba(238,107,67,.6)}70%{box-shadow:0 0 0 12px rgba(238,107,67,0)}100%{box-shadow:0 0 0 0 rgba(238,107,67,0)}}'
    + '.ss-tags{display:flex;flex-wrap:wrap;gap:6px}.ss-tag{font-size:12px;padding:3px 10px;border-radius:999px;background:#eef1f8;color:#2d4e86;font-weight:600}'
    + '.ss-ev{display:flex;flex-direction:column;gap:3px;max-height:120px;overflow:auto;font-size:12px;color:#47506a}'
    + '.ss-veil{position:absolute;inset:0;background:rgba(15,20,40,.32);opacity:0;pointer-events:none;transition:opacity .25s;z-index:4}.ss-veil.on{opacity:1;pointer-events:auto}'
    + '.ss-drawer{position:absolute;top:0;left:0;bottom:0;width:min(460px,100%);z-index:5;transform:translateX(-104%);transition:transform .3s ease;background:rgba(255,255,255,.96);backdrop-filter:blur(18px);box-shadow:10px 0 40px rgba(10,20,50,.28);display:flex;flex-direction:column;color:#1b2436}'
    + '.ss-drawer.on{transform:none}.ss-dh{display:flex;align-items:center;gap:10px;padding:16px 18px;border-bottom:1px solid #e3e6ef;font-weight:800;font-size:16px}'
    + '.ss-db{flex:1;overflow:auto;padding:16px 18px;display:flex;flex-direction:column;gap:16px}'
    + '.ss-m{display:flex;flex-direction:column;gap:2px;text-align:left;border:1.5px solid #dfe2ec;background:#fff;border-radius:12px;padding:10px 12px;cursor:pointer;font:inherit;color:#1b2436}'
    + '.ss-m b{font-size:14px}.ss-m span{font-size:12px;color:#59627a}.ss-m.on{border-color:#3f74c9;background:linear-gradient(135deg,#fff1ea,#ecf2fd)}'
    + '.ss-done{margin:12px 18px 18px;border:0;border-radius:12px;padding:12px;font:700 14px ' + FONT + ';color:#fff;cursor:pointer;background:' + ACC + '}'
    // dark mode: EsaSim's dark tones in the cards, a night version of the sunset, cards with a glow
    + '.ss.dk{background:radial-gradient(46% 28% at 42% 16%,#7a4224 0%,rgba(122,66,36,0) 72%),radial-gradient(40% 20% at 28% 44%,#4e4466 0%,rgba(78,68,102,0) 72%),radial-gradient(46% 34% at 52% 96%,#0b3f68 0%,rgba(11,63,104,0) 75%),radial-gradient(42% 36% at 0% 86%,#05090f 0%,rgba(5,9,15,0) 75%),linear-gradient(180deg,#5c1f1b 0%,#6d3423 14%,#6a4a48 30%,#3a4566 46%,#22395a 62%,#122a45 80%,#070f1a 100%)}'
    + '.ss.dk .ss-glass,.ss.dk .ss-drawer{background:color-mix(in srgb,var(--panel,#1d1e26) 92%,transparent);border-color:rgba(255,170,130,.26);color:var(--ink,#e7e5ef);box-shadow:0 0 0 1px rgba(255,170,130,.1),0 0 34px rgba(255,140,90,.22),0 14px 44px rgba(0,0,0,.5)}'
    + '.ss.dk .ss-box textarea{color:var(--ink,#e7e5ef)}.ss.dk .ss-box textarea::placeholder,.ss.dk .ss-count,.ss.dk .ss-lab,.ss.dk .ss-hint,.ss.dk .ss-f>span{color:var(--ink-3,#8d8a9e)}'
    + '.ss.dk .ss-chip,.ss.dk .ss-back,.ss.dk .ss-hint-w{background:color-mix(in srgb,var(--panel,#1d1e26) 80%,transparent);border-color:var(--line,#2e2f3a);color:var(--ink,#e7e5ef)}'
    + '.ss.dk .ss-glass .ss-chip{background:var(--panel-2,#252632)}.ss.dk .ss-chip:hover,.ss.dk .ss-back:hover{background:var(--panel-2,#252632)}.ss.dk .ss-chip.on,.ss.dk .ss-glass .ss-chip.on{background:' + ACC + ';border-color:transparent;color:#fff}'
    + '.ss.dk .ss-m,.ss.dk input[type=number],.ss.dk input[type=text]{background:var(--panel-2,#252632);border-color:var(--line,#2e2f3a);color:var(--ink,#e7e5ef)}'
    + '.ss.dk .ss-m span{color:var(--ink-3,#8d8a9e)}.ss.dk .ss-m.on{background:rgba(238,107,67,.16);border-color:#f08a62}'
    + '.ss.dk .ss-seg{background:var(--panel-2,#252632)}.ss.dk .ss-seg button{color:var(--ink-2,#b9b6c8)}.ss.dk .ss-seg button.on{background:linear-gradient(135deg,#ee6b43,#3f74c9);color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.4)}'
    + '.ss.dk .ss-tag{background:rgba(90,140,220,.22);color:#b9d2ff}.ss.dk .ss-ev{color:var(--ink-2,#b9b6c8)}.ss.dk .ss-read{background:var(--panel-2,#252632);color:var(--ink-2,#b9b6c8)}.ss.dk .ss-read b{color:#ffb08f}'
    + '.ss.dk .ss-dh{border-bottom-color:var(--line,#2e2f3a)}.ss.dk .ss-msg{background:var(--panel,#1d1e26);color:#ff9fb0}.ss.dk .ss-prog{background:rgba(255,255,255,.12)}'
    + '.ss.dk [data-o="pct"]{color:var(--ink,#e7e5ef)!important}'
    + '</style>';

  ctx.el.innerHTML = css + '<div class="ss"><img class="ss-logo" data-o="logo" alt="">'
    + '<div class="ss-top"><button class="ss-gear" data-o="gear" title="Settings: model and fine-tuning">' + GEAR + '</button>'
    + '<div class="ss-model" data-o="mname" title="Change the model"><b></b><span></span></div>'
    + '<div class="ss-dots"><span class="ss-badge" data-o="badge" style="display:none"></span><i class="ss-dot" data-d="1"></i><i class="ss-dot" data-d="2"></i><i class="ss-dot" data-d="3"></i></div></div>'
    // step 1
    + '<section class="ss-page" data-p="1"><div class="ss-hero grow"><div class="ss-kicker">Step 1 &middot; the sound</div><h1 class="ss-q">What should it sound like?</h1>'
    + '<div class="ss-qs">Describe the sound: what makes it, how it moves, how it ends. The space and the character come next.</div></div>'
    + '<div class="ss-bottom"><div class="ss-glass ss-box"><textarea data-o="text" rows="2" placeholder="e.g. Rain on a tin roof, getting heavier, then a distant thunder"></textarea><span class="ss-count" data-o="count"></span>'
    + '<button class="ss-send" data-o="go1" title="Next (Enter)">' + ARROW + '</button></div>'
    + '<div class="ss-chips" data-o="ideas"></div></div></section>'
    // step 2
    + '<section class="ss-page" data-p="2"><div class="ss-hero"><div class="ss-kicker">Step 2 &middot; the space</div><h1 class="ss-q">Where and how?</h1>'
    + '<div class="ss-qs">Pick where it is heard, its character and what to leave out. They are added to your words.</div></div>'
    + '<div class="ss-bottom"><div class="ss-glass ss-card"><div class="ss-lab"><span>Where</span></div><div class="ss-chips" data-o="space"></div>'
    + '<div class="ss-lab"><span>Character</span><span data-o="nchar"></span></div><div class="ss-chips" data-o="char"></div>'
    + '<div class="ss-lab"><span>Leave out</span></div><div class="ss-chips" data-o="leave"></div>'
    + '<div class="ss-read" data-o="reads"></div></div>'
    + '<div class="ss-nav"><button class="ss-back" data-back="1">' + BACK + 'Back</button><button class="ss-next" data-o="go2">Next' + ARROW + '</button></div></div></section>'
    // step 3
    + '<section class="ss-page" data-p="3"><div class="ss-hero"><div class="ss-kicker">Step 3 &middot; the takes</div><h1 class="ss-q">How long, how many?</h1>'
    + '<div class="ss-qs">Each take starts from its own seed: more takes, more versions of the same sound to choose from.</div></div>'
    + '<div class="ss-bottom"><div class="ss-glass ss-card"><div class="ss-row">'
    + '<div class="ss-f"><span>Length</span><div class="ss-seg" data-o="len"></div></div>'
    + '<div class="ss-f"><span>Takes</span><div class="ss-seg" data-o="cnt"></div></div></div>'
    + '<div class="ss-hint" data-o="cuthint"></div></div>'
    + '<div class="ss-msg" data-o="msg" style="display:none"></div>'
    + '<div class="ss-nav"><button class="ss-back" data-back="2">' + BACK + 'Back</button><span class="ss-hint-w" data-o="sum"></span>'
    + '<button class="ss-next" data-o="go3">' + WAVE + 'Generate</button></div></div></section>'
    // run
    + '<section class="ss-page" data-p="run"><div class="ss-hero"><div class="ss-kicker" data-o="rkick">Starting</div><h1 class="ss-q" data-o="rphase">Generating' + ELL + '</h1>'
    + '<div class="ss-qs" data-o="rdetail"></div></div>'
    + '<div class="ss-bottom" style="flex:1;justify-content:flex-end">'
    + '<div class="ss-glass ss-card"><div style="display:flex;align-items:center;gap:10px"><div class="ss-pulse" data-o="pulse"></div><div class="ss-prog"><div data-o="bar"></div></div>'
    + '<b data-o="pct" style="font-variant-numeric:tabular-nums;color:#1b2436">0%</b></div><div class="ss-tags" data-o="rsum"></div><div class="ss-ev" data-o="events"></div></div>'
    + '<div class="ss-nav" data-o="after"><button class="ss-back" data-o="respace" title="The same sound in another space or character">Change the space</button>'
    + '<button class="ss-back" data-o="more" title="The same settings with the next seeds: new, different takes">New takes</button>'
    + '<button class="ss-next" data-o="newtext" title="Clear the description and write a new one; the space and the takes stay">Something else' + ARROW + '</button></div>'
    + '<span class="ss-hint-w">Listen, keep and download the takes in <b>2 &middot; Your sounds</b>.</span></div></section>'
    // settings drawer
    + '<div class="ss-veil" data-o="veil"></div><aside class="ss-drawer" data-o="drawer"><div class="ss-dh">' + GEAR + 'Settings</div><div class="ss-db">'
    + '<div class="ss-f"><span>Model</span><div style="display:flex;flex-direction:column;gap:8px" data-o="models"></div><div class="ss-hint">It runs on the worker\'s NVIDIA GPU when it has one (seconds per take), else on the CPU (about a minute or more per take).</div></div>'
    + '<div class="ss-row"><div class="ss-f"><span>First seed (0 = random)</span><input type="number" min="0" max="2147483647" step="1" data-o="seed" style="width:150px"></div>'
    + '<div class="ss-f"><span>Steps (0 = model\'s)</span><input type="number" min="0" max="200" step="1" data-o="steps" style="width:110px"></div>'
    + '<div class="ss-f"><span>Guidance (0 = model\'s)</span><input type="number" min="0" max="20" step="0.5" data-o="guid" style="width:110px"></div>'
    + '<div class="ss-f"><span>Candidates (0 = auto)</span><input type="number" min="0" max="8" step="1" data-o="cand" style="width:110px"></div></div>'
    + '<div class="ss-hint">Candidates: AudioLDM makes this many per take and keeps the one closest to your words (3 on a GPU).</div>'
    + '<div class="ss-f"><span>Avoid (negative prompt)</span><input type="text" data-o="neg"></div>'
    + '</div><button class="ss-done" data-o="done">Done</button></aside>'
    + '</div>';
  function o(key) { return ctx.el.querySelector('[data-o="' + key + '"]'); }
  function all(sel) { return Array.prototype.slice.call(ctx.el.querySelectorAll(sel)); }
  var root = ctx.el.querySelector('.ss');

  // ---------- pages, gear
  function show(p) {
    page = p; persist();
    all('.ss-page').forEach(function (s) { s.classList.toggle('on', String(s.getAttribute('data-p')) === String(p)); });
    all('.ss-dot').forEach(function (d) { d.classList.toggle('on', +d.getAttribute('data-d') === +p); d.style.display = p === 'run' ? 'none' : ''; });
    if (p === 1) setTimeout(function () { try { o('text').focus(); } catch (e) {} }, 30);
    if (p === 2) drawLook();
    if (p === 3) drawCut();
    refresh();
  }
  all('[data-back]').forEach(function (b) { b.onclick = function () { show(+b.getAttribute('data-back')); }; });
  function setGear(on) { gear = on; o('drawer').classList.toggle('on', on); o('veil').classList.toggle('on', on); o('gear').classList.toggle('on', on); if (on) drawGear(); }
  o('gear').onclick = function () { setGear(!gear); };
  o('mname').onclick = function () { setGear(true); };
  o('veil').onclick = o('done').onclick = function () { setGear(false); };
  function header() {
    var m = BY[st.model];
    o('mname').querySelector('b').textContent = m.name + ' ' + DOT + ' ' + m.size;
    o('mname').querySelector('span').textContent = [m.tag, m.hw, m.lic].join(' ' + DOT + ' ');
  }
  function seg(host, list, val, onpick) {
    host.innerHTML = list.map(function (x, i) { return '<button type="button" data-i="' + i + '" class="' + (String(x[0]) === String(val) ? 'on' : '') + '">' + esc(x[1]) + '</button>'; }).join('');
    Array.prototype.forEach.call(host.querySelectorAll('button'), function (b) { b.onclick = function () { onpick(list[+b.getAttribute('data-i')][0]); }; });
  }
  function drawGear() {
    o('models').innerHTML = MODELS.map(function (m, i) { return '<button type="button" class="ss-m' + (m.id === st.model ? ' on' : '') + '" data-m="' + i + '"><b>' + esc(m.name + ' ' + DOT + ' ' + m.size + ' ' + DOT + ' ' + m.tag) + '</b><span>' + esc(m.note) + '</span><span>' + esc('Up to ' + m.max + ' s ' + DOT + ' ' + m.hw + ' ' + DOT + ' ' + m.lic) + '</span></button>'; }).join('');
    all('[data-m]').forEach(function (b) { b.onclick = function () { st.model = MODELS[+b.getAttribute('data-m')].id; if (st.seconds > BY[st.model].max) st.seconds = BY[st.model].max; persist(); drawGear(); header(); drawCut(); }; });
    o('seed').value = st.seed; o('steps').value = st.steps; o('guid').value = st.guidance; o('cand').value = st.candidates; o('neg').value = st.negative;
  }
  o('seed').addEventListener('input', function () { st.seed = Math.max(0, Math.floor(+o('seed').value || 0)); persist(); });
  o('steps').addEventListener('input', function () { st.steps = Math.max(0, Math.min(200, Math.floor(+o('steps').value || 0))); persist(); });
  o('guid').addEventListener('input', function () { st.guidance = Math.max(0, Math.min(20, +o('guid').value || 0)); persist(); });
  o('cand').addEventListener('input', function () { st.candidates = Math.max(0, Math.min(8, Math.floor(+o('cand').value || 0))); persist(); });
  o('neg').addEventListener('input', function () { st.negative = o('neg').value; persist(); });

  // ---------- step 1
  var tx = o('text');
  tx.value = st.text;
  function grow() { tx.style.height = 'auto'; tx.style.height = Math.min(200, tx.scrollHeight) + 'px'; }
  function syncText() {
    var n = String(st.text || '').trim().length;
    o('count').textContent = n ? n + ' character' + (n === 1 ? '' : 's') : '';
    o('go1').disabled = !n;
    all('[data-o="ideas"] .ss-chip').forEach(function (b, i) { b.classList.toggle('on', IDEAS[i][1] === st.text); });
  }
  tx.addEventListener('input', function () { st.text = tx.value; grow(); syncText(); persist(); });
  tx.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); start(); }
    else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (String(st.text).trim()) show(2); }
  });
  o('go1').onclick = function () { if (String(st.text).trim()) show(2); };
  IDEAS.forEach(function (it) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ss-chip'; b.textContent = it[0]; b.title = it[1];
    b.onclick = function () { st.text = it[1]; tx.value = it[1]; grow(); syncText(); persist(); };
    o('ideas').appendChild(b);
  });

  // ---------- step 2: where and how
  function chips(host, list, isOn, onclick) {
    host.innerHTML = list.map(function (x, i) { return '<button type="button" class="ss-chip' + (isOn(x[0]) ? ' on' : '') + '" data-i="' + i + '" title="' + esc(x[1] || 'Leave it to the model') + '">' + esc(x[0]) + '</button>'; }).join('');
    Array.prototype.forEach.call(host.querySelectorAll('button'), function (b) { b.onclick = function () { onclick(list[+b.getAttribute('data-i')][0]); }; });
  }
  function toggle(arr, k) { var i = arr.indexOf(k); if (i >= 0) arr.splice(i, 1); else arr.push(k); }
  function prompt() {
    var bits = [String(st.text || '').replace(/\s*[\r\n]+\s*/g, ' ').trim().replace(/[.,;\s]+$/, '')];
    var sp = pick(SPACES, st.space)[1]; if (sp) bits.push(sp);
    st.character.forEach(function (c) { var x = pick(CHARACTER, c); if (x[0] === c) bits.push(x[1]); });
    st.leave.forEach(function (c) { var x = pick(LEAVE, c); if (x[0] === c) bits.push(x[1]); });
    return bits.filter(function (x) { return x; }).join(', ');
  }
  function drawLook() {
    chips(o('space'), SPACES, function (k) { return k === st.space; }, function (k) { st.space = k; persist(); drawLook(); });
    chips(o('char'), CHARACTER, function (k) { return st.character.indexOf(k) >= 0; }, function (k) { toggle(st.character, k); persist(); drawLook(); });
    chips(o('leave'), LEAVE, function (k) { return st.leave.indexOf(k) >= 0; }, function (k) { toggle(st.leave, k); persist(); drawLook(); });
    o('nchar').textContent = st.character.length ? st.character.length + ' picked' : 'none: the model decides';
    o('reads').innerHTML = '<b>The model reads:</b> ' + esc(prompt() || ELL);
  }
  o('go2').onclick = function () { show(3); };

  // ---------- step 3: how long, how many
  function drawCut() {
    var m = BY[st.model], ls = lengths();
    if (ls.indexOf(+st.seconds) < 0) st.seconds = ls.filter(function (x) { return x <= m.max; }).reduce(function (a, b) { return Math.abs(b - st.seconds) < Math.abs(a - st.seconds) ? b : a; }, ls[0]);
    seg(o('len'), ls.map(function (x) { return [x, x + ' s']; }), st.seconds, function (v) { st.seconds = v; persist(); drawCut(); });
    seg(o('cnt'), COUNTS.map(function (k) { return [k, String(k)]; }), st.count, function (v) { st.count = v; persist(); drawCut(); });
    o('cuthint').textContent = st.count + ' take' + (st.count > 1 ? 's' : '') + ' of ' + st.seconds + ' s with ' + m.name + '. ' + (m.max > 10 ? 'Stable Audio goes up to 47 s, in stereo at 44.1 kHz.' : 'AudioLDM goes up to 10 s; for longer sounds choose Stable Audio Open in the gear.');
    o('sum').textContent = st.count + ' ' + TIMES + ' ' + st.seconds + ' s ' + DOT + ' ' + m.name;
  }

  // ---------- run
  function params(seedFrom) {
    var gen = { prompt: prompt(), model: st.model, count: Math.max(1, Math.floor(+st.count || 1)), seconds: Math.min(BY[st.model].max, +st.seconds || 8),
      seed: seedFrom != null ? seedFrom : Math.max(0, Math.floor(+st.seed || 0)), negative: String(st.negative || ''), steps: +st.steps || 0,
      guidance: +st.guidance || 0, candidates: +st.candidates || 0, start_from_view: true };
    var out = {}; out[GEN] = gen; return out;
  }
  function say(t) { o('msg').textContent = t; o('msg').style.display = t ? '' : 'none'; }
  function start(seedFrom) {
    if (busy) return;
    if (ctx.run && ctx.run.active) { say('Run #' + ctx.run.id + ' is still going: the next one can start when it ends.'); show('run'); return; }
    if (!String(st.text || '').trim()) { show(1); return; }
    say(''); busy = true;
    var p = params(seedFrom);
    lastRun = { model: BY[st.model].name, count: p[GEN].count, seconds: p[GEN].seconds, seed: p[GEN].seed };
    persist(true); show('run'); events = []; seen = {};
    ctx.run({ params: p }).then(function () { busy = false; refresh(); }, function (e) { busy = false; say(e && e.message ? e.message : 'Could not start the run.'); show(3); });
  }
  o('go3').onclick = function () { start(); };
  o('more').onclick = function () {                 // the next seeds: new takes of the same sound
    var base = lastRun && lastRun.seed ? lastRun.seed : Math.max(1, +st.seed || 1);
    st.seed = base + (lastRun ? lastRun.count : st.count); persist(); start(st.seed);
  };
  o('respace').onclick = function () { show(2); };
  o('newtext').onclick = function () { st.text = ''; tx.value = ''; grow(); syncText(); persist(); show(1); };
  o('badge').onclick = function () { show('run'); };
  ctx.el.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && gear) setGear(false);
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target !== tx) { e.preventDefault(); start(); }
  });

  // live state of the run, from the generator's telemetry (studio_status: phase, message, percent)
  var events = [], seen = {}, runShown = null;
  // When a run starts, the view keeps the previous run's data until the new run sends some: that data is not the new run's.
  var stale = { run: null, sig: null };
  function sigOf(stream) { var s = stream && stream[0]; return s ? String(s.id) + '|' + s.channel + '|' + JSON.stringify(s.data || '').slice(0, 160) : ''; }
  function freshStatus() {
    var run = String((ctx.run && ctx.run.id) || ''), stream = ((ctx.input('status') || {}).stream || []);
    if (stale.run === null) stale.run = run;
    else if (run !== stale.run) { stale.run = run; stale.sig = sigOf(stream) || null; }
    if (stale.sig && sigOf(stream) !== stale.sig) stale.sig = null;
    return stale.sig ? [] : stream;
  }
  function live() {
    var s = { last: null, made: 0, total: 0 };
    freshStatus().forEach(function (it) {
      var d = it.data || {};
      if (it.channel === 'studio_status') { s.last = d; if (d.total) s.total = +d.total; if (d.phase === 'generated' && d.current) s.made = Math.max(s.made, +d.current); if (!d.heartbeat && d.message) note(d.message); }
    });
    return s;
  }
  function note(t) { if (t && !seen[t]) { seen[t] = 1; events.push(t); } }
  var active = false;
  var PHASES = { preparing: 'Preparing' + ELL, loading: 'Loading the model' + ELL, model_ready: 'Model ready', generating: 'Generating' + ELL, generated: 'Generating' + ELL, done: 'Done', auth_required: 'Hugging Face access needed', idle: 'Ready' };
  function refresh() {
    active = !!(busy || (ctx.run && ctx.run.active));
    if (ctx.run && ctx.run.id !== runShown) { runShown = ctx.run.id; events = []; seen = {}; }
    var s = live(), r = ctx.run || {}, d = s.last || {};
    var failed = !active && ['failed', 'canceled', 'lost'].indexOf(r.status) >= 0;
    var done = !active && r.status === 'succeeded';
    var pct = done ? 100 : +d.percent || 0;
    var phase, detail;
    if (d.phase === 'auth_required') { phase = PHASES.auth_required; detail = d.message; }
    else if (failed) { phase = 'Run ' + r.status; detail = d.message || 'Open the run log for the details.'; }
    else if (done) { phase = 'Done'; var nt = s.made || (lastRun && lastRun.count) || 0; detail = (nt ? nt + ' take' + (nt === 1 ? '' : 's') + ' ready' : 'Ready') + ': listen, keep the best, trash the rest.'; }
    else if (!active) { phase = 'Ready'; detail = ''; }
    else if (d.phase === 'generating' || d.phase === 'generated') { phase = 'Take ' + Math.min((s.made || 0) + 1, s.total || 99) + (s.total ? ' of ' + s.total : '') + ELL; detail = String(d.message || '').replace(/\s+\S\s+still working$/, ''); }
    else { phase = PHASES[d.phase] || ('Waiting for a worker' + ELL); detail = d.message || 'The run starts as soon as a worker is free.'; }
    o('badge').style.display = active && page !== 'run' ? '' : 'none';
    o('badge').textContent = 'Run #' + (r.id || '') + ' ' + DOT + ' ' + Math.round(pct) + '%';
    o('go3').disabled = active;
    o('after').style.display = active ? 'none' : '';
    o('pulse').style.display = active ? '' : 'none';
    o('rkick').textContent = r.id ? 'Run #' + r.id + (r.status ? ' ' + DOT + ' ' + r.status : '') : 'Starting';
    o('rphase').textContent = phase; o('rdetail').textContent = detail || '';
    o('bar').style.width = Math.round(pct) + '%'; o('pct').textContent = Math.round(pct) + '%';
    var tags = lastRun ? [lastRun.model, lastRun.count + ' ' + TIMES + ' ' + lastRun.seconds + ' s', 'seeds ' + lastRun.seed + (lastRun.count > 1 ? U(8211) + (lastRun.seed + lastRun.count - 1) : '')] : [];
    o('rsum').innerHTML = tags.map(function (t) { return '<span class="ss-tag">' + esc(t) + '</span>'; }).join('');
    o('events').innerHTML = '';
    events.slice(-6).reverse().forEach(function (t) { var x = document.createElement('div'); x.textContent = DOT + ' ' + t; o('events').appendChild(x); });
    if (active) kick();
  }
  function theme() { root.classList.toggle('dk', ctx.theme === 'dark'); }
  ctx.on('update', function () { theme(); refresh(); });
  ctx.on('run', function () { if (ctx.run && ctx.run.active && page !== 'run') show('run'); else refresh(); });
  try { ctx.on('theme', theme); } catch (e) {}
  timers.push(setInterval(theme, 1500));
  timers.push(setInterval(function () { if (active) refresh(); }, 2000));

  // ---------- wavy rings around the logo: fast while generating, with the sound while a take plays in Your sounds
  var lg = o('logo'), cv = document.createElement('canvas'); cv.className = 'ss-ring'; root.insertBefore(cv, lg.nextSibling);
  var g2 = cv.getContext('2d'), raf = 0, lastF = 0, lastT = performance.now(), energy = 0, ph = [0, 0, 0], sm = [0, 0, 0], lvl = { at: 0, b: [0, 0, 0], l: 0 };
  try { ctx.on('peer', function (topic, d) { if (topic !== 'ttm-level' || !d) return; lvl.at = d.stop ? 0 : performance.now(); lvl.b = d.b || [0, 0, 0]; lvl.l = +d.l || 0; kick(); }); } catch (e) {}
  function drawRing(mus) {
    var b = root.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, W = Math.round(b.width * dpr), H = Math.round(b.height * dpr);
    if (!W || !H) return;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g2.clearRect(0, 0, W, H);
    var lb = lg.style.display === 'block' ? lg.getBoundingClientRect() : null; if (lb && (!lb.width || !lb.height)) lb = null;
    var cx = (lb ? lb.left + lb.width / 2 - b.left : b.width / 2) * dpr, cy = (lb ? lb.top + lb.height / 2 - b.top : b.height / 2) * dpr;
    var R = (lb ? Math.max(lb.width, lb.height) / 2 * 1.08 + 16 : Math.min(b.width, b.height) * 0.24) * dpr, e = energy;
    var cols = ['255,255,255', '255,200,170', '180,210,255'];
    for (var k = 2; k >= 0; k--) {
      var amp = (mus ? 3 + 46 * sm[k] : 4 + 18 * e) * dpr, rk = R + k * 11 * dpr + (mus ? 14 * sm[0] * dpr : 0), p = ph[k];
      g2.beginPath();
      for (var i = 0; i <= 200; i++) {
        var a = i / 200 * Math.PI * 2;
        var w = Math.sin(a * (5 + k) + p) * 0.55 + Math.sin(a * (9 + 2 * k) - p * 1.4) * 0.3 + Math.sin(a * 3 + p * 0.45 + k * 2) * 0.15;
        var r = rk + w * amp, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        if (i) g2.lineTo(x, y); else g2.moveTo(x, y);
      }
      g2.closePath();
      g2.strokeStyle = 'rgba(' + cols[k] + ',' + ((k ? 0.5 : 0.9) * e).toFixed(3) + ')';
      g2.lineWidth = (k ? 1.6 : 2.6) * dpr; g2.shadowColor = 'rgba(255,255,255,.55)'; g2.shadowBlur = (k ? 6 : 16) * dpr * e;
      g2.stroke();
    }
  }
  function frame(now) {
    raf = 0; if (!alive || !cv.isConnected) return;
    var dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    var gen = active && page === 'run', mus = !gen && now - lvl.at < 400;
    for (var k = 0; k < 3; k++) { var tg = mus ? (+lvl.b[k] || 0) : 0; sm[k] += (tg - sm[k]) * (tg > sm[k] ? 0.55 : 0.15); }
    var want = gen ? 1 : mus ? 0.45 + 0.55 * Math.min(1, lvl.l * 2.5) : 0;
    energy += (want - energy) * (want > energy ? 0.08 : 0.05);
    var speed = gen ? 3.4 : mus ? 1 + 6 * lvl.l : 1.5;
    for (k = 0; k < 3; k++) ph[k] += dt * speed * (1 + k * 0.3);
    if (energy > 0.01) { if (now - lastF > 30) { lastF = now; drawRing(mus); } } else { energy = 0; g2.clearRect(0, 0, cv.width, cv.height); }
    if (gen || mus || energy > 0) raf = requestAnimationFrame(frame);
  }
  function kick() { if (alive && !raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
  timers.push(setInterval(kick, 400));
  window.__soundStudio = { dispose: function () {
    alive = false; timers.forEach(clearInterval); if (raf) cancelAnimationFrame(raf); raf = 0;
    try { if (root && root.parentNode) root.parentNode.removeChild(root); } catch (e) {}
  } };

  try {
    var lgA = ctx.assets && ctx.assets.find(['textures/esacode-logo.png', 'esacode-logo.png']);
    if (lgA) Promise.resolve(ctx.assets.url(lgA)).then(function (u) { if (u) { lg.src = u; lg.style.display = 'block'; } }).catch(function () {});
  } catch (e) {}

  header(); syncText(); grow(); theme();
  if (ctx.run && ctx.run.active) page = 'run';
  if (page === 'run' && !(ctx.run && ctx.run.id)) page = 1;
  show(page);
}
