(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [993],
  {
    931079: (module, exports, require) => {
      "use strict";
      const React = require(4232);
      const h = React.createElement;
      const { Icon } = require(81011);
      const base = "/api/modules/policy";
      function icon(name, size = 17) {
        return h(Icon, { name, size, "aria-hidden": true });
      }
      function normalized(value) {
        return String(value ?? "")
          .toLocaleLowerCase("tr-TR")
          .replaceAll("ı", "i")
          .normalize("NFD")
          .replace(/\p{M}/gu, "");
      }
      function matches(query, values) {
        const terms = normalized(query).trim().split(/\s+/).filter(Boolean);
        const text = normalized(values.filter(Boolean).join(" "));
        return terms.every((term) => text.includes(term));
      }
      async function request(path, method = "GET", payload) {
        const options = {
          method,
          credentials: "same-origin",
          headers: { Accept: "application/json" },
        };
        if (payload !== undefined) {
          options.headers["Content-Type"] = "application/json";
          options.body = JSON.stringify(payload);
        }
        const response = await window.fetch(base + path, options);
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          const detail =
            typeof body.detail === "string"
              ? body.detail
              : Object.values(body)
                  .flat()
                  .filter((value) => typeof value === "string")
                  .join(" ");
          throw new Error(detail || "İstek tamamlanamadı. Yeniden deneyin.");
        }
        return response.status === 204 ? null : response.json();
      }
      async function readList(path) {
        const collected = [],
          visited = new Set();
        let page = path;
        while (page) {
          if (visited.has(page))
            throw new Error("Listenin sonraki sayfası alınamadı.");
          visited.add(page);
          const data = await request(page);
          if (Array.isArray(data)) return collected.concat(data);
          if (!Array.isArray(data?.results))
            throw new Error("Kayıt listesi alınamadı.");
          collected.push(...data.results);
          page = data.next
            ? path.split("?")[0] +
              new URL(data.next, window.location.origin).search
            : null;
        }
        return collected;
      }
      function PageHead({ symbol, title, description, action }) {
        return h(
          "header",
          { className: "pm-page-head" },
          icon(symbol, 24),
          h(
            "div",
            { className: "pm-heading-copy" },
            h("h1", null, title),
            h("p", null, description),
          ),
          action && h("div", { className: "pm-page-actions" }, action),
        );
      }
      function Search({ label, value, setValue }) {
        return h(
          "div",
          { className: "pcy-search-box" },
          icon("search"),
          h("input", {
            type: "search",
            "aria-label": label,
            placeholder: label,
            value,
            onChange: (event) => setValue(event.target.value),
          }),
          value &&
            h(
              "button",
              {
                type: "button",
                className: "pcy-clear",
                "aria-label": label + " alanını temizle",
                onClick: () => setValue(""),
              },
              icon("x", 15),
            ),
        );
      }
      function Status({ active, onClick, disabled, name }) {
        const props = {
          className: "pcy-status",
          "data-state": active ? "active" : "inactive",
        };
        if (onClick)
          Object.assign(props, {
            type: "button",
            onClick,
            disabled,
            "aria-label":
              name +
              (active ? " hesabını devre dışı bırak" : " hesabını etkinleştir"),
          });
        return h(
          onClick ? "button" : "span",
          props,
          h("span", { "aria-hidden": true }),
          active ? "Etkin" : "Etkin değil",
        );
      }
      function Button({ label, symbol, tone = "neutral", ...props }) {
        return h(
          "button",
          {
            type: "button",
            className: "pm-button",
            "data-tone": tone,
            ...props,
          },
          symbol && icon(symbol, 16),
          label,
        );
      }
      function Empty({ children }) {
        return h(
          "p",
          { className: "pcy-list-empty", role: "status" },
          children,
        );
      }
      function useLoad(loader, interval) {
        const [records, setRecords] = React.useState(null);
        const [error, setError] = React.useState("");
        const [revision, setRevision] = React.useState(0);
        React.useEffect(() => {
          let active = true,
            timer;
          async function refresh() {
            try {
              const result = await loader();
              if (active) {
                setRecords(result);
                setError("");
              }
            } catch (problem) {
              if (active) setError(problem.message || "Kayıtlar yüklenemedi.");
            } finally {
              if (active && interval) timer = setTimeout(refresh, interval);
            }
          }
          refresh();
          return () => {
            active = false;
            clearTimeout(timer);
          };
        }, [revision]);
        return {
          records,
          error,
          reload: () => setRevision((value) => value + 1),
        };
      }
      module.exports = {
        React,
        h,
        icon,
        matches,
        request,
        readList,
        PageHead,
        Search,
        Status,
        Button,
        Empty,
        useLoad,
      };
    },
    68: (module, exports, require) => {
      "use strict";
      const {
        React,
        h,
        icon,
        matches,
        request,
        readList,
        PageHead,
        Search,
        Status,
        Button,
        Empty,
        useLoad,
      } = require(931079);
      const Layout = require(8557).A;
      function CheckAll({ checked, mixed, ...props }) {
        const ref = React.useRef(null);
        React.useEffect(() => {
          ref.current.indeterminate = mixed;
        }, [mixed]);
        return h("input", { ...props, type: "checkbox", ref, checked });
      }

      const Inventory = React.lazy(() =>
        import("/ui/istemci-envanteri-010406e013d9c70d.js").then(({ createInventoryPage }) => ({
          default: createInventoryPage(React, Layout, ClientsPage, "policy", require(81011).Icon),
        })),
      );
      function Devices() {
        return h(React.Suspense, { fallback: h("p", { role: "status" }, "İstemciler yükleniyor…") }, h(Inventory));
      }
      const taskLabels = {
        failed: "Uygulanamadı",
        pending: "Gönderim bekliyor",
        queued: "Ajan yanıtı bekleniyor",
        completed: "Uygulama tamamlandı",
        superseded: "Görev değişti",
      };
      function signature(row) {
        return JSON.stringify([row.id, row.uuid, row.pmys_device_id,
          (row.policies || []).map(item => Number(item.id)).sort((a, b) => a - b)]);
      }
      function ClientsPage({ records, reload, verify }) {
        const clients = { records, reload };
        const policies = useLoad(() =>
          readList("/policy/policies/?paginate=false"),
        );
        const [query, setQuery] = React.useState(""),
          [state, setState] = React.useState("all"),
          [policyQuery, setPolicyQuery] = React.useState("");
        const [selected, setSelected] = React.useState(() => new Set()),
          [draft, setDraft] = React.useState(null);
        const [saving, setSaving] = React.useState(false),
          [outcome, setOutcome] = React.useState(null);
        const snapshot = React.useRef(new Map());
        const [retrying, setRetrying] = React.useState(null);
        const rows = clients.records || [],
          available = policies.records || [];
        const filtered = rows.filter(
          (row) =>
            (state === "all" ||
              Boolean(row.is_active) === (state === "active")) &&
            matches(query, [
              row.hostname,
              row.uuid,
              row.pmys_device_id,
              row.ip_address,
              row.mac_address,
              ...(row.policies || []).map((p) => p.name),
            ]),
        );
        const chosen = rows.filter((row) => selected.has(String(row.id)));
        const unavailable = item => item.agent_supported === false || !!item.assignment_warning ||
          chosen.some(row => Array.isArray(row.supported_policy_types) &&
            !row.supported_policy_types.includes(item.policy_type_name));
        const counts = new Map();
        const ownIds = row => (row.policies || []).map(policy => Number(policy.id));
        for (const row of chosen) {
          for (const id of ownIds(row)) counts.set(id, (counts.get(id) || 0) + 1);
        }
        const checked = id => draft?.[id] ?? (chosen.length > 0 && counts.get(id) === chosen.length);
        const mixed = id => draft?.[id] == null && counts.has(id) && counts.get(id) < chosen.length;
        const changedTargets = chosen.filter(row => {
          const own = new Set(ownIds(row));
          return Object.entries(draft || {}).some(([id, on]) => own.has(Number(id)) !== on);
        });
        function wantedFor(row) {
          const desired = new Set(ownIds(row));
          for (const [id, on] of Object.entries(draft || {})) {
            if (on) desired.add(Number(id));
            else desired.delete(Number(id));
          }
          return Array.from(desired);
        }
        const visiblePolicies = available.filter((item) =>
          matches(policyQuery, [
            item.name,
            item.description,
            item.policy_type_name,
            item.is_cis && "CIS",
          ]),
        );
        const checkedCount = filtered.filter((row) =>
          selected.has(String(row.id)),
        ).length;
        const hidden = chosen.length - checkedCount;
        const stale = selected.size !== chosen.length || chosen.some(row =>
          snapshot.current.get(String(row.id)) !== signature(row));
        const blocked = saving || retrying !== null || hidden > 0 || stale;
        function reset() {
          snapshot.current.clear();
          setSelected(new Set());
          setDraft(null);
          setOutcome(null);
        }
        function select(ids, active) {
          for (const id of ids) {
            const row = rows.find(item => item.id === id);
            if (active && row) snapshot.current.set(String(id), signature(row));
            else snapshot.current.delete(String(id));
          }
          setSelected((old) => {
            const next = new Set(old);
            for (const id of ids) {
              if (active) next.add(String(id));
              else next.delete(String(id));
            }
            return next;
          });
          setDraft(null);
          setOutcome(null);
        }
        function changePolicy(item, active) {
          const id = item.id;
          setDraft(old => {
            const next = { ...old };
            const count = counts.get(id) || 0;
            if (active && unavailable(item)) {
              if (mixed(id)) next[id] = false;
              else delete next[id];
            } else if ((active && count === chosen.length) || (!active && !count)) {
              delete next[id];
            } else {
              next[id] = active;
            }
            return next;
          });
          setOutcome(null);
        }
        async function save() {
          if (blocked || !changedTargets.length || policies.error) return;
          const failed = [];
          const reasons = new Set();
          setSaving(true);
          setOutcome(null);
          try {
            const current = await verify(changedTargets);
            if (current.some((row,index) => signature(row) !== signature(changedTargets[index]))) {
              throw new Error("Seçili istemcilerin atamaları değişti. Güncel listeyi kontrol edin.");
            }
          } catch (failure) {
            setSaving(false);
            setSelected(new Set());
            setDraft(null);
            setOutcome({ error:true, text:failure.message });
            clients.reload();
            return;
          }
          for (const row of changedTargets) {
            try {
              const wanted = wantedFor(row);
              const own = new Set(ownIds(row)), next = new Set(wanted);
              const changes = available.filter(rule => own.has(rule.id) !== next.has(rule.id));
              const payload = { policy_ids: wanted, expected_policy_ids: ownIds(row) };
              if (changes.every(rule => rule.revision)) {
                payload.expected_revisions = Object.fromEntries(changes.map(rule => [rule.id, rule.revision]));
              }
              const result = await request("/client/clients/" + encodeURIComponent(row.id) + "/", "PATCH", payload);
              if (result?.id !== row.id || !Array.isArray(result.policies) ||
                  signature(result) !== signature({ ...row, policies: wanted.map(id => ({ id })) })) {
                throw new Error("Kaydedilen atamalar doğrulanamadı.");
              }
              snapshot.current.set(String(row.id), signature(result));
            } catch (problem) {
              failed.push(row);
              if (problem.message) reasons.add(problem.message);
            }
          }
          const count = changedTargets.length - failed.length;
          if (failed.length) {
            setOutcome({
              error: true,
              text:
                (count ? count + " istemci güncellendi. " : "") +
                "Güncellenemeyen istemciler: " +
                failed.map((row) => row.hostname || row.uuid).join(", ") +
                ". " + Array.from(reasons).join(" "),
            });
            setSelected(new Set(failed.map((row) => String(row.id))));
            policies.reload();
          } else {
            setDraft(null);
            setOutcome({
              error: false,
              text: count + " istemcinin politika ataması güncellendi.",
            });
          }
          clients.reload();
          setSaving(false);
        }
        async function retry(row) {
          if (saving || retrying !== null || changedTargets.length || !row.policy_task_id) return;
          setRetrying(row.id);
          setOutcome(null);
          try {
            const [current] = await verify([row]);
            if (current.policy_status !== "failed" || current.policy_task_id !== row.policy_task_id ||
                signature(current) !== signature(row)) {
              throw new Error("Görev veya atamalar değişti. Güncel kaydı inceleyin.");
            }
            const result = await request("/client/clients/" + encodeURIComponent(row.id) + "/retry-policies/",
              "POST", {task_id: row.policy_task_id});
            if (!result?.task_id || result.task_id === row.policy_task_id) throw new Error("Görev doğrulanamadı.");
            setOutcome({error:false, text:(row.hostname || row.uuid) + " için yeni görev oluşturuldu."});
          } catch (error) {
            setOutcome({error:true, text:error.message || "Görev oluşturulamadı."});
          } finally {
            clients.reload();
            setRetrying(null);
          }
        }
        function clientTable() {
          const headings = [
            "İstemci",
            "Ağ adresleri",
            "Atanan politikalar",
            "Durum",
          ];
          return h(
            "div",
            { className: "pcy-table-wrap" },
            h(
              "table",
              {
                className: "pcy-list-table pcy-client-table",
                "aria-label": "İstemciler",
              },
              h(
                "thead",
                null,
                h(
                  "tr",
                  null,
                  h(
                    "th",
                    { scope: "col", className: "pcy-selected-cell" },
                    h(CheckAll, {
                      "aria-label": "Listelenen istemcilerin tümünü seç",
                      checked:
                        filtered.length > 0 && checkedCount === filtered.length,
                      mixed: checkedCount > 0 && checkedCount < filtered.length,
                      disabled: saving,
                      onChange: (e) =>
                        select(
                          filtered.map((row) => row.id),
                          e.target.checked,
                        ),
                    }),
                  ),
                  ...headings.map((label) =>
                    h("th", { scope: "col", key: label }, label),
                  ),
                ),
              ),
              h(
                "tbody",
                null,
                filtered.map((row) => {
                  const active = selected.has(String(row.id));
                  return h(
                    "tr",
                    { key: row.id, "data-selected": active },
                    h(
                      "td",
                      { className: "pcy-selected-cell" },
                      h("input", {
                        type: "checkbox",
                        "aria-label":
                          (row.hostname || row.uuid) + " istemcisini seç",
                        checked: active,
                        disabled: saving,
                        onChange: (e) => select([row.id], e.target.checked),
                      }),
                    ),
                    h(
                      "td",
                      { className: "pcy-record-name", "data-label": "İstemci" },
                      h(
                        "span",
                        { className: "pcy-lines" },
                        h("strong", null, row.hostname || "Adsız istemci"),
                        h("small", { className: "pcy-uuid" }, row.uuid),
                      ),
                    ),
                    h(
                      "td",
                      { "data-label": "Ağ adresleri" },
                      h(
                        "span",
                        { className: "pcy-lines pcy-network" },
                        h("span", null, row.ip_address || "—"),
                        row.mac_address && h("small", null, row.mac_address),
                      ),
                    ),
                    h(
                      "td",
                      { "data-label": "Atanan politikalar" },
                      (row.policies || []).length
                        ? h(
                            "span",
                            { className: "pcy-tags" },
                            row.policies.map((item) =>
                              h(
                                "span",
                                { className: "pcy-policy-tag", key: item.id },
                                item.name,
                                item.is_cis ? " · CIS" : "",
                              ),
                            ),
                          )
                        : h("span", { className: "pcy-muted" }, "Atanmamış"),
                    ),
                    h(
                      "td",
                      { "data-label": "Durum" },
                      h("div", {className:"pcy-lines"},
                        h(Status, {active:row.is_active}),
                        Object.hasOwn(taskLabels, row.policy_status) && h("small", null, taskLabels[row.policy_status]),
                        row.excluded_policy_ids?.length > 0 && h("small", {className:"pcy-error"},
                          "Ajan desteği yok: " + row.excluded_policy_ids.map(id =>
                            available.find(item => item.id === id)?.name || "#" + id).join(", ")),
                        row.policy_status === "failed" && row.policy_task_id && h(Button, {
                          label:retrying === row.id ? "Gönderiliyor…" : "Yeniden uygula",
                          disabled:saving || retrying !== null || !!changedTargets.length,
                          onClick:() => retry(row),
                        }),
                      ),
                    ),
                  );
                }),
              ),
            ),
          );
        }
        return h(
          React.Fragment,
          null,
          h(
            "section",
            { className: "pcy-page pcy-clients" },
            h(
              "div",
              { className: "pcy-client-layout" },
              h(
                "section",
                { className: "pm-card pcy-records" },
                h(
                  "header",
                  { className: "pcy-card-head" },
                  h(
                    "div",
                    { className: "pcy-card-title" },
                    h("h2", null, "İstemciler"),
                    h("span", { className: "pcy-count" }, filtered.length),
                  ),
                ),
                h(
                  "div",
                  { className: "pcy-list-filters pcy-card-filters" },
                  h(Search, {
                    label: "İstemci adı veya ağ adresi ara",
                    value: query,
                    setValue: setQuery,
                  }),
                  h(
                    "select",
                    {
                      "aria-label": "İstemci durumu",
                      value: state,
                      onChange: (e) => setState(e.target.value),
                    },
                    h("option", { value: "all" }, "Tüm durumlar"),
                    h("option", { value: "active" }, "Etkin"),
                    h("option", { value: "inactive" }, "Etkin değil"),
                  ),
                ),
                filtered.length > 0 &&
                  h(
                    "label",
                    { className: "pcy-mobile-all" },
                    h(CheckAll, {
                      checked: checkedCount === filtered.length,
                      mixed: checkedCount > 0 && checkedCount < filtered.length,
                      disabled: saving,
                      onChange: (e) =>
                        select(
                          filtered.map((row) => row.id),
                          e.target.checked,
                        ),
                    }),
                    "Listelenenlerin tümünü seç",
                  ),
                clients.error &&
                  h(
                    "div",
                    { className: "pcy-error", role: "alert" },
                    clients.error,
                    h(Button, {
                      label: "Yeniden dene",
                      onClick: clients.reload,
                    }),
                  ),
                filtered.length
                  ? clientTable()
                  : !clients.error &&
                      h(
                        Empty,
                        null,
                        !clients.records
                          ? "İstemciler yükleniyor…"
                          : query || state !== "all"
                            ? "Eşleşen istemci bulunamadı."
                            : "Henüz istemci kaydı yok.",
                      ),
              ),
              h(
                "section",
                { className: "pm-card pcy-assign" },
                h(
                  "header",
                  { className: "pcy-card-head" },
                  h("h2", null, "Politika seçimi"),
                ),
                h(
                  "div",
                  { className: "pcy-assign-body" },
                  h(
                    "p",
                    { className: "pcy-selection-copy" },
                    chosen.length
                      ? h(
                          React.Fragment,
                          null,
                          h("strong", null, chosen.length + " istemci"),
                          changedTargets.length
                            ? " seçili. " + changedTargets.length + " istemcide değişiklik var."
                            : " seçili.",
                        )
                      : "Atama yapmak için listeden en az bir istemci seçin.",
                  ),
                  !saving && (stale || hidden > 0) && h("div", {className:"pcy-error",role:"alert"},
                    stale ? "Seçilen istemci veya atamalar değişti. Listeyi yeniden kontrol edin."
                      : hidden + " seçili istemci filtre dışında.",
                    !stale && h(Button,{label:"Tümünü göster",onClick:()=>{setQuery("");setState("all");}}),
                    h(Button,{label:"Seçimi temizle",onClick:reset}),
                  ),
                  h(Search, {
                    label: "Politika ara",
                    value: policyQuery,
                    setValue: setPolicyQuery,
                  }),
                  policies.error &&
                    h(
                      "div",
                      { role: "alert", className: "pcy-error" },
                      policies.error,
                      h(Button, {
                        label: "Yeniden dene",
                        onClick: policies.reload,
                      }),
                    ),
                  h(
                    "fieldset",
                    {
                      className: "pcy-policy-options",
                      disabled: !chosen.length || blocked,
                    },
                    h(
                      "legend",
                      { className: "pcy-sr" },
                      "Atanacak politikalar",
                    ),
                    visiblePolicies.map((item) =>
                      h(
                        "label",
                        { key: item.id, className: "pcy-policy-choice" },
                        h(CheckAll, {
                          checked: checked(item.id),
                          mixed: mixed(item.id),
                          disabled: unavailable(item) && !counts.has(item.id),
                          onChange: e => changePolicy(item, e.target.checked),
                        }),
                        h(
                          "span",
                          { className: "pcy-lines" },
                          h("strong", null, item.name),
                          item.assignment_warning && h("small", null, item.assignment_warning),
                          !item.assignment_warning && unavailable(item) &&
                            h("small", null, item.agent_supported === false ? "Ajan desteği yok." :
                              "Seçili istemcilerin tümü bu politikayı desteklemiyor."),
                          mixed(item.id) && h("small", null, counts.get(item.id) + " / " + chosen.length + " istemcide atanmış"),
                          item.agent_supported === false && h("small", null, "Bu ajan sürümü desteklemiyor."),
                          item.description &&
                            h("small", null, item.description),
                        ),
                        item.is_cis &&
                          h("span", { className: "pcy-policy-tag" }, "CIS"),
                      ),
                    ),
                    !visiblePolicies.length &&
                      !policies.error &&
                      h(
                        Empty,
                        null,
                        !policies.records
                          ? "Politikalar yükleniyor…"
                          : policyQuery
                            ? "Aramanızla eşleşen politika yok."
                            : "Henüz politika tanımlanmamış.",
                      ),
                  ),
                  h(
                    "p",
                    { className: "pcy-assignment-note" },
                    "Yalnızca değiştirdiğiniz politikalar seçili istemcilere uygulanır.",
                  ),
                  outcome &&
                    h(
                      "p",
                      {
                        className: outcome.error ? "pcy-error" : "pcy-saved",
                        role: outcome.error ? "alert" : "status",
                      },
                      outcome.text,
                    ),
                  h(Button, {
                    tone: "primary",
                    label: saving ? "Kaydediliyor…" : "Atamaları kaydet",
                    disabled:
                      !changedTargets.length ||
                      blocked ||
                      Boolean(policies.error),
                    onClick: save,
                  }),
                ),
              ),
            ),
          ),
        );
      }
      require.r(exports);
      require.d(exports, { default: () => Devices });
    },
    941: (module, exports, require) => {
      "use strict";
      const { jsx } = require(7876);
      const { Icon } = require(81011);
      function icon(name, defaultSize) {
        return function ModuleIcon({ size = defaultSize, ...props }) {
          return jsx(Icon, { ...props, name, size });
        };
      }
      const symbols = {
        K6: icon("users", 24),
        LV: icon("monitor", 24),
        US: icon("x", 24),
        bE: icon("building-2", 24),
        d7: icon("trash-2", 20),
        iB: icon("policies", 24),
        ny: icon("user-round", 24),
        qU: icon("pencil", 20),
      };
      require.d(exports, {
        K6: () => symbols.K6,
        LV: () => symbols.LV,
        US: () => symbols.US,
        bE: () => symbols.bE,
        d7: () => symbols.d7,
        iB: () => symbols.iB,
        ny: () => symbols.ny,
        qU: () => symbols.qU,
      });
    },
    8433: (e, i, s) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/policy/clients",
        function () {
          return s(68);
        },
      ]);
    },
    8557: (e, i, s) => {
      "use strict";
      s.d(i, { A: () => t });
      var l = s(7876);
      function t(e) {
        let { children: i } = e;
        return (0, l.jsx)("div", { className: "policy-module", children: i });
      }
    },
    9701: (e, i, s) => {
      "use strict";
      const moduleUi = s(81011);

      s.d(i, { R: () => p });
      var l = s(639),
        t = s(9052),
        r = s(1044),
        a = s(7319),
        n = s(16),
        o = s(8178),
        d = s(4103),
        c = s(4232),
        h = s(7876),
        m = (0, l.Rf)((e, i) => {
          let {
              Component: s,
              children: m,
              slots: p,
              classNames: v,
              isDot: x,
              isCloseable: k,
              startContent: f,
              endContent: j,
              getCloseButtonProps: g,
              getChipProps: b,
            } = (function (e) {
              let [i, s] = (0, l.rE)(e, a.jw.variantKeys),
                {
                  ref: u,
                  as: h,
                  children: m,
                  avatar: p,
                  startContent: v,
                  endContent: x,
                  onClose: k,
                  classNames: f,
                  className: j,
                  ...g
                } = i,
                b = (0, o.zD)(u),
                C = (0, n.cn)(null == f ? void 0 : f.base, j),
                y = !!k,
                w = "dot" === e.variant,
                { focusProps: M, isFocusVisible: N } = (0, r.o)(),
                L = (0, c.useMemo)(
                  () =>
                    "string" == typeof m &&
                    (null == m ? void 0 : m.length) === 1,
                  [m],
                ),
                P = (0, c.useMemo)(() => !!p || !!v, [p, v]),
                S = (0, c.useMemo)(() => !!x || y, [x, y]),
                V = (0, c.useMemo)(
                  () =>
                    (0, a.jw)({
                      ...s,
                      hasStartContent: P,
                      hasEndContent: S,
                      isOneChar: L,
                      isCloseable: y,
                      isCloseButtonFocusVisible: N,
                    }),
                  [(0, d.t6)(s), N, P, S, L, y],
                ),
                { pressProps: I } = (0, t.d)({
                  isDisabled: !!(null == e ? void 0 : e.isDisabled),
                  onPress: k,
                }),
                A = (e) =>
                  (0, c.isValidElement)(e)
                    ? (0, c.cloneElement)(e, {
                        className: (0, n.cn)("max-h-[80%]", e.props.className),
                      })
                    : null;
              return {
                Component: h || "div",
                children: m,
                slots: V,
                classNames: f,
                isDot: w,
                isCloseable: y,
                startContent:
                  ((0, c.isValidElement)(p)
                    ? (0, c.cloneElement)(p, {
                        className: V.avatar({
                          class: null == f ? void 0 : f.avatar,
                        }),
                      })
                    : null) || A(v),
                endContent: A(x),
                getCloseButtonProps: () => ({
                  role: "button",
                  tabIndex: 0,
                  className: V.closeButton({
                    class: null == f ? void 0 : f.closeButton,
                  }),
                  "aria-label": "close chip",
                  ...(0, d.v6)(I, M),
                }),
                getChipProps: () => ({
                  ref: b,
                  className: V.base({ class: C }),
                  ...g,
                }),
              };
            })({ ...e, ref: i }),
            C = (0, c.useMemo)(
              () =>
                x && !f
                  ? (0, h.jsx)("span", {
                      className: p.dot({ class: null == v ? void 0 : v.dot }),
                    })
                  : f,
              [p, f, x],
            ),
            y = (0, c.useMemo)(
              () =>
                k
                  ? (0, h.jsx)("span", {
                      ...g(),
                      children:
                        j || (0, h.jsx)(moduleUi.Icon, { name: "x", size: 16 }),
                    })
                  : j,
              [j, k, g],
            );
          return (0, h.jsxs)(s, {
            ...b(),
            children: [
              C,
              (0, h.jsx)("span", {
                className: p.content({ class: null == v ? void 0 : v.content }),
                children: m,
              }),
              y,
            ],
          });
        });
      m.displayName = "HeroUI.Chip";
      var p = m;
    },
  },
  (e) => {
    (e.O(0, [407, 577, 184, 40, 636, 593, 792], () => e((e.s = 8433))),
      (_N_E = e.O()));
  },
]);
