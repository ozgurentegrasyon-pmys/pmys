(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [905],
  {
    588: (e, s, a) => {
      "use strict";
      a.d(s, { ij: () => r, tE: () => l, x6: () => i });
      let l = "/api/modules/ai";
      function r(e) {
        return Array.isArray(e) ? e : e.results;
      }
      async function i(e, s) {
        let a = await fetch("".concat(l).concat(e), {
            credentials: "same-origin",
            ...s,
          }),
          r = await a.json();
        if (!a.ok)
          throw Error(
            (null == r ? void 0 : r.error) ||
              "API isteği başarısız (".concat(a.status, ")"),
          );
        return r;
      }
    },
    2364: (e, s, a) => {
      "use strict";
      const moduleUi = a(81011);
      (a.r(s), a.d(s, { default: () => j }));
      var l = a(7876),
        r = a(4232),
        i = a(2168),
        t = a(7717),
        n = a(7822),
        c = a(7808),
        d = a(7580),
        o = a(5097),
        x = a(9701),
        m = a(7727),
        u = a(1506),
        h = a(7153),
        p = a(6493),
        f = a(588);
      function j() {
        var e, s, a, j, g, b, N, v, y;
        let [k, w] = (0, r.useState)(!1),
          [_, A] = (0, r.useState)([]),
          [B, R] = (0, r.useState)(""),
          [U, T] = (0, r.useState)(""),
          [C, D] = (0, r.useState)(null),
          [L, Y] = (0, r.useState)(null),
          [O, K] = (0, r.useState)(""),
          [I, H] = (0, r.useState)(null),
          [V, W] = (0, r.useState)(null),
          [G, F] = (0, r.useState)(null),
          [X, q] = (0, r.useState)(null),
          J = async () => {
            if (!O) return void alert("Önce bir istemci seçin.");
            w(!0);
            try {
              let e = await h.A.post(
                "".concat(f.tE, "/client/ai/analyze_behavior/"),
                { client_uuid: O },
              );
              q(e.data);
            } catch (e) {
              (console.error(e),
                e.response && e.response.data && e.response.data.error
                  ? q({ error: e.response.data.error })
                  : q({
                      error:
                        "Analiz tamamlanamadı. İstemcinin veri gönderip göndermediğini kontrol edin.",
                    }));
            } finally {
              w(!1);
            }
          },
          Q = async () => {
            if (!O) return void alert("Önce bir istemci seçin.");
            w(!0);
            try {
              let e = await h.A.post(
                "".concat(f.tE, "/client/ai/maintenance_planner/"),
                { client_uuid: O },
              );
              F(e.data);
            } catch (e) {
              (console.error(e), alert("Bakım planı oluşturulamadı."));
            } finally {
              w(!1);
            }
          };
        (0, r.useEffect)(() => {
          h.A.get("".concat(f.tE, "/client/ai/audits/"))
            .then((e) => A((0, f.ij)(e.data)))
            .catch((e) =>
              console.error("Ajan g\xfcvenlik verileri \xe7ekilemedi:", e),
            );
        }, []);
        let ee = async () => {
            w(!0);
            try {
              let e = await h.A.post(
                "".concat(f.tE, "/client/ai/optimize_policy/"),
                { config_content: B },
              );
              D(e.data);
            } catch (e) {
              console.error(e);
            } finally {
              w(!1);
            }
          },
          es = async () => {
            w(!0);
            try {
              let e = await h.A.post(
                "".concat(f.tE, "/client/ai/prioritize_patches/"),
                { system_info: "Pardus", cve_list: U },
              );
              Y(e.data);
            } catch (e) {
              console.error(e);
            } finally {
              w(!1);
            }
          },
          ea = async () => {
            if (!O)
              return void alert("Sistem raporunu göndermiş bir istemci seçin.");
            w(!0);
            try {
              let e = await h.A.post(
                "".concat(f.tE, "/client/ai/analyze_app_usage/"),
                { client_uuid: O },
              );
              W(e.data);
            } catch (e) {
              (console.error(e),
                e.response && e.response.data && e.response.data.error
                  ? W({ error: e.response.data.error })
                  : W({
                      error:
                        "Rapor alınamadı. Ajan henüz veri göndermemiş olabilir.",
                    }));
            } finally {
              w(!1);
            }
          },
          el = async () => {
            if (!O) return void alert("Önce bir istemci seçin.");
            w(!0);
            try {
              let e = await h.A.post(
                "".concat(f.tE, "/client/ai/generate_self_report/"),
                { client_uuid: O },
              );
              H(e.data);
            } catch (e) {
              console.error(e);
            } finally {
              w(!1);
            }
          };
        return (0, l.jsx)(p.A, {
          children: (0, l.jsxs)("div", {
            className: "w-full",
            children: [
              (0, l.jsxs)("header", {
                className: "pm-page-head",
                children: [
                  (0, l.jsx)(moduleUi.Icon, { name: "activity", size: 24 }),
                  (0, l.jsxs)("div", {
                    className: "pm-heading-copy",
                    children: [
                      (0, l.jsx)("h1", { children: "Analiz merkezi" }),
                      (0, l.jsx)("p", {
                        children:
                          "Bir istemci seçerek ajanın bildirdiği sistem ve güvenlik verilerini inceleyin.",
                      }),
                    ],
                  }),
                  (0, l.jsx)("div", {
                    className: "pm-page-actions",
                    children: (0, l.jsxs)("label", {
                      className: "ai-client-picker",
                      children: [
                        (0, l.jsx)("span", { children: "İstemci" }),
                        (0, l.jsxs)("select", {
                          value: O || "",
                          onChange: event => {
                            const uuid = event.target.value;
                            const client = _.find(item => item.uuid === uuid);
                            K(uuid);
                            R(client ? client.config_content || "Bu istemci için yapılandırma kaydı yok." : "");
                            T(client ? client.pending_patches || "Bu istemci için yama kaydı yok." : "");
                          },
                          children: [
                            (0, l.jsx)("option", { value: "", children: "İstemci seçin" }),
                            _.map(client => (0, l.jsx)("option", {value:client.uuid, children:client.hostname || client.uuid}, client.uuid))
                          ]
                        })
                      ]
                    }),
                  }),
                ],
              }),
              (0, l.jsx)("div", {
                className: "ai-analysis-layout",
                children: (0, l.jsxs)(i.r, {
                  "aria-label": "Analiz türü",
                  className: "flex flex-col md:flex-row w-full gap-4",
                  classNames: {
                    tabWrapper: "ai-analysis-workspace",
                    base: "ai-analysis-options",
                    tabList: "ai-analysis-types",
                    tab: "justify-start px-4 py-3 text-md font-medium",
                    panel: "ai-analysis-panel",
                  },
                  color: "primary",
                  isVertical: !0,
                  variant: "light",
                  children: [
                    (0, l.jsx)(
                      t.i,
                      {
                        title: "Sistem durum raporu",
                        children: (0, l.jsxs)("div", {
                          className: "grid grid-cols-1 gap-4 mt-2",
                          children: [
                            (0, l.jsx)(n.Z, {
                              className: "pm-card",
                              children: (0, l.jsxs)(c.U, {
                                className:
                                  "ai-analysis-actions",
                                children: [
                                  (0, l.jsxs)("div", {
                                    children: [
                                      (0, l.jsx)("h3", {
                                        className: "text-lg font-bold",
                                        children:
                                          "Sistem sağlığı ve güvenlik raporu",
                                      }),
                                      (0, l.jsx)("p", {
                                        className: "text-default-500 text-sm",
                                        children:
                                          "Rapor, sistem ölçümlerini, güvenlik politikalarını ve zombi süreçleri bir arada değerlendirir.",
                                      }),
                                    ],
                                  }),
                                  (0, l.jsx)(d.T, {
                                    className: "pm-button",
                                    "data-tone": "primary",
                                    color: "primary",
                                    isLoading: k,
                                    size: "lg",
                                    variant: "shadow",
                                    onPress: el,
                                    children: "Rapor oluştur",
                                  }),
                                ],
                              }),
                            }),
                            I &&
                              (0, l.jsxs)("div", {
                                className:
                                  "grid grid-cols-1 md:grid-cols-3 gap-4",
                                children: [
                                  (0, l.jsx)(n.Z, {
                                    className: "pm-card md:col-span-1 h-fit",
                                    children: (0, l.jsxs)(c.U, {
                                      className: "gap-4",
                                      children: [
                                        (0, l.jsxs)("div", {
                                          className: "text-center py-4",
                                          children: [
                                            (0, l.jsx)("p", {
                                              className:
                                                "text-sm text-default-500 uppercase font-bold tracking-wider",
                                              children: "Sistem sağlığı puanı",
                                            }),
                                            (0, l.jsx)("h4", {
                                              className:
                                                "text-6xl font-black ".concat(
                                                  I.overall_health_score > 70
                                                    ? "text-success"
                                                    : "text-danger",
                                                ),
                                              children: I.overall_health_score,
                                            }),
                                          ],
                                        }),
                                        (0, l.jsx)("div", {
                                          className: "space-y-4",
                                          children: (0, l.jsxs)("div", {
                                            children: [
                                              (0, l.jsx)("p", {
                                                className:
                                                  "font-bold text-sm mb-2",
                                                children:
                                                  "Değerlendirme ve öneriler",
                                              }),
                                              (0, l.jsx)("div", {
                                                className: "space-y-2",
                                                children:
                                                  null == (e = I.decisions)
                                                    ? void 0
                                                    : e.map((e, s) =>
                                                        (0, l.jsxs)(
                                                          "div",
                                                          {
                                                            className:
                                                              "p-3 bg-default-100 rounded-xl border-l-4 border-primary",
                                                            children: [
                                                              (0, l.jsxs)("p", {
                                                                className:
                                                                  "text-xs font-bold text-primary uppercase",
                                                                children: [
                                                                  e.priority,
                                                                  " \xd6ncelikli",
                                                                ],
                                                              }),
                                                              (0, l.jsx)("p", {
                                                                className:
                                                                  "text-sm font-medium",
                                                                children:
                                                                  e.issue,
                                                              }),
                                                              (0, l.jsx)("p", {
                                                                className:
                                                                  "text-xs italic text-default-600",
                                                                children:
                                                                  e.decision,
                                                              }),
                                                            ],
                                                          },
                                                          s,
                                                        ),
                                                      ),
                                              }),
                                            ],
                                          }),
                                        }),
                                      ],
                                    }),
                                  }),
                                  (0, l.jsx)(n.Z, {
                                    className: "pm-card md:col-span-2",
                                    children: (0, l.jsx)(c.U, {
                                      className: "p-6",
                                      children: (0, l.jsxs)("div", {
                                        className:
                                          "prose prose-sm max-w-none dark:prose-invert",
                                        children: [
                                          (0, l.jsx)("h3", {
                                            className:
                                              "text-xl font-bold border-b pb-2 mb-4",
                                            children: I.report_title,
                                          }),
                                          (0, l.jsx)("div", {
                                            className:
                                              "bg-default-50 p-4 rounded-2xl whitespace-pre-wrap font-sans text-sm leading-relaxed",
                                            children: I.visual_report_markdown,
                                          }),
                                          (0, l.jsxs)("div", {
                                            className:
                                              "mt-6 p-4 bg-primary-50 rounded-xl border border-primary-200",
                                            children: [
                                              (0, l.jsx)("p", {
                                                className:
                                                  "text-sm font-bold text-primary mb-1",
                                                children: "Rapor özeti",
                                              }),
                                              (0, l.jsx)("p", {
                                                className: "text-sm italic",
                                                children: I.summary,
                                              }),
                                            ],
                                          }),
                                        ],
                                      }),
                                    }),
                                  }),
                                ],
                              }),
                          ],
                        }),
                      },
                      "self_report",
                    ),
                    (0, l.jsx)(
                      t.i,
                      {
                        title: "Yapılandırma analizi",
                        children: (0, l.jsxs)("div", {
                          className:
                            "flex flex-col lg:flex-row gap-6 mt-2 w-full items-stretch",
                          children: [
                            (0, l.jsx)(n.Z, {
                              className: "pm-card w-full lg:w-[70%]",
                              children: (0, l.jsxs)(c.U, {
                                className: "gap-4",
                                children: [
                                  (0, l.jsx)(o.P, {
                                    classNames: {
                                      base: "w-full",
                                      inputWrapper: "h-auto w-full",
                                      input:
                                        "min-h-[500px] !h-full font-mono text-sm w-full",
                                    },
                                    label: "İstemciden alınan yapılandırma",
                                    minRows: 25,
                                    value: B,
                                    onChange: (e) => R(e.target.value),
                                  }),
                                  (0, l.jsx)(d.T, {
                                    className: "pm-button",
                                    "data-tone": "secondary",
                                    color: "secondary",
                                    isLoading: k,
                                    onPress: ee,
                                    children: "Yapılandırmayı incele",
                                  }),
                                ],
                              }),
                            }),
                            (0, l.jsx)(n.Z, {
                              className:
                                "pm-card w-full lg:w-[30%] bg-default-50",
                              children: (0, l.jsx)(c.U, {
                                className: "h-full flex flex-col",
                                children: C
                                  ? (0, l.jsxs)("div", {
                                      className: "space-y-3",
                                      children: [
                                        (0, l.jsxs)("div", {
                                          className: "flex gap-2 items-center",
                                          children: [
                                            (0, l.jsx)("span", {
                                              className: "font-bold",
                                              children: "Skor:",
                                            }),
                                            (0, l.jsxs)(x.R, {
                                              color:
                                                parseInt(C.guvenlik_skoru) > 7
                                                  ? "success"
                                                  : "danger",
                                              children: [
                                                C.guvenlik_skoru,
                                                "/10",
                                              ],
                                            }),
                                          ],
                                        }),
                                        (0, l.jsxs)("div", {
                                          children: [
                                            (0, l.jsx)("span", {
                                              className:
                                                "font-bold text-danger",
                                              children: "Zayıflıklar:",
                                            }),
                                            " ",
                                            (0, l.jsx)("ul", {
                                              className:
                                                "list-disc ml-5 text-sm",
                                              children:
                                                null == (s = C.zayifliklar)
                                                  ? void 0
                                                  : s.map((e, s) =>
                                                      (0, l.jsx)(
                                                        "li",
                                                        { children: e },
                                                        s,
                                                      ),
                                                    ),
                                            }),
                                          ],
                                        }),
                                        (0, l.jsxs)("div", {
                                          children: [
                                            (0, l.jsx)("span", {
                                              className:
                                                "font-bold text-success",
                                              children: "\xd6neriler:",
                                            }),
                                            " ",
                                            (0, l.jsx)("ul", {
                                              className:
                                                "list-disc ml-5 text-sm",
                                              children:
                                                null == (a = C.oneriler)
                                                  ? void 0
                                                  : a.map((e, s) =>
                                                      (0, l.jsx)(
                                                        "li",
                                                        { children: e },
                                                        s,
                                                      ),
                                                    ),
                                            }),
                                          ],
                                        }),
                                      ],
                                    })
                                  : (0, l.jsx)("div", {
                                      className:
                                        "flex flex-grow justify-center items-center h-full min-h-[150px] text-default-400",
                                      children: "İnceleme sonucu burada görünecek.",
                                    }),
                              }),
                            }),
                          ],
                        }),
                      },
                      "policy_opt",
                    ),
                    (0, l.jsx)(
                      t.i,
                      {
                        title: "Yama öncelikleri",
                        children: (0, l.jsxs)("div", {
                          className:
                            "flex flex-col lg:flex-row gap-6 mt-2 w-full items-stretch",
                          children: [
                            (0, l.jsx)(n.Z, {
                              className: "pm-card w-full lg:w-[70%]",
                              children: (0, l.jsxs)(c.U, {
                                className: "gap-4",
                                children: [
                                  (0, l.jsx)(o.P, {
                                    classNames: {
                                      base: "w-full",
                                      inputWrapper: "h-auto w-full",
                                      input:
                                        "min-h-[500px] !h-full font-mono text-sm w-full",
                                    },
                                    label:
                                      "İstemcinin bildirdiği CVE kayıtları ve yamalar",
                                    minRows: 25,
                                    value: U,
                                    onChange: (e) => T(e.target.value),
                                  }),
                                  (0, l.jsx)(d.T, {
                                    className: "pm-button",
                                    "data-tone": "warning",
                                    color: "warning",
                                    isLoading: k,
                                    onPress: es,
                                    children: "Önceliğe göre sırala",
                                  }),
                                ],
                              }),
                            }),
                            (0, l.jsx)(n.Z, {
                              className:
                                "pm-card w-full lg:w-[30%] bg-default-50",
                              children: (0, l.jsx)(c.U, {
                                className: "h-full flex flex-col",
                                children: L
                                  ? (0, l.jsxs)("div", {
                                      className: "space-y-3",
                                      children: [
                                        (0, l.jsxs)("div", {
                                          className:
                                            "p-3 bg-danger-50 rounded-lg",
                                          children: [
                                            (0, l.jsx)("span", {
                                              className:
                                                "font-bold text-danger text-sm mb-2 block",
                                              children: "Öncelikli yamalar",
                                            }),
                                            null == (j = L.acil_yamalar)
                                              ? void 0
                                              : j.map((e, s) =>
                                                  (0, l.jsxs)(
                                                    "div",
                                                    {
                                                      className:
                                                        "text-sm mt-2 border-b border-danger-200 pb-1 last:border-0",
                                                      children: [
                                                        (0, l.jsx)(x.R, {
                                                          className: "mr-2",
                                                          color: "danger",
                                                          size: "sm",
                                                          children:
                                                            e.paket_adi ||
                                                            e.cve_kodu,
                                                        }),
                                                        " ",
                                                        e.neden_acil,
                                                      ],
                                                    },
                                                    s,
                                                  ),
                                                ),
                                          ],
                                        }),
                                        (0, l.jsxs)("div", {
                                          className:
                                            "p-3 bg-warning-50 rounded-lg",
                                          children: [
                                            (0, l.jsx)("span", {
                                              className:
                                                "font-bold text-warning-600 text-sm mb-2 block",
                                              children:
                                                "Ertelenebilecek yamalar",
                                            }),
                                            null == (g = L.bekleyebilir_yamalar)
                                              ? void 0
                                              : g.map((e, s) =>
                                                  (0, l.jsxs)(
                                                    "div",
                                                    {
                                                      className:
                                                        "text-sm mt-2 border-b border-warning-200 pb-1 last:border-0",
                                                      children: [
                                                        (0, l.jsx)(x.R, {
                                                          className: "mr-2",
                                                          color: "warning",
                                                          size: "sm",
                                                          variant: "flat",
                                                          children:
                                                            e.paket_adi ||
                                                            e.cve_kodu,
                                                        }),
                                                        " ",
                                                        e.neden_bekleyebilir,
                                                      ],
                                                    },
                                                    s,
                                                  ),
                                                ),
                                          ],
                                        }),
                                      ],
                                    })
                                  : (0, l.jsx)("div", {
                                      className:
                                        "flex flex-grow justify-center items-center h-full min-h-[150px] text-default-400",
                                      children: "İnceleme sonucu burada görünecek.",
                                    }),
                              }),
                            }),
                          ],
                        }),
                      },
                      "patch_priority",
                    ),
                    (0, l.jsx)(
                      t.i,
                      {
                        title: "Uygulama kullanımı",
                        children: (0, l.jsx)("div", {
                          className: "grid grid-cols-1 gap-4 mt-2",
                          children: (0, l.jsx)(n.Z, {
                            className: "pm-card",
                            children: (0, l.jsxs)(c.U, {
                              className: "flex flex-col gap-4 p-6",
                              children: [
                                (0, l.jsxs)("div", {
                                  className:
                                    "flex justify-between items-center",
                                  children: [
                                    (0, l.jsxs)("div", {
                                      children: [
                                        (0, l.jsx)("h3", {
                                          className: "text-lg font-bold",
                                          children: "Az kullanılan uygulamalar",
                                        }),
                                        (0, l.jsx)("p", {
                                          className: "text-default-500 text-sm",
                                          children:
                                            "Kullanım verilerine göre kaldırılması değerlendirilebilecek uygulamaları listeler.",
                                        }),
                                      ],
                                    }),
                                    (0, l.jsx)(d.T, {
                                      className: "pm-button",
                                      "data-tone": "danger",
                                      color: "danger",
                                      isLoading: k,
                                      variant: "shadow",
                                      onPress: ea,
                                      children: "Analizi başlat",
                                    }),
                                  ],
                                }),
                                V &&
                                  !V.error &&
                                  (0, l.jsxs)("div", {
                                    className:
                                      "mt-4 p-4 border rounded-xl border-default-200",
                                    children: [
                                      (0, l.jsxs)("div", {
                                        className:
                                          "flex justify-between items-center mb-4",
                                        children: [
                                          (0, l.jsxs)("h4", {
                                            className:
                                              "font-bold text-success text-xl",
                                            children: [
                                              "Tahmini boşalacak alan",
                                              " ",
                                              (
                                                V.tasarruf_edilecek_alan_kb /
                                                1024
                                              ).toFixed(1),
                                              " ",
                                              "MB",
                                            ],
                                          }),
                                          (0, l.jsxs)(x.R, {
                                            color: "warning",
                                            variant: "flat",
                                            children: [
                                              V.bulunan_silinebilir_uygulama,
                                              " ",
                                              "uygulama bulundu",
                                            ],
                                          }),
                                        ],
                                      }),
                                      (0, l.jsx)("div", {
                                        className: "overflow-x-auto",
                                        children: (0, l.jsxs)("table", {
                                          className: "w-full text-sm text-left",
                                          children: [
                                            (0, l.jsx)("thead", {
                                              className:
                                                "bg-default-100 text-default-600",
                                              children: (0, l.jsxs)("tr", {
                                                children: [
                                                  (0, l.jsx)("th", {
                                                    className:
                                                      "px-4 py-2 rounded-tl-lg",
                                                    children: "Uygulama adı",
                                                  }),
                                                  (0, l.jsx)("th", {
                                                    className: "px-4 py-2",
                                                    children: "Boyut (MB)",
                                                  }),
                                                  (0, l.jsx)("th", {
                                                    className: "px-4 py-2",
                                                    children:
                                                      "Kaldırma uygunluğu",
                                                  }),
                                                  (0, l.jsx)("th", {
                                                    className:
                                                      "px-4 py-2 rounded-tr-lg",
                                                    children: "Risk düzeyi",
                                                  }),
                                                ],
                                              }),
                                            }),
                                            (0, l.jsx)("tbody", {
                                              children:
                                                null ==
                                                (b = V.silinebilir_uygulamalar)
                                                  ? void 0
                                                  : b.map((e, s) =>
                                                      (0, l.jsxs)(
                                                        "tr",
                                                        {
                                                          className:
                                                            "border-b border-default-100 hover:bg-default-50 transition-colors",
                                                          children: [
                                                            (0, l.jsx)("td", {
                                                              className:
                                                                "px-4 py-3 font-medium",
                                                              children:
                                                                e.package_name,
                                                            }),
                                                            (0, l.jsx)("td", {
                                                              className:
                                                                "px-4 py-3",
                                                              children: (
                                                                e.total_size_kb /
                                                                1024
                                                              ).toFixed(1),
                                                            }),
                                                            (0, l.jsxs)("td", {
                                                              className:
                                                                "px-4 py-3",
                                                              children: [
                                                                "%",
                                                                e.silinebilir_olasiligi,
                                                              ],
                                                            }),
                                                            (0, l.jsx)("td", {
                                                              className:
                                                                "px-4 py-3",
                                                              children: (0,
                                                              l.jsx)(x.R, {
                                                                color:
                                                                  "D\xfcş\xfck" ===
                                                                  e.risk_seviyesi
                                                                    ? "success"
                                                                    : "warning",
                                                                size: "sm",
                                                                variant: "flat",
                                                                children:
                                                                  "D\xfcş\xfck" ===
                                                                  e.risk_seviyesi
                                                                    ? "Düşük riskli"
                                                                    : "Kaldırmadan önce inceleyin",
                                                              }),
                                                            }),
                                                          ],
                                                        },
                                                        s,
                                                      ),
                                                    ),
                                            }),
                                          ],
                                        }),
                                      }),
                                    ],
                                  }),
                                V &&
                                  V.error &&
                                  (0, l.jsxs)("div", {
                                    className:
                                      "p-4 bg-danger-50 text-danger rounded-xl",
                                    children: ["Hata: ", V.error],
                                  }),
                              ],
                            }),
                          }),
                        }),
                      },
                      "app_cleaner",
                    ),
                    (0, l.jsx)(
                      t.i,
                      {
                        title: "Bakım planı",
                        children: (0, l.jsxs)("div", {
                          className: "grid grid-cols-1 gap-4 mt-2",
                          children: [
                            (0, l.jsx)(n.Z, {
                              className: "pm-card",
                              children: (0, l.jsxs)(c.U, {
                                className:
                                  "ai-analysis-actions",
                                children: [
                                  (0, l.jsxs)("div", {
                                    children: [
                                      (0, l.jsx)("h3", {
                                        className: "text-lg font-bold",
                                        children:
                                          "Sistem yüküne göre bakım zamanı",
                                      }),
                                      (0, l.jsx)("p", {
                                        className: "text-default-500 text-sm",
                                        children:
                                          "Geçmiş sistem yükünü inceleyerek toplu yama kurulumu için bir zaman aralığı önerir.",
                                      }),
                                    ],
                                  }),
                                  (0, l.jsx)(d.T, {
                                    className: "pm-button",
                                    "data-tone": "secondary",
                                    color: "secondary",
                                    isLoading: k,
                                    size: "lg",
                                    variant: "shadow",
                                    onPress: Q,
                                    children: "Planla",
                                  }),
                                ],
                              }),
                            }),
                            G &&
                              (0, l.jsxs)("div", {
                                className:
                                  "grid grid-cols-1 md:grid-cols-3 gap-4",
                                children: [
                                  (0, l.jsx)(n.Z, {
                                    className:
                                      "pm-card md:col-span-1 border-l-4 border-secondary",
                                    children: (0, l.jsxs)(c.U, {
                                      className: "gap-6 text-center",
                                      children: [
                                        (0, l.jsxs)("div", {
                                          children: [
                                            (0, l.jsx)("p", {
                                              className:
                                                "text-xs font-bold text-default-400 uppercase tracking-widest mb-2",
                                              children: "Önerilen başlangıç",
                                            }),
                                            (0, l.jsx)("h4", {
                                              className:
                                                "text-5xl font-black text-secondary",
                                              children:
                                                G.suggestion
                                                  .suggested_start_time,
                                            }),
                                          ],
                                        }),
                                        (0, l.jsxs)("div", {
                                          className: "flex flex-col gap-2",
                                          children: [
                                            (0, l.jsxs)(x.R, {
                                              className: "mx-auto",
                                              color: "success",
                                              variant: "flat",
                                              children: [
                                                "Önerilen aralık:",
                                                " ",
                                                G.suggestion.best_window,
                                              ],
                                            }),
                                            (0, l.jsxs)(x.R, {
                                              className: "mx-auto",
                                              color:
                                                "D\xfcş\xfck" ===
                                                G.suggestion.risk_level
                                                  ? "success"
                                                  : "warning",
                                              size: "sm",
                                              children: [
                                                "Risk: ",
                                                G.suggestion.risk_level,
                                              ],
                                            }),
                                          ],
                                        }),
                                        (0, l.jsxs)("div", {
                                          className:
                                            "text-left bg-default-50 p-4 rounded-xl",
                                          children: [
                                            (0, l.jsx)("p", {
                                              className:
                                                "text-sm font-bold mb-1",
                                              children:
                                                "Model değerlendirmesi:",
                                            }),
                                            (0, l.jsx)("p", {
                                              className:
                                                "text-xs italic text-default-600 leading-relaxed",
                                              children: G.suggestion.reasoning,
                                            }),
                                          ],
                                        }),
                                      ],
                                    }),
                                  }),
                                  (0, l.jsx)(n.Z, {
                                    className: "pm-card md:col-span-2",
                                    children: (0, l.jsxs)(c.U, {
                                      className: "p-6",
                                      children: [
                                        (0, l.jsxs)("h4", {
                                          className:
                                            "font-bold mb-4 flex items-center gap-2",
                                          children: [
                                            "Son 7 günde sistem yükü",
                                            (0, l.jsx)("span", {
                                              className:
                                                "text-xs font-normal text-default-400",
                                              children:
                                                "Son 7 günde ortalama işlemci kullanımı",
                                            }),
                                          ],
                                        }),
                                        (0, l.jsx)("div", {
                                          className:
                                            "grid grid-cols-6 sm:grid-cols-8 md:grid-cols-12 gap-2",
                                          children: G.trends.map((e, s) =>
                                            (0, l.jsxs)(
                                              "div",
                                              {
                                                className:
                                                  "flex flex-col items-center p-2 rounded-lg border ".concat(
                                                    e.load > 50
                                                      ? "bg-danger-50 border-danger-100"
                                                      : e.load > 20
                                                        ? "bg-warning-50 border-warning-100"
                                                        : "bg-success-50 border-success-100",
                                                  ),
                                                children: [
                                                  (0, l.jsx)("span", {
                                                    className:
                                                      "text-[10px] font-bold opacity-60",
                                                    children: e.hour,
                                                  }),
                                                  (0, l.jsxs)("span", {
                                                    className:
                                                      "text-xs font-black ".concat(
                                                        e.load > 50
                                                          ? "text-danger"
                                                          : e.load > 20
                                                            ? "text-warning-600"
                                                            : "text-success",
                                                      ),
                                                    children: [
                                                      "%",
                                                      Math.round(e.load),
                                                    ],
                                                  }),
                                                ],
                                              },
                                              s,
                                            ),
                                          ),
                                        }),
                                        (0, l.jsxs)("div", {
                                          className:
                                            "mt-6 flex gap-4 text-[10px] font-bold text-default-400 uppercase",
                                          children: [
                                            (0, l.jsxs)("div", {
                                              className:
                                                "flex items-center gap-1",
                                              children: [
                                                (0, l.jsx)("div", {
                                                  className:
                                                    "w-3 h-3 bg-success-200 rounded",
                                                }),
                                                " ",
                                                "Düşük yük",
                                              ],
                                            }),
                                            (0, l.jsxs)("div", {
                                              className:
                                                "flex items-center gap-1",
                                              children: [
                                                (0, l.jsx)("div", {
                                                  className:
                                                    "w-3 h-3 bg-warning-200 rounded",
                                                }),
                                                " ",
                                                "Orta yük",
                                              ],
                                            }),
                                            (0, l.jsxs)("div", {
                                              className:
                                                "flex items-center gap-1",
                                              children: [
                                                (0, l.jsx)("div", {
                                                  className:
                                                    "w-3 h-3 bg-danger-200 rounded",
                                                }),
                                                " ",
                                                "Yüksek yük",
                                              ],
                                            }),
                                          ],
                                        }),
                                      ],
                                    }),
                                  }),
                                ],
                              }),
                          ],
                        }),
                      },
                      "maintenance_plan",
                    ),
                    (0, l.jsx)(
                      t.i,
                      {
                        title: "Kullanım profili",
                        children: (0, l.jsxs)("div", {
                          className: "grid grid-cols-1 gap-4 mt-2",
                          children: [
                            (0, l.jsx)(n.Z, {
                              className: "pm-card",
                              children: (0, l.jsxs)(c.U, {
                                className:
                                  "ai-analysis-actions",
                                children: [
                                  (0, l.jsxs)("div", {
                                    children: [
                                      (0, l.jsx)("h3", {
                                        className: "text-lg font-bold",
                                        children:
                                          "Klavye ve fare kullanım yoğunluğu",
                                      }),
                                      (0, l.jsx)("p", {
                                        className: "text-default-500 text-sm",
                                        children:
                                          "Klavye ve fare etkinliğinden günün hangi saatlerinde kullanımın yoğun, düşük veya boşta olduğunu tahmin eder.",
                                      }),
                                    ],
                                  }),
                                  (0, l.jsx)(d.T, {
                                    className: "pm-button",
                                    "data-tone": "primary",
                                    color: "primary",
                                    isLoading: k,
                                    size: "lg",
                                    variant: "shadow",
                                    onPress: J,
                                    children: "Kullanım profilini oluştur",
                                  }),
                                ],
                              }),
                            }),
                            X &&
                              !X.error &&
                              (0, l.jsxs)("div", {
                                className:
                                  "grid grid-cols-1 md:grid-cols-3 gap-4",
                                children: [
                                  (0, l.jsx)(n.Z, {
                                    className:
                                      "pm-card border-l-4 border-success md:col-span-1 flex justify-center",
                                    children: (0, l.jsxs)(c.U, {
                                      className: "text-center justify-center",
                                      children: [
                                        (0, l.jsx)("p", {
                                          className:
                                            "text-xs font-bold text-default-400 uppercase tracking-widest mb-2",
                                          children: "Ortalama etkinlik",
                                        }),
                                        (0, l.jsxs)("h4", {
                                          className:
                                            "text-6xl font-black text-success",
                                          children: [
                                            "%",
                                            Math.round(X.genel_verimlilik),
                                          ],
                                        }),
                                      ],
                                    }),
                                  }),
                                  (0, l.jsx)(n.Z, {
                                    className: "pm-card md:col-span-2",
                                    children: (0, l.jsxs)(c.U, {
                                      className: "p-6 space-y-5",
                                      children: [
                                        (0, l.jsxs)("div", {
                                          children: [
                                            (0, l.jsx)("h4", {
                                              className:
                                                "font-bold text-success mb-2 flex items-center gap-2",
                                              children: "Yoğun kullanım",
                                            }),
                                            (0, l.jsx)("div", {
                                              className: "flex flex-wrap gap-2",
                                              children:
                                                (null == (N = X.mesai_saatleri)
                                                  ? void 0
                                                  : N.length) > 0
                                                  ? X.mesai_saatleri.map(
                                                      (e, s) =>
                                                        (0, l.jsx)(
                                                          x.R,
                                                          {
                                                            color: "success",
                                                            variant: "flat",
                                                            children: e,
                                                          },
                                                          s,
                                                        ),
                                                    )
                                                  : (0, l.jsx)("span", {
                                                      className:
                                                        "text-sm text-default-400 italic",
                                                      children:
                                                        "Veri bulunamadı",
                                                    }),
                                            }),
                                          ],
                                        }),
                                        (0, l.jsxs)("div", {
                                          children: [
                                            (0, l.jsx)("h4", {
                                              className:
                                                "font-bold text-warning-600 mb-2 flex items-center gap-2",
                                              children: "Düşük kullanım",
                                            }),
                                            (0, l.jsx)("div", {
                                              className: "flex flex-wrap gap-2",
                                              children:
                                                (null == (v = X.mola_saatleri)
                                                  ? void 0
                                                  : v.length) > 0
                                                  ? X.mola_saatleri.map(
                                                      (e, s) =>
                                                        (0, l.jsx)(
                                                          x.R,
                                                          {
                                                            color: "warning",
                                                            variant: "flat",
                                                            children: e,
                                                          },
                                                          s,
                                                        ),
                                                    )
                                                  : (0, l.jsx)("span", {
                                                      className:
                                                        "text-sm text-default-400 italic",
                                                      children:
                                                        "Veri bulunamadı",
                                                    }),
                                            }),
                                          ],
                                        }),
                                        (0, l.jsxs)("div", {
                                          children: [
                                            (0, l.jsx)("h4", {
                                              className:
                                                "font-bold text-default-400 mb-2 flex items-center gap-2",
                                              children:
                                                "Etkinlik görülmeyen saatler",
                                            }),
                                            (0, l.jsx)("div", {
                                              className: "flex flex-wrap gap-2",
                                              children:
                                                (null == (y = X.pasif_saatler)
                                                  ? void 0
                                                  : y.length) > 0
                                                  ? X.pasif_saatler.map(
                                                      (e, s) =>
                                                        (0, l.jsx)(
                                                          x.R,
                                                          {
                                                            variant: "flat",
                                                            children: e,
                                                          },
                                                          s,
                                                        ),
                                                    )
                                                  : (0, l.jsx)("span", {
                                                      className:
                                                        "text-sm text-default-400 italic",
                                                      children:
                                                        "Veri bulunamadı",
                                                    }),
                                            }),
                                          ],
                                        }),
                                      ],
                                    }),
                                  }),
                                ],
                              }),
                            X &&
                              X.error &&
                              (0, l.jsx)(n.Z, {
                                className: "pm-card bg-danger-50",
                                children: (0, l.jsx)(c.U, {
                                  children: (0, l.jsxs)("p", {
                                    className: "text-danger font-bold",
                                    children: ["Hata: ", X.error],
                                  }),
                                }),
                              }),
                          ],
                        }),
                      },
                      "user_behavior",
                    ),
                  ],
                }),
              }),
            ],
          }),
        });
      }
    },
    4361: (e, s, a) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/ai/ai-center",
        function () {
          return a(2364);
        },
      ]);
    },
    6493: (e, s, a) => {
      "use strict";
      const moduleUi = a(81011);

      a.d(s, { A: () => g });
      var l = a(7876),
        r = a(4232),
        i = a(7580),
        t = a(3960),
        n = a(7822),
        c = a(4270),
        d = a(7808),
        o = a(8080),
        x = a(7153),
        m = a(588);
      let f = "".concat(m.tE, "/client/ai/chat/"),
        j = () => {
          let [e, s] = (0, r.useState)(!1),
            [a, m] = (0, r.useState)([
              {
                role: "bot",
                text: "Sistem durumu ve kayıtlar hakkında ne öğrenmek istiyorsunuz?",
              },
            ]),
            [j, g] = (0, r.useState)(""),
            [b, N] = (0, r.useState)(!1),
            v = (0, r.useRef)(null);
          (0, r.useEffect)(() => {
            v.current && (v.current.scrollTop = v.current.scrollHeight);
          }, [a, e]);
          let y = async () => {
            if (j.trim() && !b) {
              (m((e) => [...e, { role: "user", text: j }]), g(""), N(!0));
              try {
                let e = await x.A.post(
                  f,
                  { message: j, system_stats: {} },
                  { timeout: 43e4 },
                );
                m((s) => [
                  ...s,
                  { role: "bot", text: e.data.response || "Yanıt alınamadı." },
                ]);
              } catch (l) {
                var e, s;
                let a = x.A.isAxiosError(l)
                  ? (null == (s = l.response) || null == (e = s.data)
                      ? void 0
                      : e.error) ||
                    ("ECONNABORTED" === l.code
                      ? "Asistan isteği zaman aşımına uğradı."
                      : "Sunucuya ulaşılamadı.")
                  : "Beklenmeyen bir hata oluştu.";
                m((e) => [...e, { role: "bot", text: " ".concat(a) }]);
              } finally {
                N(!1);
              }
            }
          };
          const closeAssistant = () => {
            s(false);
            requestAnimationFrame(() => document.querySelector('main button[aria-label="PMYS asistanını aç"]')?.focus({preventScroll:true}));
          };
          return (0, l.jsxs)("div", {
            onKeyDownCapture: event => {
              if (event.key === "Escape" && e) {event.preventDefault(); event.stopPropagation(); closeAssistant();}
            },
            className: "fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2",
            children: [
              e &&
                (0, l.jsxs)(n.Z, {
                  className: "w-80 h-96 shadow-2xl border border-default-200",
                  children: [
                    (0, l.jsxs)(c.d, {
                      className:
                        "bg-primary text-white font-bold flex justify-between py-3",
                      children: [
                        (0, l.jsx)("span", { children: " PMYS asistanı" }),
                        (0, l.jsx)("button", {
                          "data-tone": "neutral",
                          "aria-label": "Sohbeti kapat", autoFocus: true,
                          className:
                            "pm-button pm-button-icon text-white/80 hover:text-white",
                          onClick: closeAssistant,
                          children: (0, l.jsx)(moduleUi.Icon, {
                            name: "x",
                            size: 18,
                          }),
                        }),
                      ],
                    }),
                    (0, l.jsxs)(d.U, {
                      className: "p-0 overflow-hidden flex flex-col h-full",
                      children: [
                        (0, l.jsxs)(o.H, {
                          ref: v,
                          className:
                            "flex-1 p-3 space-y-3 overflow-y-auto bg-content1",
                          children: [
                            a.map((e, s) =>
                              (0, l.jsx)(
                                "div",
                                {
                                  className: "flex ".concat(
                                    "user" === e.role
                                      ? "justify-end"
                                      : "justify-start",
                                  ),
                                  children: (0, l.jsx)("div", {
                                    className:
                                      "max-w-[85%] p-2 rounded-lg text-sm ".concat(
                                        "user" === e.role
                                          ? "bg-primary text-white rounded-br-none"
                                          : "bg-default-100 text-default-800 rounded-bl-none",
                                      ),
                                    children: e.text,
                                  }),
                                },
                                s,
                              ),
                            ),
                            b &&
                              (0, l.jsx)("div", {
                                className:
                                  "text-xs text-default-400 ml-2 animate-pulse",
                                children:
                                  "Yanıt hazırlanıyor. Model ilk kez çalışırken bu işlem birkaç dakika sürebilir.",
                              }),
                          ],
                        }),
                        (0, l.jsxs)("div", {
                          className:
                            "p-2 border-t border-default-200 flex gap-2 bg-content2",
                          children: [
                            (0, l.jsx)(t.r, {
                              "aria-label": "Mesajınız",
                              placeholder: "Sorunuzu yazın",
                              size: "sm",
                              value: j,
                              onChange: (e) => g(e.target.value),
                              onKeyDown: (e) => "Enter" === e.key && y(),
                            }),
                            (0, l.jsx)(i.T, {
                              className: "pm-button pm-button-icon",
                              "data-tone": "primary",
                              isIconOnly: !0,
                              "aria-label": "Mesajı g\xf6nder",
                              color: "primary",
                              size: "sm",
                              isDisabled: b || !j.trim(),
                              onPress: y,
                              children: (0, l.jsx)(moduleUi.Icon, {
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
                (0, l.jsx)(i.T, {
                  "data-tone": "primary",
                  "aria-label": "PMYS asistanını aç",
                  className:
                    "pm-button pm-button-icon rounded-full shadow-lg h-14 w-14 min-w-0 p-0 flex items-center justify-center text-2xl",
                  color: "primary",
                  size: "lg",
                  onPress: () => s(!0),
                  children: (0, l.jsx)(moduleUi.Icon, {
                    name: "message-square",
                    size: 24,
                  }),
                }),
            ],
          });
        };
      function g(e) {
        let { children: s } = e;
        return (0, l.jsxs)(l.Fragment, { children: [s, (0, l.jsx)(j, {})] });
      }
    },
  },
  (e) => {
    (e.O(0, [407, 577, 184, 122, 70, 255, 916, 959, 636, 593, 792], () =>
      e((e.s = 4361)),
    ),
      (_N_E = e.O()));
  },
]);
