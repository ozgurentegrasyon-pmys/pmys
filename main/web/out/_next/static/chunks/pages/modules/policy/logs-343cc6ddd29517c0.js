(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [870],
  {
    295: (e, t, l) => {
      "use strict";
      (Object.defineProperty(t, "__esModule", { value: !0 }),
        Object.defineProperty(t, "default", {
          enumerable: !0,
          get: function () {
            return _;
          },
        }));
      let a = l(2687)._(l(4232)),
        s = l(6581),
        i = [],
        n = [],
        r = !1;
      function o(e) {
        let t = e(),
          l = { loading: !0, loaded: null, error: null };
        return (
          (l.promise = t
            .then((e) => ((l.loading = !1), (l.loaded = e), e))
            .catch((e) => {
              throw ((l.loading = !1), (l.error = e), e);
            })),
          l
        );
      }
      class u {
        promise() {
          return this._res.promise;
        }
        retry() {
          (this._clearTimeouts(),
            (this._res = this._loadFn(this._opts.loader)),
            (this._state = { pastDelay: !1, timedOut: !1 }));
          let { _res: e, _opts: t } = this;
          (e.loading &&
            ("number" == typeof t.delay &&
              (0 === t.delay
                ? (this._state.pastDelay = !0)
                : (this._delay = setTimeout(() => {
                    this._update({ pastDelay: !0 });
                  }, t.delay))),
            "number" == typeof t.timeout &&
              (this._timeout = setTimeout(() => {
                this._update({ timedOut: !0 });
              }, t.timeout))),
            this._res.promise
              .then(() => {
                (this._update({}), this._clearTimeouts());
              })
              .catch((e) => {
                (this._update({}), this._clearTimeouts());
              }),
            this._update({}));
        }
        _update(e) {
          ((this._state = {
            ...this._state,
            error: this._res.error,
            loaded: this._res.loaded,
            loading: this._res.loading,
            ...e,
          }),
            this._callbacks.forEach((e) => e()));
        }
        _clearTimeouts() {
          (clearTimeout(this._delay), clearTimeout(this._timeout));
        }
        getCurrentValue() {
          return this._state;
        }
        subscribe(e) {
          return (
            this._callbacks.add(e),
            () => {
              this._callbacks.delete(e);
            }
          );
        }
        constructor(e, t) {
          ((this._loadFn = e),
            (this._opts = t),
            (this._callbacks = new Set()),
            (this._delay = null),
            (this._timeout = null),
            this.retry());
        }
      }
      function c(e) {
        return (function (e, t) {
          let l = Object.assign(
              {
                loader: null,
                loading: null,
                delay: 200,
                timeout: null,
                webpack: null,
                modules: null,
              },
              t,
            ),
            i = null;
          function o() {
            if (!i) {
              let t = new u(e, l);
              i = {
                getCurrentValue: t.getCurrentValue.bind(t),
                subscribe: t.subscribe.bind(t),
                retry: t.retry.bind(t),
                promise: t.promise.bind(t),
              };
            }
            return i.promise();
          }
          if (!r) {
            let e = l.webpack && 1 ? l.webpack() : l.modules;
            e &&
              n.push((t) => {
                for (let l of e) if (t.includes(l)) return o();
              });
          }
          function c(e, t) {
            o();
            let n = a.default.useContext(s.LoadableContext);
            n &&
              Array.isArray(l.modules) &&
              l.modules.forEach((e) => {
                n(e);
              });
            let r = a.default.useSyncExternalStore(
              i.subscribe,
              i.getCurrentValue,
              i.getCurrentValue,
            );
            return (
              a.default.useImperativeHandle(t, () => ({ retry: i.retry }), []),
              a.default.useMemo(() => {
                var t;
                return r.loading || r.error
                  ? a.default.createElement(l.loading, {
                      isLoading: r.loading,
                      pastDelay: r.pastDelay,
                      timedOut: r.timedOut,
                      error: r.error,
                      retry: i.retry,
                    })
                  : r.loaded
                    ? a.default.createElement(
                        (t = r.loaded) && t.default ? t.default : t,
                        e,
                      )
                    : null;
              }, [e, r])
            );
          }
          return (
            (c.preload = () => o()),
            (c.displayName = "LoadableComponent"),
            a.default.forwardRef(c)
          );
        })(o, e);
      }
      function d(e, t) {
        let l = [];
        for (; e.length; ) {
          let a = e.pop();
          l.push(a(t));
        }
        return Promise.all(l).then(() => {
          if (e.length) return d(e, t);
        });
      }
      ((c.preloadAll = () =>
        new Promise((e, t) => {
          d(i).then(e, t);
        })),
        (c.preloadReady = (e) => (
          void 0 === e && (e = []),
          new Promise((t) => {
            let l = () => ((r = !0), t());
            d(n, e).then(l, l);
          })
        )),
        (window.__NEXT_PRELOADREADY = c.preloadReady));
      let _ = c;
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
            maxLength: 160,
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
    2179: (module, exports, require) => {
      "use strict";
      require.r(exports);
      require.d(exports, { default: () => Logs });
      const {
        R,
        h,
        Icon,
        api,
        norm,
        text,
        date,
        Btn,
        Header,
        Search,
        Msg,
        Modal,
        Pager,
        Values,
      } = require(72100);
      const { useRouter } = require(9099);
      const Link = require.n(require(8230))();
      const sources = [
        {
          key: "kullanici-atamalari",
          label: "Politika atamaları",
          icon: "user-round-check",
          url: "policy/policy_assignments/",
          subject: "Hedef",
        },
        {
          key: "kullanici-sonuclari",
          label: "Kullanıcı sonuçları",
          icon: "clipboard-check",
          url: "policy/policy_logs/",
          subject: "Kullanıcı",
        },
        {
          key: "istemci-durumu",
          label: "İstemci hareketleri",
          icon: "activity",
          url: "client/client_logs/",
          subject: "İstemci",
        },
        {
          key: "istemci-atamalari",
          label: "İstemci atamaları",
          icon: "monitor-check",
          url: "client/client_policy_assignment_logs/",
          subject: "İstemci",
        },
        {
          key: "istemci-sonuclari",
          label: "İstemci sonuçları",
          icon: "list-checks",
          url: "policy/client_policy_logs/",
          subject: "İstemci",
        },
      ];
      const labels = {
        login: "Oturum bilgileri güncellendi",
        logout: "Oturum kapatıldı",
        connected: "Bağlandı",
        disconnected: "Bağlantı kesildi",
        failed: "Başarısız",
        policy_applied: "Politika uygulandı",
        policy_assigned: "Politika atandı",
        policy_failed: "Politika uygulanamadı",
        policy_reverted: "Politika geri alındı",
        policy_revert_failed: "Politika geri alınamadı",
        policy_removed: "Politika kaldırıldı",
        register: "İstemci kaydedildi",
        registered: "İstemci kaydedildi",
        online: "İstemci çevrimiçi",
        offline: "İstemci çevrimdışı",
        updated: "İstemci bilgileri güncellendi",
      };
      function actionLabel(code) {
        return Object.hasOwn(labels,code) ? labels[code] : text(code);
      }
      function entry(s, row) {
        const d =
          row.details && typeof row.details === "object" ? row.details : {};
        const code =
          row.action ||
          (s.key === "kullanici-atamalari" ? "policy_assigned" : "");
        const user = row.assigned_to_username || d.username || row.username;
        const target = row.target_name || user;
        const targetType = {users: "Kullanıcı", groups: "Grup", organizations: "Kuruluş"}[row.scope];
        const client =
          row.client_hostname ||
          d.hostname ||
          d.client_hostname ||
          d.client_uuid ||
          row.client_uuid;
        const policy = row.policy?.name || d.policy_name || row.policy_name;
        const type =
          row.policy?.policy_type_name || d.policy_type || row.policy_type_name;
        const message =
          d.message || (typeof row.details === "string" ? row.details : "");
        const ip = d.ip || d.ip_address || row.ip_address;
        const when = date(row.timestamp || row.created_at);
        const details = [
          ["Tarih", when],
          ["Eylem", actionLabel(code)],
          [s.subject === "Hedef" ? "Hedef" : "Kullanıcı", s.subject === "Hedef" ? target : user],
          ["Hedef türü", targetType],
          ["İstemci", client],
          [
            "İstemci UUID’si",
            (d.client_uuid || row.client_uuid) !== client ? d.client_uuid || row.client_uuid : null,
          ],
          ["IP adresi", ip],
          ["Politika", policy],
          ["Politika numarası", d.policy_id],
          ["Görev", d.task_id],
          ["Politika türü", type],
          ["Açıklama", message],
        ].filter(([, v]) => v != null && v !== "");
        const extra = Object.entries(d).filter(
          ([k]) =>
            ![
              "message",
              "username",
              "hostname",
              "client_hostname",
              "client_uuid",
              "policy_name",
              "policy_id",
              "task_id",
              "source",
              "success",
              "policy_type",
              "ip",
              "ip_address",
            ].includes(k) && !/password|passwd|token|secret|parola/i.test(k),
        );
        const sessionFields = {
          users: "Açık oturumlar",
          previous_users: "Önceki oturumlar",
        };
        const displayFields = extra.map(([key, value]) => {
          if (Object.hasOwn(sessionFields, key) && Array.isArray(value))
            return [
              sessionFields[key],
              value.length ? value.join(", ") : "Yok",
            ];
          return [key, value];
        });
        const sessions = Array.isArray(d.users)
          ? d.users.length
            ? d.users.join(", ")
            : "Açık oturum yok"
          : "";
        return {
          id: row.id,
          code,
          when,
          subject: s.subject === "Hedef" ? target : s.subject === "Kullanıcı" ? user : client,
          description:
            message ||
            policy ||
            ip ||
            type ||
            sessions ||
            text(displayFields.map(([k, v]) => k + "=" + text(v)).join(", ")),
          details: [...details, ...displayFields],
        };
      }
      function Logs() {
        const router = useRouter();
        const chosen = sources.find(source => source.key === router.query.kayit) || sources[0];
        return h(LogFeed, {key: chosen.key, chosen, router});
      }
      function LogFeed({chosen, router}) {
        const [record, D] = R.useState(null),
          [problem, E] = R.useState(""),
          [query, Q] = R.useState(""),
          [action, F] = R.useState(""),
          [focus, S] = R.useState(null),
          [refresh, Rf] = R.useState(0),
          [loading, L] = R.useState(false),
          [page, setPage] = R.useState(1);
        const criteria = new URLSearchParams({page: String(page)});
        if (query.trim()) {
          criteria.set("q", query.trim());
          const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
          if (zone) criteria.set("tz", zone);
        }
        if (action) criteria.set("action", action);
        const path = chosen.url + "?" + criteria;
        R.useEffect(() => {
          if (!router.isReady) return;
          const ctl = new AbortController();
          L(true);
          E("");
          const timer = setTimeout(async () => {
            try {
              const raw = await api(path, {signal: ctl.signal});
              if (ctl.signal.aborted) return;
              if (!Array.isArray(raw?.results) || !Number.isSafeInteger(raw.count) || raw.count < raw.results.length ||
                  (raw.actions != null && (!Array.isArray(raw.actions) || raw.actions.some(code => typeof code !== "string"))) ||
                  (raw.pages != null && (!Number.isSafeInteger(raw.pages) || raw.pages < 1)) ||
                  (raw.page != null && (!Number.isSafeInteger(raw.page) || raw.page < 1 || raw.page > raw.pages))) throw new Error();
              if (Number.isSafeInteger(raw.page) && raw.page !== page && raw.page > 0) {
                setPage(raw.page);
                return;
              }
              const rows = raw.results.map(row => entry(chosen, row));
              const actions = Array.isArray(raw.actions) ? raw.actions : rows.map(r => r.code);
              D({path, count:raw.count, rows, actions,
                 pages: raw.pages || Math.max(1, Math.ceil(raw.count / 50))});
            } catch (error) {
              if (!ctl.signal.aborted) {
                D(null);
                E("Günlük kayıtları alınamadı.");
              }
            } finally {
              if (!ctl.signal.aborted) L(false);
            }
          }, query.trim() ? 220 : 0);
          return () => { clearTimeout(timer); ctl.abort(); };
        }, [router.isReady, path, refresh]);
        const current = record?.path === path ? record : null;
        const shown = current?.rows || [];
        const options = Array.from(new Set([...(record?.actions || []), action].filter(Boolean)));
        const totalPages = current?.pages || 1;
        function switchPage(n) {
          S(null);
          setPage(n);
        }
        return h(
          "div",
          { className: "policy-module pcy-page pr-page pr-logs" },
          h(
            Header,
            {
              title: "Politika günlüğü",
              description:
                "Kullanıcı ve istemci atamalarını, bağlantıları ve uygulama sonuçlarını izleyin.",
              icon: "scroll-text",
            },
            h(Btn, {
              label: "Yenile",
              icon: "refresh-cw",
              disabled: loading,
              onClick: () => Rf((k) => k + 1),
            }),
          ),
          h(
            "div",
            { className: "pr-log-layout" },
            h(
              "nav",
              { className: "pr-log-nav", "aria-label": "Kayıt türü" },
              h("h2", null, "Kayıt türü"),
              sources.map((s) =>
                h(
                  Link,
                  {
                    key: s.key,
                    href: "/modules/policy/logs/?kayit=" + s.key,
                    shallow: true,
                    scroll: false,
                    "aria-current": s.key === chosen.key ? "page" : undefined,
                  },
                  h(Icon, { name: s.icon, size: 17 }),
                  s.label,
                ),
              ),
            ),
            h(
              "section",
              { className: "pr-panel", "aria-labelledby": "pr-feed" },
              h(
                "div",
                { className: "pr-panel-head" },
                h("h2", { id: "pr-feed" }, chosen.label),
                h(
                  "span",
                  { className: "pr-total" },
                  (current?.count ?? "—") + " kayıt",
                ),
              ),
              h(
                "div",
                { className: "pr-log-filters" },
                h(Search, {
                  value: query,
                  onChange: value => { setPage(1); Q(value); },
                  label: "Tüm kayıtlarda ara",
                }),
                h(
                  "select",
                  {
                    "aria-label": "Eylem filtresi",
                    value: action,
                    onChange: (e) => { setPage(1); F(e.target.value); },
                  },
                  h("option", { value: "" }, "Tüm eylemler"),
                  options.map((code) =>
                    h("option", { key: code, value: code }, actionLabel(code)),
                  ),
                ),
              ),
              h(Msg, { retry: () => Rf((k) => k + 1) }, problem),
              h(
                "div",
                { className: "pr-table-wrap" },
                h(
                  "table",
                  { className: "pr-log-table", "aria-label": chosen.label },
                  h(
                    "thead",
                    null,
                    h(
                      "tr",
                      null,
                      [
                        "Tarih",
                        chosen.subject,
                        "Eylem",
                        "Açıklama",
                        "Ayrıntı",
                      ].map((s) => h("th", { key: s, scope: "col" }, s)),
                    ),
                  ),
                  h(
                    "tbody",
                    null,
                    shown.map((row) =>
                      h(
                        "tr",
                        { key: row.id },
                        h("td", null, row.when),
                        h("td", null, text(row.subject)),
                        h(
                          "td",
                          null,
                          h(
                            "span",
                            {
                              className:
                                "pr-tag" +
                                (/failed|disconnected/.test(row.code)
                                  ? " pr-bad"
                                  : /applied|connected|assigned|reverted/.test(row.code)
                                    ? " pr-good"
                                    : ""),
                            },
                            actionLabel(row.code),
                          ),
                        ),
                        h(
                          "td",
                          null,
                          h(
                            "span",
                            { className: "pr-excerpt" },
                            text(row.description),
                          ),
                        ),
                        h(
                          "td",
                          null,
                          h(Btn, {
                            label: "Kayıt ayrıntıları",
                            icon: "eye",
                            mini: true,
                            onClick: () => S(row),
                          }),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              !shown.length &&
                h(
                  "p",
                  { className: "pr-empty", role: "status" },
                  loading
                    ? "Kayıtlar yükleniyor…"
                    : problem
                      ? "Kayıtlar yüklenemedi."
                      : query || action
                        ? "Aramanızla eşleşen kayıt yok."
                        : "Bu türde kayıt yok.",
                ),
              h(Pager, {
                page,
                total: totalPages,
                count: current?.count ?? "—",
                setPage: switchPage,
              }),
            ),
          ),
          focus &&
            h(
              Modal,
              { title: "Kayıt ayrıntıları", onClose: () => S(null) },
              h(
                "div",
                { className: "pr-scroll" },
                h(Values, { rows: focus.details }),
              ),
              h(
                "div",
                { className: "pr-foot" },
                h(Btn, { label: "Kapat", onClick: () => S(null) }),
              ),
            ),
        );
      }
    },
    2496: (e, t, l) => {
      "use strict";
      (Object.defineProperty(t, "__esModule", { value: !0 }),
        !(function (e, t) {
          for (var l in t)
            Object.defineProperty(e, l, { enumerable: !0, get: t[l] });
        })(t, {
          default: function () {
            return r;
          },
          noSSR: function () {
            return n;
          },
        }));
      let a = l(2687);
      (l(7876), l(4232));
      let s = a._(l(295));
      function i(e) {
        return { default: (null == e ? void 0 : e.default) || e };
      }
      function n(e, t) {
        return (delete t.webpack, delete t.modules, e(t));
      }
      function r(e, t) {
        let l = s.default,
          a = {
            loading: (e) => {
              let { error: t, isLoading: l, pastDelay: a } = e;
              return null;
            },
          };
        e instanceof Promise
          ? (a.loader = () => e)
          : "function" == typeof e
            ? (a.loader = e)
            : "object" == typeof e && (a = { ...a, ...e });
        let r = (a = { ...a, ...t }).loader;
        return (a.loadableGenerated &&
          ((a = { ...a, ...a.loadableGenerated }), delete a.loadableGenerated),
        "boolean" != typeof a.ssr || a.ssr)
          ? l({
              ...a,
              loader: () =>
                null != r ? r().then(i) : Promise.resolve(i(() => null)),
            })
          : (delete a.webpack, delete a.modules, n(l, a));
      }
      ("function" == typeof t.default ||
        ("object" == typeof t.default && null !== t.default)) &&
        void 0 === t.default.__esModule &&
        (Object.defineProperty(t.default, "__esModule", { value: !0 }),
        Object.assign(t.default, t),
        (e.exports = t.default));
    },
    2952: (e, t, l) => {
      "use strict";
      l.d(t, { f: () => s, u: () => a });
      var [a, s] = (0, l(9427).q)({
        name: "CardContext",
        strict: !0,
        errorMessage:
          "useCardContext: `context` is undefined. Seems you forgot to wrap component within <Card />",
      });
    },
    6581: (e, t, l) => {
      "use strict";
      (Object.defineProperty(t, "__esModule", { value: !0 }),
        Object.defineProperty(t, "LoadableContext", {
          enumerable: !0,
          get: function () {
            return a;
          },
        }));
      let a = l(2687)._(l(4232)).default.createContext(null);
    },
    7808: (e, t, l) => {
      "use strict";
      l.d(t, { U: () => u });
      var a = l(2952),
        s = l(639),
        i = l(8178),
        n = l(16),
        r = l(7876),
        o = (0, s.Rf)((e, t) => {
          var l;
          let { as: s, className: o, children: u, ...c } = e,
            d = (0, i.zD)(t),
            { slots: _, classNames: m } = (0, a.f)(),
            p = (0, n.cn)(null == m ? void 0 : m.body, o);
          return (0, r.jsx)(s || "div", {
            ref: d,
            className: null == (l = _.body) ? void 0 : l.call(_, { class: p }),
            ...c,
            children: u,
          });
        });
      o.displayName = "HeroUI.CardBody";
      var u = o;
    },
    7822: (e, t, l) => {
      "use strict";
      l.d(t, { Z: () => h });
      var a = l(2952),
        s = l(7319),
        i = l(16),
        n = l(4232),
        r = l(1044),
        o = l(6607),
        u = l(1682),
        c = l(7480),
        d = l(639),
        _ = l(4103),
        m = l(4931),
        p = l(8178),
        y = l(6807),
        b = l(8767),
        f = l(7876),
        g = (0, d.Rf)((e, t) => {
          let {
            children: l,
            context: g,
            Component: h,
            isPressable: k,
            disableAnimation: v,
            disableRipple: w,
            getCardProps: j,
            getRippleProps: x,
          } = (function (e) {
            var t, l, a, b;
            let f = (0, c.o)(),
              [g, h] = (0, d.rE)(e, s.Nr.variantKeys),
              {
                ref: k,
                as: v,
                children: w,
                onClick: j,
                onPress: x,
                autoFocus: E,
                className: P,
                classNames: C,
                allowTextSelectionOnPress: D = !0,
                ...S
              } = g,
              T = (0, p.zD)(k),
              N = v || (e.isPressable ? "button" : "div"),
              A = "string" == typeof N,
              O =
                null !=
                  (l =
                    null != (t = e.disableAnimation)
                      ? t
                      : null == f
                        ? void 0
                        : f.disableAnimation) && l,
              L =
                null !=
                  (b =
                    null != (a = e.disableRipple)
                      ? a
                      : null == f
                        ? void 0
                        : f.disableRipple) && b,
              R = (0, i.cn)(null == C ? void 0 : C.base, P),
              { onClear: M, onPress: H, ripples: F } = (0, y.k)(),
              I = (0, n.useCallback)(
                (e) => {
                  L || O || (T.current && H(e));
                },
                [L, O, T, H],
              ),
              { buttonProps: U, isPressed: V } = (0, u.l)(
                {
                  onPress: (0, _.cy)(x, I),
                  elementType: v,
                  isDisabled: !e.isPressable,
                  onClick: j,
                  allowTextSelectionOnPress: D,
                  ...S,
                },
                T,
              ),
              { hoverProps: G, isHovered: K } = (0, o.M)({
                isDisabled: !e.isHoverable,
                ...S,
              }),
              {
                isFocusVisible: B,
                isFocused: X,
                focusProps: W,
              } = (0, r.o)({ autoFocus: E }),
              z = (0, n.useMemo)(
                () => (0, s.Nr)({ ...h, disableAnimation: O }),
                [(0, _.t6)(h), O],
              ),
              Y = (0, n.useMemo)(
                () => ({
                  slots: z,
                  classNames: C,
                  disableAnimation: O,
                  isDisabled: e.isDisabled,
                  isFooterBlurred: e.isFooterBlurred,
                  fullWidth: e.fullWidth,
                }),
                [z, C, e.isDisabled, e.isFooterBlurred, O, e.fullWidth],
              ),
              Z = (0, n.useCallback)(
                (t = {}) => ({
                  ref: T,
                  className: z.base({ class: R }),
                  tabIndex: e.isPressable ? 0 : -1,
                  "data-hover": (0, _.sE)(K),
                  "data-pressed": (0, _.sE)(V),
                  "data-focus": (0, _.sE)(X),
                  "data-focus-visible": (0, _.sE)(B),
                  "data-disabled": (0, _.sE)(e.isDisabled),
                  ...(0, _.v6)(
                    e.isPressable ? { ...U, ...W, role: "button" } : {},
                    e.isHoverable ? G : {},
                    (0, m.$)(S, { enabled: A }),
                    (0, m.$)(t),
                  ),
                }),
                [
                  T,
                  z,
                  R,
                  A,
                  e.isPressable,
                  e.isHoverable,
                  e.isDisabled,
                  K,
                  V,
                  B,
                  U,
                  W,
                  G,
                  S,
                ],
              ),
              $ = (0, n.useCallback)(
                () => ({ ripples: F, onClear: M }),
                [F, M],
              );
            return {
              context: Y,
              domRef: T,
              Component: N,
              classNames: C,
              children: w,
              isHovered: K,
              isPressed: V,
              disableAnimation: O,
              isPressable: e.isPressable,
              isHoverable: e.isHoverable,
              disableRipple: L,
              handlePress: I,
              isFocusVisible: B,
              getCardProps: Z,
              getRippleProps: $,
            };
          })({ ...e, ref: t });
          return (0, f.jsxs)(h, {
            ...j(),
            children: [
              (0, f.jsx)(a.u, { value: g, children: l }),
              k && !v && !w && (0, f.jsx)(b.j, { ...x() }),
            ],
          });
        });
      g.displayName = "HeroUI.Card";
      var h = g;
    },
    8309: (e, t, l) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/policy/logs",
        function () {
          return l(2179);
        },
      ]);
    },
    8557: (e, t, l) => {
      "use strict";
      l.d(t, { A: () => s });
      var a = l(7876);
      function s(e) {
        let { children: t } = e;
        return (0, a.jsx)("div", { className: "policy-module", children: t });
      }
    },
    8847: (e, t, l) => {
      e.exports = l(2496);
    },
  },
  (e) => {
    (e.O(0, [407, 184, 40, 122, 916, 636, 593, 792], () => e((e.s = 8309))),
      (_N_E = e.O()));
  },
]);
