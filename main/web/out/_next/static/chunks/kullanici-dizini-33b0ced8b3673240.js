(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([[5402], {
    931171: (module, exports, require) => {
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
        const response = await window.fetch(base + path, options).catch(() => {
          throw new Error("Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.");
        });
        if (!response.ok) {
          const body = await response.json().catch(() => null) || {};
          const detail =
            typeof body.detail === "string"
              ? body.detail
              : Object.values(body)
                  .flat()
                  .filter((value) => typeof value === "string")
                  .join(" ");
          const secret = payload?.userPassword;
          const error = new Error(detail && !(secret && detail.includes(secret)) ? detail : "İstek tamamlanamadı. Yeniden deneyin.");
          error.status = response.status;
          throw error;
        }
        return response.status === 204 ? null : response.json().catch(() => {
          throw new Error("Sunucudan geçerli bir yanıt alınamadı. Listeyi yenileyin.");
        });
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
          reload: () => {
            setError("");
            setRecords(null);
            setRevision(value => value + 1);
          },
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
    931172: (e, s, l) => {
      "use strict";
      l.d(s, { A: () => t });
      var n = l(7876);
      function t(e) {
        let { children: s } = e;
        return (0, n.jsx)("div", { className: "policy-module", children: s });
      }
    },
    5056: (module, exports, require) => {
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
      } = require(931171);
      const Layout = require(931172).A;
      const catalog = {
        users: {
          title: "Kullanıcılar",
          singular: "Kullanıcı",
          create: "Kullanıcı ekle",
          edit: "Kullanıcıyı düzenle",
          object: "kullanıcıyı",
          columns: ["Kullanıcı", "E-posta", "Grup ve kuruluş", "Durum"],
        },
        groups: {
          title: "Gruplar",
          singular: "Grup",
          create: "Grup ekle",
          edit: "Grubu düzenle",
          object: "grubu",
          columns: ["Grup", "Kuruluş", "Üye sayısı"],
        },
        organizations: {
          title: "Kuruluşlar",
          singular: "Kuruluş",
          create: "Kuruluş ekle",
          edit: "Kuruluşu düzenle",
          object: "kuruluşu",
          columns: ["Kuruluş", "Açıklama", "Grup sayısı"],
        },
      };
      function fullName(user) {
        return (
          [user.first_name, user.last_name].filter(Boolean).join(" ").trim() ||
          user.username
        );
      }
      function unique(values) {
        return [...new Set(values.filter(Boolean))].join(", ");
      }
      function initials(user) {
        return (
          [user.first_name?.trim()[0], user.last_name?.trim()[0]]
            .filter(Boolean)
            .join("")
            .toLocaleUpperCase("tr-TR") ||
          (user.username || "?").slice(0, 1).toLocaleUpperCase("tr-TR")
        );
      }
      function groupLabel(group) {
        return [group.name, group.organization_name].filter(Boolean).join(" · ");
      }
      function fields(row, kind) {
        if (kind === "users")
          return [
            fullName(row),
            row.username,
            row.email,
            row.organization_name,
            ...(row.groups || []).flatMap((g) => [g.name, g.organization_name]),
          ];
        return [row.name, row.description, row.organization_name];
      }
      async function loadDirectory() {
        const pairs = await Promise.all(
          Object.keys(catalog).map(async (key) => [
            key,
            await readList("/user/" + key + "/?paginate=false"),
          ]),
        );
        return {
          ...Object.fromEntries(pairs),
          policies: await readList("/policy/policies/?paginate=false"),
        };
      }
      function UserIdentity({ row, onClick, disabled }) {
        return h(
          "button",
          {
            type: "button",
            className: "pcy-person",
            disabled,
            onClick,
            "aria-label": fullName(row) + " kullanıcı bilgileri",
          },
          h(
            "span",
            { className: "pcy-monogram", "aria-hidden": true },
            initials(row),
          ),
          h(
            "span",
            { className: "pcy-lines" },
            h("strong", null, fullName(row)),
            [row.first_name, row.last_name].some(Boolean) &&
              h("small", null, "@" + row.username),
          ),
        );
      }
      function FormField({ label, children }) {
        return h(
          "label",
          { className: "pcy-field" },
          h("span", null, label),
          children,
        );
      }
      function DirectoryDialog({ dialog, data, onClose, onSave }) {
        const { kind, row, action } = dialog,
          definition = catalog[kind],
          editing = Boolean(row);
        const ref = React.useRef(null);
        const [busy, setBusy] = React.useState(false),
          [error, setError] = React.useState("");
        const [values, setValues] = React.useState(() =>
          kind === "users"
            ? {
                username: row?.username || "",
                first_name: row?.first_name || "",
                last_name: row?.last_name || "",
                email: row?.email || "",
                organization: row?.organization ?? "",
                group_ids: (row?.groups || []).map((g) => g.id),
              }
            : kind === "groups"
              ? {
                  name: row?.name || "",
                  description: row?.description || "",
                  organization: row?.organization ?? "",
                  users: row?.users || [],
                }
              : { name: row?.name || "", description: row?.description || "" },
        );
        const original = React.useRef(values).current;
        const changed = React.useRef(false);
        const password = React.useRef(null), repeat = React.useRef(null);
        const retryPassword = React.useRef(false);
        function clearPassword() {
          for (const field of [password, repeat]) if (field.current) field.current.value = "";
        }
        function passwordFields() {
          const input = (label, ref) => h(FormField, { label },
            h("input", {
              type: "password", ref, autoComplete: "new-password",
              disabled: busy, required: action === "password",
            }));
          return h(React.Fragment, null,
            h("div", { className: "pcy-field-pair" },
              input(editing ? "Yeni parola" : "Parola", password),
              input("Parola tekrarı", repeat)),
            action !== "password" && h("small", { className: "pcy-assignment-note" },
              editing ? "Boş bırakırsanız mevcut parola korunur." : "LDAP ile oturum açmak için parola belirleyin."));
        }
        function dismiss() {
          if (busy) return;
          clearPassword();
          if (changed.current) onSave();
          onClose();
        }
        React.useEffect(() => {
          const el = ref.current;
          el.showModal();
          return () => {
            if (el.open) el.close();
          };
        }, []);
        const name = kind === "users" && row ? fullName(row) : row?.name;
        const title =
          action === "password"
            ? name + " · Parola belirle"
            : action === "details"
              ? name
              : action === "delete"
                ? definition.singular + " silinsin mi?"
                : editing
                  ? definition.edit
                  : definition.create;
        function set(key, value) {
          setValues((prev) => ({ ...prev, [key]: value }));
        }
        const field = (key, label, props = {}) =>
          h(
            FormField,
            { label, key },
            h("input", {
              value: values[key],
              disabled: busy,
              onChange: (e) => set(key, e.target.value),
              ...props,
            }),
          );
        async function submit(event) {
          event.preventDefault();
          if (busy) return;
          const secret = password.current?.value || "";
          if (!secret && retryPassword.current) return setError("Parolayı yeniden girin.");
          if (secret !== (repeat.current?.value || "")) return setError("Parolalar eşleşmiyor.");
          if (secret && (!secret.trim() || secret.includes("\0"))) return setError("Geçerli bir parola girin.");
          if (Array.from(secret).length > 1024) return setError("Parola en fazla 1024 karakter olabilir.");
          setBusy(true);
          setError("");
          try {
            const path =
              "/user/" +
              kind +
              "/" +
              (row ? encodeURIComponent(row.id) + "/" : "");
            const body = action === "password" ? {} : { ...values };
            if ("organization" in body) body.organization = body.organization === "" ? null : Number(body.organization);
            if (editing) {
              for (const [key, value] of Object.entries(body)) {
                const before = key === "organization" ? original[key] || null : original[key];
                if (Array.isArray(value)
                  ? value.length === before.length && value.every(id => before.includes(id))
                  : before === value) delete body[key];
              }
            }
            if (secret) body.userPassword = secret;
            const stamp = { expected_revision: row?.revision };
            if (action === "delete") await request(path, "DELETE", stamp);
            else if (!editing || Object.keys(body).length) {
              const saved = await request(path, editing ? "PATCH" : "POST", { ...body, ...stamp });
              if (kind === "users" && !saved?.id) {
                changed.current = true;
                throw new Error("Kayıt doğrulanamadı. Listeyi yenileyip kullanıcıyı kontrol edin.");
              }
              if (secret && saved.password_set !== true) {
                changed.current = true;
                throw new Error("Parolanın kaydedildiği doğrulanamadı. Listeyi yenileyip kullanıcıyı kontrol edin.");
              }
            }
            clearPassword();
            onSave(secret ? "Parola kaydedildi." : kind === "users" && !editing
              ? "Kullanıcı eklendi. LDAP ile oturum açabilmesi için parola belirleyin." : "");
            onClose();
          } catch (problem) {
            clearPassword();
            retryPassword.current = Boolean(secret);
            if (problem.status === 409) changed.current = true;
            setError(problem.message);
          } finally {
            setBusy(false);
          }
        }
        function details() {
          const selected = new Set(
            (row.policies || []).map((id) => String(id)),
          );
          const entries = [
            ["Kullanıcı adı", row.username],
            ["Kayıt numarası", row.id],
            ["Ad", row.first_name],
            ["Soyad", row.last_name],
            ["E-posta", row.email],
            ["Gruplar", unique((row.groups || []).map(groupLabel))],
            ["Kuruluş", row.organization_name],
            ["Durum", h(Status, { active: row.is_active })],
            [
              "Politikalar",
              unique(
                data.policies
                  .filter((p) => selected.has(String(p.id)))
                  .map((p) => p.name),
              ),
            ],
          ];
          return h(
            "dl",
            { className: "pcy-detail-list" },
            entries.map(([key, val]) =>
              h("div", { key }, h("dt", null, key), h("dd", null, val || "—")),
            ),
          );
        }
        function organizationField() {
          return h(FormField, {label: "Kuruluş"}, h("select", {
            "aria-label": "Kuruluş", disabled: busy, value: values.organization, onChange: event => set("organization", event.target.value),
          }, h("option", {value: ""}, "Kuruluş seçin"), data.organizations.map(org =>
            h("option", {key: org.id, value: org.id}, org.name))));
        }
        function memberField(label, key, items, nameOf, empty) {
          return h("fieldset", {className: "pcy-check-field"}, h("legend", null, label),
            !items.length && h("small", null, empty),
            items.map(item => h("label", {key: item.id},
              h("input", {
                type: "checkbox", disabled: busy, checked: values[key].includes(item.id),
                onChange: event => set(key, event.target.checked ? [...values[key], item.id] : values[key].filter(id => id !== item.id)),
              }), nameOf(item))));
        }
        function form() {
          if (action === "password") return passwordFields();
          if (action === "delete")
            return h(
              "p",
              null,
              "“" +
                name +
                "” adlı " +
                definition.object +
                " silmek istediğinize emin misiniz?",
            );
          if (kind === "users")
            return h(
              React.Fragment,
              null,
              field("username", "Kullanıcı adı", {
                required: true,
                maxLength: 150,
                autoComplete: "off",
              }),
              h(
                "div",
                { className: "pcy-field-pair" },
                field("first_name", "Ad", { maxLength: 150 }),
                field("last_name", "Soyad", { maxLength: 150 }),
              ),
              field("email", "E-posta", { type: "email", maxLength: 254 }),
              passwordFields(),
              organizationField(),
              memberField("Gruplar", "group_ids", data.groups, groupLabel, "Henüz grup eklenmemiş."),
            );
          return h(
            React.Fragment,
            null,
            field("name", kind === "groups" ? "Grup adı" : "Kuruluş adı", {
              required: true,
              maxLength: kind === "groups" ? 150 : 255,
            }),
            h(
              FormField,
              { label: "Açıklama" },
              h("textarea", {
                rows: 3, disabled: busy,
                value: values.description,
                onChange: (e) => set("description", e.target.value),
              }),
            ),
            kind === "groups" && organizationField(),
            kind === "groups" && memberField("Üyeler", "users", data.users,
              user => fullName(user) + " (@" + user.username + ")", "Henüz kullanıcı eklenmemiş."),
          );
        }
        return h(
          "dialog",
          {
            className: "pcy-dialog",
            ref,
            "aria-labelledby": "pcy-dialog-title",
            onCancel: (e) => {
              e.preventDefault();
              dismiss();
            },
          },
          h(
            "div",
            { className: "pcy-dialog-head" },
            h("h2", { id: "pcy-dialog-title" }, title),
            h(
              "button",
              {
                type: "button",
                "aria-label": "Kapat",
                className: "pcy-icon-button",
                disabled: busy,
                onClick: dismiss,
              },
              icon("x"),
            ),
          ),
          action === "details"
            ? details()
            : h(
                "form",
                { onSubmit: submit },
                h("div", { className: "pcy-dialog-body" }, form()),
                error &&
                  h("p", { role: "alert", className: "pcy-error" }, error),
                h(
                  "div",
                  { className: "pcy-dialog-actions" },
                  h(Button, {
                    label: "Vazgeç",
                    disabled: busy,
                    onClick: dismiss,
                  }),
                  h(Button, {
                    label: busy
                      ? "Kaydediliyor…"
                      : action === "delete"
                        ? "Sil"
                        : "Kaydet",
                    tone: action === "delete" ? "danger" : "primary",
                    type: "submit",
                    disabled: busy,
                  }),
                ),
              ),
        );
      }
      function UsersPage() {
        const router = require(9099).useRouter();
        const activeOnly = router.query.durum === "etkin";
        const { records, error, reload } = useLoad(loadDirectory);
        const [query, setQuery] = React.useState(""),
          [view, setView] = React.useState("all"),
          [dialog, setDialog] = React.useState(null);
        const [statusBusy, setStatusBusy] = React.useState(null),
          [statusError, setStatusError] = React.useState(""),
          [notice, setNotice] = React.useState("");
        React.useEffect(() => {
          if (!notice) return;
          const timer = setTimeout(() => setNotice(""), 6500);
          return () => clearTimeout(timer);
        }, [notice]);
        function open(kind, action, row = null) {
          if (statusBusy !== null) return;
          setStatusError("");
          setNotice("");
          setDialog({ kind, action, row });
        }
        async function toggle(row) {
          if (statusBusy !== null || dialog) return;
          setStatusBusy(row.id);
          setStatusError("");
          try {
            await request(
              "/user/users/" + encodeURIComponent(row.id) + "/",
              "PATCH",
              { is_active: !row.is_active, expected_revision: row.revision },
            );
            reload();
          } catch (problem) {
            setStatusError(problem.message);
            if (problem.status === 409) reload();
          } finally {
            setStatusBusy(null);
          }
        }
        function renderTable(kind, rows) {
          const def = catalog[kind];
          const cell = (label, value, cls) =>
            h("td", { className: cls, "data-label": label, key: label }, value);
          return h(
            "div",
            { className: "pcy-table-wrap" },
            h(
              "table",
              { className: "pcy-list-table", "aria-label": def.title },
              h(
                "thead",
                null,
                h(
                  "tr",
                  null,
                  ...[...def.columns, "İşlemler"].map((col) =>
                    h("th", { key: col, scope: "col" }, col),
                  ),
                ),
              ),
              h(
                "tbody",
                null,
                rows.map((row) => {
                  const title = kind === "users" ? fullName(row) : row.name;
                  const cells =
                    kind === "users"
                      ? [
                          cell(
                            "Kullanıcı",
                            h(UserIdentity, {
                              row,
                              disabled: statusBusy !== null,
                              onClick: () => open(kind, "details", row),
                            }),
                            "pcy-record-name",
                          ),
                          cell("E-posta", row.email || "—"),
                          cell(
                            "Grup ve kuruluş",
                            h(
                              "span",
                              { className: "pcy-lines" },
                              h(
                                "span",
                                null,
                                unique((row.groups || []).map(group =>
                                  group.organization_name === row.organization_name ? group.name : groupLabel(group),
                                )) ||
                                  "—",
                              ),
                              h(
                                "small",
                                null,
                                row.organization_name || "",
                              ),
                            ),
                          ),
                          cell(
                            "Durum",
                            h(Status, {
                              active: row.is_active,
                              name: title,
                              disabled: statusBusy !== null,
                              onClick: () => toggle(row),
                            }),
                          ),
                        ]
                      : kind === "groups"
                        ? [
                            cell(
                              "Grup",
                              h(
                                "span",
                                { className: "pcy-lines" },
                                h("strong", null, row.name),
                                row.description &&
                                  h("small", null, row.description),
                              ),
                              "pcy-record-name",
                            ),
                            cell("Kuruluş", row.organization_name || "—"),
                            cell("Üye sayısı", row.user_count ?? 0),
                          ]
                        : [
                            cell(
                              "Kuruluş",
                              h("strong", null, row.name),
                              "pcy-record-name",
                            ),
                            cell("Açıklama", row.description || "—"),
                            cell("Grup sayısı", row.group_count ?? 0),
                          ];
                  const actions = h(
                    "div",
                    { className: "pcy-row-actions" },
                    ...[
                      ["edit", "Düzenle", "pencil"],
                      ...(kind === "users" ? [["password", "Parola belirle", "key-round"]] : []),
                      ["delete", "Sil", "trash-2"],
                    ].map(([action, verb, symbol]) =>
                      h(
                        "button",
                        {
                          key: action,
                          type: "button",
                          "data-intent": action,
                          className: "pcy-icon-button",
                          "aria-label": title + " · " + verb,
                          title: verb,
                          disabled: statusBusy !== null,
                          onClick: () => open(kind, action, row),
                        },
                        icon(symbol, 16),
                      ),
                    ),
                  );
                  return h(
                    "tr",
                    { key: row.id },
                    ...cells,
                    cell("İşlemler", actions, "pcy-actions-cell"),
                  );
                }),
              ),
            ),
          );
        }
        return h(
          Layout,
          null,
          h(
            "section",
            { className: "pcy-page pcy-directory" },
            h(PageHead, {
              symbol: "users",
              title: "Kullanıcılar ve gruplar",
              description:
                "Kullanıcı hesaplarını, grupları ve kuruluşları yönetin.",
              action: h(Button, {
                label: "Kullanıcı ekle",
                symbol: "plus",
                tone: "primary",
                disabled: !records || statusBusy !== null,
                onClick: () => open("users", "edit"),
              }),
            }),
            h(
              "div",
              { className: "pcy-list-filters" },
              h(Search, {
                label: "Ad, kullanıcı adı, grup veya kuruluş ara",
                value: query,
                setValue: setQuery,
              }),
              h(
                "select",
                {
                  "aria-label": "Kayıt türü",
                  value: activeOnly ? "active" : view,
                  onChange: (e) => {
                    const next = e.target.value;
                    setView(next === "active" ? "users" : next);
                    if ((next === "active") === activeOnly) return;
                    const query = { ...router.query };
                    if (activeOnly) delete query.durum;
                    else query.durum = "etkin";
                    router.replace({ pathname: router.pathname, query }, undefined, { shallow: true, scroll: false });
                  },
                },
                h("option", { value: "all" }, "Tüm kayıt türleri"),
                h("option", { value: "active" }, "Etkin kullanıcılar"),
                Object.entries(catalog).map(([key, d]) =>
                  h("option", { key, value: key }, d.title),
                ),
              ),
            ),
            notice && !error && !statusError && h("p", { role: "status", className: "pcy-saved" }, notice),
            (error || statusError) &&
              h(
                "div",
                { className: "pcy-error", role: "alert" },
                error || statusError,
                error && h(Button, { label: "Yeniden dene", onClick: reload }),
              ),
            !records && !error && h(Empty, null, "Kayıtlar yükleniyor…"),
            records &&
              Object.entries(catalog)
                .filter(([kind]) => activeOnly ? kind === "users" : view === "all" || view === kind)
                .map(([kind, def]) => {
                  const rows = records[kind].filter((row) =>
                    (!activeOnly || row.is_active) && matches(query, fields(row, kind)),
                  );
                  return h(
                    "section",
                    { key: kind, className: "pcy-records pm-card" },
                    h(
                      "header",
                      { className: "pcy-card-head" },
                      h(
                        "div",
                        { className: "pcy-card-title" },
                        h("h2", null, def.title),
                        h(
                          "span",
                          {
                            className: "pcy-count",
                            "aria-label": rows.length + " kayıt",
                          },
                          rows.length,
                        ),
                      ),
                      kind !== "users" &&
                        h(Button, {
                          label: def.create,
                          symbol: "plus",
                          disabled: statusBusy !== null,
                          onClick: () => open(kind, "edit"),
                        }),
                    ),
                    rows.length
                      ? renderTable(kind, rows)
                      : h(
                          Empty,
                          null,
                          query.trim()
                            ? "Aramanızla eşleşen kayıt bulunamadı."
                            : activeOnly ? "Etkin kullanıcı yok." : "Henüz kayıt yok.",
                        ),
                  );
                }),
            dialog &&
              h(DirectoryDialog, {
                dialog,
                data: records,
                onClose: () => setDialog(null),
                onSave: message => {
                  setNotice(message || "");
                  reload();
                },
              }),
          ),
        );
      }
      require.r(exports);
      require.d(exports, { default: () => UsersPage });
    },
  }]);
