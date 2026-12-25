(function (root) {
  'use strict';

  const FAR = .18;
  const COMFY = .62;
  const CLOSE = .78;
  const EPSILON = 1e-8;
  const DEFAULT_DOG = Object.freeze({ id: 'deuce', name: 'Deuce', energy: 0, size: 1, owner: 'Maya', person: 'maya', family: true, pronoun: 'he' });

  /**
   * Dog encounter logic. The renderer owns every visual and audio asset.
   *
   * change(state) fires on actions and phase transitions, never on every frame.
   * The renderer reads depth, sitBlend, and progress inside its own animation loop.
   * sitBlend is continuous: 0 = standing, 1 = seated. `seated` is true only after
   * the sit finishes. This also keeps an interrupted rise/sit from jumping poses.
   * count(3) fires on the explicit ready tap; count(2) and count(1) follow later.
   * start(dog) accepts a dog descriptor and defaults to Deuce. Every reward
   * includes that descriptor as `dog`. Explicit next calls next(previousDog).
   * cross/pass are 0..1 scene positions, retained exactly through WAIT/resume.
   *
   * Timer fields are duration, next, from, to, sitFrom, and sitTo. pendingMovement,
   * pendingArrival, and resumeIntent describe deferred work without running it.
   */
  class DogGame {
    constructor(hooks = {}) {
      this.hooks = hooks;
      this.state = this._fresh('home');
      this.waitAwarded = false;
      this.hiAwarded = false;
    }

    _fresh(phase, dog = DEFAULT_DOG) {
      return {
        phase, dog: dog || DEFAULT_DOG, depth: FAR, cross: 0, pass: 0, seated: false, sitBlend: 0,
        timer: null, elapsed: 0, count: 3, returnPhase: 'watch',
        pendingMovement: null, pendingArrival: null, resumeIntent: null
      };
    }

    _emit() { this.hooks.change?.(this.state); }

    _phase(phase, notify = true) {
      const s = this.state;
      s.phase = phase;
      s.timer = null;
      s.elapsed = 0;
      if (phase === 'watch' || phase === 'ready') s.returnPhase = phase;
      if (notify) this._emit();
    }

    _animate(phase, duration, next, options = {}, notify = true) {
      const s = this.state;
      s.phase = phase;
      s.elapsed = 0;
      s.timer = {
        duration, next, from: s.depth, to: s.depth,
        sitFrom: s.sitBlend, sitTo: s.sitBlend,
        crossFrom: s.cross, crossTo: s.cross, passFrom: s.pass, passTo: s.pass,
        ...options
      };
      if (notify) this._emit();
    }

    _award(kind, message) { this.hooks.reward?.({ kind, message, stars: 1, dog: this.state.dog }); }

    start(dog = DEFAULT_DOG) {
      this.hooks.stop?.();
      this.state = this._fresh('watch', dog);
      this.waitAwarded = false;
      this.hiAwarded = false;
      this._emit();
    }

    // A parent can turn kisses off while a kiss is active or paused. Preserve
    // distance and any sit already in progress; a later resume stays in place.
    // This setting change is not a child choice and does not award a star.
    cancelKiss() {
      const s = this.state;
      const kissPhases = ['kiss-approach', 'kiss-ready', 'countdown', 'lick', 'wipe'];
      const hasKiss = kissPhases.includes(s.phase)
        || s.pendingMovement?.action === 'kiss'
        || s.pendingArrival?.phase === 'kiss-ready'
        || s.resumeIntent?.action === 'kiss'
        || ['kiss-ready', 'wipe'].includes(s.resumeIntent?.phase);
      if (!hasKiss) return false;
      const intent = { phase: s.depth >= COMFY - EPSILON ? 'ready' : 'watch' };
      s.returnPhase = intent.phase;
      if (s.phase !== 'paused' && s.phase !== 'stopping') return this._wait(false, intent);
      s.resumeIntent = intent;
      s.pendingMovement = s.pendingArrival = null;
      s.count = 3;
      this.hooks.stop?.();
      this._emit();
      return true;
    }

    actions() {
      const phase = this.state.phase;
      if (phase === 'home') return [];
      if (phase === 'stopping') return ['home'];
      if (phase === 'across') return ['next', 'home'];
      if (phase === 'crossing' || phase === 'passing') return ['wait', 'home'];
      if (phase === 'paused') return this.state.resumeIntent?.action === 'cross'
        ? ['resume', 'home'] : ['resume', 'space', 'cross', 'home'];
      const choices = {
        watch: ['invite', 'treat', 'kiss', 'space'],
        ready: ['pet', 'treat', 'kiss', 'space'],
        'kiss-ready': ['ready'],
        wipe: ['clean']
      };
      return [...(choices[phase] || []), 'cross', 'wait', 'home'];
    }

    act(action) {
      if (!this.actions().includes(action)) return false;
      const s = this.state;
      if (action === 'next') {
        const dog = s.dog;
        this._phase('home', false);
        this.hooks.stop?.();
        this._emit();
        this.hooks.next?.(dog);
        return true;
      }
      if (action === 'home') {
        s.count = 3;
        s.pendingMovement = s.pendingArrival = s.resumeIntent = null;
        this._phase('home', false);
        this.hooks.stop?.();
        this._emit();
        return true;
      }
      if (action === 'wait') return this._wait();
      if (action === 'resume') return this._resume();
      if (action === 'space') { this._requestSpace(); return true; }
      if (action === 'cross') { this._cross(); return true; }

      switch (action) {
        case 'invite': this._requestMovement('invite'); break;
        case 'kiss': this._requestMovement('kiss'); break;
        case 'pet':
          s.returnPhase = 'ready';
          this._animate('pet', 3.2, 'ready');
          break;
        case 'treat':
          s.returnPhase = s.phase;
          this._animate('treat', 2.4, s.returnPhase);
          break;
        case 'ready':
          s.count = 3;
          this._animate('countdown', 3.6, 'lick');
          this.hooks.count?.(3);
          break;
        case 'clean':
          this._phase('ready', false);
          this._award('kiss', 'All clean! You chose your silly kiss. Nice wiping!');
          this._emit();
          break;
      }
      return true;
    }

    _requestMovement(kind) {
      const s = this.state;
      const move = kind === 'kiss'
        ? { action: 'kiss', phase: 'kiss-approach', target: CLOSE, duration: 2.8, arrival: 'kiss-ready', awardHi: false }
        : { action: 'invite', phase: 'approaching', target: COMFY, duration: 3, arrival: 'ready', awardHi: true };
      s.resumeIntent = null;
      s.pendingArrival = null;
      s.pendingMovement = move;
      // Repeating a kiss at the same distance needs no gratuitous rise/approach.
      if (Math.abs(s.depth - move.target) < EPSILON) {
        this._settle({ phase: move.arrival, awardHi: move.awardHi });
      } else if (s.sitBlend > EPSILON) {
        s.seated = false;
        this._animate('rise', .65, move.phase, { sitTo: 0 });
      } else {
        this._beginMovement(move);
      }
    }

    _beginMovement(move) {
      const s = this.state;
      s.pendingMovement = move;
      s.seated = false;
      s.sitBlend = 0;
      this._animate(move.phase, move.duration, move.arrival, { to: move.target });
    }

    _settle(arrival) {
      const s = this.state;
      s.pendingMovement = null;
      s.pendingArrival = arrival;
      if (s.sitBlend >= 1 - EPSILON) return this._finishArrival(arrival);
      s.seated = false;
      this._animate('settling', .9, arrival.phase, { sitTo: 1 });
    }

    _finishArrival(arrival) {
      const s = this.state;
      s.seated = true;
      s.sitBlend = 1;
      s.pendingMovement = s.pendingArrival = null;
      if (arrival.phase === 'space') return this._beginSpace();
      this._phase(arrival.phase, false);
      if (arrival.awardHi && !this.hiAwarded) {
        this.hiAwarded = true;
        this._award('hi', `${s.dog.name} came closer when you chose. Hello, friend!`);
      }
      this._emit();
    }

    _requestSpace() {
      const s = this.state;
      this.hooks.stop?.();
      s.count = 3;
      s.resumeIntent = null;
      s.pendingMovement = null;
      if (s.sitBlend < 1 - EPSILON) this._settle({ phase: 'space', awardHi: false });
      else this._beginSpace();
    }

    _beginSpace() {
      const s = this.state;
      s.seated = true;
      s.sitBlend = 1;
      s.pendingMovement = s.pendingArrival = s.resumeIntent = null;
      this._animate('space', 1.2, 'watch', { to: FAR, sitFrom: 1, sitTo: 1 });
    }

    _cross(stage = 'crossing') {
      const s = this.state;
      this.hooks.stop?.();
      s.count = 3;
      s.pendingMovement = s.pendingArrival = s.resumeIntent = null;
      if (stage === 'passing') return this._pass();
      // Camera movement creates space. The dog never advances in depth here.
      this._animate('crossing', Math.max(.08, 3 * (1 - s.cross)), 'passing', { crossTo: 1 });
    }

    _pass() {
      const s = this.state;
      s.seated = false;
      // A dog seated by WAIT rises smoothly as it continues on the far side.
      this._animate('passing', Math.max(.08, 3 * (1 - s.pass)), 'across', { passTo: 1, sitTo: 0, sitDuration: .65 });
    }

    _resumeForPhase() {
      const s = this.state;
      switch (s.phase) {
        case 'rise': return { action: s.pendingMovement?.action || 'invite' };
        case 'approaching': return { action: 'invite' };
        case 'kiss-approach': return { action: 'kiss' };
        case 'settling':
          if (s.pendingArrival?.phase === 'space') return { action: 'space' };
          return { phase: s.pendingArrival?.phase || 'ready', awardHi: !!s.pendingArrival?.awardHi };
        case 'countdown': case 'lick': case 'kiss-ready': return { phase: 'kiss-ready' };
        case 'wipe': return { phase: 'wipe' };
        case 'pet': case 'treat': return { phase: s.returnPhase };
        case 'space': return { action: 'space' };
        case 'crossing': case 'passing': return { action: 'cross', stage: s.phase };
        default: return { phase: s.phase === 'ready' ? 'ready' : 'watch' };
      }
    }

    _wait(awardChoice = true, resumeIntent = null) {
      const s = this.state;
      const previous = s.phase;
      const remainder = s.timer ? Math.max(.08, s.timer.duration - s.elapsed) : .85;
      const intent = resumeIntent || this._resumeForPhase();
      const awardWait = awardChoice && !this.waitAwarded;
      if (awardChoice) this.waitAwarded = true;
      s.resumeIntent = intent;
      s.pendingMovement = s.pendingArrival = null;
      s.count = 3;
      // From this point no timer is permitted to change depth. Only the sit may run.
      if (s.sitBlend >= 1 - EPSILON) {
        s.seated = true;
        s.sitBlend = 1;
        this._phase('paused', false);
      } else {
        s.seated = false;
        this._animate('stopping', previous === 'settling' ? remainder : .85, 'paused', { to: s.depth, sitTo: 1 }, false);
      }
      this.hooks.stop?.();
      if (awardWait) this._award('wait', `You told ${s.dog.name} to wait. You are in charge!`);
      this._emit();
      return true;
    }

    _resume() {
      const s = this.state;
      const intent = s.resumeIntent || { phase: s.returnPhase || 'watch' };
      s.resumeIntent = null;
      if (intent.action === 'cross') this._cross(intent.stage);
      else if (intent.action === 'space') this._requestSpace();
      else if (intent.action) this._requestMovement(intent.action);
      else this._finishArrival({ phase: intent.phase, awardHi: !!intent.awardHi });
      return true;
    }

    advance(seconds) {
      const s = this.state;
      if (!Number.isFinite(seconds) || seconds <= 0 || !s.timer) return;
      const timer = s.timer;
      s.elapsed = Math.min(timer.duration, s.elapsed + Math.min(seconds, .08));
      const t = Math.min(1, s.elapsed / timer.duration);
      const eased = t * t * (3 - 2 * t);
      s.depth = timer.from + (timer.to - timer.from) * eased;
      const sitT = timer.sitDuration ? Math.min(1, s.elapsed / timer.sitDuration) : t;
      const sitEase = sitT * sitT * (3 - 2 * sitT);
      s.sitBlend = timer.sitFrom + (timer.sitTo - timer.sitFrom) * sitEase;
      s.cross = timer.crossFrom + (timer.crossTo - timer.crossFrom) * eased;
      s.pass = timer.passFrom + (timer.passTo - timer.passFrom) * eased;
      if (s.phase === 'countdown') {
        const count = Math.max(1, 3 - Math.floor(s.elapsed / 1.2));
        if (count !== s.count) { s.count = count; this.hooks.count?.(count); }
      }
      if (t < 1) return;
      // A callback may cancel or replace the encounter; never finish an old timer.
      if (this.state !== s || s.timer !== timer) return;
      const previous = s.phase;
      s.timer = null;
      if (previous === 'rise') return this._beginMovement(s.pendingMovement);
      if (previous === 'approaching' || previous === 'kiss-approach') {
        const move = s.pendingMovement;
        return this._settle({ phase: move.arrival, awardHi: move.awardHi });
      }
      if (previous === 'settling') return this._finishArrival(s.pendingArrival);
      if (previous === 'crossing') return this._pass();
      if (previous === 'passing') {
        this._phase('across', false);
        this._award('cross', "You crossed the street to make room. You're the boss!");
        this._emit();
        return;
      }
      if (previous === 'stopping') {
        s.seated = true;
        s.sitBlend = 1;
        return this._phase('paused');
      }
      if (previous === 'countdown') return this._animate('lick', .85, 'wipe');
      if (previous === 'lick') return this._phase('wipe');
      if (previous === 'pet' || previous === 'treat' || previous === 'space') {
        this._phase(timer.next, false);
        const message = previous === 'pet' ? 'That was a gentle pet. Kind hands.'
          : previous === 'treat' ? 'You tossed a treat from your comfy spot. Nice toss!'
          : 'You chose more space. You are the boss!';
        this._award(previous, message);
        return this._emit();
      }
      this._phase(timer.next);
    }

    get progress() {
      return this.state.timer ? Math.min(1, this.state.elapsed / this.state.timer.duration) : 0;
    }
  }

  root.DogGame = DogGame;
  if (typeof module !== 'undefined') module.exports = DogGame;
})(typeof window !== 'undefined' ? window : globalThis);
