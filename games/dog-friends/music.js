(() => {
  'use strict';

  // Original, quiet plucked melody. No audio is made until unlock() receives
  // the app's AudioContext from a real user gesture.
  //
  // configure({ enabled, rewardsEnabled, paused, ducked }):
  //   enabled        = master sound AND the separate music setting
  //   rewardsEnabled = master sound (chimes do not require background music)
  //   paused         = WAIT / hidden page / a menu / other quiet moment
  //   ducked         = spoken guidance is active
  // stop() immediately silences both buses and holds paused until configured.
  const BEAT = 60 / 104;
  const STEP = BEAT / 2;
  const MELODY = [
    72, 0, 76, 79, 0, 76, 0, 74,
    72, 0, 69, 0, 67, 0, 0, 0,
    69, 0, 72, 76, 0, 72, 0, 69,
    67, 0, 69, 0, 72, 0, 0, 0,
    76, 0, 79, 0, 81, 0, 79, 76,
    74, 0, 72, 0, 69, 0, 0, 0,
    67, 0, 72, 0, 74, 76, 0, 74,
    72, 0, 0, 0, 0, 0, 0, 0
  ];
  const CHORDS = [
    [60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60],
    [60, 64, 67], [57, 60, 64], [55, 59, 62], [60, 64, 67]
  ];
  const CHIMES = {
    hi: [72, 76, 79], pet: [76, 79, 76], treat: [72, 76, 81],
    kiss: [79, 76, 72], cross: [67, 72, 76], space: [67, 72, 76]
  };

  class DogMusic {
    constructor(timers = {}) {
      this.ctx = null;
      this.enabled = false;
      this.rewardsEnabled = false;
      this.paused = true;
      this.ducked = false;
      this._musicBus = null;
      this._rewardBus = null;
      this._musicLevel = null;
      this._rewardLevel = null;
      this._musicVoices = new Set();
      this._rewardVoices = new Set();
      this._timer = null;
      this._step = 0;
      this._nextTime = 0;
      this._setInterval = timers.setInterval || ((fn, ms) => setInterval(fn, ms));
      this._clearInterval = timers.clearInterval || (id => clearInterval(id));
      this._onState = () => this._sync();
    }

    unlock(context) {
      if (!context || context.state === 'closed' || !context.createOscillator) return false;
      if (context !== this.ctx) {
        this._releaseContext();
        try {
          this.ctx = context;
          this._musicBus = context.createGain();
          this._rewardBus = context.createGain();
          this._musicBus.gain.value = this._rewardBus.gain.value = 0;
          this._musicBus.connect(context.destination);
          this._rewardBus.connect(context.destination);
          context.addEventListener?.('statechange', this._onState);
        } catch {
          this._releaseContext();
          return false;
        }
      }
      if (context.state === 'suspended' || context.state === 'interrupted') {
        try {
          Promise.resolve(context.resume()).then(() => {
            // A late resume must not undo a WAIT or a later mute.
            if (this.ctx === context) this._sync();
          }, () => {});
        } catch {}
      }
      this._sync();
      return true;
    }

    configure(options = {}) {
      for (const key of ['enabled', 'rewardsEnabled', 'paused', 'ducked']) {
        if (typeof options[key] === 'boolean') this[key] = options[key];
      }
      this._sync();
    }

    setEnabled(value) { this.configure({ enabled: !!value }); }
    setPaused(value) { this.configure({ paused: !!value }); }
    setDucked(value) { this.configure({ ducked: !!value }); }
    playReward(kind) { return this.reward(kind); }

    reward(kind) {
      // WAIT is deliberately silent. All other choices get the same short,
      // gentle three-note celebration; closer contact gets no bigger reward.
      if (!this.ctx || this.ctx.state !== 'running' || this.paused || !this.rewardsEnabled || kind === 'wait') return false;
      this._silenceVoices(this._rewardVoices);
      const phrase = CHIMES[kind] || CHIMES.hi;
      const start = this.ctx.currentTime + .012;
      for (let i = 0; i < phrase.length; i++) {
        this._note(phrase[i], start + i * .12, .34, .12, this._rewardBus, this._rewardVoices, 'sine');
      }
      return true;
    }

    stop() {
      this.paused = true;
      this._sync();
    }

    destroy() {
      this.stop();
      this._releaseContext();
    }

    _canPlay() {
      return !!this.ctx && this.ctx.state === 'running' && this.enabled && !this.paused;
    }

    _sync() {
      if (!this.ctx) return;
      const running = this.ctx.state === 'running';
      this._busLevel(this._musicBus, running && this.enabled && !this.paused ? (this.ducked ? .04 : .20) : 0, '_musicLevel');
      this._busLevel(this._rewardBus, running && this.rewardsEnabled && !this.paused ? (this.ducked ? .07 : .24) : 0, '_rewardLevel');
      if (!running || this.paused || !this.rewardsEnabled) this._silenceVoices(this._rewardVoices);
      if (!this._canPlay()) {
        this._haltMusic();
        return;
      }
      if (this._timer !== null) return;
      this._nextTime = this.ctx.currentTime + .025;
      this._schedule();
      this._timer = this._setInterval(() => this._schedule(), 80);
    }

    _busLevel(bus, target, key) {
      if (!bus || this[key] === target) return;
      this[key] = target;
      const now = this.ctx.currentTime;
      try {
        const gain = bus.gain, current = gain.value;
        gain.cancelScheduledValues(now);
        gain.setValueAtTime(target === 0 ? 0 : current, now);
        if (target !== 0) gain.linearRampToValueAtTime(target, now + .06);
      } catch {}
    }

    _schedule() {
      if (!this._canPlay()) { this._haltMusic(); return; }
      const now = this.ctx.currentTime;
      // A backgrounded or slow frame never causes a burst of missed notes.
      if (this._nextTime < now - .15) this._nextTime = now + .025;
      let scheduled = 0;
      while (this._nextTime < now + .18 && scheduled < 4) {
        this._playStep(this._step, this._nextTime);
        this._step = (this._step + 1) % MELODY.length;
        this._nextTime += STEP;
        scheduled++;
      }
    }

    _playStep(step, time) {
      const melody = MELODY[step];
      const chord = CHORDS[Math.floor(step / 8)];
      if (melody) this._note(melody, time, step % 8 === 0 ? .42 : .29, .12, this._musicBus, this._musicVoices);
      if (step % 4 === 0) this._note(chord[0] - 12, time, .31, .07, this._musicBus, this._musicVoices, 'sine');
      if (step % 4 === 2) {
        this._note(chord[1], time, .20, .028, this._musicBus, this._musicVoices);
        this._note(chord[2], time + .018, .20, .028, this._musicBus, this._musicVoices);
      }
    }

    _note(midi, start, duration, volume, bus, voices, shape = 'triangle') {
      if (!this.ctx || !bus) return;
      let oscillator, gain, voice;
      const clean = () => {
        if (voice) voices.delete(voice);
        try { oscillator?.disconnect(); } catch {}
        try { gain?.disconnect(); } catch {}
      };
      try {
        const ctx = this.ctx;
        oscillator = ctx.createOscillator();
        gain = ctx.createGain();
        oscillator.type = shape;
        oscillator.frequency.setValueAtTime(440 * Math.pow(2, (midi - 69) / 12), start);
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(volume, start + .009);
        gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
        oscillator.connect(gain);
        gain.connect(bus);
        voice = { oscillator, gain };
        voices.add(voice);
        oscillator.onended = clean;
        oscillator.start(start);
        oscillator.stop(start + duration + .015);
      } catch {
        try { oscillator?.stop(); } catch {}
        clean();
      }
    }

    _silenceVoices(voices) {
      for (const { oscillator, gain } of voices) {
        try { oscillator.stop(this.ctx?.currentTime || 0); } catch {}
        try { oscillator.disconnect(); } catch {}
        try { gain.disconnect(); } catch {}
      }
      voices.clear();
    }

    _haltMusic() {
      if (this._timer !== null) this._clearInterval(this._timer);
      this._timer = null;
      this._nextTime = 0;
      this._silenceVoices(this._musicVoices);
    }

    _releaseContext() {
      this._haltMusic();
      this._silenceVoices(this._rewardVoices);
      this.ctx?.removeEventListener?.('statechange', this._onState);
      try { this._musicBus?.disconnect(); } catch {}
      try { this._rewardBus?.disconnect(); } catch {}
      this.ctx = this._musicBus = this._rewardBus = null;
      this._musicLevel = this._rewardLevel = null;
    }
  }

  if (typeof module === 'object' && module.exports) module.exports = DogMusic;
  if (typeof window !== 'undefined') window.DogMusic = DogMusic;
})();
