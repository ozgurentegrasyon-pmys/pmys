(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [129],
  {
    1147: (e, l, s) => {
      "use strict";
      const { ControlHeading } = s(81011);
      (s.r(l), s.d(l, { default: () => m }));
      var a = s(7876),
        i = s(4232),
        n = s(2257),
        r = s(7963);
      let t = (0, r.A)("CircleCheck", [
          ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
          ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }],
        ]),
        d = (0, r.A)("LoaderCircle", [
          ["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }],
        ]);
      var c = s(6075);
      let u = (0, r.A)("Circle", [
        ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
      ]);
      var o = s(2022);
      let h = {
        preflight: "Sunucu kontrol ediliyor",
        pull: "Mod\xfcller indiriliyor",
        database: "Veritabanları hazırlanıyor",
        containers: "Servisler hazırlanıyor",
        services: "Mod\xfcller başlatılıyor",
        model: "Yapay zekâ modeli hazırlanıyor",
      };
      const { modules: moduleCatalog, Icon: ModuleIcon } = s(81011);
      function validModules(rows) {
        return (
          Array.isArray(rows) &&
          rows.length > 0 &&
          rows.every(
            (row) =>
              typeof row?.id === "string" &&
              typeof row.title === "string" &&
              (row.description == null || typeof row.description === "string") &&
              typeof row.installed === "boolean",
          )
        );
      }
      function validJob(job) {
        return typeof job?.id === "string" && !!job.id &&
          ["running", "succeeded", "failed", "interrupted"].includes(job.status) &&
          ["log", "error", "stage"].every((key) => job[key] == null || typeof job[key] === "string");
      }
      function selectedModules(rows, job) {
        const selected = rows
          .filter((item) => item.installed)
          .map((item) => item.id);
        if (job?.status !== "running") return selected;
        let requested = job.modules;
        if (typeof requested === "string") {
          try {
            requested = JSON.parse(requested);
          } catch {
            return selected;
          }
        }
        if (!Array.isArray(requested)) return selected;
        return rows
          .filter((item) => item.installed || requested.includes(item.id))
          .map((item) => item.id);
      }
      function installationTime(job) {
        const seconds = job.finished || job.created;
        if (!Number.isFinite(seconds) || seconds <= 0) return null;
        const date = new Date(seconds * 1000);
        if (Number.isNaN(date.valueOf())) return null;
        return date.toLocaleString("tr-TR", {
          day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
        });
      }
      function m() {
        const [e, l] = (0, i.useState)([]),
          [s, r] = (0, i.useState)([]),
          [u, m] = (0, i.useState)(null),
          [p, j] = (0, i.useState)(null),
          [y, k] = (0, i.useState)(""),
          [v, g] = (0, i.useState)(false),
          [attempt, reload] = (0, i.useState)(0),
          submitting = (0, i.useRef)(false);
        const N = v || p?.status === "running";
        const reinstall =
          s.length > 0 &&
          !e.some((item) => !item.installed && s.includes(item.id));
        async function b() {
          if (submitting.current || N || !s.length || !u?.ready) return;
          if (
            reinstall &&
            !window.confirm(
              "Kurulu modüller yeniden hazırlanacak. Devam etmek istiyor musunuz?",
            )
          )
            return;
          submitting.current = true;
          g(true);
          k("");
          try {
            const receipt = await (0, o.FH)("/api/installations", {
              method: "POST",
              body: JSON.stringify({ modules: s }),
            });
            if (!validJob(receipt) || receipt.status !== "running")
              throw new Error("Kurulum kaydı alınamadı.");
            j({ ...receipt, status: "running", stage: "preflight" });
          } catch (error) {
            k(error.message);
            if (error.status === 409) {
              const history = await (0, o.FH)("/api/installations", {
                cache: "no-store",
              }).catch(() => null);
              const job = history?.[0];
              if (validJob(job) && job.status === "running") {
                r(selectedModules(e, job));
                j(job);
              }
            }
          } finally {
            submitting.current = false;
            g(false);
          }
        }
        (0, i.useEffect)(() => {
          const controller = new AbortController();
          const options = { cache: "no-store", signal: controller.signal };
          k("");
          m(null);
          Promise.all([
            (0, o.FH)("/api/modules", options),
            (0, o.FH)("/api/preflight", options),
            (0, o.FH)("/api/installations", options),
          ])
            .then(([rows, checks, history]) => {
              if (controller.signal.aborted) return;
              if (
                !validModules(rows) ||
                !Array.isArray(history) ||
                typeof checks?.ready !== "boolean" ||
                typeof checks.docker !== "boolean" ||
                typeof checks.compose !== "boolean" ||
                !Number.isFinite(checks.free_bytes) ||
                !Number.isFinite(checks.minimum_free_bytes)
              )
                throw new Error("Kurulum bilgileri alınamadı.");
              const latest = history[0] || null;
              if (history.length && !validJob(latest))
                throw new Error("Kurulum geçmişi okunamadı.");
              l(rows);
              const selected = selectedModules(rows, latest);
              r((previous) => latest?.status === "running" ? selected :
                rows.filter((row) => selected.includes(row.id) || previous.includes(row.id))
                  .map((row) => row.id));
              m(checks);
              j(latest);
            })
            .catch((error) => {
              if (!controller.signal.aborted) k(error.message);
            });
          return () => controller.abort();
        }, [attempt]);
        (0, i.useEffect)(() => {
          if (p?.status !== "running") return;
          const controller = new AbortController();
          const options = { cache: "no-store", signal: controller.signal };
          let timer;
          async function poll() {
            try {
              const job = await (0, o.FH)(
                "/api/installations/" + encodeURIComponent(p.id),
                options,
              );
              if (controller.signal.aborted) return;
              if (!validJob(job) || job.id !== p.id)
                throw new Error("Kurulum durumu alınamadı.");
              if (job.status === "succeeded") {
                const rows = await (0, o.FH)("/api/modules", options);
                if (controller.signal.aborted) return;
                if (!validModules(rows))
                  throw new Error("Modül listesi alınamadı.");
                l(rows);
                r(selectedModules(rows, job));
              }
              k("");
              j(job);
              if (job.status !== "running") return;
            } catch (error) {
              if (controller.signal.aborted) return;
              if (error.status === 404) {
                j(null);
                m(null);
                k("Kurulum kaydı bulunamadı. Sunucuyu yeniden kontrol edin.");
                return;
              }
              k(error.message);
            }
            timer = setTimeout(poll, 2000);
          }
          poll();
          return () => {
            controller.abort();
            clearTimeout(timer);
          };
        }, [p?.id, p?.status]);
        return (0, a.jsxs)(a.Fragment, {
          children: [
            (0, a.jsxs)(ControlHeading, {
              icon: "boxes",
              children: [
                (0, a.jsx)("h1", { children: "Modül kurulumu" }),
                (0, a.jsxs)("button", {
                  type: "button",
                  className: "sys-button installation-refresh",
                  disabled: N || (!u && !y),
                  onClick: () => reload((value) => value + 1),
                  children: [
                    (0, a.jsx)(ModuleIcon, {name: "refresh-cw", size: 16}),
                    "Sunucuyu yeniden kontrol et",
                  ],
                }),
              ],
            }),
            y && (0, a.jsx)("div", { className: "error-box", role: "alert", children: y }),
            (0, a.jsxs)("div", {
              className: "installation-layout",
              children: [
                (0, a.jsxs)("section", {
                  children: [
                    (0, a.jsx)("div", {
                      className: "selection-grid",
                      "aria-busy": !u && !y,
                      children:
                        !u && !y
                          ? (0, a.jsx)("p", {
                              role: "status",
                              className: "pm-loading-line",
                              children: "Modül listesi yükleniyor…",
                            })
                          : e.map((e) =>
                              (0, a.jsxs)(
                                "label",
                                {
                                  "data-pm-module": e.id,
                                  "data-installed": e.installed || undefined,
                                  "data-health": e.status,
                                  className: "selection-card ".concat(
                                    s.includes(e.id) ? "selected" : "",
                                  ),
                                  children: [
                                    (0, a.jsx)("input", {
                                      type: "checkbox",
                                      checked: s.includes(e.id),
                                      disabled: N || e.installed || !u,
                                      onChange: (l) =>
                                        r(
                                          l.target.checked
                                            ? [...s, e.id]
                                            : s.filter((l) => l !== e.id),
                                        ),
                                    }),
                                    (0, a.jsx)("span", {
                                      className: "selection-check",
                                      children:
                                        s.includes(e.id) &&
                                        (0, a.jsx)(n.A, { size: 14 }),
                                    }),
                                    (0, a.jsx)("span", {
                                      className: "module-icon",
                                      children: (0, a.jsx)(ModuleIcon, {
                                        name:
                                          moduleCatalog[e.id]?.icon || "box",
                                        size: 21,
                                      }),
                                    }),
                                    (0, a.jsx)("h3", { children: e.title }),
                                    (0, a.jsx)("p", {
                                      children: e.description,
                                    }),
                                    (0, a.jsx)("small", {
                                      children: e.installed
                                        ? e.status === "ready" ? "Kurulu ve çalışıyor"
                                          : ["error", "unavailable"].includes(e.status) ? "Kurulu · Bağlantı hatası" : "Kurulu"
                                        : s.includes(e.id) ? "Kurulum için seçildi"
                                          : e.model_ids?.length ? "Model kullanır" : "Kuruluma hazır",
                                    }),
                                  ],
                                },
                                e.id,
                              ),
                            ),
                    }),
                    p &&
                      (0, a.jsxs)("section", {
                        className: "panel installation-log",
                        children: [
                          (0, a.jsxs)("div", {
                            className: "panel-heading",
                            children: [
                              (0, a.jsx)("h2", { children: p.status === "running" ? "Kurulum durumu" : "Son kurulum" }),
                              (0, a.jsx)("span", {
                                className: "status-pill ".concat(
                                  "succeeded" === p.status ? "ready" : "",
                                ),
                                children:
                                  "running" === p.status
                                    ? "Devam ediyor"
                                    : "succeeded" === p.status
                                      ? "Tamamlandı"
                                      : "Kontrol edilmeli",
                              }),
                            ],
                          }),
                          (0, a.jsx)("p", {
                            role: "status",
                            children: p.status === "succeeded"
                              ? installationTime(p) || "Kurulum tamamlandı."
                              : p.error || (p.status === "running" ? h[p.stage] || "Kurulum sürüyor."
                                : p.status === "interrupted" ? "Kurulum yarıda kaldı." : "Kurulum tamamlanamadı."),
                          }),
                          p.log &&
                            (0, a.jsxs)("details", {
                              open: "failed" === p.status,
                              children: [
                                (0, a.jsx)("summary", {
                                  children: "İşlem g\xfcnl\xfcğ\xfc",
                                }),
                                (0, a.jsx)("pre", { children: p.log }),
                              ],
                            }),
                        ],
                      }),
                  ],
                }),
                (0, a.jsxs)("aside", {
                  className: "panel install-summary",
                  children: [
                    (0, a.jsx)("h2", { children: "Kurulum \xf6zeti" }),
                    (0, a.jsx)("p", {
                      role: "status",
                      children: !u ? y ? "Kontrol tamamlanamadı." : "Sunucu kontrol ediliyor…"
                        : reinstall ? s.length + " modül kurulu"
                        : s.length ? s.length + " modül seçildi" : "Kurulacak modülleri seçin.",
                    }),
                    (0, a.jsx)("div", {
                      className: "summary-modules",
                      children: e
                        .filter((e) => s.includes(e.id))
                        .map((e) =>
                          (0, a.jsxs)(
                            "div",
                            {
                              "data-pm-module": e.id,
                              children: [(0, a.jsx)(ModuleIcon, {name: moduleCatalog[e.id]?.icon || "box", size: 16}), e.title],
                            },
                            e.id,
                          ),
                        ),
                    }),
                    (0, a.jsx)("hr", {}),
                    (0, a.jsx)("h3", { children: "Sunucu kontrol\xfc" }),
                    (0, a.jsx)(x, {
                      label: "Docker Engine",
                      success: null == u ? void 0 : u.docker,
                    }),
                    (0, a.jsx)(x, {
                      label: "Docker Compose",
                      success: null == u ? void 0 : u.compose,
                    }),
                    (0, a.jsx)(x, {
                      label: u
                        ? "".concat((0, o.p6)(u.free_bytes), " boş alan")
                        : y ? "Disk alanı doğrulanamadı" : "Disk alanı kontrol ediliyor",
                      success: u && u.free_bytes >= u.minimum_free_bytes,
                    }),
                    u && !u.ready && (0, a.jsx)("p", {
                      className: "install-blocked", role: "alert",
                      children: u.free_bytes < u.minimum_free_bytes
                        ? "Kurulum için en az " + (0, o.p6)(u.minimum_free_bytes) + " boş alan gerekiyor."
                        : "Kuruluma başlamadan önce Docker servislerini kontrol edin.",
                    }),
                    (0, a.jsxs)("button", {
                      className: "button primary wide",
                      disabled:
                        !s.length || !(null == u ? void 0 : u.ready) || N,
                      onClick: b,
                      children: [
                        N
                          ? (0, a.jsx)(d, { className: "spin", size: 17 })
                          : (0, a.jsx)(c.A, { size: 17 }),
                        N
                          ? "Kurulum sürüyor"
                          : reinstall
                            ? "Kurulu modülleri yeniden kur"
                            : "Seçili modülleri kur",
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        });
      }
      function x(e) {
        let { label: l, success: s } = e;
        return (0, a.jsxs)("div", {
          className: "check-row ".concat(s ? "passed" : s === false ? "failed" : ""),
          children: [
            s ? (0, a.jsx)(t, { size: 16 }) : s === false
              ? (0, a.jsx)(ModuleIcon, { name: "circle-alert", size: 16 }) : (0, a.jsx)(u, { size: 16 }),
            (0, a.jsx)("span", { children: l }),
            s === false && (0, a.jsx)("span", {className: "install-failure-text", children: "Kontrol başarısız"}),
          ],
        });
      }
    },
    2257: (e, l, s) => {
      "use strict";
      s.d(l, { A: () => a });
      let a = (0, s(7963).A)("Check", [
        ["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }],
      ]);
    },
    2336: (e, l, s) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/install",
        function () {
          return s(1147);
        },
      ]);
    },
    6075: (e, l, s) => {
      "use strict";
      s.d(l, { A: () => a });
      let a = (0, s(7963).A)("Download", [
        [
          "path",
          { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" },
        ],
        ["polyline", { points: "7 10 12 15 17 10", key: "2ggqvy" }],
        ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1vk2je" }],
      ]);
    },
  },
  (e) => {
    (e.O(0, [636, 593, 792], () => e((e.s = 2336))), (_N_E = e.O()));
  },
]);
