(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [157],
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
      } = require(931079);
      const Layout = require(8557).A;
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
      function fields(row, kind) {
        if (kind === "users")
          return [
            fullName(row),
            row.username,
            row.email,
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
      function UserIdentity({ row, onClick }) {
        return h(
          "button",
          {
            type: "button",
            className: "pcy-person",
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
                group_ids: (row?.groups || []).map((g) => g.id),
              }
            : kind === "groups"
              ? {
                  name: row?.name || "",
                  description: row?.description || "",
                  organization: row?.organization ?? "",
                }
              : { name: row?.name || "", description: row?.description || "" },
        );
        React.useEffect(() => {
          const el = ref.current;
          el.showModal();
          return () => {
            if (el.open) el.close();
          };
        }, []);
        const name = kind === "users" && row ? fullName(row) : row?.name;
        const title =
          action === "details"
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
              onChange: (e) => set(key, e.target.value),
              ...props,
            }),
          );
        async function submit(event) {
          event.preventDefault();
          if (busy) return;
          setBusy(true);
          setError("");
          try {
            const path =
              "/user/" +
              kind +
              "/" +
              (row ? encodeURIComponent(row.id) + "/" : "");
            const body =
              kind === "groups"
                ? {
                    ...values,
                    organization:
                      values.organization === ""
                        ? null
                        : Number(values.organization),
                  }
                : values;
            await request(
              path,
              action === "delete" ? "DELETE" : editing ? "PUT" : "POST",
              action === "delete" ? undefined : body,
            );
            onSave();
            onClose();
          } catch (problem) {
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
            ["Gruplar", unique((row.groups || []).map((g) => g.name))],
            [
              "Kuruluşlar",
              unique((row.groups || []).map((g) => g.organization_name)),
            ],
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
        function form() {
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
                field("first_name", "Ad", { maxLength: 30 }),
                field("last_name", "Soyad", { maxLength: 30 }),
              ),
              field("email", "E-posta", { type: "email", maxLength: 254 }),
              h(
                "fieldset",
                { className: "pcy-check-field" },
                h("legend", null, "Gruplar"),
                data.groups.length
                  ? data.groups.map((group) =>
                      h(
                        "label",
                        { key: group.id },
                        h("input", {
                          type: "checkbox",
                          checked: values.group_ids.includes(group.id),
                          onChange: (e) =>
                            set(
                              "group_ids",
                              e.target.checked
                                ? [...values.group_ids, group.id]
                                : values.group_ids.filter(
                                    (id) => id !== group.id,
                                  ),
                            ),
                        }),
                        group.name,
                      ),
                    )
                  : h("small", null, "Henüz grup eklenmemiş."),
              ),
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
                rows: 3,
                value: values.description,
                onChange: (e) => set("description", e.target.value),
              }),
            ),
            kind === "groups" &&
              h(
                FormField,
                { label: "Kuruluş" },
                h(
                  "select",
                  {
                    value: values.organization,
                    onChange: (e) => set("organization", e.target.value),
                  },
                  h("option", { value: "" }, "Kuruluşa bağlı değil"),
                  data.organizations.map((org) =>
                    h("option", { key: org.id, value: org.id }, org.name),
                  ),
                ),
              ),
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
              if (!busy) onClose();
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
                onClick: onClose,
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
                    onClick: onClose,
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
        const { records, error, reload } = useLoad(loadDirectory);
        const [query, setQuery] = React.useState(""),
          [view, setView] = React.useState("all"),
          [dialog, setDialog] = React.useState(null);
        const [statusBusy, setStatusBusy] = React.useState(null),
          [statusError, setStatusError] = React.useState("");
        function open(kind, action, row = null) {
          setDialog({ kind, action, row });
        }
        async function toggle(row) {
          setStatusBusy(row.id);
          setStatusError("");
          try {
            await request(
              "/user/users/" + encodeURIComponent(row.id) + "/",
              "PATCH",
              { is_active: !row.is_active },
            );
            reload();
          } catch (problem) {
            setStatusError(problem.message);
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
                                unique((row.groups || []).map((g) => g.name)) ||
                                  "—",
                              ),
                              h(
                                "small",
                                null,
                                unique(
                                  (row.groups || []).map(
                                    (g) => g.organization_name,
                                  ),
                                ),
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
                disabled: !records,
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
                  value: view,
                  onChange: (e) => setView(e.target.value),
                },
                h("option", { value: "all" }, "Tüm kayıt türleri"),
                Object.entries(catalog).map(([key, d]) =>
                  h("option", { key, value: key }, d.title),
                ),
              ),
            ),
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
                .filter(([kind]) => view === "all" || view === kind)
                .map(([kind, def]) => {
                  const rows = records[kind].filter((row) =>
                    matches(query, fields(row, kind)),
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
                            : "Henüz kayıt yok.",
                        ),
                  );
                }),
            dialog &&
              h(DirectoryDialog, {
                dialog,
                data: records,
                onClose: () => setDialog(null),
                onSave: reload,
              }),
          ),
        );
      }
      require.r(exports);
      require.d(exports, { default: () => UsersPage });
    },
    8557: (e, s, l) => {
      "use strict";
      l.d(s, { A: () => t });
      var n = l(7876);
      function t(e) {
        let { children: s } = e;
        return (0, n.jsx)("div", { className: "policy-module", children: s });
      }
    },
    8993: (e, s, l) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/policy/users",
        function () {
          return l(5056);
        },
      ]);
    },
    9701: (e, s, l) => {
      "use strict";
      const moduleUi = l(81011);

      l.d(s, { R: () => x });
      var n = l(639),
        t = l(9052),
        a = l(1044),
        r = l(7319),
        i = l(16),
        o = l(8178),
        c = l(4103),
        d = l(4232),
        h = l(7876),
        m = (0, n.Rf)((e, s) => {
          let {
              Component: l,
              children: m,
              slots: x,
              classNames: j,
              isDot: p,
              isCloseable: g,
              startContent: f,
              endContent: y,
              getCloseButtonProps: w,
              getChipProps: b,
            } = (function (e) {
              let [s, l] = (0, n.rE)(e, r.jw.variantKeys),
                {
                  ref: u,
                  as: h,
                  children: m,
                  avatar: x,
                  startContent: j,
                  endContent: p,
                  onClose: g,
                  classNames: f,
                  className: y,
                  ...w
                } = s,
                b = (0, o.zD)(u),
                k = (0, i.cn)(null == f ? void 0 : f.base, y),
                v = !!g,
                N = "dot" === e.variant,
                { focusProps: C, isFocusVisible: S } = (0, a.o)(),
                _ = (0, d.useMemo)(
                  () =>
                    "string" == typeof m &&
                    (null == m ? void 0 : m.length) === 1,
                  [m],
                ),
                z = (0, d.useMemo)(() => !!x || !!j, [x, j]),
                L = (0, d.useMemo)(() => !!p || v, [p, v]),
                A = (0, d.useMemo)(
                  () =>
                    (0, r.jw)({
                      ...l,
                      hasStartContent: z,
                      hasEndContent: L,
                      isOneChar: _,
                      isCloseable: v,
                      isCloseButtonFocusVisible: S,
                    }),
                  [(0, c.t6)(l), S, z, L, _, v],
                ),
                { pressProps: E } = (0, t.d)({
                  isDisabled: !!(null == e ? void 0 : e.isDisabled),
                  onPress: g,
                }),
                M = (e) =>
                  (0, d.isValidElement)(e)
                    ? (0, d.cloneElement)(e, {
                        className: (0, i.cn)("max-h-[80%]", e.props.className),
                      })
                    : null;
              return {
                Component: h || "div",
                children: m,
                slots: A,
                classNames: f,
                isDot: N,
                isCloseable: v,
                startContent:
                  ((0, d.isValidElement)(x)
                    ? (0, d.cloneElement)(x, {
                        className: A.avatar({
                          class: null == f ? void 0 : f.avatar,
                        }),
                      })
                    : null) || M(j),
                endContent: M(p),
                getCloseButtonProps: () => ({
                  role: "button",
                  tabIndex: 0,
                  className: A.closeButton({
                    class: null == f ? void 0 : f.closeButton,
                  }),
                  "aria-label": "close chip",
                  ...(0, c.v6)(E, C),
                }),
                getChipProps: () => ({
                  ref: b,
                  className: A.base({ class: k }),
                  ...w,
                }),
              };
            })({ ...e, ref: s }),
            k = (0, d.useMemo)(
              () =>
                p && !f
                  ? (0, h.jsx)("span", {
                      className: x.dot({ class: null == j ? void 0 : j.dot }),
                    })
                  : f,
              [x, f, p],
            ),
            v = (0, d.useMemo)(
              () =>
                g
                  ? (0, h.jsx)("span", {
                      ...w(),
                      children:
                        y || (0, h.jsx)(moduleUi.Icon, { name: "x", size: 16 }),
                    })
                  : y,
              [y, g, w],
            );
          return (0, h.jsxs)(l, {
            ...b(),
            children: [
              k,
              (0, h.jsx)("span", {
                className: x.content({ class: null == j ? void 0 : j.content }),
                children: m,
              }),
              v,
            ],
          });
        });
      m.displayName = "HeroUI.Chip";
      var x = m;
    },
  },
  (e) => {
    (e.O(0, [407, 577, 184, 40, 122, 70, 255, 636, 593, 792], () =>
      e((e.s = 8993)),
    ),
      (_N_E = e.O()));
  },
]);
