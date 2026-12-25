(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const ASSET = path => window.PhotoArt?.handles(path) ? PhotoArt.url(path) : window.DOG_ASSETS?.[path] || `assets/${path}.webp`;
  const KEY = 'brave-dog-friends-v1';
  const SETTING_KEY = 'brave-dog-friends-settings-v1';
  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const emptyProgress = () => ({ version: 1, stars: 0, dogs: {} });
  let persistenceOK = true;
  function readJSON(key, fallback) { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch { persistenceOK = false; return fallback; } }
  function validateProgress(value) {
    if (!value || value.version !== 1 || !Number.isFinite(value.stars) || value.stars < 0 || !value.dogs || typeof value.dogs !== 'object') throw Error('Please choose a Dog Friends progress file.');
    const clean = emptyProgress(); clean.stars = Math.min(1000000, Math.floor(value.stars));
    // Editions share this save. Preserve valid friends absent from this roster.
    for (const [id, record] of Object.entries(value.dogs)) {
      if (!/^[a-z][a-z0-9-]{0,39}$/.test(id) || ['constructor', 'prototype'].includes(id) || !record || typeof record !== 'object' || !record.met) continue;
      clean.dogs[id] = { met: true, visits: Math.max(1, Math.min(1000000, Number(record.visits) || 1)), badges: Object.fromEntries(window.BADGES.map(b => [b.id, !!record.badges?.[b.id]])) };
    }
    return clean;
  }
  let progress; try { progress = validateProgress(readJSON(KEY, emptyProgress())); } catch { progress = emptyProgress(); }
  const saved = readJSON(SETTING_KEY, {}) || {};
  const settings = { sound: true, music: true, dogSounds: true, motion: !matchMedia('(prefers-reduced-motion: reduce)').matches, kisses: true, voice: '', captions: false, ...saved };
  let started = false, game = null, lastPhase = '', lastCue = '', lastTime = performance.now(), clock = 0, phaseAge = 0;
  let sceneSize = { width: innerWidth, height: innerHeight }, atlas = null, atlasBlend = -1, dogBox = null;
  let petHearts = false, crunchPlayed = false, dragging = null, throwStart = null, rewardAt = 0, wipeReady = false, wipeSerial = 0, lastWipe = null, wipeTouched = false;
  let wipePoints = [], wipeTotal = 0, captionTimer = 0, resetUntil = 0, didInvite = false;
  const images = new Map();
  const effects = new Set();
  const dogVisuals = new Map(), dogLoads = new Map();
  let loadToken = 0, loading = false, neighborhoodBag = [], lastDrawDog = '', cheer = null;
  const activeDog = () => game?.state.phase === 'home' ? window.DOGS[0] : game?.state.dog || window.DOGS[0];
  const movingPhases = new Set(['approaching', 'kiss-approach', 'passing']);
  const stillPaused = () => ['paused', 'stopping'].includes(game?.state.phase);

  function persist() { try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch { persistenceOK = false; } }
  function saveSettings() { try { localStorage.setItem(SETTING_KEY, JSON.stringify(settings)); } catch { persistenceOK = false; } applySettings(); }
  function preload(path) {
    if (window.PhotoArt?.handles(path)) return PhotoArt.get(path).catch(() => null);
    const url = ASSET(path);
    if (images.has(url)) return images.get(url);
    const promise = new Promise(resolve => { const im = new Image(); im.onload = () => resolve(im); im.onerror = () => { images.delete(url); resolve(null); }; im.src = url; });
    images.set(url, promise); return promise;
  }

  class Narrator {
    constructor() { this.voices = []; this.refs = []; this.serial = 0; this.refresh(); if ('speechSynthesis' in window) speechSynthesis.addEventListener('voiceschanged', () => this.refresh()); }
    score(v) { return (/^en[-_]US/i.test(v.lang) ? 40 : /^en/i.test(v.lang) ? 20 : -1000) + (/premium/i.test(v.name) ? 100 : /enhanced|natural|neural/i.test(v.name) ? 80 : 0) + (/ava|samantha|serena|karen|allison|jenny|aria/i.test(v.name) ? 12 : 0) + (v.default ? 3 : 0); }
    refresh() { this.voices = 'speechSynthesis' in window ? speechSynthesis.getVoices() : []; const select = $('voice-select'); select.replaceChildren(); const automatic = document.createElement('option'); automatic.value = ''; automatic.textContent = 'Automatic · best available English voice'; select.append(automatic); for (const v of this.voices.filter(v => /^en/i.test(v.lang)).sort((a, b) => this.score(b) - this.score(a))) { const option = document.createElement('option'); option.value = v.voiceURI; option.textContent = `${v.name} (${v.lang})`; select.append(option); } select.value = settings.voice; if (!('speechSynthesis' in window)) $('voice-help').textContent = 'This browser cannot speak. Open in Safari on your iPhone or iPad for spoken guidance.'; }
    stop() {
      this.serial++; if ('speechSynthesis' in window) speechSynthesis.cancel();
      if (this.node) { try { this.node.stop(); } catch {} this.node = null; }
      this.refs = []; syncMusic();
    }
    clip(id) {
      this.clips ||= new Map();
      if (!this.clips.has(id)) this.clips.set(id, fetch(`../../audio/dog-friends/${id}.mp3`).then(r => { if (!r.ok) throw Error('missing'); return r.arrayBuffer(); }).then(data => new Promise((yes, no) => sounds.ctx.decodeAudioData(data, yes, no))).catch(() => { this.clips.delete(id); return null; }));
      return this.clips.get(id);
    }
    say(text) {
      this.stop();
      if (!started || !settings.sound || document.hidden || !text) return;
      const id = window.VOICE_LINES?.[text], serial = this.serial;
      sounds.unlock();
      if (!id || !sounds.ctx) return this.robot(text);
      this.refs.push(id); syncMusic();
      this.clip(id).then(buffer => {
        if (serial !== this.serial || !settings.sound || document.hidden) return;
        this.refs = [];
        if (!buffer) return this.robot(text);
        const node = this.node = sounds.ctx.createBufferSource(); node.buffer = buffer; node.connect(sounds.ctx.destination);
        this.refs.push(node); syncMusic();
        node.onended = () => { this.refs = this.refs.filter(v => v !== node); syncMusic(); };
        node.start();
      });
    }
    robot(text) {
      if (!('speechSynthesis' in window)) return;
      if (!this.voices.length) this.refresh();
      const english = this.voices.filter(v => /^en/i.test(v.lang));
      const voice = english.find(v => v.voiceURI === settings.voice) || [...english].sort((a, b) => this.score(b) - this.score(a))[0];
      const utterance = new SpeechSynthesisUtterance(text);
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang || 'en-US'; utterance.rate = .96; utterance.pitch = 1.08; utterance.volume = .88;
      this.refs.push(utterance); syncMusic();
      utterance.onend = utterance.onerror = () => { this.refs = this.refs.filter(v => v !== utterance); syncMusic(); };
      try { speechSynthesis.speak(utterance); } catch { this.refs = []; syncMusic(); }
    }
  }
  class Sounds {
    constructor() { this.ctx = null; this.sources = new Set(); }
    unlock() { try { this.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); } catch {} }
    stop() { for (const source of this.sources) { try { source.stop(); } catch {} } this.sources.clear(); }
    noise(duration, volume, frequency, delay = 0) {
      if (!this.ctx || !settings.sound || !settings.dogSounds || document.hidden) return;
      const c = this.ctx, start = c.currentTime + delay, count = Math.floor(c.sampleRate * duration), buffer = c.createBuffer(1, count, c.sampleRate), data = buffer.getChannelData(0);
      let last = 0; for (let i = 0; i < count; i++) { last = .75 * last + .25 * (Math.random() * 2 - 1); data[i] = last; }
      const source = c.createBufferSource(); source.buffer = buffer;
      const filter = c.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = frequency; filter.Q.value = .7;
      const gain = c.createGain(); gain.gain.setValueAtTime(0, start); gain.gain.linearRampToValueAtTime(volume, start + .025); gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
      source.connect(filter).connect(gain).connect(c.destination); this.sources.add(source); source.onended = () => this.sources.delete(source); source.start(start); source.stop(start + duration);
    }
    play(kind) { if (!started || !settings.sound || !settings.dogSounds) return; this.unlock(); if (kind === 'crunch') for (let i = 0; i < 4; i++) this.noise(.10, .12, 2000, i * .12); else if (kind === 'lick') this.noise(.23, .075, 900); else { this.noise(.21, .045, 740); this.noise(.18, .035, 680, .3); } }
  }
  const music = new DogMusic(), narrator = new Narrator(), sounds = new Sounds();
  function syncMusic() {
    music.configure({
      enabled: started && settings.sound && settings.music,
      rewardsEnabled: started && settings.sound,
      paused: document.hidden || stillPaused() || $('parent-dialog').open || loading,
      ducked: narrator.refs.length > 0
    });
  }
  // iPhones mute web sound when the ringer switch is off unless the page plays as media.
  let sil=null;function mediaMode(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}if(!sil){try{const n=1600,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);sil=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));sil.loop=true;sil.setAttribute('playsinline','');sil.play().catch(()=>{sil=null})}catch(e){sil=null}}}
  function unlockAudio() { mediaMode(); sounds.unlock(); if (sounds.ctx) music.unlock(sounds.ctx); syncMusic(); }
  function cue(text) {
    lastCue = text; $('live-status').textContent = text;
    $('caption').textContent = text; $('caption').hidden = !settings.captions || !text;
    clearTimeout(captionTimer); captionTimer = setTimeout(() => { $('caption').hidden = true; }, Math.max(3500, text.length * 80));
    narrator.say(text);
  }
  function burst(kind = 'heart', count = 3) {
    if (!dogBox) return;
    for (let i = 0; i < count; i++) { const im = document.createElement('img'); im.className = `float-friend${stillPaused() || !settings.motion ? ' rest-star' : ''}`; im.src = ASSET(`ui/${kind}`); im.alt = ''; im.style.left = `${(game.state.phase === 'across' ? sceneSize.width * .5 : dogBox.x) + (i - (count - 1) / 2) * 30}px`; im.style.top = `${game.state.phase === 'across' ? sceneSize.height * .57 : dogBox.foot - dogBox.size * .67}px`; im.style.setProperty('--drift', `${(i - (count - 1) / 2) * 17}px`); im.style.setProperty('--twirl', `${(i % 2 ? 1 : -1) * 14}deg`); im.style.animationDelay = `${i * .09}s`; $('effects').append(im); const timer = setTimeout(() => { im.remove(); effects.delete(timer); }, 2300); effects.add(timer); }
  }
  function clearEffects() { for (const timer of effects) clearTimeout(timer); effects.clear(); $('effects').replaceChildren(); }
  function reward({ kind, message, stars, dog = activeDog() }) {
    progress.stars += stars;
    const record = progress.dogs[dog.id] ||= { met: true, visits: 1, badges: {} };
    if (['hi', 'treat', 'kiss', 'cross'].includes(kind)) record.badges[kind] = true;
    persist(); rewardAt = performance.now(); burst('star', kind === 'wait' ? 1 : 4);
    if (kind !== 'wait') { syncMusic(); music.reward(kind); if (['hi', 'pet', 'treat', 'kiss'].includes(kind)) cheer = { start: clock, end: clock + 1.25, energy: dog.energy || 0 }; }
    const short = { hi: `A new dog friend! Tap for a gentle pet.`, pet: `That hit the spot! Such gentle hands.`, treat: `Crunch, crunch! Nice toss!`, kiss: 'Ha! All clean. That was a silly smooch!', space: "Your comfy spot! Great choice.", cross: "A wave from far away! You're the boss. Tap Next friend when you're ready." };
    if (kind !== 'wait') cue(short[kind] || message);
  }
  function cancelVisualActivity() {
    narrator.stop(); sounds.stop(); music.stop(); cheer = null;
    dragging = null; $('treat').classList.remove('dragging'); $('flying-treat').hidden = true;
    clearEffects();
  }
  game = new DogGame({
    change: () => renderState(), reward, stop: cancelVisualActivity,
    next: previousDog => { const family = window.DOGS.filter(d => d.family), index = family.findIndex(d => d.id === previousDog?.id); startDog(index >= 0 && index < family.length - 1 ? family[index + 1] : nextNeighborhood(previousDog?.id)); },
    count: n => { $('countdown').textContent = n; cue(['', 'One.', 'Two.', 'Three.'][n]); }
  });

  function applySettings() {
    document.body.classList.toggle('reduced-motion', !settings.motion);
    for (const [id, key] of [['sound', 'sound'], ['music', 'music'], ['dogs', 'dogSounds'], ['motion', 'motion'], ['kisses', 'kisses'], ['captions', 'captions']]) $(`setting-${id}`).checked = !!settings[key];
    if (!settings.captions) $('caption').hidden = true;
    if (!settings.sound) { narrator.stop(); sounds.stop(); }
    if (game) renderState(false);
    syncMusic();
  }
  function run(action) {
    unlockAudio();
    if (['kiss', 'ready'].includes(action) && !settings.kisses) return false;
    const old = game.state.phase;
    const accepted = game.act(action);
    if (accepted && ['invite', 'kiss'].includes(action)) {
      const dog = activeDog();
      cue(action === 'invite' ? `${dog.owner} says yes. Come here, ${dog.name}.` : `Okay. Waiting for you.`);
      if (action === 'invite') didInvite = true;
    }
    if (accepted && action === 'resume' && old === 'paused' && !['kiss-ready', 'wipe'].includes(game.state.phase)) cue('Okay. You choose when to go.');
    return accepted;
  }
  function renderState(withCue = true) {
    if (!game) return;
    const s = game.state, dog = activeDog(), phase = s.phase, previous = lastPhase, changed = phase !== previous;
    if (changed) { phaseAge = 0; lastPhase = phase; }
    $('app').dataset.phase = phase; $('app').dataset.dog = dog.id;
    setImage($('owner'), `people/${dog.person}-${movingPhases.has(phase) && phase !== 'passing' ? 'walk' : dog.wavePose || 'wave'}`);
    $('owner').alt = `${dog.owner} is here with ${dog.name}`;
    setImage($('kiss-closeup'), `dogs/${dog.id}/kiss`);
    setImage(document.querySelector('.kiss-picture'), `dogs/${dog.id}/kiss`);
    $('kiss-closeup').alt = `${dog.name} gives a silly screen kiss`;
    $('pet-hand').alt = `Your hand gently stroking ${dog.name}`;
    $('flying-treat').alt = `A treat for ${dog.name}`;
    $('treat').setAttribute('aria-label', `Drag this treat to ${dog.name}, or tap to toss it`);
    const home = phase === 'home', paused = phase === 'paused', stopping = phase === 'stopping';
    $('home').hidden = !home; $('play-controls').hidden = home; $('all-done').hidden = home;
    $('wait').classList.toggle('resume', paused); $('wait').classList.toggle('settling', stopping);
    $('wait').disabled = stopping;
    $('wait').setAttribute('aria-label', paused ? 'Keep going when you are ready' : 'Wait. Stop coming closer, and sit.');
    $('stop-hand').hidden = paused; $('resume-symbol').hidden = !paused; $('wait-word').textContent = paused ? 'GO' : 'WAIT!';
    const actions = game.actions();
    const crossing = s.cross > 0 || ['crossing', 'passing', 'across'].includes(phase) || s.resumeIntent?.action === 'cross';
    $('space').hidden = !paused || !actions.includes('space');
    $('cross').hidden = home || !actions.includes('cross');
    $('cross').disabled = !actions.includes('cross');
    $('next-friend').hidden = phase !== 'across';
    $('wait').hidden = phase === 'across';
    $('treat').disabled = !actions.includes('treat'); $('treat').hidden = home || paused || stopping || crossing;
    $('kiss').hidden = home || paused || stopping || crossing || !settings.kisses;
    $('kiss').disabled = !actions.includes('kiss') && !actions.includes('ready');
    $('kiss').classList.toggle('ready', phase === 'kiss-ready'); $('ready-symbol').hidden = phase !== 'kiss-ready';
    $('kiss').setAttribute('aria-label', phase === 'kiss-ready' ? "I'm ready for a silly kiss" : `Ask ${dog.name} for a silly kiss`);
    $('dog-touch').hidden = !['watch', 'ready', 'kiss-ready'].includes(phase) || (phase === 'kiss-ready' && !settings.kisses);
    $('dog-touch').classList.toggle('invite', phase === 'watch');
    $('dog-touch').setAttribute('aria-label', phase === 'watch' ? `Invite ${dog.name} a little closer` : phase === 'kiss-ready' ? "I'm ready for a silly kiss" : `Pet ${dog.name} gently`);
    $('pet-hand').hidden = phase !== 'pet';
    $('flying-treat').hidden = phase !== 'treat' && !dragging;
    $('kiss-closeup').hidden = phase !== 'lick'; $('countdown').hidden = phase !== 'countdown';
    $('countdown').textContent = s.count;
    $('wipe-canvas').hidden = phase !== 'wipe'; $('wipe-hint').hidden = true;
    // Preserve the already-wiped surface when WAIT pauses wiping.
    const keepingWipe = phase === 'wipe' || ((phase === 'paused' || stopping) && s.resumeIntent?.phase === 'wipe');
    if (!keepingWipe && wipeReady) { wipeReady = false; wipePoints = []; wipeSerial++; }
    if (phase === 'wipe' && !wipeReady) initWipe();
    if (changed) {
      if (phase === 'pet') petHearts = false;
      if (phase === 'treat') { crunchPlayed = false; if (!throwStart) throwStart = treatCenter(); }
      if (previous === 'treat' && phase !== 'treat') throwStart = null;
      if (phase === 'lick') sounds.play('lick');
      if (home) { cancelVisualActivity(); $('caption').hidden = true; wipeSerial++; wipeReady = false; }
      if (withCue) {
        if (phase === 'watch' && previous === 'home') cue(dog.introduction || `Hi! Meet ${dog.name}. ${dog.pronoun === 'she' ? 'She is' : 'He is'} ${dog.mood}. ${dog.owner} is here too. You choose!`);
        else if (phase === 'stopping' || (phase === 'paused' && previous !== 'stopping')) cue("Sit. Good dog. You're in charge.");
        else if (phase === 'kiss-ready') cue(`Tap the kiss when you're ready.`);
        else if (phase === 'wipe') cue('Hee hee! Silly slobber! Wipe, wipe, wipe!');
        else if (phase === 'pet') cue('Hello, soft fur! A gentle pet.');
        else if (phase === 'treat') cue('Here comes a treat!');
        else if (phase === 'crossing' && previous !== 'paused') cue("Let's cross with a grown-up. You chose more space.");
        else if (phase === 'passing' && previous !== 'paused') cue('The dog stays across the street. We can wave.');
        else if (phase === 'ready' && performance.now() - rewardAt > 1200 && !didInvite) cue('Tap for a gentle pet.');
      }
    }
    syncMusic();
    renderFrame();
  }

  function measure() {
    const rect = $('scene').getBoundingClientRect(), old = sceneSize;
    const next = { width: rect.width, height: rect.height };
    if (!next.width || !next.height) return;
    const changed = Math.abs(old.width - next.width) > .5 || Math.abs(old.height - next.height) > .5;
    if (changed && wipeReady && wipeTotal > 0) {
      // Keep the actual erased surface and remaining droplet sample points on rotation.
      // This also runs while WAIT has paused wiping; there is no new kiss or reset.
      const canvas = $('wipe-canvas'), copy = document.createElement('canvas');
      copy.width = canvas.width; copy.height = canvas.height;
      copy.getContext('2d').drawImage(canvas, 0, 0);
      const ratio = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(next.width * ratio); canvas.height = Math.round(next.height * ratio);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.drawImage(copy, 0, 0, next.width, next.height);
      wipePoints = wipePoints.map(point => ({ x: point.x * next.width / old.width, y: point.y * next.height / old.height }));
      lastWipe = null;
    }
    sceneSize = next;
    renderFrame();
  }
  function setImage(element, path) {
    if (window.PhotoArt?.handles(path)) { PhotoArt.set(element, path); return; }
    const url = ASSET(path); if (element.dataset.asset === url) return;
    element.dataset.asset = url; element.src = url;
  }
  function drawDog(dog, blend) {
    blend = clamp(blend);
    if (lastDrawDog === dog.id && Math.abs(blend - atlasBlend) < .001) return;
    const canvas = $('dog-canvas'), ctx = canvas.getContext('2d');
    if (dog.id === 'deuce' && !atlas) return;
    const visual = dogVisuals.get(dog.id), layout = window.DOG_LAYOUTS[dog.id];
    if (dog.id !== 'deuce' && (!visual || !layout)) return;
    lastDrawDog = dog.id; atlasBlend = blend;
    ctx.clearRect(0, 0, 512, 512); ctx.globalCompositeOperation = 'lighter';
    if (dog.id === 'deuce') {
      const f = blend * 5, a = Math.floor(f), b = Math.min(5, a + 1), mix = f - a;
      ctx.globalAlpha = 1 - mix; ctx.drawImage(atlas, (a % 3) * 512, Math.floor(a / 3) * 512, 512, 512, 0, 0, 512, 512);
      if (mix > 0) { ctx.globalAlpha = mix; ctx.drawImage(atlas, (b % 3) * 512, Math.floor(b / 3) * 512, 512, 512, 0, 0, 512, 512); }
    } else if (visual.half) {
      const f = blend * 2, a = Math.floor(f), b = Math.min(2, a + 1), mix = f - a;
      const poses = ['approach', 'half', 'sit'];
      ctx.globalAlpha = 1 - mix; ctx.drawImage(visual[poses[a]], 0, 0, 512, 512);
      if (mix > 0) { ctx.globalAlpha = mix; ctx.drawImage(visual[poses[b]], 0, 0, 512, 512); }
    } else {
      for (const [pose, alpha] of [['approach', 1 - blend], ['sit', blend]]) if (alpha > 0) {
        const rect = layout[pose].draw; ctx.globalAlpha = alpha;
        ctx.drawImage(visual[pose], rect.x, rect.y, rect.width, rect.height);
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  function renderFrame() {
    if (!game) return;
    const s = game.state, dog = activeDog(), phase = s.phase, t = game.progress, w = sceneSize.width, h = sceneSize.height;
    if (!w || !h) return;
    const home = phase === 'home', landscape = w > h && h < 600;
    const depth = home ? (landscape ? .67 : .37) : s.depth;
    const photoScale = Math.max(w / 1536, h / 1024), photoWidth = 1536 * photoScale;
    let x = (.555 + depth * .013) * photoWidth - (photoWidth - w) * .55;
    if (home && landscape) x = w * .69;
    let foot = h * (.48 + depth * .41), size = (foot - h * .43) * 1.42;
    if (landscape) { foot = h * (.48 + depth * .46); size = (foot - h * .43) * 1.61; }
    const correction = window.DOG_LAYOUTS[dog.id]?.heightCorrection || 1;
    size = Math.min(size * dog.size * correction, w * 1.03, h * .8);
    const cross = home ? 0 : s.cross || 0, pass = home ? 0 : s.pass || 0;
    const farX = 1270 * photoScale - (photoWidth - w) * .86;
    const farFoot = 525 * photoScale - (1024 * photoScale - h) * .5;
    x = lerp(x, farX + pass * (w * .7), cross);
    foot = lerp(foot, farFoot, cross);
    size = lerp(size, Math.min(h * .14 * dog.size * correction, size), cross);
    $('street').style.opacity = 1 - cross; $('far-street').style.opacity = cross;
    $('street').style.transform = `translateX(${cross * w * .1}px) scale(${1 + cross * .04})`;
    $('far-street').style.transform = `translateX(${(1 - cross) * -w * .1}px) scale(${1 + (1 - cross) * .04})`;
    const fade = cross > .99 ? 1 - clamp((pass - .82) / .18) : 1;
    $('dog-canvas').style.opacity = fade; $('dog-shadow').style.opacity = fade;
    const canAnimate = settings.motion && !stillPaused() && !document.hidden && !$('parent-dialog').open && !$('dog-picker').open;
    const moving = movingPhases.has(phase);
    const bob = canAnimate && moving ? Math.sin(clock * 5.4) * Math.min(1.8, h * .0025) : canAnimate && dog.energy && ['watch', 'ready'].includes(phase) ? -Math.max(0, Math.sin(clock * (dog.energy === 2 ? 3.3 : 2.6))) * Math.min(3, size * .01) : 0;
    const breath = canAnimate && !moving && phase !== 'home' ? 1 + Math.sin(clock * 1.35) * .003 : 1;
    const strokeNod = phase === 'pet' && t > .28 && t < .76 && settings.motion ? Math.sin((t - .28) * Math.PI * 8) * .7 : 0;
    const celebrating = canAnimate && cheer && clock < cheer.end && ['watch', 'ready'].includes(phase);
    const cheerTime = celebrating ? (clock - cheer.start) / (cheer.end - cheer.start) : 0;
    const happyLean = celebrating ? Math.sin(cheerTime * Math.PI * 6) * Math.sin(cheerTime * Math.PI) * (cheer.energy ? 1.2 : .4) : canAnimate && dog.energy && ['watch', 'ready'].includes(phase) ? Math.sin(clock * 2.1) * (dog.energy === 2 ? .45 : .2) : 0;
    drawDog(dog, home ? 1 : s.sitBlend);
    const scaledSize = size * breath;
    const left = x - scaledSize * .48, top = foot - scaledSize * (490 / 512) + bob;
    const lean = strokeNod + happyLean;
    $('dog-canvas').style.transform = `translate3d(${left.toFixed(2)}px,${top.toFixed(2)}px,0) scale(${(scaledSize / 512).toFixed(5)}) translate(245.76px,490px) rotate(${lean.toFixed(3)}deg) translate(-245.76px,-490px)`;
    $('dog-shadow').style.transform = `translate3d(${(x - size * .22).toFixed(1)}px,${(foot - 8).toFixed(1)}px,0) scale(${(size / 400).toFixed(4)})`;
    const layout = window.DOG_LAYOUTS[dog.id];
    const headBand = layout?.[s.sitBlend > .5 ? 'sit' : 'approach']?.normalizedHeadBand;
    const mouthY = headBand ? (headBand[0] + headBand[1]) / 2 / 512 : .23;
    dogBox = { x, foot, size, top, mouth: { x: x - size * .015, y: top + size * mouthY } };
    const hit = $('dog-touch'), hitWidth = Math.max(108, size * .49), hitHeight = Math.max(118, size * .94);
    hit.style.width = `${hitWidth}px`; hit.style.height = `${hitHeight}px`; hit.style.transform = `translate3d(${x - hitWidth / 2}px,${foot - hitHeight}px,0)`;
    const ownerDepth = Math.min(.25, depth * .56);
    let ownerFoot = h * (.45 + ownerDepth * .4), ownerSize = (ownerFoot - h * .42) * 2.22;
    ownerFoot = lerp(ownerFoot, farFoot - h * .012, cross); ownerSize = lerp(ownerSize, h * .22, cross);
    const ownerWidth = ownerSize * .76, ownerX = x + lerp(landscape ? w * .085 : Math.max(48, size * .27), w * .07, cross);
    $('owner-anchor').style.width = `${ownerWidth}px`; $('owner-anchor').style.height = `${ownerSize}px`;
    $('owner-anchor').style.transform = `translate3d(${ownerX - ownerWidth / 2}px,${ownerFoot - ownerSize}px,0)`;
    $('owner-anchor').style.opacity = home ? 1 : fade;
    $('camera').style.transform = ['space', 'crossing'].includes(phase) && canAnimate ? `translateY(${Math.sin(t * Math.PI * 3) * 1.2}px)` : 'none';

    if (phase === 'pet') {
      const handSize = Math.min(w * .88, h * .49, 400) * clamp(dog.size, .65, 1);
      const reach = t < .28 ? ease(t / .28) : t > .76 ? 1 - ease((t - .76) / .24) : 1;
      const contact = clamp((t - .28) / .48);
      const strokeX = t > .28 && t < .76 ? Math.sin(contact * Math.PI * 4) * 12 : 0;
      const strokeY = t > .28 && t < .76 ? Math.sin(contact * Math.PI * 4 + .7) * 7 : 0;
      const targetX = x - handSize * .13, targetY = foot - size * .52 - handSize * .25;
      const hx = lerp(w * .95, targetX, reach) + strokeX, hy = lerp(h + handSize * .15, targetY, reach) + strokeY;
      $('pet-hand').style.transform = `translate3d(${hx}px,${hy}px,0) rotate(${lerp(17, -12, reach)}deg) scale(${handSize / 350})`;
      if (t >= .34 && !petHearts) { petHearts = true; burst('heart', 3); sounds.play('pant'); }
    }
    if (phase === 'treat') {
      const p = ease(clamp(t / .54)), from = throwStart || treatCenter(), to = dogBox.mouth;
      const tx = lerp(from.x, to.x, p), ty = lerp(from.y, to.y, p) - Math.sin(p * Math.PI) * Math.min(h * .22, 150);
      $('flying-treat').style.transform = `translate3d(${tx - 31}px,${ty - 31}px,0) rotate(${p * 320}deg) scale(${lerp(1, .3, p)})`;
      $('flying-treat').style.opacity = t > .57 ? 0 : 1;
      if (t > .55 && !crunchPlayed) { crunchPlayed = true; sounds.play('crunch'); }
    }
    if (phase === 'lick') {
      const grow = ease(clamp(t / .42));
      $('kiss-closeup').style.transform = `translate(-50%,${lerp(-20, -44, grow)}%) scale(${lerp(.6, 1.12, grow)})`;
      $('kiss-closeup').style.opacity = clamp(t / .13);
    }
    $('wipe-hint').hidden = phase !== 'wipe' || wipeTouched || phaseAge < 3;
  }

  function treatCenter() { const r = $('treat').getBoundingClientRect(), scene = $('scene').getBoundingClientRect(); return { x: r.left + r.width / 2 - scene.left, y: r.top + r.height / 2 - scene.top }; }
  $('treat').addEventListener('pointerdown', event => {
    if (!game.actions().includes('treat')) return;
    event.preventDefault(); unlockAudio(); const r = $('scene').getBoundingClientRect();
    dragging = { id: event.pointerId, x: event.clientX - r.left, y: event.clientY - r.top, initialX: event.clientX, initialY: event.clientY, moved: false };
    $('treat').setPointerCapture(event.pointerId);
  });
  $('treat').addEventListener('pointermove', event => {
    if (!dragging || dragging.id !== event.pointerId) return; event.preventDefault();
    const r = $('scene').getBoundingClientRect(); dragging.x = event.clientX - r.left; dragging.y = event.clientY - r.top;
    dragging.moved ||= Math.hypot(event.clientX - dragging.initialX, event.clientY - dragging.initialY) > 10;
    if (dragging.moved) { $('treat').classList.add('dragging'); $('flying-treat').hidden = false; $('flying-treat').style.opacity = 1; $('flying-treat').style.transform = `translate3d(${dragging.x - 31}px,${dragging.y - 31}px,0) rotate(-12deg)`; }
  });
  $('treat').addEventListener('pointerup', event => {
    if (!dragging || dragging.id !== event.pointerId) return; event.preventDefault();
    const drag = dragging; dragging = null; $('treat').classList.remove('dragging');
    // A generous target accepts any drag toward the dog; a simple tap tosses too.
    const towardDog = !drag.moved || (dogBox && drag.y < sceneSize.height * .85 && Math.abs(drag.x - dogBox.x) < Math.max(125, dogBox.size * .85));
    if (towardDog) { throwStart = drag.moved ? { x: drag.x, y: drag.y } : treatCenter(); run('treat'); }
    else { $('flying-treat').hidden = true; throwStart = null; }
  });
  $('treat').addEventListener('pointercancel', () => { dragging = null; $('treat').classList.remove('dragging'); $('flying-treat').hidden = true; });
  $('treat').addEventListener('click', event => { if (event.detail === 0 && game.actions().includes('treat')) { throwStart = treatCenter(); run('treat'); } });

  async function initWipe() {
    const serial = ++wipeSerial; wipeReady = true; wipeTouched = false; lastWipe = null; wipeTotal = 0; wipePoints = [];
    const im = await preload('ui/slobber');
    const preservingWipe = game.state.phase === 'wipe' || (game.state.phase === 'paused' && game.state.resumeIntent?.phase === 'wipe');
    if (serial !== wipeSerial || !preservingWipe) return;
    const canvas = $('wipe-canvas'), w = sceneSize.width, h = sceneSize.height, ratio = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    const ctx = canvas.getContext('2d', { willReadFrequently: true }); ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'source-over';
    const top = Math.min(75, h * .17), bottom = h - (w > h ? 30 : 150);
    if (im) ctx.drawImage(im, 12, top, w - 24, Math.max(80, bottom - top));
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    wipePoints = [];
    for (let gy = 0; gy < 40; gy++) for (let gx = 0; gx < 32; gx++) { const x = (gx + .5) / 32 * w, y = (gy + .5) / 40 * h, px = Math.min(canvas.width - 1, Math.floor(x * ratio)), py = Math.min(canvas.height - 1, Math.floor(y * ratio)); if (pixels[(py * canvas.width + px) * 4 + 3] > 20) wipePoints.push({ x, y }); }
    wipeTotal = wipePoints.length;
    if (!wipeTotal) { wipeReady = false; game.act('clean'); }
  }
  function pointDistance(point, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, length = dx * dx + dy * dy;
    const t = length ? clamp(((point.x - a.x) * dx + (point.y - a.y) * dy) / length) : 0;
    return Math.hypot(point.x - (a.x + t * dx), point.y - (a.y + t * dy));
  }
  function wipe(event) {
    if (game.state.phase !== 'wipe' || !wipeReady) return;
    event.preventDefault(); wipeTouched = true; $('wipe-hint').hidden = true;
    const canvas = $('wipe-canvas'), rect = canvas.getBoundingClientRect(), point = { x: (event.clientX - rect.left) * sceneSize.width / rect.width, y: (event.clientY - rect.top) * sceneSize.height / rect.height }, a = lastWipe || point;
    const radius = Math.max(43, Math.min(63, sceneSize.width * .12)), ctx = canvas.getContext('2d'); ctx.globalCompositeOperation = 'destination-out'; ctx.lineWidth = radius * 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(point.x, point.y); ctx.stroke(); ctx.beginPath(); ctx.arc(point.x, point.y, radius, 0, Math.PI * 2); ctx.fill();
    wipePoints = wipePoints.filter(p => pointDistance(p, a, point) >= radius + 3); lastWipe = point;
    if (wipeTotal > 0 && wipePoints.length < wipeTotal * .28) { wipeReady = false; wipeSerial++; game.act('clean'); }
  }
  $('wipe-canvas').addEventListener('pointerdown', e => { lastWipe = null; $('wipe-canvas').setPointerCapture(e.pointerId); wipe(e); });
  $('wipe-canvas').addEventListener('pointermove', e => { if (e.buttons || e.pressure > 0) wipe(e); });
  $('wipe-canvas').addEventListener('pointerup', () => { lastWipe = null; });
  $('wipe-canvas').addEventListener('pointercancel', () => { lastWipe = null; });

  $('dog-touch').addEventListener('click', () => run(game.state.phase === 'watch' ? 'invite' : game.state.phase === 'kiss-ready' ? 'ready' : 'pet'));
  // Pointerdown gives WAIT the earliest possible response on touchscreens.
  $('wait').addEventListener('pointerdown', event => { event.preventDefault(); run(game.state.phase === 'paused' ? 'resume' : 'wait'); });
  $('wait').addEventListener('click', event => { if (event.detail === 0) run(game.state.phase === 'paused' ? 'resume' : 'wait'); });
  $('kiss').addEventListener('click', () => run(game.state.phase === 'kiss-ready' ? 'ready' : 'kiss'));
  $('space').addEventListener('click', () => run('space'));
  $('cross').addEventListener('click', () => run('cross'));
  $('next-friend').addEventListener('click', () => run('next'));
  $('all-done').addEventListener('click', () => { const name = activeDog().name; ++loadToken; run('home'); cue(`All done. Bye, ${name}!`); });

  function nextNeighborhood(excludeId) {
    if (!neighborhoodBag.length) {
      neighborhoodBag = window.DOGS.filter(d => !d.family);
      for (let i = neighborhoodBag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [neighborhoodBag[i], neighborhoodBag[j]] = [neighborhoodBag[j], neighborhoodBag[i]]; }
    }
    let index = neighborhoodBag.findIndex(d => d.id !== excludeId); if (index < 0) index = 0;
    return neighborhoodBag.splice(index, 1)[0];
  }
  async function loadDog(dog) {
    if (dogLoads.has(dog.id)) return dogLoads.get(dog.id);
    const promise = Promise.all([preload(`dogs/${dog.id}/approach`), preload(`dogs/${dog.id}/sit`), preload(`dogs/${dog.id}/kiss`), preload(`people/${dog.person}-${dog.wavePose || 'wave'}`), preload(`people/${dog.person}-walk`), dog.id === 'deuce' ? preload('motion/deuce-settle-atlas') : Promise.resolve(true), window.PhotoArt?.handles(`dogs/${dog.id}/half`) ? preload(`dogs/${dog.id}/half`) : Promise.resolve(true)]).then(parts => {
      if (!parts.every(Boolean)) { dogLoads.delete(dog.id); return false; }
      dogVisuals.set(dog.id, { approach: parts[0], sit: parts[1], half: parts[6] === true ? null : parts[6] });
      if (dog.id === 'deuce') atlas = parts[5];
      return true;
    });
    dogLoads.set(dog.id, promise); return promise;
  }
  function setLoading(value) {
    loading = value;
    $('start').disabled = value; $('next-friend').disabled = value; $('more-dogs').disabled = value;
    document.querySelectorAll('.family-pick, .dog-choice').forEach(button => { button.disabled = value; });
    $('loading-status').hidden = !value;
    syncMusic();
  }
  async function startDog(dog) {
    if (!dog || loading) return;
    const token = ++loadToken;
    started = true; unlockAudio();
    if (game.state.phase !== 'home') game.act('home');
    narrator.say(`Let's visit ${dog.name}.`);
    $('loading-status').textContent = `Getting ${dog.name} ready…`; setLoading(true);
    const okay = await loadDog(dog);
    if (token !== loadToken) { setLoading(false); return; }
    setLoading(false);
    if (!okay) { $('loading-status').textContent = 'Please try that friend again.'; $('loading-status').hidden = false; cue('Please try that friend again.'); return; }
    const record = progress.dogs[dog.id] || { met: true, visits: 0, badges: {} };
    record.met = true; record.visits++; progress.dogs[dog.id] = record; persist();
    didInvite = false; atlasBlend = -1; lastDrawDog = ''; game.start(dog);
  }
  // Only the current dog's full-size poses are decoded; family portraits are home controls.
  window.PhotoArt?.hydrate();
  loadDog(window.DOGS[0]).then(() => { atlasBlend = -1; renderFrame(); });
  for (const path of ['ui/slobber', 'hands/palm', 'ui/treat']) preload(path);
  $('start').addEventListener('click', () => { if (!loading) startDog(nextNeighborhood()); });
  document.querySelectorAll('.family-pick').forEach(button => button.addEventListener('click', () => startDog(window.DOGS.find(d => d.id === button.dataset.dog))));
  for (const dog of window.DOGS.filter(d => !d.family)) {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'dog-choice'; button.dataset.dog = dog.id; button.setAttribute('aria-label', `Meet ${dog.name}, the ${dog.breed}`);
    const picture = document.createElement('img'); setImage(picture, `dogs/${dog.id}/sit`); picture.alt = ''; picture.loading = 'lazy';
    const name = document.createElement('span'); name.textContent = dog.name; button.append(picture, name);
    button.addEventListener('click', () => { if (loading) return; $('dog-picker').close(); startDog(dog); });
    $('dog-choices').append(button);
  }
  $('more-dogs').addEventListener('click', () => { if (loading) return; started = true; unlockAudio(); $('dog-picker').showModal(); cue('So many dog friends! Pick a pup to meet.'); });
  $('picker-close').addEventListener('click', () => { narrator.stop(); $('dog-picker').close(); });
  $('dog-picker').addEventListener('cancel', () => narrator.stop());
  $('dog-picker').addEventListener('close', () => { lastTime = performance.now(); syncMusic(); });

  function updateAlbum() {
    $('album-summary').textContent = `${window.DOGS.filter(dog => progress.dogs[dog.id]?.met).length} of ${window.DOGS.length} friends met. Watching from across the street counts too.`;
    const cards = $('album-cards'); cards.replaceChildren();
    for (const dog of window.DOGS) {
      const record = progress.dogs[dog.id], card = document.createElement('article'); card.className = `album-card${record?.met ? '' : ' unmet'}`;
      const picture = document.createElement('img'); setImage(picture, `dogs/${dog.id}/sit`); picture.alt = `${dog.name}, ${dog.breed}`;
      const info = document.createElement('div'), title = document.createElement('h4'); title.textContent = dog.name;
      const description = document.createElement('p'); description.textContent = `${dog.owner} · ${dog.mood}${record?.met ? ` · ${record.visits || 1} visit${record.visits === 1 ? '' : 's'}` : ''}`;
      const badges = document.createElement('div'); badges.className = 'badges';
      for (const badge of window.BADGES.filter(b => b.id !== 'walk' || record?.badges?.walk)) { const span = document.createElement('span'); span.className = `badge${record?.badges?.[badge.id] ? '' : ' unearned'}`; span.textContent = `${record?.badges?.[badge.id] ? '✓ ' : ''}${badge.label}`; badges.append(span); }
      const visit = document.createElement('button'); visit.type = 'button'; visit.className = 'secondary-button'; visit.textContent = `Visit ${dog.name}`; visit.addEventListener('click', () => { if (loading) return; $('parent-dialog').close(); startDog(dog); });
      info.append(title, description, badges, visit); card.append(picture, info); cards.append(card);
    }
    $('star-total').textContent = `${progress.stars} stars for making choices.`;
    $('save-status').textContent = persistenceOK ? 'Progress is saved on this browser.' : 'This browser could not save progress. You can download a backup below.';
  }
  $('parent-open').addEventListener('click', () => {
    if (game.state.phase !== 'home' && !stillPaused()) run('wait'); narrator.stop(); sounds.stop(); applySettings(); updateAlbum(); $('parent-dialog').showModal(); syncMusic();
  });
  $('parent-dialog').addEventListener('close', () => { lastTime = performance.now(); resetUntil = 0; $('reset-progress').textContent = 'Reset the album'; syncMusic(); });
  for (const [id, key] of [['sound', 'sound'], ['music', 'music'], ['dogs', 'dogSounds'], ['motion', 'motion'], ['kisses', 'kisses'], ['captions', 'captions']]) $(`setting-${id}`).addEventListener('change', event => { settings[key] = event.target.checked; if (event.target.checked && ['sound', 'music'].includes(key)) { started = true; unlockAudio(); } if (key === 'kisses' && !settings.kisses) game.cancelKiss(); saveSettings(); });
  $('voice-select').addEventListener('change', event => { settings.voice = event.target.value; saveSettings(); });
  $('test-voice').addEventListener('click', () => { started = true; unlockAudio(); if (!settings.sound) { settings.sound = true; saveSettings(); } narrator.say("Hi! Your dog friends are so happy to see you. You're the boss!"); });
  $('export-progress').addEventListener('click', () => { const url = URL.createObjectURL(new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = 'brave-dog-friends-progress.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); $('save-status').textContent = 'Your progress backup is ready.'; });
  $('import-progress').addEventListener('change', async event => { const file = event.target.files?.[0]; if (!file) return; try { if (file.size > 100000) throw Error('Please choose a small Dog Friends progress JSON file.'); progress = validateProgress(JSON.parse(await file.text())); persist(); updateAlbum(); $('save-status').textContent = 'Progress restored.'; } catch (error) { $('save-status').textContent = error.message || 'That progress file could not be read.'; } event.target.value = ''; });
  $('reset-progress').addEventListener('click', () => { if (performance.now() > resetUntil) { resetUntil = performance.now() + 7000; $('reset-progress').textContent = 'Tap again to reset all dog friends'; return; } progress = emptyProgress(); persist(); updateAlbum(); resetUntil = 0; $('reset-progress').textContent = 'Reset the album'; $('save-status').textContent = 'The album has been reset.'; });
  document.addEventListener('visibilitychange', () => { lastTime = performance.now(); if (document.hidden) { if (!['home', 'paused', 'stopping'].includes(game.state.phase)) game.act('wait'); narrator.stop(); sounds.stop(); } syncMusic(); });
  window.addEventListener('resize', measure); window.visualViewport?.addEventListener('resize', measure);
  window.addEventListener('pagehide', () => { narrator.stop(); sounds.stop(); music.stop(); });
  applySettings(); measure(); renderState();
  function tick(now) {
    const dt = Math.min(.08, Math.max(0, (now - lastTime) / 1000)); lastTime = now;
    if (!document.hidden && !$('parent-dialog').open && !$('dog-picker').open) { clock += dt; phaseAge += dt; game.advance(dt); renderFrame(); }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
