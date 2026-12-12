//#region src/commit-detail.ts
var e = (e) => `${Math.round(e * 100)}%`, t = (t) => `${e(t.width)} × ${e(t.height)}`, n = (e) => `${Math.round(-e * 10) / 10}°`, r = "Whole photo, level", i, a;
function o(e) {
	a = e, i = e.react;
}
//#endregion
//#region src/transform.ts
function s(e, t) {
	let n = Array(9);
	for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) n[r * 3 + i] = e[r * 3 + 0] * t[0 + i] + e[r * 3 + 1] * t[3 + i] + e[r * 3 + 2] * t[6 + i];
	return n;
}
function c(e, t, n) {
	let r = e[0] * t + e[1] * n + e[2], i = e[3] * t + e[4] * n + e[5], a = e[6] * t + e[7] * n + e[8], o = a === 0 ? 1e-6 : a;
	return {
		x: r / o,
		y: i / o
	};
}
function l(e) {
	let t = Math.cos(e), n = Math.sin(e);
	return [
		t,
		-n,
		0,
		n,
		t,
		0,
		0,
		0,
		1
	];
}
function u(e, t) {
	return [
		e,
		0,
		0,
		0,
		t,
		0,
		0,
		0,
		1
	];
}
function d(e, t) {
	return [
		1,
		0,
		e,
		0,
		1,
		t,
		0,
		0,
		1
	];
}
function f(e) {
	return [[
		e,
		0,
		-.5 * e,
		0,
		1,
		-.5,
		0,
		0,
		1
	], [
		1 / e,
		0,
		.5,
		0,
		1,
		.5,
		0,
		0,
		1
	]];
}
function p(e, t, n) {
	return {
		theta: e * Math.PI / 180,
		gh: t.perspectiveH / 100 * .6,
		gv: t.perspectiveV / 100 * .6,
		as: 1.5 ** (t.aspect / 100),
		s: 2 ** ((t.scale - 100) / 200),
		tx: t.offsetX / 100 * .5 * n,
		ty: t.offsetY / 100 * .5,
		fh: t.flipH ? -1 : 1,
		fv: t.flipV ? -1 : 1
	};
}
function m(e, t, n) {
	let { theta: r, gh: i, gv: a, as: o, s: c, tx: m, ty: h, fh: g, fv: _ } = p(e, t, n), [v, y] = f(n), b = u(g, _), x = [
		1,
		0,
		0,
		0,
		1,
		0,
		-i,
		-a,
		1
	], S = u(1 / o, o), C = u(1 / c, 1 / c), w = d(-m, -h), T = s(l(r), b);
	return T = s(T, x), T = s(T, S), T = s(T, C), T = s(T, w), s(y, s(T, v));
}
function h(e, t, n) {
	let { theta: r, gh: i, gv: a, as: o, s: c, tx: m, ty: h, fh: g, fv: _ } = p(e, t, n), [v, y] = f(n), b = [
		1,
		0,
		0,
		0,
		1,
		0,
		i,
		a,
		1
	], x = u(g, _), S = s(d(m, h), u(c, c));
	return S = s(S, u(o, 1 / o)), S = s(S, b), S = s(S, x), S = s(S, l(-r)), s(y, s(S, v));
}
//#endregion
//#region src/crop-maths.ts
function g(e, t) {
	let n = e.x - .5, r = e.y - .5, i = .5 * Math.sqrt(t.aspect * t.aspect + 1), a = Math.hypot(n * t.aspect, r) / i, o = a * a, s = 1;
	t.model === 1 ? s = 1 - t.b + t.b * o : t.model === 2 ? s = 1 + t.b * o + t.a * o * o : t.model === 3 && (s = t.a * o * a + t.b * o + t.c * a + (1 - t.a - t.b - t.c)), Math.abs(t.manual) > .001 && (s += t.manual * 3e-4 * o);
	let c = .5 + n * s, l = .5 + r * s;
	return t.autoCropScale > 1.001 && (c = .5 + (c - .5) / t.autoCropScale, l = .5 + (l - .5) / t.autoCropScale), {
		x: c,
		y: l
	};
}
function _(e, t) {
	let n = e / t, r, i;
	return n >= 1 ? (r = 1, i = 1 / n) : (i = 1, r = n), {
		x: (1 - r) / 2,
		y: (1 - i) / 2,
		width: r,
		height: i
	};
}
function v(e, t = 1.06) {
	let n = [
		[0, 0],
		[1, 0],
		[1, 1],
		[0, 1]
	], r = Infinity, i = Infinity, a = -Infinity, o = -Infinity;
	for (let [t, s] of n) {
		let n = c(e, t, s);
		r = Math.min(r, n.x), i = Math.min(i, n.y), a = Math.max(a, n.x), o = Math.max(o, n.y);
	}
	let s = (r + a) / 2, l = (i + o) / 2, u = (a - r) / 2 * t, d = (o - i) / 2 * t;
	return {
		x: s - u,
		y: l - d,
		width: 2 * u,
		height: 2 * d
	};
}
var y = 1e-7;
function b(e, t, n) {
	let r = c(t, e.x, e.y);
	return n && (r = g(r, n)), r.x >= -1e-7 && r.x <= 1.0000001 && r.y >= -1e-7 && r.y <= 1.0000001;
}
function x(e, t, n) {
	let r = e.x + e.width, i = e.y + e.height;
	if (!b({
		x: e.x,
		y: e.y
	}, t, n) || !b({
		x: r,
		y: e.y
	}, t, n) || !b({
		x: e.x,
		y: i
	}, t, n) || !b({
		x: r,
		y: i
	}, t, n)) return !1;
	if (!n) return !0;
	for (let a = 1; a < 4; a++) {
		let o = a / 4, s = e.x + o * e.width, c = e.y + o * e.height;
		if (!b({
			x: s,
			y: e.y
		}, t, n) || !b({
			x: s,
			y: i
		}, t, n) || !b({
			x: e.x,
			y: c
		}, t, n) || !b({
			x: r,
			y: c
		}, t, n)) return !1;
	}
	return !0;
}
var S = .04;
function C(e, t) {
	let n = (e) => t.every((t) => t.nx * e.x + t.ny * e.y <= t.b + y);
	if (n(e)) return e;
	let r = {
		x: 0,
		y: 0
	}, i = e.x * e.x + e.y * e.y, a = (t) => {
		if (!n(t)) return;
		let a = (t.x - e.x) ** 2 + (t.y - e.y) ** 2;
		a < i && (i = a, r = t);
	};
	for (let n of t) {
		let t = n.nx * n.nx + n.ny * n.ny;
		if (t < 1e-12) continue;
		let r = (n.nx * e.x + n.ny * e.y - n.b) / t;
		a({
			x: e.x - r * n.nx,
			y: e.y - r * n.ny
		});
	}
	for (let e = 0; e < t.length; e++) for (let n = e + 1; n < t.length; n++) {
		let r = t[e], i = t[n], o = r.nx * i.ny - r.ny * i.nx;
		Math.abs(o) < 1e-12 || a({
			x: (r.b * i.ny - r.ny * i.b) / o,
			y: (r.nx * i.b - r.b * i.nx) / o
		});
	}
	return r;
}
function w(e, t, n) {
	if (n(t)) return t;
	let r = e, i = t;
	for (let e = 0; e < 22; e++) {
		let e = (r + i) / 2;
		n(e) ? r = e : i = e;
	}
	return r;
}
function T(e, t, n, r, i, a, o, s) {
	if (x(t, r, s)) return t;
	let l = (e, t, n, i) => n - e >= S && i - t >= S && x({
		x: e,
		y: t,
		width: n - e,
		height: i - t
	}, r, s), u = t.x, d = t.y, f = t.x + t.width, p = t.y + t.height;
	if (n === "move") {
		if (s) {
			let n = t.x - e.x, i = t.y - e.y, a = (r) => ({
				x: e.x + n * r,
				y: e.y + i * r,
				width: t.width,
				height: t.height
			}), o = 0, c = 1;
			for (let e = 0; e < 24; e++) {
				let e = (o + c) / 2;
				x(a(e), r, s) ? o = e : c = e;
			}
			return a(o);
		}
		let n = t.width, o = t.height, l = [
			c(i, 0, 0),
			c(i, 1, 0),
			c(i, 1, 1),
			c(i, 0, 1)
		], f = (l[0].x + l[1].x + l[2].x + l[3].x) / 4, p = (l[0].y + l[1].y + l[2].y + l[3].y) / 4, m = [
			{
				x: e.x,
				y: e.y
			},
			{
				x: e.x + n,
				y: e.y
			},
			{
				x: e.x + n,
				y: e.y + o
			},
			{
				x: e.x,
				y: e.y + o
			}
		], h = [];
		for (let e = 0; e < 4; e++) {
			let t = l[e], n = l[(e + 1) % 4], r = n.y - t.y, i = -(n.x - t.x), o = r * t.x + i * t.y;
			r * f + i * p > o && (r = -r, i = -i, o = -o);
			let s = -Infinity;
			for (let e of m) s = Math.max(s, r * e.x + i * e.y);
			h.push({
				nx: r / a,
				ny: i,
				b: o - s
			});
		}
		let g = C({
			x: (u - e.x) * a,
			y: d - e.y
		}, h);
		return {
			x: e.x + g.x / a,
			y: e.y + g.y,
			width: n,
			height: o
		};
	}
	if (o) {
		let e, i;
		return n === "e" || n === "w" ? (e = n === "e" ? t.x : t.x + t.width, i = t.y + t.height / 2) : n === "n" || n === "s" ? (e = t.x + t.width / 2, i = n === "s" ? t.y : t.y + t.height) : (e = n.includes("e") ? t.x : t.x + t.width, i = n.includes("s") ? t.y : t.y + t.height), E(t, e, i, r, s);
	}
	let m = e.x, h = e.y, g = e.x + e.width, _ = e.y + e.height;
	for (let e = 0; e < 8; e++) n.includes("w") && (m = w(m, u, (e) => l(e, h, g, _))), n.includes("e") && (g = w(g, f, (e) => l(m, h, e, _))), n.includes("n") && (h = w(h, d, (e) => l(m, e, g, _))), n.includes("s") && (_ = w(_, p, (e) => l(m, h, g, e)));
	return {
		x: m,
		y: h,
		width: g - m,
		height: _ - h
	};
}
function E(e, t, n, r, i) {
	if (x(e, r, i)) return e;
	let a = (r) => ({
		x: t + (e.x - t) * r,
		y: n + (e.y - n) * r,
		width: e.width * r,
		height: e.height * r
	}), o = 0, s = 1;
	for (let e = 0; e < 24; e++) {
		let e = (o + s) / 2;
		x(a(e), r, i) ? o = e : s = e;
	}
	return a(o);
}
function D(e, t, n) {
	if (x(e, t, n)) return e;
	let r = e.x + e.width / 2, i = e.y + e.height / 2, a = 0, o = 1;
	for (let s = 0; s < 24; s++) {
		let s = (a + o) / 2, c = e.width * s, l = e.height * s;
		x({
			x: r - c / 2,
			y: i - l / 2,
			width: c,
			height: l
		}, t, n) ? a = s : o = s;
	}
	let s = e.width * a, c = e.height * a;
	return {
		x: r - s / 2,
		y: i - c / 2,
		width: s,
		height: c
	};
}
//#endregion
//#region src/defaults.ts
var O = {
	x: 0,
	y: 0,
	width: 1,
	height: 1
}, k = [
	{
		id: "thirds",
		label: "Thirds"
	},
	{
		id: "golden",
		label: "Golden"
	},
	{
		id: "diagonal",
		label: "Diagonal"
	},
	{
		id: "triangle",
		label: "Triangle"
	},
	{
		id: "grid",
		label: "Grid"
	},
	{
		id: "spiral",
		label: "Spiral"
	}
];
function A(e) {
	return k[(k.findIndex((t) => t.id === e) + 1) % k.length].id;
}
var j = {
	min: 2,
	max: 20,
	initial: 8
}, M = .5 - .5 / Math.sqrt(5), N = .5 + .5 / Math.sqrt(5);
function P(e, t, n, r, i, a) {
	let o = i - n, s = a - r, c = ((e - n) * o + (t - r) * s) / (o * o + s * s);
	return {
		x: n + c * o,
		y: r + c * s
	};
}
function F(e, t) {
	let n = (1 + Math.sqrt(5)) / 2, r = e / n, i = t - t / n, a = 2 / Math.PI * Math.log(n), o = Math.hypot(Math.max(r, e - r), Math.max(i, t - i)) * 1.15, s = Math.atan2(-i, e - r), c = Math.PI / 2 * 4.5, l = "";
	for (let e = 0; e <= 120; e++) {
		let t = e / 120 * c, n = o * Math.exp(-a * t), u = s + t, d = r + n * Math.cos(u), f = i + n * Math.sin(u);
		l += `${e === 0 ? "M" : "L"} ${d.toFixed(2)} ${f.toFixed(2)} `;
	}
	return l.trim();
}
function I(e, t, n, r = j.initial) {
	let i = [], a = [], o = (e) => i.push({
		x1: e * t,
		y1: 0,
		x2: e * t,
		y2: n
	}), s = (e) => i.push({
		x1: 0,
		y1: e * n,
		x2: t,
		y2: e * n
	});
	switch (e) {
		case "thirds":
			o(1 / 3), o(2 / 3), s(1 / 3), s(2 / 3);
			break;
		case "golden":
			o(M), o(N), s(M), s(N);
			break;
		case "grid":
			for (let e = 1; e < r; e++) o(e / r);
			for (let e = 1; e < r; e++) s(e / r);
			break;
		case "diagonal": {
			let e = Math.min(t, n);
			i.push({
				x1: 0,
				y1: 0,
				x2: e,
				y2: e
			}), i.push({
				x1: t,
				y1: 0,
				x2: t - e,
				y2: e
			}), i.push({
				x1: 0,
				y1: n,
				x2: e,
				y2: n - e
			}), i.push({
				x1: t,
				y1: n,
				x2: t - e,
				y2: n - e
			});
			break;
		}
		case "triangle": {
			i.push({
				x1: 0,
				y1: 0,
				x2: t,
				y2: n
			});
			let e = P(t, 0, 0, 0, t, n);
			i.push({
				x1: t,
				y1: 0,
				x2: e.x,
				y2: e.y
			});
			let r = P(0, n, 0, 0, t, n);
			i.push({
				x1: 0,
				y1: n,
				x2: r.x,
				y2: r.y
			});
			break;
		}
		case "spiral": o(M), o(N), s(M), s(N), a.push(F(t, n));
	}
	return {
		lines: i,
		paths: a
	};
}
//#endregion
//#region src/state.ts
var L = {
	cropping: !1,
	guide: "thirds",
	guideFlip: 0
}, R = /* @__PURE__ */ new Set(), z = (e) => {
	L = {
		...L,
		...e
	};
	for (let e of R) e();
}, B = () => L, ee = (e) => L.cropping !== e && z({ cropping: e }), te = (e) => z({ guide: e }), ne = () => z({ guide: A(L.guide) }), re = () => z({ guideFlip: (L.guideFlip + 1) % 4 }), V = (e) => (R.add(e), () => void R.delete(e)), ie = () => i.useSyncExternalStore(V, B), H = () => z({
	cropping: !1,
	guide: "thirds",
	guideFlip: 0
}), U = "safelight.crop.options", W = {
	constrain: !0,
	aspect: -1
};
function ae() {
	a.variables.register(U, {
		initial: W,
		description: "Crop & Straighten: whether a crop keeps inside the image, and its aspect lock."
	});
}
var G = () => a.variables.get("safelight.crop.options")?.value ?? W, K = (e) => void a.variables.update(U, (t) => ({
	...t,
	...e
}));
function oe() {
	let [e, t] = i.useState(G);
	return i.useEffect(() => a.variables.subscribe(U, (e) => t(e.value)), []), e;
}
function se() {
	let { sourceSize: e } = a.stores.useDevelopStore.getState();
	if (e.width > 0 && e.height > 0) return e.width / e.height;
	let { photos: t, activePhotoId: n } = a.stores.useCatalogStore.getState(), r = t.find((e) => e.id === n);
	return r && r.width > 0 && r.height > 0 ? r.width / r.height : 1;
}
function ce() {
	return a.stores.useDevelopStore((e) => e.sourceSize), a.stores.useCatalogStore((e) => {
		let t = e.photos.find((t) => t.id === e.activePhotoId);
		return t ? `${t.width}x${t.height}` : "";
	}), se();
}
var le = "levelWith", ue = "showGrid", de = "gridSize", fe = "gridColour", pe = "gridOpacity", me = /* @__PURE__ */ new Set([
	ue,
	de,
	fe,
	pe
]), q = {
	min: 10,
	max: 100,
	initial: 40
};
function he() {
	a.registerSettings({
		title: "Crop & Straighten",
		fields: [
			{
				key: le,
				label: "Level line",
				hint: "How you draw a line along the horizon or an edge to level the photo while cropping. Right-drag leaves Ctrl-drag to crop as a plain drag.",
				type: "select",
				default: "ctrl",
				options: [{
					value: "ctrl",
					label: "Ctrl-drag"
				}, {
					value: "right",
					label: "Right-drag"
				}]
			},
			{
				key: fe,
				label: "Grid colour",
				hint: "The colour of the grid's lines. Black shows better over bright photos.",
				type: "select",
				default: "white",
				options: [{
					value: "white",
					label: "White"
				}, {
					value: "black",
					label: "Black"
				}]
			},
			{
				key: pe,
				label: "Grid opacity",
				hint: "How strongly the grid's lines show, in percent.",
				type: "number",
				default: q.initial,
				min: q.min,
				max: q.max,
				step: 5
			}
		]
	});
}
var J = () => a.settings.get("levelWith", "ctrl") === "right" ? "right" : "ctrl";
function ge() {
	let [e, t] = i.useState(J);
	return i.useEffect(() => a.settings.onChange((e) => {
		e === "levelWith" && t(J());
	}), []), e;
}
var _e = (e, t) => typeof e == "number" && Number.isFinite(e) ? Math.min(t.max, Math.max(t.min, Math.round(e))) : t.initial, ve = () => ({
	show: a.settings.get(ue, !1) === !0,
	size: _e(a.settings.get(de, j.initial), j),
	colour: a.settings.get("gridColour", "white") === "black" ? "black" : "white",
	opacity: _e(a.settings.get(pe, q.initial), q)
}), ye = (e) => a.settings.set(ue, e), be = () => ye(!ve().show), xe = (e) => a.settings.set(de, _e(e, j)), Se = ({ colour: e, opacity: t }) => `rgba(${e === "black" ? "0, 0, 0" : "255, 255, 255"}, ${t / 100})`;
function Ce() {
	let [e, t] = i.useState(ve);
	return i.useEffect(() => a.settings.onChange((e) => {
		me.has(e) && t(ve());
	}), []), e;
}
var we = "customRatio", Te = "savedRatios", Ee = {
	width: 16,
	height: 10
}, De = (e) => typeof e == "number" && Number.isFinite(e) && e > 0, Oe = (e) => typeof e == "object" && e && "width" in e && "height" in e && De(e.width) && De(e.height) ? {
	width: e.width,
	height: e.height
} : null, ke = (e) => {
	let t = Oe(e);
	return !t || typeof e != "object" || !e || !("name" in e) || typeof e.name != "string" ? null : {
		name: e.name,
		...t
	};
}, Ae = ({ width: e, height: t }) => `${e}:${t}`, je = (e) => e.name || Ae(e), Me = () => Oe(a.settings.get("customRatio", null)) ?? Ee, Ne = (e) => a.settings.set(we, e);
function Pe() {
	let e = a.settings.get(Te, []);
	return Array.isArray(e) ? e.map(ke).filter((e) => e !== null) : [];
}
function Fe(e, t) {
	let n = {
		name: e.trim(),
		width: t.width,
		height: t.height
	}, r = je(n);
	a.settings.set(Te, [...Pe().filter((e) => je(e) !== r), n]);
}
var Ie = (e) => a.settings.set(Te, Pe().filter((t) => je(t) !== e));
function Le(e, t) {
	let [n, r] = i.useState(t);
	return i.useEffect(() => a.settings.onChange((n) => {
		n === e && r(t());
	}), [e, t]), n;
}
var Re = () => Le(we, Me), ze = () => Le(Te, Pe), Y = "safelight-crop", X = {
	grid: `${Y}-grid`,
	colon: `${Y}-colon`,
	customButton: `${Y}-custom-button`,
	stack: `${Y}-stack`,
	savedRow: `${Y}-saved-row`,
	grow: `${Y}-grow`,
	saveForm: `${Y}-save-form`,
	canvas: `${Y}-canvas`,
	layer: `${Y}-layer`,
	dim: `${Y}-dim`,
	box: `${Y}-box`,
	handle: `${Y}-handle`,
	readout: `${Y}-readout`,
	guide: `${Y}-guide`,
	guideHalo: `${Y}-guide-halo`,
	photoGrid: `${Y}-photo-grid`
};
function Be(e) {
	return `
:where(.${X.grid}) { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.25rem; }
:where(.${X.colon}) { font-size: ${e.textSm}; color: ${e.textMuted}; }
:where(.${X.customButton}) { min-width: 0; flex: 1 1 0%; }
/* The saved ratios' list and name field, as Export lists and names its presets. */
:where(.${X.stack}) { display: flex; flex-direction: column; gap: 0.25rem; }
:where(.${X.savedRow}) { display: flex; align-items: center; gap: 0.25rem; }
:where(.${X.grow}) { flex: 1; min-width: 0; }
:where(.${X.saveForm}) { display: flex; gap: 0.25rem; }
:where(.${X.canvas}) { position: absolute; inset: 0; touch-action: none; }
:where(.${X.layer}) { pointer-events: none; position: absolute; inset: 0; }
/* Translucent so the cropped-out image stays visible, darkened, rather than hidden. */
:where(.${X.dim}) { fill: rgba(0, 0, 0, 0.55); }
:where(.${X.box}) { pointer-events: none; position: absolute; border: 1px solid ${e.textPrimary}; box-shadow: 0 0 0 1px ${e.surface0}, inset 0 0 0 1px ${e.surface0}; }
:where(.${X.handle}) { pointer-events: none; position: absolute; width: 0.625rem; height: 0.625rem; transform: translate(-50%, -50%); border-radius: 0.125rem; border: 1px solid ${e.surface0}; background: ${e.textPrimary}; }
:where(.${X.readout}) { pointer-events: none; position: absolute; border-radius: 0.25rem; background: ${e.surface0}; padding: 0.125rem 0.375rem; font-size: 11px; font-variant-numeric: tabular-nums; color: ${e.textPrimary}; white-space: nowrap; }
:where(.${X.guide}) { stroke: ${e.textPrimary}; stroke-opacity: 0.85; }
:where(.${X.guideHalo}) { stroke: ${e.surface0}; stroke-width: 3; }
:where(.${X.photoGrid}) { pointer-events: none; position: absolute; overflow: hidden; }
`;
}
//#endregion
//#region src/CropBox.tsx
var Z = (e) => a.cursors.resolve(e), Q = .04, Ve = 12, He = (e, t, n) => Math.min(n, Math.max(t, e)), $ = (e) => String(Math.round(e * 100) / 100), Ue = (e, t, n, r) => `M${$(e)} ${$(t)}H${$(n)}V${$(r)}H${$(e)}Z`, We = 6, Ge = (e) => Math.round(e * 100) / 100, Ke = (e, t, n) => {
	let r = Math.atan2(n, t) * 180 / Math.PI;
	for (; r > 45;) r -= 90;
	for (; r < -45;) r += 90;
	return Ge(He(e + r, -45, 45));
}, qe = (e) => J() === "right" ? e.button === 2 : e.button === 0 && (e.ctrlKey || e.metaKey), Je = (e, t, n, r, i, a) => {
	let o = (Math.atan2(a - t, i - e) - Math.atan2(r - t, n - e)) * 180 / Math.PI;
	return o > 180 && (o -= 360), o <= -180 && (o += 360), o;
}, Ye = (e) => `${(-e).toFixed(1)}°`, Xe = 14, Ze = (e, t, n) => {
	let r = e > n.x + n.w / 2, i = t > n.y + n.h / 2;
	return {
		left: r ? e - Xe : e + Xe,
		top: i ? t - Xe : t + Xe,
		transform: r || i ? `translate(${r ? "-100%" : "0"}, ${i ? "-100%" : "0"})` : void 0
	};
}, Qe = (e) => {
	switch (e) {
		case "move": return Z("crop-move");
		case "nw":
		case "se": return Z("crop-resize-nwse");
		case "ne":
		case "sw": return Z("crop-resize-nesw");
		case "n":
		case "s": return Z("crop-resize-ns");
		case "e":
		case "w": return Z("crop-resize-ew");
		case "rotate": return Z("crop-rotate");
		default: return Z("crosshair");
	}
};
function $e({ rect: e, crop: t, viewCrop: n, inv: r, forward: o, distort: s, straightenDeg: l, aspect: u, imageAspect: d, constrain: f, guide: p, guideFlip: m, grid: h, onChange: g, onCommit: _, onLevel: v, onTurn: y, onTurnEnd: b }) {
	let x = i.useRef(null), [S, C] = i.useState(null), [w, E] = i.useState(null), [D, O] = i.useState(null), k = i.useId(), A = (e) => a.develop.framePoint(e.currentTarget, e.clientX, e.clientY), j = u > 0 ? u / d : 0, M = u > 0 ? 1 / (u * d) : 0, N = (t, r) => ({
		x: e.x + (t - n.x) / n.width * e.w,
		y: e.y + (r - n.y) / n.height * e.h
	}), P = N(t.x, t.y), F = N(t.x + t.width, t.y + t.height), I = P.x, L = P.y, R = F.x - P.x, z = F.y - P.y, B = [
		c(o, 0, 0),
		c(o, 1, 0),
		c(o, 1, 1),
		c(o, 0, 1)
	].map((e) => N(e.x, e.y)), ee = Math.min(B[0].x, B[1].x, B[2].x, B[3].x), te = Math.max(B[0].x, B[1].x, B[2].x, B[3].x), ne = `${Ue(ee, Math.min(B[0].y, B[1].y, B[2].y, B[3].y), te, Math.max(B[0].y, B[1].y, B[2].y, B[3].y))}${Ue(I, L, I + R, L + z)}`, re = B.map((e) => `${$(e.x)},${$(e.y)}`).join(" "), V = `safelight-crop-dim-${k.replace(/:/g, "")}`, ie = [
		{
			id: "nw",
			x: I,
			y: L
		},
		{
			id: "ne",
			x: I + R,
			y: L
		},
		{
			id: "se",
			x: I + R,
			y: L + z
		},
		{
			id: "sw",
			x: I,
			y: L + z
		}
	], H = [
		{
			id: "n",
			x: I + R / 2,
			y: L
		},
		{
			id: "e",
			x: I + R,
			y: L + z / 2
		},
		{
			id: "s",
			x: I + R / 2,
			y: L + z
		},
		{
			id: "w",
			x: I,
			y: L + z / 2
		}
	], U = [...ie, ...H], W = (e, t) => {
		for (let n of U) if (Math.abs(e - n.x) <= Ve && Math.abs(t - n.y) <= Ve) return n.id;
		return e >= I && e <= I + R && t >= L && t <= L + z ? "move" : "rotate";
	}, ae = (e, t, n) => {
		let r = Ge(He(e.startDeg - Je(e.cx, e.cy, e.sx, e.sy, t, n), -45, 45));
		E({
			x: t,
			y: n,
			deg: r
		}), r !== e.deg && (e.deg = r, e.turned = !0, y(r, e.startCrop));
	}, G = (e) => {
		E(null), e.turned && b();
	}, K = (e) => {
		let n = qe(e);
		if (e.button !== 0 && !n) return;
		let { x: r, y: i } = A(e);
		if (e.currentTarget.setPointerCapture(e.pointerId), n) {
			x.current = {
				mode: "level",
				startCrop: t,
				sx: r,
				sy: i
			}, O("level"), C({
				x: r,
				y: i,
				dx: 0,
				dy: 0
			});
			return;
		}
		let a = W(r, i);
		if (O(a), a === "rotate") {
			let e = I + R / 2, n = L + z / 2;
			x.current = {
				mode: a,
				startCrop: t,
				sx: r,
				sy: i,
				cx: e,
				cy: n,
				startDeg: l,
				deg: l,
				turned: !1
			}, E({
				x: r,
				y: i,
				deg: l
			});
		} else x.current = {
			mode: a,
			startCrop: t,
			sx: r,
			sy: i
		};
	}, oe = (t) => {
		let i = x.current;
		if (!i) {
			let { x: e, y: n } = A(t);
			O(J() === "ctrl" && (t.ctrlKey || t.metaKey) ? "level" : W(e, n));
			return;
		}
		let { x: a, y: c } = A(t);
		if (i.mode === "level") {
			C((e) => e && {
				...e,
				dx: a - i.sx,
				dy: c - i.sy
			});
			return;
		}
		if (i.mode === "rotate") {
			ae(i, a, c);
			return;
		}
		let l = (a - i.sx) / e.w * n.width, u = (c - i.sy) / e.h * n.height, p = et(i.mode, i.startCrop, l, u, j, M);
		p = f ? T(i.startCrop, p, i.mode, r, o, d, j > 0, s) : nt(p, n), g(p);
	}, se = (e) => {
		let t = x.current;
		if (x.current = null, t) {
			if (t.mode === "level") {
				let { x: n, y: r } = A(e), i = n - t.sx, a = r - t.sy;
				C(null), Math.abs(i) + Math.abs(a) > We && v(Ke(l, i, a));
			} else if (t.mode === "rotate") {
				let { x: n, y: r } = A(e);
				ae(t, n, r), G(t);
			} else _();
		}
	}, ce = () => {
		let e = x.current;
		x.current = null, e && (e.mode === "level" ? C(null) : e.mode === "rotate" ? G(e) : _());
	};
	return /* @__PURE__ */ i.createElement("div", {
		className: X.canvas,
		style: { cursor: Qe(D) },
		onPointerDown: K,
		onPointerMove: oe,
		onPointerUp: se,
		onPointerCancel: ce,
		onLostPointerCapture: ce,
		onContextMenu: (e) => {
			J() === "right" && e.preventDefault();
		},
		onPointerLeave: () => {
			x.current || O(null);
		}
	}, /* @__PURE__ */ i.createElement("svg", {
		"data-dim": "",
		className: X.layer,
		width: "100%",
		height: "100%"
	}, /* @__PURE__ */ i.createElement("clipPath", { id: V }, /* @__PURE__ */ i.createElement("polygon", { points: re })), /* @__PURE__ */ i.createElement("path", {
		className: X.dim,
		d: ne,
		fillRule: "evenodd",
		clipPath: `url(#${V})`
	})), /* @__PURE__ */ i.createElement("div", {
		className: X.box,
		style: {
			left: I,
			top: L,
			width: R,
			height: z
		}
	}, /* @__PURE__ */ i.createElement(tt, {
		guide: w ? "grid" : p,
		flip: w ? 0 : m,
		grid: h,
		w: R,
		h: z
	})), U.map((e) => /* @__PURE__ */ i.createElement("div", {
		key: e.id,
		"data-handle": e.id,
		className: X.handle,
		style: {
			left: e.x,
			top: e.y
		}
	})), S && /* @__PURE__ */ i.createElement("svg", {
		className: X.layer,
		width: "100%",
		height: "100%"
	}, /* @__PURE__ */ i.createElement("line", {
		x1: S.x,
		y1: S.y,
		x2: S.x + S.dx,
		y2: S.y + S.dy,
		className: X.guideHalo
	}), /* @__PURE__ */ i.createElement("line", {
		x1: S.x,
		y1: S.y,
		x2: S.x + S.dx,
		y2: S.y + S.dy,
		className: X.guide,
		strokeWidth: 1.5
	})), S && Math.abs(S.dx) + Math.abs(S.dy) > We && /* @__PURE__ */ i.createElement("div", {
		className: X.readout,
		style: Ze(S.x + S.dx, S.y + S.dy, e)
	}, Ye(Ke(l, S.dx, S.dy))), w && /* @__PURE__ */ i.createElement("div", {
		className: X.readout,
		style: Ze(w.x, w.y, e)
	}, Ye(w.deg)));
}
function et(e, t, n, r, i, a) {
	let o = t.x, s = t.y, c = t.width, l = t.height;
	if (e === "move") o += n, s += r;
	else if (i > 0 && e.length === 2) {
		let u = e.includes("e"), d = e.includes("s"), f = u ? t.x : t.x + t.width, p = d ? t.y : t.y + t.height, m = Math.max(Q, u ? t.width + n : t.width - n), h = Math.max(Q, d ? t.height + r : t.height - r), g = a > 0 ? a : i, _ = m / h, v = Math.abs(Math.log(_ / i)) <= Math.abs(Math.log(_ / g)) ? i : g;
		c = Math.max(m, h * v), l = c / v, v >= 1 ? l < Q && (l = Q, c = l * v) : c < Q && (c = Q, l = c / v), o = u ? f : f - c, s = d ? p : p - l;
	} else if (i > 0) {
		let i = t.width / t.height, a = t.x + t.width / 2, u = t.y + t.height / 2;
		e === "e" || e === "w" ? (c = Math.max(Q, e === "e" ? t.width + n : t.width - n), l = c / i, l < Q && (l = Q, c = l * i), o = e === "e" ? t.x : t.x + t.width - c, s = u - l / 2) : (l = Math.max(Q, e === "s" ? t.height + r : t.height - r), c = l * i, c < Q && (c = Q, l = c / i), s = e === "s" ? t.y : t.y + t.height - l, o = a - c / 2);
	} else e.includes("e") && (c += n), e.includes("w") && (o += n, c -= n), e.includes("s") && (l += r), e.includes("n") && (s += r, l -= r);
	return c < Q && (e.includes("w") && (o = t.x + t.width - Q), c = Q), l < Q && (e.includes("n") && (s = t.y + t.height - Q), l = Q), {
		x: o,
		y: s,
		width: c,
		height: l
	};
}
function tt({ guide: e, flip: t, grid: n, w: r, h: a }) {
	if (r <= 1 || a <= 1) return null;
	let { lines: o, paths: s } = I(e, r, a, n.size), c = e === "grid" ? Se(n) : void 0, l = t === 1 ? `translate(${r} 0) scale(-1 1)` : t === 2 ? `translate(0 ${a}) scale(1 -1)` : t === 3 ? `translate(${r} ${a}) scale(-1 -1)` : void 0;
	return /* @__PURE__ */ i.createElement("svg", {
		className: X.layer,
		width: r,
		height: a
	}, /* @__PURE__ */ i.createElement("g", { transform: l }, !c && o.map((e, t) => /* @__PURE__ */ i.createElement("line", {
		key: `h${t}`,
		x1: e.x1,
		y1: e.y1,
		x2: e.x2,
		y2: e.y2,
		className: X.guideHalo
	})), !c && s.map((e, t) => /* @__PURE__ */ i.createElement("path", {
		key: `hp${t}`,
		d: e,
		fill: "none",
		className: X.guideHalo
	})), o.map((e, t) => /* @__PURE__ */ i.createElement("line", {
		key: t,
		x1: e.x1,
		y1: e.y1,
		x2: e.x2,
		y2: e.y2,
		className: c ? void 0 : X.guide,
		stroke: c,
		strokeWidth: 1
	})), s.map((e, t) => /* @__PURE__ */ i.createElement("path", {
		key: `p${t}`,
		d: e,
		fill: "none",
		className: X.guide,
		strokeWidth: 1
	}))));
}
function nt(e, t) {
	let n = Math.min(e.width, t.width), r = Math.min(e.height, t.height);
	return {
		x: Math.min(Math.max(e.x, t.x), t.x + t.width - n),
		y: Math.min(Math.max(e.y, t.y), t.y + t.height - r),
		width: n,
		height: r
	};
}
//#endregion
//#region src/CropCanvas.tsx
var rt = (e) => ({
	...e,
	crop: v(h(e.straighten, e.transform, se()))
});
function it({ rect: e }) {
	let r = a.stores.useDevelopStore, o = r((e) => e.params.crop), s = r((e) => e.params.straighten), c = r((e) => e.params.transform), l = r((e) => e.setParam), u = r((e) => e.commitEdit), d = r((e) => !!e.bypassedPanels["core.crop"] || !!e.bypassedPanels["core.transform"]), { region: f, imageAspect: p } = a.develop.useDevelopOverlay(), { guide: g, guideFlip: _ } = ie(), { constrain: y, aspect: b } = oe(), x = Ce(), S = m(s, c, p), C = h(s, c, p), w = f ?? v(C), T = i.useRef(null), E = i.useRef(null), O = (e) => {
		T.current = e, E.current ??= requestAnimationFrame(() => {
			E.current = null;
			let e = T.current;
			T.current = null, e?.();
		});
	}, k = () => {
		E.current != null && (cancelAnimationFrame(E.current), E.current = null);
		let e = T.current;
		T.current = null, e?.();
	};
	return i.useEffect(() => () => {
		E.current != null && cancelAnimationFrame(E.current), T.current = null;
	}, []), d ? null : /* @__PURE__ */ i.createElement($e, {
		rect: e,
		crop: o,
		viewCrop: w,
		inv: S,
		forward: C,
		distort: null,
		straightenDeg: s,
		aspect: b === -1 ? p : b,
		imageAspect: p,
		constrain: y,
		guide: g,
		guideFlip: _,
		grid: x,
		onChange: (e) => O(() => l("crop", e)),
		onCommit: () => {
			k(), u("Crop", { detail: t(r.getState().params.crop) });
		},
		onLevel: (e) => {
			l("straighten", e), y && l("crop", D(o, m(e, c, p))), u("Straighten", { detail: n(e) });
		},
		onTurn: (e, t) => O(() => {
			l("straighten", e), y && l("crop", D(t, m(e, c, p)));
		}),
		onTurnEnd: () => {
			k(), u("Straighten", { detail: n(r.getState().params.straighten) });
		}
	});
}
var at = {
	overlay: it,
	zoomable: !1,
	viewParams: rt,
	onEscape: () => ee(!1)
}, ot = [
	{
		label: "Free",
		ratio: 0
	},
	{
		label: "Original",
		ratio: -1
	},
	{
		label: "1:1",
		ratio: 1
	},
	{
		label: "3:2",
		ratio: 3 / 2
	},
	{
		label: "4:3",
		ratio: 4 / 3
	},
	{
		label: "16:9",
		ratio: 16 / 9
	}
];
function st() {
	let { Panel: e, Slider: o } = a.components, { Button: s, NumberInput: c, Row: l, Section: u, Stack: d, TextInput: f, Toggle: p } = a.ui, h = a.stores.useDevelopStore, { cropping: g, guide: v } = ie(), { constrain: y, aspect: b } = oe(), x = ge(), S = Ce(), C = h((e) => e.params.straighten), w = h((e) => e.params.transform), T = h((e) => e.params.crop), E = h((e) => e.setParam), A = h((e) => e.commitEdit), M = ce(), N = a.develop.useCanvasToolHeld(), P = a.i18n.useT();
	i.useEffect(() => {
		g && !N && ee(!1);
	}, [g, N]);
	let F = i.useRef(null), I = Re(), L = I.width / I.height, R = ze(), [z, B] = i.useState(!1), [ne, re] = i.useState(""), V = () => {
		B(!1), re("");
	}, H = (e) => {
		if (ee(!0), e === 0) {
			K({ aspect: 0 });
			return;
		}
		let n = e === -1 ? M : e;
		K({ aspect: e === -1 ? -1 : n });
		let r = _(n, M);
		y && (r = D(r, m(C, w, M))), E("crop", r), A("Crop", { detail: t(r) });
	}, U = (e) => e === 0 ? b === 0 : e === -1 ? b === -1 : b > 0 && Math.abs(b - e) < 1e-4, W = (e) => {
		e.key === "Enter" && H(L);
	}, ae = () => {
		K({ aspect: -1 }), E("crop", { ...O }), E("straighten", 0), A("Crop reset", { detail: r });
	}, G = /* @__PURE__ */ i.createElement(o, {
		label: P("Grid size"),
		value: S.size,
		min: j.min,
		max: j.max,
		step: 1,
		defaultValue: j.initial,
		onChange: xe
	});
	return /* @__PURE__ */ i.createElement(e, {
		id: "Crop & Straighten",
		title: P("Crop & Straighten"),
		defaultOpen: !1
	}, /* @__PURE__ */ i.createElement(d, { gap: 8 }, /* @__PURE__ */ i.createElement(s, {
		full: !0,
		active: g,
		"aria-pressed": g,
		title: P(x === "right" ? "Drag the edges or corners to crop · Right-drag across a line to level" : "Drag the edges or corners to crop · Ctrl-drag across a line to level"),
		onClick: () => ee(!g)
	}, P(g ? "Done" : "Crop")), g && /* @__PURE__ */ i.createElement(i.Fragment, null, /* @__PURE__ */ i.createElement("div", { className: X.grid }, ot.map((e) => /* @__PURE__ */ i.createElement(s, {
		key: e.label,
		size: "sm",
		active: U(e.ratio),
		onClick: () => H(e.ratio)
	}, e.ratio > 0 ? e.label : P(e.label)))), R.length > 0 && /* @__PURE__ */ i.createElement("div", { className: X.stack }, R.map((e) => {
		let t = je(e);
		return /* @__PURE__ */ i.createElement("div", {
			key: t,
			className: X.savedRow
		}, /* @__PURE__ */ i.createElement("div", { className: X.grow }, /* @__PURE__ */ i.createElement(s, {
			size: "sm",
			full: !0,
			active: U(e.width / e.height),
			title: Ae(e),
			onClick: () => {
				Ne({
					width: e.width,
					height: e.height
				}), H(e.width / e.height);
			}
		}, t)), /* @__PURE__ */ i.createElement(s, {
			variant: "ghost",
			size: "sm",
			onClick: () => Ie(t),
			title: P("Delete ratio"),
			"aria-label": P("Delete ratio {name}", { name: t })
		}, "×"));
	})), /* @__PURE__ */ i.createElement(l, { gap: 4 }, /* @__PURE__ */ i.createElement(c, {
		min: 1,
		width: "3rem",
		"aria-label": P("Custom ratio width"),
		title: P("The custom ratio's width. Enter applies it."),
		value: I.width,
		onChange: (e) => Ne({
			...I,
			width: e
		}),
		onKeyDown: W
	}), /* @__PURE__ */ i.createElement("span", { className: X.colon }, ":"), /* @__PURE__ */ i.createElement(c, {
		min: 1,
		width: "3rem",
		"aria-label": P("Custom ratio height"),
		title: P("The custom ratio's height. Enter applies it."),
		value: I.height,
		onChange: (e) => Ne({
			...I,
			height: e
		}),
		onKeyDown: W
	}), /* @__PURE__ */ i.createElement(s, {
		size: "sm",
		active: U(L),
		title: P("Lock the crop to the width and height typed beside it"),
		onClick: () => H(L),
		className: X.customButton
	}, P("Custom")), !z && /* @__PURE__ */ i.createElement(s, {
		size: "sm",
		onClick: () => B(!0),
		title: P("Save this width and height to the list, to apply in one click")
	}, P("Save..."))), z && /* @__PURE__ */ i.createElement("form", {
		className: X.saveForm,
		onSubmit: (e) => {
			e.preventDefault(), Fe(ne, I), V();
		}
	}, /* @__PURE__ */ i.createElement("div", { className: X.grow }, /* @__PURE__ */ i.createElement(f, {
		value: ne,
		onChange: re,
		placeholder: Ae(I),
		"aria-label": P("Ratio name"),
		title: P("A name for the list. Left empty, the ratio is listed by its width and height."),
		autoFocus: !0,
		onKeyDown: (e) => {
			e.key === "Escape" && V();
		}
	})), /* @__PURE__ */ i.createElement(s, {
		type: "submit",
		size: "sm"
	}, P("Save")), /* @__PURE__ */ i.createElement(s, {
		type: "button",
		variant: "ghost",
		size: "sm",
		title: P("Cancel"),
		"aria-label": P("Cancel saving the ratio"),
		onClick: V
	}, "×"))), /* @__PURE__ */ i.createElement(o, {
		label: P("Straighten"),
		value: Math.round(-C * 10) / 10,
		min: -45,
		max: 45,
		step: .1,
		onChange: (e) => {
			let t = -Math.min(45, Math.max(-45, e));
			E("straighten", t), y && (F.current ||= T, E("crop", D(F.current, m(t, w, M))));
		},
		onCommit: () => {
			F.current = null, A("Straighten", { detail: n(a.stores.useDevelopStore.getState().params.straighten) });
		}
	}), g && /* @__PURE__ */ i.createElement(u, { title: P("Overlay") }, /* @__PURE__ */ i.createElement("div", { className: X.grid }, k.map((e) => /* @__PURE__ */ i.createElement(s, {
		key: e.id,
		size: "sm",
		active: v === e.id,
		title: P("O cycles · Shift+O flips"),
		onClick: () => te(e.id)
	}, P(e.label)))), v === "grid" && G), /* @__PURE__ */ i.createElement(p, {
		label: P("Constrain to image"),
		checked: y,
		onChange: (e) => K({ constrain: e })
	}), !g && /* @__PURE__ */ i.createElement(p, {
		label: P("Show grid"),
		title: P("A grid over the photo, for checking horizons, verticals and lens distortion. Its shortcut is under Preferences ▸ Shortcuts."),
		checked: S.show,
		onChange: ye
	}), !g && S.show && G, /* @__PURE__ */ i.createElement(s, {
		full: !0,
		onClick: ae
	}, P("Reset crop"))));
}
//#endregion
//#region src/GridOverlay.tsx
var ct = "safelight.crop.grid";
function lt(e, t, n, r) {
	let i = [];
	for (let a = 1; a < n; a++) {
		let o = e + a / n * t;
		o > 0 && o < r && i.push(o);
	}
	return i;
}
function ut() {
	let { rect: e, imageRect: t } = a.develop.useDevelopOverlay(), { cropping: n } = ie(), r = Ce();
	if (!r.show || n || !e || !t) return null;
	let o = Se(r), s = lt(t.x - e.x, t.w, r.size, e.w), c = lt(t.y - e.y, t.h, r.size, e.h);
	return /* @__PURE__ */ i.createElement("svg", {
		className: X.photoGrid,
		style: {
			left: e.x,
			top: e.y,
			width: e.w,
			height: e.h
		}
	}, s.map((t) => /* @__PURE__ */ i.createElement("line", {
		key: `x${t}`,
		x1: t,
		y1: 0,
		x2: t,
		y2: e.h,
		stroke: o,
		strokeWidth: 1
	})), c.map((t) => /* @__PURE__ */ i.createElement("line", {
		key: `y${t}`,
		x1: 0,
		y1: t,
		x2: e.w,
		y2: t,
		stroke: o,
		strokeWidth: 1
	})));
}
//#endregion
//#region src/stages.ts
var dt = "safelight.crop.geometry", ft = "// The view's point (output, crop coordinates) to source UV: through the crop\n// to the transformed image, then the geometry transform's inverse (straighten,\n// perspective, stretch, scale, offset), which is independent of the crop. vUv\n// already has V flipped, so both are in top-left-origin image space.\nvec2 cropTransformUV(vec2 o) {\n  vec2 p = uCrop.xy + o * uCrop.zw;\n  vec3 q = uInvTransform * vec3(p, 1.0);\n  return q.xy / q.z;\n}", pt = (e, t) => [
	e,
	0,
	0,
	0,
	t,
	0,
	0,
	0,
	1
];
function mt(e, t) {
	let n = e * Math.PI / 180, r = [
		Math.cos(n),
		-Math.sin(n),
		0,
		Math.sin(n),
		Math.cos(n),
		0,
		0,
		0,
		1
	], i = t.perspectiveH / 100 * .6, a = t.perspectiveV / 100 * .6, o = 1.5 ** (t.aspect / 100), c = 2 ** ((t.scale - 100) / 200), l = s(r, pt(t.flipH ? -1 : 1, t.flipV ? -1 : 1));
	l = s(l, [
		1,
		0,
		0,
		0,
		1,
		0,
		-i,
		-a,
		1
	]), l = s(l, pt(1 / o, o)), l = s(l, pt(1 / c, 1 / c));
	let u = [
		1,
		0,
		-(t.offsetX / 100) * .5,
		0,
		1,
		-(t.offsetY / 100) * .5,
		0,
		0,
		1
	];
	return {
		square: l,
		normalized: u
	};
}
function ht(e) {
	return {
		id: dt,
		name: "Crop & Straighten",
		phase: "geometry",
		anchor: "geometry",
		glsl: "",
		helpers: ft,
		uniforms: [{
			key: "uCrop",
			glslType: "vec4",
			default: [
				0,
				0,
				1,
				1
			]
		}, {
			key: "uInvTransform",
			glslType: "mat3",
			space: "image",
			default: [
				1,
				0,
				0,
				0,
				1,
				0,
				0,
				0,
				1
			]
		}],
		geometry: {
			region: "uCrop",
			inverse: "uInvTransform"
		},
		derive: (e) => ({
			uCrop: [
				e.crop.x,
				e.crop.y,
				e.crop.width,
				e.crop.height
			],
			uInvTransform: mt(e.straighten, e.transform)
		})
	};
}
//#endregion
//#region src/index.tsx
var gt = "core.crop", _t = "safelight.crop.styles", vt = 3, yt = null;
function bt(e) {
	o(e), H(), ae(), he(), e.registerStylesheet({
		id: _t,
		css: Be(e.ui.tokens)
	}), e.registerSlot({
		id: ct,
		slot: "develop-canvas-overlay",
		component: ut
	}), e.registerProcessingStage(ht(3)), e.registerPanel({
		id: gt,
		title: "Crop & Straighten",
		component: st,
		defaultDock: {
			module: "develop",
			direction: "right",
			order: 3,
			width: 280,
			height: 150
		},
		modules: ["develop"],
		onReset: () => {
			K({ aspect: -1 }), e.stores.useDevelopStore.getState().resetParams(["crop", "straighten"], "Reset Crop & Straighten");
		}
	}), yt?.(), yt = V(() => e.develop.setCanvasTool(B().cropping ? at : null));
	let t = (e) => () => {
		B().cropping && e();
	};
	e.registerKeybinding({
		id: "crop.cycleGuide",
		label: "Cycle crop guide",
		category: "Develop",
		defaultCombo: "O",
		handler: t(ne)
	}), e.registerKeybinding({
		id: "crop.flipGuide",
		label: "Flip crop guide",
		category: "Develop",
		defaultCombo: "Shift+O",
		handler: t(re)
	}), e.registerKeybinding({
		id: "crop.toggleGrid",
		label: "Show grid",
		category: "Develop",
		defaultCombo: "Ctrl+Alt+O",
		handler: be
	});
}
function xt() {
	yt?.(), yt = null, H();
}
//#endregion
export { vt as LINE, gt as PANEL_ID, _t as STYLESHEET_ID, bt as activate, xt as deactivate };

//# sourceMappingURL=index.js.map