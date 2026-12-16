(function () {
var DCLogic = window.DCLogic;
class Component extends DCLogic {
componentDidMount() {
var self = this;
try {
this.rm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
this.sv = 0; this.sy = window.scrollY; this.st = performance.now();
this.onScroll = function () {
var now = performance.now(), y = window.scrollY, dt = Math.max(8, now - self.st);
if (y !== self.sy) self.ldir = y > self.sy ? 1 : -1; self.sv = self.sv * 0.5 + ((y - self.sy) / (dt / 1000)) * 0.5; self.sy = y; self.st = now;
clearTimeout(self.idl); self.idl = setTimeout(function () { self.settle(); }, 200);
if (self.raf) return; self.raf = requestAnimationFrame(function () { self.raf = 0; self.tick(); });
};
this.onResize = function () { self.sync(); };
window.addEventListener('scroll', this.onScroll, { passive: true });
window.addEventListener('resize', this.onResize);
this.onAnc = function (e) { var a = e.target && e.target.closest ? e.target.closest('a[href^="#b-"]') : null; if (!a || e.defaultPrevented) return; var id = a.getAttribute('href').slice(1), el = document.getElementById(id); if (!el || (self.pages || []).indexOf(el) < 0 || !self.live()) return; e.preventDefault(); self.go(id); };
document.addEventListener('click', this.onAnc);
this.cursor(); this.ribbon(); this.rotate(); this.smooth(); this.footFx(); this.recount();
setTimeout(function () { self.sync(); }, 60);
} catch (e) {}
}
componentWillUnmount() {
try { clearInterval(this.rt); if (this.onWheel) { window.removeEventListener('wheel', this.onWheel); window.removeEventListener('scroll', this.onSs); } window.removeEventListener('scroll', this.onScroll); window.removeEventListener('resize', this.onResize); document.removeEventListener('click', this.onAnc); window.removeEventListener('pointermove', this.onPm); this.dead = 1; clearTimeout(this.gt); clearTimeout(this.wt); clearInterval(this.rc); clearTimeout(this.skt); clearTimeout(this.idl); cancelAnimationFrame(this.fRaf); if (this.fIo) this.fIo.disconnect(); if (this.onFpm) document.removeEventListener('pointermove', this.onFpm); } catch (e) {}
}
componentDidUpdate() {
try {
this.tick();
var m = (this.state || {}).mode;
if (m !== this.lastMode) { var first = this.lastMode === undefined; this.lastMode = m; if (!first) this.modeFx(); }
} catch (e) {}
}
footFx() {
var self = this, root = this.dom(), box = root && root.querySelector('.fq');
if (!box || this.rm) return;
var M = window.Matter; if (!M) return;
var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
var done = false;
function go() {
if (done || self.dead) return; done = true;
if (self.fIo) self.fIo.disconnect();
box.removeEventListener('mouseenter', go);
var run = function () { try { self.footDrop(box, M); } catch (e) {} };
if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();
}
if (fine) box.addEventListener('mouseenter', go);
if ('IntersectionObserver' in window) {
this.fIo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) setTimeout(go, fine ? 2200 : 900); }); }, { threshold: .6 });
this.fIo.observe(box);
}
}
footDrop(box, M) {
var self = this, foot = box.parentElement, row = box.nextElementSibling;
var vw = window.innerWidth;
box.classList.add('drop');
var b0 = box.getBoundingClientRect();
var spans = [].slice.call(box.querySelectorAll('.fl')), L = [];
spans.forEach(function (sp) {
var r = sp.getBoundingClientRect();
if (r.right < 0 || r.left > vw) { sp.style.visibility = 'hidden'; return; }
L.push({ sp: sp, x: r.left - b0.left + r.width / 2, y: r.top - b0.top + r.height / 2, w: r.width, h: r.height });
});
if (!L.length) return;
var E = M.Engine.create({ gravity: { x: 0, y: .8 } }), B = M.Bodies, W = E.world;
var left = -b0.left, right = vw - b0.left, wd = right - left;
var fr = foot.getBoundingClientRect(), rr = row ? row.getBoundingClientRect() : fr;
var rowTop = rr.top - b0.top, bottom = rowTop;
var top = Math.min.apply(null, L.map(function (l) { return l.y - l.h / 2; })) - 40;
var st = { isStatic: true, friction: .05, restitution: .9 }, walls = [];
walls.push(B.rectangle(left + wd / 2, rowTop - 6 + 10, wd + 100, 20, st));
walls.push(B.rectangle(left + wd / 2, top - 10, wd + 100, 20, { isStatic: true, restitution: .5 }));
var tall = (bottom - top) * 3;
walls.push(B.rectangle(left - 25, top + tall / 3, 50, tall, { isStatic: true, restitution: .5 }));
walls.push(B.rectangle(right + 25, top + tall / 3, 50, tall, { isStatic: true, restitution: .5 }));
M.Composite.add(W, walls);
var mid = vw / 2 - b0.left;
L.forEach(function (l) {
l.b = B.rectangle(l.x, l.y, l.w * .9, l.h * .86, { restitution: .65, friction: .1, frictionAir: .003 });
M.Body.setVelocity(l.b, { x: .02 * (mid - l.x) + 4 * (Math.random() - .5), y: 3 * (Math.random() - .5) });
M.Body.setAngularVelocity(l.b, .3 * (Math.random() - .5));
M.Composite.add(W, l.b);
});
var bodies = L.map(function (l) { return l.b; }), mx = -9999, my = -9999, prev = null, last = performance.now(), MAX = 30;
this.onFpm = function (e) { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; } else { mx = e.clientX; my = e.clientY; } };
document.addEventListener('pointermove', this.onFpm, { passive: true });
function push(x, y) {
var on = mx !== -9999, p = prev; prev = on ? { x: x, y: y } : null;
if (!on || !p) return;
var dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy); if (d < .5) return;
var gx = dx / d, gy = dy / d;
M.Query.ray(bodies, p, { x: x, y: y }, 24).forEach(function (c) {
var b = c.body, along = b.velocity.x * gx + b.velocity.y * gy, k = (d - along) * .6;
if (k <= 0) return;
var vx = b.velocity.x + gx * k, vy = b.velocity.y + gy * k, s = Math.hypot(vx, vy);
if (s > MAX) { vx = vx / s * MAX; vy = vy / s * MAX; }
M.Body.setVelocity(b, { x: vx, y: vy });
var rx = x - b.position.x, ry = y - b.position.y, rad = Math.hypot(b.bounds.max.x - b.bounds.min.x, b.bounds.max.y - b.bounds.min.y) / 2;
M.Body.setAngularVelocity(b, b.angularVelocity + (rx * gy - ry * gx) / (rad * rad) * k * .5);
});
}
function frame(t) {
if (self.dead) return;
var dt = t - last; last = t;
var r = box.getBoundingClientRect();
if (r.bottom > -400 && r.top < window.innerHeight + 400) {
push(mx - r.left, my - r.top);
M.Engine.update(E, Math.min(dt, 16));
L.forEach(function (l) {
var b = l.b, s = Math.hypot(b.velocity.x, b.velocity.y);
if (s > MAX) M.Body.setVelocity(b, { x: b.velocity.x / s * MAX, y: b.velocity.y / s * MAX });
l.sp.style.transform = 'translate(' + (b.position.x - l.x).toFixed(1) + 'px,' + (b.position.y - l.y).toFixed(1) + 'px) rotate(' + b.angle.toFixed(3) + 'rad)';
});
} else prev = null;
self.fRaf = requestAnimationFrame(frame);
}
this.fRaf = requestAnimationFrame(frame);
}
dom() {
if (!this.root || !this.root.isConnected) {
var root = this.root = document.querySelector('[data-aa="b"]');
var all = function (q) { return root ? [].slice.call(root.querySelectorAll(q)) : []; };
this.pages = all('[data-pg]'); this.nums = all('[data-count]');
}
return this.root;
}
live() { return window.innerHeight <= 2400; }
paper() {
var P = this.pages || [], ih = window.innerHeight;
for (var i = 0; i < P.length; i++) {
var el = P[i], h = el.offsetHeight, top = Math.min(0, ih - h);
if (el._pt !== top) { el._pt = top; el.style.top = top + 'px'; }
el.style.zIndex = 2 + i;
if (i === 0) continue;
var r = el.getBoundingClientRect(), p = Math.max(0, Math.min(1, 1 - r.top / ih));
var e = 1 - Math.pow(1 - p, 3), dir = i % 2 ? 1 : -1;
el.style.transform = 'none';
var prev = P[i - 1]; prev.style.setProperty('--cov', (p * .22).toFixed(3));
}
var hdH = 72, cur = 0; for (i = 0; i < P.length; i++) { if (P[i].getBoundingClientRect().top <= hdH - 1) cur = i; }
if (!this.tb || !this.tb.isConnected) this.tb = (this.root || document).querySelector('.topb');
if (this.tb) this.tb.classList.toggle('show', window.scrollY > ih * .6 && window.scrollY < document.documentElement.scrollHeight - ih - ih * .5);
if (!this.hd) this.hd = (this.root || document).querySelector('.hd');
var bg = P[cur] ? P[cur].getAttribute('data-bg') : null;
if (this.hd && bg && bg.charAt(0) === '#' && bg !== this.hdBg) { this.hdBg = bg; var c = this.hex(bg), dk = (c[0] * .299 + c[1] * .587 + c[2] * .114) < 150; this.hd.style.backgroundColor = bg; this.hd.style.color = dk ? '#ffffff' : '#141414'; this.hd.style.setProperty('--ink', dk ? '#ffffff' : '#141414'); }
}
zones() {
var P = this.pages || [], root = this.root, ih = window.innerHeight, y = root ? Math.round(root.getBoundingClientRect().top + window.scrollY) : 0, Z = [], i, h;
for (i = 0; i < P.length; i++) { h = P[i].offsetHeight; Z.push({ a: y, b: y + (h - ih > 32 ? h - ih : 0) }); y += h; }
return Z;
}
settle() {
if (!this.live() || this.rm) return;
var Z = this.zones(), y = window.scrollY, ih = window.innerHeight, i, to = null;
for (i = 1; i < Z.length; i++) { if (y > Z[i - 1].b + 4 && y < Z[i].a - 4) { var pr = (y - Z[i - 1].b) / Math.max(1, Z[i].a - Z[i - 1].b), cut = this.ldir > 0 ? .12 : this.ldir < 0 ? .88 : .5; to = pr > cut ? Z[i].a : Z[i - 1].b; break; } }
if (to === null) return;
if (this.goTo) { this.goTo(to); return; }
window.scrollTo({ top: to, behavior: 'smooth' });
}
hex(h) { h = (h || '#000000').replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
tick() {
var root = this.dom();
if (!root || this.rm || !this.live()) return;
this.paper();
var sk = Math.max(-6, Math.min(6, (this.sv || 0) / 400)); root.style.setProperty('--sk', sk.toFixed(2) + 'deg'); clearTimeout(this.skt); this.skt = setTimeout(function () { root.style.setProperty('--sk', '0deg'); }, 140);
var ih = window.innerHeight, P = this.pages, i, r, k = -1, on = -1;
for (i = 0; i < P.length; i++) {
r = P[i].getBoundingClientRect();
if (k < 0 && r.bottom > 0) k = i;
if (r.top <= ih * 0.5 && r.bottom > ih * 0.5) on = i;
}
if (k < 0) k = P.length - 1;
if (on < 0) on = k;
r = P[k].getBoundingClientRect();
var t = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)));
t = Math.max(0, Math.min(1, (t - 0.45) / 0.55)); t = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
var a = this.hex(P[k].getAttribute('data-bg')), b = this.hex(P[Math.min(P.length - 1, k + 1)].getAttribute('data-bg'));
var col = 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
if (col !== this.col) { this.col = col; if (!this.bgl) this.bgl = root.querySelector('.bgl'); if (this.bgl) this.bgl.style.backgroundColor = col; if (!this.hd) this.hd = root.querySelector('.hd'); }
if (on !== this.on) {
this.on = on;
for (i = 0; i < P.length; i++) P[i].classList.toggle('on', i === on);
}
for (i = 0; i < P.length; i++) { if (!P[i].seen) { r = P[i].getBoundingClientRect(); if (r.top < ih * 0.8 && r.bottom > 0) { P[i].seen = 1; P[i].classList.add('seen'); this.pix(P[i]); } } }
if (false) {
}
for (i = 0; i < this.nums.length; i++) { var n = this.nums[i]; if (!n.d && n.closest('.on')) this.count(n); }
}
sync() {
var root = this.dom(), self = this;
if (!root) return;
var live = this.live() && !this.rm;
this.nums.forEach(function (n) {
if (n.d) return;
if (live && !n.z) { n.t = n.textContent; n.z = 1; n.textContent = n.t.replace(/[0-9]/g, '0'); }
else if (!live && n.z) { n.textContent = n.t; n.z = 0; }
});
if (live && !(this.state || {}).armed) { this.on = -1; this.setState({ armed: true }); setTimeout(function () { self.tick(); }, 80); }
if (!live && (this.state || {}).armed) { this.setState({ armed: false }); this.col = null; root.style.removeProperty('--hdb'); if (this.hd) this.hd.style.backgroundColor = ''; this.hk = null; this.pages.forEach(function (p) { p.classList.remove('on'); }); }
this.tick();
}
count(el) {
if (el.d) return;
if (!el.z) { el.t = el.textContent; el.z = 1; }
el.d = 1; el.cnt = 1;
var to = parseInt(el.t, 10) || 0, len = el.t.length, t0 = 0;
function fmt(v) { var s = String(v); while (s.length < len) s = '0' + s; return s; }
function step(now) {
if (!t0) t0 = now + 300;
var p = Math.max(0, Math.min(1, (now - t0) / 1100)), k = 1 - Math.pow(1 - p, 3);
el.textContent = p < 1 ? fmt(Math.round(to * k)) : el.t;
if (p < 1) requestAnimationFrame(step); else el.cnt = 0;
}
requestAnimationFrame(step);
}
pix(pg) {
var self = this;
if (this.rm || !this.live()) return;
var T = pg ? [].slice.call(pg.querySelectorAll('.ttl')) : [];
T.forEach(function (el, j) {
if (el.px) return; el.px = 1;
var id = (self.pxn = ((self.pxn || 0) + 1) % 12), f = document.getElementById('cpx' + id);
if (!f) return;
var fl = f.querySelector('feFlood'), co = f.querySelector('feComposite'), mo = f.querySelector('feMorphology');
var S = [56, 44, 34, 26, 20, 15, 11, 8, 5, 3], k = 0;
function set(z) { fl.setAttribute('x', z / 2); fl.setAttribute('y', z / 2); co.setAttribute('width', z); co.setAttribute('height', z); mo.setAttribute('radius', z / 2); }
set(S[0]); el.style.filter = 'url(#cpx' + id + ')'; el.style.opacity = '0';
setTimeout(function step() {
if (self.dead) return;
if (k >= S.length) { el.style.filter = ''; el.style.opacity = ''; return; }
set(S[k]); el.style.opacity = k < 2 ? (k ? '.85' : '.5') : '1'; k++;
setTimeout(step, k < 3 ? 110 : 75);
}, 120 + j * 160);
});
}
recount() {
var self = this;
if (this.rm) return;
this.rc = setInterval(function () {
if (self.dead || document.hidden || !self.live()) return;
(self.nums || []).forEach(function (n) {
if (!n.d || n.cnt) return;
var r = n.getBoundingClientRect();
if (r.bottom < 0 || r.top > window.innerHeight) return;
n.d = 0; n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop'); self.count(n);
});
}, 4000);
}
ribbon() {
var self = this, root = this.dom(), box = root && root.querySelector('[data-ribbon]');
if (!box || this.rm) return;
var path = box.querySelector('path'), h = box.querySelector('[data-rh]'), tl = box.querySelector('[data-rt]');
var T = 0, travel = 0, fling = 0, boost = 0, hover = 1, hoverT = 1, drag = false, last = 0, lx = 0, lt = 0, vel = 0, speed = 90;
function wrap(v, l) { return ((v % l) + l) % l; }
function measure() { try { T = h.parentNode.getComputedTextLength(); } catch (e) { T = 0; } }
function apply() { if (!T) return; var o = wrap(travel, T); h.setAttribute('startOffset', o); tl.setAttribute('startOffset', o - T); }
measure(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); apply(); });
function frame(now) {
if (self.dead) return;
var dt = last ? Math.min((now - last) / 1000, .05) : 0; last = now;
var r = box.getBoundingClientRect(), vis = self.live() && r.bottom > 0 && r.top < window.innerHeight;
if (vis && !drag) {
hover += (hoverT - hover) * (1 - Math.exp(-dt * 5)); fling *= Math.exp(-dt / .55);
if (performance.now() - self.st > 90) self.sv *= Math.exp(-dt / .12);
var tg = Math.max(-1600, Math.min(1600, self.sv * .6)); boost += (tg - boost) * (1 - Math.exp(-dt / .18));
travel += (speed * hover + fling + boost) * dt; apply();
}
requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
box.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') hoverT = 0; });
box.addEventListener('pointerleave', function () { hoverT = 1; });
box.addEventListener('pointerdown', function (e) { if (e.button) return; drag = true; lx = e.clientX; lt = performance.now(); vel = 0; if (box.setPointerCapture) box.setPointerCapture(e.pointerId); e.preventDefault(); });
box.addEventListener('pointermove', function (e) { if (!drag) return; var now = performance.now(), k = 1200 / (box.getBoundingClientRect().width || 1200), d = (e.clientX - lx) * k; travel += d; apply(); vel = vel * .6 + (d / (Math.max(1, now - lt) / 1000)) * .4; lx = e.clientX; lt = now; });
var up = function () { if (!drag) return; drag = false; fling = performance.now() - lt > 90 ? 0 : Math.max(-2600, Math.min(2600, vel)) - speed * hover; };
box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); box.addEventListener('lostpointercapture', up);
}
cursor() {
var self = this, root = this.dom(), c = root && root.querySelector('.cur');
if (!c || this.rm || !window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
var x = 0, y = 0, tx = 0, ty = 0, run = false;
function loop() { if (self.dead) return; x += (tx - x) * .35; y += (ty - y) * .35; c.style.transform = 'translate(' + (x - 11) + 'px,' + (y - 11) + 'px)'; if (Math.abs(tx - x) + Math.abs(ty - y) > .3) requestAnimationFrame(loop); else run = false; }
this.onPm = function (e) {
tx = e.clientX; ty = e.clientY; c.classList.remove('out');
var hot = e.target.closest && e.target.closest('a,button,summary,label,input,select,textarea,[data-ribbon]'); c.classList.toggle('hot', !!hot);
if (!run) { run = true; requestAnimationFrame(loop); }
};
window.addEventListener('pointermove', this.onPm, { passive: true });
window.addEventListener('pointerdown', function () { c.classList.add('dn'); });
window.addEventListener('pointerup', function () { c.classList.remove('dn'); });
document.documentElement.addEventListener('mouseleave', function () { c.classList.add('out'); });
}
smooth() {
var self = this;
if (this.rm || !window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
var target = window.scrollY, cur = target, run = false, mine = false;
function max() { return document.documentElement.scrollHeight - window.innerHeight; }
var tw = null;
function loop(t) {
if (tw) {
if (!tw.t0) tw.t0 = t || performance.now();
var p = Math.max(0, Math.min(1, ((t || performance.now()) - tw.t0) / tw.dur)), q = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
cur = tw.from + (tw.to - tw.from) * q;
if (p >= 1) { cur = tw.to; tw = null; }
} else {
cur += (target - cur) * 0.085;
if (Math.abs(target - cur) < 0.5) cur = target;
}
mine = true; window.scrollTo({ top: cur, behavior: 'instant' });
if (cur !== target) requestAnimationFrame(loop); else run = false;
}
var lockAt = 0, lastW = 0, wheeling = 0;
function locked(now, quiet) { if (!lockAt) return false; if (now - lockAt > 1800 || (!run && quiet)) { lockAt = 0; return false; } return true; }
function go(y) { if (!run) cur = window.scrollY; target = Math.max(0, Math.min(max(), y)); tw = { from: cur, to: target, t0: 0, dur: 900 }; if (!run) { run = true; requestAnimationFrame(loop); } }
self.jump = function (y) { lockAt = 0; go(y); if (tw) tw.dur = Math.max(900, Math.min(1600, Math.abs(tw.to - tw.from) * .5)); };
self.goTo = function (y) { var now = performance.now(); if (run || locked(now, now - lastW > 160) || now - wheeling < 400) return false; go(y); return true; };
this.onSs = function () { if (mine) { mine = false; return; } if (!run) target = cur = window.scrollY; };
this.onWheel = function (e) {
if (!self.live() || e.ctrlKey || e.defaultPrevented) return;
var el = e.target; while (el && el !== document.body) { if (el.scrollHeight > el.clientHeight + 2 && /(auto|scroll)/.test(getComputedStyle(el).overflowY) && (e.deltaY < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return; el = el.parentElement; }
e.preventDefault();
var now = performance.now(), quiet = now - lastW > 160; lastW = now; wheeling = now;
if (locked(now, quiet)) return;
var d = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
if (!d) return;
if (!run) cur = target = window.scrollY;
var Z = self.zones(), y = target, n = Z.length, i, k = -1, to;
for (i = 0; i < n; i++) { if (y >= Z[i].a - 2) k = i; }
if (k < 0) { to = y + d; }
else if (d > 0) {
if (y < Z[k].b - 2) { to = y + d; if (to >= Z[k].b) { to = Z[k].b; lockAt = now; } }
else if (k === n - 1) to = y + d;
else { to = Z[k + 1].a; lockAt = now; }
} else {
if (k === n - 1 && y > Z[k].b + 2) to = Math.max(Z[k].b, y + d);
else if (y > Z[k].b + 2) { to = Z[k].b; lockAt = now; }
else if (y > Z[k].a + 2) { to = y + d; if (to <= Z[k].a) { to = Z[k].a; lockAt = now; } }
else if (k === 0) to = y + d;
else { to = Z[k - 1].b; lockAt = now; }
}
target = Math.max(0, Math.min(max(), to));
tw = (lockAt === now && Math.abs(target - cur) > 80) ? { from: cur, to: target, t0: 0, dur: 1100 } : null;
if (!run) { run = true; requestAnimationFrame(loop); }
};
window.addEventListener('wheel', this.onWheel, { passive: false });
window.addEventListener('scroll', this.onSs, { passive: true });
}
rotate() {
var self = this, root = this.dom(), words = root ? [].slice.call(root.querySelectorAll('.rw')) : [];
if (words.length < 2 || this.rm) return;
var k = 0;
this.rt = setInterval(function () {
if (!self.live() || document.hidden) return;
var hero = root.querySelector('#b-top');
if (hero && !hero.classList.contains('on')) return;
var a = words[k]; k = (k + 1) % words.length; var b = words[k];
a.classList.remove('on'); a.classList.add('out');
b.classList.remove('out'); b.classList.add('on');
setTimeout(function () { a.classList.remove('out'); }, 900);
}, 2600);
}
modeFx() {
var root = this.dom();
if (!root || this.rm || !this.live()) return;
var h1 = root.querySelector('.hero-h');
if (h1) { h1.classList.remove('wave'); void h1.offsetWidth; h1.classList.add('wave'); clearTimeout(this.wt); this.wt = setTimeout(function () { h1.classList.remove('wave'); }, 1300); }
this.tick();
}
go(id) {
var self = this, el = document.getElementById(id), ix = (this.pages || []).indexOf(el);
if (ix >= 0 && this.live() && (this.state || {}).armed) { var y = Math.min(this.zones()[ix].a, document.documentElement.scrollHeight - window.innerHeight); if (this.jump) this.jump(y); else window.scrollTo({ top: y, behavior: this.rm ? 'auto' : 'smooth' }); }
else if (el && el.scrollIntoView) el.scrollIntoView({ behavior: this.rm ? 'auto' : 'smooth', block: 'start' });
clearTimeout(this.gt);
if (id !== 'b-contact') return;
this.gt = setTimeout(function () {
var f = document.getElementById('b-f-topic'), n = document.getElementById('b-f-name');
if (f) { f.classList.remove('ping'); void f.offsetWidth; f.classList.add('ping'); }
if (n && n.focus && self.live()) n.focus({ preventScroll: true });
}, 800);
}
renderVals() {
var self = this, s = this.state || {};
var mode = typeof s.mode === 'number' ? s.mode : -1;
var MODES = [
{ label: 'Leads', bg: '#890149', recs: ['Pay-Per-Click', 'Email Marketing', 'Search Engine Optimization'] },
{ label: 'Press', bg: '#370f61', recs: ['Public Relations', 'Influencer Marketing'] },
{ label: 'Brand', bg: '#5d0245', recs: ['Brand Development', 'Visual Design', 'Business Strategy'] },
{ label: 'Launch', bg: '#232246', recs: ['Web and UI Design', 'Experimental Marketing'] }
];
var SERVICES = ['Brand Development', 'Business Strategy', 'Experimental Marketing', 'Email Marketing', 'Visual Design', 'Influencer Marketing', 'Pay-Per-Click', 'Search Engine Optimization', 'Web and UI Design', 'Public Relations', 'Government Marketing'];
var LOGOS = [{"k": "adp", "name": "ADP", "w": 97.8, "h": 45.0}, {"k": "adio", "name": "Adio", "w": 117.8, "h": 45.0}, {"k": "azurx", "name": "AzuRx", "w": 125.0, "h": 45.0}, {"k": "bloomberg", "name": "Bloomberg", "w": 130.0, "h": 26.0}, {"k": "convene", "name": "Convene", "w": 143.0, "h": 18.4}, {"k": "cray", "name": "Cray", "w": 143.0, "h": 17.2}, {"k": "datavault", "name": "Datavault", "w": 130.0, "h": 41.6}, {"k": "digital-film-academy", "name": "Digital Film Academy", "w": 130.0, "h": 41.8}, {"k": "greylock-capital-management", "name": "Greylock Capital Management", "w": 92.5, "h": 45.0}, {"k": "national-action-network", "name": "National Action Network", "w": 63.9, "h": 60.8}, {"k": "northstar-investment-portfolios", "name": "Northstar Investment Portfolios", "w": 109.5, "h": 45.0}, {"k": "parallax", "name": "Parallax", "w": 130.0, "h": 38.1}, {"k": "peopleassistant", "name": "PeopleAssistant", "w": 143.0, "h": 19.1}, {"k": "sapphire", "name": "Sapphire", "w": 88.2, "h": 45.0}, {"k": "sativagen", "name": "SativaGen", "w": 130.0, "h": 40.3}, {"k": "societe-generale", "name": "Societe Generale", "w": 130.0, "h": 26.0}, {"k": "the-conference-board", "name": "The Conference Board", "w": 169.0, "h": 24.7}, {"k": "todos-medical", "name": "Todos Medical", "w": 112.1, "h": 45.0}, {"k": "webaccess", "name": "WebAccess", "w": 79.9, "h": 45.0}];
var ask = function (name) { return function () { self.setState({ topic: name, sent: false, menu: false }); self.go('b-contact'); }; };
var cur = mode > -1 ? MODES[mode] : null;
var err = s.err || {};
var rows = SERVICES.map(function (n, i) { return { name: n, i: i, aria: 'Ask about ' + n, pick: ask(n) }; });
rows.push({ name: 'Not sure? Ask us.', i: 11, aria: 'Ask us which service fits', pick: ask('Not sure yet') });
return {
nyc: (function () { try { return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(new Date()); } catch (e) { return ''; } })(),
rootCls: (s.paused ? 'paused' : '') + (s.armed ? ' armed' : ''),
heroBg: cur ? cur.bg : '#91c1c3',
picked: !!cur,
modes: MODES.map(function (m, i) { return { label: m.label, cls: i === mode ? 'on' : '', pressed: i === mode ? 'true' : 'false', pick: function () { self.setState({ mode: i === mode ? -1 : i }); } }; }),
recs: cur ? cur.recs.map(function (n, i) { return { name: n, i: i, pick: ask(n) }; }) : [],
services: rows,
logosA: LOGOS.slice(0, 10), logosB: LOGOS.slice(10),
pausedStr: s.paused ? 'true' : 'false', pauseLabel: s.paused ? 'Play logos' : 'Pause logos',
togglePause: function () { self.setState({ paused: !s.paused }); },
topics: ['Not sure yet'].concat(SERVICES), topic: s.topic || 'Not sure yet',
onTopic: function (e) { self.setState({ topic: e.target.value }); },
sent: !!s.sent, notSent: !s.sent, sentName: s.sentName || '', sentEmail: s.sentEmail || '',
errName: err.name || '', errEmail: err.email || '', nameBad: err.name ? 'true' : 'false', emailBad: err.email ? 'true' : 'false',
submit: function (e) {
e.preventDefault();
var n = document.getElementById('b-f-name'), m = document.getElementById('b-f-email');
var name = n ? n.value.trim() : '', email = m ? m.value.trim() : '', er = {};
if (!name) er.name = 'Enter your name.';
if (!email) er.email = 'Enter your email.'; else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) er.email = 'Check the email address.';
if (er.name || er.email) { self.setState({ err: er }); var f = er.name ? n : m; if (f) f.focus(); return; }
self.setState({ err: {}, sent: true, sentName: name, sentEmail: email });
},
again: function () { self.setState({ sent: false, err: {} }); },
menuCls: s.menu ? 'open' : '', menuExp: s.menu ? 'true' : 'false',
openMenu: function () { self.setState({ menu: true }); },
closeMenu: function () { self.setState({ menu: false }); },
menuKey: function (e) { if (e.key === 'Escape') self.setState({ menu: false }); }
};
}
}
window.DCLite.mount(document.getElementById('app'), Component);
})();
