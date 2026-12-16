// Synthesized sound for The Borrowed Afternoon — WebAudio only, no files.
// A soft music-box arpeggio under the rooms, a stamp for finds, a thud for
// wrong clicks. Everything is created lazily on the first user gesture.
(function () {
  "use strict";
  var ctx = null, master = null, muted = false, musicTimer = null, step = 0;
  var SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33];

  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return true; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return true;
  }
  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ensure()) return;
    var t = ctx.currentTime + (when || 0);
    var osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol || 0.16, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  function noise(dur, vol) {
    if (!ensure()) return;
    var len = Math.floor(ctx.sampleRate * dur);
    var buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(); src.buffer = buffer;
    var gain = ctx.createGain(); gain.gain.value = vol || 0.12;
    var filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 900;
    src.connect(filter); filter.connect(gain); gain.connect(master);
    src.start();
  }

  var api = {
    unlock: function () { ensure(); },
    setMuted: function (value) {
      muted = !!value;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted: function () { return muted; },
    found: function (combo) {
      var base = 660 * Math.pow(1.059, Math.min(combo || 1, 8) - 1);
      tone(base, 0.22, "triangle", 0.2);
      tone(base * 1.5, 0.3, "sine", 0.16, 0.06);
      noise(0.08, 0.05);
    },
    wrong: function () { tone(160, 0.22, "square", 0.07, 0, 110); noise(0.12, 0.08); },
    hint: function () { tone(1180, 0.35, "sine", 0.1); tone(1560, 0.4, "sine", 0.07, 0.09); },
    tick: function () { tone(980, 0.06, "sine", 0.06); },
    clear: function () {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        tone(f, 0.42, "triangle", 0.18, i * 0.11);
      });
    },
    over: function () {
      [392, 329.63, 261.63].forEach(function (f, i) { tone(f, 0.5, "triangle", 0.16, i * 0.16); });
    },
    win: function () {
      [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5].forEach(function (f, i) {
        tone(f, 0.55, "triangle", 0.18, i * 0.13);
      });
    },
    startMusic: function () {
      if (musicTimer || !ensure()) return;
      musicTimer = setInterval(function () {
        if (muted) return;
        tone(SCALE[step % SCALE.length], 0.9, "sine", 0.035);
        if (step % 4 === 0) tone(SCALE[step % SCALE.length] / 2, 1.6, "sine", 0.028);
        step++;
      }, 620);
    },
    stopMusic: function () {
      if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    }
  };
  window.BorrowedAudio = api;
})();
