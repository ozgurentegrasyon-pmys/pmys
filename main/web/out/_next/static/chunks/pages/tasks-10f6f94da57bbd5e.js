(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [782],
  {
    3842: (e, s, l) => {
      "use strict";
      const { ControlHeading, useHistoryPage, HistoryPager, RecordFilters } = l(81011);
      (l.r(s), l.d(s, { default: () => n }));
      var t = l(7876),
        r = l(4232),
        a = l(2022);
      function taskError(error) {
        if (error === "Task cancelled") return "Görev iptal edildi.";
        if (error === "Agent restarted while this task was running. The task was not executed again.") {
          return "Ajan yeniden başlatıldığı için görev yarıda kaldı. Görev tekrarlanmadı.";
        }
        return error;
      }
      function failureDetail(message) {
        const error = taskError(message);
        const detail = t.jsx("small", { className: "error-text", children: error });
        if (error.length < 140) return detail;
        return t.jsxs("details", {
          className: "pm-task-error",
          children: [t.jsx("summary", { children: "Hata ayrıntıları" }), detail],
        });
      }
      function n() {
        const history = useHistoryPage("/api/tasks", 5000);
        const {rows:e, error:l} = history;
        const [pending, setPending] = r.useState(null);
        const [notice, setNotice] = r.useState(null);
        const cancelling = r.useRef(false);
        const current = r.useRef(history.load);
        r.useEffect(() => {
          current.current = history.load;
          setNotice(null);
          return () => { current.current = null; };
        }, [history.load]);
        async function cancelTask(row) {
          if (row.cancelled || cancelling.current) return;
          cancelling.current = true;
          setPending(row.id);
          setNotice(null);
          try {
            const result = await a.FH("/api/tasks/" + encodeURIComponent(row.id) + "/cancel", { method: "POST" });
            if (
              result?.id !== row.id ||
              !["running", "cancelled", "succeeded", "failed"].includes(result.status) ||
              result.cancelled !== ["running", "cancelled"].includes(result.status)
            ) {
              throw Error("Görevin iptal durumu doğrulanamadı.");
            }
            if (current.current !== history.load) return;
            if (["succeeded", "failed"].includes(result.status)) {
              setNotice("Görev, iptal isteği ulaşmadan sona erdi.");
            }
            await history.load();
          } catch (failure) {
            if (current.current === history.load) setNotice(failure.message);
          } finally {
            cancelling.current = false;
            setPending(null);
          }
        }
        return (
          (0, t.jsxs)(t.Fragment, {
            children: [
              (0, t.jsx)(ControlHeading, {
                icon: "list-checks",
                children: (0, t.jsxs)("div", {
                  children: [
                    null,
                    (0, t.jsx)("h1", { children: "G\xf6revler" }),
                    (0, t.jsx)("p", {
                      children:
                        "Mod\xfcllerden istemcilere g\xf6nderilen işlemlerin durumunu izleyin.",
                    }),
                  ],
                }),
              }),
              notice && t.jsx("div", { className: "error-box", role: "alert", children: notice }),
              l && t.jsxs("div", {
                className: "error-box",
                role: "alert",
                children: [l, " ", t.jsx("button", {
                  type: "button", className: "text-button", onClick: history.load, children: "Yeniden dene",
                })],
              }),
              t.jsx(RecordFilters, { history, tasks: true }),
              (0, t.jsx)("section", {
                className: "panel table-panel",
                children: e?.length
                  ? (0, t.jsx)("div", {
                      className: "table-scroll",
                      children: (0, t.jsxs)("table", {
                        className: "data-table pm-records-table",
                        role: "table",
                        "aria-label": "Görev listesi",
                        children: [
                          (0, t.jsx)("thead", {
                            role: "rowgroup",
                            children: (0, t.jsxs)("tr", {
                              role: "row",
                              children: [
                                (0, t.jsx)("th", {
                                  role: "columnheader",
                                  children: "G\xf6rev",
                                }),
                                (0, t.jsx)("th", {
                                  role: "columnheader",
                                  children: "İstemci",
                                }),
                                (0, t.jsx)("th", {
                                  role: "columnheader",
                                  children: "Mod\xfcl",
                                }),
                                (0, t.jsx)("th", {
                                  role: "columnheader",
                                  children: "Durum",
                                }),
                                (0, t.jsx)("th", {
                                  role: "columnheader",
                                  children: "Oluşturuldu",
                                }),
                                (0, t.jsx)("th", { role: "columnheader", "aria-label": "İşlem" }),
                              ],
                            }),
                          }),
                          (0, t.jsx)("tbody", {
                            role: "rowgroup",
                            children: e.map((e) =>
                              (0, t.jsxs)(
                                "tr",
                                {
                                  children: [
                                    (0, t.jsxs)("td", {
                                      role: "cell",
                                      "data-label": "Görev",
                                      children: [
                                        (0, t.jsx)("strong", {
                                          children: (0, a.p5)(e.action),
                                        }),
                                        e.error && failureDetail(e.error),
                                      ],
                                    }),
                                    (0, t.jsx)("td", {
                                      role: "cell",
                                      "data-label": "İstemci",
                                      children: e.name,
                                    }),
                                    (0, t.jsx)("td", {
                                      role: "cell",
                                      "data-label": "Modül",
                                      children: a.hT[e.module] || e.module,
                                    }),
                                    (0, t.jsx)("td", {
                                      role: "cell",
                                      "data-label": "Durum",
                                      children: (0, t.jsx)("span", {
                                        "data-status": e.status,
                                        className: "status-pill ".concat(
                                          "succeeded" === e.status
                                            ? "ready"
                                            : "",
                                        ),
                                        children: e.cancelled && e.status === "running" ? "İptal bekliyor" : a.cK[e.status] || e.status,
                                      }),
                                    }),
                                    (0, t.jsx)("td", {
                                      role: "cell",
                                      "data-label": "Oluşturulma",
                                      children: (0, a.HJ)(e.created),
                                    }),
                                    (0, t.jsx)("td", {
                                      role: "cell",
                                      "data-label": "İşlem",
                                      children:
                                        ["queued", "running"].includes(
                                          e.status,
                                        ) &&
                                        (0, t.jsx)("button", {
                                          className: "text-button",
                                          disabled: Boolean(e.cancelled) || pending !== null || Boolean(l),
                                          onClick: () => cancelTask(e),
                                          children: e.cancelled || pending === e.id
                                            ? "İptal bekleniyor"
                                            : "İptal et",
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
                    })
                  : !e || l
                    ? !l &&
                      (0, t.jsx)("p", {
                        className: "empty-state compact",
                        role: "status",
                        children: "Görevler yükleniyor…",
                      })
                    : (0, t.jsxs)("div", {
                        className: "empty-state",
                        children: [
                          (0, t.jsx)("h3", {
                            children: history.filtered ? "Eşleşen görev bulunamadı" : "Hen\xfcz g\xf6rev yok",
                          }),
                          (0, t.jsx)("p", {
                            children:
                              history.filtered ? "Aramayı veya filtreleri değiştirin." : "Modüllerde başlattığınız işlemler burada listelenir.",
                          }),
                        ],
                      }),
              }),
              (0, t.jsx)(HistoryPager, {history}),
            ],
          })
        );
      }
    },
    7132: (e, s, l) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/tasks",
        function () {
          return l(3842);
        },
      ]);
    },
  },
  (e) => {
    (e.O(0, [636, 593, 792], () => e((e.s = 7132))), (_N_E = e.O()));
  },
]);
