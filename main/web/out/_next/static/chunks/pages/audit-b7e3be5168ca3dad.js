(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [597],
  {
    404: (e, s, a) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/audit",
        function () {
          return a(937);
        },
      ]);
    },
    937: (e, s, a) => {
      "use strict";
      const { ControlHeading, useHistoryPage, HistoryPager, RecordFilters } = a(81011);
      (a.r(s), a.d(s, { default: () => n }));
      var t = a(7876),
        l = a(4232),
        c = a(2022);
      const auditActions = {
        login: "Oturum açıldı",
        logout: "Oturum kapatıldı",
        install: "Modül kurulumu",
        device_modules: "İstemci modülleri değiştirildi",
        enrollment_key: "Kayıt anahtarı oluşturuldu",
        vnc_requested: "Ekran paylaşımı istendi",
        vnc_started: "Ekran paylaşımı başladı",
        vnc_closed: "VNC bağlantısı kapandı",
        vnc_reject: "Kullanıcı ekran paylaşımını reddetti",
        vnc_timeout: "Paylaşım isteği yanıtsız kaldı",
        vnc_no_desktop: "Paylaşılabilecek açık oturum yok",
        vnc_unavailable: "Ekran paylaşılamadı",
        password_change: "Parola değiştirildi",
        task_cancel: "Görev iptal edildi",
        task_cancel_requested: "Görev iptali istendi",
        model_repository: "Model deposu güncellendi",
        system_settings: "Sistem ayarları güncellendi",
        "radius.settings.update": "RADIUS ayarları güncellendi",
      };
      function auditLabel(action) {
        if (action?.startsWith("task:")) {
          const [, module, ...parts] = action.split(":");
          const task = parts.join(":");
          return [c.hT[module] || module, c.p5(task)]
            .filter(Boolean)
            .join(" · ");
        }
        return Object.prototype.hasOwnProperty.call(auditActions, action) ? auditActions[action] : action;
      }
      function n() {
        const history = useHistoryPage("/api/audit");
        const {rows:e, error:a} = history;
        return (
          (0, t.jsxs)(t.Fragment, {
            children: [
              (0, t.jsx)(ControlHeading, {
                icon: "scroll-text",
                children: (0, t.jsxs)("div", {
                  children: [
                    null,
                    (0, t.jsx)("h1", { children: "İşlem günlüğü" }),
                    (0, t.jsx)("p", {
                      children:
                        "Yönetici oturumları, modül kurulumları ve istemci değişiklikleri.",
                    }),
                  ],
                }),
              }),
              a && t.jsxs("div", {
                className: "error-box",
                role: "alert",
                children: [a, " ", t.jsx("button", {
                  type: "button", className: "text-button", onClick: history.load, children: "Yeniden dene",
                })],
              }),
              t.jsx(RecordFilters, { history, tasks: false }),
              (0, t.jsxs)("section", {
                className: "panel table-panel",
                children: [
                  (0, t.jsxs)("table", {
                    className: "data-table pm-records-table",
                    role: "table",
                    "aria-label": "İşlem günlüğü",
                    children: [
                      (0, t.jsx)("thead", {
                        role: "rowgroup",
                        children: (0, t.jsxs)("tr", {
                          role: "row",
                          children: [
                            (0, t.jsx)("th", {
                              role: "columnheader",
                              children: "İşlem",
                            }),
                            (0, t.jsx)("th", {
                              role: "columnheader",
                              children: "Kullanıcı",
                            }),
                            (0, t.jsx)("th", {
                              role: "columnheader",
                              children: "Hedef",
                            }),
                            (0, t.jsx)("th", {
                              role: "columnheader",
                              children: "Zaman",
                            }),
                          ],
                        }),
                      }),
                      (0, t.jsx)("tbody", {
                        role: "rowgroup",
                        children: (e || []).map((e) =>
                          (0, t.jsxs)(
                            "tr",
                            {
                              children: [
                                (0, t.jsx)("td", {
                                  role: "cell",
                                  "data-label": "İşlem",
                                  children: t.jsx("strong", { children: auditLabel(e.action) }),
                                }),
                                (0, t.jsx)("td", {
                                  role: "cell",
                                  "data-label": "Kullanıcı",
                                  children: e.actor,
                                }),
                                (0, t.jsx)("td", {
                                  role: "cell",
                                  "data-label": "Hedef",
                                  children: e.target || "—",
                                }),
                                (0, t.jsx)("td", {
                                  role: "cell",
                                  "data-label": "Zaman",
                                  children: (0, c.HJ)(e.created),
                                }),
                              ],
                            },
                            e.id,
                          ),
                        ),
                      }),
                    ],
                  }),
                  !a &&
                    !e?.length &&
                    (0, t.jsx)("div", {
                      className: "empty-state compact",
                      role: "status",
                      children: e ? history.filtered ? "Eşleşen kayıt bulunamadı." : "Henüz kayıt yok." : "Kayıtlar yükleniyor…",
                    }),
                ],
              }),
              (0, t.jsx)(HistoryPager, {history}),
            ],
          })
        );
      }
    },
  },
  (e) => {
    (e.O(0, [636, 593, 792], () => e((e.s = 404))), (_N_E = e.O()));
  },
]);
