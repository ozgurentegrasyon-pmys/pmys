(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [905],
  {
    588: (e, s, a) => {
      "use strict";
      a.d(s, { ij: () => r, tE: () => l, x6: () => i });
      let l = "/api/modules/ai";
      function r(e) {
        return Array.isArray(e) ? e : e.results;
      }
      async function i(e, s) {
        let a = await fetch("".concat(l).concat(e), {
            credentials: "same-origin",
            ...s,
          }),
          r = await a.json();
        if (!a.ok)
          throw Error(
            (null == r ? void 0 : r.error) ||
              "API isteği başarısız (".concat(a.status, ")"),
          );
        return r;
      }
    },
    2364: (e, s, a) => {
      "use strict";
      const moduleUi = a(81011);
      (a.r(s), a.d(s, { default: () => j }));
      var l = a(7876),
        r = a(4232),
        i = a(2168),
        t = a(7717),
        n = a(7822),
        c = a(7808),
        d = a(7580),
        o = a(5097),
        x = a(9701),
        m = a(7727),
        u = a(1506),
        h = a(7153),
        p = a(6493),
        f = a(588);
      function analysisResult(key, data) {
        const invalid = { error: "Analiz yanıtı eksik veya geçersiz. Yeniden deneyin." };
        const string = value => typeof value === "string";
        const text = value => string(value) && value.trim().length > 0;
        const list = (rows, valid) => Array.isArray(rows) && rows.every(valid);
        const score = (value, max = 100) => Number.isFinite(value) && value >= 0 && value <= max;
        const count = value => Number.isSafeInteger(value) && value >= 0;
        const fields = (row, ...names) => names.every(name => string(row?.[name]));
        if (text(data?.error)) return { error: data.error };
        if (!data || typeof data !== "object" || data.message != null && !string(data.message)) return invalid;
        let valid = false;
        switch (key) {
          case "generate_self_report":
            valid = score(data.overall_health_score) && text(data.visual_report_markdown) &&
              fields(data, "report_title", "summary") &&
              list(data.decisions, row => fields(row, "priority", "issue", "decision"));
            break;
          case "optimize_policy":
            valid = score(data.guvenlik_skoru, 10) && list(data.zayifliklar, string) && list(data.oneriler, string);
            break;
          case "prioritize_patches":
            valid = list(data.acil_yamalar, row => fields(row, "paket_adi", "neden_acil")) &&
              list(data.bekleyebilir_yamalar, row => fields(row, "paket_adi", "neden_bekleyebilir"));
            break;
          case "maintenance_planner":
            valid = list(data.trends, row => text(row?.hour) && (row.load === null || score(row.load))) &&
              data.trends.length <= 24 &&
              (data.suggestion == null || fields(data.suggestion, "best_window", "risk_level", "reasoning", "suggested_start_time"));
            break;
          case "analyze_behavior":
            valid = data.valid_sample_count === 0 ? text(data.message) :
              count(data.valid_sample_count) && data.valid_sample_count > 0 && text(data.username) && score(data.genel_verimlilik) &&
              (data.available_users == null || list(data.available_users, text)) &&
              (data.sample_days == null || count(data.sample_days) && data.sample_days <= data.valid_sample_count) &&
              (data.last_sample_at == null || text(data.last_sample_at) && Number.isFinite(Date.parse(data.last_sample_at))) &&
              [data.mesai_saatleri, data.mola_saatleri, data.pasif_saatler].every(rows => list(rows, string));
            break;
          case "analyze_app_usage":
            valid = data.toplam_uygulama === 0 ? text(data.message) :
              count(data.toplam_uygulama) && data.toplam_uygulama > 0 && count(data.bulunan_silinebilir_uygulama) &&
              data.bulunan_silinebilir_uygulama <= data.toplam_uygulama &&
              data.bulunan_silinebilir_uygulama === data.silinebilir_uygulamalar?.length &&
              Number.isFinite(data.tasarruf_edilecek_alan_kb) && data.tasarruf_edilecek_alan_kb >= 0 && list(data.silinebilir_uygulamalar, row =>
                fields(row, "package_name", "risk_seviyesi") && Number.isFinite(row.total_size_kb) &&
                row.total_size_kb >= 0 && score(row.silinebilir_olasiligi));
            break;
        }
        return valid ? data : invalid;
      }
      function reportText(text) {
        return text.split(/\r?\n/).map((line, index) => {
          const heading = line.match(/^#{1,6}\s+(.+)$/);
          const content = (heading ? heading[1] : line).replace(/^\s*[-*]\s+/, "• ");
          const parts = content.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
            part.startsWith("**") && part.endsWith("**") && part.length > 4
              ? l.jsx("strong", {children:part.slice(2, -2)}, i) : part);
          return l.jsx(heading ? "h4" : "div", {
            className: heading ? "font-bold mb-2" : "break-words", children: parts,
          }, index);
        });
      }
      function j() {
        var e, s, a, b, N, v, y;
        const [clients, setClients] = r.useState([]);
        const [clientUuid, setClientUuid] = r.useState("");
        const [clientError, setClientError] = r.useState("");
        const [clientLoading, setClientLoading] = r.useState(true);
        const [clientAttempt, setClientAttempt] = r.useState(0);
        const [config, setConfig] = r.useState("");
        const [patches, setPatches] = r.useState("");
        const [patchGroup, setPatchGroup] = r.useState(0);
        const patchItems = r.useMemo(() => {
          const names = patches.split(/[,;\n]+/).map(name => name.trim()).filter(Boolean);
          return Array.from(new Set(names));
        }, [patches]);
        const groupSize = 20;
        const groupCount = Math.ceil(patchItems.length / groupSize);
        const groupStart = groupSize * patchGroup;
        const selectedPatches = patchItems.slice(groupStart, groupStart + groupSize);
        const groupKey = index => "prioritize_patches/" + index;
        const [account, setAccount] = r.useState("");
        const [accounts, setAccounts] = r.useState([]);
        const [results, setResults] = r.useState({});
        const [busy, setBusy] = r.useState("");
        const active = r.useRef(null);
        const client = clients.find(item => item.uuid === clientUuid);
        const {
          generate_self_report: I, optimize_policy: C,
          analyze_app_usage: V,
          maintenance_planner: G, analyze_behavior: X,
        } = results;
        const patchResult = results[groupKey(patchGroup)];

        function editPatches(text) {
          if (active.current?.key === "prioritize_patches") cancelRequest();
          setResults(current => Object.fromEntries(
            Object.entries(current).filter(([key]) => !key.startsWith("prioritize_patches/")),
          ));
          setPatchGroup(0);
          setPatches(text);
        }

        function patchGroupResults(title, rows, reasonKey, style) {
          return l.jsxs("section", {
            className: "space-y-2 p-3 rounded-lg " + style,
            children: [
              l.jsx("h4", { className: "font-bold text-sm", children: title + " (" + rows.length + ")" }),
              rows.length > 0 && l.jsx("p", { className: "text-sm", children: rows[0][reasonKey] }),
              l.jsx("ul", {
                className: "text-sm space-y-1",
                style: {overflowWrap: "anywhere"},
                children: rows.map(row => l.jsx("li", {children: row.paket_adi}, row.paket_adi)),
              }),
            ],
          });
        }

        function patchNavigation() {
          if (groupCount <= 1) return null;
          const locked = busy === "prioritize_patches";
          return l.jsxs("div", {
            className: "flex flex-wrap gap-2 items-center",
            children: [
              l.jsx(d.T, {
                className: "pm-button", size: "sm", isDisabled: locked || patchGroup === 0,
                onPress: () => setPatchGroup(index => index - 1), children: "Önceki grup",
              }),
              l.jsxs("label", {
                className: "ai-client-picker",
                children: [
                  l.jsx("span", {children: "Yama grubu"}),
                  l.jsx("select", {
                    value: patchGroup, disabled: locked,
                    onChange: event => setPatchGroup(Number(event.target.value)),
                    children: Array.from({length: groupCount}, (_, index) => {
                      const start = index * groupSize;
                      const end = Math.min(start + groupSize, patchItems.length);
                      const report = results[groupKey(index)];
                      const status = report && !report.error ? " · incelendi" : "";
                      return l.jsx("option", {
                        value: index, children: (start + 1) + "–" + end + " / " + patchItems.length + status,
                      }, index);
                    }),
                  }),
                ],
              }),
              l.jsx(d.T, {
                className: "pm-button", size: "sm", isDisabled: locked || patchGroup >= groupCount - 1,
                onPress: () => setPatchGroup(index => index + 1), children: "Sonraki grup",
              }),
            ],
          });
        }

        function resetOperation(key) {
          if (active.current?.key === key) cancelRequest();
          setResults(current => ({ ...current, [key]: null }));
        }

        function cancelRequest() {
          active.current?.controller.abort();
          active.current = null;
          setBusy("");
        }

        function selectClient(uuid) {
          const next = clients.find(item => item.uuid === uuid);
          cancelRequest();
          setResults({});
          setClientUuid(uuid);
          setAccount("");
          setAccounts([]);
          setConfig(next?.config_content || "");
          setPatchGroup(0);
          setPatches(next?.pending_patches || "");
        }

        function notice(message, error = false) {
          return l.jsx("p", {
            role: error ? "alert" : "status",
            className: error ? "p-3 text-danger text-sm" : "p-3 text-default-600 text-sm",
            children: message,
          });
        }

        function messageFor(error) {
          const data = error.response?.data;
          const message = data?.error || data?.detail;
          if (typeof message === "string" && message.trim()) return message;
          return error.code === "ECONNABORTED"
            ? "Yanıt süresi doldu. Lütfen yeniden deneyin."
            : "Analiz tamamlanamadı. Bağlantıyı kontrol edip yeniden deneyin.";
        }

        function profile(username) {
          setAccount(username);
          return analyze("analyze_behavior", {
            client_uuid: clientUuid, ...(username ? { username } : {}),
          });
        }

        async function analyze(key, body = { client_uuid: clientUuid }, resultKey = key) {
          if (active.current) return;
          const controller = new AbortController();
          active.current = { key, controller };
          setBusy(key);
          setResults(current => ({ ...current, [resultKey]: null }));
          try {
            const response = await h.A.post(f.tE + "/client/ai/" + key + "/", body, {
              timeout: 430000, signal: controller.signal,
            });
            if (!controller.signal.aborted) {
              const result = analysisResult(key, response.data);
              if (key === "analyze_behavior" && !result.error) {
                const users = Array.isArray(result.available_users) ? result.available_users.filter(
                  user => typeof user === "string" && user.trim(),
                ) : [];
                setAccounts(users);
                setAccount(users.includes(result.username) ? result.username : "");
              }
              setResults(current => ({ ...current, [resultKey]: result }));
            }
          } catch (error) {
            if (!controller.signal.aborted) {
              setResults(current => ({ ...current, [resultKey]: { error: messageFor(error) } }));
            }
          } finally {
            if (active.current?.controller === controller) {
              active.current = null;
              setBusy("");
            }
          }
        }

        r.useEffect(() => {
          const controller = new AbortController();
          setClientLoading(true);
          setClientError("");
          h.A.get(f.tE + "/client/ai/audits/", { signal: controller.signal, timeout: 30000 })
            .then(response => {
              if (controller.signal.aborted) return;
              const items = f.ij(response.data);
              if (!Array.isArray(items) || items.some(row => typeof row?.uuid !== "string" || !row.uuid.trim() ||
                  [row.hostname, row.config_content, row.pending_patches].some(value => value != null && typeof value !== "string")))
                throw Error();
              setClients(items.slice().sort((a,b) => String(a.hostname || a.uuid).localeCompare(
                String(b.hostname || b.uuid), "tr", { numeric: true },
              )));
            })
            .catch(() => {
              if (!controller.signal.aborted) setClientError("İstemci listesi alınamadı.");
            })
            .finally(() => {
              if (!controller.signal.aborted) setClientLoading(false);
            });
          return () => controller.abort();
        }, [clientAttempt]);
        r.useEffect(() => () => active.current?.controller.abort(), []);

        return (0, l.jsx)(p.A, {
          clientUuid,
          children: (0, l.jsxs)("div", {
            className: "w-full",
            children: [
              (0, l.jsxs)("header", {
                className: "pm-page-head",
                children: [
                  (0, l.jsx)(moduleUi.Icon, { name: "activity", size: 24 }),
                  (0, l.jsxs)("div", {
                    className: "pm-heading-copy",
                    children: [
                      (0, l.jsx)("h1", { children: "Analiz merkezi" }),
                      (0, l.jsx)("p", {
                        children:
                          "Bir istemci seçerek ajanın bildirdiği sistem ve güvenlik verilerini inceleyin.",
                      }),
                    ],
                  }),
                  (0, l.jsx)("div", {
                    className: "pm-page-actions",
                    children: (0, l.jsxs)("label", {
                      className: "ai-client-picker",
                      children: [
                        (0, l.jsx)("span", { children: "İstemci" }),
                        (0, l.jsxs)("select", {
                          value: clientUuid,
                          disabled: clientLoading || !clients.length,
                          "aria-busy": clientLoading,
                          onChange: event => selectClient(event.target.value),
                          children: [
                            (0, l.jsx)("option", { value: "", children: clientLoading
                              ? "İstemciler yükleniyor…"
                              : clientError ? "Liste alınamadı" : clients.length ? "İstemci seçin" : "Kayıtlı istemci yok" }),
                            clients.map(client => (0, l.jsx)("option", {value:client.uuid, children:client.hostname || client.uuid}, client.uuid))
                          ]
                        })
                      ]
                    }),
                  }),
                ],
              }),
              busy && l.jsxs("div", {
                className: "ai-client-retry",
                children: [
                  l.jsx("span", { role: "status", children: "Analiz sürüyor…" }),
                  l.jsx("button", { type: "button", className: "pm-button", onClick: cancelRequest, children: "İptal" }),
                ],
              }),
              !clientLoading && !clients.length && l.jsxs("div", {
                className: "ai-client-retry",
                role: clientError ? "alert" : "status",
                children: [
                  clientError || "Analiz için henüz bir istemci bağlanmadı.",
                  l.jsx("button", {
                    className: "pm-button", type: "button",
                    onClick: () => setClientAttempt(count => count + 1),
                    children: clientError ? "Yeniden dene" : "Yenile",
                  }),
                ],
              }),
              (0, l.jsx)("div", {
                className: "ai-analysis-layout",
                children: (0, l.jsxs)(i.r, {
                  "aria-label": "Analiz türü",
                  className: "flex flex-col md:flex-row w-full gap-4",
                  classNames: {
                    tabWrapper: "ai-analysis-workspace",
                    base: "ai-analysis-options",
                    tabList: "ai-analysis-types",
                    tab: "justify-start px-4 py-3 text-md font-medium",
                    panel: "ai-analysis-panel",
                  },
                  color: "primary",
                  isVertical: !0,
                  variant: "light",
                  children: [
                    (0, l.jsx)(
                      t.i,
                      {
                        title: "Sistem durum raporu",
                        children: (0, l.jsxs)("div", {
                          className: "grid grid-cols-1 gap-4 mt-2",
                          children: [
                            (0, l.jsx)(n.Z, {
                              className: "pm-card",
                              children: (0, l.jsxs)(c.U, {
                                className:
                                  "ai-analysis-actions",
                                children: [
                                  (0, l.jsxs)("div", {
                                    children: [
                                      (0, l.jsx)("h3", {
                                        className: "text-lg font-bold",
                                        children:
                                          "Sistem sağlığı ve güvenlik raporu",
                                      }),
                                      (0, l.jsx)("p", {
                                        className: "text-default-500 text-sm",
                                        children:
                                          "Rapor, sistem ölçümlerini, güvenlik politikalarını ve zombi süreçleri bir arada değerlendirir.",
                                      }),
                                    ],
                                  }),
                                  (0, l.jsx)(d.T, {
                                    className: "pm-button",
                                    "data-tone": "primary",
                                    color: "primary",
                                    isLoading: busy === "generate_self_report",
                                    isDisabled: Boolean(busy) || !clientUuid,
                                    size: "lg",
                                    variant: "shadow",
                                    onPress: () => analyze("generate_self_report"),
                                    children: "Rapor oluştur",
                                  }),
                                ],
                              }),
                            }),
                            I?.error && notice(I.error, true),
                            I && !I.error &&
                              (0, l.jsxs)("div", {
                                className:
                                  "grid grid-cols-1 md:grid-cols-3 gap-4",
                                children: [
                                  (0, l.jsx)(n.Z, {
                                    className: "pm-card md:col-span-1 h-fit",
                                    children: (0, l.jsxs)(c.U, {
                                      className: "gap-4",
                                      children: [
                                        (0, l.jsxs)("div", {
                                          className: "text-center py-4",
                                          children: [
                                            (0, l.jsx)("p", {
                                              className:
                                                "text-sm text-default-500 uppercase font-bold tracking-wider",
                                              children: "Sistem sağlığı puanı",
                                            }),
                                            (0, l.jsx)("h4", {
                                              className:
                                                "text-6xl font-black ".concat(
                                                  I.overall_health_score > 70
                                                    ? "text-success"
                                                    : "text-danger",
                                                ),
                                              children: I.overall_health_score,
                                            }),
                                          ],
                                        }),
                                        (0, l.jsx)("div", {
                                          className: "space-y-4",
                                          children: (0, l.jsxs)("div", {
                                            children: [
                                              (0, l.jsx)("p", {
                                                className:
                                                  "font-bold text-sm mb-2",
                                                children:
                                                  "Değerlendirme ve öneriler",
                                              }),
                                              (0, l.jsx)("div", {
                                                className: "space-y-2",
                                                children:
                                                  !(e = I.decisions)?.length
                                                    ? l.jsx("p", {className:"text-sm", children:"Raporda ayrıca bir işlem önerilmedi."})
                                                    : e.map((e, s) =>
                                                        (0, l.jsxs)(
                                                          "div",
                                                          {
                                                            className:
                                                              "p-3 bg-default-100 rounded-xl border-l-4 border-primary",
                                                            children: [
                                                              (0, l.jsxs)("p", {
                                                                className:
                                                                  "text-xs font-bold text-primary uppercase",
                                                                children: [
                                                                  e.priority,
                                                                  " \xd6ncelikli",
                                                                ],
                                                              }),
                                                              (0, l.jsx)("p", {
                                                                className:
                                                                  "text-sm font-medium",
                                                                children:
                                                                  e.issue,
                                                              }),
                                                              (0, l.jsx)("p", {
                                                                className:
                                                                  "text-xs italic text-default-600",
                                                                children:
                                                                  e.decision,
                                                              }),
                                                            ],
                                                          },
                                                          s,
                                                        ),
                                                      ),
                                              }),
                                            ],
                                          }),
                                        }),
                                      ],
                                    }),
                                  }),
                                  (0, l.jsx)(n.Z, {
                                    className: "pm-card md:col-span-2",
                                    children: (0, l.jsx)(c.U, {
                                      className: "p-6",
                                      children: (0, l.jsxs)("div", {
                                        className:
                                          "prose prose-sm max-w-none dark:prose-invert",
                                        children: [
                                          (0, l.jsx)("h3", {
                                            className:
                                              "text-xl font-bold border-b pb-2 mb-4",
                                            children: I.report_title,
                                          }),
                                          (0, l.jsx)("div", {
                                            className:
                                              "bg-default-50 p-4 rounded-2xl whitespace-pre-wrap font-sans text-sm leading-relaxed",
                                            children: reportText(I.visual_report_markdown),
                                          }),
                                          (0, l.jsxs)("div", {
                                            className:
                                              "mt-6 p-4 bg-primary-50 rounded-xl border border-primary-200",
                                            children: [
                                              (0, l.jsx)("p", {
                                                className:
                                                  "text-sm font-bold text-primary mb-1",
                                                children: "Rapor özeti",
                                              }),
                                              (0, l.jsx)("p", {
                                                className: "text-sm italic",
                                                children: I.summary,
                                              }),
                                            ],
                                          }),
                                        ],
                                      }),
                                    }),
                                  }),
                                ],
                              }),
                          ],
                        }),
                      },
                      "self_report",
                    ),
                    (0, l.jsx)(
                      t.i,
                      {
                        title: "Yapılandırma analizi",
                        children: (0, l.jsxs)("div", {
                          className:
                            "flex flex-col lg:flex-row gap-6 mt-2 w-full items-stretch",
                          children: [
                            (0, l.jsx)(n.Z, {
                              className: "pm-card w-full lg:w-[70%]",
                              children: (0, l.jsxs)(c.U, {
                                className: "gap-4",
                                children: [
                                  (0, l.jsx)(o.P, {
                                    classNames: {
                                      base: "w-full",
                                      inputWrapper: "h-auto w-full",
                                      input:
                                        "min-h-[500px] !h-full font-mono text-sm w-full",
                                    },
                                    label: "İstemciden alınan yapılandırma",
                                    minRows: 25,
                                    placeholder: "Yapılandırma kaydı yok. İncelemek istediğiniz ayarları girebilirsiniz.",
                                    value: config,
                                    onChange: event => {
                                      resetOperation("optimize_policy");
                                      setConfig(event.target.value);
                                    },
                                  }),
                                  (0, l.jsx)(d.T, {
                                    className: "pm-button",
                                    "data-tone": "secondary",
                                    color: "secondary",
                                    isLoading: busy === "optimize_policy",
                                    isDisabled: Boolean(busy) || !config.trim(),
                                    onPress: () => analyze("optimize_policy", { config_content: config }),
                                    children: "Yapılandırmayı incele",
                                  }),
                                ],
                              }),
                            }),
                            (0, l.jsx)(n.Z, {
                              className:
                                "pm-card w-full lg:w-[30%] bg-default-50",
                              children: (0, l.jsx)(c.U, {
                                className: "h-full flex flex-col",
                                children: C?.error ? notice(C.error, true) : C
                                  ? (0, l.jsxs)("div", {
                                      className: "space-y-3",
                                      children: [
                                        (0, l.jsxs)("div", {
                                          className: "flex gap-2 items-center",
                                          children: [
                                            (0, l.jsx)("span", {
                                              className: "font-bold",
                                              children: "Skor:",
                                            }),
                                            (0, l.jsxs)(x.R, {
                                              color:
                                                parseInt(C.guvenlik_skoru) > 7
                                                  ? "success"
                                                  : "danger",
                                              children: [
                                                C.guvenlik_skoru,
                                                "/10",
                                              ],
                                            }),
                                          ],
                                        }),
                                        (0, l.jsxs)("div", {
                                          children: [
                                            (0, l.jsx)("span", {
                                              className:
                                                "font-bold text-danger",
                                              children: "Zayıflıklar:",
                                            }),
                                            " ",
                                            (0, l.jsx)("ul", {
                                              className:
                                                "list-disc ml-5 text-sm",
                                              children:
                                                !(s = C.zayifliklar)?.length
                                                  ? l.jsx("li", {children:"İncelenen ayarlarda zayıflık bildirilmedi."})
                                                  : s.map((e, s) =>
                                                      (0, l.jsx)(
                                                        "li",
                                                        { children: e },
                                                        s,
                                                      ),
                                                    ),
                                            }),
                                          ],
                                        }),
                                        (0, l.jsxs)("div", {
                                          children: [
                                            (0, l.jsx)("span", {
                                              className:
                                                "font-bold text-success",
                                              children: "\xd6neriler:",
                                            }),
                                            " ",
                                            (0, l.jsx)("ul", {
                                              className:
                                                "list-disc ml-5 text-sm",
                                              children:
                                                !(a = C.oneriler)?.length
                                                  ? l.jsx("li", {children:"Ek bir değişiklik önerilmedi."})
                                                  : a.map((e, s) =>
                                                      (0, l.jsx)(
                                                        "li",
                                                        { children: e },
                                                        s,
                                                      ),
                                                    ),
                                            }),
                                          ],
                                        }),
                                      ],
                                    })
                                  : (0, l.jsx)("div", {
                                      className:
                                        "flex flex-grow justify-center items-center h-full min-h-[150px] text-default-400",
                                      children: "İnceleme sonucu burada görünecek.",
                                    }),
                              }),
                            }),
                          ],
                        }),
                      },
                      "policy_opt",
                    ),
                    (0, l.jsx)(
                      t.i,
                      {
                        title: "Yama öncelikleri",
                        children: (0, l.jsxs)("div", {
                          className:
                            "flex flex-col lg:flex-row gap-6 mt-2 w-full items-stretch",
                          children: [
                            (0, l.jsx)(n.Z, {
                              className: "pm-card w-full lg:w-[70%] min-w-0",
                              children: (0, l.jsxs)(c.U, {
                                className: "gap-4",
                                children: [
                                  (0, l.jsx)(o.P, {
                                    classNames: {
                                      base: "w-full",
                                      inputWrapper: "h-auto w-full",
                                      input:
                                        "font-mono text-sm w-full",
                                    },
                                    label:
                                      "İstemcinin bildirdiği CVE kayıtları ve yamalar",
                                    minRows: 10,
                                    maxRows: 17,
                                    placeholder: client?.audit_available ? "Bekleyen yama bulunmuyor." : "Yama kaydı yok. Paket veya CVE girebilirsiniz.",
                                    value: patches,
                                    onChange: event => editPatches(event.target.value),
                                  }),
                                  patchNavigation(),
                                  (0, l.jsx)(d.T, {
                                    className: "pm-button",
                                    "data-tone": "warning",
                                    color: "warning",
                                    isLoading: busy === "prioritize_patches",
                                    isDisabled: Boolean(busy) || !selectedPatches.length,
                                    onPress: () => analyze(
                                      "prioritize_patches",
                                      { system_info: "Pardus", cve_list: selectedPatches.join(", ") },
                                      groupKey(patchGroup),
                                    ),
                                    children: "Önceliğe göre sırala",
                                  }),
                                ],
                              }),
                            }),
                            (0, l.jsx)(n.Z, {
                              className:
                                "pm-card w-full lg:w-[30%] min-w-0 bg-default-50",
                              children: (0, l.jsx)(c.U, {
                                className: "h-full flex flex-col",
                                children: patchResult?.error
                                  ? notice(patchResult.error, true)
                                  : patchResult
                                    ? l.jsxs("div", {
                                        className: "space-y-3",
                                        children: [
                                          patchGroupResults("Öncelikli yamalar", patchResult.acil_yamalar, "neden_acil", "bg-danger-50"),
                                          patchGroupResults("Ertelenebilecek yamalar", patchResult.bekleyebilir_yamalar, "neden_bekleyebilir", "bg-warning-50"),
                                        ],
                                      })
                                    : notice(groupCount > 1 ? "Bu grup henüz incelenmedi." : "İnceleme sonucu burada görünecek."),
                              }),
                            }),
                          ],
                        }),
                      },
                      "patch_priority",
                    ),
                    (0, l.jsx)(
                      t.i,
                      {
                        title: "Uygulama kullanımı",
                        children: (0, l.jsx)("div", {
                          className: "grid grid-cols-1 gap-4 mt-2",
                          children: (0, l.jsx)(n.Z, {
                            className: "pm-card",
                            children: (0, l.jsxs)(c.U, {
                              className: "flex flex-col gap-4 p-6",
                              children: [
                                (0, l.jsxs)("div", {
                                  className:
                                    "flex justify-between items-center",
                                  children: [
                                    (0, l.jsxs)("div", {
                                      children: [
                                        (0, l.jsx)("h3", {
                                          className: "text-lg font-bold",
                                          children: "Az kullanılan uygulamalar",
                                        }),
                                        (0, l.jsx)("p", {
                                          className: "text-default-500 text-sm",
                                          children:
                                            "Kullanım verilerine göre kaldırılması değerlendirilebilecek uygulamaları listeler.",
                                        }),
                                      ],
                                    }),
                                    (0, l.jsx)(d.T, {
                                      className: "pm-button",
                                      "data-tone": "danger",
                                      color: "danger",
                                      isLoading: busy === "analyze_app_usage",
                                      isDisabled: Boolean(busy) || !clientUuid,
                                      variant: "shadow",
                                      onPress: () => analyze("analyze_app_usage"),
                                      children: "Analizi başlat",
                                    }),
                                  ],
                                }),
                                V?.message && !V.error && notice(V.message),
                                V && !V.error && V.toplam_uygulama > 0 &&
                                  (0, l.jsxs)("div", {
                                    className:
                                      "mt-4 p-4 border rounded-xl border-default-200",
                                    children: [
                                      (0, l.jsxs)("div", {
                                        className:
                                          "flex justify-between items-center mb-4",
                                        children: [
                                          (0, l.jsxs)("h4", {
                                            className:
                                              "font-bold text-success text-xl",
                                            children: [
                                              "Tahmini boşalacak alan",
                                              " ",
                                              (
                                                V.tasarruf_edilecek_alan_kb /
                                                1024
                                              ).toFixed(1),
                                              " ",
                                              "MB",
                                            ],
                                          }),
                                          (0, l.jsxs)(x.R, {
                                            color: "warning",
                                            variant: "flat",
                                            children: [
                                              V.bulunan_silinebilir_uygulama,
                                              " ",
                                              "uygulama bulundu",
                                            ],
                                          }),
                                        ],
                                      }),
                                      (0, l.jsx)("div", {
                                        className: "overflow-x-auto",
                                        children: (0, l.jsxs)("table", {
                                          className: "w-full text-sm text-left",
                                          children: [
                                            (0, l.jsx)("thead", {
                                              className:
                                                "bg-default-100 text-default-600",
                                              children: (0, l.jsxs)("tr", {
                                                children: [
                                                  (0, l.jsx)("th", {
                                                    className:
                                                      "px-4 py-2 rounded-tl-lg",
                                                    children: "Uygulama adı",
                                                  }),
                                                  (0, l.jsx)("th", {
                                                    className: "px-4 py-2",
                                                    children: "Boyut (MB)",
                                                  }),
                                                  (0, l.jsx)("th", {
                                                    className: "px-4 py-2",
                                                    children:
                                                      "Kaldırma uygunluğu",
                                                  }),
                                                  (0, l.jsx)("th", {
                                                    className:
                                                      "px-4 py-2 rounded-tr-lg",
                                                    children: "Risk düzeyi",
                                                  }),
                                                ],
                                              }),
                                            }),
                                            (0, l.jsx)("tbody", {
                                              children:
                                                null ==
                                                (b = V.silinebilir_uygulamalar)
                                                  ? void 0
                                                  : b.map((e, s) =>
                                                      (0, l.jsxs)(
                                                        "tr",
                                                        {
                                                          className:
                                                            "border-b border-default-100 hover:bg-default-50 transition-colors",
                                                          children: [
                                                            (0, l.jsx)("td", {
                                                              className:
                                                                "px-4 py-3 font-medium",
                                                              children:
                                                                e.package_name,
                                                            }),
                                                            (0, l.jsx)("td", {
                                                              className:
                                                                "px-4 py-3",
                                                              children: (
                                                                e.total_size_kb /
                                                                1024
                                                              ).toFixed(1),
                                                            }),
                                                            (0, l.jsxs)("td", {
                                                              className:
                                                                "px-4 py-3",
                                                              children: [
                                                                "%",
                                                                e.silinebilir_olasiligi,
                                                              ],
                                                            }),
                                                            (0, l.jsx)("td", {
                                                              className:
                                                                "px-4 py-3",
                                                              children: (0,
                                                              l.jsx)(x.R, {
                                                                color:
                                                                  "D\xfcş\xfck" ===
                                                                  e.risk_seviyesi
                                                                    ? "success"
                                                                    : "warning",
                                                                size: "sm",
                                                                variant: "flat",
                                                                children:
                                                                  "D\xfcş\xfck" ===
                                                                  e.risk_seviyesi
                                                                    ? "Düşük riskli"
                                                                    : "Kaldırmadan önce inceleyin",
                                                              }),
                                                            }),
                                                          ],
                                                        },
                                                        s,
                                                      ),
                                                    ),
                                            }),
                                          ],
                                        }),
                                      }),
                                    ],
                                  }),
                                V &&
                                  V.error &&
                                  (0, l.jsxs)("div", {
                                    className:
                                      "p-4 bg-danger-50 text-danger rounded-xl",
                                    children: ["Hata: ", V.error],
                                  }),
                              ],
                            }),
                          }),
                        }),
                      },
                      "app_cleaner",
                    ),
                    (0, l.jsx)(
                      t.i,
                      {
                        title: "Bakım planı",
                        children: (0, l.jsxs)("div", {
                          className: "grid grid-cols-1 gap-4 mt-2",
                          children: [
                            (0, l.jsx)(n.Z, {
                              className: "pm-card",
                              children: (0, l.jsxs)(c.U, {
                                className:
                                  "ai-analysis-actions",
                                children: [
                                  (0, l.jsxs)("div", {
                                    children: [
                                      (0, l.jsx)("h3", {
                                        className: "text-lg font-bold",
                                        children:
                                          "Sistem yüküne göre bakım zamanı",
                                      }),
                                      (0, l.jsx)("p", {
                                        className: "text-default-500 text-sm",
                                        children:
                                          "Geçmiş sistem yükünü inceleyerek toplu yama kurulumu için bir zaman aralığı önerir.",
                                      }),
                                    ],
                                  }),
                                  (0, l.jsx)(d.T, {
                                    className: "pm-button",
                                    "data-tone": "secondary",
                                    color: "secondary",
                                    isLoading: busy === "maintenance_planner",
                                    isDisabled: Boolean(busy) || !clientUuid,
                                    size: "lg",
                                    variant: "shadow",
                                    onPress: () => analyze("maintenance_planner"),
                                    children: "Planla",
                                  }),
                                ],
                              }),
                            }),
                            G?.error && notice(G.error, true),
                            G?.message && notice(G.message),
                            G && !G.error &&
                              (0, l.jsxs)("div", {
                                className:
                                  "grid grid-cols-1 md:grid-cols-3 gap-4",
                                children: [
                                  G.suggestion && (0, l.jsx)(n.Z, {
                                    className:
                                      "pm-card md:col-span-1 border-l-4 border-secondary",
                                    children: (0, l.jsxs)(c.U, {
                                      className: "gap-6 text-center",
                                      children: [
                                        (0, l.jsxs)("div", {
                                          children: [
                                            (0, l.jsx)("p", {
                                              className:
                                                "text-xs font-bold text-default-400 uppercase tracking-widest mb-2",
                                              children: "Önerilen başlangıç",
                                            }),
                                            (0, l.jsx)("h4", {
                                              className:
                                                "text-5xl font-black text-secondary",
                                              children:
                                                G.suggestion
                                                  .suggested_start_time,
                                            }),
                                          ],
                                        }),
                                        (0, l.jsxs)("div", {
                                          className: "flex flex-col gap-2",
                                          children: [
                                            (0, l.jsxs)(x.R, {
                                              className: "mx-auto",
                                              color: "success",
                                              variant: "flat",
                                              children: [
                                                "Önerilen aralık:",
                                                " ",
                                                G.suggestion.best_window,
                                              ],
                                            }),
                                            (0, l.jsxs)(x.R, {
                                              className: "mx-auto",
                                              color:
                                                "D\xfcş\xfck" ===
                                                G.suggestion.risk_level
                                                  ? "success"
                                                  : "warning",
                                              size: "sm",
                                              children: [
                                                "Risk: ",
                                                G.suggestion.risk_level,
                                              ],
                                            }),
                                          ],
                                        }),
                                        (0, l.jsxs)("div", {
                                          className:
                                            "text-left bg-default-50 p-4 rounded-xl",
                                          children: [
                                            (0, l.jsx)("p", {
                                              className:
                                                "text-sm font-bold mb-1",
                                              children:
                                                "Değerlendirme",
                                            }),
                                            (0, l.jsx)("p", {
                                              className:
                                                "text-xs italic text-default-600 leading-relaxed",
                                              children: G.suggestion.reasoning,
                                            }),
                                          ],
                                        }),
                                      ],
                                    }),
                                  }),
                                  (0, l.jsx)(n.Z, {
                                    className: G.suggestion ? "pm-card md:col-span-2" : "pm-card md:col-span-3",
                                    children: (0, l.jsxs)(c.U, {
                                      className: "p-6",
                                      children: [
                                        (0, l.jsxs)("h4", {
                                          className:
                                            "font-bold mb-4 flex items-center gap-2",
                                          children: [
                                            "Son 7 günde sistem yükü",
                                            (0, l.jsx)("span", {
                                              className:
                                                "text-xs font-normal text-default-400",
                                              children:
                                                "Ortalama işlemci kullanımı · Ölçüm yoksa —",
                                            }),
                                          ],
                                        }),
                                        (0, l.jsx)("div", {
                                          className:
                                            "grid grid-cols-4 sm:grid-cols-6 xl:grid-cols-8 gap-2",
                                          children: G.trends.map((e, s) =>
                                            (0, l.jsxs)(
                                              "div",
                                              {
                                                className:
                                                  "flex flex-col items-center p-2 rounded-lg border ".concat(
                                                    e.load == null ? "text-default-400" : e.load > 50
                                                      ? "bg-danger-50 border-danger-100"
                                                      : e.load > 20
                                                        ? "bg-warning-50 border-warning-100"
                                                        : "bg-success-50 border-success-100",
                                                  ),
                                                children: [
                                                  (0, l.jsx)("span", {
                                                    className:
                                                      "text-[10px] font-bold opacity-60",
                                                    children: e.hour,
                                                  }),
                                                  (0, l.jsxs)("span", {
                                                    className:
                                                      "text-xs font-black ".concat(
                                                        e.load == null ? "text-default-400" : e.load > 50
                                                          ? "text-danger"
                                                          : e.load > 20
                                                            ? "text-warning-600"
                                                            : "text-success",
                                                      ),
                                                    children: e.load == null ? "—" : "%" + Math.round(e.load),
                                                  }),
                                                ],
                                              },
                                              s,
                                            ),
                                          ),
                                        }),
                                        (0, l.jsxs)("div", {
                                          className:
                                            "mt-6 flex gap-4 text-[10px] font-bold text-default-400 uppercase",
                                          children: [
                                            (0, l.jsxs)("div", {
                                              className:
                                                "flex items-center gap-1",
                                              children: [
                                                (0, l.jsx)("div", {
                                                  className:
                                                    "w-3 h-3 bg-success-200 rounded",
                                                }),
                                                " ",
                                                "Düşük yük",
                                              ],
                                            }),
                                            (0, l.jsxs)("div", {
                                              className:
                                                "flex items-center gap-1",
                                              children: [
                                                (0, l.jsx)("div", {
                                                  className:
                                                    "w-3 h-3 bg-warning-200 rounded",
                                                }),
                                                " ",
                                                "Orta yük",
                                              ],
                                            }),
                                            (0, l.jsxs)("div", {
                                              className:
                                                "flex items-center gap-1",
                                              children: [
                                                (0, l.jsx)("div", {
                                                  className:
                                                    "w-3 h-3 bg-danger-200 rounded",
                                                }),
                                                " ",
                                                "Yüksek yük",
                                              ],
                                            }),
                                          ],
                                        }),
                                      ],
                                    }),
                                  }),
                                ],
                              }),
                          ],
                        }),
                      },
                      "maintenance_plan",
                    ),
                    (0, l.jsx)(
                      t.i,
                      {
                        title: "Kullanım profili",
                        children: (0, l.jsxs)("div", {
                          className: "grid grid-cols-1 gap-4 mt-2",
                          children: [
                            (0, l.jsx)(n.Z, {
                              className: "pm-card",
                              children: (0, l.jsxs)(c.U, {
                                className:
                                  "ai-analysis-actions",
                                children: [
                                  (0, l.jsxs)("div", {
                                    children: [
                                      (0, l.jsx)("h3", {
                                        className: "text-lg font-bold",
                                        children:
                                          "Klavye ve fare kullanım yoğunluğu",
                                      }),
                                      (0, l.jsx)("p", {
                                        className: "text-default-500 text-sm",
                                        children:
                                          "Klavye ve fare etkinliğinden günün hangi saatlerinde kullanımın yoğun, düşük veya boşta olduğunu tahmin eder.",
                                      }),
                                    ],
                                  }),
                                  (0, l.jsx)(d.T, {
                                    className: "pm-button",
                                    "data-tone": "primary",
                                    color: "primary",
                                    isLoading: busy === "analyze_behavior",
                                    isDisabled: Boolean(busy) || !clientUuid,
                                    size: "lg",
                                    variant: "shadow",
                                    onPress: () => profile(account),
                                    children: "Kullanım profilini oluştur",
                                  }),
                                ],
                              }),
                            }),
                            (accounts.length > 1 || accounts.length === 1 && !account) &&
                              l.jsxs("label", {
                                className: "flex items-center gap-3 text-sm font-medium",
                                children: [
                                  "Hesap",
                                  l.jsxs("select", {
                                    "aria-label": "Kullanım profili hesabı",
                                    className: "rounded-lg border border-default-200 bg-content1 px-3 py-2",
                                    style: { maxWidth: "min(100%, 22rem)", minWidth: 0 },
                                    disabled: Boolean(busy), value: account,
                                    onChange: event => profile(event.target.value),
                                    children: [
                                      !account && l.jsx("option", { value: "", disabled: true, children: "Hesap seçin" }),
                                      accounts.map(name => l.jsx("option", { value: name, children: name }, name)),
                                    ],
                                  }),
                                ],
                              }),
                            X?.message && !X.error && notice(X.message),
                            X?.valid_sample_count > 0 && !X.error && l.jsx("p", {
                              className: "text-sm text-default-500",
                              children: [
                                X.valid_sample_count + " ölçüm",
                                X.sample_days && X.sample_days + " gün",
                                X.last_sample_at && "Son ölçüm " + new Date(X.last_sample_at).toLocaleString("tr-TR", {
                                  day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
                                  timeZone: "Europe/Istanbul",
                                }),
                              ].filter(Boolean).join(" · "),
                            }),
                            X && !X.error && X.valid_sample_count > 0 &&
                              (0, l.jsxs)("div", {
                                className:
                                  "grid grid-cols-1 md:grid-cols-3 gap-4",
                                children: [
                                  (0, l.jsx)(n.Z, {
                                    className:
                                      "pm-card border-l-4 border-success md:col-span-1 flex justify-center",
                                    children: (0, l.jsxs)(c.U, {
                                      className: "text-center justify-center",
                                      children: [
                                        (0, l.jsx)("p", {
                                          className:
                                            "text-xs font-bold text-default-400 uppercase tracking-widest mb-2",
                                          style: { overflowWrap: "anywhere" },
                                          children: (X.valid_sample_count === 1 ? "Son ölçüm · " : "Ortalama etkinlik · ") + X.username,
                                        }),
                                        (0, l.jsxs)("h4", {
                                          className:
                                            "text-6xl font-black text-success",
                                          children: [
                                            "%",
                                            Math.round(X.genel_verimlilik),
                                          ],
                                        }),
                                      ],
                                    }),
                                  }),
                                  X.mesai_saatleri.length + X.mola_saatleri.length + X.pasif_saatler.length < 2
                                    ? l.jsx("div", {
                                        className: "pm-card md:col-span-2 flex items-center text-sm text-default-500 p-6",
                                        children: "Kullanım saatlerini karşılaştırmak için farklı saatlerde alınmış ölçümler gerekiyor.",
                                      })
                                    : (0, l.jsx)(n.Z, {
                                    className: "pm-card md:col-span-2",
                                    children: (0, l.jsxs)(c.U, {
                                      className: "p-6 space-y-5",
                                      children: [
                                        (0, l.jsxs)("div", {
                                          children: [
                                            (0, l.jsx)("h4", {
                                              className:
                                                "font-bold text-success mb-2 flex items-center gap-2",
                                              children: "Yoğun kullanım",
                                            }),
                                            (0, l.jsx)("div", {
                                              className: "flex flex-wrap gap-2",
                                              children:
                                                (null == (N = X.mesai_saatleri)
                                                  ? void 0
                                                  : N.length) > 0
                                                  ? X.mesai_saatleri.map(
                                                      (e, s) =>
                                                        (0, l.jsx)(
                                                          x.R,
                                                          {
                                                            color: "success",
                                                            variant: "flat",
                                                            children: e,
                                                          },
                                                          s,
                                                        ),
                                                    )
                                                  : (0, l.jsx)("span", {
                                                      className:
                                                        "text-sm text-default-400 italic",
                                                      children:
                                                        "Veri bulunamadı",
                                                    }),
                                            }),
                                          ],
                                        }),
                                        (0, l.jsxs)("div", {
                                          children: [
                                            (0, l.jsx)("h4", {
                                              className:
                                                "font-bold text-warning-600 mb-2 flex items-center gap-2",
                                              children: "Düşük kullanım",
                                            }),
                                            (0, l.jsx)("div", {
                                              className: "flex flex-wrap gap-2",
                                              children:
                                                (null == (v = X.mola_saatleri)
                                                  ? void 0
                                                  : v.length) > 0
                                                  ? X.mola_saatleri.map(
                                                      (e, s) =>
                                                        (0, l.jsx)(
                                                          x.R,
                                                          {
                                                            color: "warning",
                                                            variant: "flat",
                                                            children: e,
                                                          },
                                                          s,
                                                        ),
                                                    )
                                                  : (0, l.jsx)("span", {
                                                      className:
                                                        "text-sm text-default-400 italic",
                                                      children:
                                                        "Veri bulunamadı",
                                                    }),
                                            }),
                                          ],
                                        }),
                                        (0, l.jsxs)("div", {
                                          children: [
                                            (0, l.jsx)("h4", {
                                              className:
                                                "font-bold text-default-400 mb-2 flex items-center gap-2",
                                              children:
                                                "Çok düşük etkinlik",
                                            }),
                                            (0, l.jsx)("div", {
                                              className: "flex flex-wrap gap-2",
                                              children:
                                                (null == (y = X.pasif_saatler)
                                                  ? void 0
                                                  : y.length) > 0
                                                  ? X.pasif_saatler.map(
                                                      (e, s) =>
                                                        (0, l.jsx)(
                                                          x.R,
                                                          {
                                                            variant: "flat",
                                                            children: e,
                                                          },
                                                          s,
                                                        ),
                                                    )
                                                  : (0, l.jsx)("span", {
                                                      className:
                                                        "text-sm text-default-400 italic",
                                                      children:
                                                        "Veri bulunamadı",
                                                    }),
                                            }),
                                          ],
                                        }),
                                      ],
                                    }),
                                  }),
                                ],
                              }),
                            X &&
                              X.error &&
                              (0, l.jsx)(n.Z, {
                                className: "pm-card bg-danger-50",
                                children: (0, l.jsx)(c.U, {
                                  children: (0, l.jsxs)("p", {
                                    className: "text-danger font-bold",
                                    children: ["Hata: ", X.error],
                                  }),
                                }),
                              }),
                          ],
                        }),
                      },
                      "user_behavior",
                    ),
                  ],
                }),
              }),
            ],
          }),
        });
      }
    },
    4361: (e, s, a) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/ai/ai-center",
        function () {
          return a(2364);
        },
      ]);
    },
  },
  (e) => {
    (e.O(0, [5409, 407, 577, 184, 122, 70, 255, 916, 959, 636, 593, 792], () =>
      e((e.s = 4361)),
    ),
      (_N_E = e.O()));
  },
]);
