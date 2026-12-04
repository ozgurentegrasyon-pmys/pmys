(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [425],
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
    7133: (e, l, s) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/policy/policies",
        function () {
          return s(2272);
        },
      ]);
    },
    8557: (e, l, s) => {
      "use strict";
      s.d(l, { A: () => a });
      var t = s(7876);
      function a(e) {
        let { children: l } = e;
        return (0, t.jsx)("div", { className: "policy-module", children: l });
      }
    },
  },
  (e) => {
    (e.O(0, [5403, 407, 577, 184, 40, 122, 70, 255, 636, 593, 792], () =>
      e((e.s = 7133)),
    ),
      (_N_E = e.O()));
  },
]);
