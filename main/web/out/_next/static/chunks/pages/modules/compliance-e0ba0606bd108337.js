(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [263],
  {
    2239: (e, a, l) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/compliance",
        function () {
          return l(9561);
        },
      ]);
    },
    9561: (e, a, l) => {
      "use strict";
      const moduleUi = l(81011);
      const Link = l.n(l(8230))();
      const { useRouter } = l(9099);
      (l.r(a), l.d(a, { default: () => i }));
      var r = l(7876),
        n = l(4232);

      function i() {
        const router = useRouter();
        const selected = moduleUi.currentScreen("compliance", router);
        const section = moduleUi.screenSection("compliance", selected);
        let [l, i] = (0, n.useState)(null),
          [t, c] = (0, n.useState)("");
        const [revision, refresh] = (0, n.useState)(0);
        (0, n.useEffect)(() => {
          if (selected.key) return;
          let request;
          async function load() {
            request?.abort();
            const controller = new AbortController();
            request = controller;
            try {
              const response = await fetch("/api/modules/compliance/internal/summary", {
                credentials: "same-origin", cache: "no-store", signal: controller.signal,
              });
              if (!response.ok) throw Error();
              const data = await response.json();
              if (controller.signal.aborted) return;
              if (!["devices", "connected", "findings", "integrity"].every(
                key => Number.isSafeInteger(data[key]) && data[key] >= 0
              ) || data.connected > data.devices) throw Error();
              i(data);
              c("");
            } catch {
              if (controller.signal.aborted) return;
              i(null);
              c("Uyumluluk bilgileri alınamadı.");
            }
          }
          const visible = () => { if (!document.hidden) load(); };
          const interval = setInterval(visible, 30000);
          document.addEventListener("visibilitychange", visible);
          load();
          return () => {
            request?.abort();
            clearInterval(interval);
            document.removeEventListener("visibilitychange", visible);
          };
        }, [selected.key, revision]);
        return (
          (0, r.jsxs)("section", {
            children: [
              (0, r.jsxs)("header", {
                className: "pm-page-head",
                children: [
                  (0, r.jsx)(moduleUi.Icon, {
                    name: selected.key ? section.icon : "shield-check",
                    size: 24,
                  }),
                  (0, r.jsxs)("div", {
                    className: "pm-heading-copy",
                    children: [
                      (0, r.jsx)("h1", {
                        children: selected.key ? section.label : "Uyumluluk",
                      }),
                      !selected.key &&
                        (0, r.jsx)("p", {
                          children:
                            "Belge taramalarını yönetin, KVKK ve rekabet hukuku bulgularını inceleyin.",
                        }),
                    ],
                  }),
                  selected.key &&
                    (0, r.jsx)(moduleUi.SectionNavigation, {
                      id: "compliance",
                      screen: selected,
                    }),
                  !selected.key &&
                    (0, r.jsx)("div", {
                      className: "pm-page-actions",
                      children: (0, r.jsxs)(Link, {
                        "data-tone": "primary",
                        className: "pm-button button primary",
                        href: "/modules/compliance/?ekran=canli-izleme",
                        children: [
                          "Canlı izlemeyi aç",
                          (0, r.jsx)(moduleUi.Icon, {
                            name: "arrow-right",
                            size: 16,
                          }),
                        ],
                      }),
                    }),
                ],
              }),
              t &&
                !selected.key &&
                (0, r.jsxs)("p", {
                  role: "alert",
                  className: "error-box",
                  children: [t, " ", (0, r.jsx)("button", {
                    type: "button", className: "text-button",
                    onClick: () => refresh(value => value + 1), children: "Yeniden dene"
                  }, "retry")],
                }),
              !selected.key &&
                (0, r.jsx)("div", {
                  className: "pm-metric-grid stat-grid",
                  children: [
                    [
                      "devices",
                      "Kayıtlı ajan",
                      "monitor",
                      "info",
                      "ajanlar",
                      "Tarama için kayıtlı ajanlar",
                    ],
                    [
                      "connected",
                      "Çevrimiçi",
                      "wifi",
                      "success",
                      "ajanlar",
                      "Son 90 saniyede iletişim kuran ajanlar",
                    ],
                    [
                      "findings",
                      "Dosya bulgusu",
                      "file-text",
                      "secondary",
                      "canli-izleme",
                      "KVKK ve rekabet taramalarındaki bulgular",
                    ],
                    [
                      "integrity",
                      "Bütünlük uyarısı",
                      "shield-alert",
                      "warning",
                      "butunluk",
                      "Henüz çözümlenmemiş ajan uyarıları",
                    ],
                  ].map(([key, label, icon, tone, screen, detail]) =>
                    (0, r.jsxs)(
                      Link,
                      {
                        href: "/modules/compliance/?ekran=" + screen,
                        "data-tone": tone,
                        className: "pm-metric stat-card",
                        children: [
                          (0, r.jsx)("span", { children: label }),
                          (0, r.jsx)("strong", { children: l ? l[key] : "—" }),
                          (0, r.jsx)("small", { children: detail }),
                          (0, r.jsx)(moduleUi.Icon, {
                            className: "pm-metric-icon",
                            name: icon,
                            size: 20,
                          }),
                        ],
                      },
                      key,
                    ),
                  ),
                }),

              selected.key
                ? (0, r.jsx)(moduleUi.EmbeddedWorkspace, {
                    id: "compliance",
                    screen: selected,
                  })
                : (0, r.jsx)(moduleUi.OverviewTools, { id: "compliance" }),
            ],
          })
        );
      }
    },
  },
  (e) => {
    (e.O(0, [636, 593, 792], () => e((e.s = 2239))), (_N_E = e.O()));
  },
]);
