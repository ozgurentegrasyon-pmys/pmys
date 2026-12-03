(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [425],
  {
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
    72100: (module, exports, require) => {
      "use strict";
      const R = require(4232),
        h = R.createElement,
        { Icon } = require(81011),
        { FH } = require(2022);
      const api = (path, init) => FH("/api/modules/policy/" + path, init);
      const send = (path, method, value) =>
        api(path, {
          method,
          ...(value === undefined ? {} : { body: JSON.stringify(value) }),
        });
      const text = (value) =>
        value == null || value === ""
          ? "—"
          : typeof value === "object"
            ? JSON.stringify(value)
            : String(value);
      const norm = (value) =>
        String(value ?? "")
          .toLocaleLowerCase("tr-TR")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/ı/g, "i");
      const date = (value) => {
        const dt = new Date(value);
        return value && Number.isFinite(+dt)
          ? dt.toLocaleString("tr-TR", {
              dateStyle: "short",
              timeStyle: "short",
            })
          : "—";
      };
      function Btn({
        label,
        icon,
        tone,
        onClick,
        disabled = false,
        type = "button",
        mini = false,
        ...props
      }) {
        return h(
          "button",
          {
            ...props,
            type,
            onClick,
            disabled,
            className: "pm-button pr-btn" + (mini ? " pr-icon" : ""),
            "data-tone": tone,
            "aria-label": mini ? label : props["aria-label"],
            title: mini ? label : undefined,
          },
          icon && h(Icon, { name: icon, size: mini ? 17 : 16 }),
          !mini && label,
        );
      }
      function Search({ value, onChange, label }) {
        return h(
          "label",
          { className: "pr-search" },
          h(Icon, { name: "search", size: 17 }),
          h("input", {
            type: "search",
            "aria-label": label,
            placeholder: label,
            value,
            onChange: (e) => onChange(e.target.value),
          }),
        );
      }
      function Header({ title, description, icon, children }) {
        return h(
          "header",
          { className: "pm-page-head" },
          h(Icon, { name: icon, size: 24 }),
          h(
            "div",
            { className: "pm-heading-copy" },
            h("h1", null, title),
            h("p", null, description),
          ),
          children && h("div", { className: "pm-page-actions" }, children),
        );
      }
      function Msg({ children, kind = "error", retry }) {
        return children
          ? h(
              "div",
              {
                className: "pr-message pr-" + kind,
                role: kind === "error" ? "alert" : "status",
              },
              h("span", null, children),
              retry && h(Btn, { label: "Yeniden dene", onClick: retry }),
            )
          : null;
      }
      function Modal({ title, busy = false, onClose, children, wide = false }) {
        const ref = R.useRef(null);
        R.useEffect(() => {
          const d = ref.current,
            f = document.activeElement;
          d.showModal();
          return () => {
            if (d.open) d.close();
            if (f?.isConnected) f.focus({ preventScroll: true });
          };
        }, []);
        return h(
          "dialog",
          {
            className: "pr-modal" + (wide ? " pr-wide" : ""),
            ref,
            "aria-labelledby": "pr-modal-title",
            onCancel: (e) => {
              e.preventDefault();
              if (!busy) onClose();
            },
          },
          h(
            "div",
            { className: "pr-modal-head" },
            h("h2", { id: "pr-modal-title" }, title),
            h(Btn, {
              icon: "x",
              label: "Pencereyi kapat",
              mini: true,
              onClick: onClose,
              disabled: busy,
            }),
          ),
          children,
        );
      }
      function Pager({ page, total, setPage, count }) {
        return h(
          "div",
          { className: "pr-pager" },
          h("span", null, count + " kayıt"),
          total > 1 &&
            h(
              "div",
              null,
              h(Btn, {
                icon: "chevron-left",
                mini: true,
                label: "Önceki sayfa",
                disabled: page <= 1,
                onClick: () => setPage(page - 1),
              }),
              h("span", null, page + " / " + total),
              h(Btn, {
                icon: "chevron-right",
                mini: true,
                label: "Sonraki sayfa",
                disabled: page >= total,
                onClick: () => setPage(page + 1),
              }),
            ),
        );
      }
      function Values({ rows }) {
        return h(
          "dl",
          { className: "pr-values" },
          rows.map(([k, v]) =>
            h("div", { key: k }, h("dt", null, k), h("dd", null, text(v))),
          ),
        );
      }
      function useWrite() {
        const ref = R.useRef(false),
          [busy, setBusy] = R.useState(false),
          [error, setError] = R.useState("");
        async function run(action) {
          if (ref.current) return;
          ref.current = true;
          setBusy(true);
          setError("");
          try {
            await action();
          } catch (e) {
            setError(e.message);
          } finally {
            ref.current = false;
            setBusy(false);
          }
        }
        return { busy, error, run };
      }
      module.exports = {
        R,
        h,
        Icon,
        api,
        send,
        text,
        norm,
        date,
        Btn,
        Search,
        Header,
        Msg,
        Modal,
        Pager,
        Values,
        useWrite,
      };
    },
    2272: (module, exports, require) => {
      "use strict";
      require.r(exports);
      require.d(exports, { default: () => Rules });
      const { canAssignPolicy } = require(81011);
      const {
        R,
        h,
        Icon,
        api,
        send,
        text,
        norm,
        date,
        Btn,
        Search,
        Header,
        Msg,
        Modal,
        Pager,
        Values,
        useWrite,
      } = require(72100);
      const { useState, useEffect, useRef } = R,
        root = "policy/policies/",
        all = "?paginate=false";
      const categories = [
        ["all", "Tümü"],
        ["cis", "CIS"],
        ["other", "Diğer"],
      ];
      const sorted = (rows) =>
        [...rows].sort((a, b) =>
          a.name.localeCompare(b.name, "tr", { numeric: true }),
        );
      const cat = (p, key) => key === "all" || !!p.is_cis === (key === "cis");
      const fullName = (u) =>
        [u.first_name, u.last_name].filter(Boolean).join(" ") || u.username;
      function Check({
        label,
        secondary,
        selected = false,
        mixed = false,
        onChange,
        disabled = false,
      }) {
        return h(
          "label",
          { className: "pr-check" },
          h("input", {
            type: "checkbox",
            checked: selected,
            disabled,
            ref: (e) => {
              if (e) e.indeterminate = mixed;
            },
            onChange: (e) => onChange(e.target.checked),
          }),
          h("span", null, label, secondary && h("small", null, secondary)),
        );
      }
      function parameterKind(value) {
        return Array.isArray(value)
          ? "array"
          : value === null
            ? "null"
            : typeof value;
      }
      function parseParameter(kind, input) {
        if (kind === "string" || kind === "undefined") return input;
        if (kind === "boolean") {
          if (input !== "true" && input !== "false")
            throw Error("Evet veya Hayır seçin.");
          return input === "true";
        }
        if (kind === "number") {
          const value = Number(input);
          if (!input.trim() || !Number.isFinite(value))
            throw Error("Geçerli bir sayı girin.");
          return value;
        }
        let parsed;
        try {
          parsed = JSON.parse(input);
        } catch {
          throw Error("Geçerli bir JSON değeri girin.");
        }
        if (kind !== "null" && parameterKind(parsed) !== kind)
          throw Error(
            kind === "array" ? "JSON dizisi girin." : "JSON nesnesi girin.",
          );
        return parsed;
      }
      function ParameterField({ name, kind, value, changed, onChange }) {
        const props = {
          name: "param-" + name,
          id: "pr-param-" + name,
          onChange: (e) => onChange(e.target.value),
        };
        const current =
          changed !== undefined
            ? changed
            : value === undefined
              ? ""
              : typeof value === "string"
                ? value
                : JSON.stringify(value, null, 2);
        if (kind === "boolean")
          return h(
            "label",
            { key: name },
            name,
            h(
              "select",
              { ...props, value: current },
              h("option", { value: "", disabled: true }, "Seçin"),
              h("option", { value: "true" }, "Evet"),
              h("option", { value: "false" }, "Hayır"),
            ),
          );
        if (["array", "object", "null"].includes(kind))
          return h(
            "label",
            { key: name },
            name,
            h("textarea", {
              ...props,
              rows: 3,
              value: current,
              placeholder:
                kind === "array"
                  ? '["değer"]'
                  : kind === "object"
                    ? '{"alan": "değer"}'
                    : "null",
              spellCheck: false,
            }),
            h(
              "small",
              { className: "pr-muted" },
              kind === "array"
                ? "JSON dizisi"
                : kind === "object"
                  ? "JSON nesnesi"
                  : "JSON değeri",
            ),
          );
        return h(
          "label",
          { key: name },
          name,
          h("input", {
            ...props,
            value: current,
            type: kind === "number" ? "number" : "text",
            step: kind === "number" ? "any" : undefined,
          }),
        );
      }

      function RuleForm({ model, types, onClose, updated }) {
        const [form, F] = useState(() => ({
          name: model?.name || "",
          description: model?.description || "",
          policy_type: model?.policy_type ?? "",
          parameters: { ...model?.parameters },
        }));
        const [raw, editRaw] = useState({});
        const { busy, error, run } = useWrite(),
          type = types.find((t) => String(t.id) === String(form.policy_type));
        const params = Array.from(
          new Set([
            ...Object.keys(type?.parameters || {}),
            ...Object.keys(form.parameters),
          ]),
        );
        function set(k, v) {
          F((old) => ({ ...old, [k]: v }));
        }
        function kindFor(k) {
          return parameterKind(
            Object.hasOwn(form.parameters, k)
              ? form.parameters[k]
              : type?.parameters?.[k],
          );
        }
        function submit(e) {
          e.preventDefault();
          if (!type || !form.name.trim()) return;
          run(async () => {
            const parameters = { ...form.parameters };
            for (const [key, input] of Object.entries(raw)) {
              try {
                parameters[key] = parseParameter(kindFor(key), input);
              } catch (e) {
                document.getElementById("pr-param-" + key)?.focus();
                throw Error(key + " alanı: " + e.message);
              }
            }
            const data = await send(
              root + (model ? model.id + "/" : ""),
              model ? "PUT" : "POST",
              {
                name: form.name.trim(),
                description: form.description,
                policy_type: type.id,
                parameters,
              },
            );
            updated(data);
          });
        }
        return h(
          Modal,
          {
            title: model ? "Politikayı düzenle" : "Yeni politika",
            busy,
            onClose,
          },
          h(
            "form",
            { onSubmit: submit },
            h(
              "div",
              { className: "pr-scroll pr-fields" },
              h(
                "label",
                null,
                "Politika adı",
                h("input", {
                  name: "name",
                  value: form.name,
                  maxLength: 255,
                  required: true,
                  onChange: (e) => set("name", e.target.value),
                }),
              ),
              h(
                "label",
                null,
                "Açıklama",
                h("textarea", {
                  name: "description",
                  rows: 2,
                  value: form.description,
                  onChange: (e) => set("description", e.target.value),
                }),
              ),
              h(
                "label",
                null,
                "Politika türü",
                h(
                  "select",
                  {
                    name: "policy_type",
                    required: true,
                    value: form.policy_type,
                    onChange: (e) => {
                      editRaw({});
                      F((old) => ({
                        ...old,
                        policy_type: e.target.value,
                        parameters: {},
                      }));
                    },
                  },
                  h("option", { value: "", disabled: true }, "Tür seçin"),
                  types.map((t) =>
                    h("option", { key: t.id, value: t.id }, t.name),
                  ),
                ),
              ),
              type?.description &&
                h("p", { className: "pr-muted" }, type.description),
              params.length > 0 &&
                h(
                  "fieldset",
                  { className: "pr-fields" },
                  h("legend", null, "Parametreler"),
                  params.map((k) =>
                    h(ParameterField, {
                      key: k,
                      name: k,
                      kind: kindFor(k),
                      value: form.parameters[k],
                      changed: raw[k],
                      onChange: (v) => editRaw((old) => ({ ...old, [k]: v })),
                    }),
                  ),
                ),
            ),
            h(Msg, null, error),
            h(
              "div",
              { className: "pr-foot" },
              h(Btn, { label: "Vazgeç", onClick: onClose, disabled: busy }),
              h(Btn, {
                label: busy ? "Kaydediliyor…" : "Kaydet",
                icon: "check",
                tone: "primary",
                type: "submit",
                disabled: busy,
              }),
            ),
          ),
        );
      }
      function Assignment({ users, policies, onClose, done }) {
        const [targets, setTargets] = useState([]),
          [overrides, setOverrides] = useState({}),
          [targetSearch, TS] = useState(""),
          [policySearch, PS] = useState(""),
          [scope, SS] = useState("users"),
          [phase, setPhase] = useState("edit");
        const { busy, error, run } = useWrite(),
          progress = useRef({ users: new Set(), pairs: new Set() });
        const selectedUsers = users.filter((u) => targets.includes(u.id));
        const base = new Set(selectedUsers.flatMap((u) => (u.policies || []).map(String)));
        const selected = policies.filter(
          (p) => canAssignPolicy(p, base) && (overrides[p.id] ?? base.has(String(p.id))),
        );
        const picked = new Set(selected.map((p) => p.id));
        const orgs = new Map(),
          groups = new Map();
        for (const u of users)
          for (const g of u.groups || []) {
            if (!groups.has(g.id))
              groups.set(g.id, { id: g.id, name: g.name, members: new Set() });
            groups.get(g.id).members.add(u.id);
            if (g.organization != null) {
              if (!orgs.has(g.organization))
                orgs.set(g.organization, {
                  id: g.organization,
                  name: g.organization_name,
                  members: new Set(),
                });
              orgs.get(g.organization).members.add(u.id);
            }
          }
        function toggle(ids, checked) {
          setTargets((old) => {
            const next = new Set(old);
            for (const id of ids) {
              if (checked) next.add(id);
              else next.delete(id);
            }
            return [...next];
          });
        }
        function toggleP(ids, checked) {
          setOverrides((old) => ({
            ...old,
            ...Object.fromEntries(ids.map((id) => [id, checked])),
          }));
        }
        const targetRows =
          scope === "users"
            ? users.map((u) => ({
                id: u.id,
                name: fullName(u),
                hint: u.username,
                members: [u.id],
              }))
            : Array.from(
                (scope === "groups" ? groups : orgs).values(),
                (item) => ({
                  ...item,
                  members: [...item.members],
                  hint: item.members.size + " kullanıcı",
                }),
              );
        const cis = policies.filter((p) => p.is_cis && canAssignPolicy(p, base));
        const visiblePolicies = policies.filter((p) =>
          norm(p.name).includes(norm(policySearch)),
        );
        function apply() {
          run(async () => {
            for (const u of selectedUsers) {
              const existing = new Set((u.policies || []).map(String));
              const ids = selected.filter(p => canAssignPolicy(p, existing)).map(p => p.id);
              if (!progress.current.users.has(u.id)) {
                await send("user/users/" + u.id + "/", "PATCH", {
                  policies: ids,
                });
                progress.current.users.add(u.id);
              }
              for (const p of selected) {
                if (p.agent_supported === false) continue;
                const key = u.id + "/" + p.id;
                if (progress.current.pairs.has(key)) continue;
                await send("policy/policy_assignments/", "POST", {
                  policy_id: p.id,
                  assigned_to_id: u.id,
                });
                progress.current.pairs.add(key);
              }
            }
            done();
          });
        }
        const review = phase === "review",
          started = progress.current.users.size > 0;
        return h(
          Modal,
          {
            title: review ? "Atamayı onayla" : "Kullanıcılara politika ata",
            wide: true,
            busy,
            onClose,
          },
          h(
            "div",
            { className: "pr-scroll" },
            review
              ? h(
                  "div",
                  { className: "pr-review" },
                  h(
                    "p",
                    null,
                    selected.length
                      ? "Seçilen kullanıcıların politika listesi aşağıdaki kurallarla değiştirilecek."
                      : "Seçilen kullanıcıların tüm politika atamaları kaldırılacak.",
                  ),
                  h(Values, {
                    rows: [
                      ["Kullanıcılar", selectedUsers.map(fullName).join(", ")],
                      [
                        "Politikalar",
                        selected.map((p) => p.name).join(", ") || "Seçim yok",
                      ],
                    ],
                  }),
                )
              : h(
                  "div",
                  { className: "pr-assign" },
                  h(
                    "section",
                    null,
                    h("h3", null, "Hedef seçimi"),
                    h(
                      "label",
                      { className: "pr-field" },
                      "Hedef türü",
                      h(
                        "select",
                        {
                          name: "target-type",
                          value: scope,
                          onChange: (e) => {
                            SS(e.target.value);
                            TS("");
                          },
                        },
                        [
                          ["users", "Kullanıcılar"],
                          ["groups", "Gruplar"],
                          ["orgs", "Kuruluşlar"],
                        ].map(([v, l]) => h("option", { key: v, value: v }, l)),
                      ),
                    ),
                    h(Search, {
                      label: "Hedef ara",
                      value: targetSearch,
                      onChange: TS,
                    }),
                    h(
                      "div",
                      { className: "pr-picks" },
                      targetRows
                        .filter((row) =>
                          norm(row.name + " " + row.hint).includes(
                            norm(targetSearch),
                          ),
                        )
                        .map((row) =>
                          h(Check, {
                            key: row.id,
                            label: row.name,
                            secondary: row.hint,
                            selected: row.members.every((id) =>
                              targets.includes(id),
                            ),
                            mixed:
                              row.members.some((id) => targets.includes(id)) &&
                              !row.members.every((id) => targets.includes(id)),
                            onChange: (on) => toggle(row.members, on),
                          }),
                        ),
                      !targetRows.filter((row) =>
                        norm(row.name + " " + row.hint).includes(
                          norm(targetSearch),
                        ),
                      ).length &&
                        h("p", { className: "pr-empty" }, "Eşleşen hedef yok."),
                    ),
                  ),
                  h(
                    "section",
                    null,
                    h("h3", null, "Politika seçimi"),
                    h(Search, {
                      label: "Atanacak politika ara",
                      value: policySearch,
                      onChange: PS,
                    }),
                    cis.length > 0 &&
                      h(Check, {
                        label: "Tüm CIS politikaları",
                        selected: cis.every((p) => picked.has(p.id)),
                        mixed:
                          cis.some((p) => picked.has(p.id)) &&
                          !cis.every((p) => picked.has(p.id)),
                        onChange: (on) =>
                          toggleP(
                            cis.map((p) => p.id),
                            on,
                          ),
                      }),
                    h(
                      "div",
                      { className: "pr-picks" },
                      visiblePolicies.map((p) =>
                        h(Check, {
                          key: p.id,
                          label: p.name,
                          secondary: p.agent_supported === false ? "Bu ajan sürümü desteklemiyor." : p.is_cis ? "CIS" : "Diğer",
                          disabled: !canAssignPolicy(p, base),
                          selected: picked.has(p.id),
                          onChange: (on) => toggleP([p.id], on),
                        }),
                      ),
                      !visiblePolicies.length &&
                        h(
                          "p",
                          { className: "pr-empty" },
                          "Eşleşen politika yok.",
                        ),
                    ),
                  ),
                ),
          ),
          h(
            Msg,
            null,
            error &&
              (started
                ? "Bazı atamalar kaydedildi. Kalan işlemler için yeniden deneyin. "
                : "") + error,
          ),
          h(
            "div",
            { className: "pr-foot" },
            h(
              "span",
              null,
              targets.length + " kullanıcı · " + selected.length + " politika",
            ),
            h(Btn, {
              label: review && !started ? "Geri" : "Vazgeç",
              onClick: review && !started ? () => setPhase("edit") : onClose,
              disabled: busy,
            }),
            h(Btn, {
              label: busy
                ? "Kaydediliyor…"
                : review
                  ? started
                    ? "Kalan işlemleri tamamla"
                    : "Atamayı kaydet"
                  : "Atamayı incele",
              tone: "primary",
              onClick: review ? apply : () => setPhase("review"),
              disabled: busy || !targets.length,
            }),
          ),
        );
      }
      async function readAll(path, signal) {
        let search = all;
        const items = [],
          seen = new Set();
        while (search !== null) {
          if (seen.has(search))
            throw Error("Sonraki katalog sayfası yüklenemedi.");
          seen.add(search);
          const response = await api(path + search, { signal });
          if (Array.isArray(response)) return items.concat(response);
          if (!Array.isArray(response?.results))
            throw Error("Kayıt listesi yüklenemedi.");
          items.push(...response.results);
          search = response.next
            ? new URL(response.next, location.origin).search
            : null;
        }
        return items;
      }
      function Rules() {
        const [data, store] = useState(null),
          [problem, P] = useState(""),
          [query, Q] = useState(""),
          [category, C] = useState("all"),
          [page, S] = useState(1),
          [active, A] = useState(null),
          [message, M] = useState(""),
          [retry, refresh] = useState(0);
        const removal = useWrite(),
          router = require(9099).useRouter();
        useEffect(() => {
          if (router.isReady) {
            Q(typeof router.query.q === "string" ? router.query.q : "");
            S(1);
          }
        }, [router.isReady, router.query.q]);
        useEffect(() => {
          let mounted = true;
          const ctl = new AbortController();
          P("");
          Promise.all(
            [root, "policy/policy_types/", "user/users/"].map((p) =>
              readAll(p, ctl.signal),
            ),
          )
            .then(([rules, types, users]) => {
              if (mounted) store({ rules: sorted(rules), types, users });
            })
            .catch((e) => {
              if (mounted) P(e.message);
            });
          return () => {
            mounted = false;
            ctl.abort();
          };
        }, [retry]);
        const rules = data?.rules || [],
          match = rules.filter(
            (p) =>
              cat(p, category) &&
              norm(
                [p.name, p.description, p.policy_type_name].join(" "),
              ).includes(norm(query)),
          ),
          pages = Math.max(1, Math.ceil(match.length / 10)),
          current = Math.min(page, pages);
        const change = (fn, value) => {
          fn(value);
          S(1);
        };
        const open = (mode, p) => {
          M("");
          A({ mode, p });
        };
        const finished = (v) => {
          const edit = active.mode === "edit";
          store((d) => ({
            ...d,
            rules: sorted([...d.rules.filter((p) => p.id !== v.id), v]),
          }));
          A(null);
          M(edit ? "Politika güncellendi." : "Politika oluşturuldu.");
        };
        const p = active?.p;
        return h(
          "div",
          { className: "policy-module pcy-page pr-page pr-rules" },
          h(
            Header,
            {
              title: "Politikalar",
              description:
                "Sistem kurallarını düzenleyin ve kullanıcılara atayın.",
              icon: "policies",
            },
            h(Btn, {
              label: "Kullanıcılara ata",
              icon: "users-round",
              disabled: !data,
              onClick: () => open("assign"),
            }),
            h(Btn, {
              label: "Politika ekle",
              icon: "plus",
              tone: "primary",
              disabled: !data,
              onClick: () => open("add"),
            }),
          ),
          h(Msg, { retry: () => refresh((n) => n + 1) }, problem),
          h(Msg, { kind: "success" }, message),
          h(
            "section",
            { className: "pr-panel", "aria-labelledby": "pr-catalog" },
            h(
              "div",
              { className: "pr-panel-head" },
              h("h2", { id: "pr-catalog" }, "Politika kataloğu"),
              h(Search, {
                label: "Politika ara",
                value: query,
                onChange: (v) => change(Q, v),
              }),
            ),
            h(
              "div",
              {
                className: "pr-filters",
                role: "group",
                "aria-label": "Politika kategorisi",
              },
              categories.map(([k, label]) =>
                h(
                  "button",
                  {
                    type: "button",
                    key: k,
                    "aria-pressed": category === k,
                    onClick: () => change(C, k),
                  },
                  label,
                  h("span", null, rules.filter((p) => cat(p, k)).length),
                ),
              ),
            ),
            h(
              "div",
              { className: "pr-table-wrap" },
              h(
                "table",
                {
                  className: "pr-rule-table",
                  "aria-label": "Politika kataloğu",
                },
                h(
                  "thead",
                  null,
                  h(
                    "tr",
                    null,
                    [
                      "Politika",
                      "Kategori",
                      "Parametre",
                      "Oluşturulma",
                      "İşlemler",
                    ].map((k) => h("th", { key: k, scope: "col" }, k)),
                  ),
                ),
                h(
                  "tbody",
                  null,
                  match
                    .slice((current - 1) * 10, current * 10)
                    .map((row) =>
                      h(
                        "tr",
                        { key: row.id },
                        h(
                          "td",
                          null,
                          h(
                            "button",
                            {
                              type: "button",
                              className: "pr-link",
                              onClick: () => open("details", row),
                            },
                            row.name,
                          ),
                          h(
                            "small",
                            null,
                            row.description || row.policy_type_name,
                          ),
                        ),
                        h(
                          "td",
                          null,
                          h(
                            "span",
                            {
                              className:
                                "pr-tag" + (row.is_cis ? " pr-cis" : ""),
                            },
                            row.is_cis ? "CIS" : "Diğer",
                          ),
                        ),
                        h("td", null, Object.keys(row.parameters || {}).length),
                        h(
                          "td",
                          null,
                          date(row.created_at).split(" ")[0].replace(/,$/, ""),
                        ),
                        h(
                          "td",
                          null,
                          h(
                            "div",
                            { className: "pr-actions" },
                            h(Btn, {
                              label: row.name + " politikasını düzenle",
                              icon: "pencil",
                              mini: true,
                              onClick: () => open("edit", row),
                            }),
                            h(Btn, {
                              label: row.name + " politikasını sil",
                              icon: "trash-2",
                              mini: true,
                              onClick: () => open("delete", row),
                            }),
                          ),
                        ),
                      ),
                    ),
                ),
              ),
            ),
            !match.length &&
              h(
                "p",
                { className: "pr-empty", role: "status" },
                data
                  ? "Eşleşen politika yok."
                  : problem
                    ? "Katalog yüklenemedi."
                    : "Politikalar yükleniyor…",
              ),
            h(Pager, {
              page: current,
              total: pages,
              count: match.length,
              setPage: S,
            }),
          ),
          active &&
            ["add", "edit"].includes(active.mode) &&
            h(RuleForm, {
              model: p,
              types: data.types,
              onClose: () => A(null),
              updated: finished,
            }),
          active?.mode === "assign" &&
            h(Assignment, {
              users: data.users,
              policies: rules,
              onClose: () => {
                A(null);
                refresh((n) => n + 1);
              },
              done: () => {
                A(null);
                M("Kullanıcıların politika atamaları kaydedildi.");
                refresh((n) => n + 1);
              },
            }),
          active?.mode === "details" &&
            h(
              Modal,
              { title: p.name, onClose: () => A(null) },
              h(
                "div",
                { className: "pr-scroll" },
                h(Values, {
                  rows: [
                    ["Açıklama", p.description],
                    ["Politika türü", p.policy_type_name],
                    ["Kategori", p.is_cis ? "CIS" : "Diğer"],
                    ["Oluşturulma", date(p.created_at)],
                  ],
                }),
                h("h3", null, "Parametreler"),
                Object.keys(p.parameters || {}).length
                  ? h(Values, { rows: Object.entries(p.parameters) })
                  : h(
                      "p",
                      { className: "pr-muted" },
                      "Bu politikanın parametresi yok.",
                    ),
              ),
              h(
                "div",
                { className: "pr-foot" },
                h(Btn, { label: "Kapat", onClick: () => A(null) }),
                h(Btn, {
                  label: "Düzenle",
                  icon: "pencil",
                  tone: "primary",
                  onClick: () => open("edit", p),
                }),
              ),
            ),
          active?.mode === "delete" &&
            h(
              Modal,
              {
                title: "Politikayı sil",
                busy: removal.busy,
                onClose: () => A(null),
              },
              h(
                "p",
                { className: "pr-scroll" },
                "“" + p.name + "” silinecek. Bu işlem geri alınamaz.",
              ),
              h(Msg, null, removal.error),
              h(
                "div",
                { className: "pr-foot" },
                h(Btn, {
                  label: "Vazgeç",
                  onClick: () => A(null),
                  disabled: removal.busy,
                }),
                h(Btn, {
                  label: "Politikayı sil",
                  tone: "danger",
                  icon: "trash-2",
                  disabled: removal.busy,
                  onClick: () =>
                    removal.run(async () => {
                      await send(root + p.id + "/", "DELETE");
                      store((d) => ({
                        ...d,
                        rules: d.rules.filter((r) => r.id !== p.id),
                      }));
                      A(null);
                      M("Politika silindi.");
                      refresh((n) => n + 1);
                    }),
                }),
              ),
            ),
        );
      }
    },
    7133: (e, l, s) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/policy/policies",
        function () {
          return s(2272);
        },
      ]);
    },
    8557: (e, l, s) => {
      "use strict";
      s.d(l, { A: () => a });
      var t = s(7876);
      function a(e) {
        let { children: l } = e;
        return (0, t.jsx)("div", { className: "policy-module", children: l });
      }
    },
  },
  (e) => {
    (e.O(0, [407, 577, 184, 40, 122, 70, 255, 636, 593, 792], () =>
      e((e.s = 7133)),
    ),
      (_N_E = e.O()));
  },
]);
