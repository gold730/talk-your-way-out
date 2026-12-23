// All sound is made in code with Web Audio. No recordings or samples.
(function (root) {
  const VOICE = {
    bouncer: { pitch: 82, type: "sawtooth", formant: [420, 900], gap: 0.085 },
    guard: { pitch: 104, type: "square", formant: [560, 1250], gap: 0.075 },
    dragon: { pitch: 56, type: "sawtooth", formant: [300, 760], gap: 0.1 },
    cat: { pitch: 128, type: "sawtooth", formant: [760, 1500], gap: 0.09 },
    grandma: { pitch: 218, type: "triangle", formant: [640, 1700], gap: 0.075 },
    officer: { pitch: 172, type: "sawtooth", formant: [520, 1450], gap: 0.07 },
  };

  function create(ctx, out) {
    const master = ctx.createGain(); master.gain.value = 0.7;
    const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -10; limit.ratio.value = 12; limit.attack.value = 0.002;
    master.connect(limit).connect(out || ctx.destination);

    // Noise whose end is blended into its start, so the loop has no click
    function noise(sec, brown) {
      const n = Math.floor(sec * ctx.sampleRate), fade = Math.floor(0.25 * ctx.sampleRate), raw = new Float32Array(n + fade);
      let b = 0;
      for (let i = 0; i < raw.length; i++) { const w = Math.random() * 2 - 1; if (brown) { b = (b + 0.02 * w) / 1.02; raw[i] = b * 3.5; } else raw[i] = w; }
      const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = i < fade ? raw[i] * Math.sqrt(i / fade) + raw[n + i] * Math.sqrt(1 - i / fade) : raw[i];
      return buf;
    }
    const white = noise(4), brown = noise(5, true);
    const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
    const filter = (type, f, q, to) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
    const loop = (buf, to) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(to); s.start(); return s; };
    function env(t, peak, attack, decay, to) {
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay); g.connect(to); return g;
    }
    function tone(type, f0, f1, t, dur, peak, to, attack = 0.005) {
      const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      o.connect(env(t, peak, attack, dur, to)); o.start(t); o.stop(t + attack + dur + 0.05);
    }
    function burst(t, dur, peak, type, f, q, to, attack = 0.003) {
      const s = ctx.createBufferSource(); s.buffer = white; s.connect(filter(type, f, q, env(t, peak, attack, dur, to)));
      s.start(t, Math.random() * 3); s.stop(t + attack + dur + 0.05);
    }

    // ---- places ----
    const amb = gain(0.7, master), street = gain(0, amb), gate = gain(0, amb), cave = gain(0, amb), hall = gain(0, amb), kitchen = gain(0, amb), road = gain(0, amb), city = gain(0, amb), place = { menu: city, bouncer: street, guard: gate, dragon: cave, cat: hall, grandma: kitchen, officer: road };
    loop(white, filter("highpass", 900, 0.3, filter("lowpass", 6500, 0.3, gain(0.075, street))));
    loop(brown, filter("lowpass", 420, 0.4, gain(0.32, street)));
    const club = filter("lowpass", 210, 1.1, gain(0.75, street)); // the club, heard through a wall
    const wind = filter("bandpass", 380, 1.4, gain(1.1, gate)); loop(brown, wind);
    const sway = ctx.createOscillator(); sway.frequency.value = 0.13; sway.connect(gain(190, wind.frequency)); sway.start();
    loop(white, filter("bandpass", 1500, 0.5, gain(0.012, gate)));
    const chest = gain(0.5, cave); loop(brown, filter("lowpass", 150, 0.8, chest)); // the cave hums, and swells as he breathes
    const breath = ctx.createOscillator(); breath.frequency.value = 12 / 32; breath.connect(gain(0.3, chest.gain)); breath.start();
    loop(brown, filter("lowpass", 260, 0.5, gain(0.1, hall))); // a quiet house
    loop(white, filter("bandpass", 620, 1.2, gain(0.035, kitchen))); // a pot on the stove
    const traffic = gain(0.3, road); loop(brown, filter("lowpass", 340, 0.6, traffic)); sway.connect(gain(0.12, traffic.gain));

    // The menu song, written for this game: a slow neon-sunset tune, 8 bars in A minor
    const SLOW = 60 / 100 / 4, hz = (n) => 440 * 2 ** ((n - 69) / 12); // MIDI note numbers
    const CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; // Am F C G
    const TUNE = [ // one row a bar, one slot every half beat, 0 rests
      [76, 0, 0, 72, 74, 0, 76, 0], [77, 0, 0, 76, 72, 0, 0, 0], [76, 0, 0, 79, 76, 0, 74, 0], [74, 0, 0, 0, 0, 0, 71, 72],
      [76, 0, 0, 72, 74, 0, 76, 0], [81, 0, 0, 79, 77, 0, 76, 0], [79, 0, 76, 0, 72, 0, 74, 0], [71, 0, 74, 0, 69, 0, 0, 0]];
    const mix = gain(2.2, city), soft = filter("lowpass", 1800, 0.7, mix), echo = ctx.createDelay(1), back = gain(0.3, soft);
    echo.delayTime.value = SLOW * 3; echo.connect(back); back.connect(echo);
    function song(t) {
      const k = step % 16, bar = Math.floor(step / 16) % 8, chord = CHORDS[bar % 4];
      if (k === 0) for (const n of chord) tone("sawtooth", hz(n), hz(n), t, SLOW * 14, 0.035, soft, 0.3); // pad
      if (k % 2 === 0) tone("sawtooth", hz(chord[0] - 24), hz(chord[0] - 24), t, SLOW * 1.6, k % 4 ? 0.11 : 0.16, filter("lowpass", 500, 1, mix)); // bass
      tone("square", hz(chord[k % 3] + 12), hz(chord[k % 3] + 12), t, 0.12, 0.014, soft); // twinkling windows
      const n = k % 2 ? 0 : TUNE[bar][k / 2];
      if (n) { const g = gain(1, soft); g.connect(echo); tone("triangle", hz(n), hz(n), t, 0.5, 0.17, g, 0.02); }
      if (k % 8 === 0) tone("sine", 110, 42, t, 0.18, 0.35, mix);
      if (k % 8 === 4) burst(t, 0.16, 0.12, "bandpass", 1800, 0.7, mix);
      if (k % 4 === 2) burst(t, 0.03, 0.05, "highpass", 7000, 0.7, mix);
    }

    const STEP = 60 / 122 / 4, BASS = [55, 0, 55, 0, 0, 55, 0, 65.4, 55, 0, 55, 0, 0, 49, 0, 41.2];
    let step = 0, next = 0, where = null, tight = 0;
    // Books sound events up to time `until`. Called a little ahead of the clock.
    function schedule(until) {
      if (next < ctx.currentTime - 0.2) next = ctx.currentTime + 0.05;
      // Under tension everything drags like a slowed record, and a heart beats: every 12 frames, then every 8
      for (; next < until; next += tight ? 1 / 6 : where === "menu" ? SLOW : STEP, step++) {
        if (tight && where) { const k = step % (tight > 1 ? 4 : 6); if (k < 2) tone("sine", k ? 58 : 66, 38, next, 0.16, k ? 0.3 : 0.45, master, 0.008); }
        if (where === "menu") song(next);
        else if (where === "bouncer") {
          const k = step % 16;
          if (k % 4 === 0) tone("sine", 128, 44, next, 0.2, 0.9, club);
          if (BASS[k]) tone("sawtooth", BASS[k] * (tight ? 0.84 : 1), BASS[k] * (tight ? 0.84 : 1), next, STEP * 1.5, 0.34, club);
          if (k % 8 === 4) burst(next, 0.12, 0.5, "bandpass", 260, 0.8, club);
          if (Math.random() < 0.3) tone("sine", 900 + Math.random() * 1400, 500, next + Math.random() * STEP, 0.035, 0.022, street, 0.002);
        } else if (where === "guard") {
          if (Math.random() < 0.55) burst(next + Math.random() * STEP, 0.012 + Math.random() * 0.03, 0.05 + Math.random() * 0.1, "bandpass", 700 + Math.random() * 2200, 2, gate, 0.001);
          if (step % 96 === 40) { tone("triangle", 110, 109, next, 2.6, 0.05, gate, 0.5); tone("triangle", 164.8, 163, next + 0.2, 2.4, 0.03, gate, 0.6); }
        } else if (where === "dragon") {
          if (Math.random() < 0.05) { const f = 700 + Math.random() * 500; tone("sine", f, f * 1.5, next, 0.09, 0.09, cave, 0.002); tone("sine", f, f * 1.5, next + 0.22, 0.09, 0.03, cave, 0.002); } // a drip and its echo
          if (Math.random() < 0.035) for (let i = 0; i < 4; i++) tone("triangle", 2600 + Math.random() * 1900, 2500, next + i * 0.05, 0.05, 0.022, cave, 0.001); // coins slipping
          if (step % 128 === 24) for (const [f, d] of [[55, 0], [82.4, 0.3], [87.3, 1.6]]) tone("triangle", f, f * 0.99, next + d, 3, 0.09, cave, 0.8);
        } else if (where === "cat") {
          if (step % 8 === 0) burst(next, 0.02, 0.13, "bandpass", step % 16 ? 1500 : 2100, 4, hall, 0.001); // the clock, reminding you
          if (step % 48 < 14) burst(next, 0.09, 0.2, "lowpass", 150, 1, hall, 0.02); // a purr that isn't for you
        } else if (where === "grandma") {
          if (Math.random() < 0.4) { const f = 210 + Math.random() * 190; tone("sine", f, f * 1.7, next + Math.random() * STEP, 0.05, 0.07, kitchen, 0.004); } // bubbles
          const k = step % 96, note = { 0: 392, 6: 493.9, 12: 587.3, 24: 523.3, 30: 493.9, 36: 440, 48: 493.9, 54: 587.3, 60: 784, 72: 659.3, 84: 587.3 }[k]; if (note) tone("triangle", note, note, next, 0.5, 0.045, kitchen, 0.02); // a radio in the next room
        } else if (where === "officer") {
          if (step % 72 === 30 || step % 72 === 34) { const f = step % 72 === 30 ? 2900 : 3300; tone("sine", f, f * 0.8, next, 0.09, 0.035, road, 0.004); } // a bird in the tree
          if (step % 160 === 100) { tone("square", 392, 390, next, 0.22, 0.02, road, 0.01); tone("square", 494, 492, next, 0.22, 0.02, road, 0.01); } // somebody else's horn
        }
      }
    }
    // go(null) is the menu, where the song plays from the top
    function go(name) {
      name = name || "menu"; if (name === "menu" && where !== name) step = 0;
      where = name;
      for (const [k, g] of Object.entries(place)) { g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(k === name ? 1 : 0, ctx.currentTime, 0.25); }
    }

    const tense = (level) => { tight = level; };

    // The background dips while someone is making a point
    function duck(t, len) { amb.gain.cancelScheduledValues(t); amb.gain.setTargetAtTime(0.3, t, 0.04); amb.gain.setTargetAtTime(0.7, t + len, 0.25); }

    // ---- voice: one blip per letter group, pitched like a mumble ----
    let voice = gain(1, master);
    // Cuts off whoever is talking, for when the player skips ahead
    function hush() { const old = voice; old.gain.setTargetAtTime(0, ctx.currentTime, 0.02); setTimeout(() => old.disconnect(), 300); voice = gain(1, master); }
    // Opening the club door lets the whole song out
    function door(open) {
      club.frequency.setTargetAtTime(open ? 4200 : 210, ctx.currentTime, open ? 0.35 : 0.1);
      if (!open || where !== "bouncer") return;
      const t = ctx.currentTime + 0.25; tone("square", 210, 70, t, 0.06, 0.2, master, 0.001); // the latch, then the crowd sees you
      for (let i = 0; i < 9; i++) { const f = 330 + (i * 71) % 260, at = t + 0.35 + (i % 4) * 0.07; tone("sawtooth", f, f * 1.45, at, 1.1, 0.16, filter("bandpass", 900 + i * 90, 1.5, master), 0.25); }
      burst(t + 0.35, 1.5, 0.12, "bandpass", 1500, 0.6, master, 0.3);
    }
    // The padlock on the menu: it rattles, then snaps
    function lock(what, t = ctx.currentTime + 0.01) {
      if (what === "rattle") { for (const [i, d] of [0, 0.17, 0.33, 0.5, 0.58, 0.67, 0.75, 0.83].entries()) { tone("square", 1500 + (i % 3) * 270, 1300, t + d, 0.03, 0.025 + i * 0.005, master, 0.001); burst(t + d, 0.03, 0.12 + i * 0.03, "bandpass", 2600, 2, master, 0.001); } return; }
      tone("sine", 170, 45, t, 0.22, 0.5, master, 0.002); burst(t, 0.12, 0.6, "highpass", 2400, 0.7, master, 0.001);
      for (const f of [1187, 1831, 2749]) tone("square", f, f * 0.98, t, 0.3, 0.03, master, 0.001);
      for (const [i, f] of [523, 659, 784, 1047].entries()) tone("triangle", f, f, t + 0.12 + i * 0.07, 0.35, 0.12, master, 0.004);
    }
    function say(who, letters = 14, mood = "talk", t = ctx.currentTime + 0.02) {
      duck(t, letters * VOICE[who].gap);
      const v = VOICE[who], lift = mood === "angry" ? 0.86 : mood === "smirk" ? 1.12 : 1;
      for (let i = 0; i < letters; i++, t += v.gap) {
        if (i % 6 === 5) continue; // a breath between words
        const drop = 1.08 - 0.16 * (i / letters), f = v.pitch * lift * drop * (1 + ((i * 7) % 5 - 2) * 0.035);
        const o = ctx.createOscillator(); o.type = v.type; o.frequency.setValueAtTime(f, t);
        const e = env(t, mood === "angry" ? 2 : 1.6, 0.006, 0.062, voice);
        v.formant.forEach((q, n) => o.connect(filter("bandpass", q * (1 + ((i * 3) % 4) * 0.12), 4, gain(n ? 0.6 : 1, e))));
        o.start(t); o.stop(t + 0.1);
      }
    }

    function mood(who, m, t = ctx.currentTime + 0.02) {
      if (m === "talk") return say(who, 16, "talk", t);
      if (m === "smirk") { // two short "heh"s
        duck(t, 0.35);
        const p = VOICE[who].pitch * 1.25;
        for (const [d, k] of [[0, 1], [0.17, 0.86]]) { tone("sawtooth", p * k, p * k * 0.8, t + d, 0.09, 2, filter("bandpass", 620, 2, master)); burst(t + d, 0.08, 0.35, "bandpass", 1500, 1, master); }
      }
      if (m === "angry") {
        duck(t, 1.2);
        burst(t, 0.36, 0.1, "bandpass", 1100, 1, master, 0.3); // breath in, matching the 5 wind-up frames
        const hit = t + 5 / 12;
        tone("sine", 120, 34, hit, 0.4, 0.5, master);
        if (who === "guard") { // visor slams shut
          for (const f of [523, 1187, 1831, 2749]) tone("square", f, f * 0.985, hit + 0.08, 0.32, 0.05, master, 0.001);
          burst(hit + 0.08, 0.06, 0.5, "highpass", 2200, 0.7, master, 0.001);
        } else if (who === "dragon") { // a roar with fire in it
          for (const [f, k] of [[92, 1], [61, 0.8], [139, 0.5]]) tone("sawtooth", f, f * 0.45, hit, 1.1, 0.4 * k, filter("lowpass", 620, 2, master), 0.06);
          burst(hit, 1.3, 0.5, "lowpass", 900, 0.6, master, 0.08); burst(hit + 0.05, 1.1, 0.12, "highpass", 2600, 0.5, master, 0.1);
        } else if (who === "cat") { // a hiss, then the claws
          burst(hit, 0.6, 0.5, "highpass", 3600, 0.6, master, 0.03); for (let i = 0; i < 3; i++) burst(hit + 0.1 + i * 0.03, 0.05, 0.4, "bandpass", 2400 + i * 500, 3, master, 0.001);
        } else if (who === "grandma") { // the spoon comes down on the table
          for (const d of [0, 0.16]) { tone("triangle", 420, 180, hit + d, 0.08, 0.6, master, 0.001); burst(hit + d, 0.05, 0.5, "bandpass", 1300, 2, master, 0.001); }
        } else if (who === "officer") { // the whistle, with its pea rattling
          for (let i = 0; i < 14; i++) tone("square", i & 1 ? 2350 : 2110, i & 1 ? 2110 : 2350, hit + i * 0.035, 0.03, 0.09, master, 0.002);
        } else burst(hit, 0.7, 0.16, "highpass", 3200, 0.5, master, 0.02); // steam
        for (let i = 0; i < 9; i++) tone("sawtooth", 66 + (i % 3) * 7, 52, hit + 0.05 + i * 0.07, 0.07, 0.26, filter("lowpass", 700, 1, master));
      }
    }
    const click = (t = ctx.currentTime) => tone("square", 660, 440, t, 0.04, 0.07, master, 0.001);
    // Matches the end title in game.css: a letter lands every 70 ms, 230 ms after it sets off
    function title(won, letters, t = ctx.currentTime + 0.23) {
      for (let i = 0; i < letters; i++) { const at = t + i * 0.07; tone("sine", 150, 60, at, 0.09, 0.4, master, 0.002); if (won) tone("triangle", 330 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5)), 330 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5)), at, 0.16, 0.12, master, 0.002); }
      if (won) for (const f of [659.3, 830.6, 987.8]) tone("triangle", f, f, t + letters * 0.07 + 0.12, 0.7, 0.1, master, 0.01);
    }
    const volume = (v) => master.gain.setTargetAtTime(v, ctx.currentTime, 0.03);
    return { go, tense, lock, schedule, say, hush, door, mood, click, title, volume };
  }
  root.GameSound = { create };
})(typeof window === "undefined" ? globalThis : window);
