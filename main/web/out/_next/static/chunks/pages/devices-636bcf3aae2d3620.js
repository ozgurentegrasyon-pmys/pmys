(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [689],
  {
    6075: (e, a, s) => {
      "use strict";
      s.d(a, { A: () => l });
      let l = (0, s(7963).A)("Download", [
        [
          "path",
          { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" },
        ],
        ["polyline", { points: "7 10 12 15 17 10", key: "2ggqvy" }],
        ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1vk2je" }],
      ]);
    },
    6086: (e, a, s) => {
      "use strict";
      const { ControlHeading } = s(81011);
      (s.r(a), s.d(a, { default: () => m }));
      var l = s(7876),
        i = s(4232),
        n = s(7963);
      let t = (0, n.A)("Plus", [
        ["path", { d: "M5 12h14", key: "1ays0h" }],
        ["path", { d: "M12 5v14", key: "s699le" }],
      ]);
      var r = s(6075);
      let c = (0, n.A)("Copy", [
          [
            "rect",
            {
              width: "14",
              height: "14",
              x: "8",
              y: "8",
              rx: "2",
              ry: "2",
              key: "17jyea",
            },
          ],
          [
            "path",
            {
              d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
              key: "zix9uf",
            },
          ],
        ]),
        d = (0, n.A)("Search", [
          ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
          ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }],
        ]);
      var h = s(3395),
        o = s(2022);
      const agentPackage = "pmys-agent_0.1.3-1_amd64.deb";
      function downloadAgent(className) {
        return (0, l.jsxs)("a", {
          className,
          href: "/api/downloads/agent",
          download: agentPackage,
          children: [(0, l.jsx)(r.A, { size: 16 }), "Ajanı indir (.deb)"],
        });
      }
      function m() {
        let [e, a] = (0, i.useState)([]),
          [s, n] = (0, i.useState)([]),
          [m, u] = (0, i.useState)(""),
          [x, j] = (0, i.useState)(null),
          [y, p] = (0, i.useState)(""),
          [k, v] = (0, i.useState)("Kopyala"),
          [b, N] = (0, i.useState)("Anahtarı kopyala");
        const requestNumber = (0, i.useRef)(0),
          [updating, setUpdating] = (0, i.useState)(null),
          [listError, setListError] = (0, i.useState)("");
        async function g() {
          const number = ++requestNumber.current;
          try {
            let [e, s] = await Promise.all([
              (0, o.FH)("/api/devices"),
              (0, o.FH)("/api/modules"),
            ]);
            number === requestNumber.current &&
              (a(e), n(s.filter((e) => e.installed)), setListError(""));
          } catch (e) {
            if (number === requestNumber.current) setListError(e.message);
          }
        }
        async function f(e, a, s) {
          if (updating !== null) return;
          setUpdating(e.id);
          p("");
          try {
            (await (0, o.FH)("/api/devices/".concat(e.id), {
              method: "PATCH",
              body: JSON.stringify({
                modules: s
                  ? [...e.modules, a]
                  : e.modules.filter((e) => e !== a),
              }),
            }),
              await g());
          } catch (e) {
            p(e.message);
          } finally {
            setUpdating(null);
          }
        }
        (0, i.useEffect)(() => {
          g();
          let e = setInterval(g, 15e3);
          return () => clearInterval(e);
        }, []);
        const fold = value => String(value || "").toLowerCase().replace(/i\u0307/g, "i");
        const searchTerm = fold(m.trim()),
          visibleDevices = e.filter((device) =>
            [device.name, device.inventory.ip_address].some((value) =>
              fold(value).includes(searchTerm),
            ),
          );
        const w = x ? [
          "sudo dpkg -i ./" + agentPackage,
          "sudo pmys-agent enroll --server '" + String(x.server_url).replaceAll("'", "'\"'\"'") + "'",
          "sudo systemctl start pmys-agent",
        ].join(" &&\n") : "";
        async function _(e) {
          let a =
            arguments.length > 1 && void 0 !== arguments[1] && arguments[1];
          try {
            (await (async function copyValue(value) {
              if (window.isSecureContext && navigator.clipboard?.writeText)
                return navigator.clipboard.writeText(value);
              const field = document.createElement("textarea"),
                previous = document.activeElement;
              field.value = value;
              field.readOnly = true;
              field.style.position = "fixed";
              field.style.opacity = "0";
              document.body.appendChild(field);
              try {
                field.select();
                if (!document.execCommand("copy")) throw Error();
              } finally {
                field.remove();
                previous?.focus();
              }
            })(e),
              a ? N("Kopyalandı") : v("Kopyalandı"));
          } catch (e) {
            p("Tarayıcı panoya erişemedi. Metni seçip kopyalayın.");
          }
        }
        return (0, l.jsxs)(l.Fragment, {
          children: [
            (0, l.jsxs)(ControlHeading, {
              icon: "monitor",
              children: [
                (0, l.jsxs)("div", {
                  children: [
                    null,
                    (0, l.jsx)("h1", { children: "İstemciler" }),
                    (0, l.jsx)("p", {
                      children:
                        "Her istemcinin bağlantısını görebilir ve kullanacağı modülleri seçebilirsiniz.",
                    }),
                  ],
                }),
                (0, l.jsxs)("div", {
                  className: "pm-page-actions",
                  children: [
                    !x && downloadAgent("button secondary"),
                    (0, l.jsxs)("button", {
                      className: "button primary",
                      onClick: () =>
                        (0, o.FH)("/api/enrollment-keys", { method: "POST" })
                          .then((e) => {
                            (j(e), v("Kopyala"), N("Anahtarı kopyala"));
                          })
                          .catch((e) => p(e.message)),
                      children: [(0, l.jsx)(t, { size: 17 }), "İstemci ekle"],
                    }),
                  ],
                }),
              ],
            }),
            (y || listError) && (0, l.jsx)("div", { className: "error-box", children: y || listError }),
            x &&
              (0, l.jsxs)("section", {
                className: "panel enrollment-panel",
                children: [
                  (0, l.jsxs)("div", {
                    className: "panel-heading",
                    children: [
                      (0, l.jsx)("h2", { children: "İstemci kaydı" }),
                      (0, l.jsx)("button", {
                        className: "text-button",
                        onClick: () => j(null),
                        children: "Kapat",
                      }),
                    ],
                  }),
                  (0, l.jsxs)("ol", {
                    children: [
                      (0, l.jsxs)("li", {
                        children: [
                          downloadAgent("inline-link"),
                        ],
                      }),
                      (0, l.jsx)("li", {
                        children:
                          "Pardus istemcide paketin bulunduğu klasörde aşağıdaki komutları çalıştırın.",
                      }),
                      (0, l.jsx)("li", {
                        children:
                          "İstendiğinde kayıt anahtarını girin.",
                      }),
                    ],
                  }),
                  (0, l.jsxs)("div", {
                    className: "command-box",
                    children: [
                      (0, l.jsx)("code", { style: { whiteSpace: "pre-wrap", minWidth: 0 }, children: w }),
                      (0, l.jsxs)("button", {
                        onClick: () => void _(w),
                        children: [(0, l.jsx)(c, { size: 15 }), k],
                      }),
                    ],
                  }),
                  (0, l.jsx)("p", {
                    className: "help-text",
                    children: "Kayıtlı istemcileri güncellemek için yalnızca .deb paketini kurun.",
                  }),
                  (0, l.jsx)("label", {
                    htmlFor: "enrollment-key",
                    className: "help-text",
                    children: "Kayıt anahtarı",
                  }),
                  (0, l.jsxs)("div", {
                    className: "command-box",
                    children: [
                      (0, l.jsx)("input", {
                        id: "enrollment-key",
                        className: "enrollment-key",
                        value: x.key,
                        readOnly: !0,
                        autoComplete: "off",
                        spellCheck: !1,
                        onFocus: (e) => e.currentTarget.select(),
                      }),
                      (0, l.jsxs)("button", {
                        onClick: () => void _(x.key, !0),
                        children: [(0, l.jsx)(c, { size: 15 }), b],
                      }),
                    ],
                  }),
                  (0, l.jsxs)("p", {
                    className: "help-text",
                    children: [
                      "Anahtar tek kullanımlıktır. Son kullanım zamanı: ",
                      (0, o.HJ)(x.expires),
                      ".",
                    ],
                  }),
                ],
              }),
            (0, l.jsxs)("div", {
              className: "table-toolbar",
              children: [
                (0, l.jsxs)("div", {
                  className: "search-field",
                  children: [
                    (0, l.jsx)(d, { size: 17 }),
                    (0, l.jsx)("input", {
                      value: m,
                      onChange: (e) => u(e.target.value),
                      type: "search",
                      "aria-label": "Cihaz adı veya IP adresi",
                      placeholder: "Cihaz adı veya IP adresi ara",
                    }),
                  ],
                }),
                (0, l.jsxs)("span", {
                  className: "subtle",
                  children: [visibleDevices.length, " istemci"],
                }),
              ],
            }),
            (0, l.jsx)("section", {
              className: "panel table-panel",
              children: visibleDevices.length
                ? (0, l.jsx)("div", {
                    className: "table-scroll",
                    children: (0, l.jsxs)("table", {
                      className: "data-table device-inventory",
                      role: "table",
                      children: [
                        (0, l.jsx)("thead", {
                          role: "rowgroup",
                          children: (0, l.jsxs)("tr", {
                            role: "row",
                            children: [
                              (0, l.jsx)("th", {
                                scope: "col",
                                role: "columnheader",
                                children: "İstemci",
                              }),
                              (0, l.jsx)("th", {
                                scope: "col",
                                role: "columnheader",
                                children: "Durum",
                              }),
                              (0, l.jsx)("th", {
                                scope: "col",
                                role: "columnheader",
                                children: "IP adresi",
                              }),
                              (0, l.jsx)("th", {
                                scope: "col",
                                role: "columnheader",
                                children: "Etkin mod\xfcller",
                              }),
                              (0, l.jsx)("th", {
                                scope: "col",
                                role: "columnheader",
                                children: "Son g\xf6r\xfclme",
                              }),
                            ],
                          }),
                        }),
                        (0, l.jsx)("tbody", {
                          role: "rowgroup",
                          children: visibleDevices.map((e) =>
                            (0, l.jsxs)(
                              "tr",
                              {
                                role: "row",
                                children: [
                                  (0, l.jsxs)("td", {
                                    role: "cell",
                                    "data-label": "İstemci",
                                    children: [
                                      (0, l.jsx)("strong", {
                                        children: e.name,
                                      }),
                                      (0, l.jsx)("small", {
                                        children:
                                          e.inventory.os_version ||
                                          e.inventory.platform,
                                      }),
                                    ],
                                  }),
                                  (0, l.jsx)("td", {
                                    role: "cell",
                                    "data-label": "Durum",
                                    children: (0, l.jsx)("span", {
                                      className: "status-pill ".concat(
                                        e.online ? "ready" : "",
                                      ),
                                      children: e.online
                                        ? "\xc7evrimi\xe7i"
                                        : "\xc7evrimdışı",
                                    }),
                                  }),
                                  (0, l.jsx)("td", {
                                    role: "cell",
                                    "data-label": "IP adresi",
                                    children: e.inventory.ip_address || "—",
                                  }),
                                  (0, l.jsx)("td", {
                                    role: "cell",
                                    "data-label": "Etkin mod\xfcller",
                                    children: (0, l.jsx)("div", {
                                      className: "device-module-list",
                                      children: s.map((a) =>
                                        (0, l.jsxs)(
                                          "label",
                                          {
                                            children: [
                                              (0, l.jsx)("input", {
                                                type: "checkbox",
                                                disabled: updating !== null,
                                                checked: e.modules.includes(
                                                  a.id,
                                                ),
                                                onChange: (s) =>
                                                  void f(
                                                    e,
                                                    a.id,
                                                    s.target.checked,
                                                  ),
                                              }),
                                              a.title,
                                            ],
                                          },
                                          a.id,
                                        ),
                                      ),
                                    }),
                                  }),
                                  (0, l.jsx)("td", {
                                    role: "cell",
                                    "data-label": "Son g\xf6r\xfclme",
                                    children: (0, o.HJ)(e.last_seen),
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
                : (0, l.jsxs)("div", {
                    className: "empty-state",
                    children: [
                      (0, l.jsx)(h.A, { size: 34 }),
                      (0, l.jsx)("h3", {
                        children: e.length
                          ? "Eşleşen istemci bulunamadı"
                          : "Kayıtlı istemci yok",
                      }),
                      (0, l.jsx)("p", {
                        children: e.length
                          ? "Başka bir cihaz adı veya IP adresi deneyin."
                          : "Cihazı kaydetmek için “İstemci ekle” düğmesini kullanın.",
                      }),
                    ],
                  }),
            }),
          ],
        });
      }
    },
    8072: (e, a, s) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/devices",
        function () {
          return s(6086);
        },
      ]);
    },
  },
  (e) => {
    (e.O(0, [636, 593, 792], () => e((e.s = 8072))), (_N_E = e.O()));
  },
]);
