// 画面素材：花纹、图标、六边形、刮层和碎屑。只管画，不管流程。
var Art = (function () {
  var INK = "#0b3f33", YEL = "#ffd23f";
  var ICON = {
    R: "M4 5h10l5 3.500V11H4zM8.500 11h4v10h-4z",
    I: "M10.500 4a6.500 6.500 0 1 0 0 13a6.500 6.500 0 0 0 0-13zM15.300 15.300L21 21",
    A: "M4 20l1.200-5L16 4.200l3.800 3.800L9 18.800zM13.500 6.700l3.800 3.800",
    S: "M12 20.500C5 15.500 3 12 3 8.800C3 4.300 9.500 3 12 7.500C14.500 3 21 4.300 21 8.800C21 12 19 15.500 12 20.500z",
    E: "M6 21.500V3.500M6 4.500h13l-3.500 4.200l3.500 4.300H6",
    C: "M4 4h16v16H4zM4 9.400h16M4 14.700h16M9.500 4v16"
  };
  var WORD = { R: "动手", I: "钻研", A: "创作", S: "帮人", E: "带头", C: "理顺" };

  function icon(k) {
    return '<svg class="icon" viewBox="-6 -6 36 36" aria-hidden="true"><circle cx="12" cy="12" r="17" fill="' + INK + '"/><path d="' + ICON[k] + '" fill="none" stroke="' + YEL + '" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }
  function petals(n, turns, base, amp) {
    var d = "";
    for (var t = 0; t <= 360; t++) {
      var a = t * Math.PI / 180, r = base + amp * Math.sin(a * turns + n * .7);
      d += (t ? "L" : "M") + (250 + r * Math.cos(a)).toFixed(1) + " " + (250 + r * Math.sin(a)).toFixed(1);
    }
    return d + "Z";
  }
  var RINGS = [];
  for (var n = 0; n < 9; n++) RINGS.push(petals(n, 18, 195, 40));
  for (n = 0; n < 6; n++) RINGS.push(petals(n, 12, 105, 32));
  function rosette(cls) {
    return '<svg class="rosette ' + (cls || "") + '" viewBox="0 0 500 500" fill="none" stroke="currentColor" stroke-width="1.200" aria-hidden="true">' + RINGS.map(function (d) { return '<path d="' + d + '"/>'; }).join("") + "</svg>";
  }

  // 霍兰德六边形，顺序固定为 R I A S E C
  function points(scores, keys, cx, cy, r) {
    return keys.map(function (k, i) {
      var a = (-120 + i * 60) * Math.PI / 180, v = scores ? .08 + .92 * scores[k] / 20 : 1;
      return [cx + r * v * Math.cos(a), cy + r * v * Math.sin(a)];
    });
  }
  function poly(p) { return p.map(function (x) { return x[0].toFixed(1) + "," + x[1].toFixed(1); }).join(" "); }
  function hexagon(scores, keys, names) {
    var s = "", cx = 200, cy = 172, r = 112;
    [1, .75, .5, .25].forEach(function (m) { s += '<polygon points="' + poly(points(null, keys, cx, cy, r * m)) + '" fill="none" stroke="' + INK + '" stroke-opacity="' + (m === 1 ? 1 : .22) + '" stroke-width="' + (m === 1 ? 2.5 : 1.2) + '"/>'; });
    points(null, keys, cx, cy, r).forEach(function (p) { s += '<path d="M' + cx + " " + cy + "L" + p[0].toFixed(1) + " " + p[1].toFixed(1) + '" stroke="' + INK + '" stroke-opacity=".22" stroke-width="1.200"/>'; });
    s += '<polygon points="' + poly(points(scores, keys, cx, cy, r)) + '" fill="' + YEL + '" fill-opacity=".88" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>';
    points(null, keys, cx, cy, r + 14).forEach(function (p, i) {
      var k = keys[i], x = p[0], y = p[1], side = Math.abs(x - cx) > r * .9, at = side ? (x < cx ? "end" : "start") : "middle";
      y += side ? -4 : y < cy ? -8 : 16;
      s += '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + at + '" font-size="21" font-weight="700" fill="' + INK + '">' + names[k] + (side ? '<tspan x="' + x.toFixed(1) + '" dy="23"' : ' <tspan') + ' font-weight="900">' + scores[k] + "</tspan></text>";
    });
    return '<svg class="hex" viewBox="0 0 400 344" role="img" aria-label="兴趣分数，满分 20：' + keys.map(function (k) { return names[k] + scores[k]; }).join("，") + '">' + s + "</svg>";
  }

  // 碎屑：一块盖住全屏的画布，没有碎屑时不运行
  var sky, sg, bits = [], running = false, calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tick() {
    sg.clearRect(0, 0, sky.width, sky.height);
    bits = bits.filter(function (b) { return b.life-- > 0 && b.y < sky.height + 20; });
    bits.forEach(function (b) {
      b.vy += .32; b.x += b.vx; b.y += b.vy; b.a += b.spin;
      sg.save(); sg.translate(b.x, b.y); sg.rotate(b.a); sg.globalAlpha = Math.min(1, b.life / 18); sg.fillStyle = b.c; sg.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); sg.restore();
    });
    if (bits.length) requestAnimationFrame(tick); else { running = false; sky.remove(); sky = null; }
  }
  function shed(x, y, count, colors, power) {
    if (calm || bits.length > 260) return;
    if (!sky) { sky = document.createElement("canvas"); sky.className = "sky"; sky.setAttribute("aria-hidden", "true"); sky.width = innerWidth; sky.height = innerHeight; sg = sky.getContext("2d"); document.body.appendChild(sky); }
    for (var i = 0; i < count; i++) bits.push({ x: x + (Math.random() - .5) * 30, y: y + (Math.random() - .5) * 20, vx: (Math.random() - .5) * power, vy: -Math.random() * power * .6, a: Math.random() * 6, spin: (Math.random() - .5) * .4, w: 3 + Math.random() * 7, h: 2 + Math.random() * 3, c: colors[i % colors.length], life: 40 + Math.random() * 30 });
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  // 刮层
  var rubbed = false;
  var SILVER = ["#aeb7ba", "#8f9a9e", "#d5dbdc"];
  function coat(zone, label, done, grand) {
    var c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }), w = zone.clientWidth, h = zone.clientHeight, k = Math.min(devicePixelRatio || 1, 2), i;
    c.width = w * k; c.height = h * k; c.setAttribute("aria-hidden", "true"); g.scale(k, k);
    var m = g.createLinearGradient(0, 0, w, h);
    [[0, "#b4bdc0"], [.22, "#d9dfe0"], [.38, "#a9b3b6"], [.6, "#c9d0d2"], [.78, "#9fa9ad"], [1, "#c2cacc"]].forEach(function (s) { m.addColorStop(s[0], s[1]); });
    g.fillStyle = m; g.fillRect(0, 0, w, h);
    for (i = 0; i < w * h / 55; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,.28)" : "rgba(40,60,64,.13)"; g.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); }
    // 刮层上的细波纹
    g.strokeStyle = "rgba(11,63,51,.13)"; g.lineWidth = 1;
    for (var y = -10; y < h + 10; y += 9) { g.beginPath(); for (var x = 0; x <= w; x += 6) g.lineTo(x, y + 5 * Math.sin(x / 22 + y / 9)); g.stroke(); }
    var f = '"Job Scratch Title", ' + getComputedStyle(document.body).fontFamily; g.font = "900 30px " + f;
    var tw = g.measureText(label).width + 52;
    g.fillStyle = INK; g.beginPath(); g.roundRect(w / 2 - tw / 2, h / 2 - 28, tw, 56, 28); g.fill();
    g.fillStyle = YEL; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, w / 2, h / 2 + 1);
    zone.appendChild(c);
    var last = null, fin = false, moved = 0;
    function finish() {
      if (fin) return; fin = rubbed = true; c.classList.add("gone"); setTimeout(function () { c.remove(); }, 500);
      if (grand) { var b = zone.getBoundingClientRect(); shed(b.left + b.width / 2, b.top + b.height / 2, 90, [YEL, INK, "#fff", "#e98aa1"], 22); }
      done();
    }
    function pt(e) { var b = c.getBoundingClientRect(); return [(e.clientX - b.left) * w / b.width, (e.clientY - b.top) * h / b.height]; }
    function rub(e) {
      var p = pt(e), dx = p[0] - last[0], dy = p[1] - last[1], len = Math.hypot(dx, dy), n = Math.max(1, Math.ceil(len / 7));
      g.globalCompositeOperation = "destination-out"; g.strokeStyle = g.fillStyle = "#000"; g.lineWidth = 34; g.lineCap = "round";
      g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0] + .1, p[1]); g.stroke();
      // 毛边
      for (var i = 0; i <= n; i++) for (var j = 0; j < 3; j++) { g.beginPath(); g.arc(last[0] + dx * i / n + (Math.random() - .5) * 42, last[1] + dy * i / n + (Math.random() - .5) * 42, 2 + Math.random() * 5, 0, 7); g.fill(); }
      moved += len; if (moved > 14) { moved = 0; shed(e.clientX, e.clientY, 4, SILVER, 6); }
      last = p;
    }
    function check() {
      if (!last) return; last = null;
      var d = g.getImageData(0, 0, c.width, c.height).data, clear = 0, n = 0;
      for (var i = 3; i < d.length; i += 160) { n++; if (d[i] < 40) clear++; }
      if (clear / n > .42) finish();
    }
    c.addEventListener("pointerdown", function (e) { rubbed = true; last = pt(e); try { c.setPointerCapture(e.pointerId); } catch (x) {} rub(e); });
    c.addEventListener("pointermove", function (e) { if (last) rub(e); });
    c.addEventListener("pointerup", check); c.addEventListener("pointercancel", check);
    return finish;
  }

  var stamp = '<svg class="stamp" viewBox="0 0 160 160" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="80" cy="80" r="74" stroke-width="5"/><circle cx="80" cy="80" r="64" stroke-width="2"/></g><g fill="currentColor" text-anchor="middle" font-weight="900"><text x="80" y="95" font-size="42">已兑奖</text><text x="80" y="50" font-size="18">职业刮刮乐</text><text x="80" y="126" font-size="18">祝你上岸</text></g></svg>';
  return { touched: function () { return rubbed; }, icon: icon, rosette: rosette, hexagon: hexagon, coat: coat, stamp: stamp, WORD: WORD, RINGS: RINGS, points: points };
})();
