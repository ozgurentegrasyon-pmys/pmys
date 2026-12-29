(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [573],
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
    4853: (e, a, s) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/policy/laps",
        function () {
          return s(8084);
        },
      ]);
    },
    8084: (e, a, s) => {
      "use strict";
      const moduleUi = s(81011);

      (s.r(a), s.d(a, { default: () => T }));
      var t = s(7876),
        r = s(8557),
        i = s(4232),
        l = s(3960),
        n = s(5097),
        o = s(7580),
        c = s(5667),
        d = s(8320),
        u = s(397),
        h = s(7955),
        m = s(5712),
        x = s(4094),
        j = s(9701),
        p = s(1577),
        g = s(7727),
        y = s(1506),
        f = s(3305),
        v = s(2164),
        b = s(914),
        k = s(2168),
        w = s(7717);
      async function apiError(response, fallback) {
        try {
          const data = await response.json();
          const value = data.detail || data.non_field_errors?.[0];
          if (typeof value === "string" && value.trim())
            return Object.assign(new Error(value.trim()), { status: response.status });
          if (data.name)
            return new Error(
              "Politika adını kontrol edin. Aynı adla başka bir politika kayıtlı olabilir.",
            );
          if (data.account_name_override)
            return new Error("Atama için geçerli bir yerel hesap adı girin.");
        } catch {}
        return new Error(fallback + " (HTTP " + response.status + ").");
      }
      let N = "/api/modules/policy",
        S = {
          async listClients() {
            let e = await fetch("".concat(N, "/laps/api/clients/"));
            if (!e.ok) throw await apiError(e, "İstemci durumları alınamadı");
            return e.json();
          },
          async rotate(e) {
            let a = await fetch(
              ""
                .concat(N, "/laps/api/clients/")
                .concat(encodeURIComponent(e), "/rotate/"),
              { method: "POST" },
            );
            if (!a.ok) throw await apiError(a, "Yenileme isteği gönderilemedi");
            return a.json();
          },
          async bulkRotate(e) {
            let a = await fetch(
              "".concat(N, "/laps/api/clients/bulk-rotate/"),
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ keys: e }),
              },
            );
            if (!a.ok && a.status !== 400)
              throw await apiError(a, "Toplu yenileme isteği gönderilemedi");
            const result = await a.json();
            if (!a.ok && !Array.isArray(result.errors))
              throw new Error(
                result.detail || "Toplu yenileme isteği gönderilemedi.",
              );
            return result;
          },
          async history(e) {
            let a = await fetch(
              ""
                .concat(N, "/laps/api/clients/")
                .concat(encodeURIComponent(e), "/history/"),
            );
            if (!a.ok) throw Error("Parola geçmişi alınamadı.");
            return a.json();
          },
          async listPolicies() {
            let e = await fetch(
              "".concat(N, "/laps/api/policies/?paginate=false"),
            );
            if (!e.ok) throw await apiError(e, "Parola politikaları alınamadı");
            return e.json();
          },
          async savePolicy(e) {
            if (e.id) {
              let a = await fetch(
                "".concat(N, "/laps/api/policies/").concat(e.id, "/"),
                {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(e),
                },
              );
              if (!a.ok) throw await apiError(a, "Politika kaydedilemedi");
              return a.json();
            }
            let a = await fetch("".concat(N, "/laps/api/policies/"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(e),
            });
            if (!a.ok) throw await apiError(a, "Politika kaydedilemedi");
            return a.json();
          },
          async deletePolicy(policy) {
            const revision = policy.revision ? "?revision=" + encodeURIComponent(policy.revision) : "";
            let a = await fetch(
              N + "/laps/api/policies/" + policy.id + "/" + revision,
              { method: "DELETE" },
            );
            if (!a.ok) throw await apiError(a, "Politika silinemedi");
            return !0;
          },
          async clientAccounts(e) {
            let a = await fetch(
              ""
                .concat(N, "/laps/api/clients/")
                .concat(encodeURIComponent(e), "/accounts/"),
            );
            if (!a.ok)
              throw await apiError(a, "Yönetilen hesap bilgisi alınamadı");
            return a.json();
          },
          async clientEffectivePolicy(e) {
            let a = ""
                .concat(N, "/laps/api/clients/")
                .concat(encodeURIComponent(e), "/effective-policy/"),
              s = await fetch(a);
            if (!s.ok) throw await apiError(s, "Politika bilgisi alınamadı");
            return s.json();
          },
          async createAssignment(e) {
            let a = await fetch("".concat(N, "/laps/api/assignments/"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(e),
            });
            if (!a.ok) throw await apiError(a, "Atama kaydedilemedi");
            return a.json();
          },
          async listAssignments() {
            let e = await fetch("".concat(N, "/laps/api/assignments/list/"));
            if (!e.ok) throw await apiError(e, "Atamalar alınamadı");
            return e.json();
          },
          async deleteAssignment(e) {
            let a = await fetch(
              "".concat(N, "/laps/api/assignments/").concat(e, "/"),
              { method: "DELETE" },
            );
            if (!a.ok) throw await apiError(a, "Atama silinemedi");
            return !0;
          },
          async listLogs(e) {
            let a = new URL(
              "".concat(N, "/laps/api/logs/"),
              window.location.origin,
            );
            Object.entries(e || {}).forEach((e) => {
              let [s, t] = e;
              null != t && String(t).length && a.searchParams.set(s, String(t));
            });
            let s = await fetch(a.toString());
            if (!s.ok) throw await apiError(s, "Erişim kayıtları alınamadı");
            return s.json();
          },
          async createGrant(payload) {
            const response = await fetch(N + "/laps/api/grants/", {
              method: "POST",
              cache: "no-store",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
            if (!response.ok)
              throw await apiError(response, "Görüntüleme izni alınamadı");
            return response.json();
          },
          async getSecretWithGrant(client, grant) {
            const response = await fetch(
              N +
                "/laps/api/clients/" +
                encodeURIComponent(client) +
                "/secret/",
              {
                cache: "no-store",
                headers: { "X-LAPS-Grant": grant },
              },
            );
            if (response.status !== 200)
              throw await apiError(response, "Parola görüntülenemedi");
            return response.json();
          },
        };
      function C(e) {
        if (!e) return "-";
        try {
          return new Date(e).toLocaleString("tr-TR");
        } catch (a) {
          return e;
        }
      }
      function P(e) {
        if (!e) return "na";
        let a = Date.now(),
          s = new Date(e).getTime();
        if (isNaN(s)) return "na";
        let t = (s - a) / 864e5;
        return t < 0 ? "expired" : t <= 7 ? "soon" : "ok";
      }
      function T() {
        let [e, a] = (0, i.useState)("clients"),
          [s, l] = (0, i.useState)([]),
          [n, o] = (0, i.useState)(!1);
        const [failed, setFailed] = i.useState("");
        const latest = i.useRef(0);
        async function fetchPolicies() {
          const request = ++latest.current;
          o(true);
          try {
            const rows = await S.listPolicies();
            if (request !== latest.current) return;
            if (!Array.isArray(rows))
              throw Error("Politika listesi okunamadı.");
            l(rows);
            setFailed("");
          } catch (error) {
            if (request === latest.current)
              setFailed(error.message || "Politika listesi alınamadı.");
          } finally {
            if (request === latest.current) o(false);
          }
        }
        return (
          i.useEffect(() => {
            fetchPolicies();
          }, []),
          (0, t.jsxs)(r.A, {
            children: [
              (0, t.jsxs)("section", {
                className: "pcy-page pcy-laps",
                children: [
                  (0, t.jsxs)("header", {
                    className: "pm-page-head",
                    children: [
                      (0, t.jsx)(moduleUi.Icon, {
                        name: "key-round",
                        size: 24,
                      }),
                      (0, t.jsxs)("div", {
                        className: "pm-heading-copy",
                        children: [
                          (0, t.jsx)("h1", {
                            children: "Yerel yönetici parolaları",
                          }),
                          (0, t.jsx)("p", {
                            children:
                              "İstemci parolalarının geçerliliğini izleyin, yenileme kurallarını ve erişim kayıtlarını yönetin.",
                          }),
                        ],
                      }),
                    ],
                  }),
                  failed &&
                    t.jsxs("div", {
                      role: "alert",
                      className: "pcy-error",
                      children: [
                        failed,
                        t.jsx("button", {
                          className: "pm-button",
                          disabled: n,
                          onClick: fetchPolicies,
                          children: "Yeniden dene",
                        }),
                      ],
                    }),
                  (0, t.jsxs)(k.r, {
                    selectedKey: e,
                    onSelectionChange: (e) => a(e),
                    className: "pcy-laps-tabs",
                    variant: "light",
                    "aria-label": "LAPS bölümleri",
                    children: [
                      (0, t.jsx)(
                        w.i,
                        {
                          textValue: "İstemciler",
                          title: (0, t.jsxs)("span", {
                            className: "pcy-tab-name",
                            children: [
                              (0, t.jsx)(moduleUi.Icon, {
                                name: "monitor",
                                size: 16,
                              }),
                              "İstemciler",
                            ],
                          }),
                          children: (0, t.jsx)(A, {
                            policies: s,
                            refreshPolicies: fetchPolicies,
                          }),
                        },
                        "clients",
                      ),
                      (0, t.jsx)(
                        w.i,
                        {
                          textValue: "Politikalar",
                          title: (0, t.jsxs)("span", {
                            className: "pcy-tab-name",
                            children: [
                              (0, t.jsx)(moduleUi.Icon, {
                                name: "policies",
                                size: 16,
                              }),
                              "Politikalar",
                            ],
                          }),
                          children: (0, t.jsx)(z, {
                            policies: s,
                            loading: n,
                            onChanged: fetchPolicies,
                          }),
                        },
                        "policies",
                      ),
                      (0, t.jsx)(
                        w.i,
                        {
                          textValue: "Atamalar",
                          title: (0, t.jsxs)("span", {
                            className: "pcy-tab-name",
                            children: [
                              (0, t.jsx)(moduleUi.Icon, {
                                name: "list-checks",
                                size: 16,
                              }),
                              "Atamalar",
                            ],
                          }),
                          children: (0, t.jsx)(E, {}),
                        },
                        "assign",
                      ),
                      (0, t.jsx)(
                        w.i,
                        {
                          textValue: "Erişim kayıtları",
                          title: (0, t.jsxs)("span", {
                            className: "pcy-tab-name",
                            children: [
                              (0, t.jsx)(moduleUi.Icon, {
                                name: "scroll-text",
                                size: 16,
                              }),
                              "Erişim kayıtları",
                            ],
                          }),
                          children: (0, t.jsx)(L, {}),
                        },
                        "audit",
                      ),
                    ],
                  }),
                ],
              }),
            ],
          })
        );
      }
      function A(e) {
        var a;
        let { policies: s, refreshPolicies: r } = e,
          [n, k] = (0, i.useState)([]),
          [w, _] = (0, i.useState)(!1),
          [N, T] = (0, i.useState)(""),
          [A, z] = (0, i.useState)(!1),
          [E, L] = (0, i.useState)("all"),
          [V, Z] = (0, i.useState)("hostname"),
          [K, B] = (0, i.useState)({}),
          [O, U] = (0, i.useState)(null),
          [Y, I] = (0, i.useState)({}),
          [G, W] = (0, i.useState)({}),
          [X, J] = (0, i.useState)({}),
          [F, q] = (0, i.useState)(""),
          [Q, $] = (0, i.useState)(null),
          [ee, ea] = (0, i.useState)(!1),
          [es, et] = (0, i.useState)(0),
          er = (0, i.useRef)({ generation: 0, expiresAt: 0, pending: false });
        const revealInput = (0, i.useRef)(null),
          rowsRef = (0, i.useRef)([]),
          listRequest = (0, i.useRef)(0),
          refreshing = (0, i.useRef)(false),
          submitting = (0, i.useRef)(false),
          [sending, setSending] = (0, i.useState)(false),
          [notice, setNotice] = (0, i.useState)(""),
          [listError, setListError] = (0, i.useState)("");
        const [assigning, setAssigning] = i.useState(false);
        const [detailError, setDetailError] = i.useState("");
        const detailsId = i.useRef(0);
        const detailClient =
          O && (n.find((client) => client.uuid === O.uuid) || O);
        function storeRows(rows) {
          rowsRef.current = rows;
          k(rows);
          B((selected) =>
            Object.fromEntries(
              Object.entries(selected).filter(
                ([id, checked]) =>
                  checked && rows.some((row) => row.uuid === id),
              ),
            ),
          );
        }
        function canReveal(client) {
          return (
            !!client?.has_secret &&
            client.rotation_status !== "pending" &&
            !submitting.current
          );
        }
        function canRotate(client) {
          return client.rotation_status !== "pending" && !client.rotation_blocker;
        }
        function rotationText(client) {
          if (client.rotation_status === "pending")
            return "Yenileme bekleniyor. Ajanın sonucu henüz gelmedi.";
          if (client.rotation_blocker) return client.rotation_blocker;
          if (client.rotation_status === "failed")
            return (
              "Yenileme başarısız. " +
              (client.rotation_error || "Ajan parolayı doğrulayamadı.")
            );
          if (client.rotation_status === "completed" && client.has_secret)
            return "Parola yenilendi ve ajan tarafından doğrulandı.";
          return client.has_secret
            ? ""
            : "Ajan tarafından doğrulanmış parola yok.";
        }
        async function en(quiet = false) {
          if (quiet && refreshing.current) return;
          const request = ++listRequest.current;
          refreshing.current = true;
          if (!quiet) _(!0);
          try {
            const rows = await S.listClients();
            if (listRequest.current !== request) return;
            if (!Array.isArray(rows))
              throw new Error("İstemci durumları okunamadı.");
            const before = rowsRef.current;
            if (er.current.device) {
              const current = rows.find(
                (row) => row.uuid === er.current.device,
              );
              const previous = before.find(
                (row) => row.uuid === er.current.device,
              );
              if (
                !canReveal(current) ||
                current.rotation_status !== previous?.rotation_status ||
                current.expires_at !== previous?.expires_at
              )
                dismissReveal();
            }
            storeRows(rows);
            if (historyDevice.current && !rows.some((row) => row.uuid === historyDevice.current))
              closeClient();
            setListError("");
            const detailId = historyDevice.current;
            if (
              detailId &&
              rows.some(
                (row) =>
                  row.uuid === detailId && row.rotation_status === "completed",
              ) &&
              before.some(
                (row) =>
                  row.uuid === detailId && row.rotation_status === "pending",
              )
            )
              loadHistory(detailId);
          } catch (error) {
            if (listRequest.current !== request) return;
            dismissReveal();
            setListError(
              error instanceof TypeError
                ? "İstemci durumları alınamadı. Bağlantıyı kontrol edin."
                : error.message,
            );
          } finally {
            if (listRequest.current === request) {
              refreshing.current = false;
              _(!1);
            }
          }
        }
        const waiting = n.some(
          (client) => client.rotation_status === "pending",
        );
        (0, i.useEffect)(() => {
          const refreshVisible = () => {
            if (document.visibilityState !== "hidden") en(true);
          };
          const timer = setInterval(refreshVisible, waiting ? 3000 : 15000);
          document.addEventListener("visibilitychange", refreshVisible);
          return () => {
            clearInterval(timer);
            document.removeEventListener("visibilitychange", refreshVisible);
          };
        }, [waiting]);
        ((0, i.useEffect)(() => {
          en();
          return () => {
            listRequest.current += 1;
          };
        }, []),
          i.useEffect(() => {
            if (O) loadAccount(O.uuid);
            return () => {
              detailsId.current++;
            };
          }, [O]));
        async function loadAccount(id) {
          const request = ++detailsId.current;
          setDetailError("");
          I((rows) => ({ ...rows, [id]: undefined }));
          W((rows) => ({ ...rows, [id]: null }));
          J((rows) => ({ ...rows, [id]: null }));
          const [account, active] = await Promise.allSettled([
            S.clientAccounts(id),
            S.clientEffectivePolicy(id),
          ]);
          if (request !== detailsId.current || historyDevice.current !== id)
            return;
          I((rows) => ({
            ...rows,
            [id]:
              account.status === "fulfilled" && Array.isArray(account.value)
                ? account.value
                : null,
          }));
          if (active.status === "fulfilled") {
            const target = active.value;
            W((rows) => ({ ...rows, [id]: target?.policy?.id || null }));
            J((rows) => ({ ...rows, [id]: target || {} }));
            q(target?.account_name_override || "");
          } else setDetailError("Geçerli politika alınamadı.");
        }
        async function assignPolicy() {
          const id = O?.uuid;
          const policy = G[id];
          if (!id || !policy || assigning) return;
          const blocked = s.find((item) => item.id === policy)?.rotation_blocker;
          if (blocked) return setNotice(blocked);
          if (F.trim() && !accountPattern.test(F.trim()))
            return setNotice("Geçerli bir yerel hesap adı girin.");
          setAssigning(true);
          setNotice("");
          try {
            const saved = await S.createAssignment({
              target_type: "client",
              target_id: id,
              policy,
              account_name_override: F.trim(),
            });
            if (!saved?.id || saved.target_id !== id || saved.policy !== policy || !saved.enabled)
              throw Error("Atama doğrulanamadı. Geçerli politikayı kontrol edin.");
            await en(false);
            if (historyDevice.current !== id) return;
            await Promise.all([loadAccount(id), loadHistory(id)]);
            if (historyDevice.current === id) setNotice("Atama kaydedildi.");
          } catch (error) {
            if (historyDevice.current === id)
              setNotice(error.message || "Politika atanamadı.");
          } finally {
            setAssigning(false);
          }
        }
        let ec = (0, i.useMemo)(() => {
          const normalize = (value) =>
            String(value || "").toLocaleLowerCase("tr-TR").replace(/ı/g, "i")
              .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
          let e = normalize(N.trim()),
            a = (value) => !e || normalize(value).includes(e),
            s = n.filter(
              (e) =>
                (!A || e.is_active) &&
                ("all" === E || P(e.expires_at) === E) &&
                (a(e.hostname) ||
                  a(e.uuid) ||
                  a(e.ip_address) ||
                  a(e.mac_address)),
            );
          return (
            "hostname" === V &&
              (s = [...s].sort((e, a) =>
                (e.hostname || "").localeCompare(a.hostname || ""),
              )),
            "last" === V &&
              (s = [...s].sort(
                (e, a) =>
                  new Date(a.last_seen || 0).getTime() -
                  new Date(e.last_seen || 0).getTime(),
              )),
            "expires" === V &&
              (s = [...s].sort(
                (e, a) =>
                  new Date(e.expires_at || 8640000000000000).getTime() -
                  new Date(a.expires_at || 8640000000000000).getTime(),
              )),
            s
          );
        }, [n, N, A, V, E]);
        const selected = ec.filter((row) => K[row.uuid] === true);
        const ei = selected.map((row) => row.uuid);
        const el = selected.some((row) => !row.is_active) ? "warning" : "success";
        function clearReveal() {
          er.current.generation += 1;
          er.current.device = null;
          er.current.expiresAt = 0;
          er.current.pending = false;
          $(null);
          ea(false);
          et(0);
        }
        function dismissReveal() {
          clearReveal();
          eh(false);
          ex(null);
          ep("");
          ey("");
          ev(false);
        }
        function openReveal(client, account = null) {
          dismissReveal();
          const current = rowsRef.current.find(
            (row) => row.uuid === client.uuid,
          );
          if (!canReveal(current)) return;
          er.current.device = client.uuid;
          ex({ ...client, revealAccount: account });
          eh(true);
        }
        function isRevealCurrent() {
          return Boolean(
            ee &&
              Q &&
              Q.viewGeneration === er.current.generation &&
              Date.now() < er.current.expiresAt,
          );
        }
        async function copyReveal() {
          if (!isRevealCurrent()) return;
          if (navigator.clipboard?.writeText) {
            try {
              await navigator.clipboard.writeText(Q.password);
              return;
            } catch {
              if (!isRevealCurrent()) return;
            }
          }
          const field = revealInput.current;
          if (!field || !isRevealCurrent()) return;
          const previous = document.activeElement;
          const start = field.selectionStart;
          const end = field.selectionEnd;
          try {
            field.focus({ preventScroll: true });
            field.select();
            if (!document.execCommand("copy")) throw new Error();
          } catch {
            alert("Parola panoya kopyalanamadı.");
          } finally {
            field.setSelectionRange(start, end);
            if (previous && previous !== field)
              previous.focus({ preventScroll: true });
          }
        }
        async function confirmReveal() {
          if (!em || er.current.pending || ej.trim().length < 8) return;
          const current = rowsRef.current.find((row) => row.uuid === em.uuid);
          if (!canReveal(current)) {
            dismissReveal();
            return;
          }
          const generation = ++er.current.generation;
          er.current.device = em.uuid;
          er.current.pending = true;
          ev(true);
          try {
            const id = em.uuid || em.id || em.hostname;
            const authorization = await S.createGrant({
              client: id,
              reason: ej.trim(),
              ticket: eg.trim() || undefined,
              ttl: 60,
            });
            if (generation !== er.current.generation) return;
            if (typeof authorization.grant !== "string" || !authorization.grant)
              throw new Error("Görüntüleme izni alınamadı.");
            const response = await S.getSecretWithGrant(
              id,
              authorization.grant,
            );
            if (generation !== er.current.generation) return;
            if (
              !response ||
              typeof response.password !== "string" ||
              !response.password
            )
              throw new Error("Görüntülenecek parola yok.");
            if (
              em.revealAccount !== null &&
              response.account !== em.revealAccount
            )
              throw new Error("Seçilen hesap için görüntülenecek parola yok.");
            if (response.client_uuid != null && response.client_uuid !== em.uuid)
              throw new Error("Yanıt seçilen istemciye ait değil.");
            const seconds = Number(response.view_ttl_seconds ?? 15);
            if (!Number.isInteger(seconds) || seconds < 1 || seconds > 300)
              throw new Error("Parolanın görüntüleme süresi geçersiz.");
            er.current.expiresAt = Date.now() + seconds * 1000;
            $({
              ...response,
              viewGeneration: generation,
              viewTarget: em.hostname || id,
            });
            et(Math.ceil(seconds));
            ea(true);
            eh(false);
            ex(null);
            ep("");
            ey("");
            closeClient();
          } catch (error) {
            if (generation === er.current.generation) {
              const message =
                error instanceof TypeError || error instanceof SyntaxError
                  ? "Parola sunucusundan yanıt alınamadı."
                  : error.message;
              clearReveal();
              ev(false);
              alert(message);
            }
          } finally {
            if (generation === er.current.generation) {
              er.current.pending = false;
              ev(false);
            }
          }
        }
        (0, i.useEffect)(
          () => () => {
            er.current.generation += 1;
            er.current.expiresAt = 0;
          },
          [],
        );
        (0, i.useEffect)(() => {
          if (!ee || !Q) return;
          const refresh = () => {
            if (er.current.generation !== Q.viewGeneration) return;
            const remaining = Math.ceil(
              (er.current.expiresAt - Date.now()) / 1000,
            );
            if (remaining <= 0) clearReveal();
            else et(remaining);
          };
          const countdown = setInterval(refresh, 1000);
          const expiry = setTimeout(
            refresh,
            Math.max(0, er.current.expiresAt - Date.now()),
          );
          document.addEventListener("visibilitychange", refresh);
          window.addEventListener("focus", refresh);
          return () => {
            clearInterval(countdown);
            clearTimeout(expiry);
            document.removeEventListener("visibilitychange", refresh);
            window.removeEventListener("focus", refresh);
          };
        }, [ee, Q]);
        let [eu, eh] = (0, i.useState)(!1),
          [em, ex] = (0, i.useState)(null),
          [ej, ep] = (0, i.useState)(""),
          [eg, ey] = (0, i.useState)(""),
          [ef, ev] = (0, i.useState)(!1),
          [history, setHistory] = (0, i.useState)(null),
          [focusHistory, setFocusHistory] = (0, i.useState)(false);
        const historyRequest = (0, i.useRef)(0),
          historySection = (0, i.useRef)(null),
          historyDevice = (0, i.useRef)(null);
        async function requestRotation(selected, bulk = false) {
          if (submitting.current) return;
          const rows = rowsRef.current.filter(
            (row) =>
              selected.includes(row.uuid) && canRotate(row),
          );
          if (!rows.length) return;
          const question = bulk
            ? rows.length + " istemcinin yerel yönetici parolası yenilensin mi?"
            : "Bu istemcinin yerel yönetici parolası şimdi yenilensin mi?";
          if (!confirm(question)) return;
          submitting.current = true;
          setSending(true);
          dismissReveal();
          setNotice("");
          try {
            const ids = rows.map((row) => row.uuid);
            const result = bulk
              ? await S.bulkRotate(ids)
              : await S.rotate(ids[0]);
            const errors = Array.isArray(result?.errors) ? result.errors : [];
            const valid = bulk
              ? Array.isArray(result?.errors) &&
                typeof result.ok === "boolean" &&
                (result.ok || errors.length > 0) &&
                errors.every((item) => ids.includes(item?.key) && typeof item.error === "string")
              : result?.ok === true && !!result.meta?.task_id &&
                (!result.meta.client_uuid || result.meta.client_uuid === ids[0]);
            if (!valid)
              throw new Error(
                "Yenileme isteği doğrulanamadı. İstemci durumunu kontrol edin.",
              );
            const failed = new Set(errors.map((item) => String(item.key)));
            const accepted = new Set(ids.filter((id) => !failed.has(id)));
            ++listRequest.current;
            refreshing.current = false;
            _(!1);
            storeRows(
              rowsRef.current.map((row) =>
                accepted.has(row.uuid)
                  ? { ...row, rotation_status: "pending", rotation_error: "" }
                  : row,
              ),
            );
            B((chosen) =>
              Object.fromEntries(Object.entries(chosen).filter(([id]) => !accepted.has(id))),
            );
            const messages = [];
            if (accepted.size)
              messages.push(
                bulk
                  ? accepted.size +
                      " istemci için yenileme isteği kabul edildi."
                  : "Yenileme isteği kabul edildi.",
              );
            for (const item of errors) {
              const target = rows.find((row) => row.uuid === item.key);
              messages.push(
                (target?.hostname || item.key) +
                  ": " +
                  (item.error || "İstek kabul edilmedi."),
              );
            }
            setNotice(messages.join(" "));
          } catch (error) {
            dismissReveal();
            setNotice(
              error instanceof TypeError
                ? "Yenileme isteği gönderilemedi. Bağlantıyı kontrol edin."
                : error.message,
            );
          } finally {
            submitting.current = false;
            setSending(false);
          }
        }
        const selectedHistory = history?.device === O?.uuid ? history : null;
        function closeClient() {
          historyDevice.current = null;
          historyRequest.current += 1;
          setHistory(null);
          setFocusHistory(false);
          U(null);
        }
        function openClient(client, jumpToHistory = false) {
          dismissReveal();
          setNotice("");
          historyDevice.current = client.uuid;
          U(client);
          q("");
          setFocusHistory(jumpToHistory);
          loadHistory(client.uuid);
        }
        async function loadHistory(device) {
          if (historyDevice.current !== device) return;
          const request = ++historyRequest.current;
          setHistory({ device, status: "loading", rows: [] });
          try {
            const rows = await S.history(device);
            if (!Array.isArray(rows)) throw Error();
            if (request === historyRequest.current)
              setHistory({ device, status: "ready", rows });
          } catch {
            if (request === historyRequest.current)
              setHistory({ device, status: "error", rows: [] });
          }
        }
        (0, i.useEffect)(() => {
          const section = historySection.current;
          if (focusHistory && O && section) {
            section.focus({ preventScroll: true });
            section.scrollIntoView({ block: "start" });
          }
        }, [O?.uuid, focusHistory]);
        (0, i.useEffect)(
          () => () => {
            historyDevice.current = null;
            historyRequest.current += 1;
          },
          [],
        );
        return (0, t.jsxs)("section", {
          className: "pcy-laps-body",
          children: [
            (0, t.jsxs)("section", {
              className: "pm-card pcy-laps-list",
              children: [
                (0, t.jsxs)("header", {
                  className: "pcy-laps-list-head",
                  children: [
                    (0, t.jsxs)("div", {
                      className: "",
                      children: [
                        (0, t.jsxs)("h2", {
                          className: "pcy-panel-heading",
                          children: [
                            "İstemci hesapları",
                            (0, t.jsx)("span", {
                              "aria-label": ec.length + " istemci",
                              className: "pcy-count",
                              children: ec.length,
                            }),
                          ],
                        }),
                        (0, t.jsxs)("p", {
                          className: "pcy-help",
                          children: [
                            "Hesapları ve parola geçmişini görmek için bir istemci açın.",
                          ],
                        }),
                      ],
                    }),
                    (0, t.jsx)(o.T, {
                      startContent:
                        !w &&
                        (0, t.jsx)(moduleUi.Icon, {
                          name: "refresh-cw",
                          size: 16,
                        }),
                      className: "pm-button",
                      "data-tone": "neutral",
                      color: "primary",
                      variant: "flat",
                      onPress: () => en(),
                      isDisabled: w,
                      "aria-label": "Yenile",
                      children: w ? (0, t.jsx)(f.o, { size: "sm" }) : "Yenile",
                    }),
                  ],
                }),
                (0, t.jsxs)("div", {
                  className: "pcy-laps-filters",
                  children: [
                    (0, t.jsx)(l.r, {
                      label: "İstemci ara",
                      startContent: (0, t.jsx)(moduleUi.Icon, {
                        name: "search",
                        size: 16,
                      }),
                      "aria-label": "İstemci ara",
                      placeholder: "Bilgisayar adı, UUID, IP veya MAC",
                      value: N,
                      onChange: (e) => T(e.target.value),
                    }),
                    (0, t.jsxs)(g.d, {
                      "aria-label": "Parolanın geçerlilik durumu",
                      label: "Parola durumu",
                      popoverProps: { shouldCloseOnScroll: false, shouldBlockScroll: true },
                      selectedKeys: new Set([E]),
                      disallowEmptySelection: true,
                      onSelectionChange: (e) => L(Array.from(e)[0] || "all"),
                      className: "pcy-filter-control",
                      children: [
                        (0, t.jsx)(y.y, { children: "T\xfcm\xfc" }, "all"),
                        (0, t.jsx)(y.y, { children: "Geçerli" }, "ok"),
                        (0, t.jsx)(
                          y.y,
                          { children: "Süresi yakında dolacak" },
                          "soon",
                        ),
                        (0, t.jsx)(
                          y.y,
                          { children: "S\xfcresi doldu" },
                          "expired",
                        ),
                        (0, t.jsx)(y.y, { children: "Bilinmiyor" }, "na"),
                      ],
                    }),
                    (0, t.jsxs)(g.d, {
                      "aria-label": "Sıralama",
                      label: "Sırala",
                      popoverProps: { shouldCloseOnScroll: false, shouldBlockScroll: true },
                      selectedKeys: new Set([V]),
                      disallowEmptySelection: true,
                      onSelectionChange: (e) =>
                        Z(Array.from(e)[0] || "hostname"),
                      className: "pcy-filter-control",
                      children: [
                        (0, t.jsx)(
                          y.y,
                          { children: "Bilgisayar adı" },
                          "hostname",
                        ),
                        (0, t.jsx)(y.y, { children: "Son bağlantı" }, "last"),
                        (0, t.jsx)(
                          y.y,
                          { children: "Bitiş tarihi" },
                          "expires",
                        ),
                      ],
                    }),
                    (0, t.jsx)(p.Z, {
                      "aria-label": "Yalnızca çevrimiçi",
                      isSelected: A,
                      onValueChange: z,
                      children: "Yalnızca çevrimiçi",
                    }),
                  ],
                }),
                (notice || listError) &&
                  (0, t.jsx)("p", {
                    role: "status",
                    "aria-live": "polite",
                    className: "pcy-help",
                    children: [notice, listError].filter(Boolean).join(" "),
                  }),
                ei.length > 0 &&
                  (0, t.jsxs)("div", {
                    className: "pcy-bulk",
                    children: [
                      (0, t.jsxs)("span", {
                        className: "pcy-bulk-count",
                        children: [ei.length, " istemci seçili"],
                      }),
                      (0, t.jsx)(o.T, {
                        className: "pm-button",
                        "data-tone": "neutral",
                        variant: "bordered",
                        onPress: () => B({}),
                        "aria-label": "Se\xe7imi temizle",
                        children: "Seçimi temizle",
                      }),
                      (0, t.jsxs)(o.T, {
                        className: "pm-button",
                        color: el,
                        variant: "solid",
                        onPress: () => requestRotation(ei, true),
                        isDisabled:
                          sending ||
                          !n.some(
                            (row) =>
                              ei.includes(row.uuid) &&
                              canRotate(row),
                          ),
                        "aria-label": "Seçilen parolaları yenile",
                        children: ["Seçilen parolaları yenile"],
                      }),
                    ],
                  }),
                w &&
                  (0, t.jsx)("div", {
                    className: "flex items-center justify-center py-10",
                    children: (0, t.jsx)(f.o, { label: "Y\xfckleniyor..." }),
                  }),
                !w &&
                  0 === ec.length &&
                  (0, t.jsxs)("div", {
                    className:
                      "flex flex-col items-center justify-center py-12 text-sm text-gray-500",
                    children: [
                      (0, t.jsx)("div", {
                        className: "mb-2",
                        children: "G\xf6sterilecek kayıt yok.",
                      }),
                      (0, t.jsx)("div", {
                        children:
                          "Filtreleri değiştirin veya listeyi yenileyin.",
                      }),
                    ],
                  }),
                (0, t.jsxs)("div", {
                  className: "pcy-table-scroll",
                  tabIndex: 0,
                  role: "region",
                  "aria-label": "İstemci hesapları tablosu",
                  children: [
                    !w &&
                      ec.length > 0 &&
                      (0, t.jsxs)(c.j, {
                        "aria-label": "İstemciler tablosu",
                        children: [
                          (0, t.jsxs)(d.X, {
                            children: [
                              (0, t.jsx)(u.e, { children: "Se\xe7" }),
                              (0, t.jsx)(u.e, {
                                children: "Bilgisayar ve kimlik",
                              }),
                              (0, t.jsx)(u.e, { children: "Ağ adresleri" }),
                              (0, t.jsx)(u.e, { children: "Durum" }),
                              (0, t.jsx)(u.e, {
                                children: "Parolanın geçerlilik durumu",
                              }),
                              (0, t.jsx)(u.e, { children: "Son bağlantı" }),
                              (0, t.jsx)(u.e, { children: "Bitiş" }),
                              (0, t.jsx)(u.e, { children: "İşlem" }),
                            ],
                          }),
                          (0, t.jsx)(h.E, {
                            children: ec.map((e) => {
                              let a = P(e.expires_at);
                              return (0, t.jsxs)(
                                m.s,
                                {
                                  onClick: (a) => {
                                    ["input", "button", "svg", "path"].includes(
                                      a.target.tagName.toLowerCase(),
                                    ) || openClient(e);
                                  },
                                  className: e.is_active
                                    ? "bg-emerald-50/10 hover:bg-emerald-50/30 cursor-pointer"
                                    : "bg-rose-50/10 hover:bg-rose-50/30 cursor-pointer",
                                  children: [
                                    (0, t.jsx)(x.w, { "data-field": "Seç",
                                      children: (0, t.jsx)(v.A, {
                                        "aria-label": "se\xe7 ".concat(
                                          e.hostname || e.uuid,
                                        ),
                                        isSelected: K[e.uuid] === true,
                                        onValueChange: (a) =>
                                          B((s) => ({ ...s, [e.uuid]: a })),
                                        onClick: (e) => e.stopPropagation(),
                                      }),
                                    }),
                                    (0, t.jsx)(x.w, { "data-field": "İstemci",
                                      children: (0, t.jsxs)("div", {
                                        className: "pcy-cell-lines",
                                        children: [
                                          (0, t.jsxs)("div", {
                                            className: "flex flex-col",
                                            children: [
                                              (0, t.jsx)("span", {
                                                className: "font-medium",
                                                children: e.hostname || "-",
                                              }),
                                              (0, t.jsxs)("span", {
                                                className:
                                                  "text-xs text-gray-500",
                                                children: ["#", e.id],
                                              }),
                                            ],
                                          }),
                                          (0, t.jsx)("small", {
                                            className: "pcy-uuid",
                                            title: "UUID",
                                            children: e.uuid,
                                          }),
                                        ],
                                      }),
                                    }),
                                    (0, t.jsx)(x.w, { "data-field": "Ağ adresleri",
                                      children: (0, t.jsxs)("div", {
                                        className: "pcy-cell-lines",
                                        children: [
                                          (0, t.jsx)("span", {
                                            title: "IP",
                                            children: e.ip_address || "-",
                                          }),
                                          (0, t.jsx)("small", {
                                            title: "MAC",
                                            children: e.mac_address || "-",
                                          }),
                                        ],
                                      }),
                                    }),
                                    (0, t.jsx)(x.w, { "data-field": "Bağlantı",
                                      children: (0, t.jsxs)("div", {
                                        className: "flex items-center gap-2",
                                        children: [
                                          (0, t.jsx)("span", {
                                            className:
                                              "h-2.5 w-2.5 rounded-full ".concat(
                                                e.is_active
                                                  ? "bg-emerald-500"
                                                  : "bg-rose-500",
                                              ),
                                          }),
                                          e.is_active
                                            ? (0, t.jsx)(j.R, {
                                                className: "pcy-chip",
                                                "data-tone": "success",
                                                size: "sm",
                                                color: "success",
                                                variant: "flat",
                                                children: "Çevrimiçi",
                                              })
                                            : (0, t.jsx)(j.R, {
                                                className: "pcy-chip",
                                                "data-tone": "danger",
                                                size: "sm",
                                                color: "danger",
                                                variant: "flat",
                                                children: "Çevrimdışı",
                                              }),
                                        ],
                                      }),
                                    }),
                                    (0, t.jsx)(x.w, { "data-field": "Parola durumu",
                                      children: (0, t.jsxs)("div", {
                                        className: "pcy-cell-lines",
                                        children: [
                                          "ok" === a
                                            ? (0, t.jsx)(j.R, {
                                                className: "pcy-chip",
                                                "data-tone": "success",
                                                size: "sm",
                                                color: "success",
                                                variant: "flat",
                                                children: "Geçerli",
                                              })
                                            : "soon" === a
                                              ? (0, t.jsx)(j.R, {
                                                  className: "pcy-chip",
                                                  "data-tone": "warning",
                                                  size: "sm",
                                                  color: "warning",
                                                  variant: "flat",
                                                  children:
                                                    "Süresi yakında dolacak",
                                                })
                                              : "expired" === a
                                                ? (0, t.jsx)(j.R, {
                                                    className: "pcy-chip",
                                                    "data-tone": "danger",
                                                    size: "sm",
                                                    color: "danger",
                                                    variant: "flat",
                                                    children: "S\xfcresi doldu",
                                                  })
                                                : (0, t.jsx)(j.R, {
                                                    className: "pcy-chip",
                                                    "data-tone": "neutral",
                                                    size: "sm",
                                                    variant: "flat",
                                                    children: "—",
                                                  }),
                                          rotationText(e) &&
                                            (0, t.jsx)("small", {
                                              role: "status",
                                              children: rotationText(e),
                                            }),
                                        ],
                                      }),
                                    }),
                                    (0, t.jsx)(x.w, { "data-field": "Son bağlantı",
                                      children: C(e.last_seen),
                                    }),
                                    (0, t.jsx)(x.w, { "data-field": "Geçerlilik sonu",
                                      children: C(e.expires_at),
                                    }),
                                    (0, t.jsx)(x.w, { "data-field": "İşlemler",
                                      children: (0, t.jsxs)("div", {
                                        className: "flex flex-wrap gap-2",
                                        onClick: (e) => e.stopPropagation(),
                                        children: [
                                          (0, t.jsx)(o.T, {
                                            className: "pm-button",
                                            "data-tone": "neutral",
                                            size: "sm",
                                            variant: "bordered",
                                            isDisabled:
                                              sending || !canReveal(e),
                                            onPress: () => openReveal(e),
                                            children: "Parolayı göster",
                                          }),
                                          (0, t.jsx)(o.T, {
                                            className: "pm-button",
                                            size: "sm",
                                            color: e.is_active
                                              ? "success"
                                              : "warning",
                                            variant: "solid",
                                            isDisabled:
                                              sending ||
                                              !canRotate(e),
                                            onPress: () =>
                                              requestRotation([e.uuid]),
                                            children: "Parolayı yenile",
                                          }),
                                          (0, t.jsx)(o.T, {
                                            className: "pm-button",
                                            "data-tone": "neutral",
                                            size: "sm",
                                            color: "default",
                                            variant: "bordered",
                                            onPress: () => openClient(e, true),
                                            children: "Geçmiş",
                                          }),
                                        ],
                                      }),
                                    }),
                                  ],
                                },
                                e.uuid,
                              );
                            }),
                          }),
                        ],
                      }),
                  ],
                }),
              ],
            }),
            isRevealCurrent() &&
              (0, t.jsxs)("div", {
                className:
                  "pm-card inline-block w-full shadow rounded-2xl border border-gray-200 p-4",
                children: [
                  (0, t.jsx)("h3", {
                    className: "font-medium mb-2",
                    children: "Parola",
                  }),
                  (0, t.jsx)(b.y, { className: "my-2" }),
                  (0, t.jsxs)("div", {
                    className: "flex items-center gap-2",
                    children: [
                      (0, t.jsx)("input", {
                        ref: revealInput,
                        "aria-label": "Parola alanı",
                        className:
                          "border border-gray-200 dark:border-gray-800 rounded px-2 py-1 w-full bg-transparent",
                        type: "text",
                        value: Q.password,
                        readOnly: !0,
                      }),
                      (0, t.jsxs)(o.T, {
                        className: "pm-button",
                        "data-tone": "neutral",
                        size: "sm",
                        color: "default",
                        variant: "flat",
                        onPress: clearReveal,
                        children: ["Gizle (", es, " sn)"],
                      }),
                      (0, t.jsx)(o.T, {
                        className: "pm-button",
                        "data-tone": "primary",
                        size: "sm",
                        color: "primary",
                        variant: "flat",
                        onPress: copyReveal,
                        children: "Kopyala",
                      }),
                    ],
                  }),
                  (0, t.jsxs)("div", {
                    className: "text-xs text-gray-500 mt-2",
                    children: [
                      "İstemci: ",
                      Q.viewTarget,
                      " • Hesap: ",
                      (0, t.jsx)("b", { children: Q.account }),
                      " • S\xfcr\xfcm: v",
                      Q.version,
                      " • Bitiş:",
                      " ",
                      C(Q.expires_at),
                    ],
                  }),
                ],
              }),
            O &&
              (0, t.jsxs)(R, {
                title: "İstemci bilgileri · ".concat(O.hostname || O.uuid),
                onClose: () => {
                  dismissReveal();
                  closeClient();
                },
                children: [
                  (notice || listError) &&
                    (0, t.jsx)("p", {
                      role: "status",
                      className: "pcy-help",
                      children: [notice, listError].filter(Boolean).join(" "),
                    }),
                  rotationText(detailClient) &&
                    (0, t.jsx)("p", {
                      role: "status",
                      className: "pcy-help",
                      children: rotationText(detailClient),
                    }),
                  (0, t.jsx)(D, {
                    title: "İzlenen hesaplar",
                    children: (0, t.jsx)("div", {
                      className: "flex flex-col gap-2",
                      children:
                        Y[O.uuid] === undefined
                          ? "Hesap bilgisi yükleniyor…"
                          : Y[O.uuid] === null
                            ? "Yönetilen hesap bilgisi alınamadı."
                            : !Y[O.uuid].length
                              ? "Yönetilecek hesap belirlenmedi. Bu istemciye bir LAPS politikası atayın."
                              : Y[O.uuid].map((e, a) =>
                                  (0, t.jsxs)(
                                    "div",
                                    {
                                      className:
                                        "flex items-center justify-between border rounded-lg px-3 py-2",
                                      children: [
                                        (0, t.jsx)("div", {
                                          className: "font-medium",
                                          children: e.account_name,
                                        }),
                                        (0, t.jsxs)("div", {
                                          className: "flex gap-2",
                                          children: [
                                            (0, t.jsx)(o.T, {
                                              className: "pm-button",
                                              "data-tone": "primary",
                                              size: "sm",
                                              color: "primary",
                                              variant: "flat",
                                              isDisabled:
                                                sending ||
                                                !canReveal(detailClient),
                                              onPress: () =>
                                                openReveal(
                                                  detailClient,
                                                  e.account_name,
                                                ),
                                              children: "G\xf6ster",
                                            }),
                                            (0, t.jsx)(o.T, {
                                              className: "pm-button",
                                              size: "sm",
                                              color: O.is_active
                                                ? "success"
                                                : "warning",
                                              variant: "solid",
                                              isDisabled:
                                                sending ||
                                                !canRotate(detailClient),
                                              onPress: () =>
                                                requestRotation([O.uuid]),
                                              children: "Parolayı yenile",
                                            }),
                                          ],
                                        }),
                                      ],
                                    },
                                    a,
                                  ),
                                ),
                    }),
                  }),
                  (0, t.jsxs)(D, {
                    title: "Geçerli politika",
                    children: [
                      (0, t.jsxs)("div", {
                        className: "grid grid-cols-1 md:grid-cols-2 gap-3",
                        children: [
                          (0, t.jsx)(g.d, {
                            label: "Bu istemciye politika ata",
                            isDisabled: assigning || !X[O.uuid],
                            items: s.filter((row) => !row.disabled),
                            disabledKeys: new Set(s.filter((row) => row.rotation_blocker).map((row) => String(row.id))),
                            popoverProps: { shouldCloseOnScroll: false, shouldBlockScroll: true },
                            selectedKeys: new Set(
                              G[O.uuid] ? [String(G[O.uuid])] : [],
                            ),
                            onSelectionChange: (e) => {
                              let a = Array.from(e)[0],
                                s = a ? Number(a) : null;
                              W((e) => ({ ...e, [O.uuid]: s }));
                            },
                            children: (e) =>
                              (0, t.jsxs)(
                                y.y,
                                {
                                  textValue: e.name,
                                  children: [
                                    e.name,
                                    " —",
                                    " ",
                                    (0, t.jsx)("span", {
                                      className: "text-xs text-foreground/60",
                                      children: e.account_name,
                                    }),
                                  ],
                                },
                                String(e.id),
                              ),
                          }),
                          (0, t.jsx)(l.r, {
                            label:
                              "Bu atamada kullanılacak farklı hesap adı (isteğe bağlı)",
                            placeholder: "\xd6rn: svc-admin",
                            value: F,
                            onChange: (e) => q(e.target.value),
                          }),
                        ],
                      }),
                      (0, t.jsx)("div", {
                        className: "flex items-center gap-2 mt-3",
                        children: (0, t.jsx)(o.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          variant: "solid",
                          onPress: assignPolicy,
                          isDisabled: assigning || !G[O.uuid] || !X[O.uuid] || !!s.find((row) => row.id === G[O.uuid])?.rotation_blocker,
                          children: "Ata",
                        }),
                      }),
                      (0, t.jsx)(b.y, { className: "my-4" }),
                      (() => {
                        const current = X[O.uuid],
                          a = current?.policy,
                          r = current?.source;
                        if (!current)
                          return detailError
                            ? t.jsxs("div", {
                                role: "alert",
                                className: "pcy-error",
                                children: [
                                  detailError,
                                  t.jsx("button", {
                                    className: "pm-button",
                                    onClick: () => loadAccount(O.uuid),
                                    children: "Yeniden dene",
                                  }),
                                ],
                              })
                            : t.jsx("p", {
                                role: "status",
                                children: "Politika bilgisi yükleniyor…",
                              });
                        return a
                          ? (0, t.jsxs)("div", {
                              className:
                                "grid grid-cols-2 md:grid-cols-3 gap-2 text-sm",
                              children: [
                                (0, t.jsx)(H, { k: "Politika", v: a.name }),
                                (0, t.jsx)(H, {
                                  k: "Kaynak",
                                  v:
                                    {
                                      client: "İstemci",
                                      group: "Grup",
                                      org: "Kuruluş",
                                      default: "Varsayılan",
                                    }[r] || "—",
                                }),
                                (0, t.jsx)(H, {
                                  k: "Hesap",
                                  v: current.account || a.account_name,
                                }),
                                (0, t.jsx)(H, {
                                  k: "Uzunluk",
                                  v: String(a.length),
                                }),
                                (0, t.jsx)(H, {
                                  k: "Parola yenileme aralığı (gün)",
                                  v: String(a.rotation_days),
                                }),
                                (0, t.jsx)(H, {
                                  k: "Görüntüleme süresi (sn)",
                                  v: String(a.view_ttl_seconds),
                                }),
                                (0, t.jsx)(H, {
                                  k: "Karakter türleri",
                                  v: [
                                    a.use_upper && "Büyük harf",
                                    a.use_lower && "Küçük harf",
                                    a.use_digits && "Rakam",
                                    a.use_symbols && "Sembol",
                                  ]
                                    .filter(Boolean)
                                    .join(", "),
                                }),
                              ],
                            })
                          : (0, t.jsx)("div", {
                              className: "text-sm text-foreground/70",
                              children: "Bu istemciye atanmış politika yok.",
                            });
                      })(),
                    ],
                  }),
                  (0, t.jsx)(D, {
                    title: "Parola geçmişi",
                    sectionRef: historySection,
                    children: selectedHistory?.rows.length
                      ? (0, t.jsxs)(c.j, {
                          "aria-label": "Parola geçmişi",
                          children: [
                            (0, t.jsxs)(d.X, {
                              children: [
                                (0, t.jsx)(u.e, { children: "Hesap" }),
                                (0, t.jsx)(u.e, { children: "Sürüm" }),
                                (0, t.jsx)(u.e, {
                                  children: "Yenileme tarihi",
                                }),
                              ],
                            }),
                            (0, t.jsx)(h.E, {
                              children: selectedHistory.rows.map((e, a) =>
                                (0, t.jsxs)(
                                  m.s,
                                  {
                                    children: [
                                      (0, t.jsx)(x.w, { "data-field": "Hesap",
                                        children: e.account_name,
                                      }),
                                      (0, t.jsxs)(x.w, { "data-field": "Sürüm",
                                        children: ["v", e.version],
                                      }),
                                      (0, t.jsx)(x.w, { "data-field": "Yenileme tarihi",
                                        children: C(e.rotated_at),
                                      }),
                                    ],
                                  },
                                  a,
                                ),
                              ),
                            }),
                          ],
                        })
                      : (0, t.jsx)("div", {
                          className: "text-sm text-gray-500",
                          role: "status",
                          children:
                            selectedHistory?.status === "error"
                              ? "Parola geçmişi alınamadı."
                              : selectedHistory?.status === "ready"
                                ? "Bu istemcinin parola geçmişi yok."
                                : "Parola geçmişi yükleniyor…",
                        }),
                  }),
                ],
              }),
            eu &&
              (0, t.jsx)(M, {
                title: "Parolayı görüntüleme onayı",
                onClose: dismissReveal,
                children: (0, t.jsxs)("div", {
                  className: "grid grid-cols-1 gap-3",
                  children: [
                    (0, t.jsx)(l.r, {
                      label: "Gerek\xe7e *",
                      placeholder: "Neden bu parolayı g\xf6rmeniz gerekiyor?",
                      value: ej,
                      onChange: (e) => ep(e.target.value),
                    }),
                    (0, t.jsx)(l.r, {
                      label: "Talep numarası",
                      maxLength: 120,
                      placeholder: "Ör. INC-12345 (isteğe bağlı)",
                      value: eg,
                      onChange: (e) => ey(e.target.value),
                    }),
                    (0, t.jsx)("div", {
                      className: "text-xs text-foreground/70",
                      children:
                        "Parolayı kimin, ne zaman görüntülediği kaydedilir.",
                    }),
                    (0, t.jsxs)("div", {
                      className: "flex justify-end gap-2 mt-2",
                      children: [
                        (0, t.jsx)(o.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          variant: "bordered",
                          onPress: dismissReveal,
                          children: "İptal",
                        }),
                        (0, t.jsx)(o.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          isDisabled: ej.trim().length < 8 || !em || ef,
                          isLoading: ef,
                          onPress: confirmReveal,
                          children: "Onayla ve göster",
                        }),
                      ],
                    }),
                  ],
                }),
              }),
          ],
        });
      }
      function emptyPolicy() {
        return {
          name: "",
          description: "",
          account_name: "Administrator",
          length: 16,
          use_upper: true,
          use_lower: true,
          use_digits: true,
          use_symbols: true,
          rotation_days: 30,
          view_ttl_seconds: 15,
          history_keep: 10,
          backup_directory: "db",
          post_auth_action: "none",
          post_auth_delay_minutes: 0,
          enforce_max_age: true,
          rotate_on_unlock: false,
          allow_plaintext_backup: false,
          rename_admin: false,
          rename_admin_to: "",
          readers: [],
          disabled: false,
          is_default: false,
        };
      }
      const accountPattern = /^[A-Za-z_][A-Za-z0-9_.-]{0,31}$/;
      function z({ policies, loading, onChanged }) {
        const create = i.createElement;
        const [form, setForm] = i.useState(emptyPolicy);
        const [readers, setReaders] = i.useState("");
        const [error, setError] = i.useState("");
        const [notice, setNotice] = i.useState("");
        const [busy, setBusy] = i.useState(false);
        const saving = i.useRef(false);
        function edit(record) {
          const data = record || emptyPolicy();
          setForm({ ...data });
          setReaders(
            Array.isArray(data.readers) ? data.readers.join(", ") : "",
          );
          setError("");
          setNotice("");
        }
        function change(key, value) {
          setError("");
          setNotice("");
          setForm((row) => {
            const next = { ...row, [key]: value };
            if (key === "disabled" && value) next.is_default = false;
            return next;
          });
        }
        async function save() {
          if (saving.current) return;
          const data = {
            ...form,
            name: form.name.trim(),
            account_name: form.account_name.trim(),
            readers: [
              ...new Set(
                readers
                  .split(",")
                  .map((v) => v.trim())
                  .filter(Boolean),
              ),
            ],
          };
          const problem = checkPolicy(data);
          if (problem) {
            setError(problem);
            return;
          }
          saving.current = true;
          setBusy(true);
          setError("");
          setNotice("");
          try {
            const saved = await S.savePolicy(data);
            if (!saved?.id || !saved.name || (data.id && data.id !== saved.id))
              throw Error("Politika kaydı doğrulanamadı. Listeyi yenileyin.");
            edit(saved);
            setNotice("Politika kaydedildi.");
            await onChanged();
          } catch (issue) {
            setError(issue.message || "Politika kaydedilemedi.");
            if (issue.status === 409) await onChanged();
          } finally {
            saving.current = false;
            setBusy(false);
          }
        }
        function checkPolicy(data) {
          if (!data.name || !data.account_name)
            return "Politika adını ve hesap adını girin.";
          if (!accountPattern.test(data.account_name))
            return "Geçerli bir yerel hesap adı girin.";
          if (
            !Object.keys(data).some(
              (key) => key.startsWith("use_") && data[key],
            )
          )
            return "En az bir karakter türü seçin.";
          for (const [key, label, min, max] of [
            ["length", "Parola uzunluğu", 16, 128],
            ["view_ttl_seconds", "Görüntüleme süresi", 1, 300],
            ["rotation_days", "Yenileme aralığı", 0, 3650],
            ["history_keep", "Geçmiş kayıt sayısı", 0, 2147483647],
          ]) {
            if (
              data[key] === "" ||
              !Number.isInteger(Number(data[key])) ||
              Number(data[key]) < min ||
              Number(data[key]) > max
            )
              return max === 2147483647
                ? label + " için sıfır veya daha büyük bir tam sayı girin."
                : label +
                    " için " +
                    min +
                    " ile " +
                    max +
                    " arasında bir tam sayı girin.";
            data[key] = Number(data[key]);
          }
          if (data.readers.some((x) => x.length > 120))
            return "Kullanıcı adı 120 karakteri aşamaz.";
        }
        async function remove(record) {
          if (
            saving.current ||
            !confirm(
              "“" +
                record.name +
                "” politikası ve bu politikaya bağlı atamalar silinsin mi?",
            )
          )
            return;
          saving.current = true;
          setBusy(true);
          setError("");
          setNotice("");
          try {
            await S.deletePolicy(record);
            if (form.id === record.id) edit();
            setNotice("Politika silindi.");
            await onChanged();
          } catch (issue) {
            setError(issue.message || "Politika silinemedi.");
            if (issue.status === 409) await onChanged();
          } finally {
            saving.current = false;
            setBusy(false);
          }
        }
        const button = (text, handler, tone = "neutral", props = {}) =>
          create(
            o.T,
            {
              className: "pm-button",
              "data-tone": tone,
              type: "button",
              onPress: handler,
              isDisabled: busy || loading,
              ...props,
            },
            text,
          );
        const text = (key, label, extra = {}) =>
          create(l.r, {
            key,
            label,
            "aria-label": label,
            isDisabled: busy,
            value: String(form[key] ?? ""),
            onChange: (event) => change(key, event.target.value),
            ...extra,
          });
        const number = (key, label, min, max) =>
          text(key, label, { type: "number", min, max, step: 1 });
        const toggle = (key, label, disabled = false) =>
          create(
            p.Z,
            {
              key,
              isSelected: !!form[key],
              isDisabled: busy || disabled,
              onValueChange: (value) => change(key, value),
            },
            label,
          );
        const group = (...fields) =>
          create(
            "div",
            { className: "grid grid-cols-1 md:grid-cols-2 gap-3 mb-4" },
            ...fields,
          );
        const title = (value) =>
          create("h3", { className: "mb-2 font-medium" }, value);
        const unsupported =
          !!form.rotate_on_unlock ||
          !!form.allow_plaintext_backup ||
          form.backup_directory !== "db" ||
          form.post_auth_action !== "none" ||
          !!form.rename_admin;
        return create(
          "section",
          { className: "pcy-laps-editor-grid" },
          create(
            "div",
            { className: "pm-card pcy-laps-editor" },
            create(
              "div",
              { className: "flex items-center justify-between mb-2" },
              create("h2", { className: "font-medium" }, "Parola politikaları"),
              button("Yeni politika", () => edit(), "primary", {
                startContent: create(moduleUi.Icon, { name: "plus", size: 16 }),
              }),
            ),
            create(b.y, { className: "my-2" }),
            loading
              ? create(f.o, { size: "sm" })
              : create(
                  c.j,
                  { "aria-label": "Parola politikaları" },
                  create(
                    d.X,
                    null,
                    ...[
                      "Ad",
                      "Hesap",
                      "Uzunluk",
                      "Yenileme",
                      "Durum",
                      "İşlem",
                    ].map((label) => create(u.e, { key: label }, label)),
                  ),
                  create(
                    h.E,
                    { emptyContent: "Politika yok." },
                    policies.map((record) =>
                      create(
                        m.s,
                        { key: String(record.id) },
                        create(
                          x.w,
                          { "data-field": "Ad" },
                          record.name,
                          record.rotation_blocker && create("div", { className: "pcy-help" }, record.rotation_blocker),
                          record.is_default &&
                            !record.disabled &&
                            create(
                              "div",
                              { className: "pcy-help" },
                              "Varsayılan",
                            ),
                        ),
                        create(x.w, { "data-field": "Hesap" }, record.account_name),
                        create(x.w, { "data-field": "Uzunluk" }, record.length),
                        create(
                          x.w,
                          { "data-field": "Yenileme" },
                          record.rotation_days
                            ? record.rotation_days + " gün"
                            : "Süresiz",
                        ),
                        create(
                          x.w,
                          { "data-field": "Durum" },
                          create(
                            j.R,
                            {
                              className: "pcy-chip",
                              "data-tone": record.disabled
                                ? "danger"
                                : "success",
                              variant: "flat",
                              size: "sm",
                            },
                            record.disabled ? "Devre dışı" : "Etkin",
                          ),
                        ),
                        create(
                          x.w,
                          { "data-field": "İşlem" },
                          create(
                            "div",
                            { className: "flex gap-2" },
                            button("Düzenle", () => edit(record), "neutral", {
                              size: "sm",
                            }),
                            button(
                              create(moduleUi.Icon, {
                                name: "trash-2",
                                size: 18,
                              }),
                              () => remove(record),
                              "danger",
                              {
                                size: "sm",
                                "aria-label": "Sil",
                                title: "Sil",
                                className: "pm-button pm-button-icon",
                              },
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
          ),
          create(
            "div",
            { className: "pm-card pcy-laps-editor" },
            create(
              "h2",
              { className: "font-medium mb-3" },
              form.id ? "Politikayı düzenle" : "Yeni politika",
            ),
            create(b.y, { className: "my-2" }),
            title("Parola kuralları"),
            group(
              text("name", "Ad", { maxLength: 120 }),
              text("account_name", "Hesap adı", { maxLength: 32 }),
              number(
                "length",
                "Uzunluk",
                16,
                128,
              ),
              number("rotation_days", "Yenileme aralığı (gün)", 0, 3650),
              number("view_ttl_seconds", "Görüntüleme süresi (sn)", 1, 300),
              number("history_keep", "Geçmiş kayıt sayısı", 0, 2147483647),
            ),
            group(
              toggle("use_upper", "Büyük harf"),
              toggle("use_lower", "Küçük harf"),
              toggle("use_digits", "Rakam"),
              toggle("use_symbols", "Sembol"),
            ),
            title("Erişim ve geçerlilik"),
            create(
              "div",
              { className: "mb-3" },
              create(l.r, {
                label: "Parolayı görüntüleyebilenler (virgülle ayırın)",
                value: readers,
                isDisabled: busy,
                onChange: (event) => {
                  setReaders(event.target.value);
                  setNotice("");
                  setError("");
                },
              }),
            ),
            group(
              toggle(
                "enforce_max_age",
                "En uzun parola kullanım süresini uygula",
              ),
              toggle(
                "is_default",
                "Atama yapılmayan istemcilerde kullan",
                form.disabled,
              ),
            ),
            unsupported &&
              create(
                "div",
                { className: "pcy-error", role: "alert" },
                form.rename_admin
                  ? "Ajan hesap adını değiştiremiyor. Ayarı kaldırdıktan sonra istemcideki güncel hesap adını kontrol edin."
                  : "Ajan bu politikadaki ek işlemleri desteklemiyor. Kaydetmeden önce bunları kaldırın.",
                button("Desteklenmeyen ayarları kaldır", () =>
                  setForm((row) => ({
                    ...row,
                    rotate_on_unlock: false,
                    backup_directory: "db",
                    allow_plaintext_backup: false,
                    post_auth_action: "none",
                    post_auth_delay_minutes: 0,
                    rename_admin: false,
                  })),
                ),
              ),
            create(n.P, {
              label: "Açıklama",
              value: form.description || "",
              isDisabled: busy,
              onChange: (event) => change("description", event.target.value),
            }),
            create(
              "div",
              {
                className:
                  "mt-4 flex flex-wrap gap-2 items-center justify-between",
              },
              toggle("disabled", "Politikayı devre dışı bırak"),
              create(
                "div",
                { className: "flex gap-2" },
                button("Temizle", () => edit()),
                button("Kaydet", save, "primary", {
                  isDisabled: busy || loading || unsupported,
                }),
              ),
            ),
            error &&
              create("p", { role: "alert", className: "pcy-error" }, error),
            notice &&
              create("p", { role: "status", className: "pcy-help" }, notice),
          ),
        );
      }
      function E() {
        let [e, a] = (0, i.useState)([]),
          [s, r] = (0, i.useState)(!1);
        const [error, setError] = i.useState("");
        async function l() {
          r(true);
          try {
            const rows = await S.listAssignments();
            if (!Array.isArray(rows)) throw Error("Atamalar okunamadı.");
            a(rows);
            setError("");
          } catch (issue) {
            setError(issue.message || "Atamalar alınamadı.");
          } finally {
            r(false);
          }
        }
        async function remove(row) {
          if (s || !confirm("Bu politika ataması silinsin mi?")) return;
          r(true);
          try {
            await S.deleteAssignment(row.id);
            a((rows) => rows.filter((item) => item.id !== row.id));
            setError("");
          } catch (issue) {
            setError(issue.message || "Atama silinemedi.");
          } finally {
            r(false);
          }
        }
        return (
          (0, i.useEffect)(() => {
            l();
          }, []),
          (0, t.jsx)("section", {
            className: "pcy-laps-body",
            children: (0, t.jsxs)(D, {
              title: "Atamalar",
              children: [
                error &&
                  t.jsx("p", {
                    role: "alert",
                    className: "pcy-error",
                    children: error,
                  }),
                (0, t.jsxs)("div", {
                  className: "flex items-center justify-between mb-3",
                  children: [
                    (0, t.jsx)("div", {
                      className: "text-sm text-foreground/70",
                      children:
                        "İstemcilere, gruplara ve kuruluşlara atanmış parola politikaları.",
                    }),
                    (0, t.jsx)(o.T, {
                      className: "pm-button",
                      "data-tone": "neutral",
                      variant: "bordered",
                      onPress: l,
                      isDisabled: s,
                      children: s ? (0, t.jsx)(f.o, { size: "sm" }) : "Yenile",
                    }),
                  ],
                }),
                (0, t.jsxs)(c.j, {
                  "aria-label": "Parola politikası atamaları",
                  children: [
                    (0, t.jsxs)(d.X, {
                      children: [
                        (0, t.jsx)(u.e, { children: "ID" }),
                        (0, t.jsx)(u.e, { children: "Hedef türü" }),
                        (0, t.jsx)(u.e, { children: "Hedef kimliği" }),
                        (0, t.jsx)(u.e, { children: "Politika" }),
                        (0, t.jsx)(u.e, { children: "Atamaya özel hesap adı" }),
                        (0, t.jsx)(u.e, { children: "Durum" }),
                        (0, t.jsx)(u.e, { children: "İşlem" }),
                      ],
                    }),
                    (0, t.jsx)(h.E, {
                      emptyContent: s
                        ? "Atamalar yükleniyor…"
                        : error
                          ? "—"
                          : "Politika ataması yok.",
                      children: e.map((e) =>
                        (0, t.jsxs)(
                          m.s,
                          {
                            children: [
                              (0, t.jsxs)(x.w, { "data-field": "Numara", children: ["#", e.id] }),
                              (0, t.jsx)(x.w, { "data-field": "Hedef türü",
                                children:
                                  {
                                    client: "İstemci",
                                    group: "Grup",
                                    org: "Kuruluş",
                                  }[e.target_type] || e.target_type,
                              }),
                              (0, t.jsx)(x.w, { "data-field": "Hedef kimliği",
                                className: "break-all",
                                children: e.target_id,
                              }),
                              (0, t.jsx)(x.w, { "data-field": "Politika",
                                children: e.policy_name || e.policy,
                              }),
                              (0, t.jsx)(x.w, { "data-field": "Hesap",
                                children: e.account_name_override || "—",
                              }),
                              (0, t.jsx)(x.w, { "data-field": "Durum",
                                children: (0, t.jsx)(j.R, {
                                  className: "pcy-chip",
                                  "data-tone":
                                    e.enabled && !e.policy_disabled
                                      ? "success"
                                      : "neutral",
                                  size: "sm",
                                  variant: "flat",
                                  children: !e.enabled
                                    ? "Devre dışı"
                                    : e.policy_disabled
                                      ? "Politika devre dışı"
                                      : "Etkin",
                                }),
                              }),
                              (0, t.jsx)(x.w, { "data-field": "İşlem",
                                children: (0, t.jsx)(o.T, {
                                  className: "pm-button",
                                  "data-tone": "danger",
                                  size: "sm",
                                  color: "danger",
                                  variant: "bordered",
                                  onPress: () => remove(e),
                                  isDisabled: s,
                                  children: "Sil",
                                }),
                              }),
                            ],
                          },
                          e.id,
                        ),
                      ),
                    }),
                  ],
                }),
              ],
            }),
          })
        );
      }
      function L() {
        let [e, a] = (0, i.useState)(""),
          [s, r] = (0, i.useState)(""),
          [n, p] = (0, i.useState)(""),
          [v, k] = (0, i.useState)(""),
          [w, _] = (0, i.useState)(""),
          [N, C] = (0, i.useState)(1),
          [P, T] = (0, i.useState)(50),
          [A, z] = (0, i.useState)([]),
          [E, L] = (0, i.useState)(0),
          [D, M] = (0, i.useState)(!1);
        const latest = i.useRef(0);
        const [problem, setProblem] = i.useState("");
        async function R(page = 1, reset = false) {
          const request = ++latest.current;
          M(true);
          setProblem("");
          try {
            if (!reset && v && w && v > w)
              throw Error("Başlangıç tarihi bitiş tarihinden sonra olamaz.");
            const query = reset
              ? { page: 1, page_size: 50 }
              : {
                  q: e.trim(),
                  action: s,
                  client: n.trim(),
                  page,
                  page_size: P,
                };
            if (!reset && v)
              query.date_from = new Date(v + "T00:00:00").toISOString();
            if (!reset && w) {
              const end = new Date(w + "T00:00:00");
              end.setDate(end.getDate() + 1);
              query.until = end.toISOString();
            }
            const data = await S.listLogs(query);
            if (request !== latest.current) return;
            if (
              !Array.isArray(data.items) ||
              !Number.isInteger(data.total) ||
              !Number.isInteger(data.page)
            )
              throw Error("Erişim kayıtları okunamadı.");
            z(data.items);
            L(data.total);
            C(data.page);
          } catch (error) {
            if (request === latest.current) {
              z([]);
              L(0);
              C(1);
              setProblem(error.message || "Erişim kayıtları alınamadı.");
            }
          } finally {
            if (request === latest.current) M(false);
          }
        }
        i.useEffect(() => {
          R(1);
          return () => {
            latest.current++;
          };
        }, [s, P]);
        let H = Math.max(1, Math.ceil(E / P));
        return (0, t.jsxs)("section", {
          className: "pcy-laps-body",
          children: [
            (0, t.jsxs)("div", {
              className: "pm-card pcy-laps-panel",
              children: [
                (0, t.jsx)("h3", {
                  className: "flex gap-2 font-medium mb-2",
                  children: "Filtreler",
                }),
                problem &&
                  t.jsx("div", {
                    className: "pcy-error",
                    role: "alert",
                    children: problem,
                  }),
                (0, t.jsx)(b.y, { className: "my-2" }),
                (0, t.jsxs)("div", {
                  className: "grid grid-cols-1 md:grid-cols-5 gap-3",
                  children: [
                    (0, t.jsx)(l.r, {
                      label:
                        "Bilgisayar adı, UUID, kullanıcı, sonuç veya hesap ara",
                      value: e,
                      onChange: (e) => a(e.target.value),
                    }),
                    (0, t.jsxs)(g.d, {
                      label: "İşlem",
                      popoverProps: { shouldCloseOnScroll: false, shouldBlockScroll: true },
                      selectedKeys: new Set([s || "all"]),
                      disallowEmptySelection: true,
                      onSelectionChange: (e) => {
                        const key = Array.from(e)[0];
                        r(key === "all" ? "" : key || "");
                      },
                      children: [
                        (0, t.jsx)(y.y, { children: "T\xfcm\xfc" }, "all"),
                        (0, t.jsx)(y.y, { children: "Yenileme" }, "rotate"),
                        (0, t.jsx)(y.y, { children: "Görüntüleme" }, "view"),
                        (0, t.jsx)(y.y, { children: "Bildirim" }, "report"),
                        (0, t.jsx)(
                          y.y,
                          { children: "Toplu yenileme" },
                          "bulk_rotate",
                        ),
                        (0, t.jsx)(y.y, { children: "Hata" }, "error"),
                      ],
                    }),
                    (0, t.jsx)(l.r, {
                      label: "İstemci (kimlik, UUID veya bilgisayar adı)",
                      value: n,
                      onChange: (e) => p(e.target.value),
                    }),
                    (0, t.jsx)(l.r, {
                      type: "date",
                      label: "Başlangı\xe7",
                      value: v,
                      onChange: (e) => k(e.target.value),
                    }),
                    (0, t.jsx)(l.r, {
                      type: "date",
                      label: "Bitiş",
                      value: w,
                      onChange: (e) => _(e.target.value),
                    }),
                  ],
                }),
                (0, t.jsxs)("div", {
                  className: "mt-3 flex items-center gap-2",
                  children: [
                    (0, t.jsx)(o.T, {
                      className: "pm-button",
                      "data-tone": "primary",
                      color: "primary",
                      variant: "solid",
                      onPress: () => R(1),
                      isDisabled: D,
                      children: D ? (0, t.jsx)(f.o, { size: "sm" }) : "Uygula",
                    }),
                    (0, t.jsx)(o.T, {
                      className: "pm-button",
                      "data-tone": "neutral",
                      variant: "bordered",
                      onPress: () => {
                        (a(""),
                          r(""),
                          p(""),
                          k(""),
                          _(""),
                          C(1),
                          T(50),
                          !s && P === 50 && R(1, true));
                      },
                      children: "Sıfırla",
                    }),
                  ],
                }),
              ],
            }),
            (0, t.jsxs)("div", {
              className:
                "pm-card inline-block w-full overflow-x-auto shadow rounded-2xl border border-gray-200",
              children: [
                (0, t.jsxs)("div", {
                  className: "flex justify-between items-center px-6 pt-6 pb-2",
                  children: [
                    (0, t.jsx)("h2", {
                      className: "text-2xl font-bold tracking-tight",
                      children: "Erişim kayıtları",
                    }),
                    (0, t.jsxs)("div", {
                      className: "flex items-center gap-2",
                      children: [
                        (0, t.jsxs)(g.d, {
                          "aria-label": "Sayfa boyutu",
                          popoverProps: { shouldCloseOnScroll: false, shouldBlockScroll: true },
                          selectedKeys: new Set([String(P)]),
                          disallowEmptySelection: true,
                          onSelectionChange: (e) =>
                            T(Number(Array.from(e)[0]) || 50),
                          className: "w-28",
                          children: [
                            (0, t.jsx)(y.y, { children: "25" }, "25"),
                            (0, t.jsx)(y.y, { children: "50" }, "50"),
                            (0, t.jsx)(y.y, { children: "100" }, "100"),
                            (0, t.jsx)(y.y, { children: "200" }, "200"),
                          ],
                        }),
                        (0, t.jsx)(o.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          variant: "bordered",
                          onPress: () => R(N),
                          isDisabled: D,
                          children: D
                            ? (0, t.jsx)(f.o, { size: "sm" })
                            : "Yenile",
                        }),
                      ],
                    }),
                  ],
                }),
                (0, t.jsx)("p", {
                  className: "text-sm px-6 pb-4 text-foreground/70",
                  children:
                    "Parola yenileme ve görüntüleme kayıtları, ajan raporları ve toplu işlemler.",
                }),
                D
                  ? (0, t.jsx)("div", {
                      className: "flex items-center justify-center py-10",
                      children: (0, t.jsx)(f.o, { label: "Y\xfckleniyor..." }),
                    })
                  : (0, t.jsxs)(c.j, {
                      "aria-label": "İşlem kayıtları tablosu",
                      children: [
                        (0, t.jsxs)(d.X, {
                          children: [
                            (0, t.jsx)(u.e, { children: "Zaman" }),
                            (0, t.jsx)(u.e, { children: "İşlem" }),
                            (0, t.jsx)(u.e, { children: "İstemci" }),
                            (0, t.jsx)(u.e, { children: "Hesap" }),
                            (0, t.jsx)(u.e, { children: "Sürüm" }),
                            (0, t.jsx)(u.e, { children: "Talep eden" }),
                            (0, t.jsx)(u.e, { children: "Sonu\xe7" }),
                          ],
                        }),
                        (0, t.jsx)(h.E, {
                          emptyContent: problem ? "—" : "Kayıt yok.",
                          children: A.map((e) =>
                            (0, t.jsxs)(
                              m.s,
                              {
                                children: [
                                  (0, t.jsx)(x.w, { "data-field": "Zaman",
                                    children: new Date(
                                      e.created_at,
                                    ).toLocaleString("tr-TR"),
                                  }),
                                  (0, t.jsx)(x.w, { "data-field": "İşlem",
                                    children: (function (e) {
                                      let a = {
                                        rotate: {
                                          label: "Yenileme",
                                          color: "success",
                                        },
                                        view: {
                                          label: "Görüntüleme",
                                          color: "secondary",
                                        },
                                        report: {
                                          label: "Bildirim",
                                          color: "warning",
                                        },
                                        bulk_rotate: {
                                          label: "Toplu yenileme",
                                          color: "primary",
                                        },
                                        error: {
                                          label: "Hata",
                                          color: "danger",
                                        },
                                      }[e] || { label: e, color: "default" };
                                      return (0, t.jsx)(j.R, {
                                        className: "pcy-chip",
                                        "data-tone": a.color,
                                        size: "sm",
                                        color: a.color,
                                        variant: "flat",
                                        children: a.label,
                                      });
                                    })(e.action),
                                  }),
                                  (0, t.jsx)(x.w, { "data-field": "İstemci",
                                    children: (0, t.jsxs)("div", {
                                      className: "flex flex-col",
                                      children: [
                                        (0, t.jsx)("span", {
                                          className: "font-medium",
                                          children: e.client_hostname || "—",
                                        }),
                                        (0, t.jsx)("span", {
                                          className:
                                            "text-xs text-foreground/60 break-all",
                                          children: e.client_uuid,
                                        }),
                                      ],
                                    }),
                                  }),
                                  (0, t.jsx)(x.w, { "data-field": "Hesap",
                                    children: e.account_name || "—",
                                  }),
                                  (0, t.jsx)(x.w, { "data-field": "Sürüm",
                                    children: e.secret_version
                                      ? "v".concat(e.secret_version)
                                      : "—",
                                  }),
                                  (0, t.jsx)(x.w, { "data-field": "Talep eden",
                                    children: t.jsxs("div", {
                                      className: "pcy-cell-lines",
                                      children: [
                                        e.requested_by || "—",
                                        e.ticket &&
                                          t.jsx("small", {
                                            children: e.ticket,
                                          }),
                                        e.reason &&
                                          t.jsx("small", {
                                            className:
                                              "break-words whitespace-normal",
                                            children: e.reason,
                                          }),
                                      ],
                                    }),
                                  }),
                                  (0, t.jsx)(x.w, { "data-field": "Sonuç",
                                    className: "max-w-[360px] truncate",
                                    title:
                                      {
                                        ok: "Başarılı",
                                        pending: "İstek alındı",
                                        "agent-failed":
                                          "Ajan işlemi tamamlayamadı",
                                      }[e.result] ||
                                      e.result ||
                                      "",
                                    children:
                                      {
                                        ok: "Başarılı",
                                        pending: "İstek alındı",
                                        "agent-failed":
                                          "Ajan işlemi tamamlayamadı",
                                      }[e.result] ||
                                      e.result ||
                                      "—",
                                  }),
                                ],
                              },
                              e.id,
                            ),
                          ),
                        }),
                      ],
                    }),
                (0, t.jsxs)("div", {
                  className: "flex items-center justify-between px-6 py-4",
                  children: [
                    (0, t.jsxs)("div", {
                      className: "text-sm text-foreground/70",
                      children: ["Toplam ", E, " kayıt • Sayfa ", N, "/", H],
                    }),
                    (0, t.jsxs)("div", {
                      className: "flex gap-2",
                      children: [
                        (0, t.jsxs)(o.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          variant: "bordered",
                          isDisabled: D || N <= 1,
                          onPress: () => {
                            R(Math.max(1, N - 1));
                          },
                          children: [
                            (0, t.jsx)(moduleUi.Icon, {
                              name: "chevron-left",
                              size: 16,
                            }),
                            "Önceki",
                          ],
                        }),
                        (0, t.jsxs)(o.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          variant: "bordered",
                          isDisabled: D || N >= H,
                          onPress: () => {
                            R(Math.min(H, N + 1));
                          },
                          children: [
                            "Sonraki",
                            (0, t.jsx)(moduleUi.Icon, {
                              name: "chevron-right",
                              size: 16,
                            }),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        });
      }
      function D(e) {
        let { title: a, children: s, sectionRef } = e;
        return (0, t.jsxs)("div", {
          className: "pm-card pcy-laps-panel",
          ref: sectionRef,
          tabIndex: sectionRef ? -1 : undefined,
          role: sectionRef ? "region" : undefined,
          "aria-label": sectionRef ? a : undefined,
          children: [
            (0, t.jsx)("h3", {
              className: "flex gap-2 font-medium mb-2",
              children: a,
            }),
            (0, t.jsx)(b.y, { className: "my-2" }),
            s,
          ],
        });
      }
      function useDirectoryDialog(onClose) {
        const host = i.useRef(null);
        const dismiss = i.useRef(onClose);
        dismiss.current = onClose;
        i.useEffect(() => {
          const previous = document.activeElement;
          const panel = host.current;
          const focusable = () =>
            Array.from(
              panel.querySelectorAll(
                'button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),a[href],[tabindex="0"]',
              ),
            ).filter(
              (el) =>
                el.tabIndex >= 0 &&
                !el.closest('[aria-hidden="true"],[inert]') &&
                el.getClientRects().length,
            );
          focusable()[0]?.focus({ preventScroll: true });
          function handleKey(event) {
            const visible = (element) =>
              element.getClientRects().length > 0 &&
              !element.closest('[hidden],[aria-hidden="true"],[inert]');
            const dialogs = Array.from(document.querySelectorAll('[role="dialog"]')).filter(visible);
            if (
              dialogs.at(-1) !== panel ||
              event.defaultPrevented ||
              Array.from(document.querySelectorAll('[role="listbox"]')).some(visible)
            )
              return;
            if (event.key === "Escape") {
              event.preventDefault();
              dismiss.current();
              return;
            }
            if (event.key !== "Tab") return;
            const targets = focusable();
            if (!targets.length) return;
            if (event.shiftKey && document.activeElement === targets[0]) {
              event.preventDefault();
              targets.at(-1).focus();
            } else if (
              !event.shiftKey &&
              document.activeElement === targets.at(-1)
            ) {
              event.preventDefault();
              targets[0].focus();
            }
          }
          document.addEventListener("keydown", handleKey);
          return () => {
            document.removeEventListener("keydown", handleKey);
            if (previous?.isConnected) previous.focus({ preventScroll: true });
          };
        }, []);
        return host;
      }
      function M(e) {
        let { title: a, onClose: s, children: r } = e;
        const dialogRef = useDirectoryDialog(s);
        return (0, t.jsxs)("div", {
          className: "fixed inset-0 z-50 flex items-center justify-center",
          role: "dialog",
          ref: dialogRef,
          "aria-modal": true,
          "aria-label": a,
          children: [
            (0, t.jsx)("div", {
              className: "absolute inset-0 bg-black/40",
              onClick: s,
            }),
            (0, t.jsxs)("div", {
              className:
                "pm-card relative bg-background rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 p-6 w-full max-w-md mx-auto",
              children: [
                (0, t.jsxs)("div", {
                  className:
                    "flex justify-between items-center pb-4 border-b border-gray-200 dark:border-gray-800",
                  children: [
                    (0, t.jsx)("h3", {
                      className: "text-lg font-semibold tracking-tight",
                      children: a,
                    }),
                    (0, t.jsx)("button", {
                      "data-tone": "neutral",
                      onClick: s,
                      className:
                        "pm-button pm-button-icon text-foreground/70 hover:text-foreground",
                      "aria-label": "Kapat",
                      children: (0, t.jsx)(moduleUi.Icon, {
                        name: "x",
                        size: 18,
                      }),
                    }),
                  ],
                }),
                (0, t.jsx)("div", { className: "pt-4", children: r }),
              ],
            }),
          ],
        });
      }
      function R(e) {
        let { title: a, onClose: s, children: r } = e;
        const dialogRef = useDirectoryDialog(s);
        return (0, t.jsxs)("div", {
          className: "fixed inset-0 z-50",
          role: "dialog",
          ref: dialogRef,
          "aria-modal": true,
          "aria-label": a,
          children: [
            (0, t.jsx)("div", {
              className: "absolute inset-0 bg-black/40",
              onClick: s,
            }),
            (0, t.jsxs)("div", {
              className:
                "absolute right-0 top-0 h-full w-full sm:w-[560px] bg-background border-l border-gray-200 dark:border-gray-800 shadow-xl p-6 overflow-y-auto",
              children: [
                (0, t.jsxs)("div", {
                  className:
                    "flex justify-between items-center pb-4 border-b border-gray-200 dark:border-gray-800",
                  children: [
                    (0, t.jsx)("h3", {
                      className: "text-lg font-semibold tracking-tight",
                      children: a,
                    }),
                    (0, t.jsx)("button", {
                      "data-tone": "neutral",
                      onClick: s,
                      className:
                        "pm-button pm-button-icon text-foreground/70 hover:text-foreground",
                      "aria-label": "Kapat",
                      children: (0, t.jsx)(moduleUi.Icon, {
                        name: "x",
                        size: 18,
                      }),
                    }),
                  ],
                }),
                (0, t.jsx)("div", {
                  className: "pt-4 flex flex-col gap-4",
                  children: r,
                }),
              ],
            }),
          ],
        });
      }
      function H(e) {
        let { k: a, v: s } = e;
        return (0, t.jsxs)("div", {
          className: "text-sm",
          children: [
            (0, t.jsx)("div", { className: "text-foreground/60", children: a }),
            (0, t.jsx)("div", { className: "font-medium", children: s || "—" }),
          ],
        });
      }
    },
    8557: (e, a, s) => {
      "use strict";
      s.d(a, { A: () => r });
      var t = s(7876);
      function r(e) {
        let { children: a } = e;
        return (0, t.jsx)("div", { className: "policy-module", children: a });
      }
    },
  },
  (e) => {
    (e.O(0, [407, 577, 184, 40, 122, 70, 255, 916, 429, 636, 593, 792], () =>
      e((e.s = 4853)),
    ),
      (_N_E = e.O()));
  },
]);
