import { ref as S, watch as G, onMounted as X, onBeforeUnmount as V, openBlock as $, createElementBlock as q, normalizeStyle as Z, createElementVNode as K, shallowRef as pe, computed as ve, useId as ye, createBlock as ee, Teleport as me, withKeys as R, withModifiers as Y, createCommentVNode as M, withDirectives as be, unref as u, normalizeClass as ge, toDisplayString as H, createVNode as he, Fragment as we, renderList as ke, vShow as Se, nextTick as F } from "vue";
const te = Object.freeze({
  blink: "眨眼",
  wave: "挥手",
  chew: "啃竹子",
  look: "歪头张望",
  nap: "打瞌睡",
  stretch: "伸懒腰",
  sniff: "闻竹叶",
  cheer: "举爪庆祝",
  peek: "捂脸偷看",
  hop: "蹦一下"
}), xe = {
  blink: 180,
  wave: 1100,
  chew: 1440,
  look: 1900,
  nap: 5e3,
  stretch: 1750,
  sniff: 1750,
  cheer: 1600,
  peek: 1850,
  hop: 1100,
  land: 620,
  shake: 680
}, ne = (o, g) => {
  const n = o.__vccOpts || o;
  for (const [y, d] of g)
    n[y] = d;
  return n;
}, Pe = ["data-action"], Te = {
  __name: "PandaSprite",
  props: {
    visible: Boolean,
    dragging: Boolean,
    paused: Boolean,
    reaction: { type: String, default: "" },
    tilt: { type: Number, default: 0 }
  },
  setup(o, { expose: g }) {
    const n = o, y = [
      ["blink", 2600],
      ["chew", 4200],
      ["sniff", 4600],
      ["look", 5300],
      ["peek", 4500],
      ["nap", 7200],
      ["stretch", 900],
      ["hop", 5300]
    ], d = S("idle"), s = S(0), E = S(!1), x = S(!0);
    let f, P, a = 0;
    function t(w) {
      clearTimeout(P), d.value === w && (s.value += 1), d.value = w, P = setTimeout(() => {
        d.value = "idle", h();
      }, xe[w]);
    }
    function h() {
      const [w, B] = y[a];
      P = setTimeout(() => {
        a = (a + 1) % y.length, t(w);
      }, B);
    }
    function p(w) {
      return !Object.hasOwn(te, w) || !n.visible || n.paused || n.dragging || E.value || x.value || n.reaction === "busy" ? !1 : (t(w), !0);
    }
    function v() {
      d.value === "idle" && p("wave");
    }
    function L() {
      x.value = document.hidden;
    }
    function C(w) {
      E.value = w.matches;
    }
    return G(
      [() => n.visible, () => n.dragging, () => n.paused, () => n.reaction, E, x],
      ([w, B, m, b, A, I], [e, c, , r, , k] = []) => {
        clearTimeout(P), d.value = "idle", !(!w || m || A || I) && (B ? d.value = "carry" : b === "busy" ? d.value = "waiting" : c ? t("land") : b === "error" && r !== b ? t("shake") : b === "success" && r !== b ? t("cheer") : !e || k ? t("wave") : h());
      }
    ), X(() => {
      f = window.matchMedia("(prefers-reduced-motion: reduce)"), C(f), L(), f.addEventListener("change", C), document.addEventListener("visibilitychange", L);
    }), V(() => {
      clearTimeout(P), f == null || f.removeEventListener("change", C), typeof document < "u" && document.removeEventListener("visibilitychange", L);
    }), g({ greet: v, playAction: p }), (w, B) => ($(), q("span", {
      key: s.value,
      class: "panda-sprite",
      "data-action": d.value,
      style: Z({ "--carry-tilt": `${o.tilt}deg` }),
      "aria-hidden": "true"
    }, [...B[0] || (B[0] = [
      K("span", { class: "panda-rest" }, null, -1),
      K("span", { class: "panda-pose" }, null, -1)
    ])], 12, Pe));
  }
}, Le = /* @__PURE__ */ ne(Te, [["__scopeId", "data-v-206055d1"]]), z = { x: 1, y: 1 }, Be = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1]
};
function _(o, g, n) {
  return Math.min(n, Math.max(g, o));
}
function Ee(o) {
  try {
    const { x: g, y: n } = JSON.parse(window.localStorage.getItem(o)) || z;
    if (Number.isFinite(g) && Number.isFinite(n))
      return { x: _(g, 0, 1), y: _(n, 0, 1) };
  } catch {
  }
  return z;
}
function Ce(o, g) {
  const n = pe(null), y = S(!1), d = S(0), s = S(!1), E = S(!1), x = ve(() => n.value && {
    "--pet-x": `${n.value.x}px`,
    "--pet-y": `${n.value.y}px`
  });
  let f = z, P, a, t, h = !1;
  function p(e, c) {
    const { left: r, right: k, top: D, bottom: N } = P;
    n.value = { x: _(e, r, k), y: _(c, D, N) }, s.value = n.value.x < (r + k) / 2, E.value = n.value.y < (D + N) / 2;
  }
  function v() {
    var D;
    if (!((D = o.value) != null && D.offsetWidth)) return;
    const e = (a == null ? void 0 : a.width) ?? document.documentElement.clientWidth, c = (a == null ? void 0 : a.height) ?? document.documentElement.clientHeight, r = ((a == null ? void 0 : a.offsetLeft) ?? 0) + 12, k = ((a == null ? void 0 : a.offsetTop) ?? 0) + 12;
    P = {
      left: r,
      top: k,
      right: Math.max(r, r + e - o.value.offsetWidth - 24),
      bottom: Math.max(k, k + c - o.value.offsetHeight - 24)
    }, t ? p(n.value.x, n.value.y) : p(r + f.x * (P.right - r), k + f.y * (P.bottom - k));
  }
  function L() {
    const { left: e, right: c, top: r, bottom: k } = P;
    f = {
      x: c === e ? f.x : (n.value.x - e) / (c - e),
      y: k === r ? f.y : (n.value.y - r) / (k - r)
    };
    try {
      window.localStorage.setItem(g, JSON.stringify(f));
    } catch {
    }
  }
  function C(e) {
    if (!e.isPrimary || e.button !== 0 || !n.value) return;
    const { clientX: c, clientY: r, pointerId: k } = e;
    t = { id: k, x: c, y: r, origin: n.value, lastX: c }, h = !1, e.currentTarget.setPointerCapture(k);
  }
  function w(e) {
    if ((t == null ? void 0 : t.id) !== e.pointerId) return;
    const c = e.clientX - t.x, r = e.clientY - t.y, k = e.pointerType === "touch" ? 9 : 5;
    !y.value && Math.hypot(c, r) < k || (y.value = !0, d.value = _((e.clientX - t.lastX) * 0.65, -14, 14), t.lastX = e.clientX, p(t.origin.x + c, t.origin.y + r));
  }
  function B(e) {
    (t == null ? void 0 : t.id) === e.pointerId && (t = void 0, h = y.value, y.value = !1, d.value = 0, h && L());
  }
  function m(e) {
    const c = h && (e.detail > 0 || !!e.pointerType);
    return h = !1, c;
  }
  function b() {
    f = z, v(), P && L();
  }
  function A(e) {
    if (!n.value || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Home") {
      e.preventDefault(), b();
      return;
    }
    const c = Be[e.key];
    if (!c) return;
    e.preventDefault();
    const r = e.shiftKey ? 64 : 16;
    p(n.value.x + c[0] * r, n.value.y + c[1] * r), L();
  }
  function I({ clientX: e, clientY: c }) {
    p(e - o.value.offsetWidth / 2, c - o.value.offsetHeight / 2), L();
  }
  return X(() => {
    a = window.visualViewport, f = Ee(g), v(), window.addEventListener("resize", v), a == null || a.addEventListener("resize", v), a == null || a.addEventListener("scroll", v);
  }), V(() => {
    typeof window < "u" && window.removeEventListener("resize", v), a == null || a.removeEventListener("resize", v), a == null || a.removeEventListener("scroll", v);
  }), {
    dragging: y,
    tilt: d,
    nearLeft: s,
    nearTop: E,
    positionStyle: x,
    startDrag: C,
    moveDrag: w,
    endDrag: B,
    wasDragClick: m,
    moveByKey: A,
    resetPosition: b,
    placeAt: I,
    reflowPet: v
  };
}
const Ae = ["onKeydown"], Ke = { role: "status" }, $e = {
  key: 0,
  class: "pet-message"
}, qe = ["aria-label", "aria-describedby", "aria-busy"], De = ["id"], Ie = {
  key: 0,
  class: "pet-label",
  "aria-hidden": "true"
}, Oe = ["aria-controls", "aria-expanded"], Me = ["id"], _e = ["aria-expanded", "disabled"], Ne = {
  key: 0,
  class: "pet-actions"
}, He = ["onClick"], ze = {
  __name: "BambooPanda",
  props: {
    visible: { type: Boolean, default: !0 },
    label: { type: String, default: "与熊猫互动" },
    hint: { type: String, default: "点击互动 · 拖动位置" },
    message: { type: String, default: "" },
    reaction: { type: String, default: "" },
    storageKey: { type: String, default: "bamboo-panda" }
  },
  emits: ["activate"],
  setup(o, { expose: g, emit: n }) {
    const y = o, d = n, s = ye(), E = S(null), x = S(null), f = S(null), P = S(null), a = S(null), t = S(!1), h = S(!1), p = S(!1), v = S(!1), L = `${y.storageKey}-motion-paused`, {
      dragging: C,
      tilt: w,
      nearLeft: B,
      nearTop: m,
      positionStyle: b,
      startDrag: A,
      moveDrag: I,
      endDrag: e,
      wasDragClick: c,
      moveByKey: r,
      resetPosition: k,
      placeAt: D,
      reflowPet: N
    } = Ce(E, `${y.storageKey}-position`);
    function ae(i) {
      var l;
      i.pointerType !== "touch" && ((l = x.value) == null || l.greet());
    }
    function ie(i) {
      var l;
      c(i) || (t.value = !1, p.value = !1, (l = x.value) == null || l.playAction("wave"), d("activate", i));
    }
    async function W() {
      var i;
      p.value = !1, h.value = !1, t.value = !0, await F(), (i = P.value) == null || i.focus({ preventScroll: !0 });
    }
    function se(i) {
      i.currentTarget.contains(i.relatedTarget) || (t.value = !1);
    }
    function O() {
      var i;
      t.value = !1, (i = f.value) == null || i.focus({ preventScroll: !0 });
    }
    function le(i) {
      t.value && (i.stopPropagation(), O());
    }
    async function re() {
      var i;
      t.value = !1, p.value = !0, await F(), (i = a.value) == null || i.focus({ preventScroll: !0 });
    }
    function U() {
      var i;
      (i = E.value) == null || i.focus({ preventScroll: !0 });
    }
    function j() {
      p.value = !1, U();
    }
    function ue(i) {
      i.detail > 0 && D(i), j();
    }
    function ce() {
      v.value = !v.value;
      try {
        window.localStorage.setItem(L, String(v.value));
      } catch {
      }
      O();
    }
    function de() {
      k(), O();
    }
    function J(i) {
      var l;
      return ((l = x.value) == null ? void 0 : l.playAction(i)) ?? !1;
    }
    function fe(i) {
      O(), J(i);
    }
    return G(() => y.visible, (i) => {
      i ? N() : (p.value = !1, t.value = !1);
    }, { flush: "post" }), X(() => {
      try {
        v.value = window.localStorage.getItem(L) === "true";
      } catch {
      }
    }), g({ focus: U, playAction: J }), (i, l) => ($(), ee(me, { to: "body" }, [
      p.value ? ($(), q("button", {
        key: 0,
        ref_key: "placement",
        ref: a,
        class: "pet-placement",
        type: "button",
        "aria-label": "选择宠物位置，按 Esc 取消",
        onClick: ue,
        onKeydown: R(Y(j, ["stop"]), ["esc"])
      }, null, 40, Ae)) : M("", !0),
      be(K("div", {
        class: ge(["bamboo-panda", { "is-positioned": u(b), "is-dragging": u(C), "near-left": u(B), "near-top": u(m) }]),
        style: Z(u(b)),
        onFocusout: se,
        onKeydown: R(le, ["esc"])
      }, [
        K("div", Ke, [
          p.value || o.message ? ($(), q("p", $e, H(p.value ? "点击页面放置熊猫，按 Esc 取消。" : o.message), 1)) : M("", !0)
        ]),
        K("button", {
          ref_key: "pet",
          ref: E,
          class: "pet-button",
          type: "button",
          "aria-label": o.label,
          "aria-describedby": `${u(s)}-instructions`,
          "aria-busy": o.reaction === "busy",
          onPointerdown: l[0] || (l[0] = (...T) => u(A) && u(A)(...T)),
          onPointermove: l[1] || (l[1] = (...T) => u(I) && u(I)(...T)),
          onPointerup: l[2] || (l[2] = (...T) => u(e) && u(e)(...T)),
          onPointercancel: l[3] || (l[3] = (...T) => u(e) && u(e)(...T)),
          onLostpointercapture: l[4] || (l[4] = (...T) => u(e) && u(e)(...T)),
          onPointerenter: ae,
          onKeydown: l[5] || (l[5] = (...T) => u(r) && u(r)(...T)),
          onContextmenu: Y(W, ["prevent"]),
          onClick: ie
        }, [
          he(Le, {
            ref_key: "panda",
            ref: x,
            visible: o.visible,
            dragging: u(C),
            paused: v.value,
            reaction: o.reaction,
            tilt: u(w)
          }, null, 8, ["visible", "dragging", "paused", "reaction", "tilt"])
        ], 40, qe),
        K("span", {
          id: `${u(s)}-instructions`,
          class: "pet-instructions"
        }, "按方向键移动，按 Home 回到右下角。", 8, De),
        o.hint && !o.message && !t.value && !p.value && !u(C) ? ($(), q("span", Ie, H(o.hint), 1)) : M("", !0),
        K("button", {
          ref_key: "optionsButton",
          ref: f,
          class: "pet-options-button",
          type: "button",
          "aria-label": "宠物设置",
          "aria-controls": t.value ? `${u(s)}-options` : void 0,
          "aria-expanded": t.value,
          onClick: l[6] || (l[6] = (T) => t.value ? O() : W())
        }, [...l[8] || (l[8] = [
          K("span", { "aria-hidden": "true" }, "⋯", -1)
        ])], 8, Oe),
        t.value ? ($(), q("div", {
          key: 1,
          id: `${u(s)}-options`,
          class: "pet-options"
        }, [
          K("button", {
            ref_key: "placeButton",
            ref: P,
            type: "button",
            onClick: re
          }, "点选位置", 512),
          K("button", {
            type: "button",
            onClick: ce
          }, H(v.value ? "开启动作" : "暂停动作"), 1),
          K("button", {
            type: "button",
            onClick: de
          }, "回到右下角"),
          K("button", {
            type: "button",
            "aria-expanded": h.value,
            disabled: v.value || o.reaction === "busy",
            onClick: l[7] || (l[7] = (T) => h.value = !h.value)
          }, " 预览动作 ", 8, _e),
          h.value ? ($(), q("div", Ne, [
            ($(!0), q(we, null, ke(u(te), (T, Q) => ($(), q("button", {
              key: Q,
              type: "button",
              onClick: (Ve) => fe(Q)
            }, H(T), 9, He))), 128))
          ])) : M("", !0)
        ], 8, Me)) : M("", !0)
      ], 38), [
        [Se, o.visible]
      ])
    ]));
  }
}, oe = /* @__PURE__ */ ne(ze, [["__scopeId", "data-v-c982faed"]]);
function Xe(o) {
  if (!(o != null && o.trim())) return;
  let g;
  try {
    g = new URL(o, window.location.origin);
  } catch {
    console.warn("[SQLBot] 智能体脚本地址无效。");
    return;
  }
  const n = g.searchParams.get("id");
  if (!["http:", "https:"].includes(g.protocol) || !n) {
    console.warn("[SQLBot] 请使用带 id 参数的 HTTP 或 HTTPS 脚本地址。");
    return;
  }
  const y = `sqlbot-assistant-float-script-${n}`, d = document.getElementById(y);
  if (d) return { id: n, script: d };
  const s = document.createElement("script");
  return s.id = y, s.src = g.href, s.async = !0, document.head.appendChild(s), { id: n, script: s };
}
const Fe = {
  __name: "SqlbotPanda",
  props: {
    source: { type: String, required: !0 },
    storageKey: { type: String, default: "bamboo-panda-sqlbot" }
  },
  setup(o, { expose: g }) {
    const n = o, y = S(null), d = S(!1), s = S(""), E = {
      busy: "正在连接智能助手…",
      error: "小助手暂时无法连接，请刷新页面重试。"
    };
    let x, f, P, a, t, h, p, v = !1;
    function L() {
      v = !0, clearTimeout(p), s.value === "busy" && (s.value = "error");
    }
    async function C() {
      var b, A;
      const m = getComputedStyle(a).display !== "none";
      m !== d.value && (d.value = m, await F(), m ? (b = a.querySelector("iframe")) == null || b.focus() : (A = y.value) == null || A.focus());
    }
    function w() {
      if (P) {
        clearTimeout(p), s.value = "", P.click();
        return;
      }
      if (!x || v) {
        s.value = "error";
        return;
      }
      s.value !== "busy" && (s.value = "busy", p = setTimeout(() => {
        s.value = "error";
      }, 5e3));
    }
    function B() {
      const m = document.getElementById(`sqlbot-assistant-root-${x.id}`), b = m == null ? void 0 : m.querySelector(".sqlbot-assistant-chat-button"), A = m == null ? void 0 : m.querySelector("#sqlbot-assistant-chat-container");
      !b || !A || (f = m, P = b, a = A, m.classList.add("bamboo-panda-sqlbot-widget"), t.disconnect(), h = new MutationObserver(C), h.observe(a, { attributes: !0, attributeFilter: ["style", "class"] }), C(), s.value === "busy" ? w() : s.value = "");
    }
    return X(() => {
      x = Xe(n.source), x && (x.script.addEventListener("error", L), t = new MutationObserver(B), t.observe(document.body, { childList: !0 }), B());
    }), V(() => {
      clearTimeout(p), t == null || t.disconnect(), h == null || h.disconnect(), f == null || f.classList.remove("bamboo-panda-sqlbot-widget"), x == null || x.script.removeEventListener("error", L);
    }), g({
      playAction(m) {
        var b;
        return ((b = y.value) == null ? void 0 : b.playAction(m)) ?? !1;
      }
    }), (m, b) => ($(), ee(oe, {
      ref_key: "pet",
      ref: y,
      label: "打开智能助手",
      hint: "点击问数 · 拖动位置",
      visible: !d.value,
      reaction: s.value,
      message: E[s.value],
      "storage-key": o.storageKey,
      onActivate: w
    }, null, 8, ["visible", "reaction", "message", "storage-key"]));
  }
}, Ue = {
  install(o) {
    o.component("BambooPanda", oe), o.component("SqlbotPanda", Fe);
  }
};
export {
  oe as BambooPanda,
  te as PANDA_ACTIONS,
  Fe as SqlbotPanda,
  Ue as default
};
