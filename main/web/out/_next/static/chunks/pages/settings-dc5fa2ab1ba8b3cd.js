(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [71087],
  {
    71088: (module, exports, require) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/settings",
        () => require(71089),
      ]);
    },
    71089: (module, exports, require) => {
      "use strict";
      const { ControlHeading } = require(81011);
      require.r(exports);
      require.d(exports, { default: () => Settings });
      const React = require(4232);
      const h = React.createElement;
      const { useState, useRef, useEffect } = React;
      const { FH: request } = require(2022);
      const endpoint = "/api/system/settings";
      const mainScope = "main";
      const clearPassword = Symbol("clear-password");
      const editable = new Set([
        "text",
        "url",
        "integer",
        "boolean",
        "password",
        "select",
      ]);

      function linksWithinPanel(href) {
        if (
          typeof href !== "string" ||
          !href.startsWith("/") ||
          href.startsWith("//")
        )
          return false;
        try {
          return new URL(href, location.origin).origin === location.origin;
        } catch {
          return false;
        }
      }

      function initialValue(field) {
        if (field.type === "password") return "";
        if (field.type === "boolean") return field.value === true;
        return field.value ?? "";
      }

      function choice(field, value) {
        return field.options?.find(
          (option) => String(option.value) === String(value),
        );
      }

      function display(field, value) {
        if (field.type === "boolean" || typeof value === "boolean")
          return value ? "Açık" : "Kapalı";
        if (field.type === "select")
          return choice(field, value)?.label ?? String(value);
        return value === "" || value == null ? "Belirtilmemiş" : String(value);
      }

      function changesFor(schema, draft) {
        const changes = [];
        for (const group of schema?.groups || []) {
          for (const field of group.fields) {
            if (!editable.has(field.type) || !Object.hasOwn(draft, field.key))
              continue;
            const input = draft[field.key];
            const previous =
              field.type === "integer" && field.nullable && field.value == null
                ? null
                : initialValue(field);
            const removeSecret =
              field.type === "password" &&
              input === clearPassword &&
              field.clearable &&
              field.configured;
            if (input === clearPassword && !removeSecret) continue;
            let value = removeSecret ? "" : input;
            if (field.type === "integer") {
              if (String(input).trim() !== "") value = Number(input);
              else if (field.nullable) value = null;
            }
            if (field.type === "select")
              value = choice(field, input)?.value ?? input;
            if (
              field.type === "password"
                ? removeSecret || value !== ""
                : value !== previous
            ) {
              changes.push({
                field,
                group,
                previous,
                value,
                input,
                removeSecret,
              });
            }
          }
        }
        return changes;
      }

      function validate({ field, value, input, removeSecret }) {
        if (
          removeSecret ||
          (value === "" && field.optional) ||
          (value === null && field.nullable)
        )
          return "";
        if (typeof value === "string") {
          if (!value.trim()) return "Bu alanı doldurun.";
          if (field.maxLength && value.length > field.maxLength)
            return "En fazla " + field.maxLength + " karakter girin.";
        }
        if (field.type === "integer") {
          if (String(input).trim() === "" || !Number.isSafeInteger(value))
            return "Bir tam sayı girin.";
          if (field.min != null && value < field.min)
            return "En az " + field.min + " girin.";
          if (field.max != null && value > field.max)
            return "En fazla " + field.max + " girin.";
        }
        if (field.type === "url" && value) {
          try {
            new URL(value);
          } catch {
            return "Protokolüyle birlikte geçerli bir adres girin.";
          }
        }
        if (field.type === "select" && !choice(field, value))
          return "Listedeki seçeneklerden birini seçin.";
        return "";
      }

      function Field({ field, value, onChange, invalid, scope }) {
        const id = "setting-" + scope + "-" + field.key;
        const readonly = !editable.has(field.type);
        const helpId = id + "-help";
        const help = [
          field.help,
          field.type === "password" &&
            (field.configured
              ? "Kayıtlı bir değer var. Değiştirmek için yeni değeri girin."
              : "Henüz bir değer kaydedilmedi."),
        ]
          .filter(Boolean)
          .join(" ");
        const props = {
          id,
          name: field.key,
          "aria-invalid": invalid ? true : undefined,
          "aria-describedby":
            [help && helpId, invalid && id + "-error"]
              .filter(Boolean)
              .join(" ") || undefined,
        };
        let control;
        if (readonly) {
          control = h(
            "output",
            { id, className: "sys-readonly" },
            display(field, value),
          );
        } else if (field.type === "boolean") {
          control = h(
            "label",
            { className: "sys-switch" },
            h("input", {
              ...props,
              type: "checkbox",
              checked: !!value,
              "aria-labelledby": id + "-label",
              onChange: (e) => onChange(e.target.checked),
            }),
            h("span", { "aria-hidden": true }, value ? "Açık" : "Kapalı"),
          );
        } else if (field.type === "select") {
          control = h(
            "select",
            {
              ...props,
              value: String(value),
              onChange: (e) =>
                onChange(
                  choice(field, e.target.value)?.value ?? e.target.value,
                ),
            },
            !choice(field, value) &&
              h("option", { value: String(value), disabled: true }, "Seçin"),
            (field.options || []).map((option) =>
              h(
                "option",
                { key: String(option.value), value: String(option.value) },
                option.label,
              ),
            ),
          );
        } else {
          control = h("input", {
            ...props,
            type: field.type === "integer" ? "number" : field.type,
            min: field.min,
            max: field.max,
            maxLength: field.maxLength,
            disabled: value === clearPassword,
            step: field.type === "integer" ? 1 : undefined,
            autoComplete: field.type === "password" ? "new-password" : "off",
            value: value === clearPassword ? "" : value,
            onChange: (e) => onChange(e.target.value),
          });
        }
        return h(
          "div",
          { className: "sys-field" },
          h("label", { id: id + "-label", htmlFor: id }, field.label),
          control,
          help && h("p", { id: helpId }, help),
          field.type === "password" &&
            field.clearable &&
            field.configured &&
            h(
              "label",
              { className: "sys-switch sys-clear" },
              h("input", {
                type: "checkbox",
                checked: value === clearPassword,
                onChange: (e) =>
                  onChange(e.target.checked ? clearPassword : ""),
              }),
              h("span", null, "Kayıtlı parolayı kaldır"),
            ),
          invalid &&
            h("p", { id: id + "-error", className: "sys-invalid" }, invalid),
        );
      }

      function ConfirmDialog({ items, saving, onSave, onClose }) {
        const element = useRef(null);
        useEffect(() => {
          const dialog = element.current;
          dialog.showModal();
          return () => {
            if (dialog.open) dialog.close();
          };
        }, []);
        return h(
          "dialog",
          {
            className: "sys-dialog",
            ref: element,
            "aria-labelledby": "sys-confirm-title",
            onCancel: (e) => {
              e.preventDefault();
              if (!saving) onClose();
            },
          },
          h("h2", { id: "sys-confirm-title" }, "Değişiklikleri onaylayın"),
          h(
            "ul",
            { className: "sys-review" },
            items.map(({ field, previous, value, removeSecret }) =>
              h(
                "li",
                { key: field.key },
                h("strong", null, field.label),
                field.type === "password"
                  ? h(
                      "span",
                      null,
                      removeSecret
                        ? "Kayıtlı parola kaldırılacak."
                        : field.configured
                          ? "Kayıtlı değer yenilenecek."
                          : "Yeni değer kaydedilecek.",
                    )
                  : h(
                      "span",
                      { className: "sys-values" },
                      h("s", null, display(field, previous)),
                      h("span", { "aria-hidden": true }, " → "),
                      h("b", null, display(field, value)),
                    ),
                field.effect && h("small", null, field.effect),
              ),
            ),
          ),
          h(
            "div",
            { className: "sys-dialog-actions" },
            h(
              "button",
              {
                type: "button",
                className: "sys-button",
                onClick: onClose,
                disabled: saving,
                autoFocus: true,
              },
              "Düzenlemeye dön",
            ),
            h(
              "button",
              {
                type: "button",
                className: "sys-button sys-primary",
                onClick: onSave,
                disabled: saving,
              },
              saving ? "Uygulanıyor…" : "Kaydet ve uygula",
            ),
          ),
          saving &&
            h(
              "p",
              { className: "sys-progress", role: "status" },
              "Sunucudan yanıt bekleniyor.",
            ),
        );
      }

      function Settings() {
        const [documents, setDocuments] = useState({});
        const [drafts, setDrafts] = useState({});
        const [selection, setSelection] = useState({
          scope: mainScope,
          group: "",
        });
        const [loading, setLoading] = useState({});
        const [notices, setNotices] = useState({});
        const [invalid, setInvalid] = useState({});
        const [review, setReview] = useState(null);
        const [saving, setSaving] = useState(false);
        const pending = useRef(false);
        const fetching = useRef(new Map());
        const previousFocus = useRef(null);
        const firstInvalid = useRef(null);
        const main = documents[mainScope];
        const scope = selection.scope;
        const schema = documents[scope];
        const extensions = (main?.extensions || []).filter(
          (e) =>
            e.key !== mainScope &&
            linksWithinPanel(e.endpoint) &&
            e.endpoint.startsWith(endpoint + "/"),
        );
        const extension = extensions.find((e) => e.key === scope);
        const source = scope === mainScope ? endpoint : extension?.endpoint;
        const groups = schema?.groups || [];
        const selectedGroup =
          scope === mainScope
            ? groups.find((g) => g.key === selection.group) || groups[0]
            : null;
        const shownGroups = selectedGroup ? [selectedGroup] : groups;
        const draft = drafts[scope] || {};
        const changes = changesFor(schema, draft);
        const notice = notices[scope];
        const tabs = [
          ...(main?.groups || []).map((g) => ({
            key: "main-" + g.key,
            label: g.label,
            scope: mainScope,
            group: g.key,
          })),
          ...extensions.map((e) => ({
            key: "extra-" + e.key,
            label: e.label,
            scope: e.key,
            group: "",
            url: e.endpoint,
          })),
        ];
        const activeTab =
          scope === mainScope ? "main-" + selectedGroup?.key : "extra-" + scope;
        const hasDraft = Object.entries(documents).some(
          ([key, doc]) => changesFor(doc, drafts[key] || {}).length,
        );

        function message(key, notice) {
          setNotices((old) => ({ ...old, [key]: notice }));
        }
        async function load(key, url, compare = false) {
          if (!url || fetching.current.has(key)) return;
          const controller = new AbortController();
          fetching.current.set(key, controller);
          setLoading((old) => ({ ...old, [key]: true }));
          message(key, null);
          try {
            const result = await request(url, {
              signal: controller.signal,
              cache: "no-store",
            });
            if (controller.signal.aborted) return;
            setDocuments((old) => ({ ...old, [key]: result }));
            if (compare)
              message(key, {
                text: "Güncel ayarlar yüklendi. Taslağınızı yeniden inceleyebilirsiniz.",
                kind: "success",
              });
          } catch (e) {
            if (!controller.signal.aborted)
              message(key, {
                text: e.message,
                kind: "error",
                retry: e.status !== 403,
              });
          } finally {
            if (fetching.current.get(key) === controller) {
              fetching.current.delete(key);
              setLoading((old) => ({ ...old, [key]: false }));
            }
          }
        }

        useEffect(() => {
          load(mainScope, endpoint);
          return () => {
            for (const c of fetching.current.values()) c.abort();
            fetching.current.clear();
          };
        }, []);
        useEffect(() => {
          if (!hasDraft && !saving) return;
          const guard = (e) => {
            e.preventDefault();
            e.returnValue = "";
          };
          window.addEventListener("beforeunload", guard);
          return () => window.removeEventListener("beforeunload", guard);
        }, [hasDraft, saving]);
        useEffect(() => {
          if (firstInvalid.current) {
            document.getElementById(firstInvalid.current)?.focus();
            firstInvalid.current = null;
          }
        }, [invalid, selection]);

        function choose(tab) {
          setSelection({ scope: tab.scope, group: tab.group });
          if (tab.url && !documents[tab.scope] && !loading[tab.scope])
            load(tab.scope, tab.url);
        }
        function tabKey(event, index) {
          const last = tabs.length - 1;
          const next = {
            ArrowRight: (index + 1) % tabs.length,
            ArrowDown: (index + 1) % tabs.length,
            ArrowLeft: (index + last) % tabs.length,
            ArrowUp: (index + last) % tabs.length,
            Home: 0,
            End: last,
          }[event.key];
          if (next == null) return;
          event.preventDefault();
          choose(tabs[next]);
          document.getElementById("sys-tab-" + tabs[next].key)?.focus();
        }
        function edit(field, value) {
          setDrafts((old) => ({
            ...old,
            [scope]: { ...old[scope], [field.key]: value },
          }));
          setInvalid((old) => ({
            ...old,
            [scope]: { ...old[scope], [field.key]: undefined },
          }));
          if (notice?.kind === "success") message(scope, null);
        }
        function begin(event) {
          event.preventDefault();
          if (!changes.length || pending.current || loading[scope]) return;
          const issues = {};
          for (const entry of changes) {
            const error = validate(entry);
            if (error) issues[entry.field.key] = error;
          }
          const first = changes.find((e) => issues[e.field.key]);
          if (first) {
            firstInvalid.current = "setting-" + scope + "-" + first.field.key;
            if (scope === mainScope)
              setSelection({ scope, group: first.group.key });
            setInvalid((old) => ({ ...old, [scope]: issues }));
            return;
          }
          previousFocus.current =
            event.nativeEvent?.submitter || document.activeElement;
          setReview({
            scope,
            source,
            revision: schema.revision,
            items: changes,
          });
        }
        function closeReview() {
          if (pending.current) return;
          setReview(null);
          requestAnimationFrame(() => previousFocus.current?.focus());
        }
        async function apply() {
          if (pending.current || !review) return;
          pending.current = true;
          setSaving(true);
          const { scope: key, source: url, revision, items } = review;
          try {
            const changes = Object.fromEntries(
              items.map(({ field, value }) => [field.key, value]),
            );
            const result = await request(url, {
              method: "PATCH",
              body: JSON.stringify({ revision, changes }),
            });
            setDocuments((old) => ({ ...old, [key]: result }));
            if (key === mainScope) {
              const title = result.groups
                .flatMap((g) => g.fields)
                .find((f) => f.key === "PMYS_SITE_NAME");
              if (title)
                window.dispatchEvent(
                  new CustomEvent("pmys-site-name", { detail: title.value }),
                );
            }
            setDrafts((old) => ({ ...old, [key]: {} }));
            setInvalid((old) => ({ ...old, [key]: {} }));
            message(key, {
              kind: "success",
              text: "Değişiklikler kaydedildi.",
            });
          } catch (e) {
            message(key, {
              kind: "error",
              text: e.message,
              compare: [409, 502, 503].includes(e.status),
            });
          } finally {
            pending.current = false;
            setSaving(false);
            setReview(null);
            requestAnimationFrame(() =>
              document.getElementById("sys-notice-" + key)?.focus(),
            );
          }
        }

        function noticesFor(key, url) {
          const item = notices[key];
          if (!item) return null;
          return h(
            "div",
            {
              className: "sys-notice sys-" + item.kind,
              role: item.kind === "error" ? "alert" : "status",
              id: "sys-notice-" + key,
              tabIndex: -1,
            },
            h("span", null, item.text),
            (item.retry || item.compare) &&
              h(
                "button",
                {
                  type: "button",
                  className: "sys-button",
                  disabled: loading[key],
                  onClick: () => load(key, url, !!documents[key]),
                },
                item.compare ? "Güncel ayarları getir" : "Yeniden dene",
              ),
          );
        }
        const related = (schema?.links || []).filter((link) =>
          linksWithinPanel(link.href),
        );
        return h(
          "div",
          { className: "sys-settings" },
          h(
            ControlHeading,
            { icon: "settings" },
            h("div", null, h("h1", null, "Sistem ayarları")),
          ),
          !main
            ? h(
                "section",
                { className: "sys-pane" },
                noticesFor(mainScope, endpoint) ||
                  h("p", { role: "status" }, "Ayarlar yükleniyor…"),
              )
            : h(
                "div",
                { className: "sys-workspace" },
                h(
                  "nav",
                  { className: "sys-nav", "aria-label": "Ayar bölümleri" },
                  h(
                    "label",
                    { className: "sys-mobile-nav" },
                    h("span", null, "Ayar bölümü"),
                    h(
                      "select",
                      {
                        value: activeTab,
                        onChange: (e) =>
                          choose(tabs.find((t) => t.key === e.target.value)),
                      },
                      tabs.map((tab) =>
                        h(
                          "option",
                          { key: tab.key, value: tab.key },
                          tab.label,
                        ),
                      ),
                    ),
                  ),
                  h(
                    "div",
                    {
                      role: "tablist",
                      "aria-label": "Ayar bölümleri",
                      "aria-orientation": "vertical",
                    },
                    tabs.map((tab, index) =>
                      h(
                        "button",
                        {
                          key: tab.key,
                          id: "sys-tab-" + tab.key,
                          type: "button",
                          role: "tab",
                          "aria-selected": tab.key === activeTab,
                          "aria-controls": "sys-active-panel",
                          tabIndex: tab.key === activeTab ? 0 : -1,
                          onKeyDown: (e) => tabKey(e, index),
                          onClick: () => choose(tab),
                        },
                        tab.label,
                      ),
                    ),
                  ),
                ),
                h(
                  "section",
                  {
                    id: "sys-active-panel",
                    className: "sys-pane",
                    role: "tabpanel",
                    "aria-labelledby": "sys-tab-" + activeTab,
                  },
                  noticesFor(scope, source),
                  !schema
                    ? !notice &&
                        h("p", { role: "status" }, "Ayarlar yükleniyor…")
                    : h(
                        React.Fragment,
                        null,
                        h(
                          "form",
                          { noValidate: true, onSubmit: begin },
                          shownGroups.map((group) =>
                            h(
                              "section",
                              {
                                key: group.key,
                                className: "sys-section",
                                "aria-labelledby": "sys-group-" + group.key,
                              },
                              h(
                                "h2",
                                { id: "sys-group-" + group.key },
                                group.label,
                              ),
                              group.description &&
                                h(
                                  "p",
                                  { className: "sys-description" },
                                  group.description,
                                ),
                              h(
                                "div",
                                { className: "sys-fields" },
                                group.fields.map((field) =>
                                  h(Field, {
                                    key: field.key,
                                    field,
                                    scope,
                                    value: Object.hasOwn(draft, field.key)
                                      ? draft[field.key]
                                      : initialValue(field),
                                    invalid: invalid[scope]?.[field.key],
                                    onChange: (value) => edit(field, value),
                                  }),
                                ),
                              ),
                            ),
                          ),
                          schema.groups.some((g) =>
                            g.fields.some((f) => editable.has(f.type)),
                          ) &&
                            h(
                              "div",
                              { className: "sys-actions" },
                              h(
                                "span",
                                { role: "status" },
                                changes.length
                                  ? changes.length + " ayarda değişiklik var."
                                  : "",
                              ),
                              h(
                                "button",
                                {
                                  type: "submit",
                                  className: "sys-button sys-primary",
                                  disabled:
                                    !changes.length || saving || loading[scope],
                                },
                                "Değişiklikleri incele",
                              ),
                            ),
                        ),
                        related.length > 0 &&
                          h(
                            "section",
                            { className: "sys-related" },
                            h("h3", null, "İlgili sayfalar"),
                            related.map((link) =>
                              h(
                                "a",
                                { key: link.href, href: link.href },
                                h("strong", null, link.label),
                                link.description &&
                                  h("span", null, link.description),
                              ),
                            ),
                          ),
                      ),
                ),
              ),
          review &&
            h(ConfirmDialog, {
              items: review.items,
              saving,
              onSave: apply,
              onClose: closeReview,
            }),
        );
      }
    },
  },
  (require) => {
    require.O(0, [636, 593, 792], () => require((require.s = 71088)));
    _N_E = require.O();
  },
]);
