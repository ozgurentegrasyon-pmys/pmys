(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [129],
  {
    1147: (e, l, s) => {
      "use strict";
      const { ControlHeading } = s(81011);
      (s.r(l), s.d(l, { default: () => m }));
      var a = s(7876),
        i = s(4232),
        n = s(2257),
        r = s(7963);
      let t = (0, r.A)("CircleCheck", [
          ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
          ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }],
        ]),
        d = (0, r.A)("LoaderCircle", [
          ["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }],
        ]);
      var c = s(6075);
      let u = (0, r.A)("Circle", [
        ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
      ]);
      var o = s(2022);
      let h = {
        preflight: "Sunucu kontrol ediliyor",
        pull: "Mod\xfcller indiriliyor",
        database: "Veritabanları hazırlanıyor",
        containers: "Servisler hazırlanıyor",
        services: "Mod\xfcller başlatılıyor",
        model: "Yapay zekâ modeli hazırlanıyor",
      };
      const { modules: moduleCatalog, Icon: ModuleIcon } = s(81011);
      function m() {
        let [e, l] = (0, i.useState)([]),
          [s, r] = (0, i.useState)([]),
          [u, m] = (0, i.useState)(null),
          [p, j] = (0, i.useState)(null),
          [y, k] = (0, i.useState)(""),
          [v, g] = (0, i.useState)(!1);
        async function b() {
          (g(!0), k(""));
          try {
            let e = await (0, o.FH)("/api/installations", {
              method: "POST",
              body: JSON.stringify({ modules: s }),
            });
            j(await (0, o.FH)("/api/installations/".concat(e.id)));
          } catch (e) {
            k(e.message);
          }
          g(!1);
        }
        ((0, i.useEffect)(() => {
          Promise.all([
            (0, o.FH)("/api/modules"),
            (0, o.FH)("/api/preflight"),
            (0, o.FH)("/api/installations"),
          ])
            .then((e) => {
              var s;
              let [a, i, n] = e;
              (l(a),
                r(
                  (null == (s = n[0]) ? void 0 : s.status) === "running"
                    ? JSON.parse(n[0].modules)
                    : a.filter((e) => e.installed).map((e) => e.id),
                ),
                m(i),
                j(n[0] || null));
            })
            .catch((e) => k(e.message));
        }, []),
          (0, i.useEffect)(() => {
            if ((null == p ? void 0 : p.status) !== "running") return;
            let e = setInterval(
              () =>
                (0, o.FH)("/api/installations/".concat(p.id))
                  .then(j)
                  .catch((e) => k(e.message)),
              2e3,
            );
            return () => clearInterval(e);
          }, [null == p ? void 0 : p.id, null == p ? void 0 : p.status]),
          (0, i.useEffect)(() => {
            (null == p ? void 0 : p.status) === "succeeded" &&
              (0, o.FH)("/api/modules")
                .then((e) => {
                  (l(e), r(e.filter((e) => e.installed).map((e) => e.id)));
                })
                .catch((e) => k(e.message));
          }, [null == p ? void 0 : p.status]));
        let N = v || (null == p ? void 0 : p.status) === "running";
        return (0, a.jsxs)(a.Fragment, {
          children: [
            (0, a.jsx)(ControlHeading, {
              icon: "boxes",
              children: (0, a.jsxs)("div", {
                children: [
                  null,
                  (0, a.jsx)("h1", { children: "Modül kurulumu" }),
                  (0, a.jsx)("p", {
                    children: "Sunucuya kurmak istediğiniz modülleri seçin.",
                  }),
                ],
              }),
            }),
            null,
            y &&
              (0, a.jsx)("div", {
                className: "error-box",
                role: "alert",
                children: y,
              }),
            (0, a.jsxs)("div", {
              className: "installation-layout",
              children: [
                (0, a.jsxs)("section", {
                  children: [
                    (0, a.jsx)("div", {
                      className: "selection-grid",
                      "aria-busy": !u && !y,
                      children:
                        !u && !y
                          ? (0, a.jsx)("p", {
                              role: "status",
                              className: "pm-loading-line",
                              children: "Modül listesi yükleniyor…",
                            })
                          : e.map((e) =>
                              (0, a.jsxs)(
                                "label",
                                {
                                  "data-pm-module": e.id,
                                  className: "selection-card ".concat(
                                    s.includes(e.id) ? "selected" : "",
                                  ),
                                  children: [
                                    (0, a.jsx)("input", {
                                      type: "checkbox",
                                      checked: s.includes(e.id),
                                      disabled: N || e.installed,
                                      onChange: (l) =>
                                        r(
                                          l.target.checked
                                            ? [...s, e.id]
                                            : s.filter((l) => l !== e.id),
                                        ),
                                    }),
                                    (0, a.jsx)("span", {
                                      className: "selection-check",
                                      children:
                                        s.includes(e.id) &&
                                        (0, a.jsx)(n.A, { size: 14 }),
                                    }),
                                    (0, a.jsx)("span", {
                                      className: "module-icon",
                                      children: (0, a.jsx)(ModuleIcon, {
                                        name:
                                          moduleCatalog[e.id]?.icon || "box",
                                        size: 21,
                                      }),
                                    }),
                                    (0, a.jsx)("h3", { children: e.title }),
                                    (0, a.jsx)("p", {
                                      children: e.description,
                                    }),
                                    (0, a.jsx)("small", {
                                      children: e.installed
                                        ? "Kurulu"
                                        : e.model_ids?.length
                                          ? "Model kullanır"
                                          : "Kuruluma hazır",
                                    }),
                                  ],
                                },
                                e.id,
                              ),
                            ),
                    }),
                    p &&
                      (0, a.jsxs)("section", {
                        className: "panel installation-log",
                        children: [
                          (0, a.jsxs)("div", {
                            className: "panel-heading",
                            children: [
                              (0, a.jsx)("h2", { children: "Kurulum durumu" }),
                              (0, a.jsx)("span", {
                                className: "status-pill ".concat(
                                  "succeeded" === p.status ? "ready" : "",
                                ),
                                children:
                                  "running" === p.status
                                    ? "Devam ediyor"
                                    : "succeeded" === p.status
                                      ? "Tamamlandı"
                                      : "Kontrol edilmeli",
                              }),
                            ],
                          }),
                          (0, a.jsx)("p", {
                            children:
                              "succeeded" === p.status
                                ? "Kurulum tamamlandı. Modülleri üst menüden açabilirsiniz."
                                : p.error ||
                                  h[p.stage] ||
                                  "Kurulum s\xfcr\xfcyor",
                          }),
                          p.log &&
                            (0, a.jsxs)("details", {
                              open: "failed" === p.status,
                              children: [
                                (0, a.jsx)("summary", {
                                  children: "İşlem g\xfcnl\xfcğ\xfc",
                                }),
                                (0, a.jsx)("pre", { children: p.log }),
                              ],
                            }),
                        ],
                      }),
                  ],
                }),
                (0, a.jsxs)("aside", {
                  className: "panel install-summary",
                  children: [
                    (0, a.jsx)("h2", { children: "Kurulum \xf6zeti" }),
                    (0, a.jsxs)("p", {
                      children: [s.length, " mod\xfcl se\xe7ildi"],
                    }),
                    (0, a.jsx)("div", {
                      className: "summary-modules",
                      children: e
                        .filter((e) => s.includes(e.id))
                        .map((e) =>
                          (0, a.jsxs)(
                            "div",
                            {
                              children: [(0, a.jsx)(t, { size: 16 }), e.title],
                            },
                            e.id,
                          ),
                        ),
                    }),
                    (0, a.jsx)("hr", {}),
                    (0, a.jsx)("h3", { children: "Sunucu kontrol\xfc" }),
                    (0, a.jsx)(x, {
                      label: "Docker Engine",
                      success: null == u ? void 0 : u.docker,
                    }),
                    (0, a.jsx)(x, {
                      label: "Docker Compose",
                      success: null == u ? void 0 : u.compose,
                    }),
                    (0, a.jsx)(x, {
                      label: u
                        ? "".concat((0, o.p6)(u.free_bytes), " boş alan")
                        : "Disk alanı kontrol ediliyor",
                      success: u && u.free_bytes >= u.minimum_free_bytes,
                    }),
                    (0, a.jsx)("p", {
                      className: "help-text",
                      children:
                        "Veritabanları, gerekli servisler ve model dosyaları kurulum sırasında hazırlanır. İstemci modelleri gerektiğinde indirilir.",
                    }),
                    (0, a.jsxs)("button", {
                      className: "button primary wide",
                      disabled:
                        !s.length || !(null == u ? void 0 : u.ready) || N,
                      onClick: b,
                      children: [
                        N
                          ? (0, a.jsx)(d, { className: "spin", size: 17 })
                          : (0, a.jsx)(c.A, { size: 17 }),
                        N ? "Kurulum s\xfcr\xfcyor" : "Seçili modülleri kur",
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        });
      }
      function x(e) {
        let { label: l, success: s } = e;
        return (0, a.jsxs)("div", {
          className: "check-row ".concat(s ? "passed" : ""),
          children: [
            s ? (0, a.jsx)(t, { size: 16 }) : (0, a.jsx)(u, { size: 16 }),
            (0, a.jsx)("span", { children: l }),
          ],
        });
      }
    },
    2257: (e, l, s) => {
      "use strict";
      s.d(l, { A: () => a });
      let a = (0, s(7963).A)("Check", [
        ["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }],
      ]);
    },
    2336: (e, l, s) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/install",
        function () {
          return s(1147);
        },
      ]);
    },
    6075: (e, l, s) => {
      "use strict";
      s.d(l, { A: () => a });
      let a = (0, s(7963).A)("Download", [
        [
          "path",
          { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" },
        ],
        ["polyline", { points: "7 10 12 15 17 10", key: "2ggqvy" }],
        ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1vk2je" }],
      ]);
    },
  },
  (e) => {
    (e.O(0, [636, 593, 792], () => e((e.s = 2336))), (_N_E = e.O()));
  },
]);
