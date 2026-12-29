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
      const sources = {
        policy_assignments: "/policy/policy_assignments/",
        policy_logs: "/policy/policy_logs/",
        client_audit_logs: "/client/client_logs/?type=alerts",
      };
      function alertText(details) {
        const values = [details, details?.reason, details?.message, details?.description, details?.error, details?.summary];
        return values.find(value => typeof value === "string" && value.trim()) || "Ayrıntı bulunamadı";
      }
      function A() {
        const router = E.useRouter();
        const {tab, alert_type, page} = router.query;
        const selected = typeof tab === "string" && Object.hasOwn(sources,tab) ? tab : "policy_assignments";
        const diskOnly = selected === "client_audit_logs" && alert_type === "disk_failure";
        const current = Number.isSafeInteger(Number(page)) && Number(page) > 0 ? Number(page) : 1;
        const url = new URL(sources[selected], window.location.origin);
        url.searchParams.set("page", current);
        if (diskOnly) {
          url.searchParams.set("action","SECURITY_ALERT");
          url.searchParams.set("alert_type","disk_failure");
        }
        const path = url.pathname + url.search;
        const [result, setResult] = l.useState(null);
        const [error, setError] = l.useState("");
        const [attempt, retry] = l.useState(0);
        const [refreshing, setRefreshing] = l.useState(false);
        const { isOpen: K, onOpen: M, onOpenChange: q } = (0, _.j)();
        const [Z, G] = l.useState(null);
        const [H, W] = l.useState(false);
        const analysis = l.useRef(null);
        function navigate(nextTab, nextPage = 1, filter = false) {
          const query = {tab:nextTab};
          if (filter) query.alert_type = "disk_failure";
          if (nextPage > 1) query.page = nextPage;
          router.push({pathname:router.pathname, query}, undefined, {shallow:true, scroll:false});
        }
        l.useEffect(() => {
          if (!router.isReady) return;
          const controller = new AbortController();
          const {signal} = controller;
          let timer;
          async function refresh() {
            const request = new AbortController();
            const cancel = () => request.abort();
            signal.addEventListener("abort", cancel, {once:true});
            const deadline = setTimeout(cancel, 30000);
            try {
              const response = await fetch(T.tE + path, {signal:request.signal});
              if (signal.aborted) return;
              if (response.status === 404 && current > 1) {
                const query = { ...router.query };
                delete query.page;
                await router.replace({ pathname: router.pathname, query }, undefined, { shallow: true, scroll: false });
                return;
              }
              if (!response.ok) throw new Error(String(response.status));
              const data = await response.json();
              const rows = T.ij(data);
              if (!Array.isArray(rows) || rows.some(row => row == null || typeof row !== "object") ||
                  (data.count != null && (!Number.isSafeInteger(data.count) || data.count < 0)))
                throw new Error("Geçersiz kayıt listesi");
              if (signal.aborted) return;
              setResult({path, rows, count:data.count ?? rows.length, next:Boolean(data.next)});
              setError("");
            } catch {
              if (!signal.aborted) setError(path);
            } finally {
              signal.removeEventListener("abort", cancel);
              clearTimeout(deadline);
              if (!signal.aborted) setRefreshing(false);
              if (!signal.aborted && current === 1) {
                const interval = ["client_audit_logs","command_audit_logs"].includes(selected) ? 3000 : 60000;
                timer = setTimeout(refresh, interval);
              }
            }
          }
          setRefreshing(true);
          refresh();
          return () => { controller.abort(); clearTimeout(timer); };
        }, [router.isReady, path, current, selected, attempt]);
        l.useEffect(() => () => analysis.current?.abort(), []);
        function closeAnalysis(opened) {
          if (!opened) {
            analysis.current?.abort();
            analysis.current = null;
          }
          q(opened);
        }
        async function J(row) {
          analysis.current?.abort();
          const request = new AbortController();
          analysis.current = request;
          M();
          W(true);
          G(null);
          try {
            const response = await S.A.post(T.tE + "/client/ai/analyze_logs/",
              {log_id:row.original_id}, {signal:request.signal, timeout:430000});
            if (analysis.current === request) {
              const data = response.data;
              const summary = typeof data?.ozet === "string" ? data.ozet.trim() : "";
              const reason = typeof data?.kok_neden === "string" ? data.kok_neden.trim() : "";
              if (summary || reason) G({ozet:summary || "Özet oluşturulamadı.", kok_neden:reason});
              else G({error:typeof data?.error === "string" ? data.error : "Kayıt için analiz sonucu alınamadı."});
            }
          } catch (failure) {
            if (analysis.current === request) {
              const message = failure.response?.data?.error || failure.response?.data?.detail;
              G({error:typeof message === "string" ? message : "Kayıt incelenemedi."});
            }
          } finally {
            if (analysis.current === request) W(false);
          }
        }
        const loaded = result?.path === path;
        const rows = loaded ? result.rows : [];
        const U = l.useMemo(() => {
          const A = selected === "policy_assignments" ? rows : [];
          const z = selected === "policy_logs" ? rows : [];
          const alerts = selected === "client_audit_logs" ? rows : [];
          return [
                {
                  id: "policy_assignments",
                  label: "Politika atamaları",
                  columns: [
                    { key: "policy_type_name", label: "Politika türü" },
                    { key: "policy_name", label: "Politika adı" },
                    { key: "assigned_to_username", label: "Atanan kullanıcı" },
                    { key: "created_at", label: "Tarih" },
                  ],
                  rows: A.map((e) => ({
                    key: e.id,
                    policy_type_name: e.policy?.policy_type_name === "auto_lock_screen" ? "Otomatik ekran kilidi"
                      : e.policy?.policy_type_name === "password_expiration_interval" ? "Parola geçerlilik süresi"
                      : e.policy?.policy_type_name || "—",
                    policy_name: e.policy?.name || "—",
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
                    { key: "details", label: "Ayrıntılar" },
                  ],
                  rows: z.map((e) => ({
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
                  rows: alerts.map((e) => {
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
                    };
                  }),
                },
          ];
        }, [selected,rows]);
        const currentColumns = U.find(group => group.id === selected).columns;
        const controls = (0,s.jsxs)("div", {className:"ai-log-controls", children:[
          diskOnly && (0,s.jsx)("span",{children:"Disk arızası uyarıları"}),
          diskOnly && (0,s.jsx)("button",{type:"button",className:"pm-button",onClick:()=>navigate(selected),children:"Tüm güvenlik kayıtları"}),
          loaded && (0,s.jsx)("span",{className:"text-sm",children:new Intl.NumberFormat("tr-TR").format(result.count) + " kayıt"}),
          (current > 1 || (loaded && result.next)) && (0,s.jsxs)("div",{className:"flex items-center gap-2 ml-auto",children:[
            (0,s.jsx)("button",{type:"button",className:"pm-button",disabled:current <= 1,onClick:()=>navigate(selected,current-1,diskOnly),children:"Önceki"}),
            (0,s.jsx)("span",{children:"Sayfa " + current}),
            (0,s.jsx)("button",{type:"button",className:"pm-button",disabled:!loaded || !result.next,onClick:()=>navigate(selected,current+1,diskOnly),children:"Sonraki"}),
          ]}),
        ]});
        return (
          (0, s.jsx)(v.A, {
            children: (0, s.jsxs)("div", {
              className: "ai-log-page flex flex-col",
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
                    (0, s.jsxs)("button", {
                      type: "button", className: "pm-button ai-log-refresh",
                      disabled: refreshing, "aria-busy": refreshing,
                      onClick: () => retry(count => count + 1),
                      children: [(0,s.jsx)(moduleUi.Icon, {name:"refresh-cw", size:16}), "Yenile"],
                    }),
                  ],
                }),
                error === path && (0,s.jsxs)("div",{className:"error-box",role:"alert",children:[
                  "Kayıtlar alınamadı. ",
                  (0,s.jsx)("button",{type:"button",className:"pm-button",onClick:()=>retry(n=>n+1),children:"Yeniden dene"})
                ]}),
                (0, s.jsx)(n.r, {
                  "aria-label": "Kayıt türleri",
                  classNames: { tabList: "ai-log-types", panel: "ai-log-panel" },
                  items: U,
                  selectedKey: selected,
                  onSelectionChange: key => {if (key !== selected) navigate(key);},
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
                              topContent: controls,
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
                                  isLoading: !loaded && error !== path,
                                  loadingContent: "Kayıtlar yükleniyor…",
                                  emptyContent: error === path ? "Liste alınamadı." : "Kayıt bulunamadı.",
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
                                            "data-field": currentColumns.find(column => column.key === a)?.label,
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
                                                        ? "Güvenlik uyarısı"
                                                        : ({ SYSTEM_WARNING: "Sistem uyarısı", RESOURCE_WASTE: "Kaynak israfı",
                                                            connected: "Bağlandı", disconnected: "Bağlantı kesildi", login: "Oturum açıldı",
                                                            register: "Kaydedildi", SCRIPT_RESULT: "Betik sonucu" })[e.action] || e.action,
                                                  })
                                                : "details" === a && e.details !== undefined
                                                  ? (0, s.jsx)("div", { className: "whitespace-pre-wrap break-words max-w-2xl", children: String(e.details ?? "—") })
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
                                                                    : "",
                                                                  alertText(e.details_obj),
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
                                                                      ? JSON.stringify(e.details_obj, null, 2) || "—"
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
                  onOpenChange: closeAnalysis,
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
                              : Z?.error ? (0,s.jsx)("p",{role:"alert",className:"error-box",children:Z.error}) : Z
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
