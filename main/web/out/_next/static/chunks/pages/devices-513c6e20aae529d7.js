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
      const { ControlHeading, Icon } = s(81011);
      const { useRouter } = s(9099);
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
      const agentPackage = "pmys-agent_0.1.3-20_amd64.deb";
      function downloadAgent(className) {
        return (0, l.jsxs)("a", {
          className,
          href: "/api/downloads/agent",
          download: agentPackage,
          children: [(0, l.jsx)(r.A, { size: 16 }), "Ajanı indir (.deb)"],
        });
      }
      function searchable(value) {
        return String(value || "").toLocaleLowerCase("tr-TR").replace(/ı/g, "i").normalize("NFD").replace(/\p{M}/gu, "");
      }
      function deviceRow(device) {
        const info = device?.inventory || {};
        if (typeof device?.id !== "string" || !device.id || !Array.isArray(device.modules)) {
          throw Error("İstemci listesi doğrulanamadı.");
        }
        const field = key => typeof info[key] === "string" ? info[key] : "";
        return {
          ...device,
          name: typeof device.name === "string" && device.name || field("hostname") || device.id,
          inventory: {
            hostname: field("hostname"),
            ip_address: field("ip_address"),
            os_version: field("os_version") || field("platform") || field("os"),
          },
        };
      }
      const VncDialog = i.lazy(() =>
        import("/ui/vnc.js").then(({ createVncDialog }) => ({ default: createVncDialog(i) })),
      );
      function m() {
        const [remoteId, setRemoteId] = i.useState(null);
        let [e, a] = (0, i.useState)([]),
          [s, n] = (0, i.useState)([]),
          [m, u] = (0, i.useState)(""),
          [x, j] = (0, i.useState)(null),
          [y, p] = (0, i.useState)(""),
          [k, v] = (0, i.useState)("Kopyala"),
          [b, N] = (0, i.useState)("Anahtarı kopyala");
        const router = useRouter();
        const status = new URLSearchParams(router.asPath.match(/^[^?#]*\?([^#]*)/)?.[1]).get("durum");
        const connection = ["cevrimici", "cevrimdisi"].includes(status) ? status : "";
        function setConnection(value) {
          const query = { ...router.query };
          if (value) query.durum = value;
          else delete query.durum;
          router.replace({ pathname: router.pathname, query }, undefined, { shallow: true, scroll: false });
        }
        const active = i.useRef(null);
        const changing = i.useRef(false);
        const creating = i.useRef(false);
        const [updating, setUpdating] = i.useState(false);
        const [pending, setPending] = i.useState(false);
        const [loaded, setLoaded] = i.useState(false);
        const [listError, setListError] = i.useState("");
        const [moduleError, setModuleError] = i.useState("");
        async function g() {
          active.current?.abort();
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 30000);
          active.current = controller;
          try {
            const [devices, modules] = await Promise.all([
              o.FH("/api/devices", { signal: controller.signal }),
              o.FH("/api/modules", { signal: controller.signal }),
            ]);
            if (active.current !== controller) return;
            if (!Array.isArray(devices) || !Array.isArray(modules) ||
                new Set(devices.map(device => device?.id)).size !== devices.length ||
                modules.some(item => !item?.id || typeof item.title !== "string")) {
              throw Error("İstemci listesi doğrulanamadı.");
            }
            a(devices.map(deviceRow));
            setRemoteId(id => devices.some(device => device.id === id) ? id : null);
            n(modules.filter(item => item.installed));
            setListError("");
            setLoaded(true);
          } catch (failure) {
            if (active.current === controller) {
              setListError(controller.signal.aborted ? "Sunucu zamanında yanıt vermedi." : failure.message);
            }
          } finally {
            clearTimeout(timeout);
            if (active.current === controller) active.current = null;
          }
        }
        async function f(device, module, enabled) {
          if (changing.current || listError) return;
          changing.current = true;
          setUpdating(true);
          setModuleError("");
          const modules = enabled
            ? [...device.modules, module]
            : device.modules.filter(id => id !== module);
          try {
            const result = await o.FH("/api/devices/" + encodeURIComponent(device.id), {
              method: "PATCH",
              body: JSON.stringify({ modules, expected_modules: device.modules }),
            });
            if (!result?.ok) throw Error("Modül değişikliği doğrulanamadı.");
            a(devices => devices.map(item => item.id === device.id ? {...item, modules} : item));
          } catch (failure) {
            setModuleError(failure.message);
          } finally {
            await g();
            changing.current = false;
            setUpdating(false);
          }
        }
        i.useEffect(() => {
          g();
          const timer = setInterval(() => {
            if (!active.current && !changing.current && !document.hidden) g();
          }, 15000);
          return () => {
            clearInterval(timer);
            active.current?.abort();
            active.current = null;
          };
        }, []);
        async function createKey() {
          if (creating.current || x) return;
          creating.current = true;
          setPending(true);
          p("");
          try {
            const result = await o.FH("/api/enrollment-keys", { method: "POST" });
            if (typeof result?.key !== "string" || !result.key.trim() ||
                typeof result.server_url !== "string" || !result.server_url.trim() ||
                !Number.isFinite(result.expires) || result.expires * 1000 <= Date.now()) {
              throw Error("Kayıt anahtarı doğrulanamadı.");
            }
            v("Kopyala");
            N("Anahtarı kopyala");
            j(result);
          } catch (failure) {
            p(failure.message);
          } finally {
            creating.current = false;
            setPending(false);
          }
        }
        function closeKey(message = "") {
          j(null);
          p(message);
        }
        i.useEffect(() => {
          if (!x) return;
          const escape = event => {
            if (event.key === "Escape") closeKey();
          };
          const expire = () => {
            if (Date.now() >= x.expires * 1000) {
              closeKey("Kayıt anahtarının süresi doldu. Yeni bir anahtar oluşturun.");
            }
          };
          const timer = setTimeout(expire, Math.max(0, Math.ceil(x.expires * 1000 - Date.now())));
          document.addEventListener("visibilitychange", expire);
          document.addEventListener("keydown", escape);
          return () => {
            clearTimeout(timer);
            document.removeEventListener("visibilitychange", expire);
            document.removeEventListener("keydown", escape);
          };
        }, [x]);
        const remote = remoteId && e.find(device => device.id === remoteId);
        const terms = searchable(m).trim().split(/\s+/).filter(Boolean);
        const visibleDevices = e.filter(device => {
          const value = searchable([device.name, device.inventory.hostname, device.inventory.ip_address].join(" "));
          if (connection && Boolean(device.online) !== (connection === "cevrimici")) return false;
          return terms.every(term => value.includes(term));
        });
        const w = x ? [
          "sudo dpkg -i ./" + agentPackage,
          "sudo pmys-agent enroll --server '" + String(x.server_url).replaceAll("'", "'\"'\"'") + "'",
          "sudo systemctl start pmys-agent",
        ].join(" &&\n") : "";
        async function copy(value, isKey = false) {
          if (!x || Date.now() >= x.expires * 1000) {
            closeKey("Kayıt anahtarının süresi doldu. Yeni bir anahtar oluşturun.");
            return;
          }
          const caption = isKey ? N : v;
          caption(isKey ? "Anahtarı kopyala" : "Kopyala");
          p("");
          try {
            if (window.isSecureContext && navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(value);
            } else {
              const field = document.createElement("textarea");
              const previous = document.activeElement;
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
            }
            caption("Kopyalandı");
          } catch {
            p("Tarayıcı panoya erişemedi. Metni seçip kopyalayın.");
          }
        }
        return (0, l.jsxs)(l.Fragment, {
          children: [
            remote && l.jsx(i.Suspense, {
              fallback: l.jsx("p", {role: "status", children: "VNC konsolu açılıyor…"}),
              children: l.jsx(VncDialog, {
                deviceId: remote.id, name: remote.name, onClose: () => setRemoteId(null),
              }, remote.id),
            }),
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
                    !x && (0, l.jsxs)("button", {
                      className: "button primary",
                      onClick: createKey,
                      disabled: pending,
                      children: [(0, l.jsx)(t, { size: 17 }), pending ? "Anahtar oluşturuluyor…" : "İstemci ekle"],
                    }),
                  ],
                }),
              ],
            }),
            y && l.jsx("div", { className: "error-box", role: "alert", children: y }),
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
                        onClick: () => closeKey(),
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
                    style: { flexWrap: "wrap", gap: 12 },
                    children: [
                      (0, l.jsx)("code", { style: { whiteSpace: "pre-wrap", minWidth: 0, flex: "1 1 20rem" }, children: w }),
                      (0, l.jsxs)("button", {
                        onClick: () => void copy(w),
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
                    style: { flexWrap: "wrap", gap: 12 },
                    children: [
                      (0, l.jsx)("input", {
                        id: "enrollment-key",
                        className: "enrollment-key",
                        style: { flex: "1 1 25rem" },
                        value: x.key,
                        readOnly: !0,
                        autoComplete: "off",
                        spellCheck: !1,
                        onFocus: (e) => e.currentTarget.select(),
                      }),
                      (0, l.jsxs)("button", {
                        onClick: () => void copy(x.key, !0),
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
            moduleError && l.jsx("div", { className: "error-box", role: "alert", children: moduleError }),
            listError && l.jsxs("div", {
              role: "alert",
              className: "error-box",
              children: [listError, " ", l.jsx("button", {
                type: "button", className: "text-button", onClick: g, children: "Yeniden dene",
              })],
            }),
            !loaded && !listError && l.jsx("p", {
              className: "empty-state compact", role: "status", children: "İstemciler yükleniyor…",
            }),
            loaded && (0, l.jsxs)("div", {
              className: "table-toolbar",
              style: { flexWrap: "wrap", gap: 12 },
              children: [
                (0, l.jsxs)("div", {
                  className: "search-field",
                  style: { minWidth: "min(100%, 15rem)" },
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
                l.jsxs("select", { "aria-label": "Bağlantı durumu", value: connection, onChange: event => setConnection(event.target.value), children: [
                  l.jsx("option", { value: "", children: "Tüm istemciler" }),
                  l.jsx("option", { value: "cevrimici", children: "Çevrimiçi" }),
                  l.jsx("option", { value: "cevrimdisi", children: "Çevrimdışı" }),
                ] }),
                (0, l.jsxs)("span", {
                  className: "subtle",
                  role: "status",
                  children: [visibleDevices.length, " istemci"],
                }),
              ],
            }),
            loaded && (0, l.jsx)("section", {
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
                              l.jsx("th", { scope: "col", role: "columnheader", children: "Uzak masaüstü" }),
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
                                          e.inventory.os_version,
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
                                      role: "group",
                                      "aria-label": e.name + " için etkin modüller",
                                      children: s.length ? s.map((a) =>
                                        (0, l.jsxs)(
                                          "label",
                                          {
                                            "data-pm-module": a.id,
                                            children: [
                                              (0, l.jsx)("input", {
                                                type: "checkbox",
                                                disabled: updating || Boolean(listError),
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
                                      ) : "Kurulu modül yok",
                                    }),
                                  }),
                                  (0, l.jsx)("td", {
                                    role: "cell",
                                    "data-label": "Son g\xf6r\xfclme",
                                    children: (0, o.HJ)(e.last_seen),
                                  }),
                                  l.jsx("td", {
                                    role: "cell",
                                    "data-label": "Uzak masaüstü",
                                    children: l.jsxs("button", {
                                      type: "button",
                                      className: "button secondary",
                                      title: e.online ? e.name + " için uzak masaüstü bağlantısı" : "İstemci çevrimdışı",
                                      "aria-haspopup": "dialog",
                                      disabled: !e.online || Boolean(listError),
                                      onClick: () => setRemoteId(e.id),
                                      children: [l.jsx(Icon, {name: "monitor", size: 16, "aria-hidden": true}), "VNC"],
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
                          ? "Aramayı veya bağlantı filtresini değiştirin."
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
