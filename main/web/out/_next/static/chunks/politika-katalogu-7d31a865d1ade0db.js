(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([[5403], {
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
        return { busy, error, run, clear: () => setError("") };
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
      const { useState, useEffect } = R,
        root = "policy/policies/",
        all = "?paginate=false";
      const categories = [
        ["all", "Tümü"],
        ["cis", "CIS"],
        ["other", "Diğer"],
        ["assignable", "Atanabilir"],
        ["blocked", "Atanamayan"],
      ];
      const sorted = (rows) =>
        [...rows].sort((a, b) =>
          a.name.localeCompare(b.name, "tr", { numeric: true }),
        );
      const assignmentIssue = (policy) =>
        policy?.agent_supported === false
          ? "Ajan bu politika türünü desteklemiyor."
          : policy?.assignment_warning || "";
      const canAdd = (policy) => !assignmentIssue(policy);
      function cat(p, key) {
        if (key === "assignable") return canAdd(p);
        if (key === "blocked") return !canAdd(p);
        return key === "all" || !!p.is_cis === (key === "cis");
      }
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
      const sensitive = key => /^(password|password_hash|secret|token)$/i.test(key);
      function initialValues(type) {
        return Object.fromEntries(Object.entries(type?.parameters || {}).filter(([name, value]) =>
          !sensitive(name) && value !== "" && (!Array.isArray(value) || value.some(Boolean))));
      }
      function ParameterField({ name, kind, value, changed, configured, onChange }) {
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
        if (sensitive(name))
          return h("label", null, name,
            h("input", { ...props, type: "password", autoComplete: "new-password", value: changed ?? "",
              placeholder: configured ? "Değiştirmek için yeni değer girin" : "" }));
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

      const validId = value => Number.isSafeInteger(value) && value > 0;
      function validRecord(row) {
        return validId(row?.id) && typeof row.name === "string" && row.name.trim()
          && row.parameters && typeof row.parameters === "object" && !Array.isArray(row.parameters);
      }
      function RuleForm({ model, types, policies, onClose, updated }) {
        const [form, F] = useState(() => ({
          name: model?.name || "",
          description: model?.description || "",
          policy_type: model?.policy_type ?? "",
          parameters: { ...model?.parameters },
        }));
        const [raw, editRaw] = useState({});
        const { busy, error, run } = useWrite(),
          type = types.find((t) => String(t.id) === String(form.policy_type));
        const warning = assignmentIssue(type) ||
          (model && type?.id === model.policy_type ? assignmentIssue(model) : "");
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
          if (!type) return;
          run(async () => {
            if (!form.name.trim()) throw Error("Politika adını girin.");
            if (policies.some(p => p.id !== model?.id && p.name === form.name.trim())) {
              throw Error("Bu adla bir politika var. Farklı bir ad girin.");
            }
            const parameters = Object.fromEntries(Object.entries(form.parameters).filter(([k]) => !sensitive(k)));
            for (const [key, input] of Object.entries(raw)) {
              try {
                parameters[key] = parseParameter(kindFor(key), input);
              } catch (e) {
                document.getElementById("pr-param-" + key)?.focus();
                throw Error(key + " alanı: " + e.message);
              }
            }
            if (["apply_auto_lock_screen", "apply_screensaver_timeout"].includes(type.name)
                && !/^\d+$/.test(String(parameters.minute ?? ""))) {
              document.getElementById("pr-param-minute")?.focus();
              throw Error("Süreyi dakika cinsinden tam sayı olarak girin.");
            }
            const data = await send(
              root + (model ? model.id + "/" : ""),
              model ? "PUT" : "POST",
              {
                name: form.name.trim(),
                description: form.description,
                policy_type: type.id,
                ...(model?.revision ? {expected_revision: model.revision} : {}),
                parameters,
              },
            );
            if (!validRecord(data) || (model && model.id !== data.id) ||
                data.policy_type !== type.id || data.name !== form.name.trim()) {
              throw Error("Kayıt doğrulanamadı. Kataloğu yenileyip kontrol edin.");
            }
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
              warning && h("p", { role: "status" }, warning),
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
                      const id = e.target.value;
                      const next = types.find(item => String(item.id) === id);
                      editRaw({});
                      F(old => ({
                        ...old,
                        policy_type: id,
                        parameters: String(model?.policy_type) === id ? {...model.parameters} : initialValues(next),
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
                      configured: model?.policy_type === type.id && model?.configured_parameters?.includes(k),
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
      function Assignment({ policies, onClose, done }) {
        const [directory, setDirectory] = useState(null),
          [loadError, setLoadError] = useState(""),
          [revision, reload] = useState(0),
          [targets, setTargets] = useState({ users: [], groups: [], organizations: [] }),
          [scope, setScope] = useState("users"),
          [overrides, setOverrides] = useState({}),
          [targetSearch, setTargetSearch] = useState(""),
          [policySearch, setPolicySearch] = useState(""),
          [review, setReview] = useState(false);
        const { busy, error, run } = useWrite();
        useEffect(() => {
          const controller = new AbortController();
          setLoadError("");
          api("policy/targets/", { signal: controller.signal }).then((result) => {
            if (controller.signal.aborted) return;
            for (const scope in scopes) {
              const group = result?.[scope];
              if (!Array.isArray(group) || new Set(group.map(row => row?.id)).size !== group.length ||
                  !group.every(row => validId(row?.id) && typeof titleOf(row) === "string" &&
                    Array.isArray(row.policies) && row.policies.every(validId) &&
                    (row.effective_policies === undefined ||
                      (Array.isArray(row.effective_policies) && row.effective_policies.every(validId))))) {
                throw Error("Atama hedefleri yüklenemedi.");
              }
            }
            setDirectory(result);
          }).catch((failure) => {
            if (!controller.signal.aborted) setLoadError(failure.message);
          });
          return () => controller.abort();
        }, [revision]);
        const scopes = { users: "Kullanıcılar", groups: "Gruplar", organizations: "Kuruluşlar" };
        const titleOf = (row) => row.name || row.username;
        const hintOf = (kind, row) => kind === "users" ? row.username
          : [kind === "groups" && row.organization_name, row.user_count + " kullanıcı"].filter(Boolean).join(" · ");
        const chosen = Object.entries(targets).flatMap(([kind, ids]) =>
          (directory?.[kind] || []).filter(row => ids.includes(row.id)));
        const counts = new Map(), inherited = new Set();
        for (const row of chosen) {
          const direct = new Set(row.policies || []);
          for (const id of direct) counts.set(id, (counts.get(id) || 0) + 1);
          for (const id of row.effective_policies || []) if (!direct.has(id)) inherited.add(id);
        }
        const existingCount = id => counts.get(id) || 0;
        const editable = policy => canAdd(policy) || existingCount(policy.id) > 0;
        const checked = id => overrides[id] ?? (chosen.length > 0 && existingCount(id) === chosen.length);
        const mixed = id => overrides[id] == null && existingCount(id) > 0 && existingCount(id) < chosen.length;
        const added = policies.filter(p => overrides[p.id] === true && existingCount(p.id) < chosen.length && canAdd(p));
        const removed = policies.filter(p => overrides[p.id] === false && existingCount(p.id) > 0);
        const changed = added.length + removed.length;
        const cis = policies.filter(p => p.is_cis && canAdd(p));
        const rows = (directory?.[scope] || []).filter(row =>
          norm(titleOf(row) + " " + hintOf(scope, row)).includes(norm(targetSearch.trim())));
        const visible = policies.filter(p =>
          norm([p.name, p.description, p.policy_type_name].join(" ")).includes(norm(policySearch.trim())));
        function changeTarget(id, on) {
          if (!on && chosen.length === 1) setOverrides({});
          setTargets(old => ({ ...old, [scope]: on ? [...old[scope], id] : old[scope].filter(value => value !== id) }));
        }
        function changePolicies(items, on) {
          setOverrides(old => {
            const next = { ...old };
            for (const policy of items) {
              if (!canAdd(policy) && on) {
                delete next[policy.id];
              } else {
                next[policy.id] = on;
              }
            }
            return next;
          });
        }
        function apply() {
          run(async () => {
            const changes = [...added, ...removed];
            const expected = key => Object.fromEntries(Object.entries(targets).map(([kind, ids]) => [
              kind, Object.fromEntries(directory[kind].filter(row => ids.includes(row.id))
                .map(row => [row.id, row[key]])),
            ]));
            const result = await send("policy/targets/", "PATCH", {
              targets, add: added.map(p => p.id), remove: removed.map(p => p.id),
              expected_targets: expected("revision"),
              expected_policies: expected("policies"),
              expected_revisions: Object.fromEntries(changes.map(p => [p.id, p.revision])),
            });
            if (!Number.isSafeInteger(result?.updated) || result.updated < 0 || result.updated > chosen.length) {
              throw Error("Atama sonucu doğrulanamadı. Güncel listeyi kontrol edin.");
            }
            done();
          });
        }
        const names = list => list.map(row => row.name).join(", ");
        return h(Modal, { title: review ? "Atamayı onayla" : "Politika ata", wide: true, busy, onClose },
          h("div", { className: "pr-scroll" },
            loadError && h(Msg, { retry: () => reload(n => n + 1) }, loadError),
            !directory && !loadError && h("p", { role: "status" }, "Hedefler yükleniyor…"),
            directory && (review ? h("div", { className: "pr-review" }, h(Values, { rows: [
              ...Object.entries(scopes).filter(([key]) => targets[key].length).map(([key, label]) => [
                label, directory[key].filter(row => targets[key].includes(row.id)).map(row =>
                  key === "users" && row.username !== titleOf(row) ? titleOf(row) + " (" + row.username + ")"
                  : key === "groups" && row.organization_name ? titleOf(row) + " (" + row.organization_name + ")" : titleOf(row)).join(", "),
              ]),
              ...(added.length ? [["Eklenecek politikalar", names(added)]] : []),
              ...(removed.length ? [["Kaldırılacak politikalar", names(removed)]] : []),
            ] })) : h("div", { className: "pr-assign" },
              h("section", null, h("h3", null, "Hedef seçimi"),
                h("label", { className: "pr-field" }, "Hedef türü",
                  h("select", { name: "target-type", value: scope, onChange: e => { setScope(e.target.value); setTargetSearch(""); } },
                    Object.entries(scopes).map(([key, label]) => h("option", { key, value: key }, label)))),
                h(Search, { label: "Hedef ara", value: targetSearch, onChange: setTargetSearch }),
                h("div", { className: "pr-picks" }, rows.map(row => h(Check, {
                  key: row.id, label: titleOf(row), secondary: hintOf(scope, row),
                  selected: targets[scope].includes(row.id), onChange: on => changeTarget(row.id, on),
                })), !rows.length && h("p", { className: "pr-empty" }, "Eşleşen hedef yok."))),
              h("section", null, h("h3", null, "Politikalar"),
                h(Search, { label: "Politika ara", value: policySearch, onChange: setPolicySearch }),
                h(Check, {
                  label: "Tüm CIS politikaları", disabled: !chosen.length || !cis.length,
                  selected: cis.length > 0 && cis.every(p => checked(p.id)),
                  mixed: cis.some(p => checked(p.id) || mixed(p.id)) && !cis.every(p => checked(p.id)),
                  onChange: on => changePolicies(cis, on),
                }),
                h("div", { className: "pr-picks" }, visible.map(p => h(Check, {
                  key: p.id, label: p.name,
                  secondary: [assignmentIssue(p) || (p.is_cis ? "CIS" : "Diğer"),
                    inherited.has(p.id) && "Grup veya kuruluş üzerinden geçerli"].filter(Boolean).join(" · "),
                  disabled: !chosen.length || !editable(p), selected: checked(p.id), mixed: mixed(p.id),
                  onChange: on => changePolicies([p], !canAdd(p) && mixed(p.id) ? false : on),
                })), !visible.length && h("p", { className: "pr-empty" }, "Eşleşen politika yok.")))))),
          h(Msg, null, error),
          h("div", { className: "pr-foot" }, h("span", null, chosen.length + " hedef · " + changed + " değişiklik"),
            h(Btn, { label: review ? "Geri" : "Vazgeç", onClick: review ? () => setReview(false) : onClose, disabled: busy }),
            h(Btn, { label: busy ? "Kaydediliyor…" : review ? "Atamayı kaydet" : "Atamayı incele",
              tone: "primary", onClick: review ? apply : () => setReview(true), disabled: busy || !chosen.length || !changed })));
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
          if (Array.isArray(response)) {
            items.push(...response);
            break;
          }
          if (!Array.isArray(response?.results))
            throw Error("Kayıt listesi yüklenemedi.");
          items.push(...response.results);
          if (!response.next && response.count != null && response.count !== items.length)
            throw Error("Katalog eksik yüklendi. Yeniden deneyin.");
          search = response.next
            ? new URL(response.next, location.origin).search
            : null;
        }
        if (!items.every(row => validRecord(row) && (path !== root || validId(row.policy_type))) ||
            new Set(items.map(row => row.id)).size !== items.length)
          throw Error("Katalog kayıtları doğrulanamadı.");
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
            C("all");
            S(1);
          }
        }, [router.isReady, router.query.q]);
        useEffect(() => {
          let mounted = true;
          const ctl = new AbortController();
          P("");
          Promise.all(
            [root, "policy/policy_types/"].map((p) =>
              readAll(p, ctl.signal),
            ),
          )
            .then(([rules, types]) => {
              if (mounted) store({ rules: sorted(rules), types });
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
              ).includes(norm(query.trim())),
          ),
          pages = Math.max(1, Math.ceil(match.length / 10)),
          current = Math.min(page, pages);
        const change = (fn, value) => {
          fn(value);
          S(1);
        };
        const open = (mode, p) => {
          M("");
          removal.clear();
          A({ mode, p });
        };
        const dismiss = () => {
          A(null);
          refresh(n => n + 1);
        };
        const finished = (v) => {
          const edit = active.mode === "edit";
          store((d) => ({
            ...d,
            rules: sorted([...d.rules.filter((p) => p.id !== v.id), v]),
          }));
          const next = sorted([...rules.filter(item => item.id !== v.id), v]);
          const filtered = next.filter(item => cat(item, category) &&
            norm([item.name, item.description, item.policy_type_name].join(" ")).includes(norm(query.trim())));
          const index = filtered.findIndex(item => item.id === v.id);
          if (index < 0) {
            C("all");
            Q("");
            S(1 + Math.floor(next.findIndex(item => item.id === v.id) / 10));
          } else {
            S(1 + Math.floor(index / 10));
          }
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
                "Sistem kuralları ve politika atamaları.",
              icon: "policies",
            },
            h(Btn, {
              label: "Politika ata",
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
                          !canAdd(row) && h("small", { className: "pr-warning" }, assignmentIssue(row)),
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
              policies: rules,
              onClose: dismiss,
              updated: finished,
            }),
          active?.mode === "assign" &&
            h(Assignment, {
              policies: rules,
              onClose: dismiss,
              done: () => {
                A(null);
                M("Politika atamaları kaydedildi.");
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
                !canAdd(p) && h("p", { role: "status" }, assignmentIssue(p)),
                h("h3", null, "Parametreler"),
                Object.keys(p.parameters || {}).length
                  ? h(Values, { rows: Object.entries(p.parameters).map(([key, value]) =>
                      [key, sensitive(key) ? (p.configured_parameters?.includes(key) ? "Kayıtlı" : "—") : value]) })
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
                onClose: dismiss,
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
                  onClick: dismiss,
                  disabled: removal.busy,
                }),
                h(Btn, {
                  label: "Politikayı sil",
                  tone: "danger",
                  icon: "trash-2",
                  disabled: removal.busy,
                  onClick: () =>
                    removal.run(async () => {
                      await send(root + p.id + "/", "DELETE", { expected_revision: p.revision });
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
  }]);
