(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [782],
  {
    3842: (e, s, l) => {
      "use strict";
      const { ControlHeading } = l(81011);
      (l.r(s), l.d(s, { default: () => n }));
      var t = l(7876),
        r = l(4232),
        a = l(2022);
      function n() {
        let [e, s] = (0, r.useState)(null),
          [l, n] = (0, r.useState)(""),
          c = () =>
            (0, a.FH)("/api/tasks")
              .then((rows) => {
                s(rows);
                n("");
              })
              .catch((e) => n(e.message));
        return (
          (0, r.useEffect)(() => {
            c();
            let e = setInterval(c, 5e3);
            return () => clearInterval(e);
          }, []),
          (0, t.jsxs)(t.Fragment, {
            children: [
              (0, t.jsx)(ControlHeading, {
                icon: "list-checks",
                children: (0, t.jsxs)("div", {
                  children: [
                    null,
                    (0, t.jsx)("h1", { children: "G\xf6revler" }),
                    (0, t.jsx)("p", {
                      children:
                        "Mod\xfcllerden istemcilere g\xf6nderilen işlemlerin durumunu izleyin.",
                    }),
                  ],
                }),
              }),
              l && (0, t.jsx)("div", { className: "error-box", children: l }),
              (0, t.jsx)("section", {
                className: "panel table-panel",
                children: e?.length
                  ? (0, t.jsx)("div", {
                      className: "table-scroll",
                      children: (0, t.jsxs)("table", {
                        className: "data-table pm-records-table",
                        role: "table",
                        "aria-label": "Görev listesi",
                        children: [
                          (0, t.jsx)("thead", {
                            role: "rowgroup",
                            children: (0, t.jsxs)("tr", {
                              role: "row",
                              children: [
                                (0, t.jsx)("th", {
                                  role: "columnheader",
                                  children: "G\xf6rev",
                                }),
                                (0, t.jsx)("th", {
                                  role: "columnheader",
                                  children: "İstemci",
                                }),
                                (0, t.jsx)("th", {
                                  role: "columnheader",
                                  children: "Mod\xfcl",
                                }),
                                (0, t.jsx)("th", {
                                  role: "columnheader",
                                  children: "Durum",
                                }),
                                (0, t.jsx)("th", {
                                  role: "columnheader",
                                  children: "Oluşturuldu",
                                }),
                                (0, t.jsx)("th", { role: "columnheader" }),
                              ],
                            }),
                          }),
                          (0, t.jsx)("tbody", {
                            role: "rowgroup",
                            children: e.map((e) =>
                              (0, t.jsxs)(
                                "tr",
                                {
                                  children: [
                                    (0, t.jsxs)("td", {
                                      role: "cell",
                                      "data-label": "Görev",
                                      children: [
                                        (0, t.jsx)("strong", {
                                          children: (0, a.p5)(e.action),
                                        }),
                                        e.error &&
                                          (0, t.jsx)("small", {
                                            className: "error-text",
                                            children: e.error,
                                          }),
                                      ],
                                    }),
                                    (0, t.jsx)("td", {
                                      role: "cell",
                                      "data-label": "İstemci",
                                      children: e.name,
                                    }),
                                    (0, t.jsx)("td", {
                                      role: "cell",
                                      "data-label": "Modül",
                                      children: a.hT[e.module] || e.module,
                                    }),
                                    (0, t.jsx)("td", {
                                      role: "cell",
                                      "data-label": "Durum",
                                      children: (0, t.jsx)("span", {
                                        className: "status-pill ".concat(
                                          "succeeded" === e.status
                                            ? "ready"
                                            : "",
                                        ),
                                        children: a.cK[e.status] || e.status,
                                      }),
                                    }),
                                    (0, t.jsx)("td", {
                                      role: "cell",
                                      "data-label": "Oluşturulma",
                                      children: (0, a.HJ)(e.created),
                                    }),
                                    (0, t.jsx)("td", {
                                      role: "cell",
                                      "data-label": "İşlem",
                                      children:
                                        ["queued", "running"].includes(
                                          e.status,
                                        ) &&
                                        (0, t.jsx)("button", {
                                          className: "text-button",
                                          disabled: e.cancelled,
                                          onClick: async () => {
                                            try {
                                              (await (0, a.FH)(
                                                "/api/tasks/".concat(
                                                  e.id,
                                                  "/cancel",
                                                ),
                                                { method: "POST" },
                                              ),
                                                await c());
                                            } catch (e) {
                                              n(e.message);
                                            }
                                          },
                                          children: e.cancelled
                                            ? "İptal bekleniyor"
                                            : "İptal et",
                                        }),
                                    }),
                                  ],
                                },
                                e.id,
                              ),
                            ),
                          }),
                        ],
                      }),
                    })
                  : !e || l
                    ? !l &&
                      (0, t.jsx)("p", {
                        className: "empty-state compact",
                        role: "status",
                        children: "Görevler yükleniyor…",
                      })
                    : (0, t.jsxs)("div", {
                        className: "empty-state",
                        children: [
                          (0, t.jsx)("h3", {
                            children: "Hen\xfcz g\xf6rev yok",
                          }),
                          (0, t.jsx)("p", {
                            children:
                              "Mod\xfcllerde başlattığınız işlemler burada listelenir.",
                          }),
                        ],
                      }),
              }),
            ],
          })
        );
      }
    },
    7132: (e, s, l) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/tasks",
        function () {
          return l(3842);
        },
      ]);
    },
  },
  (e) => {
    (e.O(0, [636, 593, 792], () => e((e.s = 7132))), (_N_E = e.O()));
  },
]);
