(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [76],
  {
    4723: (e, l, a) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/policy",
        function () {
          return a(9973);
        },
      ]);
    },
    8419: (e, l, a) => {
      "use strict";
      a.d(l, { A: () => i });
      let i = (0, a(7963).A)("ArrowRight", [
        ["path", { d: "M5 12h14", key: "1ays0h" }],
        ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }],
      ]);
    },
    8557: (e, l, a) => {
      "use strict";
      a.d(l, { A: () => t });
      var i = a(7876);
      function t(e) {
        let { children: l } = e;
        return (0, i.jsx)("div", { className: "policy-module", children: l });
      }
    },
    9973: (module, exports, require) => {
      "use strict";
      require.r(exports);
      require.d(exports, { default: () => PolicyOverview });
      const { createElement: h, useState, useEffect } = require(4232);
      const Link = require.n(require(8230))();
      const { useRouter } = require(9099);
      const { FH: request } = require(2022);
      const { Icon } = require(81011);
      const basePath = "/modules/policy/";
      const numberFormat = new Intl.NumberFormat("tr-TR");
      const dateFormat = new Intl.DateTimeFormat("tr-TR", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      const eventNames = {
        register: "İstemci kaydedildi",
        registered: "İstemci kaydedildi",
        login: "Oturum bilgileri güncellendi",
        logout: "Oturum kapatıldı",
        connected: "Bağlantı kuruldu",
        disconnected: "Bağlantı kesildi",
        online: "İstemci çevrimiçi",
        offline: "İstemci çevrimdışı",
        updated: "İstemci bilgileri güncellendi",
      };

      function number(value) {
        return Number.isFinite(value) ? numberFormat.format(value) : "—";
      }

      function CatalogCard({ count }) {
        const router = useRouter();
        const [query, setQuery] = useState("");
        const url = basePath + "policies/";
        function submit(event) {
          event.preventDefault();
          const term = query.trim();
          router.push(term ? url + "?q=" + encodeURIComponent(term) : url);
        }
        return h(
          "section",
          {
            className: "pcy-catalog-card",
            "aria-labelledby": "pcy-catalog-title",
          },
          h(
            "div",
            { className: "pcy-catalog-top" },
            h(
              "h2",
              { id: "pcy-catalog-title" },
              h(Icon, { name: "policies", size: 19 }),
              "Politika kataloğu",
            ),
            h(
              Link,
              {
                href: url,
                className: "pcy-catalog-link",
                "aria-label": "Politika kataloğunu aç",
              },
              "Kataloğu aç",
              h(Icon, { name: "arrow-right", size: 16 }),
            ),
          ),
          h(
            "div",
            { className: "pcy-catalog-total" },
            h("strong", null, number(count)),
            h("span", null, "tanımlı politika"),
          ),
          h(
            "form",
            {
              role: "search",
              "aria-label": "Politika kataloğu",
              action: url,
              onSubmit: submit,
            },
            h(Icon, { name: "search", size: 18 }),
            h("input", {
              type: "search",
              name: "q",
              value: query,
              onChange: (event) => setQuery(event.target.value),
              placeholder: "Politika adıyla ara",
              "aria-label": "Politika adı",
            }),
            h(
              "button",
              { type: "submit" },
              "Ara",
              h(Icon, { name: "arrow-right", size: 15 }),
            ),
          ),
        );
      }

      function InventoryCard({
        title,
        link,
        icon,
        tone,
        count,
        unit,
        active,
        activeLabel,
        inactiveLabel,
      }) {
        const totalKnown = Number.isFinite(count) && Number.isFinite(active);
        const percentage =
          totalKnown && count > 0
            ? Math.min(100, Math.max(0, (100 * active) / count))
            : 0;
        return h(
          Link,
          {
            className: "pcy-inventory",
            href: basePath + link + "/",
            "data-tone": tone,
          },
          h(
            "div",
            { className: "pcy-inventory-heading" },
            h(
              "span",
              { className: "pcy-type-icon" },
              h(Icon, { name: icon, size: 18 }),
            ),
            h("h2", null, title),
            h(Icon, {
              name: "arrow-right",
              size: 16,
              className: "pcy-forward",
            }),
          ),
          h(
            "div",
            { className: "pcy-inventory-total" },
            h("strong", null, number(count)),
            h("span", null, unit),
          ),
          h(
            "div",
            { className: "pcy-distribution", "aria-hidden": true },
            h("span", { style: { width: percentage + "%" } }),
          ),
          h(
            "div",
            { className: "pcy-legend" },
            h(
              "span",
              null,
              h("i", { "aria-hidden": true }),
              number(active),
              " ",
              activeLabel,
            ),
            h(
              "span",
              null,
              h("i", { "aria-hidden": true }),
              number(totalKnown ? Math.max(0, count - active) : null),
              " ",
              inactiveLabel,
            ),
          ),
        );
      }

      function Activity({ records, failed }) {
        const logUrl = basePath + "logs/?kayit=istemci-durumu";
        return h(
          "section",
          {
            className: "pcy-overview-panel pcy-activity",
            "aria-labelledby": "pcy-activity-title",
          },
          h(
            "header",
            null,
            h("h2", { id: "pcy-activity-title" }, "Son istemci hareketleri"),
            h(
              Link,
              { href: logUrl },
              "Günlüğü aç",
              h(Icon, { name: "arrow-right", size: 15 }),
            ),
          ),
          failed &&
            h(
              "p",
              { className: "pcy-notice", role: "status" },
              "İstemci günlüğü güncellenemedi.",
            ),
          records?.length
            ? h(
                "ul",
                { className: "pcy-event-list" },
                records.map((record) => {
                  const time = new Date(record.timestamp || NaN);
                  return h(
                    "li",
                    { key: record.id },
                    h(
                      "span",
                      { className: "pcy-event-mark" },
                      h(Icon, { name: "activity", size: 17 }),
                    ),
                    h(
                      "div",
                      null,
                      h(
                        "strong",
                        null,
                        eventNames[record.action] ||
                          record.action ||
                          "İstemci hareketi",
                      ),
                      h(
                        "span",
                        null,
                        record.client_hostname ||
                          record.client_uuid ||
                          "İstemci adı bilinmiyor",
                      ),
                    ),
                    Number.isFinite(time.getTime()) &&
                      h(
                        "time",
                        { dateTime: record.timestamp },
                        dateFormat.format(time),
                      ),
                  );
                }),
              )
            : !failed &&
                h(
                  "p",
                  { className: "pcy-status-line", role: "status" },
                  records
                    ? "Henüz istemci hareketi yok."
                    : "Hareketler yükleniyor…",
                ),
        );
      }

      function DirectoryLinks() {
        const tools = [
          {
            path: "ldap",
            icon: "folder-tree",
            title: "Dizin yönetimi",
            detail: "Kuruluşlar, gruplar ve LDAP kayıtları",
          },
          {
            path: "laps",
            icon: "key-round",
            title: "Yerel parolalar",
            detail: "Yönetici parolaları ve yenileme kuralları",
          },
        ];
        return h(
          "section",
          {
            className: "pcy-overview-panel pcy-access",
            "aria-labelledby": "pcy-access-title",
          },
          h(
            "header",
            null,
            h("h2", { id: "pcy-access-title" }, "Dizin ve erişim"),
          ),
          h(
            "ul",
            null,
            tools.map((tool) =>
              h(
                "li",
                { key: tool.path },
                h(
                  Link,
                  { href: basePath + tool.path + "/" },
                  h(
                    "span",
                    { className: "pcy-access-icon" },
                    h(Icon, { name: tool.icon, size: 19 }),
                  ),
                  h(
                    "div",
                    null,
                    h("strong", null, tool.title),
                    h("span", null, tool.detail),
                  ),
                  h(Icon, {
                    name: "chevron-right",
                    size: 16,
                    className: "pcy-forward",
                  }),
                ),
              ),
            ),
          ),
        );
      }

      function PolicyOverview() {
        const [summary, setSummary] = useState(null);
        const [records, setRecords] = useState(null);
        const [errors, setErrors] = useState({});
        const [busy, setBusy] = useState(true);
        const [reload, setReload] = useState(0);
        useEffect(() => {
          const controller = new AbortController();
          let pending = false;
          async function refresh() {
            if (pending) return;
            pending = true;
            setBusy(true);
            const options = { signal: controller.signal };
            const [totals, events, inventory] = await Promise.allSettled([
              request("/api/modules/policy/internal/summary", options),
              request(
                "/api/modules/policy/client/client_logs/?page=1",
                options,
              ),
              request("/api/devices", options),
            ]);
            if (controller.signal.aborted) return;
            const success = totals.status === "fulfilled" &&
              ["users", "active_users", "policies"].every(key => Number.isSafeInteger(totals.value?.[key]) && totals.value[key] >= 0) &&
              totals.value.active_users <= totals.value.users;
            const eventRows =
              events.status === "fulfilled"
                ? Array.isArray(events.value)
                  ? events.value
                  : events.value?.results
                : null;
            const devices = inventory.status === "fulfilled" && Array.isArray(inventory.value) &&
              inventory.value.every(device => device && typeof device.online === "boolean") ? inventory.value : null;
            setSummary({...success ? totals.value : {}, clients:devices?.length, active_clients:devices?.filter(row=>row.online).length});
            const validEvents = Array.isArray(eventRows) && eventRows.every(row => row && typeof row.action === "string");
            setRecords(validEvents ? eventRows.slice(0, 5) : null);
            setErrors({ summary: !success || !devices, events: !validEvents });
            setBusy(false);
            pending = false;
          }
          refresh();
          const timer = setInterval(refresh, 30000);
          return () => {
            controller.abort();
            clearInterval(timer);
          };
        }, [reload]);
        return h(
          "div",
          { className: "policy-module pcy-page pcy-overview" },
          h(
            "header",
            { className: "pm-page-head" },
            h(Icon, { name: "policies", size: 24 }),
            h(
              "div",
              { className: "pm-heading-copy" },
              h("h1", null, "Politika yönetimi"),
              h(
                "p",
                null,
                "Pardus istemcilerine ve kullanıcı hesaplarına uygulanan kurallar.",
              ),
            ),
            h(
              "div",
              { className: "pm-page-actions" },
              h(
                "button",
                {
                  type: "button",
                  className: "pm-button pcy-refresh",
                  "aria-label": busy
                    ? "Veriler yenileniyor"
                    : "Genel görünümü yenile",
                  title: "Genel görünümü yenile",
                  disabled: busy,
                  onClick: () => setReload((current) => current + 1),
                },
                h(Icon, { name: "refresh-cw", size: 16 }),
                h("span", null, busy ? "Yenileniyor…" : "Yenile"),
              ),
            ),
          ),
          errors.summary &&
            h(
              "p",
              { className: "pcy-notice", role: "status" },
              "Politika ve envanter sayıları güncellenemedi.",
            ),
          h(
            "div",
            { className: "pcy-overview-stats" },
            h(CatalogCard, { count: summary?.policies }),
            h(InventoryCard, {
              title: "İstemciler",
              link: "clients",
              icon: "monitor",
              tone: "teal",
              count: summary?.clients,
              active: summary?.active_clients,
              unit: "kayıtlı cihaz",
              activeLabel: "çevrimiçi",
              inactiveLabel: "çevrimdışı",
            }),
            h(InventoryCard, {
              title: "Kullanıcılar",
              link: "users",
              icon: "users-round",
              tone: "violet",
              count: summary?.users,
              active: summary?.active_users,
              unit: "kayıtlı hesap",
              activeLabel: "etkin",
              inactiveLabel: "devre dışı",
            }),
          ),
          h(
            "div",
            { className: "pcy-overview-columns" },
            h(Activity, { records, failed: errors.events }),
            h(DirectoryLinks),
          ),
        );
      }
    },
  },
  (e) => {
    (e.O(0, [636, 593, 792], () => e((e.s = 4723))), (_N_E = e.O()));
  },
]);
