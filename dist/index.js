//#region src/rt.ts
var e, t;
function n(n) {
	t = n, e = n.react;
}
//#endregion
//#region src/transform.ts
function r(e, t) {
	let n = Array(9);
	for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) n[r * 3 + i] = e[r * 3 + 0] * t[0 + i] + e[r * 3 + 1] * t[3 + i] + e[r * 3 + 2] * t[6 + i];
	return n;
}
function i(e, t, n) {
	let r = e[0] * t + e[1] * n + e[2], i = e[3] * t + e[4] * n + e[5], a = e[6] * t + e[7] * n + e[8], o = a === 0 ? 1e-6 : a;
	return {
		x: r / o,
		y: i / o
	};
}
function a(e) {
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
function o(e, t) {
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
function s(e, t) {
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
function c(e) {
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
function l(e, t, n) {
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
function u(e, t, n) {
	let { theta: i, gh: u, gv: d, as: f, s: p, tx: m, ty: h, fh: g, fv: _ } = l(e, t, n), [v, y] = c(n), b = o(g, _), x = [
		1,
		0,
		0,
		0,
		1,
		0,
		-u,
		-d,
		1
	], S = o(1 / f, f), C = o(1 / p, 1 / p), w = s(-m, -h), T = r(a(i), b);
	return T = r(T, x), T = r(T, S), T = r(T, C), T = r(T, w), r(y, r(T, v));
}
function d(e, t, n) {
	let { theta: i, gh: u, gv: d, as: f, s: p, tx: m, ty: h, fh: g, fv: _ } = l(e, t, n), [v, y] = c(n), b = [
		1,
		0,
		0,
		0,
		1,
		0,
		u,
		d,
		1
	], x = o(g, _), S = r(s(m, h), o(p, p));
	return S = r(S, o(f, 1 / f)), S = r(S, b), S = r(S, x), S = r(S, a(-i)), r(y, r(S, v));
}
//#endregion
//#region src/crop-maths.ts
function f(e, t) {
	let n = e.x - .5, r = e.y - .5, i = .5 * Math.sqrt(t.aspect * t.aspect + 1), a = Math.hypot(n * t.aspect, r) / i, o = a * a, s = 1;
	t.model === 1 ? s = 1 - t.b + t.b * o : t.model === 2 ? s = 1 + t.b * o + t.a * o * o : t.model === 3 && (s = t.a * o * a + t.b * o + t.c * a + (1 - t.a - t.b - t.c)), Math.abs(t.manual) > .001 && (s += t.manual * 3e-4 * o);
	let c = .5 + n * s, l = .5 + r * s;
	return t.autoCropScale > 1.001 && (c = .5 + (c - .5) / t.autoCropScale, l = .5 + (l - .5) / t.autoCropScale), {
		x: c,
		y: l
	};
}
function p(e, t) {
	let n = e / t, r, i;
	return n >= 1 ? (r = 1, i = 1 / n) : (i = 1, r = n), {
		x: (1 - r) / 2,
		y: (1 - i) / 2,
		width: r,
		height: i
	};
}
function m(e, t = 1.06) {
	let n = [
		[0, 0],
		[1, 0],
		[1, 1],
		[0, 1]
	], r = Infinity, a = Infinity, o = -Infinity, s = -Infinity;
	for (let [t, c] of n) {
		let n = i(e, t, c);
		r = Math.min(r, n.x), a = Math.min(a, n.y), o = Math.max(o, n.x), s = Math.max(s, n.y);
	}
	let c = (r + o) / 2, l = (a + s) / 2, u = (o - r) / 2 * t, d = (s - a) / 2 * t;
	return {
		x: c - u,
		y: l - d,
		width: 2 * u,
		height: 2 * d
	};
}
function h(e, t, n) {
	let r = i(t, e.x, e.y);
	return n && (r = f(r, n)), r.x >= -1e-7 && r.x <= 1.0000001 && r.y >= -1e-7 && r.y <= 1.0000001;
}
function g(e, t, n) {
	let r = e.x + e.width, i = e.y + e.height;
	if (!h({
		x: e.x,
		y: e.y
	}, t, n) || !h({
		x: r,
		y: e.y
	}, t, n) || !h({
		x: e.x,
		y: i
	}, t, n) || !h({
		x: r,
		y: i
	}, t, n)) return !1;
	if (!n) return !0;
	for (let a = 1; a < 4; a++) {
		let o = a / 4, s = e.x + o * e.width, c = e.y + o * e.height;
		if (!h({
			x: s,
			y: e.y
		}, t, n) || !h({
			x: s,
			y: i
		}, t, n) || !h({
			x: e.x,
			y: c
		}, t, n) || !h({
			x: r,
			y: c
		}, t, n)) return !1;
	}
	return !0;
}
var _ = .04;
function v(e, t) {
	let n = (e) => t.every((t) => t.nx * e.x + t.ny * e.y <= t.b + 1e-7);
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
function y(e, t, n) {
	if (n(t)) return t;
	let r = e, i = t;
	for (let e = 0; e < 22; e++) {
		let e = (r + i) / 2;
		n(e) ? r = e : i = e;
	}
	return r;
}
function b(e, t, n, r, a, o, s, c) {
	if (g(t, r, c)) return t;
	let l = (e, t, n, i) => n - e >= _ && i - t >= _ && g({
		x: e,
		y: t,
		width: n - e,
		height: i - t
	}, r, c), u = t.x, d = t.y, f = t.x + t.width, p = t.y + t.height;
	if (n === "move") {
		if (c) {
			let n = t.x - e.x, i = t.y - e.y, a = (r) => ({
				x: e.x + n * r,
				y: e.y + i * r,
				width: t.width,
				height: t.height
			}), o = 0, s = 1;
			for (let e = 0; e < 24; e++) {
				let e = (o + s) / 2;
				g(a(e), r, c) ? o = e : s = e;
			}
			return a(o);
		}
		let n = t.width, s = t.height, l = [
			i(a, 0, 0),
			i(a, 1, 0),
			i(a, 1, 1),
			i(a, 0, 1)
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
				y: e.y + s
			},
			{
				x: e.x,
				y: e.y + s
			}
		], h = [];
		for (let e = 0; e < 4; e++) {
			let t = l[e], n = l[(e + 1) % 4], r = n.y - t.y, i = -(n.x - t.x), a = r * t.x + i * t.y;
			r * f + i * p > a && (r = -r, i = -i, a = -a);
			let s = -Infinity;
			for (let e of m) s = Math.max(s, r * e.x + i * e.y);
			h.push({
				nx: r / o,
				ny: i,
				b: a - s
			});
		}
		let _ = v({
			x: (u - e.x) * o,
			y: d - e.y
		}, h);
		return {
			x: e.x + _.x / o,
			y: e.y + _.y,
			width: n,
			height: s
		};
	}
	if (s) {
		let e, i;
		return n === "e" || n === "w" ? (e = n === "e" ? t.x : t.x + t.width, i = t.y + t.height / 2) : n === "n" || n === "s" ? (e = t.x + t.width / 2, i = n === "s" ? t.y : t.y + t.height) : (e = n.includes("e") ? t.x : t.x + t.width, i = n.includes("s") ? t.y : t.y + t.height), x(t, e, i, r, c);
	}
	let m = e.x, h = e.y, b = e.x + e.width, S = e.y + e.height;
	for (let e = 0; e < 8; e++) n.includes("w") && (m = y(m, u, (e) => l(e, h, b, S))), n.includes("e") && (b = y(b, f, (e) => l(m, h, e, S))), n.includes("n") && (h = y(h, d, (e) => l(m, e, b, S))), n.includes("s") && (S = y(S, p, (e) => l(m, h, b, e)));
	return {
		x: m,
		y: h,
		width: b - m,
		height: S - h
	};
}
function x(e, t, n, r, i) {
	if (g(e, r, i)) return e;
	let a = (r) => ({
		x: t + (e.x - t) * r,
		y: n + (e.y - n) * r,
		width: e.width * r,
		height: e.height * r
	}), o = 0, s = 1;
	for (let e = 0; e < 24; e++) {
		let e = (o + s) / 2;
		g(a(e), r, i) ? o = e : s = e;
	}
	return a(o);
}
function S(e, t, n) {
	if (g(e, t, n)) return e;
	let r = e.x + e.width / 2, i = e.y + e.height / 2, a = 0, o = 1;
	for (let s = 0; s < 24; s++) {
		let s = (a + o) / 2, c = e.width * s, l = e.height * s;
		g({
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
var C = {
	x: 0,
	y: 0,
	width: 1,
	height: 1
}, w = [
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
function T(e) {
	return w[(w.findIndex((t) => t.id === e) + 1) % w.length].id;
}
var E = {
	min: 2,
	max: 20,
	initial: 8
}, D = .5 - .5 / Math.sqrt(5), O = .5 + .5 / Math.sqrt(5);
function k(e, t, n, r, i, a) {
	let o = i - n, s = a - r, c = ((e - n) * o + (t - r) * s) / (o * o + s * s);
	return {
		x: n + c * o,
		y: r + c * s
	};
}
function A(e, t) {
	let n = (1 + Math.sqrt(5)) / 2, r = e / n, i = t - t / n, a = 2 / Math.PI * Math.log(n), o = Math.hypot(Math.max(r, e - r), Math.max(i, t - i)) * 1.15, s = Math.atan2(-i, e - r), c = Math.PI / 2 * 4.5, l = "";
	for (let e = 0; e <= 120; e++) {
		let t = e / 120 * c, n = o * Math.exp(-a * t), u = s + t, d = r + n * Math.cos(u), f = i + n * Math.sin(u);
		l += `${e === 0 ? "M" : "L"} ${d.toFixed(2)} ${f.toFixed(2)} `;
	}
	return l.trim();
}
function j(e, t, n, r = E.initial) {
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
			o(D), o(O), s(D), s(O);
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
			let e = k(t, 0, 0, 0, t, n);
			i.push({
				x1: t,
				y1: 0,
				x2: e.x,
				y2: e.y
			});
			let r = k(0, n, 0, 0, t, n);
			i.push({
				x1: 0,
				y1: n,
				x2: r.x,
				y2: r.y
			});
			break;
		}
		case "spiral": o(D), o(O), s(D), s(O), a.push(A(t, n));
	}
	return {
		lines: i,
		paths: a
	};
}
//#endregion
//#region src/state.ts
var M = {
	cropping: !1,
	guide: "thirds",
	guideFlip: 0
}, N = /* @__PURE__ */ new Set(), P = (e) => {
	M = {
		...M,
		...e
	};
	for (let e of N) e();
}, F = () => M, I = (e) => M.cropping !== e && P({ cropping: e }), L = (e) => P({ guide: e }), R = () => P({ guide: T(M.guide) }), z = () => P({ guideFlip: (M.guideFlip + 1) % 4 }), B = (e) => (N.add(e), () => void N.delete(e)), ee = () => e.useSyncExternalStore(B, F), V = () => P({
	cropping: !1,
	guide: "thirds",
	guideFlip: 0
}), H = "safelight.crop.options", U = {
	constrain: !0,
	aspect: -1
};
function W() {
	t.variables.register(H, {
		initial: U,
		description: "Crop & Straighten: whether a crop keeps inside the image, and its aspect lock."
	});
}
var te = () => t.variables.get("safelight.crop.options")?.value ?? U, G = (e) => void t.variables.update(H, (t) => ({
	...t,
	...e
}));
function ne() {
	let [n, r] = e.useState(te);
	return e.useEffect(() => t.variables.subscribe(H, (e) => r(e.value)), []), n;
}
function K() {
	let { sourceSize: e } = t.stores.useDevelopStore.getState();
	if (e.width > 0 && e.height > 0) return e.width / e.height;
	let { photos: n, activePhotoId: r } = t.stores.useCatalogStore.getState(), i = n.find((e) => e.id === r);
	return i && i.width > 0 && i.height > 0 ? i.width / i.height : 1;
}
function re() {
	return t.stores.useDevelopStore((e) => e.sourceSize), t.stores.useCatalogStore((e) => {
		let t = e.photos.find((t) => t.id === e.activePhotoId);
		return t ? `${t.width}x${t.height}` : "";
	}), K();
}
var ie = "levelWith", ae = "showGrid", oe = "gridSize", se = "gridColour", q = "gridOpacity", ce = /* @__PURE__ */ new Set([
	ae,
	oe,
	se,
	q
]), J = {
	min: 10,
	max: 100,
	initial: 40
};
function le() {
	t.registerSettings({
		title: "Crop & Straighten",
		fields: [
			{
				key: ie,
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
				key: se,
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
				key: q,
				label: "Grid opacity",
				hint: "How strongly the grid's lines show, in percent.",
				type: "number",
				default: J.initial,
				min: J.min,
				max: J.max,
				step: 5
			}
		]
	});
}
var ue = () => t.settings.get("levelWith", "ctrl") === "right" ? "right" : "ctrl";
function de() {
	let [n, r] = e.useState(ue);
	return e.useEffect(() => t.settings.onChange((e) => {
		e === "levelWith" && r(ue());
	}), []), n;
}
var fe = (e, t) => typeof e == "number" && Number.isFinite(e) ? Math.min(t.max, Math.max(t.min, Math.round(e))) : t.initial, pe = () => ({
	show: t.settings.get(ae, !1) === !0,
	size: fe(t.settings.get(oe, E.initial), E),
	colour: t.settings.get("gridColour", "white") === "black" ? "black" : "white",
	opacity: fe(t.settings.get(q, J.initial), J)
}), me = (e) => t.settings.set(ae, e), he = () => me(!pe().show), ge = (e) => t.settings.set(oe, fe(e, E)), _e = ({ colour: e, opacity: t }) => `rgba(${e === "black" ? "0, 0, 0" : "255, 255, 255"}, ${t / 100})`;
function ve() {
	let [n, r] = e.useState(pe);
	return e.useEffect(() => t.settings.onChange((e) => {
		ce.has(e) && r(pe());
	}), []), n;
}
var ye = "customRatio", be = "savedRatios", xe = {
	width: 16,
	height: 10
}, Se = (e) => typeof e == "number" && Number.isFinite(e) && e > 0, Ce = (e) => typeof e == "object" && e && "width" in e && "height" in e && Se(e.width) && Se(e.height) ? {
	width: e.width,
	height: e.height
} : null, we = (e) => {
	let t = Ce(e);
	return !t || typeof e != "object" || !e || !("name" in e) || typeof e.name != "string" ? null : {
		name: e.name,
		...t
	};
}, Te = ({ width: e, height: t }) => `${e}:${t}`, Ee = (e) => e.name || Te(e), De = () => Ce(t.settings.get("customRatio", null)) ?? xe, Oe = (e) => t.settings.set(ye, e);
function ke() {
	let e = t.settings.get(be, []);
	return Array.isArray(e) ? e.map(we).filter((e) => e !== null) : [];
}
function Ae(e, n) {
	let r = {
		name: e.trim(),
		width: n.width,
		height: n.height
	}, i = Ee(r);
	t.settings.set(be, [...ke().filter((e) => Ee(e) !== i), r]);
}
var je = (e) => t.settings.set(be, ke().filter((t) => Ee(t) !== e));
function Me(n, r) {
	let [i, a] = e.useState(r);
	return e.useEffect(() => t.settings.onChange((e) => {
		e === n && a(r());
	}), [n, r]), i;
}
var Ne = () => Me(ye, De), Pe = () => Me(be, ke), Y = "safelight-crop", X = {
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
function Fe(e) {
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
var Z = (e) => t.cursors.resolve(e), Q = .04, Ie = 12, Le = (e, t, n) => Math.min(n, Math.max(t, e)), $ = (e) => String(Math.round(e * 100) / 100), Re = (e, t, n, r) => `M${$(e)} ${$(t)}H${$(n)}V${$(r)}H${$(e)}Z`, ze = 6, Be = (e) => Math.round(e * 100) / 100, Ve = (e, t, n) => {
	let r = Math.atan2(n, t) * 180 / Math.PI;
	for (; r > 45;) r -= 90;
	for (; r < -45;) r += 90;
	return Be(Le(e + r, -45, 45));
}, He = (e) => ue() === "right" ? e.button === 2 : e.button === 0 && (e.ctrlKey || e.metaKey), Ue = (e, t, n, r, i, a) => {
	let o = (Math.atan2(a - t, i - e) - Math.atan2(r - t, n - e)) * 180 / Math.PI;
	return o > 180 && (o -= 360), o <= -180 && (o += 360), o;
}, We = (e) => `${(-e).toFixed(1)}°`, Ge = 14, Ke = (e, t, n) => {
	let r = e > n.x + n.w / 2, i = t > n.y + n.h / 2;
	return {
		left: r ? e - Ge : e + Ge,
		top: i ? t - Ge : t + Ge,
		transform: r || i ? `translate(${r ? "-100%" : "0"}, ${i ? "-100%" : "0"})` : void 0
	};
}, qe = (e) => {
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
function Je({ rect: n, crop: r, viewCrop: a, inv: o, forward: s, distort: c, straightenDeg: l, aspect: u, imageAspect: d, constrain: f, guide: p, guideFlip: m, grid: h, onChange: g, onCommit: _, onLevel: v, onTurn: y, onTurnEnd: x }) {
	let S = e.useRef(null), [C, w] = e.useState(null), [T, E] = e.useState(null), [D, O] = e.useState(null), k = e.useId(), A = (e) => t.develop.framePoint(e.currentTarget, e.clientX, e.clientY), j = u > 0 ? u / d : 0, M = u > 0 ? 1 / (u * d) : 0, N = (e, t) => ({
		x: n.x + (e - a.x) / a.width * n.w,
		y: n.y + (t - a.y) / a.height * n.h
	}), P = N(r.x, r.y), F = N(r.x + r.width, r.y + r.height), I = P.x, L = P.y, R = F.x - P.x, z = F.y - P.y, B = [
		i(s, 0, 0),
		i(s, 1, 0),
		i(s, 1, 1),
		i(s, 0, 1)
	].map((e) => N(e.x, e.y)), ee = Math.min(B[0].x, B[1].x, B[2].x, B[3].x), V = Math.max(B[0].x, B[1].x, B[2].x, B[3].x), H = `${Re(ee, Math.min(B[0].y, B[1].y, B[2].y, B[3].y), V, Math.max(B[0].y, B[1].y, B[2].y, B[3].y))}${Re(I, L, I + R, L + z)}`, U = B.map((e) => `${$(e.x)},${$(e.y)}`).join(" "), W = `safelight-crop-dim-${k.replace(/:/g, "")}`, te = [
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
	], G = [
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
	], ne = [...te, ...G], K = (e, t) => {
		for (let n of ne) if (Math.abs(e - n.x) <= Ie && Math.abs(t - n.y) <= Ie) return n.id;
		return e >= I && e <= I + R && t >= L && t <= L + z ? "move" : "rotate";
	}, re = (e, t, n) => {
		let r = Be(Le(e.startDeg - Ue(e.cx, e.cy, e.sx, e.sy, t, n), -45, 45));
		E({
			x: t,
			y: n,
			deg: r
		}), r !== e.deg && (e.deg = r, e.turned = !0, y(r, e.startCrop));
	}, ie = (e) => {
		E(null), e.turned && x();
	}, ae = (e) => {
		let t = He(e);
		if (e.button !== 0 && !t) return;
		let { x: n, y: i } = A(e);
		if (e.currentTarget.setPointerCapture(e.pointerId), t) {
			S.current = {
				mode: "level",
				startCrop: r,
				sx: n,
				sy: i
			}, O("level"), w({
				x: n,
				y: i,
				dx: 0,
				dy: 0
			});
			return;
		}
		let a = K(n, i);
		if (O(a), a === "rotate") {
			let e = I + R / 2, t = L + z / 2;
			S.current = {
				mode: a,
				startCrop: r,
				sx: n,
				sy: i,
				cx: e,
				cy: t,
				startDeg: l,
				deg: l,
				turned: !1
			}, E({
				x: n,
				y: i,
				deg: l
			});
		} else S.current = {
			mode: a,
			startCrop: r,
			sx: n,
			sy: i
		};
	}, oe = (e) => {
		let t = S.current;
		if (!t) {
			let { x: t, y: n } = A(e);
			O(ue() === "ctrl" && (e.ctrlKey || e.metaKey) ? "level" : K(t, n));
			return;
		}
		let { x: r, y: i } = A(e);
		if (t.mode === "level") {
			w((e) => e && {
				...e,
				dx: r - t.sx,
				dy: i - t.sy
			});
			return;
		}
		if (t.mode === "rotate") {
			re(t, r, i);
			return;
		}
		let l = (r - t.sx) / n.w * a.width, u = (i - t.sy) / n.h * a.height, p = Ye(t.mode, t.startCrop, l, u, j, M);
		p = f ? b(t.startCrop, p, t.mode, o, s, d, j > 0, c) : Ze(p, a), g(p);
	}, se = (e) => {
		let t = S.current;
		if (S.current = null, t) {
			if (t.mode === "level") {
				let { x: n, y: r } = A(e), i = n - t.sx, a = r - t.sy;
				w(null), Math.abs(i) + Math.abs(a) > ze && v(Ve(l, i, a));
			} else if (t.mode === "rotate") {
				let { x: n, y: r } = A(e);
				re(t, n, r), ie(t);
			} else _();
		}
	}, q = () => {
		let e = S.current;
		S.current = null, e && (e.mode === "level" ? w(null) : e.mode === "rotate" ? ie(e) : _());
	};
	return /* @__PURE__ */ e.createElement("div", {
		className: X.canvas,
		style: { cursor: qe(D) },
		onPointerDown: ae,
		onPointerMove: oe,
		onPointerUp: se,
		onPointerCancel: q,
		onLostPointerCapture: q,
		onContextMenu: (e) => {
			ue() === "right" && e.preventDefault();
		},
		onPointerLeave: () => {
			S.current || O(null);
		}
	}, /* @__PURE__ */ e.createElement("svg", {
		"data-dim": "",
		className: X.layer,
		width: "100%",
		height: "100%"
	}, /* @__PURE__ */ e.createElement("clipPath", { id: W }, /* @__PURE__ */ e.createElement("polygon", { points: U })), /* @__PURE__ */ e.createElement("path", {
		className: X.dim,
		d: H,
		fillRule: "evenodd",
		clipPath: `url(#${W})`
	})), /* @__PURE__ */ e.createElement("div", {
		className: X.box,
		style: {
			left: I,
			top: L,
			width: R,
			height: z
		}
	}, /* @__PURE__ */ e.createElement(Xe, {
		guide: T ? "grid" : p,
		flip: T ? 0 : m,
		grid: h,
		w: R,
		h: z
	})), ne.map((t) => /* @__PURE__ */ e.createElement("div", {
		key: t.id,
		"data-handle": t.id,
		className: X.handle,
		style: {
			left: t.x,
			top: t.y
		}
	})), C && /* @__PURE__ */ e.createElement("svg", {
		className: X.layer,
		width: "100%",
		height: "100%"
	}, /* @__PURE__ */ e.createElement("line", {
		x1: C.x,
		y1: C.y,
		x2: C.x + C.dx,
		y2: C.y + C.dy,
		stroke: "#4aa3ff",
		strokeWidth: 1.5
	})), C && Math.abs(C.dx) + Math.abs(C.dy) > ze && /* @__PURE__ */ e.createElement("div", {
		className: X.readout,
		style: Ke(C.x + C.dx, C.y + C.dy, n)
	}, We(Ve(l, C.dx, C.dy))), T && /* @__PURE__ */ e.createElement("div", {
		className: X.readout,
		style: Ke(T.x, T.y, n)
	}, We(T.deg)));
}
function Ye(e, t, n, r, i, a) {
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
function Xe({ guide: t, flip: n, grid: r, w: i, h: a }) {
	if (i <= 1 || a <= 1) return null;
	let { lines: o, paths: s } = j(t, i, a, r.size), c = t === "grid" ? _e(r) : void 0, l = n === 1 ? `translate(${i} 0) scale(-1 1)` : n === 2 ? `translate(0 ${a}) scale(1 -1)` : n === 3 ? `translate(${i} ${a}) scale(-1 -1)` : void 0;
	return /* @__PURE__ */ e.createElement("svg", {
		className: X.layer,
		width: i,
		height: a
	}, /* @__PURE__ */ e.createElement("g", { transform: l }, !c && o.map((t, n) => /* @__PURE__ */ e.createElement("line", {
		key: `h${n}`,
		x1: t.x1,
		y1: t.y1,
		x2: t.x2,
		y2: t.y2,
		className: X.guideHalo
	})), !c && s.map((t, n) => /* @__PURE__ */ e.createElement("path", {
		key: `hp${n}`,
		d: t,
		fill: "none",
		className: X.guideHalo
	})), o.map((t, n) => /* @__PURE__ */ e.createElement("line", {
		key: n,
		x1: t.x1,
		y1: t.y1,
		x2: t.x2,
		y2: t.y2,
		className: c ? void 0 : X.guide,
		stroke: c,
		strokeWidth: 1
	})), s.map((t, n) => /* @__PURE__ */ e.createElement("path", {
		key: `p${n}`,
		d: t,
		fill: "none",
		className: X.guide,
		strokeWidth: 1
	}))));
}
function Ze(e, t) {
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
var Qe = (e) => ({
	...e,
	crop: m(d(e.straighten, e.transform, K()))
});
function $e({ rect: n }) {
	let r = t.stores.useDevelopStore, i = r((e) => e.params.crop), a = r((e) => e.params.straighten), o = r((e) => e.params.transform), s = r((e) => e.setParam), c = r((e) => e.commitEdit), l = r((e) => !!e.bypassedPanels["core.crop"] || !!e.bypassedPanels["core.transform"]), { region: f, imageAspect: p } = t.develop.useDevelopOverlay(), { guide: h, guideFlip: g } = ee(), { constrain: _, aspect: v } = ne(), y = ve(), b = u(a, o, p), x = d(a, o, p), C = f ?? m(x), w = e.useRef(null), T = e.useRef(null), E = (e) => {
		w.current = e, T.current ??= requestAnimationFrame(() => {
			T.current = null;
			let e = w.current;
			w.current = null, e?.();
		});
	}, D = () => {
		T.current != null && (cancelAnimationFrame(T.current), T.current = null);
		let e = w.current;
		w.current = null, e?.();
	};
	return e.useEffect(() => () => {
		T.current != null && cancelAnimationFrame(T.current), w.current = null;
	}, []), l ? null : /* @__PURE__ */ e.createElement(Je, {
		rect: n,
		crop: i,
		viewCrop: C,
		inv: b,
		forward: x,
		distort: null,
		straightenDeg: a,
		aspect: v === -1 ? p : v,
		imageAspect: p,
		constrain: _,
		guide: h,
		guideFlip: g,
		grid: y,
		onChange: (e) => E(() => s("crop", e)),
		onCommit: () => {
			D(), c("Crop");
		},
		onLevel: (e) => {
			s("straighten", e), _ && s("crop", S(i, u(e, o, p))), c("Straighten");
		},
		onTurn: (e, t) => E(() => {
			s("straighten", e), _ && s("crop", S(t, u(e, o, p)));
		}),
		onTurnEnd: () => {
			D(), c("Straighten");
		}
	});
}
var et = {
	overlay: $e,
	zoomable: !1,
	viewParams: Qe,
	onEscape: () => I(!1)
}, tt = [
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
function nt() {
	let { Panel: n, Slider: r } = t.components, { Button: i, NumberInput: a, Row: o, Section: s, Stack: c, TextInput: l, Toggle: d } = t.ui, f = t.stores.useDevelopStore, { cropping: m, guide: h } = ee(), { constrain: g, aspect: _ } = ne(), v = de(), y = ve(), b = f((e) => e.params.straighten), x = f((e) => e.params.transform), T = f((e) => e.params.crop), D = f((e) => e.setParam), O = f((e) => e.commitEdit), k = re(), A = t.develop.useCanvasToolHeld();
	e.useEffect(() => {
		m && !A && I(!1);
	}, [m, A]);
	let j = e.useRef(null), M = Ne(), N = M.width / M.height, P = Pe(), [F, R] = e.useState(!1), [z, B] = e.useState(""), V = () => {
		R(!1), B("");
	}, H = (e) => {
		if (I(!0), e === 0) {
			G({ aspect: 0 });
			return;
		}
		let t = e === -1 ? k : e;
		G({ aspect: e === -1 ? -1 : t });
		let n = p(t, k);
		g && (n = S(n, u(b, x, k))), D("crop", n), O("Crop");
	}, U = (e) => e === 0 ? _ === 0 : e === -1 ? _ === -1 : _ > 0 && Math.abs(_ - e) < 1e-4, W = (e) => {
		e.key === "Enter" && H(N);
	}, te = () => {
		G({ aspect: -1 }), D("crop", { ...C }), D("straighten", 0), O("Crop reset");
	}, K = /* @__PURE__ */ e.createElement(r, {
		label: "Grid size",
		value: y.size,
		min: E.min,
		max: E.max,
		step: 1,
		defaultValue: E.initial,
		onChange: ge
	});
	return /* @__PURE__ */ e.createElement(n, {
		title: "Crop & Straighten",
		defaultOpen: !1
	}, /* @__PURE__ */ e.createElement(c, { gap: 8 }, /* @__PURE__ */ e.createElement(i, {
		full: !0,
		active: m,
		"aria-pressed": m,
		title: `Drag the edges or corners to crop · ${v === "right" ? "Right-drag" : "Ctrl-drag"} across a line to level`,
		onClick: () => I(!m)
	}, m ? "Done" : "Crop"), m && /* @__PURE__ */ e.createElement(e.Fragment, null, /* @__PURE__ */ e.createElement("div", { className: X.grid }, tt.map((t) => /* @__PURE__ */ e.createElement(i, {
		key: t.label,
		size: "sm",
		active: U(t.ratio),
		onClick: () => H(t.ratio)
	}, t.label))), P.length > 0 && /* @__PURE__ */ e.createElement("div", { className: X.stack }, P.map((t) => {
		let n = Ee(t);
		return /* @__PURE__ */ e.createElement("div", {
			key: n,
			className: X.savedRow
		}, /* @__PURE__ */ e.createElement("div", { className: X.grow }, /* @__PURE__ */ e.createElement(i, {
			size: "sm",
			full: !0,
			active: U(t.width / t.height),
			title: Te(t),
			onClick: () => {
				Oe({
					width: t.width,
					height: t.height
				}), H(t.width / t.height);
			}
		}, n)), /* @__PURE__ */ e.createElement(i, {
			variant: "ghost",
			size: "sm",
			onClick: () => je(n),
			title: "Delete ratio",
			"aria-label": `Delete ratio ${n}`
		}, "×"));
	})), /* @__PURE__ */ e.createElement(o, { gap: 4 }, /* @__PURE__ */ e.createElement(a, {
		min: 1,
		width: "3rem",
		"aria-label": "Custom ratio width",
		title: "The custom ratio's width. Enter applies it.",
		value: M.width,
		onChange: (e) => Oe({
			...M,
			width: e
		}),
		onKeyDown: W
	}), /* @__PURE__ */ e.createElement("span", { className: X.colon }, ":"), /* @__PURE__ */ e.createElement(a, {
		min: 1,
		width: "3rem",
		"aria-label": "Custom ratio height",
		title: "The custom ratio's height. Enter applies it.",
		value: M.height,
		onChange: (e) => Oe({
			...M,
			height: e
		}),
		onKeyDown: W
	}), /* @__PURE__ */ e.createElement(i, {
		size: "sm",
		active: U(N),
		title: "Lock the crop to the width and height typed beside it",
		onClick: () => H(N),
		className: X.customButton
	}, "Custom"), !F && /* @__PURE__ */ e.createElement(i, {
		size: "sm",
		onClick: () => R(!0),
		title: "Save this width and height to the list, to apply in one click"
	}, "Save...")), F && /* @__PURE__ */ e.createElement("form", {
		className: X.saveForm,
		onSubmit: (e) => {
			e.preventDefault(), Ae(z, M), V();
		}
	}, /* @__PURE__ */ e.createElement("div", { className: X.grow }, /* @__PURE__ */ e.createElement(l, {
		value: z,
		onChange: B,
		placeholder: Te(M),
		"aria-label": "Ratio name",
		title: "A name for the list. Left empty, the ratio is listed by its width and height.",
		autoFocus: !0,
		onKeyDown: (e) => {
			e.key === "Escape" && V();
		}
	})), /* @__PURE__ */ e.createElement(i, {
		type: "submit",
		size: "sm"
	}, "Save"), /* @__PURE__ */ e.createElement(i, {
		type: "button",
		variant: "ghost",
		size: "sm",
		title: "Cancel",
		"aria-label": "Cancel saving the ratio",
		onClick: V
	}, "×"))), /* @__PURE__ */ e.createElement(r, {
		label: "Straighten",
		value: Math.round(-b * 10) / 10,
		min: -45,
		max: 45,
		step: .1,
		onChange: (e) => {
			let t = -Math.min(45, Math.max(-45, e));
			D("straighten", t), g && (j.current ||= T, D("crop", S(j.current, u(t, x, k))));
		},
		onCommit: () => {
			j.current = null, O("Straighten");
		}
	}), m && /* @__PURE__ */ e.createElement(s, { title: "Overlay" }, /* @__PURE__ */ e.createElement("div", { className: X.grid }, w.map((t) => /* @__PURE__ */ e.createElement(i, {
		key: t.id,
		size: "sm",
		active: h === t.id,
		title: "O cycles · Shift+O flips",
		onClick: () => L(t.id)
	}, t.label))), h === "grid" && K), /* @__PURE__ */ e.createElement(d, {
		label: "Constrain to image",
		checked: g,
		onChange: (e) => G({ constrain: e })
	}), !m && /* @__PURE__ */ e.createElement(d, {
		label: "Show grid",
		title: "A grid over the photo, for checking horizons, verticals and lens distortion. Its shortcut is under Preferences ▸ Shortcuts.",
		checked: y.show,
		onChange: me
	}), !m && y.show && K, /* @__PURE__ */ e.createElement(i, {
		full: !0,
		onClick: te
	}, "Reset crop")));
}
//#endregion
//#region src/GridOverlay.tsx
var rt = "safelight.crop.grid";
function it(e, t, n, r) {
	let i = [];
	for (let a = 1; a < n; a++) {
		let o = e + a / n * t;
		o > 0 && o < r && i.push(o);
	}
	return i;
}
function at() {
	let { rect: n, imageRect: r } = t.develop.useDevelopOverlay(), { cropping: i } = ee(), a = ve();
	if (!a.show || i || !n || !r) return null;
	let o = _e(a), s = it(r.x - n.x, r.w, a.size, n.w), c = it(r.y - n.y, r.h, a.size, n.h);
	return /* @__PURE__ */ e.createElement("svg", {
		className: X.photoGrid,
		style: {
			left: n.x,
			top: n.y,
			width: n.w,
			height: n.h
		}
	}, s.map((t) => /* @__PURE__ */ e.createElement("line", {
		key: `x${t}`,
		x1: t,
		y1: 0,
		x2: t,
		y2: n.h,
		stroke: o,
		strokeWidth: 1
	})), c.map((t) => /* @__PURE__ */ e.createElement("line", {
		key: `y${t}`,
		x1: 0,
		y1: t,
		x2: n.w,
		y2: t,
		stroke: o,
		strokeWidth: 1
	})));
}
//#endregion
//#region src/stages.ts
var ot = "safelight.crop.geometry", st = "// The view's point (output, crop coordinates) to source UV: through the crop\n// to the transformed image, then the geometry transform's inverse (straighten,\n// perspective, stretch, scale, offset), which is independent of the crop. vUv\n// already has V flipped, so both are in top-left-origin image space.\nvec2 cropTransformUV(vec2 o) {\n  vec2 p = uCrop.xy + o * uCrop.zw;\n  vec3 q = uInvTransform * vec3(p, 1.0);\n  return q.xy / q.z;\n}", ct = (e, t) => [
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
function lt(e, t) {
	let n = e * Math.PI / 180, i = [
		Math.cos(n),
		-Math.sin(n),
		0,
		Math.sin(n),
		Math.cos(n),
		0,
		0,
		0,
		1
	], a = t.perspectiveH / 100 * .6, o = t.perspectiveV / 100 * .6, s = 1.5 ** (t.aspect / 100), c = 2 ** ((t.scale - 100) / 200), l = r(i, ct(t.flipH ? -1 : 1, t.flipV ? -1 : 1));
	l = r(l, [
		1,
		0,
		0,
		0,
		1,
		0,
		-a,
		-o,
		1
	]), l = r(l, ct(1 / s, s)), l = r(l, ct(1 / c, 1 / c));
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
function ut(e) {
	return {
		id: ot,
		name: "Crop & Straighten",
		phase: "geometry",
		anchor: "geometry",
		glsl: "",
		helpers: st,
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
			uInvTransform: lt(e.straighten, e.transform)
		})
	};
}
//#endregion
//#region src/index.tsx
var dt = "core.crop", ft = "safelight.crop.styles", pt = 3, mt = null;
function ht(e) {
	n(e), V(), W(), le(), e.registerStylesheet({
		id: ft,
		css: Fe(e.ui.tokens)
	}), e.registerSlot({
		id: rt,
		slot: "develop-canvas-overlay",
		component: at
	}), e.registerProcessingStage(ut(3)), e.registerPanel({
		id: dt,
		title: "Crop & Straighten",
		component: nt,
		defaultDock: {
			module: "develop",
			direction: "right",
			order: 3,
			width: 280,
			height: 150
		},
		modules: ["develop"],
		onReset: () => {
			G({ aspect: -1 }), e.stores.useDevelopStore.getState().resetParams(["crop", "straighten"], "Reset Crop & Straighten");
		}
	}), mt?.(), mt = B(() => e.develop.setCanvasTool(F().cropping ? et : null));
	let t = (e) => () => {
		F().cropping && e();
	};
	e.registerKeybinding({
		id: "crop.cycleGuide",
		label: "Cycle crop guide",
		category: "Develop",
		defaultCombo: "O",
		handler: t(R)
	}), e.registerKeybinding({
		id: "crop.flipGuide",
		label: "Flip crop guide",
		category: "Develop",
		defaultCombo: "Shift+O",
		handler: t(z)
	}), e.registerKeybinding({
		id: "crop.toggleGrid",
		label: "Show grid",
		category: "Develop",
		defaultCombo: "Ctrl+Alt+O",
		handler: he
	});
}
function gt() {
	mt?.(), mt = null, V();
}
//#endregion
export { pt as LINE, dt as PANEL_ID, ft as STYLESHEET_ID, ht as activate, gt as deactivate };

//# sourceMappingURL=index.js.map