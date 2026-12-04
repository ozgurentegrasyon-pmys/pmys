(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [382],
  {
    2952: (e, s, l) => {
      "use strict";
      l.d(s, { f: () => n, u: () => a });
      var [a, n] = (0, l(9427).q)({
        name: "CardContext",
        strict: !0,
        errorMessage:
          "useCardContext: `context` is undefined. Seems you forgot to wrap component within <Card />",
      });
    },
    3276: (e, s, l) => {
      "use strict";
      const moduleUi = l(81011);

      (l.r(s), l.d(s, { default: () => Page }));
      var a = l(7876),
        n = l(4232),
        t = l(7727),
        r = l(1506),
        i = l(3960),
        o = l(7580),
        c = l(9701),
        d = l(5667),
        u = l(8320),
        m = l(397),
        x = l(7955),
        h = l(5712),
        j = l(4094),
        p = l(6493),
        f = l(588);
      function FormDialog({children, onDismiss, label}) {
        const surface = n.useRef(null);
        n.useEffect(() => {
          const previous = document.activeElement;
          const overflow = document.body.style.overflow;
          document.body.style.overflow = "hidden";
          const element = surface.current;
          const target = element.querySelector('input:not([type="hidden"]),button:not([disabled])');
          (target || element).focus({ preventScroll: true });
          return () => {
            document.body.style.overflow = overflow;
            if (previous?.isConnected) previous.focus({ preventScroll: true });
          };
        }, []);
        const handleKeys = event => {
          if (document.querySelector('[role="listbox"]') || event.defaultPrevented) return;
          if (event.key === "Escape") {event.preventDefault(); onDismiss(); return;}
          if (event.key !== "Tab") return;
          const targets = Array.from(surface.current.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),a[href],[tabindex="0"]')).filter(el => el.tabIndex >= 0 && !el.closest('[aria-hidden="true"],[inert]') && el.getClientRects().length);
          if (!targets.length) {event.preventDefault(); return;}
          if (event.shiftKey && document.activeElement === targets[0]) {event.preventDefault(); targets.at(-1).focus();}
          else if (!event.shiftKey && document.activeElement === targets.at(-1)) {event.preventDefault(); targets[0].focus();}
        };
        return a.jsx("div", {className:"ai-dialog-layer",children:a.jsx("section",{className:"ai-native-dialog",role:"dialog","aria-modal":true,"aria-label":label,tabIndex:-1,ref:surface,onKeyDown:handleKeys,children})});
      }
      const recordsApi = l(931180);
      function Page() {
        return a.jsx(l(931180).DirectoryView, {kind:"users", Shared:l(5056).default, Local:g});
      }
      function g({integrated = false}) {
        const [failed, setFailed] = (0, n.useState)({});
        function loadList(path,setRows) {
          return recordsApi.aiList(path).then(rows => {
            setRows(rows);
            setFailed(errors => ({...errors,[path]:false}));
          }).catch(() => setFailed(errors => ({...errors,[path]:true})));
        }

        var e, s;
        let [l, g] = (0, n.useState)(null),
          [y, v] = (0, n.useState)(null),
          [w, N] = (0, n.useState)(null),
          [k, E] = (0, n.useState)(null),
          [S, C] = (0, n.useState)(!1),
          [z, _] = (0, n.useState)(!1),
          [P, A] = (0, n.useState)(!1),
          [T, D] = (0, n.useState)(null),
          [O, K] = (0, n.useState)(null),
          [G, H] = (0, n.useState)(null),
          [M, U] = (0, n.useState)(!1),
          [R, B] = (0, n.useState)(null),
          [I, J] = (0, n.useState)({
            username: "",
            email: "",
            first_name: "",
            last_name: "",
            group_ids: [],
          }),
          [V, Y] = (0, n.useState)({
            name: "",
            description: "",
            organization: "",
          }),
          [X, q] = (0, n.useState)({ name: "", description: "" }),
          F = () => {
            loadList("/user/users/",g);
          },
          L = () => {
            loadList("/user/groups/",v);
          },
          W = () => {
            loadList("/user/organizations/",N);
          };
        (0, n.useEffect)(() => {
          (F(),
            L(),
            W(),
            loadList("/policy/policies/",E));
        }, []);
        let $ = async () => {
            try {
              let e = await fetch("".concat(f.tE, "/user/users/"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(I),
              });
              if (e.ok) {
                let s = await e.json();
                (g((e) => (e ? [...e, s] : [s])),
                  C(!1),
                  J({
                    username: "",
                    email: "",
                    first_name: "",
                    last_name: "",
                    group_ids: [],
                  }));
              } else {
                let s = await e.json();
                alert("Hata: " + (s.detail || "Kullanıcı oluşturulamadı."));
              }
            } catch (e) {
              console.error("Kullanıcı oluşturma hatası:", e);
            }
          },
          Z = async () => {
            if (T)
              try {
                let e = await fetch(
                  "".concat(f.tE, "/user/users/").concat(T.id, "/"),
                  {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(T),
                  },
                );
                if (e.ok) {
                  let s = await e.json();
                  (g(
                    (e) =>
                      (null == e
                        ? void 0
                        : e.map((e) => (e.id === s.id ? s : e))) || [s],
                  ),
                    D(null),
                    C(!1),
                    F(),
                    L());
                } else {
                  let s = await e.json();
                  alert(
                    "Hata: " + (s.detail || "Kullanıcı g\xfcncellenemedi."),
                  );
                }
              } catch (e) {
                console.error("Kullanıcı g\xfcncelleme hatası:", e);
              }
          },
          Q = async () => {
            try {
              let e = await fetch("".concat(f.tE, "/user/groups/"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(V),
              });
              if (e.ok) {
                let s = await e.json();
                (v((e) => (e ? [...e, s] : [s])),
                  _(!1),
                  Y({ name: "", description: "", organization: "" }));
              } else {
                let s = await e.json();
                alert("Hata: " + (s.detail || "Grup oluşturulamadı."));
              }
            } catch (e) {
              console.error("Grup oluşturma hatası:", e);
            }
          },
          ee = async () => {
            if (O)
              try {
                let e = await fetch(
                  "".concat(f.tE, "/user/groups/").concat(O.id, "/"),
                  {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(O),
                  },
                );
                if (e.ok) {
                  let s = await e.json();
                  (v(
                    (e) =>
                      (null == e
                        ? void 0
                        : e.map((e) => (e.id === s.id ? s : e))) || [s],
                  ),
                    K(null),
                    _(!1),
                    L(),
                    W());
                } else {
                  let s = await e.json();
                  alert("Hata: " + (s.detail || "Grup g\xfcncellenemedi."));
                }
              } catch (e) {
                console.error("Grup g\xfcncelleme hatası:", e);
              }
          },
          es = async () => {
            try {
              let e = await fetch("".concat(f.tE, "/user/organizations/"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(X),
              });
              if (e.ok) {
                let s = await e.json();
                (N((e) => (e ? [...e, s] : [s])),
                  A(!1),
                  q({ name: "", description: "" }));
              } else {
                let s = await e.json();
                alert("Hata: " + (s.detail || "Kuruluş oluşturulamadı."));
              }
            } catch (e) {
              console.error("Organizasyon oluşturma hatası:", e);
            }
          },
          el = async () => {
            if (G)
              try {
                let e = await fetch(
                  "".concat(f.tE, "/user/organizations/").concat(G.id, "/"),
                  {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(G),
                  },
                );
                if (e.ok) {
                  let s = await e.json();
                  (N(
                    (e) =>
                      (null == e
                        ? void 0
                        : e.map((e) => (e.id === s.id ? s : e))) || [s],
                  ),
                    H(null),
                    A(!1),
                    F(),
                    L(),
                    W());
                } else {
                  let s = await e.json();
                  alert("Hata: " + (s.detail || "Kuruluş güncellenemedi."));
                }
              } catch (e) {
                console.error("Organizasyon g\xfcncelleme hatası:", e);
              }
          },
          ea = async (e, s) => {
            confirm(s + " adlı kullanıcı silinsin mi") &&
              ((
                await fetch("".concat(f.tE, "/user/users/").concat(e, "/"), {
                  method: "DELETE",
                })
              ).ok
                ? g(
                    (s) =>
                      (null == s ? void 0 : s.filter((s) => s.id !== e)) ||
                      null,
                  )
                : alert("Silinemedi."));
          },
          en = async (e, s) => {
            confirm(s + " adlı grup silinsin mi") &&
              ((
                await fetch("".concat(f.tE, "/user/groups/").concat(e, "/"), {
                  method: "DELETE",
                })
              ).ok
                ? v(
                    (s) =>
                      (null == s ? void 0 : s.filter((s) => s.id !== e)) ||
                      null,
                  )
                : alert("Silinemedi."));
          },
          et = async (e, s) => {
            confirm(s + " adlı kuruluş silinsin mi") &&
              ((
                await fetch(
                  "".concat(f.tE, "/user/organizations/").concat(e, "/"),
                  { method: "DELETE" },
                )
              ).ok
                ? N(
                    (s) =>
                      (null == s ? void 0 : s.filter((s) => s.id !== e)) ||
                      null,
                  )
                : alert("Silinemedi."));
          };
        return (0, a.jsxs)(p.A, {
          children: [
            Object.values(failed).some(Boolean) && a.jsx("p",{role:"alert",className:"pcy-error",children:"Oturum kayıtlarının bir bölümü alınamadı. Sayfayı yenileyerek tekrar deneyin."}),
            M &&
              (0, a.jsx)(FormDialog, {
                label: "Kullanıcı bilgileri",
                onDismiss: () => U(false),
                children: (0, a.jsxs)("div", {
                  className: "ai-dialog-body",
                  children: [
                    (0, a.jsxs)("div", {
                      className:
                        "flex justify-between items-center px-6 pt-6 pb-2",
                      children: [
                        (0, a.jsx)("h2", { children: "Kullanıcı bilgileri" }),
                        (0, a.jsx)("button", {
                          "data-tone": "neutral",
                          "aria-label": "Kapat",
                          className:
                            "pm-button pm-button-icon text-gray-600 hover:text-gray-800 cursor-pointer",
                          onClick: () => U(!1),
                          children: (0, a.jsx)(moduleUi.Icon, {
                            name: "x",
                            size: 18,
                          }),
                        }),
                      ],
                    }),
                    (0, a.jsxs)(d.j, {
                      children: [
                        (0, a.jsxs)(u.X, {
                          children: [
                            (0, a.jsx)(m.e, { children: "Parametre" }),
                            (0, a.jsx)(m.e, { children: "Değer" }),
                          ],
                        }),
                        R
                          ? (0, a.jsxs)(x.E, {
                              children: [
                                (0, a.jsxs)(h.s, {
                                  children: [
                                    (0, a.jsx)(j.w, {
                                      className: "font-bold",
                                      children: "ID",
                                    }),
                                    (0, a.jsx)(j.w, { children: R.id }),
                                  ],
                                }),
                                (0, a.jsxs)(h.s, {
                                  children: [
                                    (0, a.jsx)(j.w, {
                                      className: "font-bold",
                                      children: "Kullanıcı adı",
                                    }),
                                    (0, a.jsx)(j.w, { children: R.username }),
                                  ],
                                }),
                                (0, a.jsxs)(h.s, {
                                  children: [
                                    (0, a.jsx)(j.w, {
                                      className: "font-bold",
                                      children: "Ad",
                                    }),
                                    (0, a.jsx)(j.w, { children: R.first_name }),
                                  ],
                                }),
                                (0, a.jsxs)(h.s, {
                                  children: [
                                    (0, a.jsx)(j.w, {
                                      className: "font-bold",
                                      children: "Soyad",
                                    }),
                                    (0, a.jsx)(j.w, { children: R.last_name }),
                                  ],
                                }),
                                (0, a.jsxs)(h.s, {
                                  children: [
                                    (0, a.jsx)(j.w, {
                                      className: "font-bold",
                                      children: "E-posta",
                                    }),
                                    (0, a.jsx)(j.w, { children: R.email }),
                                  ],
                                }),
                                (0, a.jsxs)(h.s, {
                                  children: [
                                    (0, a.jsx)(j.w, {
                                      className: "font-bold",
                                      children: "Gruplar",
                                    }),
                                    (0, a.jsx)(j.w, {
                                      children: R.groups
                                        .map((e) => e.name)
                                        .join(", "),
                                    }),
                                  ],
                                }),
                                (0, a.jsxs)(h.s, {
                                  children: [
                                    (0, a.jsx)(j.w, {
                                      className: "font-bold",
                                      children: "Kuruluş",
                                    }),
                                    (0, a.jsx)(j.w, {
                                      children: Array.from(
                                        new Set(
                                          R.groups.map(
                                            (e) => e.organization_name,
                                          ),
                                        ),
                                      ).join(", "),
                                    }),
                                  ],
                                }),
                                (0, a.jsxs)(h.s, {
                                  children: [
                                    (0, a.jsx)(j.w, {
                                      className: "font-bold",
                                      children: "Etkinlik durumu",
                                    }),
                                    (0, a.jsx)(j.w, {
                                      children: (0, a.jsx)(c.R, {
                                        className: "cursor-pointer",
                                        color: "".concat(
                                          R.is_active ? "success" : "danger",
                                        ),
                                        children: R.is_active
                                          ? "Aktif"
                                          : "Pasif",
                                      }),
                                    }),
                                  ],
                                }),
                                (0, a.jsxs)(h.s, {
                                  children: [
                                    (0, a.jsx)(j.w, {
                                      className: "font-bold",
                                      children: "Politikalar",
                                    }),
                                    (0, a.jsx)(j.w, {
                                      children:
                                        null == k
                                          ? void 0
                                          : k
                                              .filter((e) =>
                                                R.policies.includes(e.id),
                                              )
                                              .map((e) =>
                                                (0, a.jsx)(
                                                  c.R,
                                                  {
                                                    className: "cursor-pointer",
                                                    color: "secondary",
                                                    variant: "flat",
                                                    children: e.name,
                                                  },
                                                  e.id,
                                                ),
                                              ),
                                    }),
                                  ],
                                }),
                              ],
                            })
                          : (0, a.jsx)(x.E, {
                              emptyContent: "Kullanıcı bilgileri yükleniyor…",
                              children: [],
                            }),
                      ],
                    }),
                  ],
                }),
              }),
            S &&
              (0, a.jsx)(FormDialog, {
                label: T ? "Kullanıcıyı düzenle" : "Yeni kullanıcı",
                onDismiss: () => (C(false), D(null)),
                children: (0, a.jsxs)("div", {
                  className: "ai-dialog-body",
                  children: [
                    (0, a.jsx)("h2", {
                      className: "text-xl font-semibold mb-4",
                      children: T ? "Kullanıcıyı düzenle" : "Yeni kullanıcı",
                    }),
                    (0, a.jsx)(i.r, {
                      className: "mb-2",
                      label: "Kullanıcı adı",
                      placeholder: "Kullanıcı adı",
                      type: "text",
                      value: (null != T ? T : I).username,
                      onChange: (e) => {
                        let s = e.target.value;
                        T ? D({ ...T, username: s }) : J({ ...I, username: s });
                      },
                    }),
                    (0, a.jsx)(i.r, {
                      className: "mb-2",
                      label: "E-posta",
                      placeholder: "E-posta",
                      type: "email",
                      value: (null != T ? T : I).email,
                      onChange: (e) => {
                        let s = e.target.value;
                        T ? D({ ...T, email: s }) : J({ ...I, email: s });
                      },
                    }),
                    (0, a.jsx)(i.r, {
                      className: "mb-2",
                      label: "Ad",
                      placeholder: "Ad",
                      type: "text",
                      value: (null != T ? T : I).first_name,
                      onChange: (e) => {
                        let s = e.target.value;
                        T
                          ? D({ ...T, first_name: s })
                          : J({ ...I, first_name: s });
                      },
                    }),
                    (0, a.jsx)(i.r, {
                      className: "mb-2",
                      label: "Soyad",
                      placeholder: "Soyad",
                      type: "text",
                      value: (null != T ? T : I).last_name,
                      onChange: (e) => {
                        let s = e.target.value;
                        T
                          ? D({ ...T, last_name: s })
                          : J({ ...I, last_name: s });
                      },
                    }),
                    (0, a.jsx)(t.d, {
                      className: "max-w-xs mb-4",
                      label: "Grupları seçin",
                      selectedKeys: new Set(
                        (null !=
                        (s =
                          null != (e = null == T ? void 0 : T.group_ids)
                            ? e
                            : I.group_ids)
                          ? s
                          : []
                        ).map((e) => e.toString()),
                      ),
                      selectionMode: "multiple",
                      onSelectionChange: (e) => {
                        let s = Array.from(e).map(Number);
                        (console.log("Selected groups:", s),
                          T
                            ? D({ ...T, group_ids: s })
                            : J({ ...I, group_ids: s }));
                      },
                      children: (null != y ? y : []).map((e) =>
                        (0, a.jsx)(r.y, { children: e.name }, e.id.toString()),
                      ),
                    }),
                    (0, a.jsxs)("div", {
                      className: "flex justify-end gap-2",
                      children: [
                        (0, a.jsx)(o.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          color: "default",
                          onPress: () => {
                            (C(!1), D(null));
                          },
                          children: "İptal",
                        }),
                        (0, a.jsx)(o.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          onPress: T ? Z : $,
                          children: T ? "G\xfcncelle" : "Kaydet",
                        }),
                      ],
                    }),
                  ],
                }),
              }),
            z &&
              (0, a.jsx)(FormDialog, {
                label: O ? "Grubu düzenle" : "Yeni grup",
                onDismiss: () => (_(false), K(null)),
                children: (0, a.jsxs)("div", {
                  className: "ai-dialog-body",
                  children: [
                    (0, a.jsx)("h2", {
                      className: "text-xl font-semibold mb-4",
                      children: O ? "Grubu düzenle" : "Yeni grup",
                    }),
                    (0, a.jsx)(i.r, {
                      className: "mb-2",
                      label: "Grup adı",
                      placeholder: "Grup adı",
                      type: "text",
                      value: (null != O ? O : V).name,
                      onChange: (e) => {
                        let s = e.target.value;
                        O ? K({ ...O, name: s }) : Y({ ...V, name: s });
                      },
                    }),
                    (0, a.jsx)(i.r, {
                      className: "mb-2",
                      label: "A\xe7ıklama",
                      placeholder: "A\xe7ıklama",
                      type: "text",
                      value: (null != O ? O : V).description,
                      onChange: (e) => {
                        let s = e.target.value;
                        O
                          ? K({ ...O, description: s })
                          : Y({ ...V, description: s });
                      },
                    }),
                    (0, a.jsx)(t.d, {
                      className: "max-w-xs mb-4",
                      defaultSelectedKeys: O ? [O.organization.toString()] : [],
                      label: "Kuruluş seçin",
                      onChange: (e) => {
                        let s = e.target.value;
                        O
                          ? K({ ...O, organization: s })
                          : Y({ ...V, organization: s });
                      },
                      children: (null != w ? w : []).map((e) =>
                        (0, a.jsx)(r.y, { children: e.name }, e.id.toString()),
                      ),
                    }),
                    (0, a.jsxs)("div", {
                      className: "flex justify-end gap-2",
                      children: [
                        (0, a.jsx)(o.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          color: "default",
                          onPress: () => {
                            (_(!1), K(null));
                          },
                          children: "İptal",
                        }),
                        (0, a.jsx)(o.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          onPress: O ? ee : Q,
                          children: O ? "G\xfcncelle" : "Kaydet",
                        }),
                      ],
                    }),
                  ],
                }),
              }),
            P &&
              (0, a.jsx)(FormDialog, {
                label: G ? "Kuruluşu düzenle" : "Yeni kuruluş",
                onDismiss: () => (A(false), H(null)),
                children: (0, a.jsxs)("div", {
                  className: "ai-dialog-body",
                  children: [
                    (0, a.jsx)("h2", {
                      className: "text-xl font-semibold mb-4",
                      children: G ? "Kuruluşu düzenle" : "Yeni kuruluş",
                    }),
                    (0, a.jsx)(i.r, {
                      className: "mb-2",
                      label: "Kuruluş adı",
                      placeholder: "Kuruluş adı",
                      type: "text",
                      value: (null != G ? G : X).name,
                      onChange: (e) => {
                        let s = e.target.value;
                        G ? H({ ...G, name: s }) : q({ ...X, name: s });
                      },
                    }),
                    (0, a.jsx)(i.r, {
                      className: "mb-2",
                      label: "A\xe7ıklama",
                      placeholder: "A\xe7ıklama",
                      type: "text",
                      value: (null != G ? G : X).description,
                      onChange: (e) => {
                        let s = e.target.value;
                        G
                          ? H({ ...G, description: s })
                          : q({ ...X, description: s });
                      },
                    }),
                    (0, a.jsxs)("div", {
                      className: "flex justify-end gap-2",
                      children: [
                        (0, a.jsx)(o.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          color: "default",
                          onPress: () => {
                            (A(!1), H(null));
                          },
                          children: "İptal",
                        }),
                        (0, a.jsx)(o.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          onPress: G ? el : es,
                          children: G ? "G\xfcncelle" : "Kaydet",
                        }),
                      ],
                    }),
                  ],
                }),
              }),
            (0, a.jsxs)("section", {
              className: "pm-data-section",
              children: [
                (0, a.jsxs)("header", {
                  className: "pm-page-head",
                  children: [
                    (0, a.jsx)(moduleUi.Icon, { name: "users", size: 24 }),
                    (0, a.jsxs)("div", {
                      className: "pm-heading-copy",
                      children: [
                        (0, a.jsx)("h1", {
                          children: integrated ? "Oturum kayıtları" : "Kullanıcılar ve gruplar",
                        }),
                        (0, a.jsx)("p", {
                          children:
                            integrated ? "Yapay Zekâ modülünde kayıtlı oturum hesapları." : "Kullanıcı hesaplarını, grupları ve bağlı oldukları kuruluşları yönetin.",
                        }),
                      ],
                    }),
                    (0, a.jsx)("div", {
                      className: "pm-page-actions",
                      children: (0, a.jsxs)(o.T, {
                        className: "pm-button",
                        "data-tone": "primary",
                        color: "primary",
                        hidden: integrated, isDisabled: integrated, onPress: () => C(!0),
                        children: [
                          (0, a.jsx)(moduleUi.Icon, { name: "plus", size: 16 }),
                          "Kullanıcı ekle",
                        ],
                      }),
                    }),
                  ],
                }),
                (0, a.jsx)("div", {
                  className: "pm-tools",
                  children: (0, a.jsx)("h2", {
                    children: "Kullanıcı hesapları",
                  }),
                }),
                (0, a.jsxs)("div", {
                  className:
                    "pm-card inline-block w-full overflow-x-auto shadow rounded-2xl border border-gray-200 overflow-y-auto max-h-150",
                  children: [
                    (0, a.jsxs)(d.j, {
                      "aria-label": "Kullanıcılar tablosu",
                      children: [
                        (0, a.jsxs)(u.X, {
                          children: [
                            (0, a.jsx)(m.e, { children: "Kullanıcı" }),
                            (0, a.jsx)(m.e, { children: "Ad ve soyad" }),
                            (0, a.jsx)(m.e, { children: "Rol" }),
                            (0, a.jsx)(m.e, { children: "Etkinlik durumu" }),
                            (0, a.jsx)(m.e, { children: "D\xfczenle" }),
                          ],
                        }),
                        l && l.length > 0
                          ? (0, a.jsx)(x.E, {
                              children: l.map((e) => {
                                let s, l;
                                return (0, a.jsxs)(
                                  h.s,
                                  {
                                    children: [
                                      (0, a.jsx)(j.w, {
                                        className:
                                          "ai-person-cell",
                                        onClick: () => {
                                          (B(e), U(!0));
                                        },
                                        children: (0, a.jsxs)("button", {
                                          type: "button", className: "ai-person-action", "aria-label": e.username + " kullanıcı bilgileri",
                                          children: [
                                            (0, a.jsx)("span", {
                                              className: "text-bold text-sm",
                                              children: e.username,
                                            }),
                                            (0, a.jsx)("span", {
                                              className:
                                                "text-bold text-sm text-default-400",
                                              children: e.email,
                                            }),
                                          ],
                                        }),
                                      }),
                                      (0, a.jsxs)(j.w, {
                                        children: [
                                          e.first_name,
                                          " ",
                                          e.last_name,
                                        ],
                                      }),
                                      (0, a.jsx)(j.w, {
                                        children: (0, a.jsxs)("div", {
                                          className: "flex flex-col",
                                          children: [
                                            (0, a.jsx)("p", {
                                              className: "text-bold text-sm",
                                              children: e.groups
                                                .map((e) => e.name)
                                                .join(", "),
                                            }),
                                            (0, a.jsx)("p", {
                                              className:
                                                "text-bold text-sm text-default-400",
                                              children: Array.from(
                                                new Set(
                                                  e.groups.map(
                                                    (e) => e.organization_name,
                                                  ),
                                                ),
                                              ).join(", "),
                                            }),
                                          ],
                                        }),
                                      }),
                                      (0, a.jsx)(j.w, {
                                        children: (0, a.jsx)(c.R, {
                                          className: "cursor-pointer",
                                          color: "".concat(
                                            e.is_active ? "success" : "danger",
                                          ),
                                          onClick:
                                            ((s = e.id),
                                            (l = e.is_active),
                                            async () => {
                                              let e = !l;
                                              (
                                                await fetch(
                                                  ""
                                                    .concat(
                                                      f.tE,
                                                      "/user/users/",
                                                    )
                                                    .concat(s, "/"),
                                                  {
                                                    method: "PATCH",
                                                    headers: {
                                                      "Content-Type":
                                                        "application/json",
                                                    },
                                                    body: JSON.stringify({
                                                      is_active: e,
                                                    }),
                                                  },
                                                )
                                              ).ok
                                                ? g(
                                                    (l) =>
                                                      (null == l
                                                        ? void 0
                                                        : l.map((l) =>
                                                            l.id === s
                                                              ? {
                                                                  ...l,
                                                                  is_active: e,
                                                                }
                                                              : l,
                                                          )) || null,
                                                  )
                                                : console.error(
                                                    "Etkinlik durumu güncellenemedi.",
                                                  );
                                            }),
                                          children: e.is_active
                                            ? "Aktif"
                                            : "Pasif",
                                        }),
                                      }),
                                      (0, a.jsxs)(j.w, {
                                        children: [
                                          (0, a.jsx)("button", {
                                            "data-tone": "neutral",
                                            "aria-label": "Düzenle",
                                            className:
                                              "pm-button pm-button-icon text-blue-600 hover:text-blue-800 cursor-pointer",
                                            onClick: () => {
                                              (D({
                                                ...e,
                                                group_ids: e.groups.map(
                                                  (e) => e.id,
                                                ),
                                              }),
                                                C(!0));
                                            },
                                            children: (0, a.jsx)(
                                              moduleUi.Icon,
                                              { name: "pencil", size: 18 },
                                            ),
                                          }),
                                          (0, a.jsx)("button", {
                                            "data-tone": "danger",
                                            "aria-label": "Sil",
                                            className:
                                              "pm-button pm-button-icon text-red-600 hover:text-red-800 cursor-pointer",
                                            onClick: () => ea(e.id, e.username),
                                            children: (0, a.jsx)(
                                              moduleUi.Icon,
                                              { name: "trash-2", size: 18 },
                                            ),
                                          }),
                                        ],
                                      }),
                                    ],
                                  },
                                  e.id,
                                );
                              }),
                            })
                          : (0, a.jsx)(x.E, {
                              emptyContent: "Kayıt bulunamadı.",
                              children: [],
                            }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            (0, a.jsxs)("section", {
              className: "pm-data-section",
              children: [
                (0, a.jsxs)("div", {
                  className: "pm-tools",
                  children: [
                    (0, a.jsx)("h2", { children: "Gruplar" }),
                    (0, a.jsxs)("div", {
                      className: "pm-page-actions",
                      children: [
                        (0, a.jsxs)(o.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          hidden: integrated, isDisabled: integrated, onPress: () => _(!0),
                          children: [
                            (0, a.jsx)(moduleUi.Icon, {
                              name: "plus",
                              size: 16,
                            }),
                            "Grup ekle",
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
                (0, a.jsxs)("div", {
                  className:
                    "pm-card inline-block w-full overflow-x-auto shadow rounded-2xl border border-gray-200 overflow-y-auto max-h-150",
                  children: [
                    (0, a.jsxs)(d.j, {
                      "aria-label": "Gruplar tablosu",
                      children: [
                        (0, a.jsxs)(u.X, {
                          children: [
                            (0, a.jsx)(m.e, { children: "Grup adı" }),
                            (0, a.jsx)(m.e, { children: "A\xe7ıklama" }),
                            (0, a.jsx)(m.e, { children: "Kuruluş" }),
                            (0, a.jsx)(m.e, { children: "Kullanıcı sayısı" }),
                            (0, a.jsx)(m.e, { children: "D\xfczenle" }),
                          ],
                        }),
                        y && y.length > 0
                          ? (0, a.jsx)(x.E, {
                              children: y.map((e) =>
                                (0, a.jsxs)(
                                  h.s,
                                  {
                                    children: [
                                      (0, a.jsx)(j.w, { children: e.name }),
                                      (0, a.jsx)(j.w, {
                                        children: e.description,
                                      }),
                                      (0, a.jsx)(j.w, {
                                        children: e.organization_name,
                                      }),
                                      (0, a.jsx)(j.w, {
                                        children: e.user_count,
                                      }),
                                      (0, a.jsxs)(j.w, {
                                        children: [
                                          (0, a.jsx)("button", {
                                            "data-tone": "neutral",
                                            "aria-label": "Düzenle",
                                            className:
                                              "pm-button pm-button-icon text-blue-600 hover:text-blue-800 cursor-pointer",
                                            onClick: () => {
                                              (K(e), _(!0));
                                            },
                                            children: (0, a.jsx)(
                                              moduleUi.Icon,
                                              { name: "pencil", size: 18 },
                                            ),
                                          }),
                                          (0, a.jsx)("button", {
                                            "data-tone": "danger",
                                            "aria-label": "Sil",
                                            className:
                                              "pm-button pm-button-icon text-red-600 hover:text-red-800 cursor-pointer",
                                            onClick: () => en(e.id, e.name),
                                            children: (0, a.jsx)(
                                              moduleUi.Icon,
                                              { name: "trash-2", size: 18 },
                                            ),
                                          }),
                                        ],
                                      }),
                                    ],
                                  },
                                  e.id,
                                ),
                              ),
                            })
                          : (0, a.jsx)(x.E, {
                              emptyContent: "Kayıt bulunamadı.",
                              children: [],
                            }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            (0, a.jsxs)("section", {
              className: "pm-data-section",
              children: [
                (0, a.jsxs)("div", {
                  className: "pm-tools",
                  children: [
                    (0, a.jsx)("h2", { children: "Kuruluşlar" }),
                    (0, a.jsxs)("div", {
                      className: "pm-page-actions",
                      children: [
                        (0, a.jsxs)(o.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          hidden: integrated, isDisabled: integrated, onPress: () => A(!0),
                          children: [
                            (0, a.jsx)(moduleUi.Icon, {
                              name: "plus",
                              size: 16,
                            }),
                            "Kuruluş ekle",
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
                (0, a.jsxs)("div", {
                  className:
                    "pm-card inline-block w-full overflow-x-auto shadow rounded-2xl border border-gray-200 overflow-y-auto max-h-150",
                  children: [
                    (0, a.jsxs)(d.j, {
                      "aria-label": "Kuruluşlar tablosu",
                      children: [
                        (0, a.jsxs)(u.X, {
                          children: [
                            (0, a.jsx)(m.e, { children: "Kuruluş adı" }),
                            (0, a.jsx)(m.e, { children: "A\xe7ıklama" }),
                            (0, a.jsx)(m.e, { children: "Grup sayısı" }),
                            (0, a.jsx)(m.e, { children: "D\xfczenle" }),
                          ],
                        }),
                        w && w.length > 0
                          ? (0, a.jsx)(x.E, {
                              children: w.map((e) =>
                                (0, a.jsxs)(
                                  h.s,
                                  {
                                    children: [
                                      (0, a.jsx)(j.w, { children: e.name }),
                                      (0, a.jsx)(j.w, {
                                        children: e.description,
                                      }),
                                      (0, a.jsx)(j.w, {
                                        children: e.group_count,
                                      }),
                                      (0, a.jsxs)(j.w, {
                                        children: [
                                          (0, a.jsx)("button", {
                                            "data-tone": "neutral",
                                            "aria-label": "Düzenle",
                                            className:
                                              "pm-button pm-button-icon text-blue-600 hover:text-blue-800 cursor-pointer",
                                            onClick: () => {
                                              (H(e), A(!0));
                                            },
                                            children: (0, a.jsx)(
                                              moduleUi.Icon,
                                              { name: "pencil", size: 18 },
                                            ),
                                          }),
                                          (0, a.jsx)("button", {
                                            "data-tone": "danger",
                                            "aria-label": "Sil",
                                            className:
                                              "pm-button pm-button-icon text-red-600 hover:text-red-800 cursor-pointer",
                                            onClick: () => et(e.id, e.name),
                                            children: (0, a.jsx)(
                                              moduleUi.Icon,
                                              { name: "trash-2", size: 18 },
                                            ),
                                          }),
                                        ],
                                      }),
                                    ],
                                  },
                                  e.id,
                                ),
                              ),
                            })
                          : (0, a.jsx)(x.E, {
                              emptyContent: "Kayıt bulunamadı.",
                              children: [],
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
    },
    4270: (e, s, l) => {
      "use strict";
      l.d(s, { d: () => c });
      var a = l(2952),
        n = l(639),
        t = l(8178),
        r = l(16),
        i = l(7876),
        o = (0, n.Rf)((e, s) => {
          var l;
          let { as: n, className: o, children: c, ...d } = e,
            u = (0, t.zD)(s),
            { slots: m, classNames: x } = (0, a.f)(),
            h = (0, r.cn)(null == x ? void 0 : x.header, o);
          return (0, i.jsx)(n || "div", {
            ref: u,
            className:
              null == (l = m.header) ? void 0 : l.call(m, { class: h }),
            ...d,
            children: c,
          });
        });
      o.displayName = "HeroUI.CardHeader";
      var c = o;
    },
    4497: (e, s, l) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/ai/users",
        function () {
          return l(3276);
        },
      ]);
    },
    7808: (e, s, l) => {
      "use strict";
      l.d(s, { U: () => c });
      var a = l(2952),
        n = l(639),
        t = l(8178),
        r = l(16),
        i = l(7876),
        o = (0, n.Rf)((e, s) => {
          var l;
          let { as: n, className: o, children: c, ...d } = e,
            u = (0, t.zD)(s),
            { slots: m, classNames: x } = (0, a.f)(),
            h = (0, r.cn)(null == x ? void 0 : x.body, o);
          return (0, i.jsx)(n || "div", {
            ref: u,
            className: null == (l = m.body) ? void 0 : l.call(m, { class: h }),
            ...d,
            children: c,
          });
        });
      o.displayName = "HeroUI.CardBody";
      var c = o;
    },
    7822: (e, s, l) => {
      "use strict";
      l.d(s, { Z: () => g });
      var a = l(2952),
        n = l(7319),
        t = l(16),
        r = l(4232),
        i = l(1044),
        o = l(6607),
        c = l(1682),
        d = l(7480),
        u = l(639),
        m = l(4103),
        x = l(4931),
        h = l(8178),
        j = l(6807),
        p = l(8767),
        f = l(7876),
        b = (0, u.Rf)((e, s) => {
          let {
            children: l,
            context: b,
            Component: g,
            isPressable: y,
            disableAnimation: v,
            disableRipple: w,
            getCardProps: N,
            getRippleProps: k,
          } = (function (e) {
            var s, l, a, p;
            let f = (0, d.o)(),
              [b, g] = (0, u.rE)(e, n.Nr.variantKeys),
              {
                ref: y,
                as: v,
                children: w,
                onClick: N,
                onPress: k,
                autoFocus: E,
                className: S,
                classNames: C,
                allowTextSelectionOnPress: z = !0,
                ..._
              } = b,
              P = (0, h.zD)(y),
              A = v || (e.isPressable ? "button" : "div"),
              T = "string" == typeof A,
              D =
                null !=
                  (l =
                    null != (s = e.disableAnimation)
                      ? s
                      : null == f
                        ? void 0
                        : f.disableAnimation) && l,
              O =
                null !=
                  (p =
                    null != (a = e.disableRipple)
                      ? a
                      : null == f
                        ? void 0
                        : f.disableRipple) && p,
              K = (0, t.cn)(null == C ? void 0 : C.base, S),
              { onClear: G, onPress: H, ripples: M } = (0, j.k)(),
              U = (0, r.useCallback)(
                (e) => {
                  O || D || (P.current && H(e));
                },
                [O, D, P, H],
              ),
              { buttonProps: R, isPressed: B } = (0, c.l)(
                {
                  onPress: (0, m.cy)(k, U),
                  elementType: v,
                  isDisabled: !e.isPressable,
                  onClick: N,
                  allowTextSelectionOnPress: z,
                  ..._,
                },
                P,
              ),
              { hoverProps: I, isHovered: J } = (0, o.M)({
                isDisabled: !e.isHoverable,
                ..._,
              }),
              {
                isFocusVisible: V,
                isFocused: Y,
                focusProps: X,
              } = (0, i.o)({ autoFocus: E }),
              q = (0, r.useMemo)(
                () => (0, n.Nr)({ ...g, disableAnimation: D }),
                [(0, m.t6)(g), D],
              ),
              F = (0, r.useMemo)(
                () => ({
                  slots: q,
                  classNames: C,
                  disableAnimation: D,
                  isDisabled: e.isDisabled,
                  isFooterBlurred: e.isFooterBlurred,
                  fullWidth: e.fullWidth,
                }),
                [q, C, e.isDisabled, e.isFooterBlurred, D, e.fullWidth],
              ),
              L = (0, r.useCallback)(
                (s = {}) => ({
                  ref: P,
                  className: q.base({ class: K }),
                  tabIndex: e.isPressable ? 0 : -1,
                  "data-hover": (0, m.sE)(J),
                  "data-pressed": (0, m.sE)(B),
                  "data-focus": (0, m.sE)(Y),
                  "data-focus-visible": (0, m.sE)(V),
                  "data-disabled": (0, m.sE)(e.isDisabled),
                  ...(0, m.v6)(
                    e.isPressable ? { ...R, ...X, role: "button" } : {},
                    e.isHoverable ? I : {},
                    (0, x.$)(_, { enabled: T }),
                    (0, x.$)(s),
                  ),
                }),
                [
                  P,
                  q,
                  K,
                  T,
                  e.isPressable,
                  e.isHoverable,
                  e.isDisabled,
                  J,
                  B,
                  V,
                  R,
                  X,
                  I,
                  _,
                ],
              ),
              W = (0, r.useCallback)(
                () => ({ ripples: M, onClear: G }),
                [M, G],
              );
            return {
              context: F,
              domRef: P,
              Component: A,
              classNames: C,
              children: w,
              isHovered: J,
              isPressed: B,
              disableAnimation: D,
              isPressable: e.isPressable,
              isHoverable: e.isHoverable,
              disableRipple: O,
              handlePress: U,
              isFocusVisible: V,
              getCardProps: L,
              getRippleProps: W,
            };
          })({ ...e, ref: s });
          return (0, f.jsxs)(g, {
            ...N(),
            children: [
              (0, f.jsx)(a.u, { value: b, children: l }),
              y && !v && !w && (0, f.jsx)(p.j, { ...k() }),
            ],
          });
        });
      b.displayName = "HeroUI.Card";
      var g = b;
    },
    8113: (e, s, l) => {
      "use strict";
      l.d(s, { A: () => a });
      let a = (0, l(7963).A)("Send", [
        [
          "path",
          {
            d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
            key: "1ffxy3",
          },
        ],
        ["path", { d: "m21.854 2.147-10.94 10.939", key: "12cjpa" }],
      ]);
    },
    9701: (e, s, l) => {
      "use strict";
      const moduleUi = l(81011);

      l.d(s, { R: () => h });
      var a = l(639),
        n = l(9052),
        t = l(1044),
        r = l(7319),
        i = l(16),
        o = l(8178),
        c = l(4103),
        d = l(4232),
        m = l(7876),
        x = (0, a.Rf)((e, s) => {
          let {
              Component: l,
              children: x,
              slots: h,
              classNames: j,
              isDot: p,
              isCloseable: f,
              startContent: b,
              endContent: g,
              getCloseButtonProps: y,
              getChipProps: v,
            } = (function (e) {
              let [s, l] = (0, a.rE)(e, r.jw.variantKeys),
                {
                  ref: u,
                  as: m,
                  children: x,
                  avatar: h,
                  startContent: j,
                  endContent: p,
                  onClose: f,
                  classNames: b,
                  className: g,
                  ...y
                } = s,
                v = (0, o.zD)(u),
                w = (0, i.cn)(null == b ? void 0 : b.base, g),
                N = !!f,
                k = "dot" === e.variant,
                { focusProps: E, isFocusVisible: S } = (0, t.o)(),
                C = (0, d.useMemo)(
                  () =>
                    "string" == typeof x &&
                    (null == x ? void 0 : x.length) === 1,
                  [x],
                ),
                z = (0, d.useMemo)(() => !!h || !!j, [h, j]),
                _ = (0, d.useMemo)(() => !!p || N, [p, N]),
                P = (0, d.useMemo)(
                  () =>
                    (0, r.jw)({
                      ...l,
                      hasStartContent: z,
                      hasEndContent: _,
                      isOneChar: C,
                      isCloseable: N,
                      isCloseButtonFocusVisible: S,
                    }),
                  [(0, c.t6)(l), S, z, _, C, N],
                ),
                { pressProps: A } = (0, n.d)({
                  isDisabled: !!(null == e ? void 0 : e.isDisabled),
                  onPress: f,
                }),
                T = (e) =>
                  (0, d.isValidElement)(e)
                    ? (0, d.cloneElement)(e, {
                        className: (0, i.cn)("max-h-[80%]", e.props.className),
                      })
                    : null;
              return {
                Component: m || "div",
                children: x,
                slots: P,
                classNames: b,
                isDot: k,
                isCloseable: N,
                startContent:
                  ((0, d.isValidElement)(h)
                    ? (0, d.cloneElement)(h, {
                        className: P.avatar({
                          class: null == b ? void 0 : b.avatar,
                        }),
                      })
                    : null) || T(j),
                endContent: T(p),
                getCloseButtonProps: () => ({
                  role: "button",
                  tabIndex: 0,
                  className: P.closeButton({
                    class: null == b ? void 0 : b.closeButton,
                  }),
                  "aria-label": "close chip",
                  ...(0, c.v6)(A, E),
                }),
                getChipProps: () => ({
                  ref: v,
                  className: P.base({ class: w }),
                  ...y,
                }),
              };
            })({ ...e, ref: s }),
            w = (0, d.useMemo)(
              () =>
                p && !b
                  ? (0, m.jsx)("span", {
                      className: h.dot({ class: null == j ? void 0 : j.dot }),
                    })
                  : b,
              [h, b, p],
            ),
            N = (0, d.useMemo)(
              () =>
                f
                  ? (0, m.jsx)("span", {
                      ...y(),
                      children:
                        g || (0, m.jsx)(moduleUi.Icon, { name: "x", size: 16 }),
                    })
                  : g,
              [g, f, y],
            );
          return (0, m.jsxs)(l, {
            ...v(),
            children: [
              w,
              (0, m.jsx)("span", {
                className: h.content({ class: null == j ? void 0 : j.content }),
                children: x,
              }),
              N,
            ],
          });
        });
      x.displayName = "HeroUI.Chip";
      var h = x;
    },
    9998: (e, s, l) => {
      "use strict";
      l.d(s, { A: () => a });
      let a = (0, l(7963).A)("MessageSquare", [
        [
          "path",
          {
            d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
            key: "1lielz",
          },
        ],
      ]);
    },
  },
  (e) => {
    (e.O(0, [5409, 5401, 5402, 407, 577, 184, 40, 122, 70, 255, 729, 636, 593, 792], () =>
      e((e.s = 4497)),
    ),
      (_N_E = e.O()));
  },
]);
