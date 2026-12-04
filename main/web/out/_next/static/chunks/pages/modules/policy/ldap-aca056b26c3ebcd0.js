(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([
  [856],
  {
    165: (e, n, r) => {
      "use strict";
      const moduleUi = r(81011);

      (r.r(n), r.d(n, { default: () => z }));
      var s = r(7876),
        a = r(8557),
        i = r(4232),
        t = r(3960),
        l = r(7727),
        o = r(1506),
        d = r(7580),
        c = r(9701),
        u = r(5667),
        m = r(8320),
        h = r(397),
        p = r(7955),
        x = r(5712),
        g = r(4094);
      function f() {
        for (var e = arguments.length, n = Array(e), r = 0; r < e; r++)
          n[r] = arguments[r];
        return n.filter(Boolean).join(" ");
      }
      function v(e, n) {
        let r = URL.createObjectURL(n),
          s = document.createElement("a");
        ((s.href = r), (s.download = e), s.click(), URL.revokeObjectURL(r));
      }
      function y(e) {
        return encodeURIComponent(btoa(unescape(encodeURIComponent(e))));
      }
      let b = "/api/modules/policy",
        N = {
          async loadTree() {
            let e = await fetch("".concat(b, "/ldap/api/tree/"));
            if (!e.ok)
              throw Error(
                (await e.json().catch(() => ({}))).detail ||
                  "LDAP verileri alınamadı.",
              );
            return e.json();
          },
          async suggestIds(e, n) {
            let r = new URLSearchParams({ orgDn: e });
            n && r.set("groupDn", n);
            let s = await fetch(
              "".concat(b, "/ldap/api/next-ids/?").concat(r.toString()),
            );
            if (!s.ok)
              throw Error("Yeni kullanıcı ve grup kimlikleri alınamadı.");
            return s.json();
          },
          async createOrganization(e) {
            let n = await fetch("".concat(b, "/ldap/api/organizations/"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(e),
            });
            if (!n.ok)
              throw Error("Kuruluş oluşturulamadı. HTTP ".concat(n.status));
            return n.json();
          },
          async updateOrganization(e, n) {
            let r = await fetch(
              "".concat(b, "/ldap/api/organizations/").concat(y(e), "/"),
              {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(n),
              },
            );
            if (!r.ok)
              throw Error("Kuruluş güncellenemedi. HTTP ".concat(r.status));
            return r.json();
          },
          async deleteOrganization(e) {
            let n = await fetch(
              "".concat(b, "/ldap/api/organizations/").concat(y(e), "/"),
              { method: "DELETE" },
            );
            if (!n.ok)
              throw Error("Kuruluş silinemedi. HTTP ".concat(n.status));
            return { dn: e };
          },
          async createGroup(e) {
            let n = await fetch("".concat(b, "/ldap/api/groups/"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(e),
            });
            if (!n.ok)
              throw Error("Grup oluşturulamadı. HTTP ".concat(n.status));
            return n.json();
          },
          async updateGroup(e, n) {
            let r = await fetch(
              "".concat(b, "/ldap/api/groups/").concat(y(e), "/"),
              {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(n),
              },
            );
            if (!r.ok)
              throw Error("Grup güncellenemedi. HTTP ".concat(r.status));
            return r.json();
          },
          async deleteGroup(e) {
            let n = await fetch(
              "".concat(b, "/ldap/api/groups/").concat(y(e), "/"),
              { method: "DELETE" },
            );
            if (!n.ok) throw Error("Grup silinemedi. HTTP ".concat(n.status));
            return { dn: e };
          },
          async createUser(e) {
            let n = await fetch("".concat(b, "/ldap/api/users/"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(e),
            });
            if (!n.ok) {
              let e = await n.text().catch(() => "");
              throw Error(
                "Kullanıcı oluşturulamadı. HTTP "
                  .concat(n.status, " ")
                  .concat(e),
              );
            }
            return n.json();
          },
          async updateUser(e, n) {
            let r = await fetch(
              "".concat(b, "/ldap/api/users/").concat(y(e), "/"),
              {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(n),
              },
            );
            if (!r.ok) {
              let e = await r.text().catch(() => "");
              throw Error(
                "Kullanıcı güncellenemedi. HTTP "
                  .concat(r.status, " ")
                  .concat(e),
              );
            }
            return { dn: e, ...n };
          },
          async deleteUser(e) {
            let n = await fetch(
              "".concat(b, "/ldap/api/users/").concat(y(e), "/"),
              { method: "DELETE" },
            );
            if (!n.ok)
              throw Error("Kullanıcı silinemedi. HTTP ".concat(n.status));
            return { dn: e };
          },
          async moveUser(e, n) {
            let r = await fetch(
              "".concat(b, "/ldap/api/users/").concat(y(e), "/move"),
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ toGroupDn: n }),
              },
            );
            if (!r.ok)
              throw Error("Kullanıcı taşınamadı. HTTP ".concat(r.status));
            return { dn: e, toGroupDn: n };
          },
          async export(e, n) {
            let r = new URLSearchParams({ kind: e.kind, file_format: n });
            e.dn && r.set("dn_b64", btoa(unescape(encodeURIComponent(e.dn))));
            let s = "".concat(b, "/ldap/api/export/?").concat(r.toString()),
              a = await fetch(s, { method: "GET", credentials: "include" });
            if (!a.ok) {
              let e = await a.text();
              throw Error(
                "Sunucu verileri dışa aktaramadı. HTTP "
                  .concat(a.status, " ")
                  .concat(e),
              );
            }
            let i = a.headers.get("Content-Disposition") || "",
              t = "ldap_export_".concat(e.kind, ".").concat(n),
              l = i.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
            return (
              l && l[1] && (t = l[1].replace(/['"]/g, "")),
              { filename: t, blob: await a.blob() }
            );
          },
          async validateImport(e) {
            let n = new FormData();
            n.append("file", e);
            let r = await fetch("".concat(b, "/ldap/api/import/validate/"), {
                method: "POST",
                body: n,
              }),
              s = await r.json().catch(() => ({}));
            if (!r.ok)
              throw Error(
                (null == s ? void 0 : s.error) ||
                  "İçe aktarılacak veriler doğrulanamadı.",
              );
            return s;
          },
          async applyImport(e) {
            let n = new FormData();
            (e.planId && n.append("planId", e.planId),
              e.file && n.append("file", e.file));
            let r = await fetch("".concat(b, "/ldap/api/import/apply/"), {
                method: "POST",
                body: n,
              }),
              s = await r.json().catch(() => ({}));
            if (!r.ok)
              throw Error(
                (null == s ? void 0 : s.error) || "İçe aktarma tamamlanamadı.",
              );
            return s;
          },
        };
      function k(e, n) {
        return e.organizations.find((e) => e.dn === n);
      }
      function w(e, n) {
        return e.groups.find((e) => e.dn === n);
      }
      function D(e, n) {
        return e.users.find((e) => e.dn === n);
      }
      function z() {
        var e, n, r, c;
        let [f, y] = (0, i.useState)(null),
          [b, z] = (0, i.useState)(!1),
          [C, G] = (0, i.useState)(""),
          [U, L] = (0, i.useState)(""),
          [M, H] = (0, i.useState)(new Set()),
          [J, K] = (0, i.useState)(null),
          [R, I] = (0, i.useState)(!1),
          [V, _] = (0, i.useState)(!1),
          [B, Z] = (0, i.useState)(!1),
          [q, W] = (0, i.useState)(!1),
          [X, Y] = (0, i.useState)(!1),
          [F, $] = (0, i.useState)("json"),
          [Q, ee] = (0, i.useState)({ name: "" }),
          [en, er] = (0, i.useState)({
            name: "",
            description: "",
            organizationDn: "",
          }),
          [es, ea] = (0, i.useState)({
            organizationDn: "",
            groupDn: "",
            uid: "",
            givenName: "",
            sn: "",
            userPassword: "",
            manualUidGid: !1,
            manualHome: !1,
          }),
          [ei, et] = (0, i.useState)({ userDn: "", toGroupDn: "" }),
          el = (0, i.useMemo)(() => {
            var e;
            return null !=
              (e =
                null == f
                  ? void 0
                  : f.organizations.map((e) => ({ key: e.dn, label: e.name })))
              ? e
              : [];
          }, [f]),
          eo =
            ((c = es.organizationDn || void 0),
            (0, i.useMemo)(() => {
              var e, n;
              return f
                ? (c
                    ? null != (n = null == (e = k(f, c)) ? void 0 : e.groups)
                      ? n
                      : []
                    : f.organizations.flatMap((e) => e.groups)
                  ).map((e) => ({ key: e.dn, label: e.name }))
                : [];
            }, [f, c])),
          ed = (0, i.useMemo)(
            () =>
              f
                ? (function (e, n) {
                    let r = n.trim().toLowerCase(),
                      s = (e) => !r || (e || "").toLowerCase().includes(r),
                      a = {
                        id: e.domain,
                        dn: e.domain,
                        kind: "domain",
                        label: e.domain,
                        children: [],
                      };
                    for (let n of e.organizations) {
                      let e = {
                          id: n.dn,
                          dn: n.dn,
                          kind: "organization",
                          label: n.name,
                          children: [],
                        },
                        r = s(n.name) || s(n.description);
                      for (let a of n.groups) {
                        let i = {
                            id: a.dn,
                            dn: a.dn,
                            kind: "group",
                            label: a.name,
                            children: [],
                          },
                          t = s(a.name) || s(a.description);
                        for (let e of n.users) {
                          if (!a.members.includes(e.dn) && !a.memberUids?.includes(e.uid)) continue;
                          let n = {
                            id: e.dn,
                            dn: e.dn,
                            kind: "user",
                            label:
                              e.uid +
                              (e.givenName
                                ? " ("
                                    .concat(e.givenName, " ")
                                    .concat(e.sn, ")")
                                : ""),
                          };
                          (t ||
                            s(e.uid) ||
                            s(e.givenName) ||
                            s(e.sn) ||
                            s(e.mail)) &&
                            i.children.push(n);
                        }
                        (t || i.children.length > 0) && (e.children.push(i), (r = !0));
                      }
                      for (let a of n.users.filter(
                        (e) => !n.groups.some((n) => n.members.includes(e.dn) || n.memberUids?.includes(e.uid)),
                      )) {
                        let n = {
                          id: a.dn,
                          dn: a.dn,
                          kind: "user",
                          label:
                            a.uid +
                            (a.givenName
                              ? " (".concat(a.givenName, " ").concat(a.sn, ")")
                              : ""),
                        };
                        (s(a.uid) || s(a.givenName) || s(a.sn) || s(a.mail)) &&
                          (e.children.push(n), (r = !0));
                      }
                      r && a.children.push(e);
                    }
                    return a;
                  })(f, U)
                : null,
            [f, U],
          ),
          [ec, eu] = (0, i.useState)(!1),
          [em, eh] = (0, i.useState)(null),
          [ep, ex] = (0, i.useState)(null),
          [eg, ej] = (0, i.useState)(!1),
          [ef, ev] = (0, i.useState)(!1);
        (0, i.useEffect)(() => {
          B &&
            es.organizationDn &&
            es.groupDn &&
            !es.manualUidGid &&
            (es.dn ||
              N.suggestIds(es.organizationDn, es.groupDn || void 0)
                .then((e) => {
                  let { uidNumber: n, gidNumber: r } = e;
                  ea((e) => ({ ...e, uidNumber: n, gidNumber: r }));
                })
                .catch((e) => console.error("suggestIds error:", e)));
        }, [B, es.organizationDn, es.groupDn, es.manualUidGid, es.dn]);
        let ey = async () => {
          try {
            (z(!0), G(""));
            let e = await N.loadTree();
            (y(e), H(new Set([e.domain])));
          } catch (e) {
            (y(null),
              K(null),
              H(new Set()),
              G(e instanceof Error ? e.message : "LDAP verileri alınamadı."));
          } finally {
            z(!1);
          }
        };
        (0, i.useEffect)(() => {
          ey();
        }, []);
        let eb = (0, i.useMemo)(() => {
            if (!f || !J) return null;
            if ("domain" === J.kind)
              return { kind: J.kind, node: { dn: f.domain } };
            if ("organization" === J.kind) {
              let e = k(f, J.dn);
              return e ? { kind: J.kind, node: e } : null;
            }
            if ("group" === J.kind) {
              for (let e of f.organizations) {
                let n = w(e, J.dn);
                if (n) return { kind: J.kind, node: n, org: e };
              }
              return null;
            }
            if ("user" === J.kind)
              for (let e of f.organizations) {
                let n = D(e, J.dn);
                if (n) return { kind: J.kind, node: n, org: e };
              }
            return null;
          }, [J, f]),
          eN = () => {
            (ee({ name: "", description: "" }), I(!0));
          },
          ek = async () => {
            if (f) {
              if (!Q.name) return alert("Kuruluş adını girin.");
              if (Q.dn) {
                const saved = await N.updateOrganization(Q.dn, {
                  name: Q.name,
                  description: Q.description,
                });
                const fresh = await N.loadTree();
                const org = fresh.organizations.find(item => item.dn === saved.dn)
                  || fresh.organizations.find(item => item.name === Q.name);
                y(fresh);
                if (org) {
                  K({kind: "organization", dn: org.dn});
                  H(previous => new Set([...previous].map(dn => {
                    if (dn === Q.dn) return org.dn;
                    return dn.endsWith("," + Q.dn) ? dn.slice(0, -Q.dn.length) + org.dn : dn;
                  })));
                }
              } else {
                let { dn: e } = await N.createOrganization({
                  name: Q.name,
                  description: Q.description,
                });
                y((n) => {
                  if (!n) return n;
                  let r = JSON.parse(JSON.stringify(n));
                  return (
                    r.organizations.push({
                      dn: e,
                      name: Q.name,
                      description: Q.description,
                      groups: [],
                      users: [],
                    }),
                    r
                  );
                });
              }
              I(!1);
            }
          },
          ew = async (e) => {
            confirm("".concat(e.name, " kuruluşu silinsin mi?")) &&
              (await N.deleteOrganization(e.dn),
              y((n) => {
                if (!n) return n;
                let r = JSON.parse(JSON.stringify(n));
                return (
                  (r.organizations = r.organizations.filter(
                    (n) => n.dn !== e.dn,
                  )),
                  r
                );
              }),
              K(null));
          },
          eD = async () => {
            if (f) {
              if (!en.name || !en.organizationDn)
                return alert("Grup adını girin ve bir kuruluş seçin.");
              if (!k(f, en.organizationDn)) return alert("Kuruluş bulunamadı.");
              if (en.dn) {
                const saved = await N.updateGroup(en.dn, {
                  name: en.name,
                  description: en.description,
                });
                const fresh = await N.loadTree();
                y(fresh);
                K({kind: "group", dn: saved.dn});
                H(previous => new Set([...previous].map(dn => {
                  if (dn === en.dn) return saved.dn;
                  return dn.endsWith("," + en.dn) ? dn.slice(0, -en.dn.length) + saved.dn : dn;
                })));
              } else {
                let { dn: e } = await N.createGroup({
                  organizationDn: en.organizationDn,
                  name: en.name,
                  description: en.description,
                });
                y((n) => {
                  if (!n) return n;
                  let r = JSON.parse(JSON.stringify(n)),
                    s = k(r, en.organizationDn);
                  return (
                    s &&
                      s.groups.push({
                        dn: e,
                        name: en.name,
                        description: en.description,
                        members: [],
                      }),
                    r
                  );
                });
              }
              _(!1);
            }
          },
          ez = async (e, n) => {
            confirm("".concat(e.name, " grubu silinsin mi?")) &&
              (await N.deleteGroup(e.dn),
              y((r) => {
                if (!r) return r;
                let s = JSON.parse(JSON.stringify(r)),
                  a = k(s, n);
                if (a)
                  for (let n of ((a.groups = a.groups.filter(
                    (n) => n.dn !== e.dn,
                  )),
                  a.users))
                    n.groups = (n.groups || []).filter((n) => n !== e.dn);
                return s;
              }),
              K({ kind: "organization", dn: n }));
          },
          eS = (e) => {
            (ea({
              dn: void 0,
              organizationDn: (null == e ? void 0 : e.orgDn) || "",
              groupDn: (null == e ? void 0 : e.groupDn) || "",
              uid: "",
              givenName: "",
              sn: "",
              mail: "",
              phone: "",
              userPassword: "",
              uidNumber: void 0,
              gidNumber: void 0,
              homeDirectory: "",
              isActive: !0,
              manualUidGid: !1,
              manualHome: !1,
            }),
              Z(!0));
          },
          eC = async () => {
            if (!f) return;
            if (!es.uid || !es.givenName || !es.sn || !es.organizationDn)
              return alert(
                "Kullanıcı adı, ad ve soyad girin, ardından bir kuruluş seçin.",
              );
            if (eT)
              return alert(
                "uidNumber geçersiz veya başka bir kullanıcıya ait.",
              );
            let e = {
              uid: es.uid,
              givenName: es.givenName,
              sn: es.sn,
              mail: es.mail,
              phone: es.phone,
              isActive: es.isActive,
            };
            if (
              (es.userPassword && (e.userPassword = es.userPassword),
              es.manualUidGid &&
                (null != es.uidNumber && (e.uidNumber = Number(es.uidNumber)),
                null != es.gidNumber && (e.gidNumber = Number(es.gidNumber))),
              (e.homeDirectory = es.manualHome ? es.homeDirectory || "" : eO),
              es.dn)
            )
              (await N.updateUser(es.dn, e),
                y((n) => {
                  if (!n) return n;
                  let r = JSON.parse(JSON.stringify(n)),
                    s = k(r, es.organizationDn);
                  if (!s) return n;
                  let a = D(s, es.dn);
                  if (a && (Object.assign(a, e), es.groupDn)) {
                    let e = new Set(a.groups || []);
                    (e.add(es.groupDn), (a.groups = Array.from(e)));
                    let n = w(s, es.groupDn);
                    n && !n.members.includes(a.dn) && n.members.push(a.dn);
                  }
                  return r;
                }));
            else {
              var n;
              if (!es.groupDn) return alert("Bir grup seçin.");
              let e = {
                  dn: "",
                  uid: es.uid,
                  givenName: es.givenName,
                  sn: es.sn,
                  mail: es.mail,
                  phone: es.phone,
                  userPassword: es.userPassword || void 0,
                  uidNumber: es.uidNumber,
                  gidNumber: es.gidNumber,
                  homeDirectory: es.homeDirectory || "/home/".concat(es.uid),
                  isActive: null == (n = es.isActive) || n,
                  groups: [es.groupDn],
                },
                { dn: r } = await N.createUser({
                  organizationDn: es.organizationDn,
                  groupDn: es.groupDn,
                  user: e,
                });
              y((n) => {
                if (!n) return n;
                let s = JSON.parse(JSON.stringify(n)),
                  a = k(s, es.organizationDn);
                if (!a) return n;
                let i = { ...e, dn: r };
                a.users.push(i);
                let t = w(a, es.groupDn);
                return (t && !t.members.includes(r) && t.members.push(r), s);
              });
            }
            Z(!1);
          },
          eP = (0, i.useMemo)(() => {
            if (!f || !es.organizationDn) return new Set();
            let e = k(f, es.organizationDn),
              n = new Set();
            return (
              null == e ||
                e.users.forEach((e) => {
                  null != e.uidNumber &&
                    e.dn !== es.dn &&
                    n.add(Number(e.uidNumber));
                }),
              n
            );
          }, [f, es.organizationDn, es.dn]),
          eT =
            !!es.manualUidGid &&
            (null == es.uidNumber ||
              Number.isNaN(Number(es.uidNumber)) ||
              1e4 > Number(es.uidNumber) ||
              eP.has(Number(es.uidNumber))),
          eO = (0, i.useMemo)(() => {
            let e = (es.uid || "").trim();
            return e ? "/home/".concat(e) : "";
          }, [es.uid]);
        (0, i.useEffect)(() => {
          es.manualHome || ea((e) => ({ ...e, homeDirectory: eO }));
        }, [eO, es.manualHome]);
        let eA = async (e, n) => {
            confirm("".concat(e.uid, " kullanıcısı silinsin mi?")) &&
              (await N.deleteUser(e.dn),
              y((r) => {
                if (!r) return r;
                let s = JSON.parse(JSON.stringify(r)),
                  a = k(s, n);
                if (!a) return r;
                for (let n of ((a.users = a.users.filter((n) => n.dn !== e.dn)),
                a.groups))
                  n.members = n.members.filter((n) => n !== e.dn);
                return s;
              }),
              K({ kind: "organization", dn: n }));
          },
          eE = (e, n) => {
            var r;
            (et({
              userDn: e.dn,
              fromGroupDn: null == (r = e.groups) ? void 0 : r[0],
              toGroupDn: "",
            }),
              W(!0));
          },
          eG = async () => {
            if (f) {
              if (!ei.userDn || !ei.toGroupDn)
                return alert("Hedef grubu seçin.");
              (await N.moveUser(ei.userDn, ei.toGroupDn),
                y((e) => {
                  let n, r;
                  if (!e) return e;
                  let s = JSON.parse(JSON.stringify(e));
                  for (let e of s.organizations) {
                    let s = D(e, ei.userDn);
                    if (s) {
                      ((r = s), (n = e));
                      break;
                    }
                  }
                  if (!r || !n) return e;
                  for (let e of n.groups)
                    e.members = e.members.filter((e) => e !== r.dn);
                  let a = w(n, ei.toGroupDn);
                  return (
                    a && !a.members.includes(r.dn) && a.members.push(r.dn),
                    (r.groups = [ei.toGroupDn]),
                    s
                  );
                }),
                W(!1));
            }
          },
          eU = async () => {
            if (!f) return;
            let e = null != J ? J : { kind: "domain", dn: f.domain };
            Y(!1);
            try {
              if ("json" === F) {
                var n, r;
                z(!0);
                let s = {};
                if (
                  ("domain" === e.kind && (s = f),
                  "organization" === e.kind && (s = k(f, e.dn)),
                  "group" === e.kind)
                )
                  for (let n of f.organizations) {
                    let r = w(n, e.dn);
                    if (r) {
                      s = { domain: f.domain, organization: n.dn, group: r };
                      break;
                    }
                  }
                if ("user" === e.kind)
                  for (let n of f.organizations) {
                    let r = D(n, e.dn);
                    if (r) {
                      s = { domain: f.domain, organization: n.dn, user: r };
                      break;
                    }
                  }
                ((n = "ldap_export_".concat(e.kind, ".json")),
                  (r = s),
                  v(
                    n,
                    new Blob(
                      ["string" == typeof r ? r : JSON.stringify(r, null, 2)],
                      { type: "application/json" },
                    ),
                  ));
              } else {
                z(!0);
                let { blob: n, filename: r } = await N.export(e, F);
                v(r, n);
              }
            } catch (e) {
              (console.error("Veriler dışa aktarılamadı.", e),
                alert("Veriler dışa aktarılamadı: ".concat(e.message)));
            } finally {
              z(!1);
            }
          };
        return (0, s.jsxs)(a.A, {
          children: [
            (0, s.jsxs)("section", {
              className: "pcy-page pcy-ldap",
              children: [
                (0, s.jsxs)("header", {
                  className: "pm-page-head",
                  children: [
                    (0, s.jsx)(moduleUi.Icon, { name: "network", size: 24 }),
                    (0, s.jsxs)("div", {
                      className: "pm-heading-copy",
                      children: [
                        (0, s.jsx)("h1", { children: "Dizin yönetimi" }),
                        (0, s.jsx)("p", {
                          children:
                            "Kuruluşları, grupları ve kullanıcıları LDAP dizininde yönetin.",
                        }),
                      ],
                    }),
                    (0, s.jsxs)("div", {
                      className: "pm-page-actions",
                      children: [
                        (0, s.jsxs)(d.T, {
                          className: "pm-button",
                          title: "Yenile",
                          "data-tone": "neutral",
                          onPress: ey,
                          isDisabled: b,
                          children: [
                            (0, s.jsx)(moduleUi.Icon, {
                              name: "refresh-cw",
                              size: 16,
                            }),
                            "Yenile",
                          ],
                        }),
                        (0, s.jsxs)(d.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          isDisabled: !f || b,
                          onPress: eN,
                          children: [
                            (0, s.jsx)(moduleUi.Icon, {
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
                C &&
                  (0, s.jsx)("div", {
                    className: "error-box",
                    role: "alert",
                    children: C,
                  }),
                (0, s.jsxs)("div", {
                  className: "pcy-directory-layout",
                  children: [
                    (0, s.jsxs)("div", {
                      className: "pm-card pcy-tree",
                      children: [
                        (0, s.jsxs)("div", {
                          className: "pcy-tree-top",
                          children: [
                            (0, s.jsxs)("div", {
                              className: "pcy-tree-heading",
                              children: [
                                (0, s.jsxs)("h2", {
                                  className: "pcy-panel-heading",
                                  children: [
                                    (0, s.jsx)(moduleUi.Icon, {
                                      name: "folder-tree",
                                      size: 20,
                                    }),
                                    "Dizin ağacı",
                                  ],
                                }),
                                (0, s.jsx)("div", {
                                  className: "pcy-state",
                                  role: "status",
                                  children: b
                                    ? "Y\xfckleniyor..."
                                    : C
                                      ? "Bağlantı yok"
                                      : f
                                        ? "Bağlı"
                                        : "",
                                }),
                              ],
                            }),
                            (0, s.jsx)(t.r, {
                              "aria-label": "Kuruluş, grup veya kullanıcı ara",
                              placeholder: "Dizinde ara",
                              value: U,
                              onChange: (e) => L(e.target.value),
                              className: "pcy-tree-search",
                              startContent: (0, s.jsx)(moduleUi.Icon, {
                                name: "search",
                                size: 16,
                              }),
                            }),
                            (0, s.jsxs)("div", {
                              className: "pcy-tree-tools",
                              children: [
                                (0, s.jsxs)(d.T, {
                                  className: "pm-button",
                                  title: "Genişlet",
                                  "data-tone": "neutral",
                                  onPress: () => {
                                    if (!f) return;
                                    let e = new Set();
                                    for (let n of (e.add(f.domain),
                                    f.organizations))
                                      for (let r of (e.add(n.dn), n.groups))
                                        e.add(r.dn);
                                    H(e);
                                  },
                                  variant: "bordered",
                                  children: [
                                    (0, s.jsx)(moduleUi.Icon, {
                                      name: "chevrons-up-down",
                                      size: 16,
                                    }),
                                    "Genişlet",
                                  ],
                                }),
                                (0, s.jsxs)(d.T, {
                                  className: "pm-button",
                                  title: "Daralt",
                                  "data-tone": "neutral",
                                  onPress: () => H(new Set()),
                                  variant: "bordered",
                                  children: [
                                    (0, s.jsx)(moduleUi.Icon, {
                                      name: "list-tree",
                                      size: 16,
                                    }),
                                    "Daralt",
                                  ],
                                }),
                              ],
                            }),
                          ],
                        }),
                        (0, s.jsx)("div", {
                          className: "pcy-tree-scroll",
                          children:
                            f && ed
                              ? (0, s.jsx)(S, {
                                  node: ed,
                                  expanded: M,
                                  onToggle: (e) => {
                                    H((n) => {
                                      let r = new Set(n);
                                      return (
                                        r.has(e) ? r.delete(e) : r.add(e),
                                        r
                                      );
                                    });
                                  },
                                  onSelect: (e) =>
                                    K({ kind: e.kind, dn: e.dn }),
                                  selected: J?.dn || f.domain,
                                })
                              : (0, s.jsx)("div", {
                                  className: "p-4 text-sm text-gray-500",
                                  children: C
                                    ? "LDAP verileri alınamadı."
                                    : b
                                      ? "Y\xfckleniyor..."
                                      : U.trim()
                                        ? "Aramayla eşleşen kayıt yok."
                                        : "Dizinde kayıt yok.",
                                }),
                        }),
                      ],
                    }),
                    (0, s.jsxs)("div", {
                      className: "pm-card pcy-entry",
                      children: [
                        (0, s.jsxs)("header", {
                          className: "pcy-entry-head",
                          children: [
                            (0, s.jsxs)("div", {
                              className: "pcy-node-heading",
                              children: [
                                (0, s.jsxs)("h2", {
                                  className: "pcy-panel-heading",
                                  children: [
                                    {
                                      domain: "Dizin özeti",
                                      organization: "Kuruluş ayrıntıları",
                                      group: "Grup ayrıntıları",
                                      user: "Kullanıcı ayrıntıları",
                                    }[eb?.kind || (f ? "domain" : "")] ||
                                      "Kayıt ayrıntıları",
                                  ],
                                }),
                                (0, s.jsx)("p", {
                                  className: "pcy-node-dn",
                                  children: J?.dn || f?.domain || "",
                                }),
                              ],
                            }),
                            (0, s.jsxs)("div", {
                              className: "pcy-file-tools",
                              children: [
                                (0, s.jsxs)(d.T, {
                                  className: "pm-button",
                                  title: "İçe aktar",
                                  "aria-describedby": "pcy-import-unavailable",
                                  "data-tone": "warning",
                                  color: "warning",
                                  isDisabled: !0,
                                  onPress: () => eu(!0),
                                  children: [
                                    (0, s.jsx)(moduleUi.Icon, {
                                      name: "upload",
                                      size: 16,
                                    }),
                                    "İçe aktar",
                                  ],
                                }),
                                (0, s.jsxs)(d.T, {
                                  className: "pm-button",
                                  title: "Dışa aktar",
                                  "data-tone": "neutral",
                                  color: "default",
                                  isDisabled: !f || b,
                                  onPress: () => Y(!0),
                                  children: [
                                    (0, s.jsx)(moduleUi.Icon, {
                                      name: "download",
                                      size: 16,
                                    }),
                                    "Dışa aktar",
                                  ],
                                }),
                                (0, s.jsx)("p", {
                                  id: "pcy-import-unavailable",
                                  className: "pcy-import-note",
                                  children: "Bu kurulumda içe aktarma kapalı.",
                                }),
                              ],
                            }),
                          ],
                        }),
                        (0, s.jsxs)("div", {
                          className: "pcy-entry-body",
                          children: [
                            !eb &&
                              !f &&
                              (0, s.jsxs)("div", {
                                className: "pcy-node-empty",
                                children: [
                                  (0, s.jsx)(moduleUi.Icon, {
                                    name: "list-tree",
                                    size: 28,
                                  }),
                                  (0, s.jsxs)("p", {
                                    className: "",
                                    children: [
                                      "Ayrıntılarını görmek için dizin ağacından bir kayıt seçin.",
                                    ],
                                  }),
                                ],
                              }),
                            (!eb || eb.kind === "domain") &&
                              f &&
                              (0, s.jsx)(T, { tree: f }),
                            (null == eb ? void 0 : eb.kind) ===
                              "organization" &&
                              f &&
                              (0, s.jsx)(O, {
                                org: eb.node,
                                onEdit: () => {
                                  var e;
                                  (ee({
                                    dn: (e = eb.node).dn,
                                    name: e.name,
                                    description: e.description,
                                  }),
                                    I(!0));
                                },
                                onDelete: () => ew(eb.node),
                                onCreateGroup: () => {
                                  (er({
                                    dn: void 0,
                                    name: "",
                                    description: "",
                                    organizationDn: eb.node.dn || "",
                                  }),
                                    _(!0));
                                },
                                onCreateUser: () => eS({ orgDn: eb.node.dn }),
                              }),
                            (null == eb ? void 0 : eb.kind) === "group" &&
                              f &&
                              (0, s.jsx)(A, {
                                org: eb.org,
                                group: eb.node,
                                usersInGroup: eb.org.users.filter((e) =>
                                  eb.node.members.includes(e.dn),
                                ),
                                onEdit: () => {
                                  var e, n;
                                  return (
                                    (e = eb.node),
                                    (n = eb.org.dn),
                                    void (er({
                                      dn: e.dn,
                                      name: e.name,
                                      description: e.description,
                                      organizationDn: n,
                                    }),
                                    _(!0))
                                  );
                                },
                                onDelete: () => ez(eb.node, eb.org.dn),
                                onCreateUser: () =>
                                  eS({ orgDn: eb.org.dn, groupDn: eb.node.dn }),
                                onMoveUser: (e) => eE(e, eb.org.dn),
                                onDeleteUser: (e) => eA(e, eb.org.dn),
                              }),
                            (null == eb ? void 0 : eb.kind) === "user" &&
                              f &&
                              (0, s.jsx)(E, {
                                org: eb.org,
                                user: eb.node,
                                onEdit: () =>
                                  ((e, n) => {
                                    var r;
                                    let s =
                                      (null == (r = e.groups)
                                        ? void 0
                                        : r[0]) || "";
                                    (ea({
                                      dn: e.dn,
                                      organizationDn: n,
                                      groupDn: s,
                                      uid: e.uid,
                                      givenName: e.givenName,
                                      sn: e.sn,
                                      mail: e.mail,
                                      phone: e.phone,
                                      userPassword: "",
                                      uidNumber: e.uidNumber,
                                      gidNumber: e.gidNumber,
                                      homeDirectory: e.homeDirectory,
                                      isActive: e.isActive,
                                      manualUidGid: !1,
                                      manualHome: !1,
                                    }),
                                      Z(!0));
                                  })(eb.node, eb.org.dn),
                                onMove: () => eE(eb.node, eb.org.dn),
                                onDelete: () => eA(eb.node, eb.org.dn),
                              }),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
            R &&
              (0, s.jsx)(P, {
                title: Q.dn ? "Kuruluşu düzenle" : "Yeni kuruluş",
                onClose: () => I(!1),
                children: (0, s.jsxs)("div", {
                  className: "space-y-3",
                  children: [
                    (0, s.jsx)(t.r, {
                      label: "* Kuruluş adı",
                      placeholder: "\xd6rn: OET",
                      value: Q.name,
                      isRequired: !0,
                      onChange: (e) =>
                        ee((n) => ({ ...n, name: e.target.value })),
                    }),
                    (0, s.jsx)(t.r, {
                      label: "A\xe7ıklama",
                      placeholder: "İsteğe bağlı a\xe7ıklama",
                      value: Q.description || "",
                      onChange: (e) =>
                        ee((n) => ({ ...n, description: e.target.value })),
                    }),
                    (0, s.jsxs)("div", {
                      className: "flex justify-end gap-2 pt-2",
                      children: [
                        (0, s.jsx)(d.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          variant: "bordered",
                          onPress: () => I(!1),
                          children: "İptal",
                        }),
                        (0, s.jsx)(d.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          onPress: ek,
                          children: Q.dn ? "G\xfcncelle" : "Kaydet",
                        }),
                      ],
                    }),
                  ],
                }),
              }),
            V &&
              (0, s.jsx)(P, {
                title: en.dn ? "Grubu düzenle" : "Yeni grup",
                onClose: () => _(!1),
                children: (0, s.jsxs)("div", {
                  className: "space-y-3",
                  children: [
                    (0, s.jsx)(l.d, {
                      label: "* Kuruluş",
                      selectedKeys: new Set(
                        en.organizationDn ? [en.organizationDn] : [],
                      ),
                      onSelectionChange: (e) => {
                        let n = Array.from(e)[0];
                        er((e) => ({ ...e, organizationDn: n || "" }));
                      },
                      children: el.map((e) =>
                        (0, s.jsx)(o.y, { children: e.label }, e.key),
                      ),
                    }),
                    (0, s.jsx)(t.r, {
                      label: "* Grup adı",
                      placeholder: "\xd6rn: devops",
                      value: en.name,
                      isRequired: !0,
                      onChange: (e) =>
                        er((n) => ({ ...n, name: e.target.value })),
                    }),
                    (0, s.jsx)(t.r, {
                      label: "A\xe7ıklama",
                      placeholder: "İsteğe bağlı a\xe7ıklama",
                      value: en.description || "",
                      onChange: (e) =>
                        er((n) => ({ ...n, description: e.target.value })),
                    }),
                    (0, s.jsxs)("div", {
                      className: "flex justify-end gap-2 pt-2",
                      children: [
                        (0, s.jsx)(d.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          variant: "bordered",
                          onPress: () => _(!1),
                          children: "İptal",
                        }),
                        (0, s.jsx)(d.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          onPress: eD,
                          children: en.dn ? "G\xfcncelle" : "Kaydet",
                        }),
                      ],
                    }),
                  ],
                }),
              }),
            B &&
              (0, s.jsxs)(P, {
                title: es.dn ? "Kullanıcıyı düzenle" : "Yeni kullanıcı",
                onClose: () => Z(!1),
                children: [
                  (0, s.jsxs)("div", {
                    className: "grid grid-cols-1 md:grid-cols-2 gap-3",
                    children: [
                      (0, s.jsx)(l.d, {
                        label: "* Kuruluş",
                        selectedKeys: new Set(
                          es.organizationDn ? [es.organizationDn] : [],
                        ),
                        onSelectionChange: (e) => {
                          let n = Array.from(e)[0];
                          ea((e) => ({
                            ...e,
                            organizationDn: n || "",
                            groupDn: "",
                          }));
                        },
                        children: el.map((e) =>
                          (0, s.jsx)(o.y, { children: e.label }, e.key),
                        ),
                      }),
                      (0, s.jsx)(l.d, {
                        label: "* Grup",
                        isRequired: !0,
                        selectedKeys: new Set(es.groupDn ? [es.groupDn] : []),
                        onSelectionChange: (e) => {
                          let n = Array.from(e)[0];
                          ea((e) => ({ ...e, groupDn: n || "" }));
                        },
                        children: eo.map((e) =>
                          (0, s.jsx)(o.y, { children: e.label }, e.key),
                        ),
                      }),
                      (0, s.jsx)(t.r, {
                        label: "* Kullanıcı adı (uid)",
                        isRequired: !0,
                        value: es.uid || "",
                        onChange: (e) =>
                          ea((n) => ({ ...n, uid: e.target.value })),
                      }),
                      (0, s.jsx)(t.r, {
                        label: "* Ad (givenName)",
                        isRequired: !0,
                        value: es.givenName || "",
                        onChange: (e) =>
                          ea((n) => ({ ...n, givenName: e.target.value })),
                      }),
                      (0, s.jsx)(t.r, {
                        label: "* Soyad (sn)",
                        isRequired: !0,
                        value: es.sn || "",
                        onChange: (e) =>
                          ea((n) => ({ ...n, sn: e.target.value })),
                      }),
                      (0, s.jsx)(t.r, {
                        label: "E-posta",
                        type: "email",
                        value: es.mail || "",
                        onChange: (e) =>
                          ea((n) => ({ ...n, mail: e.target.value })),
                      }),
                      (0, s.jsx)(t.r, {
                        label: "Telefon",
                        value: es.phone || "",
                        onChange: (e) =>
                          ea((n) => ({ ...n, phone: e.target.value })),
                      }),
                      (0, s.jsx)(t.r, {
                        label: "Parola",
                        type: "password",
                        placeholder: es.dn
                          ? "Parolayı değiştirmek istiyorsanız yeni parolayı girin"
                          : "Yeni kullanıcı i\xe7in parola",
                        value: es.userPassword || "",
                        onChange: (e) =>
                          ea((n) => ({ ...n, userPassword: e.target.value })),
                      }),
                      (0, s.jsxs)("div", {
                        className:
                          "md:col-span-2 flex items-center justify-between mt-2",
                        children: [
                          (0, s.jsx)("div", {
                            className: "text-xs text-gray-500",
                            children:
                              "Kullanıcı ve grup kimlikleri (varsayılan olarak LDAP atar)",
                          }),
                          (0, s.jsx)("div", {
                            className: "flex gap-2",
                            children: es.manualUidGid
                              ? (0, s.jsx)(d.T, {
                                  className: "pm-button",
                                  "data-tone": "neutral",
                                  size: "sm",
                                  variant: "flat",
                                  onPress: () =>
                                    ea((e) => ({ ...e, manualUidGid: !1 })),
                                  children: "Otomatik atamaya dön",
                                })
                              : (0, s.jsx)(d.T, {
                                  className: "pm-button",
                                  "data-tone": "neutral",
                                  size: "sm",
                                  variant: "bordered",
                                  onPress: () => {
                                    if (
                                      confirm(
                                        "uidNumber ve gidNumber değerlerini kendiniz girmek istiyor musunuz?",
                                      )
                                    ) {
                                      let e = (function (e) {
                                        let n =
                                            arguments.length > 1 &&
                                            void 0 !== arguments[1]
                                              ? arguments[1]
                                              : 1e4,
                                          r = n;
                                        for (; e.has(r); ) r++;
                                        return r;
                                      })(eP, 1e4);
                                      ea((n) => {
                                        var r, s;
                                        return {
                                          ...n,
                                          manualUidGid: !0,
                                          uidNumber:
                                            null != (r = n.uidNumber) ? r : e,
                                          gidNumber:
                                            null != (s = n.gidNumber) ? s : 1e4,
                                        };
                                      });
                                    }
                                  },
                                  children: "Manuel",
                                }),
                          }),
                        ],
                      }),
                      (0, s.jsx)(t.r, {
                        label: "uidNumber",
                        type: "number",
                        value: String(null != (e = es.uidNumber) ? e : ""),
                        isDisabled: !es.manualUidGid,
                        min: 1e4,
                        description: es.manualUidGid
                          ? eT
                            ? null == es.uidNumber || 1e4 > Number(es.uidNumber)
                              ? "En az ".concat(1e4, ".")
                              : "Bu uidNumber kullanımda."
                            : " "
                          : "LDAP otomatik atar.",
                        validationState: eT ? "invalid" : "valid",
                        onChange: (e) =>
                          ea((n) => ({
                            ...n,
                            uidNumber: e.target.value
                              ? Number(e.target.value)
                              : void 0,
                          })),
                      }),
                      (0, s.jsx)(t.r, {
                        label: "gidNumber",
                        type: "number",
                        value: String(null != (n = es.gidNumber) ? n : ""),
                        isDisabled: !es.manualUidGid,
                        min: 1e4,
                        description: es.manualUidGid
                          ? "En az ".concat(1e4, ".")
                          : "LDAP otomatik atar.",
                        onChange: (e) =>
                          ea((n) => ({
                            ...n,
                            gidNumber: e.target.value
                              ? Number(e.target.value)
                              : void 0,
                          })),
                      }),
                      (0, s.jsxs)("div", {
                        className:
                          "md:col-span-2 flex items-center justify-between mt-2",
                        children: [
                          (0, s.jsx)("div", {
                            className: "text-xs text-gray-500",
                            children: "Ev dizini (varsayılan /home/$uid)",
                          }),
                          (0, s.jsx)("div", {
                            className: "flex gap-2",
                            children: es.manualHome
                              ? (0, s.jsx)(d.T, {
                                  className: "pm-button",
                                  "data-tone": "neutral",
                                  size: "sm",
                                  variant: "flat",
                                  onPress: () =>
                                    ea((e) => ({
                                      ...e,
                                      manualHome: !1,
                                      homeDirectory: eO,
                                    })),
                                  children: "Otomatik atamaya dön",
                                })
                              : (0, s.jsx)(d.T, {
                                  className: "pm-button",
                                  "data-tone": "neutral",
                                  size: "sm",
                                  variant: "bordered",
                                  onPress: () => {
                                    confirm(
                                      "Ev dizinini kendiniz belirtmek istiyor musunuz?",
                                    ) && ea((e) => ({ ...e, manualHome: !0 }));
                                  },
                                  children: "Manuel",
                                }),
                          }),
                        ],
                      }),
                      (0, s.jsx)(t.r, {
                        label: "Ev dizini",
                        value: es.manualHome ? es.homeDirectory || "" : eO,
                        isDisabled: !es.manualHome,
                        onChange: (e) =>
                          ea((n) => ({ ...n, homeDirectory: e.target.value })),
                      }),
                    ],
                  }),
                  (0, s.jsxs)("div", {
                    className: "flex justify-end gap-2 pt-3",
                    children: [
                      (0, s.jsx)(d.T, {
                        className: "pm-button",
                        "data-tone": "neutral",
                        variant: "bordered",
                        onPress: () => Z(!1),
                        children: "İptal",
                      }),
                      (0, s.jsx)(d.T, {
                        className: "pm-button",
                        "data-tone": "primary",
                        color: "primary",
                        onPress: eC,
                        isDisabled:
                          !es.organizationDn ||
                          !es.groupDn ||
                          !es.uid ||
                          !es.givenName ||
                          !es.sn,
                        children: es.dn ? "G\xfcncelle" : "Kaydet",
                      }),
                    ],
                  }),
                ],
              }),
            q &&
              (0, s.jsx)(P, {
                title: "Kullanıcıyı taşı",
                onClose: () => W(!1),
                children: (0, s.jsxs)("div", {
                  className: "space-y-3",
                  children: [
                    (0, s.jsx)(l.d, {
                      label: "Hedef grup",
                      selectedKeys: new Set(ei.toGroupDn ? [ei.toGroupDn] : []),
                      onSelectionChange: (e) => {
                        let n = Array.from(e)[0];
                        et((e) => ({ ...e, toGroupDn: n || "" }));
                      },
                      children: (null !=
                      (r =
                        null == f
                          ? void 0
                          : f.organizations.flatMap((e) => e.groups))
                        ? r
                        : []
                      ).map((e) => (0, s.jsx)(o.y, { children: e.name }, e.dn)),
                    }),
                    (0, s.jsxs)("div", {
                      className: "flex justify-end gap-2",
                      children: [
                        (0, s.jsx)(d.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          variant: "bordered",
                          onPress: () => W(!1),
                          children: "İptal",
                        }),
                        (0, s.jsx)(d.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          onPress: eG,
                          children: "Taşı",
                        }),
                      ],
                    }),
                  ],
                }),
              }),
            X &&
              (0, s.jsx)(P, {
                title: "Dışa aktar",
                onClose: () => Y(!1),
                children: (0, s.jsxs)("div", {
                  className: "space-y-4",
                  children: [
                    (0, s.jsx)("p", {
                      className: "text-sm text-gray-600",
                      children:
                        "Seçtiğiniz öğeyi dışa aktarmak için biçim seçin. Seçim yoksa dizin ağacının tamamı aktarılır.",
                    }),
                    (0, s.jsxs)(l.d, {
                      label: "Dosya biçimi",
                      selectedKeys: new Set([F]),
                      onSelectionChange: (e) => {
                        let n = Array.from(e)[0];
                        n && $(n);
                      },
                      children: [
                        (0, s.jsx)(o.y, { children: "JSON (.json)" }, "json"),
                        (0, s.jsx)(o.y, { children: "LDIF (.ldif)" }, "ldif"),
                        (0, s.jsx)(o.y, { children: "PDF (.pdf)" }, "pdf"),
                      ],
                    }),
                    (0, s.jsxs)("div", {
                      className: "flex justify-end gap-2 pt-2",
                      children: [
                        (0, s.jsx)(d.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          variant: "bordered",
                          onPress: () => Y(!1),
                          children: "İptal",
                        }),
                        (0, s.jsx)(d.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          color: "default",
                          onPress: eU,
                          isDisabled: b,
                          children: b ? "Dışa aktarılıyor…" : "Dışa aktar",
                        }),
                      ],
                    }),
                  ],
                }),
              }),
            ec &&
              (0, s.jsx)(P, {
                title: "İçe aktar",
                onClose: () => {
                  (eu(!1), eh(null), ex(null), ej(!1), ev(!1));
                },
                children: (0, s.jsxs)("div", {
                  className: "space-y-4",
                  children: [
                    (0, s.jsxs)("div", {
                      className: "pm-card rounded-xl border p-4 space-y-2",
                      children: [
                        (0, s.jsx)("div", {
                          className: "font-semibold",
                          children: "1. Dosya seçin (.json veya .ldif)",
                        }),
                        (0, s.jsx)("input", {
                          type: "file",
                          accept: ".json,.ldif,application/json,text/plain",
                          onChange: (e) => {
                            var n;
                            (eh(
                              (null == (n = e.target.files) ? void 0 : n[0]) ||
                                null,
                            ),
                              ex(null));
                          },
                        }),
                        em &&
                          (0, s.jsxs)("div", {
                            className: "text-xs text-gray-600",
                            children: [
                              "Se\xe7ili: ",
                              (0, s.jsx)("span", {
                                className: "font-mono",
                                children: em.name,
                              }),
                              " (",
                              Math.ceil(em.size / 1024),
                              " KB)",
                            ],
                          }),
                        (0, s.jsx)("div", {
                          className: "flex gap-2",
                          children: (0, s.jsx)(d.T, {
                            className: "pm-button",
                            "data-tone": "neutral",
                            color: "default",
                            isDisabled: !em || eg,
                            onPress: async () => {
                              if (em)
                                try {
                                  ej(!0);
                                  let e = await N.validateImport(em);
                                  ex(e);
                                } catch (e) {
                                  alert(
                                    e.message ||
                                      "İçe aktarılacak veriler doğrulanamadı.",
                                  );
                                } finally {
                                  ej(!1);
                                }
                            },
                            children: eg ? "Doğrulanıyor..." : "Doğrula",
                          }),
                        }),
                      ],
                    }),
                    ep &&
                      (0, s.jsxs)("div", {
                        className: "pm-card rounded-xl border p-4 space-y-3",
                        children: [
                          (0, s.jsx)("div", {
                            className: "font-semibold",
                            children: "2. Önizleme",
                          }),
                          ep.summary &&
                            (0, s.jsx)("div", {
                              className:
                                "grid grid-cols-2 md:grid-cols-3 gap-3",
                              children: Object.entries(ep.summary).map((e) => {
                                let [n, r] = e;
                                return (0, s.jsxs)(
                                  "div",
                                  {
                                    className: "border rounded-lg p-3",
                                    children: [
                                      (0, s.jsx)("div", {
                                        className:
                                          "text-xs uppercase text-gray-500",
                                        children: n,
                                      }),
                                      (0, s.jsx)("div", {
                                        className: "text-xl font-semibold",
                                        children: String(r),
                                      }),
                                    ],
                                  },
                                  n,
                                );
                              }),
                            }),
                          Array.isArray(ep.blockers) &&
                            ep.blockers.length > 0 &&
                            (0, s.jsxs)("div", {
                              className: "rounded-lg border border-red-200 p-3",
                              children: [
                                (0, s.jsx)("div", {
                                  className: "font-medium text-red-700 mb-2",
                                  children: "İçe aktarmayı engelleyen hatalar",
                                }),
                                (0, s.jsxs)(u.j, {
                                  "aria-label": "İşlemi engelleyen durumlar",
                                  children: [
                                    (0, s.jsxs)(m.X, {
                                      children: [
                                        (0, s.jsx)(h.e, { children: "T\xfcr" }),
                                        (0, s.jsx)(h.e, { children: "Neden" }),
                                      ],
                                    }),
                                    (0, s.jsx)(p.E, {
                                      children: ep.blockers.map((e, n) =>
                                        (0, s.jsxs)(
                                          x.s,
                                          {
                                            children: [
                                              (0, s.jsx)(g.w, {
                                                children: e.kind || "-",
                                              }),
                                              (0, s.jsx)(g.w, {
                                                children:
                                                  e.reason || JSON.stringify(e),
                                              }),
                                            ],
                                          },
                                          n,
                                        ),
                                      ),
                                    }),
                                  ],
                                }),
                                (0, s.jsx)("div", {
                                  className: "text-xs text-gray-600 mt-2",
                                  children:
                                    "İçe aktarabilmek için önce bu hataları giderin.",
                                }),
                              ],
                            }),
                          Array.isArray(ep.items) &&
                            ep.items.length > 0 &&
                            (0, s.jsxs)("div", {
                              className: "space-y-2",
                              children: [
                                (0, s.jsx)("div", {
                                  className: "font-medium",
                                  children: "Uygulanacak işlemler",
                                }),
                                (0, s.jsxs)(u.j, {
                                  "aria-label": "Planlanan değişiklikler",
                                  children: [
                                    (0, s.jsxs)(m.X, {
                                      children: [
                                        (0, s.jsx)(h.e, { children: "İşlem" }),
                                        (0, s.jsx)(h.e, { children: "Hedef" }),
                                        (0, s.jsx)(h.e, { children: "Detay" }),
                                      ],
                                    }),
                                    (0, s.jsx)(p.E, {
                                      children: ep.items.map((e, n) =>
                                        (0, s.jsxs)(
                                          x.s,
                                          {
                                            children: [
                                              (0, s.jsx)(g.w, {
                                                children:
                                                  e.action || e.kind || "-",
                                              }),
                                              (0, s.jsx)(g.w, {
                                                children:
                                                  e.dn || e.target || "-",
                                              }),
                                              (0, s.jsx)(g.w, {
                                                className: "max-w-[420px]",
                                                children: (0, s.jsx)("pre", {
                                                  className:
                                                    "whitespace-pre-wrap text-xs",
                                                  children:
                                                    e.note ||
                                                    e.reason ||
                                                    e.name ||
                                                    "-",
                                                }),
                                              }),
                                            ],
                                          },
                                          n,
                                        ),
                                      ),
                                    }),
                                  ],
                                }),
                              ],
                            }),
                          (0, s.jsxs)("details", {
                            className: "rounded-lg border p-3",
                            children: [
                              (0, s.jsx)("summary", {
                                className: "cursor-pointer text-sm",
                                children: "Ham doğrulama \xe7ıktısı (JSON)",
                              }),
                              (0, s.jsx)("pre", {
                                className:
                                  "text-xs mt-2 overflow-auto max-h-72",
                                children: JSON.stringify(ep, null, 2),
                              }),
                            ],
                          }),
                        ],
                      }),
                    (0, s.jsxs)("div", {
                      className: "flex justify-end gap-2",
                      children: [
                        (0, s.jsx)(d.T, {
                          className: "pm-button",
                          "data-tone": "neutral",
                          variant: "bordered",
                          onPress: () => {
                            (eu(!1), eh(null), ex(null));
                          },
                          children: "Kapat",
                        }),
                        (0, s.jsx)(d.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          isDisabled:
                            ef ||
                            !em ||
                            (Array.isArray(null == ep ? void 0 : ep.blockers) &&
                              ep.blockers.length > 0),
                          onPress: async () => {
                            if (em)
                              try {
                                ev(!0);
                                let e = null == ep ? void 0 : ep.planId;
                                (await N.applyImport({
                                  planId: e,
                                  file: e ? void 0 : em,
                                }),
                                  eu(!1),
                                  eh(null),
                                  ex(null),
                                  await ey(),
                                  alert("İçe aktarma tamamlandı."));
                              } catch (e) {
                                alert(
                                  e.message || "İçe aktarma tamamlanamadı.",
                                );
                              } finally {
                                ev(!1);
                              }
                          },
                          children: ef ? "Uygulanıyor..." : "Uygula",
                        }),
                      ],
                    }),
                  ],
                }),
              }),
          ],
        });
      }
      function S(e) {
        let { node: n, expanded: r, selected: a, onToggle: i, onSelect: t } = e;
        return (0, s.jsx)("div", {
          className: "text-sm",
          children: (0, s.jsx)(C, {
            node: n,
            level: 0,
            expanded: r,
            selected: a,
            onToggle: i,
            onSelect: t,
          }),
        });
      }
      function C(e) {
        let {
            node: n,
            level: r,
            expanded: a,
            selected: i,
            onToggle: t,
            onSelect: l,
          } = e,
          o = (n.children || []).length > 0,
          d = a.has(n.dn);
        return (0, s.jsxs)("div", {
          children: [
            (0, s.jsxs)("div", {
              className: "pcy-tree-row",
              style: { "--pcy-depth": r },
              "data-selected": i === n.dn,
              children: [
                o
                  ? (0, s.jsx)("button", {
                      type: "button",
                      className: "pcy-tree-toggle",
                      "aria-expanded": d,
                      "aria-label":
                        n.label +
                        (d ? " dallarını daralt" : " dallarını genişlet"),
                      onClick: () => t(n.dn),
                      children: (0, s.jsx)(moduleUi.Icon, {
                        name: d ? "chevron-down" : "chevron-right",
                        size: 14,
                      }),
                    })
                  : (0, s.jsx)("span", {
                      className: "pcy-tree-spacer",
                      "aria-hidden": true,
                    }),
                (0, s.jsxs)("button", {
                  type: "button",
                  className: "pcy-tree-select",
                  "aria-pressed": i === n.dn,
                  onClick: () => l({ dn: n.dn, kind: n.kind }),
                  children: [
                    (0, s.jsx)(moduleUi.Icon, {
                      name:
                        {
                          domain: "network",
                          organization: "building-2",
                          group: "users",
                          user: "user-round",
                        }[n.kind] || "folder-tree",
                      size: 16,
                    }),
                    (0, s.jsx)("span", { children: n.label }),
                  ],
                }),
              ],
            }),
            o &&
              d &&
              (0, s.jsx)("div", {
                children: (n.children || []).map((e) =>
                  (0, s.jsx)(
                    C,
                    {
                      node: e,
                      level: r + 1,
                      expanded: a,
                      selected: i,
                      onToggle: t,
                      onSelect: l,
                    },
                    e.id,
                  ),
                ),
              }),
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
          const focusable = () => Array.from(panel.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),a[href],[tabindex="0"]')).filter(el => el.tabIndex >= 0 && !el.closest('[aria-hidden="true"],[inert]') && el.getClientRects().length);
          focusable()[0]?.focus({preventScroll:true});
          function handleKey(event) {
            const dialogs = document.querySelectorAll('[role="dialog"]');
            if (dialogs[dialogs.length - 1] !== panel || event.defaultPrevented || document.querySelector('[role="listbox"]')) return;
            if (event.key === "Escape") { event.preventDefault(); dismiss.current(); return; }
            if (event.key !== "Tab") return;
            const targets = focusable();
            if (!targets.length) return;
            if (event.shiftKey && document.activeElement===targets[0]) {event.preventDefault(); targets.at(-1).focus();}
            else if (!event.shiftKey && document.activeElement===targets.at(-1)) {event.preventDefault(); targets[0].focus();}
          }
          document.addEventListener("keydown",handleKey);
          return () => {document.removeEventListener("keydown",handleKey); if(previous?.isConnected)previous.focus({preventScroll:true});};
        },[]);
        return host;
      }
      function P(e) {
        let { title: n, onClose: r, children: a, footer: t } = e;
        const dialogRef = useDirectoryDialog(r);
        return (
          (0, i.useEffect)(() => {
            let e = document.body.style.overflow;
            return (
              (document.body.style.overflow = "hidden"),
              () => {
                document.body.style.overflow = e;
              }
            );
          }, []),
          (0, s.jsxs)("div", {
            className:
              "pcy-ldap-dialog fixed inset-0 z-50 flex items-center justify-center",
            role: "dialog", ref: dialogRef,
            "aria-modal": true,
            "aria-label": n,
            children: [
              (0, s.jsx)("div", {
                className: "absolute inset-0 bg-black/40",
                onClick: r,
              }),
              (0, s.jsxs)("div", {
                className:
                  " relative bg-white w-[96vw] sm:w-[90vw] md:w-[85vw] lg:w-[75vw] xl:w-[1100px] max-h-[92dvh] rounded-2xl shadow-xl overflow-hidden flex flex-col ",
                children: [
                  (0, s.jsxs)("div", {
                    className:
                      "sticky top-0 z-10 bg-white border-b px-5 py-3 flex items-center gap-3",
                    children: [
                      (0, s.jsx)("h3", {
                        className: "text-lg font-semibold tracking-tight",
                        children: n,
                      }),
                      (0, s.jsx)("button", {
                        "data-tone": "neutral",
                        "aria-label": "Kapat",
                        onClick: r,
                        className:
                          "pm-button pm-button-icon ml-auto text-gray-600 hover:text-gray-900",
                        children: (0, s.jsx)(moduleUi.Icon, {
                          name: "x",
                          size: 18,
                        }),
                      }),
                    ],
                  }),
                  (0, s.jsx)("div", {
                    className: "flex-1 min-h-0 overflow-y-auto p-4",
                    children: a,
                  }),
                  t &&
                    (0, s.jsx)("div", {
                      className:
                        "sticky bottom-0 z-10 bg-white border-t px-5 py-3",
                      children: t,
                    }),
                ],
              }),
            ],
          })
        );
      }
      function T(e) {
        let { tree: n } = e;
        return (0, s.jsxs)("div", {
          className: "pcy-domain",
          children: [
            (0, s.jsxs)("dl", {
              className: "pcy-dir-metrics",
              children: [
                (0, s.jsxs)("div", {
                  className: "pcy-dir-metric",
                  children: [
                    (0, s.jsx)(moduleUi.Icon, { name: "building-2", size: 18 }),
                    (0, s.jsxs)("dt", { className: "", children: ["Kuruluş"] }),
                    (0, s.jsxs)("dd", {
                      className: "",
                      children: [n.organizations.length],
                    }),
                  ],
                }),
                (0, s.jsxs)("div", {
                  className: "pcy-dir-metric",
                  children: [
                    (0, s.jsx)(moduleUi.Icon, { name: "users", size: 18 }),
                    (0, s.jsxs)("dt", { className: "", children: ["Grup"] }),
                    (0, s.jsxs)("dd", {
                      className: "",
                      children: [
                        n.organizations.reduce(
                          (total, org) => total + org.groups.length,
                          0,
                        ),
                      ],
                    }),
                  ],
                }),
                (0, s.jsxs)("div", {
                  className: "pcy-dir-metric",
                  children: [
                    (0, s.jsx)(moduleUi.Icon, { name: "user-round", size: 18 }),
                    (0, s.jsxs)("dt", {
                      className: "",
                      children: ["Kullanıcı"],
                    }),
                    (0, s.jsxs)("dd", {
                      className: "",
                      children: [
                        new Set(
                          n.organizations.flatMap((org) =>
                            org.users.map((user) => user.dn),
                          ),
                        ).size,
                      ],
                    }),
                  ],
                }),
              ],
            }),
            (0, s.jsxs)("div", {
              className: "pcy-dir-list",
              children: [
                (0, s.jsxs)("div", {
                  className: "flex items-center justify-between mb-2",
                  children: [
                    (0, s.jsxs)("h3", {
                      className: "pcy-panel-heading",
                      children: ["Kuruluşlar"],
                    }),
                  ],
                }),
                (0, s.jsxs)(u.j, {
                  "aria-label": "Kuruluşlar",
                  children: [
                    (0, s.jsxs)(m.X, {
                      children: [
                        (0, s.jsx)(h.e, { children: "Ad" }),
                        (0, s.jsx)(h.e, { children: "A\xe7ıklama" }),
                        (0, s.jsx)(h.e, { children: "Grup sayısı" }),
                        (0, s.jsx)(h.e, { children: "Kullanıcı sayısı" }),
                      ],
                    }),
                    (0, s.jsx)(p.E, {
                      emptyContent: "Dizinde kuruluş yok.",
                      children: n.organizations.map((e) =>
                        (0, s.jsxs)(
                          x.s,
                          {
                            children: [
                              (0, s.jsx)(g.w, { children: e.name }),
                              (0, s.jsx)(g.w, {
                                children: e.description || "-",
                              }),
                              (0, s.jsx)(g.w, { children: e.groups.length }),
                              (0, s.jsx)(g.w, { children: e.users.length }),
                            ],
                          },
                          e.dn,
                        ),
                      ),
                    }),
                  ],
                }),
              ],
            }),
          ],
        });
      }
      function O(e) {
        let {
          org: n,
          onEdit: r,
          onDelete: a,
          onCreateGroup: i,
          onCreateUser: t,
        } = e;
        return (0, s.jsxs)("div", {
          className: "space-y-4",
          children: [
            (0, s.jsxs)("div", {
              className: "flex items-center justify-between",
              children: [
                (0, s.jsxs)("div", {
                  children: [
                    (0, s.jsx)("div", {
                      className: "text-sm text-gray-500",
                      children: "Kuruluş",
                    }),
                    (0, s.jsx)("div", {
                      className: "text-xl font-semibold",
                      children: n.name,
                    }),
                    (0, s.jsx)("div", {
                      className: "text-sm text-gray-600",
                      children: n.dn,
                    }),
                  ],
                }),
                (0, s.jsxs)("div", {
                  className: "flex gap-2",
                  children: [
                    (0, s.jsx)(d.T, {
                      className: "pm-button pm-button-icon",
                      "aria-label": "Düzenle",
                      title: "Düzenle",
                      "data-tone": "neutral",
                      variant: "bordered",
                      onPress: r,
                      children: (0, s.jsx)(moduleUi.Icon, {
                        name: "pencil",
                        size: 18,
                      }),
                    }),
                    (0, s.jsx)(d.T, {
                      className: "pm-button pm-button-icon",
                      "aria-label": "Sil",
                      title: "Sil",
                      "data-tone": "danger",
                      color: "danger",
                      onPress: a,
                      children: (0, s.jsx)(moduleUi.Icon, {
                        name: "trash-2",
                        size: 18,
                      }),
                    }),
                  ],
                }),
              ],
            }),
            (0, s.jsxs)("div", {
              className: "grid grid-cols-1 md:grid-cols-2 gap-4",
              children: [
                (0, s.jsxs)("div", {
                  className: "pm-card rounded-xl border p-4",
                  children: [
                    (0, s.jsxs)("div", {
                      className: "flex items-center justify-between mb-2",
                      children: [
                        (0, s.jsxs)("div", {
                          className: "font-semibold flex items-center gap-2",
                          children: [
                            (0, s.jsx)(moduleUi.Icon, {
                              name: "users",
                              size: 18,
                            }),
                            " Gruplar",
                          ],
                        }),
                        (0, s.jsxs)(d.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          onPress: i,
                          children: [
                            (0, s.jsx)(moduleUi.Icon, {
                              name: "plus",
                              size: 16,
                            }),
                            "Grup ekle",
                          ],
                        }),
                      ],
                    }),
                    (0, s.jsxs)(u.j, {
                      "aria-label": "Gruplar",
                      children: [
                        (0, s.jsxs)(m.X, {
                          children: [
                            (0, s.jsx)(h.e, { children: "Ad" }),
                            (0, s.jsx)(h.e, { children: "A\xe7ıklama" }),
                            (0, s.jsx)(h.e, { children: "\xdcye" }),
                          ],
                        }),
                        (0, s.jsx)(p.E, {
                          emptyContent: "Bu kuruluşta grup yok.",
                          children: n.groups.map((e) =>
                            (0, s.jsxs)(
                              x.s,
                              {
                                children: [
                                  (0, s.jsx)(g.w, { children: e.name }),
                                  (0, s.jsx)(g.w, {
                                    children: e.description || "-",
                                  }),
                                  (0, s.jsx)(g.w, {
                                    children: e.members.length,
                                  }),
                                ],
                              },
                              e.dn,
                            ),
                          ),
                        }),
                      ],
                    }),
                  ],
                }),
                (0, s.jsxs)("div", {
                  className: "pm-card rounded-xl border p-4",
                  children: [
                    (0, s.jsxs)("div", {
                      className: "flex items-center justify-between mb-2",
                      children: [
                        (0, s.jsxs)("div", {
                          className: "font-semibold flex items-center gap-2",
                          children: [
                            (0, s.jsx)(moduleUi.Icon, {
                              name: "user-round",
                              size: 18,
                            }),
                            " Kullanıcılar",
                          ],
                        }),
                        (0, s.jsxs)(d.T, {
                          className: "pm-button",
                          "data-tone": "primary",
                          color: "primary",
                          onPress: t,
                          children: [
                            (0, s.jsx)(moduleUi.Icon, {
                              name: "plus",
                              size: 16,
                            }),
                            "Kullanıcı ekle",
                          ],
                        }),
                      ],
                    }),
                    (0, s.jsxs)(u.j, {
                      "aria-label": "Kullanıcılar",
                      children: [
                        (0, s.jsxs)(m.X, {
                          children: [
                            (0, s.jsx)(h.e, { children: "uid" }),
                            (0, s.jsx)(h.e, { children: "Ad ve soyad" }),
                            (0, s.jsx)(h.e, { children: "E-posta" }),
                            (0, s.jsx)(h.e, { children: "Grup" }),
                          ],
                        }),
                        (0, s.jsx)(p.E, {
                          emptyContent: "Bu kuruluşta kullanıcı yok.",
                          children: n.users.map((e) =>
                            (0, s.jsxs)(
                              x.s,
                              {
                                children: [
                                  (0, s.jsx)(g.w, { children: e.uid }),
                                  (0, s.jsxs)(g.w, {
                                    children: [e.givenName, " ", e.sn],
                                  }),
                                  (0, s.jsx)(g.w, { children: e.mail || "-" }),
                                  (0, s.jsx)(g.w, {
                                    children: (e.groups || [])
                                      .map((e) =>
                                        e.split(",")[0].replace("cn=", ""),
                                      )
                                      .join(", "),
                                  }),
                                ],
                              },
                              e.dn,
                            ),
                          ),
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
      function A(e) {
        let {
          org: n,
          group: r,
          usersInGroup: a,
          onEdit: i,
          onDelete: t,
          onCreateUser: l,
          onMoveUser: o,
          onDeleteUser: c,
        } = e;
        return (0, s.jsxs)("div", {
          className: "space-y-4",
          children: [
            (0, s.jsxs)("div", {
              className: "flex items-center justify-between",
              children: [
                (0, s.jsxs)("div", {
                  children: [
                    (0, s.jsx)("div", {
                      className: "text-sm text-gray-500",
                      children: "Grup",
                    }),
                    (0, s.jsx)("div", {
                      className: "text-xl font-semibold",
                      children: r.name,
                    }),
                    (0, s.jsx)("div", {
                      className: "text-sm text-gray-600",
                      children: r.dn,
                    }),
                  ],
                }),
                (0, s.jsxs)("div", {
                  className: "flex gap-2",
                  children: [
                    (0, s.jsx)(d.T, {
                      className: "pm-button pm-button-icon",
                      "aria-label": "Düzenle",
                      title: "Düzenle",
                      "data-tone": "neutral",
                      variant: "bordered",
                      onPress: i,
                      children: (0, s.jsx)(moduleUi.Icon, {
                        name: "pencil",
                        size: 18,
                      }),
                    }),
                    (0, s.jsx)(d.T, {
                      className: "pm-button pm-button-icon",
                      "aria-label": "Sil",
                      title: "Sil",
                      "data-tone": "danger",
                      color: "danger",
                      onPress: t,
                      children: (0, s.jsx)(moduleUi.Icon, {
                        name: "trash-2",
                        size: 18,
                      }),
                    }),
                  ],
                }),
              ],
            }),
            (0, s.jsxs)("div", {
              className: "pm-card rounded-xl border p-4",
              children: [
                (0, s.jsxs)("div", {
                  className: "flex items-center justify-between mb-2",
                  children: [
                    (0, s.jsxs)("div", {
                      className: "font-semibold flex items-center gap-2",
                      children: [
                        (0, s.jsx)(moduleUi.Icon, {
                          name: "user-round",
                          size: 18,
                        }),
                        " Grup üyeleri",
                      ],
                    }),
                    (0, s.jsxs)(d.T, {
                      className: "pm-button",
                      "data-tone": "primary",
                      color: "primary",
                      onPress: l,
                      children: [
                        (0, s.jsx)(moduleUi.Icon, { name: "plus", size: 16 }),
                        "Kullanıcı ekle",
                      ],
                    }),
                  ],
                }),
                (0, s.jsxs)(u.j, {
                  "aria-label": "Grup üyeleri",
                  children: [
                    (0, s.jsxs)(m.X, {
                      children: [
                        (0, s.jsx)(h.e, { children: "uid" }),
                        (0, s.jsx)(h.e, { children: "Ad ve soyad" }),
                        (0, s.jsx)(h.e, { children: "E-posta" }),
                        (0, s.jsx)(h.e, { children: "İşlemler" }),
                      ],
                    }),
                    (0, s.jsx)(p.E, {
                      children: a.map((e) =>
                        (0, s.jsxs)(
                          x.s,
                          {
                            children: [
                              (0, s.jsx)(g.w, { children: e.uid }),
                              (0, s.jsxs)(g.w, {
                                children: [e.givenName, " ", e.sn],
                              }),
                              (0, s.jsx)(g.w, { children: e.mail || "-" }),
                              (0, s.jsx)(g.w, {
                                children: (0, s.jsxs)("div", {
                                  className: "flex gap-2",
                                  children: [
                                    (0, s.jsx)(d.T, {
                                      className: "pm-button",
                                      "data-tone": "neutral",
                                      size: "sm",
                                      variant: "bordered",
                                      onPress: () => o(e),
                                      children: "Taşı",
                                    }),
                                    (0, s.jsx)(d.T, {
                                      className: "pm-button pm-button-icon",
                      "aria-label": "Sil",
                      title: "Sil",
                                      "data-tone": "danger",
                                      size: "sm",
                                      color: "danger",
                                      onPress: () => c(e),
                                      children: (0, s.jsx)(moduleUi.Icon, {
                                        name: "trash-2",
                                        size: 18,
                                      }),
                                    }),
                                  ],
                                }),
                              }),
                            ],
                          },
                          e.dn,
                        ),
                      ),
                    }),
                  ],
                }),
              ],
            }),
          ],
        });
      }
      function E(e) {
        var n, r;
        let { org: a, user: i, onEdit: t, onMove: l, onDelete: o } = e;
        return (0, s.jsxs)("div", {
          className: "space-y-4",
          children: [
            (0, s.jsxs)("div", {
              className: "flex items-center justify-between",
              children: [
                (0, s.jsxs)("div", {
                  children: [
                    (0, s.jsx)("div", {
                      className: "text-sm text-gray-500",
                      children: "Kullanıcı",
                    }),
                    (0, s.jsxs)("div", {
                      className: "text-xl font-semibold",
                      children: [
                        i.givenName,
                        " ",
                        i.sn,
                        " ",
                        (0, s.jsxs)("span", {
                          className: "text-gray-400 font-normal",
                          children: ["(", i.uid, ")"],
                        }),
                      ],
                    }),
                    (0, s.jsx)("div", {
                      className: "text-sm text-gray-600",
                      children: i.dn,
                    }),
                  ],
                }),
                (0, s.jsxs)("div", {
                  className: "flex gap-2",
                  children: [
                    (0, s.jsx)(d.T, {
                      className: "pm-button pm-button-icon",
                      "aria-label": "Düzenle",
                      title: "Düzenle",
                      "data-tone": "neutral",
                      variant: "bordered",
                      onPress: t,
                      children: (0, s.jsx)(moduleUi.Icon, {
                        name: "pencil",
                        size: 18,
                      }),
                    }),
                    (0, s.jsx)(d.T, {
                      className: "pm-button",
                      "data-tone": "neutral",
                      onPress: l,
                      children: "Taşı",
                    }),
                    (0, s.jsx)(d.T, {
                      className: "pm-button pm-button-icon",
                      "aria-label": "Sil",
                      title: "Sil",
                      "data-tone": "danger",
                      color: "danger",
                      onPress: o,
                      children: (0, s.jsx)(moduleUi.Icon, {
                        name: "trash-2",
                        size: 18,
                      }),
                    }),
                  ],
                }),
              ],
            }),
            (0, s.jsxs)("div", {
              className: "grid grid-cols-1 md:grid-cols-2 gap-4",
              children: [
                (0, s.jsxs)("div", {
                  className: "pm-card rounded-xl border p-4",
                  children: [
                    (0, s.jsx)("div", {
                      className: "font-semibold mb-2",
                      children: "Profil",
                    }),
                    (0, s.jsxs)("div", {
                      className: "text-sm space-y-1",
                      children: [
                        (0, s.jsxs)("div", {
                          children: [
                            (0, s.jsx)("span", {
                              className: "text-gray-500",
                              children: "Ad:",
                            }),
                            " ",
                            i.givenName,
                          ],
                        }),
                        (0, s.jsxs)("div", {
                          children: [
                            (0, s.jsx)("span", {
                              className: "text-gray-500",
                              children: "Soyad:",
                            }),
                            " ",
                            i.sn,
                          ],
                        }),
                        (0, s.jsxs)("div", {
                          children: [
                            (0, s.jsx)("span", {
                              className: "text-gray-500",
                              children: "E-posta:",
                            }),
                            " ",
                            i.mail || "-",
                          ],
                        }),
                        (0, s.jsxs)("div", {
                          children: [
                            (0, s.jsx)("span", {
                              className: "text-gray-500",
                              children: "Telefon:",
                            }),
                            " ",
                            i.phone || "-",
                          ],
                        }),
                        (0, s.jsxs)("div", {
                          children: [
                            (0, s.jsx)("span", {
                              className: "text-gray-500",
                              children: "Parola:",
                            }),
                            " ",
                            i.userPassword ? "*****" : "-",
                          ],
                        }),
                        (0, s.jsxs)("div", {
                          children: [
                            (0, s.jsx)("span", {
                              className: "text-gray-500",
                              children: "Durum:",
                            }),
                            " ",
                            (0, s.jsx)(c.R, {
                              className: "pcy-chip",
                              "data-tone": i.isActive ? "success" : "danger",
                              size: "sm",
                              color: i.isActive ? "success" : "danger",
                              children: i.isActive ? "Aktif" : "Pasif",
                            }),
                          ],
                        }),
                      ],
                    }),
                  ],
                }),
                (0, s.jsxs)("div", {
                  className: "pm-card rounded-xl border p-4",
                  children: [
                    (0, s.jsx)("div", {
                      className: "font-semibold mb-2",
                      children: "Sistem",
                    }),
                    (0, s.jsxs)("div", {
                      className: "text-sm space-y-1",
                      children: [
                        (0, s.jsxs)("div", {
                          children: [
                            (0, s.jsx)("span", {
                              className: "text-gray-500",
                              children: "uidNumber:",
                            }),
                            " ",
                            null != (n = i.uidNumber) ? n : "-",
                          ],
                        }),
                        (0, s.jsxs)("div", {
                          children: [
                            (0, s.jsx)("span", {
                              className: "text-gray-500",
                              children: "gidNumber:",
                            }),
                            " ",
                            null != (r = i.gidNumber) ? r : "-",
                          ],
                        }),
                        (0, s.jsxs)("div", {
                          children: [
                            (0, s.jsx)("span", {
                              className: "text-gray-500",
                              children: "Ev dizini:",
                            }),
                            " ",
                            i.homeDirectory || "-",
                          ],
                        }),
                        (0, s.jsxs)("div", {
                          children: [
                            (0, s.jsx)("span", {
                              className: "text-gray-500",
                              children: "Gruplar:",
                            }),
                            " ",
                            (i.groups || [])
                              .map((e) => e.split(",")[0].replace("cn=", ""))
                              .join(", ") || "-",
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
    },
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
    2649: (e, n, r) => {
      (window.__NEXT_P = window.__NEXT_P || []).push([
        "/modules/policy/ldap",
        function () {
          return r(165);
        },
      ]);
    },
    8557: (e, n, r) => {
      "use strict";
      r.d(n, { A: () => a });
      var s = r(7876);
      function a(e) {
        let { children: n } = e;
        return (0, s.jsx)("div", { className: "policy-module", children: n });
      }
    },
    9701: (e, n, r) => {
      "use strict";
      const moduleUi = r(81011);

      r.d(n, { R: () => p });
      var s = r(639),
        a = r(9052),
        i = r(1044),
        t = r(7319),
        l = r(16),
        o = r(8178),
        d = r(4103),
        c = r(4232),
        m = r(7876),
        h = (0, s.Rf)((e, n) => {
          let {
              Component: r,
              children: h,
              slots: p,
              classNames: x,
              isDot: g,
              isCloseable: j,
              startContent: f,
              endContent: v,
              getCloseButtonProps: y,
              getChipProps: b,
            } = (function (e) {
              let [n, r] = (0, s.rE)(e, t.jw.variantKeys),
                {
                  ref: u,
                  as: m,
                  children: h,
                  avatar: p,
                  startContent: x,
                  endContent: g,
                  onClose: j,
                  classNames: f,
                  className: v,
                  ...y
                } = n,
                b = (0, o.zD)(u),
                N = (0, l.cn)(null == f ? void 0 : f.base, v),
                k = !!j,
                w = "dot" === e.variant,
                { focusProps: D, isFocusVisible: z } = (0, i.o)(),
                S = (0, c.useMemo)(
                  () =>
                    "string" == typeof h &&
                    (null == h ? void 0 : h.length) === 1,
                  [h],
                ),
                C = (0, c.useMemo)(() => !!p || !!x, [p, x]),
                P = (0, c.useMemo)(() => !!g || k, [g, k]),
                T = (0, c.useMemo)(
                  () =>
                    (0, t.jw)({
                      ...r,
                      hasStartContent: C,
                      hasEndContent: P,
                      isOneChar: S,
                      isCloseable: k,
                      isCloseButtonFocusVisible: z,
                    }),
                  [(0, d.t6)(r), z, C, P, S, k],
                ),
                { pressProps: O } = (0, a.d)({
                  isDisabled: !!(null == e ? void 0 : e.isDisabled),
                  onPress: j,
                }),
                A = (e) =>
                  (0, c.isValidElement)(e)
                    ? (0, c.cloneElement)(e, {
                        className: (0, l.cn)("max-h-[80%]", e.props.className),
                      })
                    : null;
              return {
                Component: m || "div",
                children: h,
                slots: T,
                classNames: f,
                isDot: w,
                isCloseable: k,
                startContent:
                  ((0, c.isValidElement)(p)
                    ? (0, c.cloneElement)(p, {
                        className: T.avatar({
                          class: null == f ? void 0 : f.avatar,
                        }),
                      })
                    : null) || A(x),
                endContent: A(g),
                getCloseButtonProps: () => ({
                  role: "button",
                  tabIndex: 0,
                  className: T.closeButton({
                    class: null == f ? void 0 : f.closeButton,
                  }),
                  "aria-label": "close chip",
                  ...(0, d.v6)(O, D),
                }),
                getChipProps: () => ({
                  ref: b,
                  className: T.base({ class: N }),
                  ...y,
                }),
              };
            })({ ...e, ref: n }),
            N = (0, c.useMemo)(
              () =>
                g && !f
                  ? (0, m.jsx)("span", {
                      className: p.dot({ class: null == x ? void 0 : x.dot }),
                    })
                  : f,
              [p, f, g],
            ),
            k = (0, c.useMemo)(
              () =>
                j
                  ? (0, m.jsx)("span", {
                      ...y(),
                      children:
                        v || (0, m.jsx)(moduleUi.Icon, { name: "x", size: 16 }),
                    })
                  : v,
              [v, j, y],
            );
          return (0, m.jsxs)(r, {
            ...b(),
            children: [
              N,
              (0, m.jsx)("span", {
                className: p.content({ class: null == x ? void 0 : x.content }),
                children: h,
              }),
              k,
            ],
          });
        });
      h.displayName = "HeroUI.Chip";
      var p = h;
    },
  },
  (e) => {
    (e.O(0, [407, 577, 184, 40, 122, 70, 255, 636, 593, 792], () =>
      e((e.s = 2649)),
    ),
      (_N_E = e.O()));
  },
]);
