(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [370],
  {
    588: (e, a, t) => {
      "use strict";
      t.d(a, { ij: () => l, tE: () => s, x6: () => n });
      let s = "/api/modules/ai";
      function l(e) {
        return Array.isArray(e) ? e : e.results;
      }
      async function n(e, a) {
        let t = await fetch("".concat(s).concat(e), {
            credentials: "same-origin",
            ...a,
          }),
          l = await t.json();
        if (!t.ok)
          throw Error(
            (null == l ? void 0 : l.error) ||
              "API isteği başarısız (".concat(t.status, ")"),
          );
        return l;
      }
    },
    2895: (e, a, t) => {
      "use strict";
      const moduleUi = t(81011);

      (t.r(a), t.d(a, { default: () => A }));
      var s = t(7876),
        l = t(4232),
        n = t(2168),
        i = t(7717),
        r = t(7822),
        c = t(7808),
        o = t(5667),
        d = t(8320),
        m = t(397),
        u = t(7955),
        x = t(5712),
        h = t(4094),
        y = t(4103),
        p = t(7580),
        _ = t(8625),
        b = t(7356),
        f = t(7403),
        j = t(3214),
        k = t(1155),
        g = t(2921),
        w = t(9701),
        N = t(3305),
        S = t(7153),
        E = t(9099),
        v = t(6493),
        T = t(588);
      function A() {
        let { tab: e } = (0, E.useRouter)().query,
          [a, t] = (0, l.useState)("policy_assignments"),
          [A, R] = (0, l.useState)(null),
          [z, C] = (0, l.useState)(null),
          [I, L] = (0, l.useState)(null),
          [U, B] = (0, l.useState)([]),
          [unavailable, setUnavailable] = l.useState({}),
          mark = (key, failed) => setUnavailable(previous => previous[key] === failed ? previous : {...previous, [key]: failed}),
          { isOpen: K, onOpen: M, onOpenChange: q } = (0, _.j)(),
          [Z, G] = (0, l.useState)(null),
          [H, W] = (0, l.useState)(!1),
          J = async (e) => {
            (M(), W(!0), G(null));
            try {
              let a = await S.A.post(
                "".concat(T.tE, "/client/ai/analyze_logs/"),
                { log_id: e.original_id, logs: e.raw_details },
              );
              G(a.data);
            } catch (e) {
              (console.error(e),
                G({
                  ozet: "Sunucu hatası oluştu.",
                  kok_neden: "Sunucuya ulaşılamadı.",
                }));
            } finally {
              W(!1);
            }
          },
          X = (0, l.useCallback)(async () => {
            try {
              let [e, a] = await Promise.all([
                fetch("".concat(T.tE, "/policy/policy_assignments/")).then(
                  (e) => e.json(),
                ),
                fetch("".concat(T.tE, "/policy/policy_logs/")).then((e) =>
                  e.json(),
                ),
              ]);
              (R((0, T.ij)(e)), C((0, T.ij)(a)), mark("policy", false));
            } catch (e) {
              mark("policy", true);
              console.error("Veri \xe7ekme hatası:", e);
            }
          }, []),
          V = (0, l.useCallback)(async () => {
            try {
              let e = new URLSearchParams({ type: "alerts" }),
                a = await fetch(
                  "".concat(T.tE, "/client/client_logs/?").concat(e.toString()),
                );
              if (!a.ok) throw Error("HTTP ".concat(a.status));
              L((0, T.ij)(await a.json())); mark("alerts", false);
            } catch (e) {
              mark("alerts",true);
              console.error("G\xfcvenlik logları alınamadı:", e);
            }
          }, []);
        return (
          (0, l.useEffect)(() => {
            X();
            let e = window.setInterval(X, 6e4);
            return () => window.clearInterval(e);
          }, [X]),
          (0, l.useEffect)(() => {
            V();
            let e = window.setInterval(V, 3e3);
            return () => window.clearInterval(e);
          }, [V]),
          (0, l.useEffect)(() => {
            if (["policy_assignments", "policy_logs", "client_audit_logs"].includes(e)) t(e);
          }, [e]),
          (0, l.useEffect)(() => {
            if (A || z || I) {
              let e = (I || []).filter(item => ["SECURITY_ALERT", "SYSTEM_WARNING", "RESOURCE_WASTE"].includes(item.action)).slice(0, 100);
              B([
                {
                  id: "policy_assignments",
                  label: "Politika atamaları",
                  columns: [
                    { key: "policy_type_name", label: "Politika türü" },
                    { key: "policy_name", label: "Politika adı" },
                    { key: "assigned_to_username", label: "Atanan kullanıcı" },
                    { key: "created_at", label: "Tarih" },
                  ],
                  rows: (A || []).map((e) => ({
                    key: e.id,
                    policy_type_name: e.policy.policy_type_name,
                    policy_name: e.policy.name,
                    assigned_to_username: e.assigned_to_username,
                    created_at: new Date(e.created_at).toLocaleString("tr-TR"),
                  })),
                },
                {
                  id: "policy_logs",
                  label: "Politika kayıtları",
                  columns: [
                    { key: "action", label: "Eylem" },
                    { key: "timestamp", label: "Tarih" },
                    { key: "details", label: "Detaylar" },
                  ],
                  rows: (z || []).slice(0, 100).map((e) => ({
                    key: e.id,
                    action: e.action,
                    timestamp: new Date(e.timestamp).toLocaleString("tr-TR"),
                    details:
                      "object" == typeof e.details
                        ? JSON.stringify(e.details)
                        : e.details,
                  })),
                },
                {
                  id: "client_audit_logs",
                  label: "Güvenlik kayıtları",
                  columns: [
                    { key: "timestamp", label: "Zaman" },
                    { key: "client_hostname", label: "Cihaz" },
                    { key: "action", label: "Durum" },
                    { key: "details", label: "Ayrıntılar" },
                    { key: "actions", label: "Analiz" },
                  ],
                  rows: e.map((e) => {
                    var a;
                    return {
                      key: e.id,
                      original_id: e.id,
                      client_hostname:
                        e.client_hostname ||
                        (null == (a = e.client_uuid)
                          ? void 0
                          : a.substring(0, 8)) ||
                        "Bilinmiyor",
                      action: e.action,
                      timestamp: new Date(e.timestamp).toLocaleString("tr-TR"),
                      details_obj: ((e) => {
                        try {
                          if ("object" == typeof e) return e;
                          return JSON.parse(e);
                        } catch (a) {
                          return e;
                        }
                      })(e.details),
                      raw_details: JSON.stringify(e.details),
                    };
                  }),
                },
              ]);
            }
          }, [A, z, I]),
          (0, s.jsx)(v.A, {
            children: (0, s.jsxs)("div", {
              className: "ai-log-page flex flex-col gap-4",
              children: [
                (0, s.jsxs)("header", {
                  className: "pm-page-head",
                  children: [
                    (0, s.jsx)(moduleUi.Icon, {
                      name: "scroll-text",
                      size: 24,
                    }),
                    (0, s.jsxs)("div", {
                      className: "pm-heading-copy",
                      children: [
                        (0, s.jsx)("h1", { children: "Sistem kayıtları" }),
                        (0, s.jsx)("p", {
                          children:
                            "İstemci olaylarını, politika sonuçlarını ve sistem denetim kayıtlarını türe göre inceleyin.",
                        }),
                      ],
                    }),
                  ],
                }),
                Object.values(unavailable).some(Boolean) && (0,s.jsx)("p",{className:"error-box",role:"alert",children:"Bazı günlükler alınamadı. Bağlantı kurulduğunda kayıtlar yenilenecek."}),
                !U.length && !Object.values(unavailable).some(Boolean) && (0,s.jsx)("p",{className:"ai-log-loading",role:"status",children:"Kayıtlar yükleniyor…"}),
                (0, s.jsx)(n.r, {
                  "aria-label": "Kayıt türleri",
                  items: U,
                  selectedKey: a,
                  onSelectionChange: (e) => t(e),
                  children: (e) =>
                    (0, s.jsx)(
                      i.i,
                      {
                        title: e.label,
                        children: (0, s.jsx)(r.Z, {
                          className: "pm-card",
                          children: (0, s.jsx)(c.U, {
                            children: (0, s.jsxs)(o.j, {
                              isHeaderSticky: !0,
                              "aria-label": "Kayıtlar tablosu",
                              className: "max-h-[70vh]",
                              children: [
                                (0, s.jsx)(d.X, {
                                  columns: e.columns,
                                  children: (e) =>
                                    (0, s.jsx)(
                                      m.e,
                                      { children: e.label },
                                      e.key,
                                    ),
                                }),
                                (0, s.jsx)(u.E, {
                                  emptyContent: "Kayıt bulunamadı.",
                                  items: e.rows,
                                  children: (e) =>
                                    (0, s.jsx)(
                                      x.s,
                                      {
                                        className:
                                          "SECURITY_ALERT" === e.action
                                            ? "bg-danger-50"
                                            : "SYSTEM_WARNING" === e.action
                                              ? "bg-warning-50"
                                              : "",
                                        children: (a) => {
                                          var t;
                                          return (0, s.jsx)(h.w, {
                                            children:
                                              "action" === a
                                                ? (0, s.jsx)(w.R, {
                                                    className:
                                                      "font-bold border-none",
                                                    color: ((e) => {
                                                      switch (e) {
                                                        case "SECURITY_ALERT":
                                                          return "danger";
                                                        case "SYSTEM_WARNING":
                                                        case "disconnected":
                                                          return "warning";
                                                        case "RESOURCE_WASTE":
                                                          return "secondary";
                                                        case "login":
                                                        case "connected":
                                                          return "success";
                                                        case "register":
                                                          return "primary";
                                                        default:
                                                          return "default";
                                                      }
                                                    })(e.action),
                                                    size: "sm",
                                                    variant: "flat",
                                                    children:
                                                      "SECURITY_ALERT" ===
                                                      e.action
                                                        ? " ANOMALİ"
                                                        : e.action,
                                                  })
                                                : "details" === a
                                                  ? (0, s.jsx)("div", {
                                                      className:
                                                        "text-sm max-w-2xl whitespace-normal break-words",
                                                      children:
                                                        "SECURITY_ALERT" ===
                                                          e.action ||
                                                        "SYSTEM_WARNING" ===
                                                          e.action ||
                                                        "RESOURCE_WASTE" ===
                                                          e.action
                                                          ? (0, s.jsx)("div", {
                                                              className:
                                                                "flex flex-col gap-1",
                                                              children: (0,
                                                              s.jsxs)("span", {
                                                                className:
                                                                  "SECURITY_ALERT" ===
                                                                  e.action
                                                                    ? "text-danger font-bold"
                                                                    : "font-semibold",
                                                                children: [
                                                                  "SECURITY_ALERT" ===
                                                                  e.action
                                                                    ? " "
                                                                    : "ℹ ",
                                                                  (null ==
                                                                  (t =
                                                                    e.details_obj)
                                                                    ? void 0
                                                                    : t.reason) ||
                                                                    "Ayrıntı bulunamadı",
                                                                ],
                                                              }),
                                                            })
                                                            : (0, s.jsx)(
                                                                "span",
                                                                {
                                                                  className:
                                                                    "text-default-500",
                                                                  children:
                                                                    "object" ==
                                                                    typeof e.details_obj
                                                                      ? JSON.stringify(
                                                                          e.details_obj,
                                                                        ).slice(
                                                                          0,
                                                                          100,
                                                                        ) +
                                                                        "..."
                                                                      : e.details_obj,
                                                                },
                                                              ),
                                                    })
                                                  : "actions" === a
                                                    ? (0, s.jsx)(p.T, {
                                                        className: "pm-button",
                                                        "data-tone":
                                                          "secondary",
                                                        color: "secondary",
                                                        size: "sm",
                                                        startContent: (0,
                                                        s.jsx)(moduleUi.Icon, {
                                                          name: "activity",
                                                          size: 16,
                                                        }),
                                                        variant: "light",
                                                        onPress: () => J(e),
                                                        children:
                                                          "Yapay zekâ analizi",
                                                      })
                                                          : (0, y.fm)(e, a),
                                          });
                                        },
                                      },
                                      e.key,
                                    ),
                                }),
                              ],
                            }),
                          }),
                        }),
                      },
                      e.id,
                    ),
                }),
                (0, s.jsx)(b.Y, {
                  backdrop: "blur",
                  isOpen: K,
                  scrollBehavior: "inside",
                  size: "2xl",
                  onOpenChange: q,
                  children: (0, s.jsx)(f.g, {
                    children: (e) =>
                      (0, s.jsxs)(s.Fragment, {
                        children: [
                          (0, s.jsxs)(j.c, {
                            className: "flex gap-2 items-center",
                            children: [
                              (0, s.jsx)(moduleUi.Icon, {
                                name: "activity",
                                size: 20,
                              }),
                              (0, s.jsx)("div", {
                                className: "flex flex-col",
                                children: (0, s.jsx)("span", {
                                  children: "Yapay zekâ analizi",
                                }),
                              }),
                            ],
                          }),
                          (0, s.jsx)(k.h, {
                            children: H
                              ? (0, s.jsxs)("div", {
                                  className:
                                    "flex flex-col items-center justify-center py-10 gap-4",
                                  children: [
                                    (0, s.jsx)(N.o, {
                                      color: "secondary",
                                      size: "lg",
                                    }),
                                    (0, s.jsx)("p", {
                                      className:
                                        "text-default-500 animate-pulse",
                                      children: "Kayıtlar inceleniyor…",
                                    }),
                                  ],
                                })
                              : Z
                                ? (0, s.jsxs)("div", {
                                    className: "space-y-4",
                                    children: [
                                      (0, s.jsxs)("div", {
                                        className:
                                          "p-4 bg-danger-50 border border-danger-100 rounded-xl",
                                        children: [
                                          (0, s.jsx)("h3", {
                                            className:
                                              "text-danger font-bold mb-1",
                                            children: "Olası neden",
                                          }),
                                          (0, s.jsx)("p", {
                                            className: "text-sm",
                                            children:
                                              Z.kok_neden || "Belirlenemedi.",
                                          }),
                                        ],
                                      }),
                                      (0, s.jsxs)("div", {
                                        className:
                                          "p-4 bg-default-50 border border-default-200 rounded-xl",
                                        children: [
                                          (0, s.jsx)("h3", {
                                            className:
                                              "text-primary font-bold mb-1",
                                            children: " \xd6zet",
                                          }),
                                          (0, s.jsx)("p", {
                                            className: "text-sm",
                                            children: Z.ozet,
                                          }),
                                        ],
                                      }),
                                    ],
                                  })
                                : (0, s.jsx)("p", {
                                    className:
                                      "text-center text-default-400 py-10",
                                    children: "Sonu\xe7 yok.",
                                  }),
                          }),
                          (0, s.jsx)(g.q, {
                            children: (0, s.jsx)(p.T, {
                              className: "pm-button",
                              "data-tone": "danger",
                              color: "danger",
                              variant: "flat",
                              onPress: e,
                              children: "Kapat",
                            }),
                          }),
                        ],
                      }),
                  }),
                }),
              ],
            }),
          })
        );
      }
    },
    5137: (e, a, t) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/ai/logs",
        function () {
          return t(2895);
        },
      ]);
    },
  },
  (e) => {
    (e.O(0, [5409, 407, 577, 184, 40, 122, 70, 916, 207, 636, 593, 792], () =>
      e((e.s = 5137)),
    ),
      (_N_E = e.O()));
  },
]);
