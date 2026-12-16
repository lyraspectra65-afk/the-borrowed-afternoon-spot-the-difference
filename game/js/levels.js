// The Borrowed Afternoon — seven hand-placed rooms.
// Each room is drawn twice from the same object list. Picture B applies the
// room's `diffs`: a repaint, a disappearance, a resize, a slide, a flip, a
// pattern change, or an object that only exists in the second drawing.
// Coordinates live in a 560x420 picture; `s` is the object's rough radius.
(function () {
  "use strict";
  function o(type, x, y, s, color, flip, pattern) {
    return { type: type, x: x, y: y, s: s, color: color, flip: !!flip, pattern: !!pattern };
  }
  // diff kinds: color(to) hide grow shrink shift(dx,dy) flip pattern extra(object)
  function d(at, kind, label, to, dx, dy) {
    return { at: at, kind: kind, label: label, to: to, dx: dx || 0, dy: dy || 0 };
  }

  var LEVELS = [
    {
      name: "Room 1 · Sunny Bakery Window",
      note: "Warm bread, warmer light. Five things are not where the morning left them.",
      time: 90, hints: 3,
      sky: ["#ffe3ae", "#ffc98a"], wall: "#f7d9a8", floor: "#b97a45", trim: "#8a5527",
      backdrop: "arch", shelf: 292,
      objects: [
        o("lamp", 70, 92, 30, "#e8a13a"), o("bunting", 280, 58, 120, "#c7512f"),
        o("clock", 492, 88, 30, "#14635d"), o("cake", 132, 252, 42, "#e77fa2"),
        o("teapot", 268, 258, 36, "#2f7f8f"), o("cat", 408, 262, 38, "#e08a3c"),
        o("plant", 508, 248, 34, "#3d8a4f"), o("mug", 196, 268, 20, "#c7512f"),
        o("books", 340, 270, 30, "#7a4a9e"), o("flower", 58, 258, 26, "#d94f6a"),
        o("chair", 104, 352, 40, "#8a5527"), o("basket", 300, 356, 42, "#c99a4a"),
        o("hat", 452, 348, 34, "#31517d"), o("star", 200, 120, 20, "#d99a26"),
        o("balloon", 368, 128, 30, "#d94f6a")
      ],
      diffs: [
        d(3, "color", "The cake icing turned mint", "#7fc8a9"),
        d(5, "hide", "The cat slipped away"),
        d(0, "pattern", "The lamp shade grew stripes"),
        d(13, "grow", "The brass star swelled"),
        d(11, "shift", "The bread basket slid left", null, -34, 0)
      ]
    },
    {
      name: "Room 2 · Rainy Bookshop",
      note: "Rain on the glass, dust on the spines. Six small betrayals hide here.",
      time: 90, hints: 3,
      sky: ["#b9cdd6", "#7e9aa8"], wall: "#d9c6a5", floor: "#7c5a38", trim: "#5d4023",
      backdrop: "window", shelf: 300,
      objects: [
        o("lamp", 64, 96, 30, "#3d7a6e"), o("books", 150, 128, 34, "#a33b2e"),
        o("books", 268, 122, 30, "#31517d"), o("globe", 392, 126, 34, "#2f7f8f"),
        o("clock", 500, 92, 28, "#8a5527"), o("umbrella", 92, 256, 40, "#c7512f"),
        o("cat", 216, 268, 36, "#5a5a66", true), o("teapot", 330, 262, 34, "#7a4a9e"),
        o("plant", 448, 254, 34, "#2e7d4f"), o("mug", 512, 274, 18, "#d99a26"),
        o("chair", 140, 356, 42, "#6b4423"), o("basket", 286, 360, 40, "#b07f3a"),
        o("hat", 420, 352, 32, "#14635d"), o("key", 500, 356, 22, "#d99a26"),
        o("flower", 48, 356, 24, "#e77fa2"), o("star", 330, 66, 16, "#c9a227")
      ],
      diffs: [
        d(6, "flip", "The cat turned to face the door"),
        d(3, "color", "The globe's oceans went violet", "#7a4a9e"),
        d(9, "hide", "The yellow mug vanished"),
        d(5, "pattern", "The umbrella gained polka dots"),
        d(11, "shrink", "The basket shrank a size"),
        d(15, "shift", "The little star drifted right", null, 30, 6)
      ]
    },
    {
      name: "Room 3 · Greenhouse Morning",
      note: "Everything grows here — including, apparently, the differences. Seven to find.",
      time: 85, hints: 3,
      sky: ["#d8f0c2", "#9fd08a"], wall: "#e6efc8", floor: "#8a6b42", trim: "#4d7a3a",
      backdrop: "arch", shelf: 306,
      objects: [
        o("sun", 76, 80, 32, "#f2b63c"), o("bunting", 290, 52, 130, "#3d8a4f"),
        o("bird", 478, 92, 30, "#2f7f8f"), o("plant", 84, 244, 44, "#2e7d4f"),
        o("flower", 188, 258, 32, "#d94f6a"), o("teapot", 292, 264, 34, "#c7512f"),
        o("plant", 404, 240, 48, "#3d8a4f"), o("cat", 502, 268, 34, "#e8e0d0"),
        o("mug", 140, 282, 18, "#31517d"), o("books", 238, 282, 28, "#a33b2e"),
        o("basket", 352, 286, 34, "#c99a4a"), o("chair", 96, 362, 40, "#7c5a38"),
        o("hat", 252, 356, 34, "#e8c85a"), o("globe", 396, 360, 32, "#7fc8a9"),
        o("lantern", 500, 356, 30, "#e8a13a"), o("butterfly", 330, 140, 22, "#7a4a9e"),
        o("flower", 150, 150, 24, "#f2b63c")
      ],
      diffs: [
        d(2, "color", "The bird blushed pink", "#e77fa2"),
        d(15, "hide", "The butterfly fluttered off"),
        d(6, "grow", "The tall fern grew taller"),
        d(12, "flip", "The straw hat flipped its brim"),
        d(4, "pattern", "The pink flower gained spots"),
        d(13, "shift", "The small globe rolled left", null, -36, 0),
        d(8, "color", "The blue mug turned teal", "#14635d")
      ]
    },
    {
      name: "Room 4 · Night Market Stall",
      note: "Lanterns, steam, and somebody's hand in the till of reality. Eight differences.",
      time: 85, hints: 2,
      sky: ["#2c2a55", "#57406e"], wall: "#4a3560", floor: "#5d4023", trim: "#2c1e3a",
      backdrop: "stall", shelf: 298,
      objects: [
        o("lantern", 66, 92, 30, "#e8572a"), o("lantern", 168, 72, 26, "#f2b63c"),
        o("bunting", 320, 54, 120, "#e8a13a"), o("lantern", 486, 88, 30, "#d94f6a"),
        o("moon", 392, 96, 24, "#f2e3ae"), o("cake", 110, 252, 40, "#7fc8a9"),
        o("teapot", 240, 258, 36, "#e8572a"), o("basket", 362, 262, 42, "#c99a4a"),
        o("cat", 478, 266, 36, "#3a3a44"), o("mug", 176, 276, 18, "#f2b63c"),
        o("books", 300, 280, 28, "#31517d"), o("flower", 52, 272, 24, "#e77fa2"),
        o("chair", 128, 360, 40, "#6b4423"), o("hat", 272, 356, 34, "#a33b2e"),
        o("key", 404, 362, 22, "#d99a26"), o("star", 500, 360, 20, "#f2e3ae"),
        o("balloon", 330, 150, 28, "#2f7f8f")
      ],
      diffs: [
        d(4, "hide", "The moon hid behind a lantern"),
        d(0, "color", "The first lantern cooled to teal", "#2f7f8f"),
        d(8, "pattern", "The black cat grew pale stripes"),
        d(16, "shift", "The teal balloon drifted down", null, 10, 34),
        d(10, "flip", "The book stack leaned the other way"),
        d(5, "shrink", "The mint cake lost a tier"),
        d(14, "grow", "The brass key grew"),
        d(2, "color", "The bunting turned crimson", "#a33b2e")
      ]
    },
    {
      name: "Room 5 · Train Compartment",
      note: "The countryside slides past; so do nine details, if you let them.",
      time: 80, hints: 2,
      sky: ["#cfe4ee", "#8fb8c9"], wall: "#e3d3ae", floor: "#6b4a2a", trim: "#8a5527",
      backdrop: "window", shelf: 296,
      objects: [
        o("clock", 66, 84, 28, "#a33b2e"), o("lamp", 176, 88, 28, "#e8a13a"),
        o("hat", 300, 84, 32, "#31517d"), o("books", 420, 96, 32, "#14635d"),
        o("bird", 506, 84, 26, "#e08a3c"), o("suitcase", 104, 254, 44, "#a33b2e"),
        o("teapot", 238, 260, 34, "#31517d"), o("cat", 356, 266, 36, "#c9c2b4"),
        o("plant", 476, 252, 34, "#2e7d4f"), o("mug", 180, 278, 18, "#c7512f"),
        o("flower", 300, 282, 24, "#d94f6a"), o("key", 430, 282, 20, "#c9a227"),
        o("chair", 92, 362, 40, "#7c3f2a"), o("basket", 248, 360, 40, "#b07f3a"),
        o("globe", 384, 358, 32, "#2f7f8f"), o("umbrella", 500, 356, 36, "#7a4a9e"),
        o("star", 238, 150, 16, "#d99a26"), o("cake", 356, 158, 30, "#e77fa2")
      ],
      diffs: [
        d(2, "flip", "The blue hat turned around"),
        d(8, "hide", "The compartment plant vanished"),
        d(5, "pattern", "The suitcase gained travel stripes"),
        d(12, "color", "The seat cushion turned green", "#14635d"),
        d(16, "shift", "The brass star slid right", null, 34, 0),
        d(9, "grow", "The red mug grew"),
        d(14, "color", "The globe's seas went plum", "#7a4a9e"),
        d(4, "shrink", "The little bird shrank"),
        d(10, "pattern", "The flower gained a spotted heart")
      ]
    },
    {
      name: "Room 6 · Aquarium Tunnel",
      note: "Blue light, slow fish, fast eyes. Ten differences swim here.",
      time: 80, hints: 2,
      sky: ["#7fc4d8", "#2f7f9e"], wall: "#bfe0ea", floor: "#3a6b7a", trim: "#1d4a5a",
      backdrop: "arch", shelf: 310,
      objects: [
        o("fish", 84, 96, 34, "#e8873a"), o("fish", 220, 72, 26, "#e8c85a", true),
        o("turtle", 360, 92, 38, "#3d8a6e"), o("fish", 492, 84, 30, "#d94f6a"),
        o("plant", 64, 252, 44, "#2e7d6e"), o("fish", 186, 238, 36, "#31517d"),
        o("cat", 306, 268, 34, "#e8e0d0"), o("plant", 424, 248, 46, "#3d8a4f"),
        o("star", 516, 258, 24, "#e8a13a"), o("mug", 132, 282, 18, "#14635d"),
        o("books", 238, 286, 28, "#7a4a9e"), o("basket", 352, 290, 34, "#c99a4a"),
        o("chair", 104, 366, 38, "#1d4a5a"), o("hat", 252, 360, 32, "#e8c85a"),
        o("lantern", 396, 362, 30, "#e8572a"), o("key", 502, 364, 20, "#d99a26"),
        o("butterfly", 300, 160, 20, "#2f7f8f"), o("flower", 448, 164, 24, "#e77fa2")
      ],
      diffs: [
        d(1, "flip", "The yellow fish turned back"),
        d(16, "hide", "The blue butterfly was never a fish"),
        d(2, "pattern", "The turtle's shell gained spots"),
        d(5, "color", "The blue fish turned coral", "#e8572a"),
        d(8, "grow", "The starfish swelled"),
        d(12, "shift", "The chair slid toward the glass", null, 36, 0),
        d(9, "color", "The teal mug turned navy", "#22355e"),
        d(14, "shrink", "The lantern shrank"),
        d(17, "pattern", "The pink flower gained spots"),
        d(0, "shift", "The orange fish sank lower", null, 0, 30)
      ]
    },
    {
      name: "Room 7 · Clocktower Rooftop",
      note: "Dusk, pigeons, and the last of the light. Eleven differences — the afternoon's final trick.",
      time: 75, hints: 2,
      sky: ["#f2a65a", "#7a4a6e"], wall: "#c98a5a", floor: "#6b4423", trim: "#4a2e18",
      backdrop: "stall", shelf: 300,
      objects: [
        o("clock", 280, 104, 52, "#f2e3ae"), o("lantern", 70, 92, 28, "#e8572a"),
        o("bird", 150, 76, 26, "#8a8a96"), o("bird", 428, 72, 24, "#c9c2b4", true),
        o("lantern", 504, 96, 28, "#f2b63c"), o("bunting", 280, 40, 150, "#a33b2e"),
        o("cat", 96, 262, 38, "#3a3a44"), o("teapot", 216, 264, 34, "#14635d"),
        o("cake", 336, 256, 40, "#e77fa2"), o("plant", 462, 250, 40, "#2e7d4f"),
        o("mug", 158, 284, 18, "#d99a26"), o("books", 282, 284, 28, "#31517d"),
        o("flower", 404, 284, 24, "#d94f6a"), o("chair", 110, 364, 40, "#5d4023"),
        o("basket", 262, 362, 40, "#b07f3a"), o("hat", 398, 358, 32, "#7a4a9e"),
        o("key", 500, 366, 20, "#c9a227"), o("star", 180, 160, 16, "#f2e3ae"),
        o("balloon", 392, 158, 26, "#2f7f8f")
      ],
      diffs: [
        d(0, "pattern", "The clock face gained a ring of dots"),
        d(3, "hide", "One pigeon flew home"),
        d(6, "pattern", "The black cat grew pale stripes"),
        d(18, "shift", "The teal balloon drifted left", null, -38, 8),
        d(8, "color", "The pink cake turned apricot", "#f2a65a"),
        d(15, "flip", "The violet hat flipped"),
        d(10, "grow", "The golden mug grew"),
        d(1, "color", "The left lantern cooled to blue", "#31517d"),
        d(14, "shrink", "The basket shrank"),
        d(17, "shift", "The small star slid down", null, 0, 30),
        d(12, "hide", "The rooftop flower vanished")
      ]
    }
  ];

  // Picture B's object list: same room, diffs applied. Extra objects and
  // hidden ones are handled by flags so hit-testing keeps one index space.
  function changedObjects(level) {
    var list = level.objects.map(function (obj) {
      return { type: obj.type, x: obj.x, y: obj.y, s: obj.s, color: obj.color, flip: obj.flip, pattern: obj.pattern, hidden: false };
    });
    level.diffs.forEach(function (diff) {
      var target = list[diff.at];
      if (!target) return;
      if (diff.kind === "color") target.color = diff.to;
      if (diff.kind === "hide") target.hidden = true;
      if (diff.kind === "grow") target.s = Math.round(target.s * 1.38);
      if (diff.kind === "shrink") target.s = Math.round(target.s * 0.66);
      if (diff.kind === "shift") { target.x += diff.dx; target.y += diff.dy; }
      if (diff.kind === "flip") target.flip = !target.flip;
      if (diff.kind === "pattern") target.pattern = !target.pattern;
    });
    return list;
  }

  // Where a difference is clicked: midway between its two homes, generous radius.
  function diffSpots(level) {
    var changed = changedObjects(level);
    return level.diffs.map(function (diff, i) {
      var a = level.objects[diff.at], b = changed[diff.at];
      return {
        index: i, label: diff.label,
        ax: a.x, ay: a.y, bx: b.x, by: b.y,
        r: Math.max(30, Math.max(a.s, b.s) * 0.95)
      };
    });
  }

  window.BorrowedLevels = { LEVELS: LEVELS, changedObjects: changedObjects, diffSpots: diffSpots };
})();
