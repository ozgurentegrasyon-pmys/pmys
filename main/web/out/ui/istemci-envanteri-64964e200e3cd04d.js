import { loadDeviceInventory } from "./cihazlar.js";

function recipients(inventory) {
  if (inventory?.moduleError) return [];
  return (inventory?.devices || []).filter(item => item.enabled && item.record?.uuid).map(item => item.record);
}

function sameDevice(left, right) {
  return left.id === right.id && left.uuid === right.uuid && left.pmys_device_id === right.pmys_device_id;
}

function seen(value) {
  if (!value) return "—";
  const time = new Date(typeof value === "number" ? value * 1000 : value);
  return Number.isNaN(time.getTime()) ? "—" : time.toLocaleString("tr-TR", {dateStyle:"short", timeStyle:"short"});
}

function searchable(value) {
  return String(value || "").toLocaleLowerCase("tr-TR").replace(/ı/g, "i").normalize("NFD").replace(/\p{M}/gu,"");
}

export function createInventoryPage(React, Layout, Workspace, module, Icon) {
  const h = React.createElement;
  const actionLabel = module === "ai" ? "İstemci araçları" : "Politika atamaları";
  return function InventoryPage() {
    const [data, setData] = React.useState(null);
    const [error, setError] = React.useState("");
    const [view, setView] = React.useState("inventory");
    const [query, setQuery] = React.useState("");
    const [revision, setRevision] = React.useState(0);
    const reload = () => setRevision(n => n + 1);
    React.useEffect(() => {
      let timer;
      const controller = new AbortController();
      async function update() {
        try {
          const next = await loadDeviceInventory(module, { signal: controller.signal });
          if (!controller.signal.aborted) {
            setData(next);
            setError("");
          }
        } catch (failure) {
          if (!controller.signal.aborted) {
            setData(null);
            setError(failure.message || "İstemciler alınamadı.");
          }
        } finally {
          if (!controller.signal.aborted) timer = setTimeout(update, 15000);
        }
      }
      update();
      return () => { controller.abort(); clearTimeout(timer); };
    }, [revision]);
    async function verify(rows) {
      const current = await loadDeviceInventory(module);
      const ready = recipients(current);
      const matches = rows.map(row => ready.find(item => sameDevice(item, row)));
      if (current.moduleError || matches.some(row => !row)) {
        reload();
        throw new Error(current.moduleError || "İstemcinin modül bağlantısı değişti. Listeyi yenileyin.");
      }
      return matches;
    }
    const devices = data?.devices || [];
    const history = data?.history || [];
    const rows = recipients(data);
    const terms = searchable(query).trim().split(/\s+/).filter(Boolean);
    const shown = devices.filter(({device}) => {
      const info = device.inventory || {};
      const value = searchable([device.name,device.id,info.hostname,info.ip_address,info.mac_address,info.os_version].join(" "));
      return terms.every(term => value.includes(term));
    });
    function connection(item) {
      if (!item.enabled) return "Modül atanmamış";
      if (data.moduleError) return "Durum alınamadı";
      if (!item.record?.uuid) return "İlk bağlantı bekleniyor";
      return "Bağlı";
    }
    return h(Layout, null, h("section", { className:"device-inventory" },
      h("link", { rel:"stylesheet", href:new URL("./istemci-envanteri-cfcc51a1c3d7c233.css", import.meta.url).href }),
      h("header", {className:"pm-page-head"},
        h(Icon,{name:"monitor",size:24,"aria-hidden":true}),
        h("div",{className:"pm-heading-copy"},h("h1",null,"İstemciler"))
      ),
      h("div",{className:"inventory-tabs",role:"group","aria-label":"İstemci görünümü"},
        ...[["inventory","Envanter"],["actions",actionLabel]].map(([key,label]) =>
          h("button",{type:"button",key,"aria-pressed":view===key,onClick:()=>setView(key)},label))
      ),
      (error || data?.moduleError) && h("div",{role:"alert",className:"inventory-error"},
        error || data.moduleError, h("button",{type:"button",className:"inventory-reload",onClick:reload},"Yenile")),
      !error && !data && h("p",{role:"status",className:"inventory-note"},"İstemciler yükleniyor…"),
      data && view === "inventory" && h("section",{className:"pm-card inventory-box"},
        h("div",{className:"inventory-tools"},
          h("h2",null,"Kayıtlı istemciler",h("span",null,shown.length)),
          h("input",{type:"search","aria-label":"İstemci ara",placeholder:"İstemci ara",value:query,onChange:e=>setQuery(e.target.value)})
        ),
        shown.length ? h("div",{className:"inventory-scroll",role:"region","aria-label":"İstemci envanteri",tabIndex:0},
          h("table",{className:"inventory-table","aria-label":"Kayıtlı istemciler"},
            h("thead",null,h("tr",null,...["İstemci","Ağ adresleri","Bağlantı","Son görülme","Modül"].map(t=>h("th",{key:t,scope:"col"},t)))),
            h("tbody",null,...shown.map(item=>{
              const {device} = item;
              const info = device.inventory || {};
              return h("tr",{key:device.id},
                h("td",null,h("strong",null,device.name || info.hostname || device.id),h("small",null,device.id), (info.os_version || info.os) && h("small",null,info.os_version || info.os)),
                h("td",null,info.ip_address || "—",h("small",null,info.mac_address || "")),
                h("td",null,h("span",{className:"inventory-state","data-online":Boolean(device.online)},device.online?"Çevrimiçi":"Çevrimdışı")),
                h("td",null,seen(device.last_seen)),
                h("td",null,connection(item))
              );
            }))
          )
        ) : h("p",{className:"inventory-note",role:"status"},query?"Aramaya uygun istemci bulunamadı.":"Henüz kayıtlı istemci yok.")
      ),
      data && view === "inventory" && history.length > 0 && h("details",{className:"pm-card inventory-box inventory-history"},
        h("summary",null,"Eski modül kayıtları ("+history.length+")"),
        h("ul",null,...history.map(record=>h("li",{key:record.id},
          h("strong",null,record.hostname || record.uuid || "Adsız istemci"),h("small",null,record.uuid),h("small",null,seen(record.last_seen)))))
      ),
      data && !data.moduleError && view === "actions" && (rows.length ?
        h(Workspace,{records:rows,reload,verify}) :
        h("p",{role:"status",className:"inventory-note"},"Bu modüle bağlı istemci yok."))
    ));
  };
}
