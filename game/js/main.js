// The Borrowed Afternoon — game state, input, timer, scoring.
// Two canvases, one truth: a difference is found by clicking either picture
// near where the drawings disagree. Gold rings stamp both sides at once.
(function () {
  "use strict";
  var LEVELS = window.BorrowedLevels.LEVELS;
  var Scene = window.BorrowedScene;
  var Sound = window.BorrowedAudio;

  var els = {};
  ["canvas-a", "canvas-b", "found-count", "remain-count", "score", "combo", "clock",
   "hints-left", "hint-btn", "pause-btn", "sound-btn", "timer-fill", "message",
   "scene-line", "caption-a", "caption-b", "progress-dots", "overlay",
   "card-eyebrow", "card-title", "card-body", "card-list", "card-btn", "card-note"
  ].forEach(function (id) { els[id] = document.getElementById(id); });
  var ctxA = els["canvas-a"].getContext("2d");
  var ctxB = els["canvas-b"].getContext("2d");

  var game = {
    mode: "menu",          // menu | playing | paused | clear | over | win
    levelIndex: 0,
    level: LEVELS[0],
    changed: [],
    spots: [],
    found: {},             // spot index -> true
    foundCount: 0,
    score: 0,
    combo: 1,
    bestCombo: 1,
    mistakes: 0,
    hints: 3,
    timeLeft: LEVELS[0].time,
    lastTickSecond: -1,
    hintSpot: -1,
    hintUntil: 0,
    wrongMark: null,       // {side, x, y, until}
    reveal: false,         // game over: pulse the missed ones
    cursor: { side: "b", x: 280, y: 210, visible: false },
    startedAt: 0
  };

  function fmtTime(sec) {
    sec = Math.max(0, Math.ceil(sec));
    return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
  }
  function remaining() { return game.spots.length - game.foundCount; }

  function loadLevel(index, keepScore) {
    game.levelIndex = index;
    game.level = LEVELS[index];
    game.changed = window.BorrowedLevels.changedObjects(game.level);
    game.spots = window.BorrowedLevels.diffSpots(game.level);
    game.found = {};
    game.foundCount = 0;
    game.combo = 1;
    game.mistakes = 0;
    game.hints = game.level.hints;
    game.timeLeft = game.level.time;
    game.lastTickSecond = -1;
    game.hintSpot = -1;
    game.wrongMark = null;
    game.reveal = false;
    if (!keepScore) { game.score = 0; game.bestCombo = 1; }
    els["scene-line"].textContent = game.level.name + " — " + game.level.note;
    els["caption-a"].textContent = game.level.name.split("· ")[1] + ", as it was";
    els["caption-b"].textContent = "The same room, after somebody borrowed things";
    renderDots();
    syncHud();
    draw();
  }

  function renderDots() {
    els["progress-dots"].innerHTML = "";
    LEVELS.forEach(function (_, i) {
      var dot = document.createElement("i");
      dot.textContent = i + 1;
      if (i < game.levelIndex || game.mode === "win") dot.className = "done";
      else if (i === game.levelIndex) dot.className = "now";
      els["progress-dots"].appendChild(dot);
    });
  }

  function syncHud() {
    els["found-count"].textContent = game.foundCount + " / " + game.spots.length;
    els["remain-count"].textContent = remaining();
    els["score"].textContent = game.score.toLocaleString("en-US");
    els["combo"].textContent = "×" + game.combo;
    els["clock"].textContent = fmtTime(game.timeLeft);
    els["clock"].parentElement.classList.toggle("low", game.timeLeft <= 10 && game.mode === "playing");
    els["hints-left"].textContent = game.hints;
    els["hint-btn"].disabled = game.mode !== "playing" || game.hints <= 0;
    els["pause-btn"].textContent = game.mode === "paused" ? "Resume" : "Pause";
    var pct = Math.max(0, Math.min(100, game.timeLeft / game.level.time * 100));
    els["timer-fill"].style.width = pct + "%";
    els["timer-fill"].classList.toggle("low", game.timeLeft <= 10);
  }

  function say(html) { els["message"].innerHTML = html; }

  function drawSide(ctx, objects, side, now) {
    Scene.drawPicture(ctx, game.level, objects, { dim: game.mode === "paused" });
    game.spots.forEach(function (spot) {
      var x = side === "a" ? spot.ax : spot.bx;
      var y = side === "a" ? spot.ay : spot.by;
      if (game.found[spot.index]) {
        Scene.ring(ctx, x, y, Math.min(spot.r, 44), "#d99a26", 5);
        ctx.fillStyle = "#d99a26";
        ctx.beginPath(); ctx.arc(x + Math.min(spot.r, 44) * 0.72, y - Math.min(spot.r, 44) * 0.72, 11, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
        var cx = x + Math.min(spot.r, 44) * 0.72, cy = y - Math.min(spot.r, 44) * 0.72;
        ctx.beginPath();
        ctx.moveTo(cx - 5, cy); ctx.lineTo(cx - 1.5, cy + 4); ctx.lineTo(cx + 5.5, cy - 4);
        ctx.stroke();
      } else if (game.reveal) {
        var pulse = 0.55 + 0.45 * Math.sin(now / 240);
        Scene.ring(ctx, x, y, Math.min(spot.r, 44), "#c7512f", 4, pulse);
      } else if (game.hintSpot === spot.index && now < game.hintUntil) {
        var breathe = Math.min(spot.r, 44) + Math.sin(now / 160) * 7;
        Scene.ring(ctx, x, y, breathe, "#14635d", 4, 0.95);
      }
    });
    if (game.wrongMark && game.wrongMark.side === side && now < game.wrongMark.until) {
      var m = game.wrongMark;
      ctx.strokeStyle = "#c7512f"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(m.x - 13, m.y - 13); ctx.lineTo(m.x + 13, m.y + 13);
      ctx.moveTo(m.x + 13, m.y - 13); ctx.lineTo(m.x - 13, m.y + 13);
      ctx.stroke();
    }
    if (game.cursor.visible && game.cursor.side === side && game.mode === "playing") {
      Scene.ring(ctx, game.cursor.x, game.cursor.y, 24, "#2b2118", 2.5, 0.8);
      ctx.fillStyle = "#2b2118";
      ctx.beginPath(); ctx.arc(game.cursor.x, game.cursor.y, 3, 0, Math.PI * 2); ctx.fill();
    }
    if (game.mode === "paused") {
      ctx.fillStyle = "#fff8ea";
      ctx.font = "italic 30px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("Paused — no peeking", Scene.W / 2, Scene.H / 2);
    }
  }

  function draw(now) {
    now = now || performance.now();
    drawSide(ctxA, game.level.objects, "a", now);
    drawSide(ctxB, game.changed, "b", now);
  }

  function showCard(eyebrow, title, body, list, button, note) {
    els["card-eyebrow"].textContent = eyebrow;
    els["card-title"].textContent = title;
    els["card-body"].textContent = body;
    els["card-list"].innerHTML = "";
    (list || []).forEach(function (item) {
      var li = document.createElement("li");
      li.textContent = item;
      els["card-list"].appendChild(li);
    });
    els["card-list"].style.display = list && list.length ? "" : "none";
    els["card-btn"].textContent = button;
    els["card-note"].textContent = note || "";
    els["overlay"].classList.add("show");
  }
  function hideCard() { els["overlay"].classList.remove("show"); }

  function startRun() {
    Sound.unlock(); Sound.startMusic();
    game.startedAt = Date.now();
    loadLevel(0, false);
    game.mode = "playing";
    hideCard(); syncHud(); draw();
    say("Room 1: <b>" + game.spots.length + " differences</b> are hiding. Click either picture where they disagree.");
  }

  function nextLevel() {
    Sound.unlock();
    loadLevel(game.levelIndex + 1, true);
    game.mode = "playing";
    hideCard(); syncHud(); draw();
    say("<b>" + game.spots.length + " differences</b> this time — and the light is shorter. Trust your first glance, then your second.");
  }

  function levelClear() {
    game.mode = "clear";
    var timeBonus = Math.ceil(game.timeLeft) * 10;
    var cleanBonus = game.mistakes === 0 ? 250 : 0;
    game.score += timeBonus + cleanBonus;
    Sound.clear();
    syncHud(); renderDots(); draw();
    var last = game.levelIndex === LEVELS.length - 1;
    if (last) return winGame(timeBonus, cleanBonus);
    showCard(
      game.level.name + " — solved",
      "Every borrowing found",
      "You spotted all " + game.spots.length + " with " + fmtTime(game.timeLeft) + " of light to spare." +
        (cleanBonus ? " Not one wrong click — the room approves." : ""),
      game.spots.map(function (s) { return s.label; }).concat([
        "Time bonus +" + timeBonus + (cleanBonus ? " · No-mistake bonus +" + cleanBonus : "") +
        " · Score " + game.score.toLocaleString("en-US")
      ]),
      "Next: " + LEVELS[game.levelIndex + 1].name.split("· ")[1],
      "Best combo so far ×" + game.bestCombo
    );
  }

  function winGame(timeBonus, cleanBonus) {
    game.mode = "win";
    Sound.win(); Sound.stopMusic();
    renderDots(); syncHud(); draw();
    var total = LEVELS.reduce(function (n, l) { return n + l.diffs.length; }, 0);
    showCard(
      "All seven rooms solved",
      "The afternoon is yours again",
      "All " + total + " differences found, from the bakery cat to the clocktower pigeons. " +
        "Final score " + game.score.toLocaleString("en-US") + ", best combo ×" + game.bestCombo + ".",
      ["Time bonus on the last room +" + timeBonus + (cleanBonus ? " · No-mistake bonus +" + cleanBonus : "")],
      "Play the afternoon again",
      "Same rooms, same hiding places — beat your score"
    );
  }

  function gameOver() {
    game.mode = "over";
    game.reveal = true;
    Sound.over(); Sound.stopMusic();
    syncHud(); draw();
    var missed = game.spots.filter(function (s) { return !game.found[s.index]; });
    showCard(
      game.level.name + " — the light ran out",
      remaining() + (remaining() === 1 ? " difference" : " differences") + " still hiding",
      "The red rings show what slipped past. The afternoon can be borrowed again.",
      missed.map(function (s) { return "Missed: " + s.label; }),
      "Try this room again",
      "Score kept: " + game.score.toLocaleString("en-US")
    );
  }

  function mark(side, x, y) {
    if (game.mode !== "playing") return;
    Sound.unlock();
    var hit = null, best = Infinity;
    game.spots.forEach(function (spot) {
      if (game.found[spot.index]) return;
      var sx = side === "a" ? spot.ax : spot.bx;
      var sy = side === "a" ? spot.ay : spot.by;
      var dist = Math.hypot(x - sx, y - sy);
      if (dist <= spot.r && dist < best) { best = dist; hit = spot; }
    });
    if (hit) {
      game.found[hit.index] = true;
      game.foundCount++;
      var points = 100 * game.combo;
      game.score += points;
      Sound.found(game.combo);
      say("<b>Found:</b> " + hit.label + ". +" + points + " — " +
        (remaining() ? remaining() + " still hiding." : "that was the last one!"));
      game.combo = Math.min(8, game.combo + 1);
      game.bestCombo = Math.max(game.bestCombo, game.combo);
      if (game.hintSpot === hit.index) game.hintSpot = -1;
      syncHud(); draw();
      if (remaining() === 0) setTimeout(levelClear, 650);
    } else {
      game.mistakes++;
      game.combo = 1;
      game.timeLeft = Math.max(0, game.timeLeft - 4);
      game.wrongMark = { side: side, x: x, y: y, until: performance.now() + 650 };
      Sound.wrong();
      var panel = (side === "a" ? els["canvas-a"] : els["canvas-b"]).parentElement;
      panel.classList.remove("shake"); void panel.offsetWidth; panel.classList.add("shake");
      say("Those two agree — <b>−4 seconds</b>. " + remaining() + " still hiding.");
      syncHud(); draw();
      if (game.timeLeft <= 0) gameOver();
    }
  }

  function useHint() {
    if (game.mode !== "playing" || game.hints <= 0) return;
    var open = game.spots.filter(function (s) { return !game.found[s.index]; });
    if (!open.length) return;
    game.hints--;
    game.combo = 1;
    game.hintSpot = open[Math.floor(Math.random() * open.length)].index;
    game.hintUntil = performance.now() + 2600;
    Sound.hint();
    say("A ring breathes around one hiding place… combo reset, pride intact.");
    syncHud(); draw();
  }

  function togglePause() {
    if (game.mode === "playing") {
      game.mode = "paused";
      say("Paused. The pictures are dimmed so nobody studies for free.");
    } else if (game.mode === "paused") {
      game.mode = "playing";
      say("Back to it — " + remaining() + " still hiding.");
    } else return;
    syncHud(); draw();
  }

  function canvasPoint(canvas, event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * Scene.W,
      y: (event.clientY - rect.top) / rect.height * Scene.H
    };
  }
  [["canvas-a", "a"], ["canvas-b", "b"]].forEach(function (pair) {
    els[pair[0]].addEventListener("pointerdown", function (event) {
      var p = canvasPoint(els[pair[0]], event);
      game.cursor = { side: pair[1], x: p.x, y: p.y, visible: false };
      mark(pair[1], p.x, p.y);
    });
  });

  els["hint-btn"].addEventListener("click", useHint);
  els["pause-btn"].addEventListener("click", togglePause);
  els["sound-btn"].addEventListener("click", function () {
    Sound.unlock();
    var muted = Sound.setMuted(!Sound.isMuted());
    els["sound-btn"].textContent = muted ? "Sound off" : "Sound on";
    els["sound-btn"].setAttribute("aria-pressed", String(muted));
    if (!muted && game.mode === "playing") Sound.startMusic();
  });
  els["card-btn"].addEventListener("click", function () {
    if (game.mode === "clear") nextLevel();
    else if (game.mode === "over") {
      var keep = game.score;
      loadLevel(game.levelIndex, true);
      game.score = keep;
      game.mode = "playing";
      Sound.startMusic();
      hideCard(); syncHud(); draw();
      say("Same room, fresh light. <b>" + game.spots.length + " differences</b> — you know where some of them live now.");
    } else startRun();
  });

  document.addEventListener("keydown", function (event) {
    var key = event.key.toLowerCase();
    if (key === "h") return useHint();
    if (key === "p" || key === "escape") return togglePause();
    if (key === "m") return els["sound-btn"].click();
    if (key === "r" && (game.mode === "playing" || game.mode === "paused")) {
      loadLevel(game.levelIndex, true);
      game.mode = "playing"; hideCard(); syncHud(); draw();
      return say("Room reset. The borrowings are back in their hiding places.");
    }
    if (game.mode !== "playing") return;
    var step = event.shiftKey ? 26 : 12;
    var moved = true;
    if (event.key === "ArrowLeft") game.cursor.x -= step;
    else if (event.key === "ArrowRight") game.cursor.x += step;
    else if (event.key === "ArrowUp") game.cursor.y -= step;
    else if (event.key === "ArrowDown") game.cursor.y += step;
    else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      return mark(game.cursor.side, game.cursor.x, game.cursor.y);
    } else moved = false;
    if (moved) {
      event.preventDefault();
      game.cursor.visible = true;
      if (game.cursor.x < 8) { game.cursor.side = game.cursor.side === "a" ? "b" : "a"; game.cursor.x = Scene.W - 20; }
      if (game.cursor.x > Scene.W - 8) { game.cursor.side = game.cursor.side === "a" ? "b" : "a"; game.cursor.x = 20; }
      game.cursor.y = Math.max(14, Math.min(Scene.H - 14, game.cursor.y));
      draw();
    }
  });

  var lastFrame = performance.now();
  function frame(now) {
    var dt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;
    if (game.mode === "playing") {
      game.timeLeft -= dt;
      var whole = Math.ceil(game.timeLeft);
      if (whole !== game.lastTickSecond) {
        game.lastTickSecond = whole;
        if (whole <= 10 && whole > 0) Sound.tick();
        syncHud();
      }
      if (game.timeLeft <= 0) { game.timeLeft = 0; syncHud(); gameOver(); }
      draw(now);
    } else if (game.reveal || game.hintSpot >= 0) {
      draw(now);
    }
    requestAnimationFrame(frame);
  }

  // Screenshot / demo states: ?shot=play&scene=4&found=3 freezes a real
  // in-progress moment (found rings, several unfound, counter showing).
  function applyShotState() {
    var params = new URLSearchParams(location.search);
    if (!params.has("shot")) return false;
    var scene = Math.max(1, Math.min(LEVELS.length, parseInt(params.get("scene") || "2", 10)));
    loadLevel(scene - 1, false);
    var want = Math.max(0, Math.min(game.spots.length - 2, parseInt(params.get("found") || "3", 10)));
    for (var i = 0; i < want; i++) { game.found[i] = true; game.foundCount++; }
    game.score = want * 300;
    game.combo = Math.min(8, want + 1);
    game.bestCombo = game.combo;
    game.timeLeft = Math.round(game.level.time * 0.62);
    game.mode = params.get("shot") === "pause" ? "paused" : "playing";
    hideCard();
    say("<b>Found:</b> " + game.spots[Math.max(0, want - 1)].label + ". " + remaining() + " still hiding.");
    syncHud(); draw();
    return true;
  }

  loadLevel(0, false);
  if (!applyShotState()) {
    game.mode = "menu";
    draw();
  }
  requestAnimationFrame(frame);

  // Small handle for automated playtests; not used by the game itself.
  window.BorrowedGame = { game: game, mark: mark, startRun: startRun, loadLevel: loadLevel, useHint: useHint };
})();
