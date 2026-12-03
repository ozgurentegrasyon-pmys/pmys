(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [877],
  {
    2301: (e, a, l) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/ai/policies",
        function () {
          return l(9996);
        },
      ]);
    },
    2952: (e, a, l) => {
      "use strict";
      l.d(a, { f: () => t, u: () => s });
      var [s, t] = (0, l(9427).q)({
        name: "CardContext",
        strict: !0,
        errorMessage:
          "useCardContext: `context` is undefined. Seems you forgot to wrap component within <Card />",
      });
    },
    4270: (e, a, l) => {
      "use strict";
      l.d(a, { d: () => c });
      var s = l(2952),
        t = l(639),
        r = l(8178),
        i = l(16),
        n = l(7876),
        o = (0, t.Rf)((e, a) => {
          var l;
          let { as: t, className: o, children: c, ...d } = e,
            m = (0, r.zD)(a),
            { slots: u, classNames: p } = (0, s.f)(),
            h = (0, i.cn)(null == p ? void 0 : p.header, o);
          return (0, n.jsx)(t || "div", {
            ref: m,
            className:
              null == (l = u.header) ? void 0 : l.call(u, { class: h }),
            ...d,
            children: c,
          });
        });
      o.displayName = "HeroUI.CardHeader";
      var c = o;
    },
    7808: (e, a, l) => {
      "use strict";
      l.d(a, { U: () => c });
      var s = l(2952),
        t = l(639),
        r = l(8178),
        i = l(16),
        n = l(7876),
        o = (0, t.Rf)((e, a) => {
          var l;
          let { as: t, className: o, children: c, ...d } = e,
            m = (0, r.zD)(a),
            { slots: u, classNames: p } = (0, s.f)(),
            h = (0, i.cn)(null == p ? void 0 : p.body, o);
          return (0, n.jsx)(t || "div", {
            ref: m,
            className: null == (l = u.body) ? void 0 : l.call(u, { class: h }),
            ...d,
            children: c,
          });
        });
      o.displayName = "HeroUI.CardBody";
      var c = o;
    },
    7822: (e, a, l) => {
      "use strict";
      l.d(a, { Z: () => j });
      var s = l(2952),
        t = l(7319),
        r = l(16),
        i = l(4232),
        n = l(1044),
        o = l(6607),
        c = l(1682),
        d = l(7480),
        m = l(639),
        u = l(4103),
        p = l(4931),
        h = l(8178),
        x = l(6807),
        f = l(8767),
        y = l(7876),
        b = (0, m.Rf)((e, a) => {
          let {
            children: l,
            context: b,
            Component: j,
            isPressable: g,
            disableAnimation: v,
            disableRipple: N,
            getCardProps: k,
            getRippleProps: w,
          } = (function (e) {
            var a, l, s, f;
            let y = (0, d.o)(),
              [b, j] = (0, m.rE)(e, t.Nr.variantKeys),
              {
                ref: g,
                as: v,
                children: N,
                onClick: k,
                onPress: w,
                autoFocus: E,
                className: P,
                classNames: S,
                allowTextSelectionOnPress: C = !0,
                ...A
              } = b,
              _ = (0, h.zD)(g),
              z = v || (e.isPressable ? "button" : "div"),
              T = "string" == typeof z,
              D =
                null !=
                  (l =
                    null != (a = e.disableAnimation)
                      ? a
                      : null == y
                        ? void 0
                        : y.disableAnimation) && l,
              H =
                null !=
                  (f =
                    null != (s = e.disableRipple)
                      ? s
                      : null == y
                        ? void 0
                        : y.disableRipple) && f,
              M = (0, r.cn)(null == S ? void 0 : S.base, P),
              { onClear: O, onPress: U, ripples: B } = (0, x.k)(),
              K = (0, i.useCallback)(
                (e) => {
                  H || D || (_.current && U(e));
                },
                [H, D, _, U],
              ),
              { buttonProps: R, isPressed: V } = (0, c.l)(
                {
                  onPress: (0, u.cy)(w, K),
                  elementType: v,
                  isDisabled: !e.isPressable,
                  onClick: k,
                  allowTextSelectionOnPress: C,
                  ...A,
                },
                _,
              ),
              { hoverProps: I, isHovered: $ } = (0, o.M)({
                isDisabled: !e.isHoverable,
                ...A,
              }),
              {
                isFocusVisible: q,
                isFocused: F,
                focusProps: J,
              } = (0, n.o)({ autoFocus: E }),
              W = (0, i.useMemo)(
                () => (0, t.Nr)({ ...j, disableAnimation: D }),
                [(0, u.t6)(j), D],
              ),
              X = (0, i.useMemo)(
                () => ({
                  slots: W,
                  classNames: S,
                  disableAnimation: D,
                  isDisabled: e.isDisabled,
                  isFooterBlurred: e.isFooterBlurred,
                  fullWidth: e.fullWidth,
                }),
                [W, S, e.isDisabled, e.isFooterBlurred, D, e.fullWidth],
              ),
              G = (0, i.useCallback)(
                (a = {}) => ({
                  ref: _,
                  className: W.base({ class: M }),
                  tabIndex: e.isPressable ? 0 : -1,
                  "data-hover": (0, u.sE)($),
                  "data-pressed": (0, u.sE)(V),
                  "data-focus": (0, u.sE)(F),
                  "data-focus-visible": (0, u.sE)(q),
                  "data-disabled": (0, u.sE)(e.isDisabled),
                  ...(0, u.v6)(
                    e.isPressable ? { ...R, ...J, role: "button" } : {},
                    e.isHoverable ? I : {},
                    (0, p.$)(A, { enabled: T }),
                    (0, p.$)(a),
                  ),
                }),
                [
                  _,
                  W,
                  M,
                  T,
                  e.isPressable,
                  e.isHoverable,
                  e.isDisabled,
                  $,
                  V,
                  q,
                  R,
                  J,
                  I,
                  A,
                ],
              ),
              L = (0, i.useCallback)(
                () => ({ ripples: B, onClear: O }),
                [B, O],
              );
            return {
              context: X,
              domRef: _,
              Component: z,
              classNames: S,
              children: N,
              isHovered: $,
              isPressed: V,
              disableAnimation: D,
              isPressable: e.isPressable,
              isHoverable: e.isHoverable,
              disableRipple: H,
              handlePress: K,
              isFocusVisible: q,
              getCardProps: G,
              getRippleProps: L,
            };
          })({ ...e, ref: a });
          return (0, y.jsxs)(j, {
            ...k(),
            children: [
              (0, y.jsx)(s.u, { value: b, children: l }),
              g && !v && !N && (0, y.jsx)(f.j, { ...w() }),
            ],
          });
        });
      b.displayName = "HeroUI.Card";
      var j = b;
    },
    8113: (e, a, l) => {
      "use strict";
      l.d(a, { A: () => s });
      let s = (0, l(7963).A)("Send", [
        [
          "path",
          {
            d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
            key: "1ffxy3",
          },
        ],
        ["path", { d: "m21.854 2.147-10.94 10.939", key: "12cjpa" }],
      ]);
    },
    9996: (e, a, l) => {
      "use strict";
      const moduleUi = l(81011);

      (l.r(a), l.d(a, { default: () => v }));
      var s = l(7876),
        t = l(4232),
        r = l(7727),
        i = l(1506),
        n = l(3960),
        o = l(7580),
        c = l(914),
        d = l(1428),
        m = l(2164),
        u = l(5667),
        p = l(8320),
        h = l(397),
        x = l(7955),
        f = l(5712),
        y = l(4094),
        b = l(6493),
        j = l(588);
      function FormDialog({children, onDismiss, label}) {
        const surface = t.useRef(null);
        t.useEffect(() => {
          const previous = document.activeElement;
          const overflow = document.body.style.overflow;
          document.body.style.overflow = "hidden";
          const element = surface.current;
          const target = element.querySelector('input:not([type="hidden"]),button:not([disabled])');
          (target || element).focus({ preventScroll: true });
          return () => {
            document.body.style.overflow = overflow;
            if (previous?.isConnected) previous.focus({ preventScroll: true });
          };
        }, []);
        const handleKeys = event => {
          if (document.querySelector('[role="listbox"]') || event.defaultPrevented) return;
          if (event.key === "Escape") {event.preventDefault(); onDismiss(); return;}
          if (event.key !== "Tab") return;
          const targets = Array.from(surface.current.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),a[href],[tabindex="0"]')).filter(el => el.tabIndex >= 0 && !el.closest('[aria-hidden="true"],[inert]') && el.getClientRects().length);
          if (!targets.length) {event.preventDefault(); return;}
          if (event.shiftKey && document.activeElement === targets[0]) {event.preventDefault(); targets.at(-1).focus();}
          else if (!event.shiftKey && document.activeElement === targets.at(-1)) {event.preventDefault(); targets[0].focus();}
        };
        return s.jsx("div", {className:"ai-dialog-layer",children:s.jsx("section",{className:"ai-native-dialog",role:"dialog","aria-modal":true,"aria-label":label,tabIndex:-1,ref:surface,onKeyDown:handleKeys,children})});
      }
      function v() {
        var e;
        let [a, l] = (0, t.useState)(null),
          [v, N] = (0, t.useState)(null),
          [k, w] = (0, t.useState)(null),
          [E, P] = (0, t.useState)(null),
          [S, C] = (0, t.useState)([]),
          [A, _] = (0, t.useState)([]),
          [z, T] = (0, t.useState)([]),
          [D, H] = (0, t.useState)([]),
          [M, O] = (0, t.useState)(!1),
          [U, B] = (0, t.useState)(null),
          [K, R] = (0, t.useState)({
            name: "",
            description: "",
            parameters: {},
            policy_type: "",
          }),
          V = () => {
            fetch("".concat(j.tE, "/policy/policies/"))
              .then((e) => e.json())
              .then((e) => l((0, j.ij)(e)))
              .catch((e) => console.error("Error fetching policies"));
          },
          I = () => {
            fetch("".concat(j.tE, "/user/users/"))
              .then((e) => e.json())
              .then((e) => P((0, j.ij)(e)))
              .catch((e) => console.error("Error fetching users"));
          };
        ((0, t.useEffect)(() => {
          if (U && v) {
            let e = v.find((e) => e.id === Number(U.policy_type));
            w(null != e ? e : null);
          }
        }, [U, v]),
          (0, t.useEffect)(() => {
            (V(),
              fetch("".concat(j.tE, "/policy/policy_types/"))
                .then((e) => e.json())
                .then((e) => N((0, j.ij)(e)))
                .catch((e) => console.error("Error fetching policy types")),
              I());
          }, []));
        let $ = async () => {
            try {
              let e = await fetch("".concat(j.tE, "/policy/policies/"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(K),
              });
              if (e.ok) {
                let a = await e.json();
                (l((e) => (e ? [...e, a] : [a])),
                  O(!1),
                  R({
                    name: "",
                    description: "",
                    parameters: {},
                    policy_type: "",
                  }),
                  I());
              } else {
                let a = await e.json();
                alert("Hata: " + (a.detail || "Politika oluşturulamadı."));
              }
            } catch (e) {
              console.error("Politika oluşturma hatası:", e);
            }
          },
          q = async () => {
            if (U)
              try {
                let e = await fetch(
                  "".concat(j.tE, "/policy/policies/").concat(U.id, "/"),
                  {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(U),
                  },
                );
                if (e.ok) {
                  let a = await e.json();
                  (l(
                    (e) =>
                      (null == e
                        ? void 0
                        : e.map((e) => (e.id === a.id ? a : e))) || [a],
                  ),
                    B(null),
                    O(!1),
                    V(),
                    I());
                } else {
                  let a = await e.json();
                  alert("Hata: " + (a.detail || "Politika g\xfcncellenemedi."));
                }
              } catch (e) {
                console.error("Politika g\xfcncelleme hatası:", e);
              }
          },
          F = async (e, a) => {
            if (0 === e.length)
              return void alert("En az bir kullanıcı se\xe7melisiniz.");
            try {
              for (let l of e)
                if (
                  !(
                    await fetch(
                      "".concat(j.tE, "/user/users/").concat(l, "/"),
                      {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ policies: a }),
                      },
                    )
                  ).ok
                )
                  throw Error(
                    "".concat(
                      l,
                      " numaralı kullanıcı i\xe7in atama kaydedilemedi.",
                    ),
                  );
            } catch (e) {
              (I(),
                (0, d.$U)({
                  title: "Atama tamamlanamadı.",
                  description:
                    e instanceof Error ? e.message : "Bağlantı hatası.",
                  color: "danger",
                }));
              return;
            }
            (I(),
              C([]),
              _([]),
              T([]),
              H([]),
              (0, d.$U)({
                title: "Politikalar kaydedildi.",
                description: ""
                  .concat(a.length, " politika ")
                  .concat(
                    e.length,
                    " kullanıcıya atandı. Uygulama istemcide sıraya alınır. Sonucu politika kayıtlarında görebilirsiniz.",
                  ),
                timeout: 5e3,
                shouldShowTimeoutProgress: !0,
                color: "success",
              }));
          },
          J = async (e, a) => {
            confirm(a + " adlı politika silinsin mi") &&
              ((
                await fetch(
                  "".concat(j.tE, "/policy/policies/").concat(e, "/"),
                  { method: "DELETE" },
                )
              ).ok
                ? l(
                    (a) =>
                      (null == a ? void 0 : a.filter((a) => a.id !== e)) ||
                      null,
                  )
                : alert("Silinemedi."));
          },
          W = Array.from(
            new Map(
              null !=
              (e =
                null == E
                  ? void 0
                  : E.flatMap((e) =>
                      e.groups.map((e) => [
                        e.organization,
                        { id: e.organization, name: e.organization_name },
                      ]),
                    ))
                ? e
                : [],
            ).values(),
          ),
          X = Array.from(
            new Map(
              (null == E
                ? void 0
                : E.flatMap((e) => e.groups.map((e) => [e.id, e]))) || [],
            ).values(),
          );
        return (0, s.jsxs)(b.A, {
          children: [
            M &&
              (0, s.jsx)(FormDialog, {
                label: U ? "Politikayı düzenle" : "Yeni politika",
                onDismiss: () => (O(false), B(null), R({name:"",description:"",parameters:{},policy_type:""}), w(null)),
                children: (0, s.jsxs)("div", {
                  className: "ai-dialog-body",
                  children: [
                    (0, s.jsx)("h2", {
                      className: "text-xl font-semibold mb-4",
                      children: U ? "Politikayı düzenle" : "Yeni politika",
                    }),
                    (0, s.jsx)(n.r, {
                      className: "mb-2",
                      label: "Politika adı",
                      placeholder: "Politika adı",
                      type: "text",
                      value: (null != U ? U : K).name,
                      onChange: (e) => {
                        let a = e.target.value;
                        U ? B({ ...U, name: a }) : R({ ...K, name: a });
                      },
                    }),
                    (0, s.jsx)(n.r, {
                      className: "mb-2",
                      label: "A\xe7ıklama",
                      placeholder: "A\xe7ıklama",
                      type: "text",
                      value: (null != U ? U : K).description,
                      onChange: (e) => {
                        let a = e.target.value;
                        U
                          ? B({ ...U, description: a })
                          : R({ ...K, description: a });
                      },
                    }),
                    (0, s.jsx)(r.d, {
                      className: "max-w-xs mb-4",
                      label: "Politika türünü seçin",
                      selectedKeys: U ? [U.policy_type] : [K.policy_type],
                      onChange: (e) => {
                        let a = e.target.value;
                        (w(
                          (null == v
                            ? void 0
                            : v.find((e) => e.id.toString() === a)) || null,
                        ),
                          U
                            ? B({ ...U, policy_type: a, parameters: {} })
                            : R({ ...K, policy_type: a, parameters: {} }));
                      },
                      children: (null != v ? v : []).map((e) =>
                        (0, s.jsx)(i.y, { children: e.name }, e.id.toString()),
                      ),
                    }),
                    k &&
                      (0, s.jsxs)("div", {
                        className: "mb-4",
                        children: [
                          (0, s.jsx)("h4", {
                            className: "text-sm font-semibold mb-2",
                            children: "Parametreler",
                          }),
                          Object.entries(k.parameters).map((e) => {
                            var a, l, t, r;
                            let [i, o] = e;
                            return (0, s.jsx)(
                              n.r,
                              {
                                className: "mb-2",
                                label: i,
                                placeholder: "".concat(i, " girin"),
                                value: U
                                  ? null !=
                                    (t =
                                      null == (a = U.parameters)
                                        ? void 0
                                        : a[i])
                                    ? t
                                    : ""
                                  : null !=
                                      (r =
                                        null == (l = K.parameters)
                                          ? void 0
                                          : l[i])
                                    ? r
                                    : "",
                                onChange: (e) => {
                                  let a = e.target.value;
                                  U
                                    ? B({
                                        ...U,
                                        parameters: { ...U.parameters, [i]: a },
                                      })
                                    : R({
                                        ...K,
                                        parameters: { ...K.parameters, [i]: a },
                                      });
                                },
                              },
                              i,
                            );
                          }),
                        ],
                      }),
                    (0, s.jsxs)("div", {
                      className: "flex justify-end gap-2",
                      children: [
                        (0, s.jsx)(o.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          color: "default",
                          onPress: () => {
                            (O(!1),
                              B(null),
                              R({
                                name: "",
                                description: "",
                                parameters: {},
                                policy_type: "",
                              }),
                              w(null));
                          },
                          children: "İptal",
                        }),
                        (0, s.jsx)(o.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          onPress: U ? q : $,
                          children: U ? "G\xfcncelle" : "Kaydet",
                        }),
                      ],
                    }),
                  ],
                }),
              }),
            (0, s.jsxs)("header", {
              className: "pm-page-head",
              children: [
                (0, s.jsx)(moduleUi.Icon, { name: "policies", size: 24 }),
                (0, s.jsxs)("div", {
                  className: "pm-heading-copy",
                  children: [
                    (0, s.jsx)("h1", { children: "Politikalar" }),
                    (0, s.jsx)("p", {
                      children:
                        "Kuruluş, grup veya kullanıcı seçerek tanımlı politikaları atayın.",
                    }),
                  ],
                }),
              ],
            }),
            (0, s.jsxs)("section", {
              className: "ai-targets",
              children: [
                (0, s.jsxs)("div", {
                  className:
                    "pm-card inline-block w-1/4 p-3 shadow rounded-lg border border-gray-200 overflow-y-auto max-h-150",
                  children: [
                    (0, s.jsxs)("h4", {
                      className: "flex gap-2 font-medium mb-2",
                      children: [
                        (0, s.jsx)(moduleUi.Icon, {
                          name: "building-2",
                          size: 18,
                        }),
                        " Kuruluşlar",
                      ],
                    }),
                    (0, s.jsx)(c.y, { className: "my-2" }),
                    W.map((e) =>
                      (0, s.jsx)(
                        m.A,
                        {
                          className: "block mb-1",
                          isSelected: S.includes(e.id),
                          onValueChange: () => {
                            var a;
                            return (
                              (a = e.id),
                              void C((e) => {
                                let l = e.includes(a),
                                  s = l ? e.filter((e) => e !== a) : [...e, a],
                                  t = (null != E ? E : []).filter((e) =>
                                    e.groups.some((e) => e.organization === a),
                                  );
                                return (
                                  _((e) => {
                                    let s = new Set(
                                        t.flatMap((e) =>
                                          e.groups
                                            .filter((e) => e.organization === a)
                                            .map((e) => e.id),
                                        ),
                                      ),
                                      r = new Set(e);
                                    return (
                                      s.forEach((e) =>
                                        l ? r.delete(e) : r.add(e),
                                      ),
                                      Array.from(r)
                                    );
                                  }),
                                  T((e) => {
                                    let a = new Set(e);
                                    return (
                                      t.forEach((e) =>
                                        l ? a.delete(e.id) : a.add(e.id),
                                      ),
                                      Array.from(a)
                                    );
                                  }),
                                  H((e) => {
                                    let a = new Set(e);
                                    return (
                                      t.forEach((e) =>
                                        e.policies.forEach((e) => {
                                          l ? a.delete(e) : a.add(e);
                                        }),
                                      ),
                                      Array.from(a)
                                    );
                                  }),
                                  s
                                );
                              })
                            );
                          },
                          children: e.name,
                        },
                        e.id,
                      ),
                    ),
                  ],
                }),
                (0, s.jsxs)("div", {
                  className:
                    "pm-card inline-block w-1/4 p-3 shadow rounded-lg border border-gray-200 overflow-y-auto max-h-150",
                  children: [
                    (0, s.jsxs)("h4", {
                      className: "flex gap-2 font-medium mb-2",
                      children: [
                        (0, s.jsx)(moduleUi.Icon, { name: "users", size: 18 }),
                        " Gruplar",
                      ],
                    }),
                    (0, s.jsx)(c.y, { className: "my-2" }),
                    X.map((e) =>
                      (0, s.jsx)(
                        m.A,
                        {
                          className: "block mb-1",
                          isSelected: A.includes(e.id),
                          onValueChange: () => {
                            var a;
                            return (
                              (a = e.id),
                              void _((e) => {
                                let l = e.includes(a),
                                  s = l ? e.filter((e) => e !== a) : [...e, a],
                                  t = (null != E ? E : []).filter((e) =>
                                    e.groups.some((e) => e.id === a),
                                  );
                                return (
                                  T((e) => {
                                    let a = new Set(e);
                                    return (
                                      t.forEach((e) =>
                                        l ? a.delete(e.id) : a.add(e.id),
                                      ),
                                      Array.from(a)
                                    );
                                  }),
                                  H((e) => {
                                    let a = new Set(e);
                                    return (
                                      t.forEach((e) =>
                                        e.policies.forEach((e) => {
                                          l ? a.delete(e) : a.add(e);
                                        }),
                                      ),
                                      Array.from(a)
                                    );
                                  }),
                                  s
                                );
                              })
                            );
                          },
                          children: e.name,
                        },
                        e.id,
                      ),
                    ),
                  ],
                }),
                (0, s.jsxs)("div", {
                  className:
                    "pm-card inline-block w-1/2 p-3 shadow rounded-lg border border-gray-200 overflow-y-auto max-h-150",
                  children: [
                    (0, s.jsxs)("h4", {
                      className: "flex gap-2 font-medium mb-2",
                      children: [
                        (0, s.jsx)(moduleUi.Icon, {
                          name: "user-round",
                          size: 18,
                        }),
                        " Kullanıcılar",
                      ],
                    }),
                    (0, s.jsx)(c.y, { className: "my-2" }),
                    null == E
                      ? void 0
                      : E.map((e) =>
                          (0, s.jsxs)(
                            m.A,
                            {
                              className: "block mb-1",
                              isSelected: z.includes(e.id),
                              onValueChange: () => {
                                T((a) => {
                                  if (a.includes(e.id)) {
                                    let l = a.filter((a) => a !== e.id);
                                    return (
                                      H((e) => {
                                        let a =
                                            (null == E
                                              ? void 0
                                              : E.filter((e) =>
                                                  l.includes(e.id),
                                                )) || [],
                                          s = new Set();
                                        for (let e of a)
                                          for (let a of e.policies) s.add(a);
                                        return e.filter((e) => s.has(e));
                                      }),
                                      l
                                    );
                                  }
                                  {
                                    let l = [...a, e.id];
                                    return (
                                      H((a) =>
                                        Array.from(
                                          new Set([...a, ...e.policies]),
                                        ),
                                      ),
                                      l
                                    );
                                  }
                                });
                              },
                              children: [
                                e.username,
                                " (",
                                e.first_name,
                                " ",
                                e.last_name,
                                ")",
                              ],
                            },
                            e.id,
                          ),
                        ),
                  ],
                }),
              ],
            }),
            (0, s.jsxs)("div", {
              className:
                "pm-card inline-block w-full p-3 shadow rounded-lg border border-gray-200 overflow-y-auto max-h-150",
              children: [
                (0, s.jsxs)("h4", {
                  className: "flex gap-2 font-medium mb-2",
                  children: [
                    (0, s.jsx)(moduleUi.Icon, { name: "policies", size: 18 }),
                    " Politikalar",
                  ],
                }),
                (0, s.jsx)(c.y, { className: "my-2" }),
                null == a
                  ? void 0
                  : a.map((e) =>
                      (0, s.jsx)(
                        m.A,
                        {
                          className: "block mb-1",
                          isSelected: D.includes(e.id),
                          onValueChange: (a) => {
                            H((l) =>
                              a ? [...l, e.id] : l.filter((a) => a !== e.id),
                            );
                          },
                          children: e.name,
                        },
                        e.id,
                      ),
                    ),
              ],
            }),
            (0, s.jsx)("div", {
              className: "ai-assign-actions",
              children: (0, s.jsx)(o.T, {
                "data-tone": "primary",
                className: "pm-button",
                isDisabled: !z.length,
                color: "primary",
                onPress: () => {
                  F(z, D);
                },
                children: "Politikaları ata",
              }),
            }),
            (0, s.jsx)(c.y, { className: "my-6" }),
            (0, s.jsxs)("section", {
              className: "pm-data-section",
              children: [
                (0, s.jsxs)("div", {
                  className: "pm-tools",
                  children: [
                    (0, s.jsx)("h2", { children: "Tanımlı politikalar" }),
                    (0, s.jsxs)("div", {
                      className: "pm-page-actions",
                      children: [
                        (0, s.jsxs)(o.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          onPress: () => {
                            (w(null), O(!0));
                          },
                          children: [
                            (0, s.jsx)(moduleUi.Icon, {
                              name: "plus",
                              size: 16,
                            }),
                            "Politika ekle",
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
                (0, s.jsxs)("div", {
                  className:
                    "pm-card inline-block w-full overflow-x-auto shadow rounded-2xl border border-gray-200 overflow-y-auto max-h-150",
                  children: [
                    (0, s.jsxs)(u.j, {
                      "aria-label": "Politikalar tablosu",
                      children: [
                        (0, s.jsxs)(p.X, {
                          children: [
                            (0, s.jsx)(h.e, { children: "Politika" }),
                            (0, s.jsx)(h.e, { children: "A\xe7ıklama" }),
                            (0, s.jsx)(h.e, { children: "Parametreler" }),
                            (0, s.jsx)(h.e, { children: "Oluşturulma tarihi" }),
                            (0, s.jsx)(h.e, { children: "D\xfczenle" }),
                          ],
                        }),
                        a && a.length > 0
                          ? (0, s.jsx)(x.E, {
                              children: a.map((e) =>
                                (0, s.jsxs)(
                                  f.s,
                                  {
                                    children: [
                                      (0, s.jsx)(y.w, {
                                        children: (0, s.jsxs)("div", {
                                          className: "flex flex-col",
                                          children: [
                                            (0, s.jsx)("p", {
                                              className: "text-bold text-sm",
                                              children: e.name,
                                            }),
                                            (0, s.jsx)("p", {
                                              className:
                                                "text-bold text-sm text-default-400",
                                              children: e.policy_type_name,
                                            }),
                                          ],
                                        }),
                                      }),
                                      (0, s.jsx)(y.w, {
                                        children: e.description,
                                      }),
                                      (0, s.jsx)(y.w, {
                                        children:
                                          e.parameters &&
                                          0 === Object.keys(e.parameters).length
                                            ? (0, s.jsx)("p", {
                                                className: "text-default-400",
                                                children: "Parametre yok",
                                              })
                                            : (0, s.jsx)("div", {
                                                className: "flex flex-col",
                                                children: Object.entries(
                                                  e.parameters,
                                                ).map((e) => {
                                                  let [a, l] = e;
                                                  return (0, s.jsxs)(
                                                    "p",
                                                    {
                                                      className: "text-sm",
                                                      children: [
                                                        (0, s.jsx)("strong", {
                                                          children: a,
                                                        }),
                                                        ": ",
                                                        l,
                                                      ],
                                                    },
                                                    a,
                                                  );
                                                }),
                                              }),
                                      }),
                                      (0, s.jsx)(y.w, {
                                        children: new Date(
                                          e.created_at,
                                        ).toLocaleDateString("tr-TR", {
                                          year: "numeric",
                                          month: "2-digit",
                                          day: "2-digit",
                                        }),
                                      }),
                                      (0, s.jsxs)(y.w, {
                                        children: [
                                          (0, s.jsx)("button", {
                                            "data-tone": "neutral",
                                            "aria-label": "Düzenle",
                                            className:
                                              "pm-button pm-button-icon text-blue-600 hover:text-blue-800 cursor-pointer",
                                            onClick: () => {
                                              (B(e), O(!0));
                                            },
                                            children: (0, s.jsx)(
                                              moduleUi.Icon,
                                              { name: "pencil", size: 18 },
                                            ),
                                          }),
                                          (0, s.jsx)("button", {
                                            "data-tone": "danger",
                                            "aria-label": "Sil",
                                            className:
                                              "pm-button pm-button-icon text-red-600 hover:text-red-800 cursor-pointer",
                                            onClick: () => {
                                              J(e.id, e.name);
                                            },
                                            children: (0, s.jsx)(
                                              moduleUi.Icon,
                                              { name: "trash-2", size: 18 },
                                            ),
                                          }),
                                        ],
                                      }),
                                    ],
                                  },
                                  e.id,
                                ),
                              ),
                            })
                          : (0, s.jsx)(x.E, {
                              emptyContent: "Kayıt bulunamadı.",
                              children: [],
                            }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        });
      }
    },
    9998: (e, a, l) => {
      "use strict";
      l.d(a, { A: () => s });
      let s = (0, l(7963).A)("MessageSquare", [
        [
          "path",
          {
            d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
            key: "1lielz",
          },
        ],
      ]);
    },
  },
  (e) => {
    (e.O(0, [407, 577, 184, 40, 122, 70, 255, 729, 636, 593, 792], () =>
      e((e.s = 2301)),
    ),
      (_N_E = e.O()));
  },
]);
