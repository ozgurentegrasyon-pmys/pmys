(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [332],
  {
    2257: (e, s, l) => {
      "use strict";
      l.d(s, { A: () => a });
      let a = (0, l(7963).A)("Check", [
        ["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }],
      ]);
    },
    5668: (e, s, l) => {
      "use strict";
      const { ControlHeading } = l(81011);
      (l.r(s), l.d(s, { default: () => p }));
      var a = l(7876),
        i = l(8230),
        n = l.n(i),
        t = l(4232),
        r = l(1187),
        d = l(8177),
        c = l(5645),
        h = l(3291),
        m = l(8419),
        u = l(2257),
        o = l(3395),
        x = l(2022);
      const { modules: moduleCatalog, Icon: ModuleIcon } = l(81011);
      function p() {
        let [e, s] = (0, t.useState)([]),
          [l, i] = (0, t.useState)([]),
          [r, d] = (0, t.useState)([]),
          [c, h] = (0, t.useState)(""),
          [loaded, setLoaded] = (0, t.useState)(false);
        (0, t.useEffect)(() => {
          async function e() {
            try {
              let [e, l, a] = await Promise.all([
                (0, x.FH)("/api/modules"),
                (0, x.FH)("/api/devices"),
                (0, x.FH)("/api/tasks"),
              ]);
              (s(e), i(l), d(a), h(""), setLoaded(true));
            } catch (e) {
              h(e.message);
            }
          }
          e();
          let l = setInterval(e, 15e3);
          return () => clearInterval(l);
        }, []);
        let p = l.filter((e) => e.online).length,
          y = e.filter((e) => "ready" === e.status).length;
        return (0, a.jsxs)(a.Fragment, {
          children: [
            (0, a.jsxs)(ControlHeading, {
              icon: "layout-dashboard",
              children: [
                (0, a.jsxs)("div", {
                  children: [
                    null,
                    (0, a.jsx)("h1", { children: "Genel g\xf6r\xfcn\xfcm" }),
                    null,
                  ],
                }),
                (0, a.jsxs)(n(), {
                  className: "button primary",
                  href: "/install/",
                  children: [
                    "Mod\xfclleri y\xf6net",
                    (0, a.jsx)(m.A, { size: 16 }),
                  ],
                }),
              ],
            }),
            c && (0, a.jsx)("div", { className: "error-box", children: c }),
            (0, a.jsxs)("div", {
              className: "stat-grid",
              children: [
                (0, a.jsx)(v, {
                  label: "Toplam istemci",
                  value: l.length,
                  detail: "Pardus cihazları",
                }),
                (0, a.jsx)(v, {
                  label: "\xc7evrimi\xe7i istemci",
                  value: p,
                  detail:
                    l.length === 0
                      ? "Kayıtlı istemci yok"
                      : p === l.length
                        ? "Tümü çevrimiçi"
                        : l.length - p + " çevrimdışı",
                }),
                (0, a.jsx)(v, {
                  label: "Çalışan modül",
                  value: loaded ? y + " / " + e.length : "—",
                  detail: "\xc7alışır durumdaki servisler",
                }),
                (0, a.jsx)(v, {
                  label: "Devam eden görev",
                  value: r.filter((e) =>
                    ["queued", "running"].includes(e.status),
                  ).length,
                  detail: "Sıradaki ve çalışan görevler",
                }),
              ],
            }),
            (0, a.jsxs)("div", {
              className: "section-heading",
              children: [
                (0, a.jsxs)("div", {
                  children: [
                    (0, a.jsx)("h2", { children: "Y\xf6netim mod\xfclleri" }),
                    null,
                  ],
                }),
                (0, a.jsx)("span", {
                  className: "subtle",
                  children: e.length + " modül",
                }),
              ],
            }),
            (0, a.jsx)("div", {
              className: "module-grid",
              children: e.map((e) => {
                const definition = moduleCatalog[e.id];
                return (0, a.jsxs)(
                  "article",
                  {
                    className: "module-card module-".concat(e.id),
                    "data-pm-module": e.id,
                    children: [
                      (0, a.jsxs)("div", {
                        className: "module-card-top",
                        children: [
                          (0, a.jsx)("span", {
                            className: "module-icon",
                            children: (0, a.jsx)(ModuleIcon, {
                              name: definition?.icon || "box",
                              size: 22,
                            }),
                          }),
                          (0, a.jsx)("span", {
                            className: "status-pill ".concat(
                              "ready" === e.status ? "ready" : "",
                            ),
                            children:
                              "ready" === e.status
                                ? "Etkin"
                                : e.installed
                                  ? "Kontrol edilmeli"
                                  : "Kurulmadı",
                          }),
                        ],
                      }),
                      (0, a.jsx)("h3", { children: e.title }),
                      (0, a.jsx)("p", { children: e.description }),
                      (0, a.jsxs)("div", {
                        className: "module-card-bottom",
                        children: [
                          null,
                          (0, a.jsxs)(n(), {
                            href: e.installed
                              ? "/modules/".concat(e.id, "/")
                              : "/install/",
                            children: [
                              e.installed
                                ? "Mod\xfcle git"
                                : "Mod\xfcl\xfc kur",
                              (0, a.jsx)(m.A, { size: 16 }),
                            ],
                          }),
                        ],
                      }),
                    ],
                  },
                  e.id,
                );
              }),
            }),
            (0, a.jsxs)("div", {
              className: "dashboard-bottom",
              children: [
                (0, a.jsxs)("section", {
                  className: "panel",
                  children: [
                    (0, a.jsxs)("div", {
                      className: "panel-heading",
                      children: [
                        (0, a.jsx)("h2", { children: "Son g\xf6revler" }),
                        (0, a.jsxs)(n(), {
                          href: "/tasks/",
                          children: [
                            "T\xfcm\xfcn\xfc g\xf6r",
                            (0, a.jsx)(m.A, { size: 14 }),
                          ],
                        }),
                      ],
                    }),
                    r.length
                      ? (0, a.jsx)("div", {
                          className: "activity-list",
                          children: r.slice(0, 5).map((e) =>
                            (0, a.jsxs)(
                              "div",
                              {
                                className: "activity",
                                children: [
                                  (0, a.jsx)("span", {
                                    className: "activity-icon",
                                    children: (0, a.jsx)(u.A, { size: 16 }),
                                  }),
                                  (0, a.jsxs)("div", {
                                    children: [
                                      (0, a.jsx)("strong", {
                                        children: (0, x.p5)(e.action),
                                      }),
                                      (0, a.jsxs)("small", {
                                        children: [
                                          e.name,
                                          " \xb7 ",
                                          (0, x.HJ)(e.created),
                                        ],
                                      }),
                                    ],
                                  }),
                                  (0, a.jsx)("span", {
                                    className: "status-pill",
                                    children: x.cK[e.status] || e.status,
                                  }),
                                ],
                              },
                              e.id,
                            ),
                          ),
                        })
                      : (0, a.jsxs)("div", {
                          className: "empty-state compact",
                          children: [
                            (0, a.jsx)("span", {
                              children: "Hen\xfcz g\xf6rev oluşturulmadı",
                            }),
                            null,
                          ],
                        }),
                  ],
                }),
                loaded &&
                  l.length === 0 &&
                  (0, a.jsxs)("section", {
                    className: "panel start-panel",
                    children: [
                      (0, a.jsx)("span", {
                        className: "module-icon",
                        children: (0, a.jsx)(o.A, { size: 23 }),
                      }),
                      (0, a.jsx)("h2", { children: "İlk istemciyi bağlayın" }),
                      (0, a.jsx)("p", {
                        children:
                          "Pardus cihazına ajanı kurup kayıt anahtarını girin.",
                      }),
                      (0, a.jsxs)(n(), {
                        className: "button secondary",
                        href: "/devices/",
                        children: [
                          "İstemci ekle",
                          (0, a.jsx)(m.A, { size: 16 }),
                        ],
                      }),
                    ],
                  }),
              ],
            }),
          ],
        });
      }
      function v(e) {
        let { label: s, value: l, detail: i } = e;
        return (0, a.jsxs)("div", {
          className: "stat-card",
          children: [
            (0, a.jsx)("span", { children: s }),
            (0, a.jsx)("strong", { children: l }),
            (0, a.jsx)("small", { children: i }),
          ],
        });
      }
    },
    6760: (e, s, l) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/",
        function () {
          return l(5668);
        },
      ]);
    },
    8419: (e, s, l) => {
      "use strict";
      l.d(s, { A: () => a });
      let a = (0, l(7963).A)("ArrowRight", [
        ["path", { d: "M5 12h14", key: "1ays0h" }],
        ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }],
      ]);
    },
  },
  (e) => {
    (e.O(0, [636, 593, 792], () => e((e.s = 6760))), (_N_E = e.O()));
  },
]);
