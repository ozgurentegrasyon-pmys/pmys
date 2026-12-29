import { loadDeviceInventory } from "./cihazlar.js";

const columns = ["İstemci", "Ağ adresleri", "Bağlantı", "Son görülme", "Modül"];

function inventoryFields(device) {
  const info = device.inventory || {};
  const value = name => typeof info[name] === "string" ? info[name] : "";
  return {
    hostname: value("hostname"),
    ip: value("ip_address"),
    mac: value("mac_address"),
    os: value("os_version") || value("platform") || value("os"),
  };
}

function recipients(inventory, onlineOnly) {
  if (inventory?.moduleError) return [];
  return (inventory?.devices || [])
    .filter(item => item.enabled && item.record?.uuid && (!onlineOnly || item.device.online))
    .map(item => item.record);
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
  return function InventoryPage({ onlineOnly = false, clearStatus } = {}) {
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
    async function verify(rows, { requireOnline = false } = {}) {
      const current = await loadDeviceInventory(module);
      const ready = recipients(current, onlineOnly || requireOnline);
      const matches = rows.map(row => ready.find(item => sameDevice(item, row)));
      if (current.moduleError || matches.some(row => !row)) {
        reload();
        const message = onlineOnly || requireOnline
          ? "İstemcinin bağlantı durumu veya modül ataması değişti."
          : "İstemcinin modül bağlantısı değişti.";
        throw new Error(current.moduleError || message);
      }
      return matches;
    }
    const devices = data?.devices || [];
    const history = data?.history || [];
    const rows = recipients(data, onlineOnly);
    const terms = searchable(query).trim().split(/\s+/).filter(Boolean);
    const shown = devices.filter(({device}) => {
      if (onlineOnly && !device.online) return false;
      const info = inventoryFields(device);
      const value = searchable([device.name,device.id,info.hostname,info.ip,info.mac,info.os].join(" "));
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
          h("h2",null,onlineOnly ? "Çevrimiçi istemciler" : "Kayıtlı istemciler",h("span",null,shown.length)),
          onlineOnly && h("button",{type:"button",className:"pm-button","data-tone":"neutral",onClick:clearStatus},"Tüm istemcileri göster"),
          h("input",{type:"search","aria-label":"İstemci ara",placeholder:"İstemci ara",value:query,onChange:e=>setQuery(e.target.value)})
        ),
        shown.length ? h("div",{className:"inventory-scroll",role:"region","aria-label":"İstemci envanteri",tabIndex:0},
          h("table",{className:"inventory-table",role:"table","aria-label":"Kayıtlı istemciler"},
            h("thead",{role:"rowgroup"},h("tr",{role:"row"},...columns.map(t=>h("th",{key:t,role:"columnheader",scope:"col"},t)))),
            h("tbody",{role:"rowgroup"},...shown.map(item=>{
              const {device} = item;
              const info = inventoryFields(device);
              return h("tr",{key:device.id,role:"row"},
                h("td",{role:"cell","data-label":columns[0]},h("strong",null,device.name || info.hostname || device.id),h("small",null,device.id), info.os && h("small",null,info.os)),
                h("td",{role:"cell","data-label":columns[1]},info.ip || "—",info.mac && h("small",null,info.mac)),
                h("td",{role:"cell","data-label":columns[2]},h("span",{className:"inventory-state","data-online":Boolean(device.online)},device.online?"Çevrimiçi":"Çevrimdışı")),
                h("td",{role:"cell","data-label":columns[3]},seen(device.last_seen)),
                h("td",{role:"cell","data-label":columns[4]},connection(item))
              );
            }))
          )
        ) : h("p",{className:"inventory-note",role:"status"},query?"Aramaya uygun istemci bulunamadı.":onlineOnly?"Çevrimiçi istemci yok.":"Henüz kayıtlı istemci yok.")
      ),
      data && view === "inventory" && !onlineOnly && history.length > 0 && h("details",{className:"pm-card inventory-box inventory-history"},
        h("summary",null,"Eski modül kayıtları ("+history.length+")"),
        h("ul",null,...history.map(record=>h("li",{key:record.id},
          h("strong",null,record.hostname || record.uuid || "Adsız istemci"),h("small",null,record.uuid),h("small",null,seen(record.last_seen)))))
      ),
      data && !data.moduleError && view === "actions" && (rows.length ?
        h(Workspace,{
          records:rows, reload, verify,
          onlineIds:new Set(devices.filter(item => item.device.online).map(item => item.device.id)),
        }) :
        h("p",{role:"status",className:"inventory-note"},onlineOnly?"Modüle bağlı çevrimiçi istemci yok.":"Bu modüle bağlı istemci yok."))
    ));
  };
}
