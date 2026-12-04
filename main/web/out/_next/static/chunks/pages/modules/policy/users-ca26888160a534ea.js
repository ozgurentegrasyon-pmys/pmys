(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [157],
  {
    941: (module, exports, require) => {
      "use strict";
      const { jsx } = require(7876);
      const { Icon } = require(81011);
      function icon(name, defaultSize) {
        return function ModuleIcon({ size = defaultSize, ...props }) {
          return jsx(Icon, { ...props, name, size });
        };
      }
      const symbols = {
        K6: icon("users", 24),
        LV: icon("monitor", 24),
        US: icon("x", 24),
        bE: icon("building-2", 24),
        d7: icon("trash-2", 20),
        iB: icon("policies", 24),
        ny: icon("user-round", 24),
        qU: icon("pencil", 20),
      };
      require.d(exports, {
        K6: () => symbols.K6,
        LV: () => symbols.LV,
        US: () => symbols.US,
        bE: () => symbols.bE,
        d7: () => symbols.d7,
        iB: () => symbols.iB,
        ny: () => symbols.ny,
        qU: () => symbols.qU,
      });
    },
    8993: (e, s, l) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/policy/users",
        function () {
          return l(5056);
        },
      ]);
    },
    9701: (e, s, l) => {
      "use strict";
      const moduleUi = l(81011);

      l.d(s, { R: () => x });
      var n = l(639),
        t = l(9052),
        a = l(1044),
        r = l(7319),
        i = l(16),
        o = l(8178),
        c = l(4103),
        d = l(4232),
        h = l(7876),
        m = (0, n.Rf)((e, s) => {
          let {
              Component: l,
              children: m,
              slots: x,
              classNames: j,
              isDot: p,
              isCloseable: g,
              startContent: f,
              endContent: y,
              getCloseButtonProps: w,
              getChipProps: b,
            } = (function (e) {
              let [s, l] = (0, n.rE)(e, r.jw.variantKeys),
                {
                  ref: u,
                  as: h,
                  children: m,
                  avatar: x,
                  startContent: j,
                  endContent: p,
                  onClose: g,
                  classNames: f,
                  className: y,
                  ...w
                } = s,
                b = (0, o.zD)(u),
                k = (0, i.cn)(null == f ? void 0 : f.base, y),
                v = !!g,
                N = "dot" === e.variant,
                { focusProps: C, isFocusVisible: S } = (0, a.o)(),
                _ = (0, d.useMemo)(
                  () =>
                    "string" == typeof m &&
                    (null == m ? void 0 : m.length) === 1,
                  [m],
                ),
                z = (0, d.useMemo)(() => !!x || !!j, [x, j]),
                L = (0, d.useMemo)(() => !!p || v, [p, v]),
                A = (0, d.useMemo)(
                  () =>
                    (0, r.jw)({
                      ...l,
                      hasStartContent: z,
                      hasEndContent: L,
                      isOneChar: _,
                      isCloseable: v,
                      isCloseButtonFocusVisible: S,
                    }),
                  [(0, c.t6)(l), S, z, L, _, v],
                ),
                { pressProps: E } = (0, t.d)({
                  isDisabled: !!(null == e ? void 0 : e.isDisabled),
                  onPress: g,
                }),
                M = (e) =>
                  (0, d.isValidElement)(e)
                    ? (0, d.cloneElement)(e, {
                        className: (0, i.cn)("max-h-[80%]", e.props.className),
                      })
                    : null;
              return {
                Component: h || "div",
                children: m,
                slots: A,
                classNames: f,
                isDot: N,
                isCloseable: v,
                startContent:
                  ((0, d.isValidElement)(x)
                    ? (0, d.cloneElement)(x, {
                        className: A.avatar({
                          class: null == f ? void 0 : f.avatar,
                        }),
                      })
                    : null) || M(j),
                endContent: M(p),
                getCloseButtonProps: () => ({
                  role: "button",
                  tabIndex: 0,
                  className: A.closeButton({
                    class: null == f ? void 0 : f.closeButton,
                  }),
                  "aria-label": "close chip",
                  ...(0, c.v6)(E, C),
                }),
                getChipProps: () => ({
                  ref: b,
                  className: A.base({ class: k }),
                  ...w,
                }),
              };
            })({ ...e, ref: s }),
            k = (0, d.useMemo)(
              () =>
                p && !f
                  ? (0, h.jsx)("span", {
                      className: x.dot({ class: null == j ? void 0 : j.dot }),
                    })
                  : f,
              [x, f, p],
            ),
            v = (0, d.useMemo)(
              () =>
                g
                  ? (0, h.jsx)("span", {
                      ...w(),
                      children:
                        y || (0, h.jsx)(moduleUi.Icon, { name: "x", size: 16 }),
                    })
                  : y,
              [y, g, w],
            );
          return (0, h.jsxs)(l, {
            ...b(),
            children: [
              k,
              (0, h.jsx)("span", {
                className: x.content({ class: null == j ? void 0 : j.content }),
                children: m,
              }),
              v,
            ],
          });
        });
      m.displayName = "HeroUI.Chip";
      var x = m;
    },
  },
  (e) => {
    (e.O(0, [5402, 407, 577, 184, 40, 122, 70, 255, 636, 593, 792], () =>
      e((e.s = 8993)),
    ),
      (_N_E = e.O()));
  },
]);
