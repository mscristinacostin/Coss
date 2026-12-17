(function () {
  'use strict';
  var D = window.ADVENT, TEAM = D.team;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY = 'advent-opened-v2'; // v2: every visitor starts with all doors closed
  var $ = function (id) { return document.getElementById(id); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  /* ================= helpers ================= */
  function el(parent, cls, css, html) {
    var e = document.createElement('div');
    if (cls) e.className = cls;
    if (css) e.style.cssText = css;
    if (html) e.innerHTML = html;
    parent.appendChild(e);
    return e;
  }
  // flat plane anchored at its bottom centre, x right, y up, z towards the viewer
  function plane(parent, o) {
    var css = 'width:' + o.w + 'px;height:' + o.h + 'px;left:' + (-o.w / 2) + 'px;top:' + (-o.h) + 'px;' +
      'transform:translate3d(' + (o.x || 0) + 'px,' + (-(o.y || 0)) + 'px,' + (o.z || 0) + 'px) rotateY(' + (o.ry || 0) + 'deg) rotateX(' + (o.rx || 0) + 'deg);' + (o.css || '');
    var e = el(parent, 'p3 ' + (o.cls || ''), css);
    if (o.tip) { e.dataset.tip = o.tip; e.classList.add('hot'); }
    if (o.say) e.dataset.say = o.say;
    if (o.act) e.dataset.act = o.act;
    return e;
  }
  // box with six faces, anchored at its bottom centre
  function box(parent, o) {
    var c = o.c || '#8a5a33', w = o.w, h = o.h, d = o.d;
    var b = plane(parent, { w: w, h: h, x: o.x, y: o.y, z: o.z, ry: o.ry, cls: 'bx ' + (o.cls || ''), tip: o.tip, say: o.say, act: o.act });
    el(b, 'f sh fr', 'width:100%;height:100%;transform:translateZ(' + d / 2 + 'px);' + (o.front || 'background:' + c));
    el(b, 'f sh bk', 'width:100%;height:100%;transform:rotateY(180deg) translateZ(' + d / 2 + 'px);background:' + c);
    el(b, 'f sh lf', 'width:' + d + 'px;height:100%;left:' + (-d / 2) + 'px;transform:rotateY(-90deg);background:' + c);
    el(b, 'f sh rt', 'width:' + d + 'px;height:100%;left:' + (w - d / 2) + 'px;transform:rotateY(90deg);background:' + c);
    el(b, 'f sh tp', 'width:' + w + 'px;height:' + d + 'px;top:' + (-d / 2) + 'px;transform:rotateX(90deg);' + (o.top || 'background:' + c));
    return b;
  }
  function bb(parent, cls, x, y, z, extra) { // billboard at world position
    return el(parent, 'bb ' + cls, '--x:' + x + 'px;--y:' + (-y) + 'px;--z:' + z + 'px;' + (extra || ''));
  }

  /* ================= 3D OFFICE ================= */
  var stage = $('stage'), world = $('world');
  var COLORS = ['#ff4d4d', '#ffd45a', '#5ac8ff', '#ffffff', '#7dff9a'];
  var TREE = { x: -190, z: -150 };

  function buildScene() {
    var floor = el(world, 'p3 floor sh', 'width:760px;height:640px;left:-380px;top:-320px;transform:rotateX(90deg)');
    el(floor, 'rug');

    // back wall
    var back = plane(world, { w: 760, h: 420, z: -320, cls: 'wall sh' });
    el(back, 'neon', '', 'Merry Christmas');
    var gar = el(back, 'garland');
    for (var i = 0; i < 20; i++) {
      var t = (i % 5) / 4;
      el(gar, '', 'left:' + (i * 38 + 12) + 'px;top:' + (8 + 22 * Math.sin(Math.PI * t)) + 'px;--c:' + COLORS[i % 5] + ';--dl:' + (i % 7) * .2 + 's');
    }
    el(back, 'frame hot', 'left:60px;top:118px;width:230px;height:140px;background-image:url(img/office/team.jpg)').dataset.act = 'team';
    el(back, 'frame hot', 'left:330px;top:150px;width:110px;height:80px;background-image:url(img/office/hq.jpg)').dataset.say = 'Our headquarters: 300 W Somerdale Rd, Voorhees Township, NJ.';
    el(back, 'frame hot', 'left:600px;top:118px;width:120px;height:86px;background-image:url(img/office/s34.jpg)').dataset.act = 'team';
    el(back, 'frame hot', 'left:600px;top:228px;width:120px;height:86px;background-image:url(img/office/s35.jpg)').dataset.say = 'Field crews: safety first, always.';

    // left wall with window (local x = 0 is at the front)
    var left = plane(world, { w: 640, h: 420, x: -380, ry: 90, cls: 'wall side sh' });
    var win = el(left, 'window', 'left:270px;top:80px;width:200px;height:240px');
    el(win, 'moon'); el(win, 'sleigh');
    for (i = 0; i < 16; i++) el(win, 'wflake', 'left:' + rnd(0, 190) + 'px;animation-duration:' + rnd(4, 9) + 's;animation-delay:-' + rnd(0, 8) + 's');
    el(left, 'sill', 'left:255px;top:320px;width:230px;height:12px');
    el(left, 'curtain', 'left:236px;height:260px');
    el(left, 'curtain', 'left:474px;height:260px');
    for (i = 0; i < 14; i++) el(left, 'garland', 'height:0').appendChild(Object.assign(document.createElement('i'), { style: 'left:' + (255 + i * 17) + 'px;top:66px;--c:' + COLORS[i % 5] + ';--dl:' + (i % 6) * .2 + 's' }));

    // right wall (local x = 0 is at the back)
    var right = plane(world, { w: 640, h: 420, x: 380, ry: -90, cls: 'wall side sh' });
    var wb = el(right, 'board hot', 'left:90px;top:70px;width:250px;height:190px', '<b>Seven divisions, one team</b>Wireline · Wireless<br>Power Delivery · Fulfillment<br>Water · Renewable Energy<br>Data Centers<br><em>Merry Christmas to every crew</em>');
    wb.dataset.act = 'divisions';
    var plate = el(right, 'plate hot', 'left:470px;top:140px');
    plate.appendChild(document.createElement('span'));
    el(plate, 'psign', '', 'POWER');
    plate.dataset.act = 'power';
    plate.dataset.tip = 'Flip the switch';

    // desks, monitors, chairs
    var wood = 'background:linear-gradient(#5d3d22,#4a2f1a)';
    [[70, 170, ['s10', 's28']], [255, 150, ['s20', 's26']]].forEach(function (d) {
      box(world, { w: d[1], h: 62, d: 78, x: d[0], z: -268, c: '#5d3d22', top: 'background:linear-gradient(#c28b52,#a8733e)', front: wood, cls: 'hot', tip: 'The office: engineering, PMO and operations together' });
      box(world, { w: 44, h: 28, d: 44, x: d[0], z: -190, c: '#c0392b', cls: 'chair' });
      box(world, { w: 44, h: 50, d: 8, x: d[0], y: 28, z: -212, c: '#a52f23' });
      d[2].forEach(function (img, k) {
        var mx = d[0] + (k ? 42 : -42);
        box(world, { w: 12, h: 22, d: 8, x: mx, y: 62, z: -276, c: '#222' });
        plane(world, { w: 78, h: 50, x: mx, y: 82, z: -272, cls: 'screen sh hot', css: 'background-image:url(img/office/' + img + '.jpg);backface-visibility:hidden', tip: 'Engineering & operations', say: 'Engineering: 100+ projects initiated, with custom software to track every build.' });
      });
    });

    // server rack (data centers)
    box(world, { w: 46, h: 140, d: 46, x: -335, z: -275, c: '#1b2430', cls: 'rack', tip: 'Data Centers', say: 'Data Centers: critical services for the digital infrastructure of tomorrow.' });
    for (i = 0; i < 7; i++) plane(world, { w: 36, h: 4, x: -335, y: 14 + i * 17, z: -251, cls: 'led', css: '--dl:' + (i * .17) + 's' });

    // mini wireless tower, crossed planes
    var lat = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 70 200'><path d='M35 6L8 196M35 6L62 196M14 150H56M20 110H50M26 70H44M35 6v-6' stroke='white' stroke-width='3' fill='none'/><path d='M14 150L56 110M56 150L14 110M20 110L50 70M50 110L20 70' stroke='orange' stroke-width='2' fill='none'/><rect x='28' y='40' width='14' height='24' fill='lightgray'/></svg>\") center/contain no-repeat";
    [0, 90].forEach(function (a) { plane(world, { w: 70, h: 200, x: -300, z: 120, ry: a, cls: 'hot', css: 'background:' + lat, tip: 'Wireless', say: 'Wireless: 453 sites and 200+ DAS and small cells installed.' }); });
    bb(world, 'bulb', -300, 204, 120, '--c:#ff3b3b;width:14px;height:14px;left:-7px;top:-7px;box-shadow:0 0 12px 5px #ff3b3b;opacity:1');

    // utility pole + string of lights to the tree
    var P = { x: 335, z: 20 };
    box(world, { w: 14, h: 360, d: 14, x: P.x, z: P.z, c: '#6b4a2c', cls: 'pole', tip: 'Power Delivery', say: 'Power Delivery: uninterrupted power fuels growth. 56,000+ poles installed.' });
    box(world, { w: 110, h: 8, d: 8, x: P.x - 8, y: 330, z: P.z, ry: 90, c: '#5a3d22', cls: 'pole', tip: 'Power Delivery', say: 'Power Delivery: uninterrupted power fuels growth. 56,000+ poles installed.' });
    box(world, { w: 24, h: 34, d: 24, x: P.x - 20, y: 250, z: P.z, c: '#8a96a3', cls: 'pole', tip: 'Power Delivery', say: 'Power Delivery: from generation to distribution.' });
    var N = 18, sx = P.x, sy = 342, sz = P.z, ex = TREE.x, ey = 282, ez = TREE.z;
    for (i = 0; i <= N; i++) {
      var u = i / N;
      bb(world, 'bulb', sx + (ex - sx) * u, sy + (ey - sy) * u - 70 * Math.sin(Math.PI * u), sz + (ez - sz) * u, '--c:' + COLORS[i % 5] + ';--dl:' + (i % 8) * .2 + 's');
    }

    // christmas tree
    var tree = el(world, '', ''), tt = tree;
    box(tree, { w: 22, h: 44, d: 22, x: TREE.x, z: TREE.z, c: '#5a3d22' });
    var tiers = [{ r: 105, h: 125, y: 34 }, { r: 82, h: 112, y: 108 }, { r: 58, h: 100, y: 180 }];
    tiers.forEach(function (T, ti) {
      for (var k = 0; k < 6; k++) plane(tree, { w: T.r * 2, h: T.h, x: TREE.x, y: T.y, z: TREE.z, ry: k * 30, cls: 'tier sh', css: 'backface-visibility:visible' });
      for (var j = 0; j < 11; j++) {
        var uu = (j + .6) / 11.4, ang = j * 2.4 + ti, rr = T.r * (1 - uu) * .92;
        bb(tree, 'bulb', TREE.x + Math.cos(ang) * rr, T.y + uu * T.h * .92, TREE.z + Math.sin(ang) * rr, '--c:' + COLORS[(j + ti) % 5] + ';--dl:' + (j % 6) * .25 + 's');
      }
      for (j = 0; j < 4; j++) {
        uu = .2 + j * .18; ang = j * 1.6 + ti * 2; rr = T.r * (1 - uu) * .95;
        var o = bb(tree, '', TREE.x + Math.cos(ang) * rr, T.y + uu * T.h, TREE.z + Math.sin(ang) * rr);
        el(o, 'orn', '--c:' + ['#c0392b', '#f5a623', '#2f7fd6', '#e8e8e8'][(j + ti) % 4]);
        o.dataset.orn = 1; o.setAttribute('role', 'button'); o.setAttribute('aria-label', 'Tree ornament'); o.dataset.tip = 'Click me';
      }
    });
    bb(tree, 'halo', TREE.x, 296, TREE.z);
    [0, 90].forEach(function (a) { plane(tree, { w: 48, h: 48, x: TREE.x, y: 272, z: TREE.z, ry: a, cls: 'star3', tip: 'The star', say: 'Merry Christmas from the whole Utilities One team!' }); });

    // presents
    [[-110, -70, 38, '#c0392b', '#f5c24b'], [-70, -100, 30, '#1f6b4a', '#f4f7fb'], [-255, -75, 34, '#2f7fd6', '#f5a623'], [-150, -30, 26, '#f5a623', '#c0392b'], [-232, -15, 24, '#f4f7fb', '#c0392b']].forEach(function (p) {
      var rib = 'linear-gradient(90deg,transparent 42%,' + p[4] + ' 42% 58%,transparent 58%),' + p[3];
      box(world, { w: p[2], h: p[2] * .8, d: p[2], x: p[0], z: p[1], c: p[3], front: 'background:' + rib, top: 'background:linear-gradient(90deg,transparent 42%,' + p[4] + ' 42% 58%,transparent 58%),linear-gradient(0deg,transparent 42%,' + p[4] + ' 42% 58%,transparent 58%),' + p[3], cls: 'present hot', tip: 'A present for you' });
    });
  }
  buildScene();

  function buildExtras() {
    var SM = 'radial-gradient(circle at 35% 30%,#fff,#dfe9f5 55%,#9db6d2)';
    var hoho = 'Ho ho ho! The snowman says thank you.';
    function part(x, y, z, css, say, tip, cls) { // flat billboard piece, centred on its point
      var b = bb(world, '', x, y, z);
      if (say) { b.dataset.say = say; b.dataset.tip = tip; b.dataset.snow = 1; }
      return el(b, 'sm-in ' + (cls || ''), 'position:absolute;' + css);
    }
    var S = { x: 215, z: 150 };
    part(S.x, 28, S.z, 'left:-28px;top:-28px;width:56px;height:56px;border-radius:50%;background:' + SM, hoho, 'Snowman');
    part(S.x, 72, S.z, 'left:-21px;top:-21px;width:42px;height:42px;border-radius:50%;background:' + SM, hoho, 'Snowman');
    part(S.x, 106, S.z, 'left:-16px;top:-16px;width:32px;height:32px;border-radius:50%;background:' + SM, hoho, 'Snowman');
    part(S.x, 82, S.z, 'left:-22px;top:-4px;width:44px;height:9px;border-radius:5px;background:#c0392b', hoho, 'Snowman');
    part(S.x, 124, S.z, 'left:-19px;top:-3px;width:38px;height:6px;background:#1b2430;border-radius:2px');
    part(S.x, 136, S.z, 'left:-11px;top:-12px;width:22px;height:24px;background:#1b2430;border-radius:3px');
    part(S.x - 6, 110, S.z, 'left:-2px;top:-2px;width:4px;height:4px;border-radius:50%;background:#111');
    part(S.x + 6, 110, S.z, 'left:-2px;top:-2px;width:4px;height:4px;border-radius:50%;background:#111');
    part(S.x + 12, 105, S.z, 'left:-1px;top:-2px;width:14px;height:5px;background:#f5a623;border-radius:0 5px 5px 0');
    [60, 72].forEach(function (y) { part(S.x, y, S.z, 'left:-2px;top:-2px;width:5px;height:5px;border-radius:50%;background:#222'); });
    part(S.x - 17, 76, S.z, 'left:-30px;top:-1.5px;width:32px;height:3px;background:#5a3d22;transform-origin:100% 50%;transform:rotate(25deg)');
    part(S.x + 17, 76, S.z, 'left:0;top:-1.5px;width:32px;height:3px;background:#5a3d22;transform-origin:0 50%;transform:rotate(-25deg)', null, null, 'arm');

    // candy canes
    [[-118, -196], [-98, -188], [-285, -150]].forEach(function (p) {
      var c = bb(world, '', p[0], 0, p[1]);
      c.dataset.say = 'Sweet! A candy cane for every crew.'; c.dataset.tip = 'Candy cane';
      el(c, 'sm-in', 'position:absolute;left:-3.5px;top:-46px;width:7px;height:46px;background:repeating-linear-gradient(45deg,#c0392b 0 5px,#fff 5px 10px)');
      el(c, 'sm-in', 'position:absolute;left:-3.5px;top:-56px;width:20px;height:14px;border:7px solid #c0392b;border-bottom:0;border-radius:12px 12px 0 0');
    });

    // wreath on the back wall
    var back = world.querySelector('.wall');
    var wr = el(back, 'wreath hot', 'left:482px;top:118px;width:92px;height:92px');
    wr.dataset.say = 'A wreath for the door: you made this place feel like home.'; wr.dataset.tip = 'Wreath';
    for (var i = 0; i < 9; i++) el(wr, '', 'position:absolute;width:9px;height:9px;border-radius:50%;background:' + COLORS[i % 5] + ';left:' + (41 + 36 * Math.cos(i * .7)) + 'px;top:' + (41 + 36 * Math.sin(i * .7)) + 'px');
    el(wr, '', 'position:absolute;left:30px;top:68px;width:32px;height:18px;background:#c0392b;clip-path:polygon(0 0,50% 40%,100% 0,100% 100%,50% 60%,0 100%)');

    // hanging snowflakes, slowly spinning in 3D
    [[60, 322, -120], [236, 300, -110], [-20, 345, -215]].forEach(function (p, k) {
      plane(world, { w: 2, h: 420 - p[1] - 40, x: p[0], y: p[1] + 40, z: p[2], css: 'background:rgba(255,255,255,.55)' });
      var s = plane(world, { w: 40, h: 40, x: p[0], y: p[1], z: p[2], tip: 'Snowflake', say: 'No two snowflakes are alike, and neither is any member of this team.' });
      var sp = el(s, 'spin3d', 'animation-duration:' + (7 + k * 2.5) + 's');
      [0, 90].forEach(function (a) { el(sp, 'flake3', 'transform:rotateY(' + a + 'deg)'); });
    });

    // gingerbread house
    var G = { x: 120, z: -95 };
    box(world, { w: 62, h: 40, d: 50, x: G.x, z: G.z, c: '#b8733a', cls: 'hot',
      front: 'background:radial-gradient(circle at 25% 40%,#ffe9a8 0 6px,transparent 7px),linear-gradient(90deg,transparent 56%,#6b3a1a 56% 82%,transparent 82%) 0 100%/100% 26px no-repeat,#b8733a',
      tip: 'Gingerbread house', say: 'Baked with love, just like the work you do.' });
    [0, 90].forEach(function (a) { plane(world, { w: 76, h: 36, x: G.x, y: 40, z: G.z, ry: a, cls: 'roofp hot', tip: 'Gingerbread house', say: 'Baked with love, just like the work you do.' }); });
    [[-20, 14], [20, 20]].forEach(function (g, k) { part(G.x + g[0], 5, G.z + 26, 'left:-4px;top:-4px;width:8px;height:8px;border-radius:50% 50% 2px 2px;background:' + COLORS[k]); });

    // santa hat on the server rack
    box(world, { w: 50, h: 10, d: 50, x: -335, y: 140, z: -275, c: '#f4f7fb' });
    [0, 90].forEach(function (a) { plane(world, { w: 46, h: 46, x: -335, y: 150, z: -275, ry: a, cls: 'hatp hot', tip: 'Data Centers', say: 'Data Centers: critical services for the digital infrastructure of tomorrow.' }); });
    part(-335, 198, -275, 'left:-8px;top:-8px;width:16px;height:16px;border-radius:50%;background:#fff');
  }
  buildExtras();

  /* ---- camera: drag, inertia, zoom, keys ---- */
  var view = { rx: 22, ry: -28, z: 1, vy: 0, touched: false };
  var drag = null, moved = false;
  function base() { return Math.min(.9, stage.clientWidth / (stage.clientWidth < 700 ? 780 : 940)); }
  function applyView() {
    world.style.setProperty('--rx', view.rx + 'deg');
    world.style.setProperty('--ry', view.ry + 'deg');
    world.style.setProperty('--z', (base() * view.z).toFixed(3));
  }
  function touch() { if (!view.touched) { view.touched = true; $('hint').style.opacity = 0; } }
  stage.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.stage-ui') || e.button > 0) return;
    drag = { x: e.clientX, y: e.clientY, t: e.pointerType }; moved = false; view.vy = 0;
  });
  window.addEventListener('pointermove', function (e) {
    mx = e.clientX; my = e.clientY;
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
    moved = true; touch(); stage.classList.add('drag');
    view.ry = Math.max(-80, Math.min(80, view.ry + dx * .4)); view.vy = dx * .4;
    if (drag.t !== 'touch') view.rx = Math.max(6, Math.min(50, view.rx + dy * .25));
    drag.x = e.clientX; drag.y = e.clientY;
    applyView();
  });
  function endDrag() { drag = null; stage.classList.remove('drag'); setTimeout(function () { moved = false; }, 0); }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  stage.setAttribute('tabindex', '0');
  stage.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'ArrowLeft') view.ry = Math.max(-80, view.ry - 8); else if (k === 'ArrowRight') view.ry = Math.min(80, view.ry + 8);
    else if (k === 'ArrowUp') view.rx = Math.min(50, view.rx + 4); else if (k === 'ArrowDown') view.rx = Math.max(6, view.rx - 4);
    else return;
    e.preventDefault(); touch(); applyView();
  });
  function nudge(d) { touch(); view.ry = Math.max(-80, Math.min(80, view.ry + d)); applyView(); }
  $('rot-l').onclick = function () { nudge(-25); };
  $('rot-r').onclick = function () { nudge(25); };
  $('zoom-in').onclick = function () { touch(); view.z = Math.min(1.6, view.z + .15); applyView(); };
  $('zoom-out').onclick = function () { touch(); view.z = Math.max(.6, view.z - .15); applyView(); };
  $('reset').onclick = function () { touch(); view.rx = 22; view.ry = -28; view.z = 1; applyView(); };
  window.addEventListener('resize', applyView);
  var t0 = performance.now();
  (function loop(t) {
    if (!reduce) {
      if (Math.abs(view.vy) > .02 && !drag) { view.ry = Math.max(-80, Math.min(80, view.ry + view.vy)); view.vy *= .94; applyView(); }
      else if (!view.touched) { view.ry = -28 + Math.sin((t - t0) / 2600) * 16; view.rx = 22 + Math.sin((t - t0) / 3800) * 3; applyView(); }
    }
    requestAnimationFrame(loop);
  })(t0);
  applyView();

  /* ---- power switch, tooltips, clicks ---- */
  function setPower(on) {
    stage.classList.toggle('off', !on); stage.classList.toggle('on', on);
    $('power').setAttribute('aria-pressed', on);
    $('power-label').textContent = on ? 'Lights on' : 'Flip the switch';
    document.body.classList.toggle('lit', on);
    if (on) {
      var r = stage.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * .55, 40, ['#ffd45a', '#fff2a8', '#ff9f43']);
      say('Lights on! Thank you for keeping the real ones on, too.');
    }
  }
  $('power').onclick = function () { setPower(!stage.classList.contains('on')); };
  var toast = $('toast'), toastT;
  function say(msg) {
    toast.textContent = msg; toast.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('show'); }, 3600);
  }
  var tip = $('tip');
  stage.addEventListener('pointermove', function (e) {
    var h = e.target.closest('[data-tip]');
    if (h && !drag) { tip.hidden = false; tip.textContent = h.dataset.tip; tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; }
    else tip.hidden = true;
  });
  stage.addEventListener('pointerleave', function () { tip.hidden = true; });
  stage.addEventListener('click', function (e) {
    if (moved || e.target.closest('.stage-ui')) return;
    var o = e.target.closest('[data-orn]');
    var h = e.target.closest('[data-say],[data-act],.present');
    if (o) {
      var oi = o.firstChild; oi.classList.remove('pop'); void oi.offsetWidth; oi.classList.add('pop');
      var b = o.getBoundingClientRect();
      burst(b.left + b.width / 2, b.top + b.height / 2, 14, ['#ffd45a', '#fff', '#ff6b6b']);
      say(D.thanks[Math.floor(Math.random() * D.thanks.length)]);
    } else if (h) {
      var a = h.dataset.act;
      if (a === 'power') setPower(!stage.classList.contains('on'));
      else if (a === 'team') { say('Meet the team: every door has one of these faces.'); $('team').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
      else if (a === 'divisions') $('divisions').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      else if (h.dataset.snow) { world.classList.add('hop'); setTimeout(function () { world.classList.remove('hop'); }, 1500); say(h.dataset.say); var sb = h.getBoundingClientRect(); burst(sb.left, sb.top, 12, ['#fff', '#cfe3ff']); }
      else if (h.classList.contains('present')) { h.classList.add('pop'); setTimeout(function () { h.classList.remove('pop'); }, 900); var r = h.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 36, ['#c0392b', '#f5c24b', '#2f7fd6', '#1f6b4a', '#fff']); say('A little gift: thank you for everything you do.'); }
      else say(h.dataset.say);
    }
  });

  /* ================= confetti + snow ================= */
  var fx = $('fx');
  function burst(x, y, n, colors) {
    if (reduce || !fx.animate) return;
    for (var i = 0; i < n; i++) {
      var b = el(fx, 'fx-bit', 'background:' + colors[i % colors.length]);
      var vx = rnd(-220, 220), vy = rnd(-320, -80), r = rnd(-540, 540);
      b.animate([
        { transform: 'translate(' + x + 'px,' + y + 'px) rotate(0)', opacity: 1 },
        { transform: 'translate(' + (x + vx * .6) + 'px,' + (y + vy) + 'px) rotate(' + r / 2 + 'deg)', opacity: 1, offset: .4 },
        { transform: 'translate(' + (x + vx) + 'px,' + (y + 260) + 'px) rotate(' + r + 'deg)', opacity: 0 }
      ], { duration: rnd(1000, 1700), easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = function (ev) { ev.target.effect.target.remove(); };
    }
  }
  var cv = $('snow'), ctx = cv.getContext('2d'), flakes = [], W = 0, H = 0, mx = -999, my = -999, wind = 0, storm = false;
  function sizeSnow() {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    var n = Math.min(140, Math.round(W / 9)) * (storm ? 3 : 1);
    while (flakes.length < n) flakes.push({ x: rnd(0, W), y: rnd(0, H), r: rnd(1, 3.4), s: rnd(.4, 1.4), p: rnd(0, 6) });
    flakes.length = n;
  }
  if (!reduce) {
    sizeSnow(); window.addEventListener('resize', sizeSnow);
    (function snow() {
      ctx.clearRect(0, 0, W, H);
      wind += ((mx > 0 ? (mx / W - .5) * 1.6 : 0) + (storm ? Math.sin(performance.now() / 1400) * 1.2 : 0) - wind) * .03;
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i], dx = f.x - mx, dy = f.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 8000) { var d = Math.sqrt(d2) || 1; f.x += dx / d * 2.2; f.y += dy / d * 2.2; }
        f.y += f.s * (1 + f.r / 3) * (storm ? 1.9 : 1); f.p += .02; f.x += wind * f.r + Math.sin(f.p) * .4;
        if (f.y > H + 6) { f.y = -6; f.x = rnd(0, W); }
        if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(snow);
    })();
  }

  $('storm').onclick = function () { storm = !storm; this.setAttribute('aria-pressed', storm); if (!reduce) sizeSnow(); say(storm ? 'Snow storm! Move your mouse to steer the wind.' : 'The snow calms down.'); };

  /* ================= CALENDAR ================= */
  var qd = parseInt(new URLSearchParams(location.search).get('day'), 10);
  function today() {
    if (qd >= 1) return Math.min(24, qd);
    var n = new Date();
    return n.getMonth() === 11 ? Math.min(24, n.getDate()) : 0;
  }
  var opened = {}, current = 0;
  try { opened = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(opened)); } catch (e) {} }
  function unlocked() { return 24; } // every door can be opened at any time

  var bento = $('bento'), tiles = [], tg = $('team-grid'), cards = [];
  TEAM.forEach(function (p, i) {
    var n = i + 1, icon = D.areas[p.a][0];
    var t = document.createElement('button');
    t.type = 'button'; t.dataset.day = n;
    t.className = 'tile th' + (i % 6) + (n === 13 ? ' big' : n === 24 ? ' wide' : '');
    t.style.setProperty('--img', 'url(img/doors/d' + n + '.jpg)');
    t.innerHTML = '<span class="tilt"><span class="room"><span class="who"><img data-src="img/team/' + p.p + '.jpg" alt=""><strong>' + p.n + '</strong></span></span>' +
      '<span class="front"><span class="medal"><span class="num">' + n + '</span></span><span class="knob"></span></span></span>';
    bento.appendChild(t); tiles.push(t);
    var c = document.createElement('button');
    c.type = 'button'; c.className = 'pcard'; c.dataset.day = n;
    c.innerHTML = '<img alt="" width="300" height="410"><span class="dec">Dec ' + n + '</span><span class="cap"><strong></strong><span></span></span>';
    tg.appendChild(c); cards.push(c);
  });

  // team cards stay a mystery until their door has been opened
  function updateCard(i, op) {
    var c = cards[i], im = c.querySelector('img'), st = c.querySelector('strong'), sp = c.querySelector('.cap span'), p = TEAM[i];
    c.classList.toggle('mystery', !op);
    if (op) {
      if (!im.getAttribute('src')) im.src = 'img/team/' + p.p + '.jpg';
      im.alt = p.n; st.textContent = p.n; sp.textContent = p.r;
      c.setAttribute('aria-label', p.n + ', ' + p.r + '. Read message');
    } else {
      im.removeAttribute('src'); im.alt = ''; st.textContent = 'Door ' + (i + 1); sp.textContent = 'Open the door to reveal';
      c.setAttribute('aria-label', 'Door ' + (i + 1) + ', a mystery. Open it');
    }
  }
  function render() {
    var u = unlocked(), t = today(), count = 0;
    tiles.forEach(function (tile, i) {
      var n = i + 1, lock = n > u, op = !!opened[n] && !lock;
      if (op) { count++; var wi = tile.querySelector('.who img'); if (!wi.getAttribute('src')) wi.src = wi.dataset.src; }
      tile.classList.toggle('locked', lock); tile.classList.toggle('open', op); tile.classList.toggle('today', n === t && !op);
      tile.setAttribute('aria-label', lock ? 'Door ' + n + ', locked until December ' + n : op ? 'Door ' + n + ', ' + TEAM[i].n + '. Read message' : 'Door ' + n + ', open it');
      updateCard(i, op);
    });
    $('opened-count').textContent = count + ' of 24 doors opened';
    $('avail-count').textContent = 'Every door is open, any day';
    $('bar-fill').style.width = Math.round(count / 24 * 100) + '%';
    $('today-label').textContent = t > 0 ? 'Today is December ' + t + '. Door ' + t + ' is today\u2019s, but every door is open.' : 'Every door is open, any day.';
    $('dlg-prev').disabled = current <= 1; $('dlg-next').disabled = current >= u || !current;
  }

  var dlg = $('dlg');
  function showDialog(n) {
    var p = TEAM[n - 1], a = D.areas[p.a];
    current = n;
    $('dlg-img').src = 'img/team/' + p.p + '.jpg'; $('dlg-img').alt = p.n;
    $('dlg-day').textContent = 'Dec ' + n;
    $('dlg-icon').setAttribute('href', '#i-' + a[0]); $('dlg-area').textContent = a[1];
    $('dlg-title').textContent = p.n; $('dlg-role').textContent = p.r;
    $('dlg-msg').textContent = p.m; $('dlg-fact').textContent = D.facts[n - 1];
    render();
    if (!dlg.open) dlg.showModal();
  }
  function openDoor(n, dialog) {
    var tile = tiles[n - 1];
    if (!opened[n]) {
      opened[n] = true; save(); render();
      var r = tile.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 34, ['#f5a623', '#c0392b', '#fff', '#2f9164', '#5ac8ff']);
    }
    if (dialog) setTimeout(function () { showDialog(n); }, reduce ? 0 : 750);
  }
  function tryOpen(n, tile) {
    if (n > unlocked()) {
      tile.classList.remove('shake'); void tile.offsetWidth; tile.classList.add('shake');
      say('Door ' + n + ' opens on December ' + n + '. Some things are worth waiting for.');
      return;
    }
    if (opened[n]) showDialog(n); else openDoor(n, true);
  }
  tiles.forEach(function (t) { t.addEventListener('click', function () { tryOpen(+t.dataset.day, t); }); });
  cards.forEach(function (c) { c.addEventListener('click', function () { tryOpen(+c.dataset.day, c); }); });
  $('close-all').onclick = function () { opened = {}; save(); current = 0; render(); say('All the doors are closed again.'); };
  $('random').onclick = function () {
    var left = [], n;
    for (var i = 1; i <= 24; i++) if (!opened[i]) left.push(i);
    n = left.length ? left[Math.floor(Math.random() * left.length)] : 1 + Math.floor(Math.random() * 24);
    tiles[n - 1].scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(function () { tryOpen(n, tiles[n - 1]); }, reduce ? 0 : 500);
  };
  $('dlg-x').onclick = function () { dlg.close(); };
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  $('dlg-prev').onclick = function () { if (current > 1) { opened[current - 1] = true; save(); showDialog(current - 1); } };
  $('dlg-next').onclick = function () { if (current < unlocked()) { opened[current + 1] = true; save(); showDialog(current + 1); } };

  /* tilt on pointer for tiles and team cards */
  function tilt(list, target) {
    list.forEach(function (t) {
      var node = target ? t.querySelector(target) : t;
      t.addEventListener('pointermove', function (e) {
        if (reduce || e.pointerType === 'touch') return;
        var r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        node.style.setProperty('--tx', ((.5 - py) * 14).toFixed(1) + 'deg');
        node.style.setProperty('--ty', ((px - .5) * 16).toFixed(1) + 'deg');
        node.style.setProperty('--gx', (px * 100) + '%'); node.style.setProperty('--gy', (py * 100) + '%');
      });
      t.addEventListener('pointerleave', function () { node.style.setProperty('--tx', '0deg'); node.style.setProperty('--ty', '0deg'); });
    });
  }
  tilt(tiles, '.tilt'); tilt(cards, null);

  /* auto-open today's door once the wall scrolls into view */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
    en.forEach(function (x) {
      if (!x.isIntersecting) return;
      var t = today();
      if (t > 0 && !opened[t]) setTimeout(function () { openDoor(t, false); }, 500);
      io.disconnect();
    });
  }, { threshold: .35 }) : null;


  /* count-up numbers + flip tiles */
  var nums = document.querySelectorAll('.stat');
  function count(s) {
    var b = s.querySelector('b'), to = +s.dataset.count, suf = s.dataset.suffix || '', plain = s.dataset.plain;
    var fmt = function (v) { return (plain ? String(v) : v.toLocaleString('en-US')) + suf; };
    if (reduce) { b.textContent = fmt(to); return; }
    var st = performance.now();
    (function step(t) {
      var k = Math.min(1, (t - st) / 1500), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
      b.textContent = fmt(v);
      if (k < 1) requestAnimationFrame(step);
    })(st);
  }
  if ('IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { count(x.target); io2.unobserve(x.target); } }); }, { threshold: .4 });
    nums.forEach(function (n) { io2.observe(n); });
  } else nums.forEach(count);
  document.querySelectorAll('button.flip').forEach(function (f) { f.addEventListener('click', function () { f.classList.toggle('turned'); }); });

  render();
})();
