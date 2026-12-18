(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [332],
  {
    2257: (e, s, l) => {
      "use strict";
      l.d(s, { A: () => a });
      let a = (0, l(7963).A)("Check", [
        ["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }],
      ]);
    },
    5668: (e, s, l) => {
      "use strict";
      const { ControlHeading, modules: moduleCatalog, Icon: ModuleIcon } = l(81011);
      (l.r(s), l.d(s, { default: () => p }));
      const t = l(4232), n = l.n(l(8230)), x = l(2022);
      const h = t.createElement;
      const Link = n();
      const states = [
        ["succeeded", "Tamamlandı", "#0aa57c"],
        ["active", "Devam ediyor", "#3977f6"],
        ["failed", "Başarısız", "#ec5365"],
        ["cancelled", "İptal edildi", "#94a3b8"],
      ];
      function metric(label, value, icon, tone, href, detail) {
        return h(Link, { className: "stat-card pm-stat", href, "data-tone": tone },
          h("span", { className: "pm-stat-mark" }, h(ModuleIcon, { name: icon, size: 21 })),
          h("div", null, h("span", null, label), h("strong", null, value),
            detail ? h("small", null, detail) : null),
          h(ModuleIcon, { name: "chevron-right", size: 16 }));
      }
      function distribution(tasks, days, update, loading) {
        const counts = tasks?.counts;
        const available = counts && tasks.days === days;
        const numbers = states.map(([key]) => key === "active"
          ? (counts?.queued || 0) + (counts?.running || 0)
          : counts?.[key] || 0);
        const total = numbers.reduce((sum, n) => sum + n, 0);
        const gap = numbers.filter(Boolean).length > 1 ? 0.85 : 0;
        let offset = 0;
        const segments = numbers.map((count, index) => {
          if (!count) return null;
          const width = count * 100 / total;
          const separation = Math.min(gap, width / 3);
          const start = offset + separation / 2;
          offset += width;
          return h("circle", {
            key: states[index][0], cx: 60, cy: 60, r: 51, pathLength: 100,
            fill: "none", stroke: states[index][2], strokeWidth: 12,
            strokeDasharray: (width - separation) + " " + (100 - width + separation),
            strokeDashoffset: -start, transform: "rotate(-90 60 60)",
          });
        });
        return h("section", { className: "pm-summary-block pm-results", "aria-labelledby": "summary-results" },
          h("div", { className: "pm-section-title" },
            h("h2", { id: "summary-results" }, "Görev durumu"),
            h("select", { value: days, onChange: event => update(Number(event.target.value)), "aria-label": "Görev dönemi" },
              h("option", { value: 7 }, "Son 7 gün"),
              h("option", { value: 30 }, "Son 30 gün"),
              h("option", { value: 0 }, "Tüm zamanlar"))),
          h("div", { className: "pm-result-body", "aria-busy": loading && !available },
            h(Link, { className: "pm-task-ring", href: "/tasks/?days=" + days, "aria-label": "Dönemdeki tüm görevler" },
              h("svg", { viewBox: "0 0 120 120", "aria-hidden": true },
                h("circle", { cx: 60, cy: 60, r: 51, stroke: "var(--pm-soft)", strokeWidth: 12, fill: "none" }),
                available && segments),
              h("div", null, h("strong", null, available ? total.toLocaleString("tr-TR") : "—"), h("span", null, "görev"))),
            h("div", { className: "pm-result-list" }, states.map(([status, label, color], index) =>
              h(Link, { key: status, href: "/tasks/?status=" + status + "&days=" + days },
                h("i", { style: { backgroundColor: color }, "aria-hidden": true }),
                h("span", null, label), h("strong", null, available ? numbers[index].toLocaleString("tr-TR") : "—"),
                h(ModuleIcon, { name: "chevron-right", size: 15 }))))));
      }
      function p({ modules, canManage, moduleError }) {
        const [devices, setDevices] = t.useState(null);
        const [tasks, setTasks] = t.useState(null);
        const [failure, setFailure] = t.useState("");
        const [refresh, setRefresh] = t.useState(0);
        const [days, setDays] = t.useState(30);
        const [checked, setChecked] = t.useState(null);
        const [loading, setLoading] = t.useState(false);
        t.useEffect(() => {
          let pending = null;
          let closed = false;
          async function load() {
            if (pending || closed) return;
            pending = new AbortController();
            setLoading(true);
            const timer = setTimeout(() => pending.abort(), 30000);
            try {
              const options = { signal: pending.signal };
              const [clients, summary] = await Promise.allSettled([
                x.FH("/api/devices", options),
                x.FH("/api/tasks?overview=true&days=" + days, options),
              ]);
              if (closed) return;
              const devicesOK = Array.isArray(clients.value) &&
                clients.value.every(row => typeof row?.online === "boolean");
              const tasksOK = Array.isArray(summary.value?.items) &&
                summary.value.items.every(row => row?.id && typeof row.action === "string") &&
                Number.isSafeInteger(summary.value.active) && summary.value.active >= 0 &&
                summary.value.days === days && summary.value.counts && typeof summary.value.counts === "object" &&
                !Array.isArray(summary.value.counts) && Object.values(summary.value.counts).every(
                  value => Number.isSafeInteger(value) && value >= 0);
              if (devicesOK) setDevices(clients.value);
              if (tasksOK) setTasks(summary.value);
              if (devicesOK && tasksOK) setChecked(new Date());
              setFailure(devicesOK && tasksOK ? "" :
                devicesOK ? "Görev bilgileri güncellenemedi." :
                tasksOK ? "İstemci bilgileri güncellenemedi." : "İstemci ve görev bilgileri güncellenemedi.");
            } finally {
              if (!closed) setLoading(false);
              clearTimeout(timer);
              pending = null;
            }
          }
          function refreshVisible() { if (!document.hidden) load(); }
          load();
          const timer = setInterval(refreshVisible, 15000);
          document.addEventListener("visibilitychange", refreshVisible);
          return () => {
            closed = true;
            pending?.abort();
            document.removeEventListener("visibilitychange", refreshVisible);
            clearInterval(timer);
          };
        }, [refresh, days]);
        const online = devices?.filter(row => row.online).length;
        const ready = modules?.filter(row => row.status === "ready").length;
        const reload = () => {
          setRefresh(value => value + 1);
          window.dispatchEvent(new Event("pmys-modules-refresh"));
        };
        return h("div", { className: "pm-home" },
          h(ControlHeading, { icon: "layout-dashboard" },
            h("div", null, h("h1", null, "Genel görünüm")),
            h("div", { className: "pm-home-tools" },
              checked && h("time", { dateTime: checked.toISOString() },
                "Son güncelleme ", checked.toLocaleTimeString("tr-TR")),
              h("button", { className: "button pm-reload", type: "button", "aria-label": "Yenile", title: "Yenile", onClick: reload, disabled: loading },
                h(ModuleIcon, { name: "refresh-cw", size: 16 })))),
          failure && h("div", { role: "alert", className: "error-box" },
            failure, " ", h("button", { className: "button", onClick: reload }, "Yeniden dene")),
          h("div", { className: "stat-grid pm-stat-row" },
            metric("Toplam istemci", devices?.length ?? "—", "monitor", "blue", "/devices/"),
            metric("Çevrimiçi", online ?? "—", "wifi", "green", "/devices/?durum=cevrimici",
              devices?.length && online < devices.length ? (devices.length - online) + " çevrimdışı" : ""),
            metric("Çalışan modül", modules ? ready + " / " + modules.length : "—", "layers", "violet", canManage ? "/install/" : "#pm-modules"),
            metric("Devam eden görev", tasks?.active ?? "—", "clock", "orange", "/tasks/?status=active")),
          h("div", { className: "pm-overview-grid" },
            h("section", { id: "pm-modules", className: "pm-summary-block", "aria-labelledby": "summary-modules" },
              h("div", { className: "pm-section-title" },
                h("h2", { id: "summary-modules" }, "Yönetim modülleri"),
                canManage && h(Link, { href: "/install/", className: "pm-section-link" },
                  h(ModuleIcon, { name: "settings", size: 15 }), "Modülleri yönet")),
              !modules && h("p", { className: "empty-state compact" }, moduleError || "Modüller yükleniyor…"),
              h("div", { className: "pm-home-modules" }, modules?.map(item => {
                const status = item.status === "ready" ? "Etkin" : item.installed ? "Yanıt yok" : "Kurulmadı";
                const destination = item.installed ? "/modules/" + item.id + "/" : canManage ? "/install/" : null;
                return h(destination ? Link : "div", {
                  key: item.id, className: "module-card pm-module-row", "data-pm-module": item.id,
                  ...(destination ? { href: destination } : {}),
                }, h("span", { className: "pm-module-symbol" },
                    h(ModuleIcon, { name: moduleCatalog[item.id]?.icon || "box", size: 21 })),
                  h("div", { className: "pm-module-info" }, h("h3", null, item.title), h("p", null, item.description)),
                  h("span", { className: "pm-service-state", "data-state": item.status }, status),
                  destination && h(ModuleIcon, { name: "chevron-right", size: 17 }));
              }))),
            distribution(tasks, days, setDays, loading)),
          devices?.length === 0 && h("section", { className: "pm-setup-start" },
            h("span", null, "Henüz kayıtlı istemci yok."),
            h(Link, { className: "button primary", href: "/devices/" }, "İstemci ekle")),
          h("section", { className: "pm-summary-block pm-latest", "aria-labelledby": "summary-recent" },
            h("div", { className: "pm-section-title" },
              h("h2", { id: "summary-recent" }, "Son görevler"),
              h(Link, { href: "/tasks/", className: "pm-section-link" }, "Tümünü gör", h(ModuleIcon, { name: "arrow-right", size: 16 }))),
            !tasks?.items.length ? h("p", { className: "empty-state compact" }, tasks ? "Henüz görev yok." : failure ? "Görevler alınamadı." : "Görevler yükleniyor…")
            : tasks.items.map(item =>
              h("div", { className: "activity pm-recent-row", key: item.id, "data-pm-module": item.module },
                h("span", { className: "pm-task-type" }, h(ModuleIcon, { name: moduleCatalog[item.module]?.icon || "box", size: 17 }), h("strong", null, x.p5(item.action))),
                h("span", { className: "pm-task-machine" }, item.name),
                h("span", { className: "pm-task-origin" }, x.hT[item.module] || item.module),
                h("span", { className: "status-pill", "data-status": item.status }, x.cK[item.status] || item.status),
                h("time", null, x.HJ(item.created))))));
      }
    },
    6760: (e, s, l) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/",
        function () {
          return l(5668);
        },
      ]);
    },
    8419: (e, s, l) => {
      "use strict";
      l.d(s, { A: () => a });
      let a = (0, l(7963).A)("ArrowRight", [
        ["path", { d: "M5 12h14", key: "1ays0h" }],
        ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }],
      ]);
    },
  },
  (e) => {
    (e.O(0, [636, 593, 792], () => e((e.s = 6760))), (_N_E = e.O()));
  },
]);
