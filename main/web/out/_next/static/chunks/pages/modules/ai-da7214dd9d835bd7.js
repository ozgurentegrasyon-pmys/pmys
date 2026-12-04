(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [320],
  {
    588: (e, a, l) => {
      "use strict";
      l.d(a, { ij: () => s, tE: () => t, x6: () => r });
      let t = "/api/modules/ai";
      function s(e) {
        return Array.isArray(e) ? e : e.results;
      }
      async function r(e, a) {
        let l = await fetch("".concat(t).concat(e), {
            credentials: "same-origin",
            ...a,
          }),
          s = await l.json();
        if (!l.ok)
          throw Error(
            (null == s ? void 0 : s.error) ||
              "API isteği başarısız (".concat(l.status, ")"),
          );
        return s;
      }
    },
    2952: (e, a, l) => {
      "use strict";
      l.d(a, { f: () => s, u: () => t });
      var [t, s] = (0, l(9427).q)({
        name: "CardContext",
        strict: !0,
        errorMessage:
          "useCardContext: `context` is undefined. Seems you forgot to wrap component within <Card />",
      });
    },
    4270: (e, a, l) => {
      "use strict";
      l.d(a, { d: () => c });
      var t = l(2952),
        s = l(639),
        r = l(8178),
        i = l(16),
        n = l(7876),
        o = (0, s.Rf)((e, a) => {
          var l;
          let { as: s, className: o, children: c, ...d } = e,
            u = (0, r.zD)(a),
            { slots: h, classNames: m } = (0, t.f)(),
            x = (0, i.cn)(null == m ? void 0 : m.header, o);
          return (0, n.jsx)(s || "div", {
            ref: u,
            className:
              null == (l = h.header) ? void 0 : l.call(h, { class: x }),
            ...d,
            children: c,
          });
        });
      o.displayName = "HeroUI.CardHeader";
      var c = o;
    },
    5359: (e, a, l) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/ai",
        function () {
          return l(6685);
        },
      ]);
    },
    6493: (e, a, l) => {
      "use strict";
      const moduleUi = l(81011);

      l.d(a, { A: () => b });
      var t = l(7876),
        s = l(4232),
        r = l(7580),
        i = l(3960),
        n = l(7822),
        o = l(4270),
        c = l(7808),
        d = l(8080),
        u = l(7153),
        h = l(588);
      let v = "".concat(h.tE, "/client/ai/chat/"),
        p = () => {
          let [e, a] = (0, s.useState)(!1),
            [l, h] = (0, s.useState)([
              {
                role: "bot",
                text: "Sistem durumu ve kayıtlar hakkında ne öğrenmek istiyorsunuz?",
              },
            ]),
            [p, b] = (0, s.useState)(""),
            [g, y] = (0, s.useState)(!1),
            j = (0, s.useRef)(null);
          (0, s.useEffect)(() => {
            j.current && (j.current.scrollTop = j.current.scrollHeight);
          }, [l, e]);
          let k = async () => {
            if (p.trim() && !g) {
              (h((e) => [...e, { role: "user", text: p }]), b(""), y(!0));
              try {
                let e = await u.A.post(
                  v,
                  { message: p, system_stats: {} },
                  { timeout: 43e4 },
                );
                h((a) => [
                  ...a,
                  { role: "bot", text: e.data.response || "Yanıt alınamadı." },
                ]);
              } catch (t) {
                var e, a;
                let l = u.A.isAxiosError(t)
                  ? (null == (a = t.response) || null == (e = a.data)
                      ? void 0
                      : e.error) ||
                    ("ECONNABORTED" === t.code
                      ? "Asistan isteği zaman aşımına uğradı."
                      : "Sunucuya ulaşılamadı.")
                  : "Beklenmeyen bir hata oluştu.";
                h((e) => [...e, { role: "bot", text: " ".concat(l) }]);
              } finally {
                y(!1);
              }
            }
          };
          const closeAssistant = () => {
            a(false);
            requestAnimationFrame(() => document.querySelector('main button[aria-label="PMYS asistanını aç"]')?.focus({preventScroll:true}));
          };
          return (0, t.jsxs)("div", {
            onKeyDownCapture: event => {
              if (event.key === "Escape" && e) {event.preventDefault(); event.stopPropagation(); closeAssistant();}
            },
            className: "fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2",
            children: [
              e &&
                (0, t.jsxs)(n.Z, {
                  className: "w-80 h-96 shadow-2xl border border-default-200",
                  children: [
                    (0, t.jsxs)(o.d, {
                      className:
                        "bg-primary text-white font-bold flex justify-between py-3",
                      children: [
                        (0, t.jsx)("span", { children: " PMYS asistanı" }),
                        (0, t.jsx)("button", {
                          "data-tone": "neutral",
                          "aria-label": "Sohbeti kapat", autoFocus: true,
                          className:
                            "pm-button pm-button-icon text-white/80 hover:text-white",
                          onClick: closeAssistant,
                          children: (0, t.jsx)(moduleUi.Icon, {
                            name: "x",
                            size: 18,
                          }),
                        }),
                      ],
                    }),
                    (0, t.jsxs)(c.U, {
                      className: "p-0 overflow-hidden flex flex-col h-full",
                      children: [
                        (0, t.jsxs)(d.H, {
                          ref: j,
                          className:
                            "flex-1 p-3 space-y-3 overflow-y-auto bg-content1",
                          children: [
                            l.map((e, a) =>
                              (0, t.jsx)(
                                "div",
                                {
                                  className: "flex ".concat(
                                    "user" === e.role
                                      ? "justify-end"
                                      : "justify-start",
                                  ),
                                  children: (0, t.jsx)("div", {
                                    className:
                                      "max-w-[85%] p-2 rounded-lg text-sm ".concat(
                                        "user" === e.role
                                          ? "bg-primary text-white rounded-br-none"
                                          : "bg-default-100 text-default-800 rounded-bl-none",
                                      ),
                                    children: e.text,
                                  }),
                                },
                                a,
                              ),
                            ),
                            g &&
                              (0, t.jsx)("div", {
                                className:
                                  "text-xs text-default-400 ml-2 animate-pulse",
                                children:
                                  "Yanıt hazırlanıyor. Model ilk kez çalışırken bu işlem birkaç dakika sürebilir.",
                              }),
                          ],
                        }),
                        (0, t.jsxs)("div", {
                          className:
                            "p-2 border-t border-default-200 flex gap-2 bg-content2",
                          children: [
                            (0, t.jsx)(i.r, {
                              "aria-label": "Mesajınız",
                              placeholder: "Sorunuzu yazın",
                              size: "sm",
                              value: p,
                              onChange: (e) => b(e.target.value),
                              onKeyDown: (e) => "Enter" === e.key && k(),
                            }),
                            (0, t.jsx)(r.T, {
                              className: "pm-button pm-button-icon",
                              "data-tone": "primary",
                              isIconOnly: !0,
                              "aria-label": "Mesajı g\xf6nder",
                              color: "primary",
                              size: "sm",
                              isDisabled: g || !p.trim(),
                              onPress: k,
                              children: (0, t.jsx)(moduleUi.Icon, {
                                name: "send",
                                size: 16,
                              }),
                            }),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
              !e &&
                (0, t.jsx)(r.T, {
                  "data-tone": "primary",
                  "aria-label": "PMYS asistanını aç",
                  className:
                    "pm-button pm-button-icon rounded-full shadow-lg h-14 w-14 min-w-0 p-0 flex items-center justify-center text-2xl",
                  color: "primary",
                  size: "lg",
                  onPress: () => a(!0),
                  children: (0, t.jsx)(moduleUi.Icon, {
                    name: "message-square",
                    size: 24,
                  }),
                }),
            ],
          });
        };
      function b(e) {
        let { children: a } = e;
        return (0, t.jsxs)(t.Fragment, { children: [a, (0, t.jsx)(p, {})] });
      }
    },
    6529: (e, a, l) => {
      "use strict";
      l.d(a, { Q: () => t });
      var t = (0, l(9231).tv)({
        base: [],
        variants: {
          orientation: {
            vertical: [
              "overflow-y-auto",
              "data-[top-scroll=true]:[mask-image:linear-gradient(0deg,#000_calc(100%_-_var(--scroll-shadow-size)),transparent)]",
              "data-[bottom-scroll=true]:[mask-image:linear-gradient(180deg,#000_calc(100%_-_var(--scroll-shadow-size)),transparent)]",
              "data-[top-bottom-scroll=true]:[mask-image:linear-gradient(#000,#000,transparent_0,#000_var(--scroll-shadow-size),#000_calc(100%_-_var(--scroll-shadow-size)),transparent)]",
            ],
            horizontal: [
              "overflow-x-auto",
              "data-[left-scroll=true]:[mask-image:linear-gradient(270deg,#000_calc(100%_-_var(--scroll-shadow-size)),transparent)]",
              "data-[right-scroll=true]:[mask-image:linear-gradient(90deg,#000_calc(100%_-_var(--scroll-shadow-size)),transparent)]",
              "data-[left-right-scroll=true]:[mask-image:linear-gradient(to_right,#000,#000,transparent_0,#000_var(--scroll-shadow-size),#000_calc(100%_-_var(--scroll-shadow-size)),transparent)]",
            ],
          },
          hideScrollBar: { true: "scrollbar-hide", false: "" },
        },
        defaultVariants: { orientation: "vertical", hideScrollBar: !1 },
      });
    },
    6685: (e, a, l) => {
      "use strict";
      const moduleUi = l(81011);

      (l.r(a), l.d(a, { default: () => h }));
      var t = l(7876),
        s = l(8230),
        r = l.n(s),
        i = l(4232),
        d = l(6493),
        u = l(588);
      const records = l(931180);
      function h() {
        const [users, setUsers] = (0, i.useState)(null);
        const [devices, setDevices] = (0, i.useState)(null);
        const [warnings, setWarnings] = (0, i.useState)(null);
        const [busy, setBusy] = (0, i.useState)(true);
        const [problem, setProblem] = (0, i.useState)("");
        (0, i.useEffect)(() => {
          const controller = new AbortController();
          const signal = controller.signal;
          let timer;
          async function refresh() {
            const [directory, inventory, alerts] = await Promise.allSettled([
              records.userTotals(signal), records.read("/api/devices", signal),
              records.read("/api/modules/ai/client/client_logs/?action=SECURITY_ALERT", signal)
            ]);
            if (signal.aborted) return;
            const missing = [];
            setUsers(directory.status === "fulfilled" ? directory.value : null);
            if (directory.status !== "fulfilled") missing.push("Kullanıcı sayısı");
            const rows = inventory.status === "fulfilled" && Array.isArray(inventory.value) ? inventory.value : null;
            setDevices(rows);
            if (!rows) missing.push("İstemci envanteri");
            const events = alerts.status === "fulfilled" ? (Array.isArray(alerts.value) ? alerts.value : alerts.value.results) : null;
            setWarnings(Array.isArray(events) ? events.filter(row => row.details?.alert_type === "disk_failure").length : null);
            if (!Array.isArray(events)) missing.push("Disk uyarıları");
            setProblem(missing.length ? missing.join(", ") + " alınamadı." : "");
            setBusy(false);
            timer = setTimeout(refresh, 30000);
          }
          refresh();
          return () => {controller.abort(); clearTimeout(timer);};
        }, []);
        const online = devices?.filter(row => row.online).length;
        return (0, t.jsxs)(d.A, {
          children: [
            (0, t.jsxs)("header", {
              className: "pm-page-head",
              children: [
                (0, t.jsx)(moduleUi.Icon, { name: "activity", size: 24 }),
                (0, t.jsxs)("div", {
                  className: "pm-heading-copy",
                  children: [
                    (0, t.jsx)("h1", { children: "Sistem sağlığı" }),
                    (0, t.jsx)("p", {
                      children:
                        "İstemcilerin bildirdiği sistem ölçümlerini ve güvenlik uyarılarını inceleyin.",
                    }),
                  ],
                }),
                (0, t.jsx)("div", {
                  className: "pm-page-actions",
                  children: (0, t.jsxs)(r(), {
                    "data-tone": "primary",
                    className: "pm-button button primary",
                    href: "/modules/ai/ai-center/",
                    children: [
                      "Analiz merkezini aç",
                      (0, t.jsx)(moduleUi.Icon, {
                        name: "arrow-right",
                        size: 16,
                      }),
                    ],
                  }),
                }),
              ],
            }),
            problem &&
              (0, t.jsx)("div", {
                className: "error-box",
                role: "alert",
                children: problem,
              }),
            (0, t.jsxs)("div", {
              className: "pm-metric-grid stat-grid",
              "aria-busy": busy,
              children: [
                (0, t.jsxs)(r(), {
                  "data-tone": "info",
                  className: "pm-metric stat-card",
                  href: "/modules/ai/clients/",
                  children: [
                    (0, t.jsx)("span", { children: "Toplam istemci" }),
                    (0, t.jsx)("strong", { children: devices?.length ?? "—" }),
                    (0, t.jsx)("small", {
                      children: "Merkeze kayıtlı cihazlar",
                    }),
                    (0, t.jsx)(moduleUi.Icon, {
                      className: "pm-metric-icon",
                      name: "monitor",
                      size: 20,
                    }),
                  ],
                }),
                (0, t.jsxs)(r(), {
                  "data-tone": "success",
                  className: "pm-metric stat-card",
                  href: "/modules/ai/clients/",
                  children: [
                    (0, t.jsx)("span", { children: "\xc7evrimi\xe7i istemci" }),
                    (0, t.jsx)("strong", { children: online ?? "—" }),
                    (0, t.jsx)("small", {
                      children: devices ? (devices.length-online) + " cihaz çevrimdışı" : "Bağlantı durumu",
                    }),
                    (0, t.jsx)(moduleUi.Icon, {
                      className: "pm-metric-icon",
                      name: "wifi",
                      size: 20,
                    }),
                  ],
                }),
                (0, t.jsxs)(r(), {
                  "data-tone": "secondary",
                  className: "pm-metric stat-card",
                  href: "/modules/ai/users/",
                  children: [
                    (0, t.jsx)("span", { children: "Etkin kullanıcı" }),
                    (0, t.jsx)("strong", {
                      children: users ? users.active+" / "+users.total : "—",
                    }),
                    (0, t.jsx)("small", {
                      children: "Kayıtlı kullanıcı hesapları",
                    }),
                    (0, t.jsx)(moduleUi.Icon, {
                      className: "pm-metric-icon",
                      name: "users",
                      size: 20,
                    }),
                  ],
                }),
                (0, t.jsxs)(r(), {
                  "data-tone": "warning",
                  className: "pm-metric stat-card",
                  href: "/modules/ai/logs/?tab=client_audit_logs",
                  children: [
                    (0, t.jsx)("span", { children: "Disk uyarısı" }),
                    (0, t.jsx)("strong", { children: warnings ?? "—" }),
                    (0, t.jsx)("small", {
                      children:
                        "Son güvenlik kayıtlarındaki disk arızası uyarıları",
                    }),
                    (0, t.jsx)(moduleUi.Icon, {
                      className: "pm-metric-icon",
                      name: "hard-drive",
                      size: 20,
                    }),
                  ],
                }),
              ],
            }),
            (0, t.jsx)(moduleUi.OverviewTools, { id: "ai" }),
          ],
        });
      }
    },
    7808: (e, a, l) => {
      "use strict";
      l.d(a, { U: () => c });
      var t = l(2952),
        s = l(639),
        r = l(8178),
        i = l(16),
        n = l(7876),
        o = (0, s.Rf)((e, a) => {
          var l;
          let { as: s, className: o, children: c, ...d } = e,
            u = (0, r.zD)(a),
            { slots: h, classNames: m } = (0, t.f)(),
            x = (0, i.cn)(null == m ? void 0 : m.body, o);
          return (0, n.jsx)(s || "div", {
            ref: u,
            className: null == (l = h.body) ? void 0 : l.call(h, { class: x }),
            ...d,
            children: c,
          });
        });
      o.displayName = "HeroUI.CardBody";
      var c = o;
    },
    7822: (e, a, l) => {
      "use strict";
      l.d(a, { Z: () => g });
      var t = l(2952),
        s = l(7319),
        r = l(16),
        i = l(4232),
        n = l(1044),
        o = l(6607),
        c = l(1682),
        d = l(7480),
        u = l(639),
        h = l(4103),
        m = l(4931),
        x = l(8178),
        f = l(6807),
        v = l(8767),
        p = l(7876),
        b = (0, u.Rf)((e, a) => {
          let {
            children: l,
            context: b,
            Component: g,
            isPressable: y,
            disableAnimation: j,
            disableRipple: k,
            getCardProps: z,
            getRippleProps: N,
          } = (function (e) {
            var a, l, t, v;
            let p = (0, d.o)(),
              [b, g] = (0, u.rE)(e, s.Nr.variantKeys),
              {
                ref: y,
                as: j,
                children: k,
                onClick: z,
                onPress: N,
                autoFocus: w,
                className: A,
                classNames: _,
                allowTextSelectionOnPress: S = !0,
                ...E
              } = b,
              C = (0, x.zD)(y),
              P = j || (e.isPressable ? "button" : "div"),
              H = "string" == typeof P,
              D =
                null !=
                  (l =
                    null != (a = e.disableAnimation)
                      ? a
                      : null == p
                        ? void 0
                        : p.disableAnimation) && l,
              B =
                null !=
                  (v =
                    null != (t = e.disableRipple)
                      ? t
                      : null == p
                        ? void 0
                        : p.disableRipple) && v,
              R = (0, r.cn)(null == _ ? void 0 : _.base, A),
              { onClear: I, onPress: M, ripples: $ } = (0, f.k)(),
              T = (0, i.useCallback)(
                (e) => {
                  B || D || (C.current && M(e));
                },
                [B, D, C, M],
              ),
              { buttonProps: K, isPressed: U } = (0, c.l)(
                {
                  onPress: (0, h.cy)(N, T),
                  elementType: j,
                  isDisabled: !e.isPressable,
                  onClick: z,
                  allowTextSelectionOnPress: S,
                  ...E,
                },
                C,
              ),
              { hoverProps: Y, isHovered: O } = (0, o.M)({
                isDisabled: !e.isHoverable,
                ...E,
              }),
              {
                isFocusVisible: L,
                isFocused: W,
                focusProps: q,
              } = (0, n.o)({ autoFocus: w }),
              F = (0, i.useMemo)(
                () => (0, s.Nr)({ ...g, disableAnimation: D }),
                [(0, h.t6)(g), D],
              ),
              V = (0, i.useMemo)(
                () => ({
                  slots: F,
                  classNames: _,
                  disableAnimation: D,
                  isDisabled: e.isDisabled,
                  isFooterBlurred: e.isFooterBlurred,
                  fullWidth: e.fullWidth,
                }),
                [F, _, e.isDisabled, e.isFooterBlurred, D, e.fullWidth],
              ),
              Z = (0, i.useCallback)(
                (a = {}) => ({
                  ref: C,
                  className: F.base({ class: R }),
                  tabIndex: e.isPressable ? 0 : -1,
                  "data-hover": (0, h.sE)(O),
                  "data-pressed": (0, h.sE)(U),
                  "data-focus": (0, h.sE)(W),
                  "data-focus-visible": (0, h.sE)(L),
                  "data-disabled": (0, h.sE)(e.isDisabled),
                  ...(0, h.v6)(
                    e.isPressable ? { ...K, ...q, role: "button" } : {},
                    e.isHoverable ? Y : {},
                    (0, m.$)(E, { enabled: H }),
                    (0, m.$)(a),
                  ),
                }),
                [
                  C,
                  F,
                  R,
                  H,
                  e.isPressable,
                  e.isHoverable,
                  e.isDisabled,
                  O,
                  U,
                  L,
                  K,
                  q,
                  Y,
                  E,
                ],
              ),
              Q = (0, i.useCallback)(
                () => ({ ripples: $, onClear: I }),
                [$, I],
              );
            return {
              context: V,
              domRef: C,
              Component: P,
              classNames: _,
              children: k,
              isHovered: O,
              isPressed: U,
              disableAnimation: D,
              isPressable: e.isPressable,
              isHoverable: e.isHoverable,
              disableRipple: B,
              handlePress: T,
              isFocusVisible: L,
              getCardProps: Z,
              getRippleProps: Q,
            };
          })({ ...e, ref: a });
          return (0, p.jsxs)(g, {
            ...z(),
            children: [
              (0, p.jsx)(t.u, { value: b, children: l }),
              y && !j && !k && (0, p.jsx)(v.j, { ...N() }),
            ],
          });
        });
      b.displayName = "HeroUI.Card";
      var g = b;
    },
    8080: (e, a, l) => {
      "use strict";
      l.d(a, { H: () => d });
      var t = l(639),
        s = l(6529),
        r = l(8178),
        i = l(4103),
        n = l(4232),
        o = l(7876),
        c = (0, t.Rf)((e, a) => {
          let {
            Component: l,
            children: c,
            getBaseProps: d,
          } = (function (e) {
            var a;
            let [l, o] = (0, t.rE)(e, s.Q.variantKeys),
              {
                ref: c,
                as: d,
                children: u,
                className: h,
                style: m,
                size: x = 40,
                offset: f = 0,
                visibility: v = "auto",
                isEnabled: p = !0,
                onVisibilityChange: b,
                ...g
              } = l,
              y = (0, r.zD)(c);
            !(function (e = {}) {
              let {
                  domRef: a,
                  isEnabled: l = !0,
                  overflowCheck: t = "vertical",
                  visibility: s = "auto",
                  offset: r = 0,
                  onVisibilityChange: o,
                  updateDeps: c = [],
                } = e,
                d = (0, n.useRef)(s);
              (0, n.useEffect)(() => {
                let e = null == a ? void 0 : a.current;
                if (!e || !l) return;
                let n = (a, l, t, r, n) => {
                    if ("auto" === s) {
                      let a = `${r}${(0, i.ZH)(n)}Scroll`;
                      l && t
                        ? ((e.dataset[a] = "true"),
                          e.removeAttribute(`data-${r}-scroll`),
                          e.removeAttribute(`data-${n}-scroll`))
                        : ((e.dataset[`${r}Scroll`] = l.toString()),
                          (e.dataset[`${n}Scroll`] = t.toString()),
                          e.removeAttribute(`data-${r}-${n}-scroll`));
                    } else {
                      let e = l && t ? "both" : l ? r : t ? n : "none";
                      e !== d.current && (null == o || o(e), (d.current = e));
                    }
                  },
                  c = () => {
                    var a, l;
                    let s = e.querySelector('ul[data-slot="list"]'),
                      i = +(null !=
                      (a =
                        null == s
                          ? void 0
                          : s.getAttribute("data-virtual-scroll-height"))
                        ? a
                        : e.scrollHeight),
                      o = +(null !=
                      (l =
                        null == s
                          ? void 0
                          : s.getAttribute("data-virtual-scroll-top"))
                        ? l
                        : e.scrollTop);
                    for (let { type: a, prefix: l, suffix: s } of [
                      { type: "vertical", prefix: "top", suffix: "bottom" },
                      { type: "horizontal", prefix: "left", suffix: "right" },
                    ])
                      if (t === a || "both" === t) {
                        let t = "vertical" === a ? o > r : e.scrollLeft > r,
                          c =
                            "vertical" === a
                              ? o + e.clientHeight + r < i
                              : e.scrollLeft + e.clientWidth + r <
                                e.scrollWidth;
                        n(a, t, c, l, s);
                      }
                  },
                  u = () => {
                    [
                      "top",
                      "bottom",
                      "top-bottom",
                      "left",
                      "right",
                      "left-right",
                    ].forEach((a) => {
                      e.removeAttribute(`data-${a}-scroll`);
                    });
                  };
                return (
                  c(),
                  e.addEventListener("scroll", c, !0),
                  "auto" !== s &&
                    (u(),
                    "both" === s
                      ? ((e.dataset.topBottomScroll = String("vertical" === t)),
                        (e.dataset.leftRightScroll = String(
                          "horizontal" === t,
                        )))
                      : ((e.dataset.topBottomScroll = "false"),
                        (e.dataset.leftRightScroll = "false"),
                        ["top", "bottom", "left", "right"].forEach((a) => {
                          e.dataset[`${a}Scroll`] = String(s === a);
                        }))),
                  () => {
                    (e.removeEventListener("scroll", c, !0), u());
                  }
                );
              }, [...c, l, s, t, o, a]);
            })({
              domRef: y,
              offset: f,
              visibility: v,
              isEnabled: p,
              onVisibilityChange: b,
              updateDeps: [u],
              overflowCheck: null != (a = e.orientation) ? a : "vertical",
            });
            let j = (0, n.useMemo)(
              () => (0, s.Q)({ ...o, className: h }),
              [(0, i.t6)(o), h],
            );
            return {
              Component: d || "div",
              styles: j,
              domRef: y,
              children: u,
              getBaseProps: (a = {}) => {
                var l;
                return {
                  ref: y,
                  className: j,
                  "data-orientation":
                    null != (l = e.orientation) ? l : "vertical",
                  style: { "--scroll-shadow-size": `${x}px`, ...m, ...a.style },
                  ...g,
                  ...a,
                };
              },
            };
          })({ ...e, ref: a });
          return (0, o.jsx)(l, { ...d(), children: c });
        });
      c.displayName = "HeroUI.ScrollShadow";
      var d = c;
    },
    8113: (e, a, l) => {
      "use strict";
      l.d(a, { A: () => t });
      let t = (0, l(7963).A)("Send", [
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
    8419: (e, a, l) => {
      "use strict";
      l.d(a, { A: () => t });
      let t = (0, l(7963).A)("ArrowRight", [
        ["path", { d: "M5 12h14", key: "1ays0h" }],
        ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }],
      ]);
    },
    9998: (e, a, l) => {
      "use strict";
      l.d(a, { A: () => t });
      let t = (0, l(7963).A)("MessageSquare", [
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
    (e.O(0, [5401, 407, 577, 636, 593, 792], () => e((e.s = 5359))), (_N_E = e.O()));
  },
]);
