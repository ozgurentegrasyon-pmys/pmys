(self.webpackChunk_N_E = self.webpackChunk_N_E || []).push([[5401], {
    931180: (module, exports, require) => {
      "use strict";
      const React = require(4232);
      const h = React.createElement;
      const {useRouter} = require(9099);
      async function read(path, signal) {
        const response = await fetch(path, {signal, credentials: "same-origin", headers: {Accept: "application/json"}});
        if (!response.ok) {
          const message = response.status === 401 || response.status === 403
            ? "Bu kayıtları görüntülemek için oturumunuzu kontrol edin."
            : "Kayıtlar alınamadı. Bağlantıyı kontrol edip yeniden deneyin.";
          throw new Error(message);
        }
        return response.json();
      }
      async function hasDirectory(signal) {
        const modules = await read("/api/modules", signal);
        const policy = modules.find(row => row.id === "policy");
        if (typeof policy?.installed !== "boolean") throw new Error("Kurulu modüller belirlenemedi.");
        return policy.installed;
      }
      async function aiList(path, signal) {
        const base = "/api/modules/ai" + path;
        const visited = new Set();
        const rows = [];
        let url = base;
        while (url) {
          if (visited.has(url)) throw new Error("Kayıt listesinin devamı alınamadı.");
          visited.add(url);
          const data = await read(url, signal);
          if (Array.isArray(data)) return rows.concat(data);
          if (!Array.isArray(data.results)) throw new Error("Kayıt listesi okunamadı.");
          rows.push(...data.results);
          url = data.next ? base + new URL(data.next, window.location.origin).search : null;
        }
        return rows;
      }
      async function userTotals(signal) {
        if (await hasDirectory(signal)) {
          const summary = await read("/api/modules/policy/internal/summary", signal);
          if (!Number.isInteger(summary.users) || !Number.isInteger(summary.active_users)) throw new Error("Dizin sayıları alınamadı.");
          return {total:summary.users, active:summary.active_users};
        }
        const accounts = await aiList("/user/users/", signal);
        return {total:accounts.length, active:accounts.filter(row => row.is_active).length};
      }
      function DirectoryView({kind, Shared, Local}) {
        const users = kind === "users";
        const router = useRouter();
        const local = router.query.gorunum === "oturum";
        const [integrated, setIntegrated] = React.useState(null);
        const [hasLocal, setLocal] = React.useState(false);
        const [error, setError] = React.useState("");
        const [attempt, retry] = React.useState(0);
        React.useEffect(() => {
          const controller = new AbortController();
          const signal = controller.signal;
          setError("");
          setIntegrated(null);
          hasDirectory(signal).then(async present => {
            if (signal.aborted) return;
            setIntegrated(present);
            if (present && users) {
              const results = await Promise.allSettled(["users","groups","organizations"].map(
                name => read("/api/modules/ai/user/" + name + "/", signal)));
              if (!signal.aborted) setLocal(results.some(result => result.status === "rejected" ||
                (Array.isArray(result.value) ? result.value.length : result.value.count ?? result.value.results?.length) > 0));
            }
          }).catch(problem => { if (!signal.aborted) setError(problem.message); });
          return () => controller.abort();
        }, [attempt, users]);
        if (error) return h("div", {className:"pcy-error",role:"alert"}, error, " ",
          h("button",{className:"pm-button",onClick:()=>retry(n=>n+1)},"Yeniden dene"));
        if (integrated === null || !router.isReady) return h("p",{role:"status"},"Kayıtlar yükleniyor…");
        if (!integrated) return h(Local, {integrated:false});
        function choose(value) {
          const query = {...router.query};
          if (value) query.gorunum = "oturum"; else delete query.gorunum;
          router.push({pathname:router.pathname,query}, undefined, {shallow:true,scroll:false});
        }
        const showTabs = !users || hasLocal || local;
        return h(React.Fragment, null,
          showTabs && h("nav",{className:"pm-record-views","aria-label":users ? "Kullanıcı görünümü" : "Politika görünümü"},
            h("button",{className:"pm-button",type:"button","aria-pressed":!local,"data-tone":!local?"primary":"neutral",onClick:()=>choose(false)},users?"Kullanıcı dizini":"Politika kataloğu"),
            h("button",{className:"pm-button",type:"button","aria-pressed":local,"data-tone":local?"primary":"neutral",onClick:()=>choose(true)},users?"Oturum kayıtları":"Ekran kilidi ve parola")),
          local ? h(Local,{integrated:true}) : h(Shared));
      }
      module.exports = {DirectoryView, read, aiList, userTotals};
    },
  }]);
