// Canvas painters for The Borrowed Afternoon.
// Every object is a small original vector drawing: flat colour, a darker
// outline, one highlight. No images, no fonts, no network — just paths.
(function () {
  "use strict";
  var W = 560, H = 420;

  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
    var g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
    var b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
    return "rgb(" + r + "," + g + "," + b + ")";
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function circle(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
  function ellipse(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }
  function fillStroke(ctx, color) {
    ctx.fillStyle = color; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = "rgba(43,30,16,.55)"; ctx.stroke();
  }
  function spots(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    [[-.45, -.2], [.1, -.45], [.45, .05], [-.15, .3], [.3, .45]].forEach(function (p) {
      circle(ctx, x + p[0] * s, y + p[1] * s, s * 0.13); ctx.fill();
    });
  }

  function backdrop(ctx, level) {
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, level.sky[0]); sky.addColorStop(1, level.sky[1]);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    // wall panel with a soft vignette
    ctx.fillStyle = level.wall; ctx.globalAlpha = 0.55;
    ctx.fillRect(0, 150, W, H - 150); ctx.globalAlpha = 1;
    if (level.backdrop === "arch") {
      ctx.fillStyle = "rgba(255,255,255,.28)";
      ctx.beginPath();
      ctx.moveTo(150, 300); ctx.lineTo(150, 140);
      ctx.arc(280, 140, 130, Math.PI, 0);
      ctx.lineTo(410, 300); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 7; ctx.strokeStyle = level.trim; ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(280, 14); ctx.lineTo(280, 300);
      ctx.moveTo(150, 180); ctx.lineTo(410, 180); ctx.stroke();
    } else if (level.backdrop === "window") {
      [36, 208, 380].forEach(function (x) {
        ctx.fillStyle = "rgba(255,255,255,.30)"; rr(ctx, x, 34, 144, 196, 12); ctx.fill();
        ctx.lineWidth = 6; ctx.strokeStyle = level.trim; ctx.stroke();
        ctx.lineWidth = 2.5; ctx.beginPath();
        ctx.moveTo(x + 72, 34); ctx.lineTo(x + 72, 230);
        ctx.moveTo(x, 132); ctx.lineTo(x + 144, 132); ctx.stroke();
      });
    } else { // stall: awning stripes
      for (var i = 0; i < 14; i++) {
        ctx.fillStyle = i % 2 ? level.trim : "rgba(255,248,234,.85)";
        ctx.beginPath();
        ctx.moveTo(i * 40, 0); ctx.lineTo(i * 40 + 40, 0);
        ctx.lineTo(i * 40 + 30, 44); ctx.lineTo(i * 40 + 10, 44);
        ctx.closePath(); ctx.fill();
      }
    }
    // floor + rug + shelf line the objects rest on
    ctx.fillStyle = level.floor; ctx.fillRect(0, 322, W, H - 322);
    ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(0, 322, W, 5);
    ellipse(ctx, 280, 382, 205, 26); ctx.fillStyle = "rgba(255,240,210,.30)"; ctx.fill();
    ellipse(ctx, 280, 382, 150, 17); ctx.fillStyle = "rgba(0,0,0,.10)"; ctx.fill();
    ctx.fillStyle = level.trim; rr(ctx, 22, level.shelf, W - 44, 10, 5); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.18)"; rr(ctx, 22, level.shelf, W - 44, 3, 2); ctx.fill();
  }

  var painters = {
    lamp: function (ctx, o) {
      ctx.strokeStyle = "#4a3620"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s); ctx.lineTo(o.x, o.y - o.s * 0.35); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(o.x - o.s * 0.75, o.y + o.s * 0.45);
      ctx.lineTo(o.x - o.s * 0.38, o.y - o.s * 0.4);
      ctx.lineTo(o.x + o.s * 0.38, o.y - o.s * 0.4);
      ctx.lineTo(o.x + o.s * 0.75, o.y + o.s * 0.45);
      ctx.closePath(); fillStroke(ctx, o.color);
      if (o.pattern) {
        ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 4;
        [-0.35, 0, 0.35].forEach(function (f) {
          ctx.beginPath();
          ctx.moveTo(o.x + f * o.s * 0.8, o.y - o.s * 0.34);
          ctx.lineTo(o.x + f * o.s * 1.25, o.y + o.s * 0.4); ctx.stroke();
        });
      }
      circle(ctx, o.x, o.y + o.s * 0.62, o.s * 0.3);
      ctx.fillStyle = "rgba(255,214,120,.9)"; ctx.fill();
    },
    bunting: function (ctx, o) {
      var cols = [o.color, "#f2b63c", "#14635d", "#e77fa2", "#31517d"];
      ctx.strokeStyle = "rgba(43,30,16,.6)"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(o.x - o.s, o.y - 14);
      ctx.quadraticCurveTo(o.x, o.y + 26, o.x + o.s, o.y - 14); ctx.stroke();
      for (var i = 0; i < 9; i++) {
        var t = i / 8, bx = o.x - o.s + t * o.s * 2;
        var by = o.y - 14 + Math.sin(t * Math.PI) * 24;
        ctx.beginPath();
        ctx.moveTo(bx - 13, by); ctx.lineTo(bx + 13, by); ctx.lineTo(bx, by + 30);
        ctx.closePath(); fillStroke(ctx, cols[i % cols.length]);
      }
    },
    clock: function (ctx, o) {
      circle(ctx, o.x, o.y, o.s); fillStroke(ctx, o.color);
      circle(ctx, o.x, o.y, o.s * 0.8); fillStroke(ctx, "#fff8ea");
      if (o.pattern) spots(ctx, o.x, o.y, o.s * 0.95, "#c7512f");
      ctx.strokeStyle = "#2b2118"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x, o.y - o.s * 0.58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + o.s * 0.45, o.y + o.s * 0.2); ctx.stroke();
      circle(ctx, o.x, o.y, 3.6); ctx.fillStyle = "#c7512f"; ctx.fill();
    },
    cake: function (ctx, o) {
      ellipse(ctx, o.x, o.y + o.s * 0.72, o.s * 1.05, o.s * 0.2); fillStroke(ctx, "#e8ddc4");
      rr(ctx, o.x - o.s * 0.85, o.y, o.s * 1.7, o.s * 0.68, 7); fillStroke(ctx, "#f2d8a0");
      rr(ctx, o.x - o.s * 0.62, o.y - o.s * 0.52, o.s * 1.24, o.s * 0.56, 7); fillStroke(ctx, o.color);
      ctx.fillStyle = "rgba(255,255,255,.75)";
      [-0.4, 0, 0.4].forEach(function (f) { circle(ctx, o.x + f * o.s, o.y - o.s * 0.52, o.s * 0.15); ctx.fill(); });
      circle(ctx, o.x, o.y - o.s * 0.78, o.s * 0.17); fillStroke(ctx, "#c7512f");
      ctx.strokeStyle = "#2e7d4f"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.9); ctx.quadraticCurveTo(o.x + 7, o.y - o.s * 1.05, o.x + 12, o.y - o.s); ctx.stroke();
    },
    teapot: function (ctx, o) {
      ellipse(ctx, o.x, o.y + o.s * 0.25, o.s * 0.85, o.s * 0.68); fillStroke(ctx, o.color);
      ctx.beginPath();
      ctx.moveTo(o.x - o.s * 0.78, o.y);
      ctx.quadraticCurveTo(o.x - o.s * 1.35, o.y - o.s * 0.5, o.x - o.s * 1.25, o.y - o.s * 0.85);
      ctx.lineTo(o.x - o.s * 0.62, o.y - o.s * 0.42); ctx.closePath(); fillStroke(ctx, shade(o.color, 0.88));
      ctx.strokeStyle = shade(o.color, 0.75); ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(o.x + o.s * 0.88, o.y + o.s * 0.1, o.s * 0.42, -1.2, 1.2); ctx.stroke();
      rr(ctx, o.x - o.s * 0.34, o.y - o.s * 0.62, o.s * 0.68, o.s * 0.24, 6); fillStroke(ctx, shade(o.color, 1.12));
      circle(ctx, o.x, o.y - o.s * 0.72, o.s * 0.14); fillStroke(ctx, "#f2b63c");
      if (o.pattern) spots(ctx, o.x, o.y + o.s * 0.2, o.s * 0.8, "rgba(255,255,255,.85)");
    },
    cat: function (ctx, o) {
      var dir = o.flip ? -1 : 1;
      ctx.strokeStyle = shade(o.color, 0.8); ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(o.x - dir * o.s * 0.7, o.y + o.s * 0.55);
      ctx.quadraticCurveTo(o.x - dir * o.s * 1.3, o.y + o.s * 0.2, o.x - dir * o.s * 1.15, o.y - o.s * 0.55);
      ctx.stroke();
      ellipse(ctx, o.x, o.y + o.s * 0.35, o.s * 0.82, o.s * 0.62); fillStroke(ctx, o.color);
      circle(ctx, o.x + dir * o.s * 0.42, o.y - o.s * 0.42, o.s * 0.52); fillStroke(ctx, o.color);
      [-0.32, 0.32].forEach(function (f) {
        ctx.beginPath();
        ctx.moveTo(o.x + dir * o.s * 0.42 + f * o.s, o.y - o.s * 0.82);
        ctx.lineTo(o.x + dir * o.s * 0.42 + f * o.s * 1.25, o.y - o.s * 1.22);
        ctx.lineTo(o.x + dir * o.s * 0.42 + f * o.s * 0.15, o.y - o.s * 0.92);
        ctx.closePath(); fillStroke(ctx, o.color);
      });
      if (o.pattern) {
        ctx.strokeStyle = "rgba(255,248,234,.85)"; ctx.lineWidth = 5;
        [-0.4, -0.05, 0.3].forEach(function (f) {
          ctx.beginPath();
          ctx.moveTo(o.x + f * o.s, o.y - o.s * 0.12);
          ctx.lineTo(o.x + f * o.s, o.y + o.s * 0.8); ctx.stroke();
        });
      }
      ctx.fillStyle = "#2b2118";
      circle(ctx, o.x + dir * o.s * 0.28, o.y - o.s * 0.5, 3); ctx.fill();
      circle(ctx, o.x + dir * o.s * 0.6, o.y - o.s * 0.5, 3); ctx.fill();
      ctx.strokeStyle = "#2b2118"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(o.x + dir * o.s * 0.44, o.y - o.s * 0.3, o.s * 0.14, 0.2, Math.PI - 0.2); ctx.stroke();
    },
    plant: function (ctx, o) {
      ctx.beginPath();
      ctx.moveTo(o.x - o.s * 0.52, o.y + o.s * 0.25);
      ctx.lineTo(o.x + o.s * 0.52, o.y + o.s * 0.25);
      ctx.lineTo(o.x + o.s * 0.38, o.y + o.s * 0.95);
      ctx.lineTo(o.x - o.s * 0.38, o.y + o.s * 0.95);
      ctx.closePath(); fillStroke(ctx, "#b45a32");
      rr(ctx, o.x - o.s * 0.58, o.y + o.s * 0.08, o.s * 1.16, o.s * 0.24, 5); fillStroke(ctx, "#c96a3e");
      for (var i = -2; i <= 2; i++) {
        var lean = i * 0.34;
        ctx.strokeStyle = shade(o.color, 0.8); ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.15);
        ctx.quadraticCurveTo(o.x + lean * o.s, o.y - o.s * 0.5, o.x + lean * o.s * 1.5, o.y - o.s * (1.05 - Math.abs(i) * 0.13));
        ctx.stroke();
        ellipse(ctx, o.x + lean * o.s * 1.5, o.y - o.s * (1.05 - Math.abs(i) * 0.13), o.s * 0.3, o.s * 0.16);
        ctx.save(); ctx.translate(o.x + lean * o.s * 1.5, o.y - o.s * (1.05 - Math.abs(i) * 0.13));
        ctx.rotate(lean); ctx.beginPath(); ctx.ellipse(0, 0, o.s * 0.32, o.s * 0.15, 0, 0, Math.PI * 2);
        fillStroke(ctx, i % 2 ? o.color : shade(o.color, 1.18)); ctx.restore();
      }
    },
    mug: function (ctx, o) {
      rr(ctx, o.x - o.s * 0.7, o.y - o.s * 0.7, o.s * 1.3, o.s * 1.45, 6); fillStroke(ctx, o.color);
      ctx.strokeStyle = shade(o.color, 0.8); ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(o.x + o.s * 0.78, o.y, o.s * 0.42, -1.25, 1.25); ctx.stroke();
      ellipse(ctx, o.x - o.s * 0.05, o.y - o.s * 0.7, o.s * 0.62, o.s * 0.16); fillStroke(ctx, "#6b4423");
      ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 3; ctx.lineCap = "round";
      [-0.25, 0.2].forEach(function (f) {
        ctx.beginPath();
        ctx.moveTo(o.x + f * o.s, o.y - o.s * 1.0);
        ctx.quadraticCurveTo(o.x + f * o.s - 5, o.y - o.s * 1.3, o.x + f * o.s, o.y - o.s * 1.55);
        ctx.stroke();
      });
    },
    books: function (ctx, o) {
      var cols = [o.color, "#e8a13a", "#14635d", "#e77fa2"];
      var lean = o.flip ? -1 : 1;
      for (var i = 0; i < 4; i++) {
        ctx.save();
        ctx.translate(o.x + (i - 1.5) * o.s * 0.42, o.y + o.s * 0.75);
        ctx.rotate(lean * (i === 3 ? 0.16 : 0.02 * i));
        rr(ctx, -o.s * 0.19, -o.s * (1.35 + (i % 2) * 0.22), o.s * 0.38, o.s * (1.35 + (i % 2) * 0.22), 3);
        fillStroke(ctx, cols[i]);
        ctx.fillStyle = "rgba(255,248,234,.85)";
        ctx.fillRect(-o.s * 0.19, -o.s * 1.05, o.s * 0.38, 5);
        ctx.restore();
      }
    },
    flower: function (ctx, o) {
      ctx.strokeStyle = "#2e7d4f"; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.95);
      ctx.quadraticCurveTo(o.x + 6, o.y + o.s * 0.3, o.x, o.y - o.s * 0.25); ctx.stroke();
      ellipse(ctx, o.x + o.s * 0.34, o.y + o.s * 0.45, o.s * 0.34, o.s * 0.15);
      ctx.save(); ctx.translate(o.x + o.s * 0.34, o.y + o.s * 0.45); ctx.rotate(-0.5);
      ctx.beginPath(); ctx.ellipse(0, 0, o.s * 0.36, o.s * 0.15, 0, 0, Math.PI * 2);
      fillStroke(ctx, "#3d8a4f"); ctx.restore();
      for (var i = 0; i < 6; i++) {
        var a = i * Math.PI / 3;
        circle(ctx, o.x + Math.cos(a) * o.s * 0.42, o.y - o.s * 0.45 + Math.sin(a) * o.s * 0.42, o.s * 0.34);
        fillStroke(ctx, o.color);
      }
      circle(ctx, o.x, o.y - o.s * 0.45, o.s * 0.3); fillStroke(ctx, "#f2b63c");
      if (o.pattern) spots(ctx, o.x, o.y - o.s * 0.45, o.s * 0.75, "rgba(255,255,255,.9)");
    },
    chair: function (ctx, o) {
      rr(ctx, o.x - o.s * 0.72, o.y - o.s * 0.95, o.s * 1.44, o.s * 0.95, 12); fillStroke(ctx, o.color);
      rr(ctx, o.x - o.s * 0.55, o.y - o.s * 0.78, o.s * 1.1, o.s * 0.62, 9);
      fillStroke(ctx, shade(o.color, 1.16));
      rr(ctx, o.x - o.s * 0.82, o.y, o.s * 1.64, o.s * 0.34, 8); fillStroke(ctx, shade(o.color, 0.9));
      ctx.strokeStyle = "#4a3620"; ctx.lineWidth = 6; ctx.lineCap = "round";
      [-0.62, 0.62].forEach(function (f) {
        ctx.beginPath(); ctx.moveTo(o.x + f * o.s, o.y + o.s * 0.3);
        ctx.lineTo(o.x + f * o.s * 1.12, o.y + o.s * 0.98); ctx.stroke();
      });
    },
    basket: function (ctx, o) {
      ctx.strokeStyle = shade(o.color, 0.75); ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(o.x, o.y + o.s * 0.05, o.s * 0.72, Math.PI, 0); ctx.stroke();
      [-0.42, 0, 0.42].forEach(function (f, i) {
        ellipse(ctx, o.x + f * o.s, o.y - o.s * 0.18, o.s * 0.34, o.s * 0.22);
        fillStroke(ctx, i === 1 ? "#e8b45a" : "#d99a4a");
      });
      ctx.beginPath();
      ctx.moveTo(o.x - o.s * 0.92, o.y);
      ctx.lineTo(o.x + o.s * 0.92, o.y);
      ctx.lineTo(o.x + o.s * 0.68, o.y + o.s * 0.85);
      ctx.lineTo(o.x - o.s * 0.68, o.y + o.s * 0.85);
      ctx.closePath(); fillStroke(ctx, o.color);
      ctx.strokeStyle = "rgba(90,58,20,.45)"; ctx.lineWidth = 3;
      [0.28, 0.55].forEach(function (f) {
        ctx.beginPath(); ctx.moveTo(o.x - o.s * (0.92 - f * 0.28), o.y + o.s * f);
        ctx.lineTo(o.x + o.s * (0.92 - f * 0.28), o.y + o.s * f); ctx.stroke();
      });
    },
    hat: function (ctx, o) {
      var dir = o.flip ? -1 : 1;
      ellipse(ctx, o.x, o.y + o.s * 0.42, o.s * 1.05, o.s * 0.3); fillStroke(ctx, o.color);
      ctx.beginPath();
      ctx.moveTo(o.x - o.s * 0.58, o.y + o.s * 0.42);
      ctx.quadraticCurveTo(o.x - o.s * 0.5, o.y - o.s * 0.75, o.x + dir * o.s * 0.18, o.y - o.s * 0.72);
      ctx.quadraticCurveTo(o.x + o.s * 0.62, o.y - o.s * 0.4, o.x + o.s * 0.58, o.y + o.s * 0.42);
      ctx.closePath(); fillStroke(ctx, shade(o.color, 1.1));
      ctx.fillStyle = "#c7512f";
      ctx.fillRect(o.x - o.s * 0.57, o.y + o.s * 0.16, o.s * 1.14, o.s * 0.24);
      circle(ctx, o.x + dir * o.s * 0.55, o.y + o.s * 0.05, o.s * 0.17); fillStroke(ctx, "#e77fa2");
    },
    star: function (ctx, o) {
      ctx.beginPath();
      for (var i = 0; i < 10; i++) {
        var a = -Math.PI / 2 + i * Math.PI / 5;
        var r = i % 2 ? o.s * 0.48 : o.s;
        var px = o.x + Math.cos(a) * r, py = o.y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); fillStroke(ctx, o.color);
      circle(ctx, o.x - o.s * 0.18, o.y - o.s * 0.12, 2.6); ctx.fillStyle = "#2b2118"; ctx.fill();
      circle(ctx, o.x + o.s * 0.2, o.y - o.s * 0.12, 2.6); ctx.fill();
    },
    balloon: function (ctx, o) {
      ctx.strokeStyle = "rgba(43,30,16,.65)"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.95);
      ctx.quadraticCurveTo(o.x - 12, o.y + o.s * 1.5, o.x + 4, o.y + o.s * 2.05); ctx.stroke();
      ellipse(ctx, o.x, o.y, o.s * 0.78, o.s * 0.95); fillStroke(ctx, o.color);
      ellipse(ctx, o.x - o.s * 0.28, o.y - o.s * 0.38, o.s * 0.2, o.s * 0.34);
      ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(o.x - 6, o.y + o.s * 0.92); ctx.lineTo(o.x + 6, o.y + o.s * 0.92);
      ctx.lineTo(o.x, o.y + o.s * 1.12); ctx.closePath(); fillStroke(ctx, shade(o.color, 0.85));
      if (o.pattern) spots(ctx, o.x, o.y, o.s * 0.8, "rgba(255,255,255,.85)");
    },
    globe: function (ctx, o) {
      ctx.strokeStyle = "#8a5527"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.s * 0.95, -0.5, Math.PI * 0.85); ctx.stroke();
      circle(ctx, o.x, o.y, o.s * 0.82); fillStroke(ctx, o.color);
      ctx.fillStyle = "#7fc86e";
      ellipse(ctx, o.x - o.s * 0.34, o.y - o.s * 0.3, o.s * 0.34, o.s * 0.24); ctx.fill();
      ellipse(ctx, o.x + o.s * 0.36, o.y + o.s * 0.28, o.s * 0.3, o.s * 0.36); ctx.fill();
      ellipse(ctx, o.x + o.s * 0.42, o.y - o.s * 0.44, o.s * 0.2, o.s * 0.14); ctx.fill();
      ctx.fillStyle = "#8a5527";
      ctx.fillRect(o.x - 3, o.y + o.s * 0.82, 6, o.s * 0.3);
      rr(ctx, o.x - o.s * 0.5, o.y + o.s * 1.08, o.s, 7, 3); ctx.fill();
    },
    umbrella: function (ctx, o) {
      ctx.strokeStyle = "#4a3620"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.2); ctx.lineTo(o.x, o.y + o.s * 0.95);
      ctx.arc(o.x + o.s * 0.22, o.y + o.s * 0.95, o.s * 0.22, Math.PI, 0, true); ctx.stroke();
      ctx.beginPath();
      ctx.arc(o.x, o.y + o.s * 0.05, o.s * 1.02, Math.PI, 0);
      for (var i = 0; i < 4; i++) {
        ctx.arc(o.x + o.s * (0.76 - i * 0.51), o.y + o.s * 0.05, o.s * 0.255, 0, Math.PI, true);
      }
      ctx.closePath(); fillStroke(ctx, o.color);
      if (o.pattern) spots(ctx, o.x, o.y - o.s * 0.45, o.s * 0.85, "rgba(255,255,255,.9)");
      circle(ctx, o.x, o.y - o.s * 1.02, 4); fillStroke(ctx, "#f2b63c");
    },
    key: function (ctx, o) {
      ctx.strokeStyle = o.color; ctx.lineWidth = 7; ctx.lineCap = "round";
      circle(ctx, o.x - o.s * 0.45, o.y, o.s * 0.48);
      ctx.strokeStyle = shade(o.color, 0.9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.05, o.y); ctx.lineTo(o.x + o.s * 0.95, o.y); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(o.x + o.s * 0.62, o.y); ctx.lineTo(o.x + o.s * 0.62, o.y + o.s * 0.42);
      ctx.moveTo(o.x + o.s * 0.95, o.y); ctx.lineTo(o.x + o.s * 0.95, o.y + o.s * 0.55);
      ctx.stroke();
    },
    lantern: function (ctx, o) {
      ctx.strokeStyle = "#4a3620"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 1.25); ctx.lineTo(o.x, o.y - o.s * 0.82); ctx.stroke();
      ellipse(ctx, o.x, o.y, o.s * 0.78, o.s * 0.92); fillStroke(ctx, o.color);
      ctx.strokeStyle = "rgba(90,40,10,.4)"; ctx.lineWidth = 2.5;
      [-0.45, 0, 0.45].forEach(function (f) {
        ctx.beginPath(); ctx.ellipse(o.x, o.y, Math.abs(f) * o.s + 4, o.s * 0.9, 0, 0, Math.PI * 2); ctx.stroke();
      });
      ellipse(ctx, o.x, o.y, o.s * 0.34, o.s * 0.5);
      ctx.fillStyle = "rgba(255,226,150,.95)"; ctx.fill();
      rr(ctx, o.x - o.s * 0.34, o.y - o.s * 0.98, o.s * 0.68, o.s * 0.2, 4); fillStroke(ctx, "#8a5527");
      ctx.strokeStyle = "#c7512f"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 0.92); ctx.lineTo(o.x, o.y + o.s * 1.3); ctx.stroke();
    },
    sun: function (ctx, o) {
      ctx.strokeStyle = shade(o.color, 0.9); ctx.lineWidth = 5; ctx.lineCap = "round";
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(o.x + Math.cos(a) * o.s * 0.85, o.y + Math.sin(a) * o.s * 0.85);
        ctx.lineTo(o.x + Math.cos(a) * o.s * 1.22, o.y + Math.sin(a) * o.s * 1.22);
        ctx.stroke();
      }
      circle(ctx, o.x, o.y, o.s * 0.78); fillStroke(ctx, o.color);
      ctx.fillStyle = "#2b2118";
      circle(ctx, o.x - o.s * 0.26, o.y - o.s * 0.1, 3); ctx.fill();
      circle(ctx, o.x + o.s * 0.26, o.y - o.s * 0.1, 3); ctx.fill();
      ctx.strokeStyle = "#2b2118"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(o.x, o.y + o.s * 0.08, o.s * 0.34, 0.25, Math.PI - 0.25); ctx.stroke();
    },
    moon: function (ctx, o) {
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.s, Math.PI * 0.32, Math.PI * 1.68);
      ctx.arc(o.x + o.s * 0.48, o.y, o.s * 0.8, Math.PI * 1.55, Math.PI * 0.45, true);
      ctx.closePath(); fillStroke(ctx, o.color);
    },
    bird: function (ctx, o) {
      var dir = o.flip ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(o.x - dir * o.s * 0.7, o.y + o.s * 0.1);
      ctx.lineTo(o.x - dir * o.s * 1.35, o.y - o.s * 0.42);
      ctx.lineTo(o.x - dir * o.s * 1.2, o.y + o.s * 0.42);
      ctx.closePath(); fillStroke(ctx, shade(o.color, 0.82));
      ellipse(ctx, o.x, o.y + o.s * 0.12, o.s * 0.85, o.s * 0.62); fillStroke(ctx, o.color);
      circle(ctx, o.x + dir * o.s * 0.62, o.y - o.s * 0.42, o.s * 0.46); fillStroke(ctx, o.color);
      ctx.beginPath();
      ctx.moveTo(o.x + dir * o.s * 1.02, o.y - o.s * 0.48);
      ctx.lineTo(o.x + dir * o.s * 1.42, o.y - o.s * 0.3);
      ctx.lineTo(o.x + dir * o.s * 1.0, o.y - o.s * 0.18);
      ctx.closePath(); fillStroke(ctx, "#e8a13a");
      ellipse(ctx, o.x - dir * o.s * 0.08, o.y + o.s * 0.1, o.s * 0.48, o.s * 0.3);
      fillStroke(ctx, shade(o.color, 1.16));
      circle(ctx, o.x + dir * o.s * 0.7, o.y - o.s * 0.52, 3.2); ctx.fillStyle = "#2b2118"; ctx.fill();
      ctx.strokeStyle = "#8a5527"; ctx.lineWidth = 3;
      [-0.18, 0.22].forEach(function (f) {
        ctx.beginPath(); ctx.moveTo(o.x + f * o.s, o.y + o.s * 0.68);
        ctx.lineTo(o.x + f * o.s, o.y + o.s * 0.95); ctx.stroke();
      });
    },
    butterfly: function (ctx, o) {
      [-1, 1].forEach(function (dir) {
        ellipse(ctx, o.x + dir * o.s * 0.52, o.y - o.s * 0.34, o.s * 0.55, o.s * 0.4);
        fillStroke(ctx, o.color);
        ellipse(ctx, o.x + dir * o.s * 0.46, o.y + o.s * 0.36, o.s * 0.44, o.s * 0.32);
        fillStroke(ctx, shade(o.color, 1.18));
        circle(ctx, o.x + dir * o.s * 0.55, o.y - o.s * 0.36, o.s * 0.14);
        ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fill();
      });
      ellipse(ctx, o.x, o.y, o.s * 0.16, o.s * 0.72); fillStroke(ctx, "#2b2118");
      ctx.strokeStyle = "#2b2118"; ctx.lineWidth = 2.4;
      [-1, 1].forEach(function (dir) {
        ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.65);
        ctx.quadraticCurveTo(o.x + dir * o.s * 0.4, o.y - o.s * 1.05, o.x + dir * o.s * 0.62, o.y - o.s * 0.95);
        ctx.stroke();
      });
    },
    fish: function (ctx, o) {
      var dir = o.flip ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(o.x - dir * o.s * 0.72, o.y);
      ctx.lineTo(o.x - dir * o.s * 1.3, o.y - o.s * 0.55);
      ctx.lineTo(o.x - dir * o.s * 1.3, o.y + o.s * 0.55);
      ctx.closePath(); fillStroke(ctx, shade(o.color, 0.85));
      ellipse(ctx, o.x, o.y, o.s * 0.92, o.s * 0.58); fillStroke(ctx, o.color);
      if (o.pattern) {
        ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 5;
        [-0.3, 0.05, 0.4].forEach(function (f) {
          ctx.beginPath(); ctx.moveTo(o.x + dir * f * o.s, o.y - o.s * 0.48);
          ctx.lineTo(o.x + dir * f * o.s, o.y + o.s * 0.48); ctx.stroke();
        });
      }
      circle(ctx, o.x + dir * o.s * 0.52, o.y - o.s * 0.16, 4); ctx.fillStyle = "#2b2118"; ctx.fill();
      ctx.strokeStyle = "rgba(43,30,16,.6)"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(o.x + dir * o.s * 0.66, o.y + o.s * 0.14, o.s * 0.18, 0.4, 2.4); ctx.stroke();
      ellipse(ctx, o.x, o.y + o.s * 0.18, o.s * 0.34, o.s * 0.18);
      fillStroke(ctx, shade(o.color, 1.18));
    },
    turtle: function (ctx, o) {
      circle(ctx, o.x + o.s * 0.92, o.y + o.s * 0.08, o.s * 0.34); fillStroke(ctx, "#7fc86e");
      ellipse(ctx, o.x, o.y, o.s * 0.92, o.s * 0.66); fillStroke(ctx, o.color);
      ellipse(ctx, o.x, o.y - o.s * 0.06, o.s * 0.62, o.s * 0.44);
      fillStroke(ctx, shade(o.color, 1.18));
      if (o.pattern) spots(ctx, o.x, o.y - o.s * 0.05, o.s * 0.85, "rgba(255,248,234,.9)");
      else {
        ctx.strokeStyle = "rgba(20,60,40,.5)"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(o.x, o.y - o.s * 0.06, o.s * 0.34, o.s * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
      }
      circle(ctx, o.x + o.s * 1.02, o.y, 3.2); ctx.fillStyle = "#2b2118"; ctx.fill();
      [-0.55, 0.5].forEach(function (f) {
        ellipse(ctx, o.x + f * o.s, o.y + o.s * 0.66, o.s * 0.26, o.s * 0.14);
        fillStroke(ctx, "#7fc86e");
      });
    },
    suitcase: function (ctx, o) {
      rr(ctx, o.x - o.s * 0.95, o.y - o.s * 0.62, o.s * 1.9, o.s * 1.3, 12); fillStroke(ctx, o.color);
      ctx.strokeStyle = "#4a3620"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(o.x, o.y - o.s * 0.62, o.s * 0.34, Math.PI, 0); ctx.stroke();
      if (o.pattern) {
        ["#f2b63c", "#14635d", "#e77fa2"].forEach(function (c, i) {
          ctx.fillStyle = c;
          ctx.fillRect(o.x - o.s * 0.95, o.y - o.s * 0.34 + i * o.s * 0.42, o.s * 1.9, o.s * 0.2);
        });
      } else {
        ctx.fillStyle = "rgba(255,248,234,.5)";
        ctx.fillRect(o.x - o.s * 0.95, o.y - o.s * 0.08, o.s * 1.9, 6);
      }
      [-0.55, 0.55].forEach(function (f) {
        rr(ctx, o.x + f * o.s - 8, o.y - o.s * 0.18, 16, 20, 3); fillStroke(ctx, "#d99a26");
      });
    }
  };

  function shadow(ctx, o) {
    ellipse(ctx, o.x, o.y + o.s * 0.98, o.s * 0.85, o.s * 0.16);
    ctx.fillStyle = "rgba(43,30,16,.16)"; ctx.fill();
  }

  function drawPicture(ctx, level, objects, state) {
    ctx.clearRect(0, 0, W, H);
    backdrop(ctx, level);
    objects.forEach(function (o) {
      if (o.hidden) return;
      if (o.type !== "bunting" && o.type !== "balloon") shadow(ctx, o);
      var painter = painters[o.type];
      if (painter) painter(ctx, o);
    });
    if (state && state.dim) {
      ctx.fillStyle = "rgba(43,30,16,.55)"; ctx.fillRect(0, 0, W, H);
    }
  }

  function ring(ctx, x, y, r, color, width, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.lineWidth = width || 5; ctx.strokeStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,255,255,.85)";
    ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  window.BorrowedScene = { W: W, H: H, drawPicture: drawPicture, ring: ring, shade: shade };
})();
