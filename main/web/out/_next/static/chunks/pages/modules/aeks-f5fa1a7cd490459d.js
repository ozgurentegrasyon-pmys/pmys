(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [918],
  {
    5571: (e, i, a) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/aeks",
        function () {
          return a(9725);
        },
      ]);
    },
    9725: (e, i, a) => {
      "use strict";
      const moduleUi = a(81011);
      const Link = a.n(a(8230))();
      const { useRouter } = a(9099);
      (a.r(i), a.d(i, { default: () => s }));
      var l = a(7876),
        r = a(4232);

      function s() {
        const router = useRouter();
        const selected = moduleUi.currentScreen("aeks", router);
        const section = moduleUi.screenSection("aeks", selected);
        let [a, s] = (0, r.useState)(null),
          [t, c] = (0, r.useState)("");
        const [revision, refresh] = (0, r.useState)(0);
        const [locked, setLocked] = (0, r.useState)(false);
        (0, r.useEffect)(() => {
          if (selected.key) return;
          let request;
          async function load() {
            request?.abort();
            const controller = new AbortController();
            request = controller;
            try {
              const response = await fetch("/api/modules/aeks/internal/summary", {
                credentials: "same-origin", cache: "no-store", signal: controller.signal,
              });
              if (controller.signal.aborted) return;
              if (response.status === 423) {
                setLocked(true);
                s(null);
                return;
              }
              if (!response.ok) throw Error();
              const data = await response.json();
              if (controller.signal.aborted) return;
              if (!["devices", "pending", "connected", "threats"].every(k => Number.isSafeInteger(data[k]) && data[k] >= 0) ||
                  data.connected > data.devices) throw Error();
              s(data);
              setLocked(false);
              c("");
            } catch (error) {
              if (controller.signal.aborted) return;
              s(null);
              c("Ağ erişim bilgileri alınamadı.");
            }
          }
          const visible = () => { if (!document.hidden) load(); };
          const changed = event => { if (event.key === "pmys-aeks-lock") load(); };
          const interval = setInterval(visible, 30000);
          window.addEventListener("storage", changed);
          document.addEventListener("visibilitychange", visible);
          load();
          return () => {
            request?.abort();
            clearInterval(interval);
            window.removeEventListener("storage", changed);
            document.removeEventListener("visibilitychange", visible);
          };
        }, [selected.key, revision]);
        if (!selected.key && locked)
          return (0, l.jsx)(moduleUi.EmbeddedWorkspace, {id: "aeks", screen: {key:"kilit",label:"Ekran kilidi",path:"lock/"}});
        return (
          (0, l.jsxs)("section", {
            children: [
              (0, l.jsxs)("header", {
                className: "pm-page-head",
                children: [
                  (0, l.jsx)(moduleUi.Icon, {
                    name: selected.key ? section.icon : "network",
                    size: 24,
                  }),
                  (0, l.jsxs)("div", {
                    className: "pm-heading-copy",
                    children: [
                      (0, l.jsx)("h1", {
                        children: selected.key
                          ? section.label
                          : "Ağ erişim denetimi",
                      }),
                      !selected.key &&
                        (0, l.jsx)("p", {
                          children:
                            "Kayıtlı cihazların kimliklerini, erişim izinlerini ve güvenlik durumlarını inceleyin.",
                        }),
                    ],
                  }),
                  selected.key &&
                    (0, l.jsx)(moduleUi.SectionNavigation, {
                      id: "aeks",
                      screen: selected,
                    }),
                  !selected.key &&
                    (0, l.jsx)("div", {
                      className: "pm-page-actions",
                      children: (0, l.jsxs)(Link, {
                        "data-tone": "primary",
                        className: "pm-button button primary",
                        href: "/modules/aeks/?ekran=onay",
                        children: [
                          "Onay bekleyenleri gör",
                          (0, l.jsx)(moduleUi.Icon, {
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
                (0, l.jsxs)("p", {
                  role: "alert",
                  className: "error-box",
                  children: [t, " ", (0, l.jsx)("button", {
                    type:"button", className:"text-button", onClick: () => refresh(n => n + 1), children:"Yeniden dene"
                  }, "retry")],
                }),
              !selected.key &&
                (0, l.jsx)("div", {
                  className: "pm-metric-grid stat-grid",
                  children: [
                    [
                      "devices",
                      "Kayıtlı cihaz",
                      "monitor",
                      "info",
                      "cihazlar",
                      "Ağ erişim envanteri",
                    ],
                    [
                      "connected",
                      "Çevrimiçi",
                      "wifi",
                      "success",
                      "cevrimici",
                      "Son 16 dakikada görülen cihazlar",
                    ],
                    [
                      "pending",
                      "Onay bekleyen",
                      "hourglass",
                      "warning",
                      "onay",
                      "Ağ erişimi için bekleyen istekler",
                    ],
                    [
                      "threats",
                      "Açık tehdit",
                      "shield-alert",
                      "warning",
                      "tehditler",
                      "Henüz çözümlenmemiş tehditler",
                    ],
                  ].map(([key, label, icon, tone, screen, detail]) =>
                    (0, l.jsxs)(
                      Link,
                      {
                        href: "/modules/aeks/?ekran=" + screen,
                        "data-tone": tone,
                        className: "pm-metric stat-card",
                        children: [
                          (0, l.jsx)("span", { children: label }),
                          (0, l.jsx)("strong", { children: a ? a[key] : "—" }),
                          (0, l.jsx)("small", { children: detail }),
                          (0, l.jsx)(moduleUi.Icon, {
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
                ? (0, l.jsx)(moduleUi.EmbeddedWorkspace, {
                    id: "aeks",
                    screen: selected,
                  })
                : (0, l.jsx)(moduleUi.OverviewTools, { id: "aeks" }),
            ],
          })
        );
      }
    },
  },
  (e) => {
    (e.O(0, [636, 593, 792], () => e((e.s = 5571))), (_N_E = e.O()));
  },
]);
