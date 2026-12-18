(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [293],
  {
    5505: (e, s, l) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/ai/clients",
        function () {
          return l(9849);
        },
      ]);
    },
    9849: (e, s, l) => {
      "use strict";
      const moduleUi = l(81011);

      (l.r(s), l.d(s, { default: () => Devices }));
      var a = l(7876),
        n = l(4232),
        r = l(9701),
        i = l(3305),
        t = l(5667),
        c = l(8320),
        d = l(397),
        o = l(7955),
        h = l(5712),
        x = l(4094),
        m = l(8625),
        u = l(7356),
        j = l(7403),
        p = l(3214),
        f = l(1155),
        g = l(2921),
        v = l(7580),
        b = l(5097),
        y = l(2168),
        N = l(7717),
        k = l(704),
        w = l(7153),
        _ = l(3960),
        S = l(588);
      let C = (e) => {
        let { isOpen: s, onOpenChange: l, clientUuid: m, hostname: b } = e,
          [y, N] = (0, n.useState)([]),
          [k, w] = (0, n.useState)(!1),
          [reportFailed, setReportFailed] = n.useState(false);
        (0, n.useEffect)(() => {
          if (!s || !m) return;
          N([]);
          setReportFailed(false);
          let e = !1,
            l = async function () {
              let s =
                arguments.length > 0 && void 0 !== arguments[0] && arguments[0];
              s && w(!0);
              try {
                let s = await fetch(
                  ""
                    .concat(S.tE, "/client/clients/")
                    .concat(m, "/zombie_reports/"),
                );
                if (!s.ok) throw Error("HTTP ".concat(s.status));
                let l = await s.json();
                if (!Array.isArray(l)) throw new Error();
                if (!e) {
                  N(l);
                  setReportFailed(false);
                }
              } catch (s) {
                if (!e) setReportFailed(true);
              } finally {
                !e && s && w(!1);
              }
            };
          l(!0);
          let a = window.setInterval(() => {
            l();
          }, 1e4);
          return () => {
            ((e = !0), window.clearInterval(a));
          };
        }, [s, m]);
        let _ = y.length > 0 ? y[0] : null;
        return (0, a.jsx)(u.Y, {
          isOpen: s,
          scrollBehavior: "inside",
          size: "4xl",
          onOpenChange: l,
          children: (0, a.jsx)(j.g, {
            children: (e) =>
              (0, a.jsxs)(a.Fragment, {
                children: [
                  (0, a.jsxs)(p.c, {
                    className: "flex flex-col gap-1",
                    children: ["Zombi süreç raporu · ", b],
                  }),
                  (0, a.jsx)(f.h, {
                    children: k
                      ? (0, a.jsx)("div", {
                          className: "flex justify-center p-10",
                          children: (0, a.jsx)(i.o, {
                            label: "Raporlar y\xfckleniyor...",
                          }),
                        })
                          : reportFailed
                            ? a.jsx("p", {role: "alert", children: "Süreç raporu alınamadı. Bağlantı yeniden denenecek."})
                        : _
                        ? (0, a.jsxs)("div", {
                            className: "space-y-4",
                            children: [
                              (0, a.jsxs)("div", {
                                className: "grid grid-cols-4 gap-4",
                                children: [
                                  (0, a.jsxs)("div", {
                                    className:
                                      "p-3 border rounded-xl bg-default-50",
                                    children: [
                                      (0, a.jsx)("p", {
                                        className: "text-xs text-default-500",
                                        children: "Toplam süreç",
                                      }),
                                      (0, a.jsx)("p", {
                                        className: "text-xl font-bold",
                                        children: _.total_processes,
                                      }),
                                    ],
                                  }),
                                  (0, a.jsxs)("div", {
                                    className:
                                      "p-3 border rounded-xl bg-danger-50 text-danger",
                                    children: [
                                      (0, a.jsx)("p", {
                                        className: "text-xs",
                                        children: "Zombi süreç sayısı",
                                      }),
                                      (0, a.jsx)("p", {
                                        className: "text-xl font-bold",
                                        children: _.zombie_count,
                                      }),
                                    ],
                                  }),
                                  (0, a.jsxs)("div", {
                                    className:
                                      "p-3 border rounded-xl bg-warning-50 text-warning",
                                    children: [
                                      (0, a.jsx)("p", {
                                        className: "text-xs",
                                        children: "Kritik (risk puanı ≥ 70)",
                                      }),
                                      (0, a.jsx)("p", {
                                        className: "text-xl font-bold",
                                        children: _.critical_count,
                                      }),
                                    ],
                                  }),
                                  (0, a.jsxs)("div", {
                                    className:
                                      "p-3 border rounded-xl bg-primary-50 text-primary",
                                    children: [
                                      (0, a.jsx)("p", {
                                        className: "text-xs",
                                        children: "Son güncelleme",
                                      }),
                                      (0, a.jsx)("p", {
                                        className: "text-sm font-semibold",
                                        children: new Date(
                                          _.timestamp,
                                        ).toLocaleString("tr-TR"),
                                      }),
                                    ],
                                  }),
                                ],
                              }),
                              (0, a.jsx)("h3", {
                                className: "text-lg font-semibold mt-4",
                                children: "Risk puanına göre süreçler",
                              }),
                              (0, a.jsxs)(t.j, {
                                "aria-label": "Süreç risk puanları",
                                children: [
                                  (0, a.jsxs)(c.X, {
                                    children: [
                                      (0, a.jsx)(d.e, { children: "PID" }),
                                      (0, a.jsx)(d.e, { children: "AD" }),
                                      (0, a.jsx)(d.e, { children: "CPU %" }),
                                      (0, a.jsx)(d.e, { children: "BELLEK %" }),
                                      (0, a.jsx)(d.e, { children: "DURUM" }),
                                      (0, a.jsx)(d.e, {
                                        children: "Risk puanı",
                                      }),
                                    ],
                                  }),
                                  (0, a.jsx)(o.E, {
                                    emptyContent:
                                      "Risk eşiğini aşan süreç bulunamadı.",
                                    children: (_.top_risky_processes || []).map(
                                      (e, s) =>
                                        (0, a.jsxs)(
                                          h.s,
                                          {
                                            children: [
                                              (0, a.jsx)(x.w, {
                                                children: e.pid,
                                              }),
                                              (0, a.jsx)(x.w, {
                                                className: "font-medium",
                                                children: e.name,
                                              }),
                                              (0, a.jsx)(x.w, {
                                                children: e.cpu,
                                              }),
                                              (0, a.jsx)(x.w, {
                                                children: e.mem,
                                              }),
                                              (0, a.jsx)(x.w, {
                                                children: (0, a.jsx)(r.R, {
                                                  color:
                                                    "zombie" === e.status
                                                      ? "danger"
                                                      : "default",
                                                  size: "sm",
                                                  variant: "flat",
                                                  children: e.status,
                                                }),
                                              }),
                                              (0, a.jsx)(x.w, {
                                                children: (0, a.jsx)(r.R, {
                                                  color:
                                                    e.kill_score >= 70
                                                      ? "danger"
                                                      : e.kill_score >= 40
                                                        ? "warning"
                                                        : "success",
                                                  size: "sm",
                                                  children: e.kill_score,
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
                            ],
                          })
                        : (0, a.jsx)("p", {
                            className: "text-center p-10 text-default-500",
                            children:
                              "Bu istemci henüz zombi süreç raporu göndermedi.",
                          }),
                  }),
                  (0, a.jsx)(g.q, {
                    children: (0, a.jsx)(v.T, {
                      className: "pm-button",
                      "data-tone": "neutral",
                      color: "default",
                      variant: "light",
                      onPress: e,
                      children: "Kapat",
                    }),
                  }),
                ],
              }),
          }),
        });
      };
      var z = l(6493);
      function VncConsole({ uuid }) {
        const [session, setSession] = n.useState({ message: "Ağ geçidi denetleniyor…" });
        n.useEffect(() => {
          const controller = new AbortController();
          async function load() {
            try {
              const response = await fetch("/api/vnc/gateway", { signal: controller.signal, cache: "no-store" });
              if (!response.ok) throw new Error();
              const { url } = await response.json();
              if (controller.signal.aborted) return;
              if (!url) {
                setSession({ message: "Güvenli VNC ağ geçidi yapılandırılmamış." });
                return;
              }
              const base = new URL(url);
              if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash) throw new Error();
              base.pathname = base.pathname.replace(/\/$/, "") + "/session/" + encodeURIComponent(uuid);
              setSession({ src: base.href });
            } catch {
              if (!controller.signal.aborted) setSession({ error: true, message: "VNC ağ geçidi adresi alınamadı." });
            }
          }
          load();
          return () => controller.abort();
        }, [uuid]);
        if (session.src) return a.jsx("iframe", {
          className: "w-full h-full border-0", src: session.src,
          referrerPolicy: "no-referrer", title: "VNC konsolu",
        });
        return a.jsx("div", {
          className: "flex items-center justify-center h-full",
          children: a.jsx("p", { role: session.error ? "alert" : "status", children: session.message }),
        });
      }
      const Envanter = n.lazy(() =>
        import("/ui/istemci-envanteri-bed80ae8df125015.js").then(({ createInventoryPage }) => ({
          default: createInventoryPage(n, z.A, A, "ai", moduleUi.Icon),
        })),
      );
      function Devices() {
        const router = l(9099).useRouter();
        return n.createElement(n.Suspense, { fallback: n.createElement("p", { role: "status" }, "İstemciler yükleniyor…") },
          n.createElement(Envanter, {
            onlineOnly: router.query.durum === "cevrimici",
            clearStatus: () => router.replace(router.pathname, undefined, { shallow: true }),
          }));
      }
      function A({ records, verify }) {
        const [filter, setFilter] = n.useState(null);
        const queryId = n.useRef(0);
        const simulationId = n.useRef(0);
        n.useEffect(() => () => {
          queryId.current++;
          simulationId.current++;
        }, []);
        const identity = (item) => JSON.stringify([item.id, item.uuid, item.pmys_device_id]);
        const e = filter ? records.filter(record => filter.has(identity(record))) : records;
        let [A, T] = (0, n.useState)(!0),
          [R, B] = (0, n.useState)(""),
          [K, I] = (0, n.useState)(!1),
          [L, Y] = (0, n.useState)(null),
          changeQuery = value => {
            queryId.current++;
            B(value);
            I(false);
            Y(null);
            setFilter(null);
          },
          U = async event => {
            if (event.key !== "Enter" || !R.trim() || K) return;
            const id = ++queryId.current;
            I(true);
            try {
              const {data} = await w.A.post(S.tE + "/client/ai/query_clients/", {query: R.trim()});
              if (id !== queryId.current) return;
              if (!Array.isArray(data.results)) throw new Error();
              setFilter(new Set(data.results.map(identity)));
              Y(data.explanation || "Sorgu sonuçları");
            } catch (error) {
              if (id !== queryId.current) return;
              setFilter(new Set());
              Y(error.response?.data?.error || "Sorgu tamamlanamadı.");
            } finally {
              if (id === queryId.current) I(false);
            }
          },
          { isOpen: V, onOpen: D, onOpenChange: G } = (0, m.j)(),
          { isOpen: W, onOpen: M, onOpenChange: Z } = (0, m.j)(),
          { isOpen: J, onOpen: H, onOpenChange: Q } = (0, m.j)(),
          [selectedDevice, ee] = (0, n.useState)(null),
          $ = selectedDevice && records.find(row => identity(row) === identity(selectedDevice)),
          openDevice = async (row, open) => {
            try {
              const [current] = await verify([row]);
              ee(current);
              open();
            } catch (failure) {
              alert(failure.message);
            }
          },
          [es, el] = (0, n.useState)(""),
          [ea, en] = (0, n.useState)(!1),
          [er, ei] = (0, n.useState)(null),
          et = async () => {
            if ($ && es.trim() && !ea) {
              const id = ++simulationId.current;
              (en(!0), ei(null));
              try {
                await verify([$]);
                if (id !== simulationId.current) return;
                let e = (
                    await w.A.post(
                      "".concat(S.tE, "/client/ai/simulate_package/"),
                      {
                        client_uuid: $.uuid,
                        package_name: es,
                        action: "remove",
                      },
                      { timeout: 1e4 },
                    )
                  ).data.job_id,
                  s = !1;
                for (let l = 0; l < 100; l += 1) {
                  await new Promise((e) => setTimeout(e, 2e3));
                  if (id !== simulationId.current) return;
                  let l = await w.A.get(
                    ""
                      .concat(S.tE, "/client/ai/simulate_package/")
                      .concat(e, "/"),
                    { timeout: 1e4 },
                  );
                  if (id !== simulationId.current) return;
                  if ("completed" === l.data.status) {
                    (ei(l.data.analysis_data), (s = !0));
                    break;
                  }
                  if ("failed" === l.data.status)
                    throw Error(
                      l.data.error_message || "Ajan sorgusu başarısız oldu.",
                    );
                }
                if (!s) throw Error("Sim\xfclasyon zaman aşımına uğradı.");
              } catch (l) {
                var e, s;
                if (id !== simulationId.current) return;
                (console.error("Simulation Error:", l),
                  alert(
                    w.A.isAxiosError(l)
                      ? (null == (s = l.response) || null == (e = s.data)
                          ? void 0
                          : e.error) ||
                          ("ECONNABORTED" === l.code
                            ? "Sim\xfclasyon isteği zaman aşımına uğradı."
                            : "Sunucuya ulaşılamadı.")
                      : l instanceof Error
                        ? l.message
                        : "Sim\xfclasyon sırasında bir hata oluştu.",
                  ));
              } finally {
                if (id === simulationId.current) en(false);
              }
            }
          },
          resetSimulation = () => { simulationId.current++; en(false); ei(null); };
        return (

          (0, a.jsxs)(a.Fragment, {
            children: [
              (0, a.jsx)(u.Y, {
                classNames: { body: "p-0", base: "max-w-none" },
                isOpen: V && Boolean($),
                size: "full",
                onOpenChange: G,
                children: (0, a.jsx)(j.g, {
                  children: (e) =>
                    (0, a.jsxs)(a.Fragment, {
                      children: [
                        (0, a.jsxs)(p.c, {
                          className: "flex-shrink-0",
                          children: [
                            "VNC konsolu · ",
                            null == $ ? void 0 : $.hostname,
                          ],
                        }),
                        (0, a.jsx)(f.h, {
                          className: "p-0 h-[calc(100vh-64px)]",
                          children: V && $ ? a.jsx(VncConsole, { uuid: $.uuid }, $.uuid) : null,
                        }),
                        (0, a.jsx)(g.q, {
                          className: "flex-shrink-0",
                          children: (0, a.jsx)(v.T, {
                            className: "pm-button",
                            "data-tone": "neutral",
                            color: "default",
                            variant: "light",
                            onPress: e,
                            children: "Kapat",
                          }),
                        }),
                      ],
                    }),
                }),
              }),
              (0, a.jsxs)("section", {
                className: "pm-data-section",
                children: [
                  (0, a.jsxs)("header", {
                    className: "pm-page-head",
                    children: [
                      (0, a.jsx)(moduleUi.Icon, { name: "monitor", size: 24 }),
                      (0, a.jsxs)("div", {
                        className: "pm-heading-copy",
                        children: [
                          (0, a.jsx)("h2", { children: "İstemci araçları" }),
                        ],
                      }),
                      (0, a.jsx)("div", {
                        className: "pm-page-actions",
                        children: (0, a.jsx)("div", {
                          className: "flex items-center gap-2 w-full max-w-md",
                          children: (0, a.jsx)(_.r, {
                            "aria-label":
                              "İstemcileri sistem ölçümlerine göre ara",
                            classNames: {
                              base: "w-full h-10",
                              mainWrapper: "h-full",
                              input: "text-small",
                              inputWrapper:
                                "h-full font-normal text-default-500 bg-default-400/20 dark:bg-default-500/20",
                            },
                            endContent: K
                              ? (0, a.jsx)(i.o, { size: "sm" })
                              : null,
                            placeholder: "Örn. CPU kullanımı %80’i aşanlar",
                            size: "sm",
                            startContent: (0, a.jsx)(moduleUi.Icon, {
                              name: "search",
                              size: 18,
                            }),
                            type: "search",
                            value: R,
                            onKeyDown: U,
                            onValueChange: changeQuery,
                          }),
                        }),
                      }),
                    ],
                  }),
                  (0, a.jsxs)("div", {
                    className:
                      "pm-card inline-block w-full overflow-x-auto shadow rounded-2xl border border-gray-200 overflow-y-auto max-h-150",
                    children: [
                      L &&
                        (0, a.jsxs)(r.R, {
                          className: "animate-pulse",
                          color: "secondary",
                          variant: "flat",
                          onClose: () => {
                            changeQuery("");
                          },
                          children: ["Analiz: ", L],
                        }),
                      (0, a.jsxs)(t.j, {
                        "aria-label": "İstemciler tablosu",
                        children: [
                          (0, a.jsxs)(c.X, {
                            children: [
                              (0, a.jsx)(d.e, { children: "UUID" }),
                              (0, a.jsx)(d.e, { children: "IP ve MAC" }),
                              (0, a.jsx)(d.e, { children: "Bilgisayar adı" }),
                              (0, a.jsx)(d.e, { children: "A\xe7ıklama" }),
                              (0, a.jsx)(d.e, { children: "Etkinlik durumu" }),
                              (0, a.jsx)(d.e, { children: "İşlemler" }),
                            ],
                          }),
                          e && e.length > 0
                            ? (0, a.jsx)(o.E, {
                                children: e.map((e) =>
                                  (0, a.jsxs)(
                                    h.s,
                                    {
                                      children: [
                                        (0, a.jsx)(x.w, { children: e.uuid }),
                                        (0, a.jsx)(x.w, {
                                          children: (0, a.jsxs)("div", {
                                            className: "flex flex-col",
                                            children: [
                                              (0, a.jsx)("p", {
                                                className: "text-bold text-sm",
                                                children: e.ip_address,
                                              }),
                                              (0, a.jsx)("p", {
                                                className:
                                                  "text-bold text-sm text-default-400",
                                                children: e.mac_address,
                                              }),
                                            ],
                                          }),
                                        }),
                                        (0, a.jsx)(x.w, {
                                          children: e.hostname,
                                        }),
                                        (0, a.jsx)(x.w, {
                                          children: e.description,
                                        }),
                                        (0, a.jsx)(x.w, {
                                          children: (0, a.jsx)(r.R, {
                                            color:
                                              "Online" === e.status
                                                ? "success"
                                                : "danger",
                                            variant: "flat",
                                            children:
                                              "Online" === e.status
                                                ? "Aktif"
                                                : "\xc7evrimdışı",
                                          }),
                                        }),
                                        (0, a.jsx)(x.w, {
                                          children: (0, a.jsxs)("div", {
                                            className: "flex gap-2",
                                            children: [
                                              (0, a.jsx)(v.T, {
                                                className: "pm-button",
                                                "data-tone": "warning",
                                                color: "warning",
                                                size: "sm",
                                                variant: "flat",
                                                onPress: () => {
                                                  openDevice(e, D);
                                                },
                                                children: "VNC",
                                              }),
                                              (0, a.jsx)(v.T, {
                                                className: "pm-button",
                                                "data-tone": "danger",
                                                color: "danger",
                                                size: "sm",
                                                variant: "flat",
                                                onPress: () => {
                                                  openDevice(e, M);
                                                },
                                                children: "Süreçler",
                                              }),
                                              (0, a.jsx)(v.T, {
                                                className: "pm-button",
                                                "data-tone": "secondary",
                                                color: "secondary",
                                                size: "sm",
                                                variant: "flat",
                                                onPress: () => {
                                                  openDevice(e, () => { resetSimulation(); el(""); H(); });
                                                },
                                                children: "Paket etkisi",
                                              }),
                                            ],
                                          }),
                                        }),
                                      ],
                                    },
                                    e.id,
                                  ),
                                ),
                              })
                            : (0, a.jsx)(o.E, {
                                emptyContent: "Kayıt bulunamadı.",
                                children: [],
                              }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              (0, a.jsx)(C, {
                clientUuid: (null == $ ? void 0 : $.uuid) || null,
                hostname: (null == $ ? void 0 : $.hostname) || "",
                isOpen: W && Boolean($),
                onOpenChange: Z,
              }),
              (0, a.jsx)(u.Y, {
                isOpen: J && Boolean($),
                size: "2xl",
                onOpenChange: open => { if (!open) resetSimulation(); Q(open); },
                children: (0, a.jsx)(j.g, {
                  children: (e) => {
                    var s;
                    return (0, a.jsxs)(a.Fragment, {
                      children: [
                        (0, a.jsxs)(p.c, {
                          className: "flex flex-col gap-1",
                          children: [
                            "Paket kaldırma simülasyonu",
                            (0, a.jsxs)("p", {
                              className: "text-xs font-normal text-default-500",
                              children: [
                                null == $ ? void 0 : $.hostname,
                                " \xfczerinde sim\xfclasyon yap",
                              ],
                            }),
                          ],
                        }),
                        (0, a.jsxs)(f.h, {
                          children: [
                            (0, a.jsxs)("div", {
                              className: "flex gap-2 items-end mb-4",
                              children: [
                                (0, a.jsx)(_.r, {
                                  label: "Paket adı",
                                  placeholder:
                                    "\xd6rn: python3, nginx, libc6...",
                                  size: "sm",
                                  value: es,
                                  isDisabled: ea,
                                  onValueChange: value => { el(value); ei(null); },
                                }),
                                (0, a.jsx)(v.T, {
                                  className: "pm-button",
                                  "data-tone": "secondary",
                                  color: "secondary",
                                  isLoading: ea,
                                  isDisabled: ea || !es.trim(),
                                  onPress: et,
                                  children: "Simülasyonu başlat",
                                }),
                              ],
                            }),
                            er &&
                              (0, a.jsxs)("div", {
                                className: "space-y-4 animate-appearance-in",
                                children: [
                                  (0, a.jsxs)("div", {
                                    className:
                                      "flex justify-between items-center p-4 rounded-xl bg-default-100",
                                    children: [
                                      (0, a.jsxs)("div", {
                                        children: [
                                          (0, a.jsx)("h4", {
                                            className: "font-bold text-lg",
                                            children: "Risk puanı",
                                          }),
                                          (0, a.jsx)("p", {
                                            className:
                                              "text-sm text-default-500",
                                            children:
                                              "Paket değişikliğinin tahmini riski",
                                          }),
                                        ],
                                      }),
                                      (0, a.jsxs)(r.R, {
                                        className:
                                          "text-white font-bold h-12 w-20 text-xl",
                                        color:
                                          er.risk_score >= 7
                                            ? "danger"
                                            : er.risk_score >= 4
                                              ? "warning"
                                              : "success",
                                        size: "lg",
                                        variant: "shadow",
                                        children: [er.risk_score, "/10"],
                                      }),
                                    ],
                                  }),
                                  (0, a.jsxs)("div", {
                                    className:
                                      "p-4 border-l-4 border-secondary bg-secondary/5",
                                    children: [
                                      (0, a.jsx)("h4", {
                                        className: "font-bold mb-1",
                                        children:
                                          "local_dependency_rules" ===
                                          er.analysis_source
                                            ? "Yerel bağımlılıklar"
                                            : "Modelin değerlendirmesi",
                                      }),
                                      (0, a.jsx)("p", {
                                        className: "text-sm italic",
                                        children: er.impact_summary,
                                      }),
                                    ],
                                  }),
                                  (null == (s = er.affected_critical_services)
                                    ? void 0
                                    : s.length) > 0 &&
                                    (0, a.jsxs)("div", {
                                      className:
                                        "p-4 border-l-4 border-danger bg-danger/5",
                                      children: [
                                        (0, a.jsx)("h4", {
                                          className:
                                            "font-bold mb-1 text-danger",
                                          children:
                                            "Etkilenebilecek kritik bileşenler",
                                        }),
                                        (0, a.jsx)("div", {
                                          className:
                                            "flex flex-wrap gap-1 mt-2",
                                          children:
                                            er.affected_critical_services.map(
                                              (e) =>
                                                (0, a.jsx)(
                                                  r.R,
                                                  {
                                                    color: "danger",
                                                    size: "sm",
                                                    variant: "flat",
                                                    children: e,
                                                  },
                                                  e,
                                                ),
                                            ),
                                        }),
                                      ],
                                    }),
                                  (0, a.jsxs)("div", {
                                    className:
                                      "p-4 rounded-xl bg-primary/10 text-primary",
                                    children: [
                                      (0, a.jsx)("h4", {
                                        className: "font-bold",
                                        children: "\xd6neri",
                                      }),
                                      (0, a.jsx)("p", {
                                        className: "text-sm",
                                        children: er.recommendation,
                                      }),
                                    ],
                                  }),
                                ],
                              }),
                          ],
                        }),
                        (0, a.jsx)(g.q, {
                          children: (0, a.jsx)(v.T, {
                            className: "pm-button",
                            "data-tone": "neutral",
                            color: "default",
                            variant: "light",
                            onPress: e,
                            children: "Kapat",
                          }),
                        }),
                      ],
                    });
                  },
                }),
              }),
            ],
          })
        );
      }
    },
  },
  (e) => {
    (e.O(
      0,
      [5409, 407, 577, 184, 40, 122, 70, 916, 207, 504, 729, 636, 593, 792],
      () => e((e.s = 5505)),
    ),
      (_N_E = e.O()));
  },
]);
