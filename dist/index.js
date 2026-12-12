//#region src/model.ts
var e = "reference-view", t = `${e}.pane`, n = `${e}.toolbar`, r = `${e}.use`, i = `${e}.toggle`, a = "reference.photo", o = "The photo Reference View shows beside the open photo, or null while it shows none. { photoId, name }.", s = [
	"photoId",
	"shown",
	"layout"
];
function c(e) {
	let t = e("photoId"), n = e("shown"), r = e("layout");
	return {
		photoId: typeof t == "string" ? t : null,
		shown: n === !0,
		layout: r === "above" ? "above" : "beside"
	};
}
function l(e, t, n) {
	return e.photoId !== null && n(e.photoId) ? {
		...e,
		shown: !e.shown
	} : t === null ? {
		...e,
		shown: !1
	} : {
		...e,
		photoId: t,
		shown: !0
	};
}
function u(e, t) {
	return !e.shown || !t || t.id !== e.photoId ? null : {
		photoId: t.id,
		name: t.filename
	};
}
var d = 256, f = 256, p = 4096;
function m(e, t, n, r, i) {
	if (e <= 0 || t <= 0 || r <= 0 || i <= 0) return 0;
	let a = Math.min(e / r, t / i), o = Math.max(r, i) * a * n;
	return Math.min(Math.max(Math.ceil(o / d) * d, f), p);
}
//#endregion
//#region src/rt.ts
var h, g;
function _(e) {
	g = e, h = e.react;
}
//#endregion
//#region src/icons.tsx
function v({ size: e, children: t }) {
	return /* @__PURE__ */ h.createElement("svg", {
		width: e,
		height: e,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 2,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		"aria-hidden": !0
	}, t);
}
var y = ({ size: e = 13 }) => /* @__PURE__ */ h.createElement(v, { size: e }, /* @__PURE__ */ h.createElement("rect", {
	x: 3,
	y: 4,
	width: 18,
	height: 16,
	rx: 2
}), /* @__PURE__ */ h.createElement("line", {
	x1: 12,
	y1: 4,
	x2: 12,
	y2: 20
})), b = ({ size: e = 13 }) => /* @__PURE__ */ h.createElement(v, { size: e }, /* @__PURE__ */ h.createElement("rect", {
	x: 3,
	y: 4,
	width: 18,
	height: 16,
	rx: 2
}), /* @__PURE__ */ h.createElement("line", {
	x1: 3,
	y1: 12,
	x2: 21,
	y2: 12
})), x = ({ size: e = 13 }) => /* @__PURE__ */ h.createElement(v, { size: e }, /* @__PURE__ */ h.createElement("line", {
	x1: 6,
	y1: 6,
	x2: 18,
	y2: 18
}), /* @__PURE__ */ h.createElement("line", {
	x1: 18,
	y1: 6,
	x2: 6,
	y2: 18
})), S = null;
function C() {
	if (!S) throw Error("Reference View's store is used before activate()");
	return S;
}
var w = (e) => s.includes(e), T = () => g.stores.useCatalogStore.getState(), E = (e) => e === null ? void 0 : T().photos.find((t) => t.id === e);
function D(e) {
	let t = C().getState();
	for (let n of s) n in e && e[n] !== t[n] && g.settings.set(n, e[n]);
	C().setState(e);
}
function O() {
	D(l(C().getState(), T().activePhotoId, (e) => E(e) !== void 0));
}
function k(e) {
	D({
		photoId: e,
		shown: !0
	});
}
var A = (e, t) => e === t || e !== null && t !== null && e.photoId === t.photoId && e.name === t.name;
function j() {
	let { photoId: e } = C().getState(), t = u(C().getState(), E(e));
	A(g.variables.get("reference.photo")?.value ?? null, t) || g.variables.update(a, () => t);
}
function M() {
	S = g.stores.create()(() => c((e) => g.settings.get(e, void 0))), g.variables.register(a, {
		initial: null,
		description: o
	});
	let e = [
		g.settings.onChange((e, t) => {
			if (!w(e)) return;
			let n = c((n) => n === e ? t : C().getState()[n]);
			C().setState({ [e]: n[e] });
		}),
		C().subscribe(j),
		g.stores.useCatalogStore.subscribe((e, t) => {
			e.photos !== t.photos && j();
		})
	];
	return j(), () => {
		for (let t of e) t();
		S = null;
	};
}
//#endregion
//#region src/ReferencePane.tsx
var N = 250, P = 12, F = (e) => ({
	format: "image/jpeg",
	quality: .92,
	longEdge: e,
	colorSpace: "srgb",
	sharpenAmount: 0,
	includeMetadata: !1
});
function I(e, t, n) {
	let [r, i] = h.useState(null), a = h.useRef(null), o = h.useRef(0), s = h.useRef(null), c = h.useCallback((e) => {
		a.current && URL.revokeObjectURL(a.current), a.current = e, i(e);
	}, []);
	return h.useEffect(() => {
		let t = !0;
		return s.current = null, i(null), g.catalog.readPreview(e).then((e) => {
			t && e && a.current === null && c(URL.createObjectURL(e));
		}), () => {
			t = !1, o.current++, a.current && URL.revokeObjectURL(a.current), a.current = null;
		};
	}, [e, c]), h.useEffect(() => {
		if (t <= 0) return;
		let r = s.current;
		if (r && r.stamp === n && r.edge >= t) return;
		let i = ++o.current, a = setTimeout(() => {
			let r = g.stores.useCatalogStore.getState().photos.find((t) => t.id === e);
			r && g.export.renderPhotos([r], F(t), void 0, { processors: !1 }).then(([e]) => {
				i === o.current && e?.blob && (s.current = {
					edge: t,
					stamp: n
				}, c(URL.createObjectURL(e.blob)));
			}).catch((e) => console.warn("[reference-view] couldn't render the reference photo:", e));
		}, r ? N : 0);
		return () => clearTimeout(a);
	}, [
		e,
		t,
		n,
		c
	]), r;
}
function L({ photo: e }) {
	let t = h.useRef(null), [n, r] = h.useState(null);
	h.useEffect(() => {
		let e = t.current;
		if (!e) return;
		let n = new ResizeObserver((e) => {
			let { width: t, height: n } = e[e.length - 1].contentRect;
			r((e) => e && e.w === t && e.h === n ? e : {
				w: t,
				h: n
			});
		});
		return n.observe(e), () => n.disconnect();
	}, []);
	let i = n ? m(n.w, n.h, window.devicePixelRatio || 1, e.width, e.height) : 0, a = g.catalog.useEditedAt(e.id), o = I(e.id, i, a), s = g.i18n.useT();
	return /* @__PURE__ */ h.createElement("div", {
		ref: t,
		style: {
			position: "relative",
			flex: "1 1 0",
			minWidth: 0,
			minHeight: 0
		}
	}, o && /* @__PURE__ */ h.createElement("img", {
		src: o,
		alt: s("Reference photo {name}", { name: e.filename }),
		draggable: !1,
		style: {
			position: "absolute",
			inset: 0,
			width: "100%",
			height: "100%",
			objectFit: "contain"
		}
	}));
}
function R() {
	let { photoId: e, shown: t, layout: n } = C()(), r = g.stores.useCatalogStore((t) => e === null ? void 0 : t.photos.find((t) => t.id === e)), i = g.i18n.useT();
	if (!t || !r) return null;
	let { Button: a, Row: o, tokens: s } = g.ui, c = n === "above", l = c ? "beside" : "above";
	return /* @__PURE__ */ h.createElement("div", {
		"data-canvas-beside": n,
		style: {
			flex: "0 0 50%",
			display: "flex",
			flexDirection: "column",
			minWidth: 0,
			minHeight: 0,
			paddingRight: c ? 0 : P,
			paddingBottom: c ? P : 0,
			boxSizing: "border-box"
		}
	}, /* @__PURE__ */ h.createElement(o, {
		gap: 6,
		style: {
			marginBottom: 6,
			padding: "2px 2px 2px 8px",
			background: s.surface2,
			border: `1px solid ${s.border}`,
			borderRadius: 4,
			fontSize: s.textSm,
			color: s.textMuted
		}
	}, /* @__PURE__ */ h.createElement("span", { style: { color: s.textSecondary } }, i("Reference")), /* @__PURE__ */ h.createElement("span", {
		title: r.relPath,
		style: {
			flex: "1 1 auto",
			minWidth: 0,
			overflow: "hidden",
			textOverflow: "ellipsis",
			whiteSpace: "nowrap",
			color: s.textPrimary
		}
	}, r.filename), /* @__PURE__ */ h.createElement(a, {
		size: "sm",
		variant: "ghost",
		"aria-label": i(c ? "Show the reference beside" : "Show the reference above"),
		title: i(c ? "Show the reference beside the photo you're editing" : "Show the reference above the photo you're editing"),
		onClick: () => D({ layout: l })
	}, c ? /* @__PURE__ */ h.createElement(y, null) : /* @__PURE__ */ h.createElement(b, null)), /* @__PURE__ */ h.createElement(a, {
		size: "sm",
		variant: "ghost",
		"aria-label": i("Close the reference"),
		title: i("Close the reference"),
		onClick: () => D({ shown: !1 })
	}, /* @__PURE__ */ h.createElement(x, null))), /* @__PURE__ */ h.createElement(L, { photo: r }));
}
//#endregion
//#region src/index.tsx
function z() {
	let { photoId: e, shown: t } = C()(), n = g.stores.useCatalogStore((t) => e !== null && t.photos.some((t) => t.id === e)), r = g.keybindings.getBinding(i), a = g.i18n.useT(), { StatusButton: o } = g.ui;
	return /* @__PURE__ */ h.createElement(o, {
		pressed: t && n,
		title: r ? a("Show a reference photo beside this one ({key})", { key: r }) : a("Show a reference photo beside this one"),
		onClick: O
	}, a("Reference"));
}
var B = null;
function V(e) {
	_(e), B = M(), e.registerSlot({
		id: t,
		slot: "develop-canvas-beside",
		component: R
	}), e.registerSlot({
		id: n,
		slot: "develop-toolbar",
		component: z
	}), e.registerGridMenuItem({
		id: r,
		label: "Use as reference photo",
		enabled: (e) => e.length === 1,
		onClick: (e) => {
			e.length === 1 && k(e[0]);
		}
	}), e.registerKeybinding({
		id: i,
		label: "Show reference photo",
		category: "Develop",
		defaultCombo: "Shift+R",
		handler: () => {
			e.navigation.current() === "develop" && O();
		}
	});
}
function H() {
	B?.(), B = null;
}
//#endregion
export { V as activate, H as deactivate };

//# sourceMappingURL=index.js.map