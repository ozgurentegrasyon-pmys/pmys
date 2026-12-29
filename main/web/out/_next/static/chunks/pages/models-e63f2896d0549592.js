(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [46],
  {
    5956: (module, exports, require) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/models",
        () => require(7101),
      ]);
    },
    7101: (module, exports, require) => {
      "use strict";
      const { ControlHeading, protectHistory } = require(81011);
      require.r(exports);
      require.d(exports, { default: () => ModelLibrary });
      const React = require(4232),
        h = React.createElement;
      const { useEffect, useRef, useState } = React;
      const { FH: request, p6: gibibytes } = require(2022);
      const { Icon } = require(81011);
      const trNumber = new Intl.NumberFormat("tr-TR");

      function remoteLink(value) {
        try {
          const target = new URL(value);
          return ["https:", "http:"].includes(target.protocol) &&
            !target.username &&
            !target.password
            ? target
            : null;
        } catch {
          return null;
        }
      }

      function Notice({ error, children, onRetry }) {
        return h(
          "div",
          {
            className: "sys-notice " + (error ? "sys-error" : "sys-success"),
            role: error ? "alert" : "status",
          },
          h("span", null, children),
          onRetry &&
            h(
              "button",
              { type: "button", className: "sys-button", onClick: onRetry },
              "Yeniden yükle",
            ),
        );
      }

      function Field({ name, label, help, error, full = false, children }) {
        const id = "model-field-" + name;
        return h(
          "div",
          { className: "sys-field" + (full ? " model-width-full" : "") },
          h("label", { htmlFor: id }, label),
          React.cloneElement(children, {
            name,
            id,
            "aria-invalid": error ? true : undefined,
            "aria-describedby":
              [help && id + "-help", error && id + "-error"]
                .filter(Boolean)
                .join(" ") || undefined,
          }),
          help && h("p", { id: id + "-help" }, help),
          error &&
            h("p", { id: id + "-error", className: "sys-invalid" }, error),
        );
      }

      function Dialog({ title, children, busy, onClose, small = false }) {
        const ref = useRef(null);
        useEffect(() => {
          const dialog = ref.current;
          const trigger = document.activeElement;
          dialog.showModal();
          return () => {
            if (dialog.open) dialog.close();
            if (trigger?.isConnected) trigger.focus({ preventScroll: true });
          };
        }, []);
        return h(
          "dialog",
          {
            ref,
            className:
              "sys-dialog model-dialog" + (small ? " model-small" : ""),
            "aria-labelledby": "catalog-dialog-title",
            onCancel: (e) => {
              e.preventDefault();
              if (!busy) onClose();
            },
          },
          h(
            "div",
            { className: "model-dialog-head" },
            h("h2", { id: "catalog-dialog-title" }, title),
            h(
              "button",
              {
                type: "button",
                className: "model-dialog-close",
                "aria-label": "Pencereyi kapat",
                disabled: busy,
                onClick: onClose,
              },
              h(Icon, { name: "x", size: 18 }),
            ),
          ),
          children,
        );
      }
      const api = "/api/model-repository";
      const purposes = [
        { key: "ai", label: "Yapay zekâ", module: "ai" },
        { key: "kvkk", label: "KVKK incelemesi", module: "compliance" },
        { key: "rekabet", label: "Rekabet incelemesi", module: "compliance" },
      ];
      const modelKinds = [
        ["ai", "Yapay zekâ · sunucu"],
        ["compliance", "Uyumluluk · istemci"],
      ];
      function defaultParams(doc, kind) {
        return Object.fromEntries(
          (doc.parameter_schema[kind] || []).map((field) => [
            field.key,
            field.default ?? "",
          ]),
        );
      }
      function createDraft(doc, model) {
        const module = model?.module || "ai";
        return {
          id: "",
          title: "",
          module,
          url: "",
          filename: "",
          sha256: "",
          size: "",
          ollama_name: "",
          ...model,
          parameters: { ...defaultParams(doc, module), ...model?.parameters },
        };
      }
      function modelPayload(draft, schema, all, isNew) {
        const value = {
          id: draft.id.trim(),
          title: draft.title.trim(),
          module: draft.module,
          filename: draft.filename.trim(),
          url: draft.url.trim(),
          sha256: draft.sha256.trim().toLowerCase(),
          size: Number(draft.size),
          parameters: {},
        };
        const errors = {};
        if (!/^[a-z0-9][a-z0-9-]{0,79}$/.test(value.id))
          errors.id =
            "Küçük harf, rakam ve kısa çizgi kullanın. İlk karakter harf veya rakam olmalı.";
        else if (isNew && all.some((m) => m.id === value.id))
          errors.id = "Bu model kimliği zaten kullanılıyor.";
        if (!value.title || value.title.length > 100)
          errors.title = "1 ile 100 karakter arasında bir model adı girin.";
        if (!/^[a-z0-9][a-z0-9._-]{0,179}\.gguf$/i.test(value.filename))
          errors.filename =
            "Dosya adında harf, rakam, nokta, kısa çizgi veya alt çizgi kullanın. Uzantı .gguf olmalı.";
        const source = remoteLink(value.url);
        if (
          source?.protocol !== "https:" ||
          value.url.includes("#") ||
          !/^https:\/\//i.test(value.url) ||
          /^https:\/\/[^/?#]*:(?:[/?#]|$)/i.test(value.url) ||
          source.port === "0" ||
          value.url.length > 4096 ||
          /[\s\\]/.test(value.url)
        )
          errors.url = "Model dosyasının geçerli HTTPS adresini girin.";
        if (!/^[a-f0-9]{64}$/.test(value.sha256))
          errors.sha256 = "64 onaltılık karakter içeren SHA-256 özetini girin.";
        if (
          !Number.isSafeInteger(value.size) ||
          value.size <= 4 ||
          value.size > 512 * 1024 ** 3
        )
          errors.size = "Dosya boyutu 5 bayt ile 512 GiB arasında olmalı.";
        if (value.module === "ai") {
          value.ollama_name = draft.ollama_name.trim();
          if (
            value.ollama_name.length > 160 ||
            !/^[a-z0-9][a-z0-9._-]*(?:\/[a-z0-9][a-z0-9._-]*)*(?::[a-z0-9_][a-z0-9_.-]*)?$/i.test(
              value.ollama_name,
            )
          )
            errors.ollama_name = "Geçerli bir Ollama model adı girin.";
        }
        for (const field of schema[value.module] || []) {
          const input = draft.parameters[field.key] ?? "";
          if (field.type === "text") {
            value.parameters[field.key] = String(input).trim();
            if (!value.parameters[field.key])
              errors["param-" + field.key] = "Bir değer girin.";
            else if (
              field.key === "keep_alive" &&
              !/^(?:-1|0|[1-9][0-9]{0,5}[smh])$/.test(
                value.parameters[field.key],
              )
            )
              errors["param-" + field.key] =
                "-1, 0 veya 2m gibi bir süre girin.";
            continue;
          }
          const numeric = Number(input);
          value.parameters[field.key] = numeric;
          let problem = "";
          if (String(input).trim() === "" || !Number.isFinite(numeric))
            problem = "Bir sayı girin.";
          else if (field.type === "integer" && !Number.isSafeInteger(numeric))
            problem = "Bir tam sayı girin.";
          else if (field.min != null && numeric < field.min)
            problem = "En az " + field.min + " girin.";
          else if (field.max != null && numeric > field.max)
            problem = "En fazla " + field.max + " girin.";
          if (problem) errors["param-" + field.key] = problem;
        }
        if (value.parameters.num_predict >= value.parameters.num_ctx)
          errors["param-num_predict"] =
            "Çıktı sınırı bağlam uzunluğundan küçük olmalı.";
        return { value, errors };
      }

      function CatalogEditor({ action, doc, onClose, onCommit, onRefresh }) {
        const model = doc.models.find((m) => m.id === action.id);
        const isNew = action.type === "add",
          isModel = isNew || action.type === "edit";
        const [draft, setDraft] = useState(() => createDraft(doc, model));
        const [bindings, setBindings] = useState(() => ({
          ...doc.assignments,
        }));
        const [errors, setErrors] = useState({});
        const [problem, setProblem] = useState(null);
        const [busy, setBusy] = useState(false);
        const lock = useRef(false);
        const original = useRef(action.revision);
        const kind = draft.module;
        const environments = useRef(new Map());
        const assigned = model
          ? purposes.filter((role) => doc.assignments[role.key] === model.id)
          : [];
        const typeTitle = {
          add: "Model ekle",
          edit: "Modeli düzenle",
          remove: "Modeli sil",
          assign: "Kullanım atamalarını düzenle",
        };
        const submitLabel = {
          add: "Modeli ekle",
          edit: "Değişiklikleri kaydet",
          remove: "Modeli sil",
          assign: "Atamaları kaydet",
        };
        const paramFields = doc.parameter_schema[kind] || [];
        const hasChanges = () => {
          if (action.type === "assign")
            return purposes.some(
              (p) => bindings[p.key] !== doc.assignments[p.key],
            );
          if (action.type !== "edit") return true;
          if (!model) return false;
          const changed = modelPayload(
            draft,
            doc.parameter_schema,
            doc.models,
            false,
          );
          if (Object.keys(changed.errors).length) return true;
          const b = modelPayload(
            createDraft(doc, model),
            doc.parameter_schema,
            doc.models,
            false,
          ).value;
          return JSON.stringify(changed.value) !== JSON.stringify(b);
        };
        const unsaved = action.type === "add"
          ? JSON.stringify(draft) !== JSON.stringify(createDraft(doc))
          : action.type !== "remove" && hasChanges();
        useEffect(() => {
          if (!unsaved && !busy) return;
          return protectHistory(busy
            ? "İşlem sürüyor. Sayfadan ayrılmak istiyor musunuz?"
            : "Kaydedilmemiş model değişikliklerinden vazgeçmek istiyor musunuz?");
        }, [unsaved, busy]);
        function patchField(key, value) {
          if (key === "module") {
            environments.current.set(kind, draft.parameters);
            setErrors((old) => Object.fromEntries(Object.entries(old)
              .filter(([name]) => name !== "ollama_name" && !name.startsWith("param-"))));
          } else {
            setErrors((old) => ({ ...old, [key]: null }));
          }
          if (problem?.status !== 409) setProblem(null);
          setDraft((old) => {
            if (key === "module") {
              return {
                ...old,
                module: value,
                parameters: environments.current.get(value) ?? defaultParams(doc, value),
                ollama_name: old.ollama_name || old.id,
              };
            }
            if (
              key === "id" &&
              (!old.ollama_name || old.ollama_name === old.id)
            )
              return { ...old, id: value, ollama_name: value };
            return { ...old, [key]: value };
          });
        }
        function params(key, value) {
          setErrors((old) => ({
            ...old,
            ["param-" + key]: null,
            ...(key === "num_ctx" ? { "param-num_predict": null } : {}),
          }));
          if (problem?.status !== 409) setProblem(null);
          setDraft((old) => ({
            ...old,
            parameters: { ...old.parameters, [key]: value },
          }));
        }
        function field(name, label, options = {}) {
          const { help, full = false, type = "text", ...rest } = options;
          return h(
            Field,
            { name, label, help, full, error: errors[name] },
            h("input", {
              ...rest,
              type,
              value: draft[name] ?? "",
              onChange: (e) => patchField(name, e.target.value),
            }),
          );
        }
        async function reload() {
          if (lock.current) return;
          lock.current = true;
          setBusy(true);
          try {
            await onRefresh();
            onClose();
          } catch (e) {
            setProblem({ message: e.message, status: 409 });
          } finally {
            lock.current = false;
            setBusy(false);
          }
        }
        async function submit(e) {
          e.preventDefault();
          if (lock.current || problem?.status === 409 || !hasChanges()) return;
          let mutation = { revision: original.current };
          if (isModel) {
            const { value, errors: invalid } = modelPayload(
              draft,
              doc.parameter_schema,
              doc.models,
              isNew,
            );
            if (Object.keys(invalid).length) {
              setErrors(invalid);
              requestAnimationFrame(() =>
                document
                  .getElementById("model-field-" + Object.keys(invalid)[0])
                  ?.focus(),
              );
              return;
            }
            mutation.upsert = value;
          } else if (action.type === "remove") {
            if (!model || assigned.length) return;
            mutation.remove = model.id;
          } else {
            const changes = Object.fromEntries(
              purposes
                .filter((p) => bindings[p.key] !== doc.assignments[p.key])
                .map((p) => [p.key, bindings[p.key]]),
            );
            if (!Object.keys(changes).length) return;
            mutation.assignments = changes;
          }
          lock.current = true;
          setBusy(true);
          setProblem(null);
          try {
            const next = await request(api, {
              method: "PATCH",
              body: JSON.stringify(mutation),
            });
            onCommit(next, action.type);
          } catch (error) {
            setProblem({ message: error.message, status: error.status });
          } finally {
            lock.current = false;
            setBusy(false);
          }
        }
        const formGrid = (legend, ...children) =>
          h(
            "fieldset",
            null,
            h("legend", null, legend),
            h("div", { className: "model-form-grid" }, ...children),
          );
        return h(
          Dialog,
          {
            title: typeTitle[action.type],
            small: action.type === "remove" || action.type === "assign",
            busy,
            onClose,
          },
          h(
            "form",
            { noValidate: true, autoComplete: "off", onSubmit: submit },
            h(
              "div",
              { className: "model-dialog-body" },
              h(
                "fieldset",
                { disabled: busy, className: "model-scroll-fields" },
                isModel &&
                  h(
                    React.Fragment,
                    null,
                    formGrid(
                      "Model bilgileri",
                      field("title", "Model adı", {
                        autoFocus: true,
                        full: true,
                        maxLength: 100,
                      }),
                      field("id", "Model kimliği", {
                        readOnly: !isNew,
                        maxLength: 80,
                        spellCheck: false,
                      }),
                      h(
                        Field,
                        {
                          name: "module",
                          label: "Çalışma ortamı",
                          help: assigned.length
                            ? "Ortamı değiştirmek için önce kullanım atamalarını değiştirin."
                            : null,
                        },
                        h(
                          "select",
                          {
                            value: kind,
                            disabled: !!assigned.length,
                            onChange: (e) =>
                              patchField("module", e.target.value),
                          },
                          modelKinds.map(([v, label]) =>
                            h("option", { key: v, value: v }, label),
                          ),
                        ),
                      ),
                      kind === "ai" &&
                        field("ollama_name", "Ollama model adı", {
                          full: true,
                          spellCheck: false,
                          maxLength: 160,
                        }),
                    ),
                    formGrid(
                      "Model dosyası",
                      field("url", "İndirme adresi", {
                        type: "url",
                        full: true,
                        spellCheck: false,
                        placeholder: "https://…",
                      }),
                      field("filename", "Dosya adı", { spellCheck: false }),
                      field("size", "Dosya boyutu (bayt)", {
                        type: "number",
                        min: 5,
                        step: 1,
                      }),
                      field("sha256", "SHA-256 özeti", {
                        maxLength: 64,
                        full: true,
                        spellCheck: false,
                      }),
                    ),
                    paramFields.length > 0 &&
                      formGrid(
                        "Çalışma parametreleri",
                        ...paramFields.map((f) =>
                          h(
                            Field,
                            {
                              key: f.key,
                              name: "param-" + f.key,
                              label: f.label,
                              help: f.help,
                              error: errors["param-" + f.key],
                            },
                            h("input", {
                              type: f.type === "text" ? "text" : "number",
                              min: f.min,
                              max: f.max,
                              step:
                                f.step ?? (f.type === "integer" ? 1 : "any"),
                              value: draft.parameters[f.key] ?? "",
                              onChange: (e) => params(f.key, e.target.value),
                            }),
                          ),
                        ),
                      ),
                  ),
                action.type === "remove" &&
                  h(
                    "p",
                    null,
                    "“" +
                      (model?.title || action.id) +
                      "” katalogdan silinecek.",
                  ),
                action.type === "assign" &&
                  h(
                    React.Fragment,
                    null,
                    ...purposes.map((role) =>
                      h(
                        Field,
                        {
                          key: role.key,
                          name: "assignment-" + role.key,
                          label: role.label,
                        },
                        h(
                          "select",
                          {
                            value: bindings[role.key] || "",
                            onChange: (e) =>
                              setBindings((old) => ({
                                ...old,
                                [role.key]: e.target.value,
                              })),
                          },
                          !bindings[role.key] &&
                            h(
                              "option",
                              { value: "", disabled: true },
                              "Model seçin",
                            ),
                          doc.models
                            .filter((m) => m.module === role.module)
                            .map((m) =>
                              h(
                                "option",
                                { key: m.id, value: m.id },
                                m.title + " (" + m.id + ")",
                              ),
                            ),
                        ),
                      ),
                    ),
                  ),
              ),
            ),
            problem && h(Notice, { error: true }, problem.message),
            h(
              "div",
              { className: "sys-dialog-actions" },
              h(
                "button",
                {
                  type: "button",
                  className: "sys-button",
                  autoFocus: action.type === "remove",
                  disabled: busy,
                  onClick: onClose,
                },
                "Vazgeç",
              ),
              problem?.status === 409
                ? h(
                    "button",
                    {
                      type: "button",
                      className: "sys-button sys-primary",
                      disabled: busy,
                      onClick: reload,
                    },
                    "Taslağı kapat ve yenile",
                  )
                : h(
                    "button",
                    {
                      type: "submit",
                      className:
                        "sys-button " +
                        (action.type === "remove"
                          ? "model-danger-fill"
                          : "sys-primary"),
                      disabled: busy || !hasChanges(),
                    },
                    busy ? "Kaydediliyor…" : submitLabel[action.type],
                  ),
            ),
          ),
        );
      }
      function fileSize(bytes) {
        if (bytes >= 1024 ** 3) return gibibytes(bytes);
        if (bytes < 1024) return trNumber.format(bytes) + " bayt";
        const megabytes = bytes >= 1024 ** 2;
        const value = bytes / (megabytes ? 1024 ** 2 : 1024);
        return (
          new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 1 }).format(
            value,
          ) + (megabytes ? " MiB" : " KiB")
        );
      }
      function ModelCard({
        model,
        assignments,
        parameterSchema,
        editable,
        locked,
        onEdit,
        onDelete,
      }) {
        const source = remoteLink(model.url);
        const purposes = assignments.filter((a) => a.model_id === model.id);
        const where = purposes.length
          ? purposes.map((a) => a.label).join(" · ")
          : "";
        return h(
          "article",
          { className: "catalog-card", "data-model": model.id, "data-pm-module": model.module },
          h(
            "div",
            { className: "model-intro" },
            h(Icon, { name: model.module === "ai" ? "server" : "monitor", size: 24 }),
            h(
              "div",
              null,
              h("h3", null, model.title || model.id),
              h("small", null, model.id),
            ),
          ),
          h("p", { className: "model-file" }, model.filename),
          h(
            "p",
            { className: "model-where" },
            fileSize(model.size),
            " · ",
            model.module === "ai" ? "Sunucu" : "İstemci",
          ),
          h("p", { className: "model-usage-label" }, where || "Atanmamış"),
          h(
            "details",
            { className: "model-details" },
            h("summary", null, "Dosya ve çalışma ayrıntıları"),
            h(
              "dl",
              null,
              h("dt", null, "Boyut"),
              h("dd", null, trNumber.format(model.size) + " bayt"),
              h("dt", null, "Kaynak"),
              h(
                "dd",
                null,
                source
                  ? h(
                      "a",
                      {
                        className: "model-source",
                        href: source.href,
                        target: "_blank",
                        rel: "noopener noreferrer",
                      },
                      source.hostname,
                    )
                  : "—",
              ),
              h("dt", null, "SHA-256"),
              h("dd", null, h("code", null, model.sha256)),
              model.ollama_name &&
                h(
                  React.Fragment,
                  null,
                  h("dt", null, "Ollama model adı"),
                  h("dd", null, model.ollama_name),
                ),
              (parameterSchema || []).map((f) =>
                h(
                  React.Fragment,
                  { key: f.key },
                  h("dt", null, f.label),
                  h("dd", null, model.parameters?.[f.key] ?? "—"),
                ),
              ),
            ),
          ),
          editable &&
            h(
              "div",
              { className: "model-actions" },
              h(
                "button",
                {
                  type: "button",
                  className: "sys-button",
                  onClick: onEdit,
                  disabled: locked,
                  "aria-label": (model.title || model.id) + " modelini düzenle",
                },
                h(Icon, { name: "pencil", size: 15 }),
                "Düzenle",
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "sys-button model-danger",
                  onClick: onDelete,
                  disabled: locked || purposes.length > 0,
                  title: purposes.length
                    ? "Önce bu modelin kullanım atamasını değiştirin."
                    : undefined,
                  "aria-label": (model.title || model.id) + " modelini sil",
                },
                h(Icon, { name: "trash-2", size: 15 }),
                "Sil",
              ),
            ),
        );
      }
      function normalizeQuery(text) {
        return String(text ?? "").toLocaleLowerCase("tr-TR")
          .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i")
          .replace(/[_-]/g, " ").replace(/\s+/g, " ").trim();
      }

      function ModelLibrary({ canManageModels = false }) {
        const [query, setQuery] = useState("");
        const [location, setLocation] = useState("all");
        const [doc, setDoc] = useState(null),
          [error, setError] = useState(""),
          [notice, setNotice] = useState(""),
          [action, setAction] = useState(null);
        const running = doc?.operation?.status === "running";
        const canEdit = canManageModels && doc?.can_manage === true;
        function update(result) {
          if (
            !Number.isSafeInteger(result?.revision) ||
            !Array.isArray(result.models) ||
            !result.models.every(
              (model) =>
                typeof model?.id === "string" &&
                typeof model.title === "string" &&
                typeof model.url === "string" &&
                Number.isSafeInteger(model.size) &&
                typeof model.filename === "string" &&
                typeof model.sha256 === "string" &&
                (model.module !== "ai" || typeof model.ollama_name === "string") &&
                model.parameters && typeof model.parameters === "object" &&
                !Array.isArray(model.parameters) &&
                Object.values(model.parameters).every((value) => ["string", "number"].includes(typeof value)) &&
                ["ai", "compliance"].includes(model.module),
            ) ||
            !purposes.every((role) => result.models.some((model) =>
              model.id === result.assignments?.[role.key] && model.module === role.module)) ||
            (result.operation != null && (
              !["running", "succeeded", "failed", "interrupted"].includes(result.operation.status) ||
              (result.operation.message != null && typeof result.operation.message !== "string")
            )) ||
            !modelKinds.every(([key]) =>
              Array.isArray(result.parameter_schema?.[key]) &&
              result.parameter_schema[key].every((field) =>
                typeof field?.key === "string" && typeof field.label === "string" &&
                (field.help == null || typeof field.help === "string") &&
                ["text", "integer", "number"].includes(field.type)),
            )
          )
            throw new Error("Model deposu okunamadı. Yeniden deneyin.");
          setError("");
          setDoc(result);
        }
        async function refresh() {
          const result = await request(api, { cache: "no-store" });
          update(result);
          return result;
        }
        useEffect(() => {
          const controller = new AbortController();
          request(api, { signal: controller.signal, cache: "no-store" })
            .then((data) => {
              if (!controller.signal.aborted) update(data);
            })
            .catch((e) => {
              if (!controller.signal.aborted) setError(e.message);
            });
          return () => controller.abort();
        }, []);
        useEffect(() => {
          if (!running) return;
          const controller = new AbortController();
          let timer;
          async function monitor() {
            try {
              const result = await request(api, {
                cache: "no-store",
                signal: controller.signal,
              });
              if (controller.signal.aborted) return;
              update(result);
              if (result.operation?.status === "succeeded")
                setNotice("Sunucu modeli kullanıma hazır.");
              if (result.operation?.status !== "running") return;
            } catch (e) {
              if (controller.signal.aborted) return;
              setError(e.message);
            }
            timer = setTimeout(monitor, 1800);
          }
          timer = setTimeout(monitor, 1100);
          return () => {
            clearTimeout(timer);
            controller.abort();
          };
        }, [running]);
        function open(type, id) {
          if (!canEdit || running) return;
          setNotice("");
          setAction({ type, id, revision: doc.revision });
        }
        function committed(next, type) {
          update(next);
          setAction(null);
          const messages = {
            add: "Model kataloğa eklendi.",
            edit: "Model güncellendi.",
            remove: "Model katalogdan silindi.",
            assign: "Kullanım atamaları kaydedildi.",
          };
          if (type === "add" || type === "edit") {
            setQuery("");
            setLocation("all");
          }
          setNotice(next.operation?.status === "running" ? "" : messages[type]);
        }
        const assigned = purposes.map((role) => ({
          ...role,
          model_id: doc?.assignments?.[role.key],
        }));
        const words = normalizeQuery(query).split(" ");
        const visible = (doc?.models || []).filter((model) => {
          if (location !== "all" && model.module !== location) return false;
          const labels = assigned.filter((entry) => entry.model_id === model.id).map((entry) => entry.label);
          const kind = modelKinds.find(([key]) => key === model.module)?.[1];
          const terms = normalizeQuery([model.title, model.id, model.filename, model.ollama_name,
            remoteLink(model.url)?.hostname, kind, labels.join(" ") || "Atanmamış"].join(" "));
          return words.every((word) => terms.includes(word));
        });
        const operation = doc?.operation;
        const statusText = {
          running: "Sunucu modeli hazırlanıyor.",
          succeeded: "Sunucu modeli kullanıma hazır.",
          failed: "Sunucu modeli etkinleştirilemedi.",
          interrupted: "Sunucu modelinin hazırlanması kesintiye uğradı.",
        };
        const opError = ["interrupted", "failed"].includes(operation?.status);
        return h(
          "div",
          { className: "model-admin" },
          h(
            ControlHeading,
            { icon: "box" },
            h("div", null, h("h1", null, "Model deposu")),
            canEdit &&
              h(
                "div",
                { className: "model-header-actions" },
                h(
                  "button",
                  {
                    className: "sys-button sys-primary",
                    type: "button",
                    disabled: running,
                    onClick: () => open("add"),
                  },
                  h(Icon, {name:"plus", size:17}),
                  "Model ekle",
                ),
              ),
          ),
          error &&
            h(
              Notice,
              {
                error: true,
                onRetry: () => refresh().catch((e) => setError(e.message)),
              },
              error,
            ),
          notice && h(Notice, null, notice),
          operation && operation.status !== "succeeded" &&
            statusText[operation.status] &&
            h(
              "div",
              {
                className:
                  "model-operation " +
                  (opError
                    ? "model-operation-error"
                    : running
                      ? "model-operation-pending"
                      : "model-operation-ok"),
                role: opError ? "alert" : "status",
              },
              h(Icon, {
                name: opError
                  ? "circle-alert"
                  : running
                    ? "hourglass"
                    : "circle-check",
                size: 18,
              }),
              h(
                "span",
                null,
                operation.message || statusText[operation.status],
              ),
            ),
          !doc
            ? !error && h("p", { role: "status" }, "Model kataloğu yükleniyor…")
            : h(
                React.Fragment,
                null,
                h(
                  "section",
                  {
                    className: "model-section",
                    "aria-labelledby": "model-usage",
                  },
                  h(
                    "div",
                    { className: "model-section-head" },
                    h("h2", { id: "model-usage" }, "Kullanım atamaları"),
                    canEdit &&
                      h(
                        "button",
                        {
                          type: "button",
                          className: "sys-button",
                          disabled: running,
                          onClick: () => open("assign"),
                        },
                        "Atamaları düzenle",
                      ),
                  ),
                  h(
                    "dl",
                    { className: "model-assignments" },
                    assigned.map((role) =>
                      h(
                        "div",
                        { key: role.key, "data-pm-module": role.key === "ai" ? "ai" : "compliance" },
                        h("dt", null,
                          h(Icon, {name: role.key === "ai" ? "activity" : role.key === "kvkk" ? "file-lock" : "shield-check", size: 17}),
                          role.label),
                        h(
                          "dd",
                          null,
                          doc.models.find((m) => m.id === role.model_id)
                            ?.title ||
                            role.model_id ||
                            "Atanmamış",
                        ),
                      ),
                    ),
                  ),
                ),
                h(
                  "section",
                  {
                    className: "model-section",
                    "aria-labelledby": "model-catalog",
                  },
                  h(
                    "div",
                    { className: "model-section-head" },
                    h("h2", { id: "model-catalog" }, "Modeller",
                      h("span", { className: "model-count", role: "status", "aria-label": visible.length + " model" }, visible.length)),
                    doc.models.length > 0 && h("div", { className: "model-filters" },
                      h("label", { className: "model-query" },
                        h(Icon, { name: "search", size: 17 }),
                        h("input", { type: "search", placeholder: "Model ara", "aria-label": "Model ara",
                          value: query, onChange: (event) => setQuery(event.target.value) })),
                      h("select", {value: location, "aria-label": "Çalışma yeri", onChange: (event) => setLocation(event.target.value)},
                        h("option", {value:"all"}, "Tümü"),
                        h("option", {value:"ai"}, "Sunucu"),
                        h("option", {value:"compliance"}, "İstemci"))),
                  ),
                  visible.length
                    ? h(
                        "div",
                        { className: "model-grid" },
                        visible.map((model) =>
                          h(ModelCard, {
                            key: model.id,
                            model,
                            assignments: assigned,
                            parameterSchema:
                              doc.parameter_schema?.[model.module],
                            editable: canEdit,
                            locked: running,
                            onEdit: () => open("edit", model.id),
                            onDelete: () => open("remove", model.id),
                          }),
                        ),
                      )
                    : h(
                        "p",
                        { className: "model-empty" },
                        doc.models.length ? "Eşleşen model yok." : "Katalogda model yok.",
                        doc.models.length > 0 && h("button", {
                          type: "button", className: "sys-button", onClick: () => {setQuery(""); setLocation("all");},
                        }, "Filtreleri temizle"),
                      ),
                ),
              ),
          canEdit &&
            action &&
            h(CatalogEditor, {
              key: action.type + "-" + (action.id || ""),
              action,
              doc,
              onCommit: committed,
              onClose: () => setAction(null),
              onRefresh: refresh,
            }),
        );
      }
    },
  },
  (require) => {
    require.O(0, [636, 593, 792], () => require((require.s = 5956)));
    _N_E = require.O();
  },
]);
