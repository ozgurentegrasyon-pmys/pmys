const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { pathToFileURL } = require("node:url");
const { runInNewContext } = require("node:vm");

const web = join(__dirname, "../main/web/out");
const pages = join(web, "_next/static/chunks/pages");
const ui = join(web, "ui");

function bundle(dir, name) {
  const files = readdirSync(dir).filter(file => file.startsWith(name + "-") && file.endsWith(".js"));
  assert.equal(files.length, 1);
  return join(dir, files[0]);
}

function elements(root, predicate) {
  if (Array.isArray(root)) return root.flatMap(node => elements(node, predicate));
  if (!root?.props) return [];
  return [...(predicate(root) ? [root] : []), ...elements(root.props.children, predicate)];
}

function page(name, fetch, history, router = { asPath: "/devices/" }) {
  const state = [];
  let index = 0;
  const hooks = {
    useState(value) {
      const key = index++;
      if (!(key in state)) state[key] = value;
      return [state[key], next => {
        state[key] = typeof next === "function" ? next(state[key]) : next;
      }];
    },
    useRef(current) {
      return state[index++] ??= { current };
    },
    useEffect(effect) {
      const key = index++;
      if (!(key in state)) state[key] = effect();
    },
  };
  const jsx = (type, props) => ({ type, props });
  const deps = {
    7876: { jsx, jsxs: jsx },
    4232: hooks,
    9099: { useRouter: () => router },
    2022: { FH: fetch, HJ: String, p5: String, hT: {}, cK: {} },
    7963: { A: name => name },
    81011: { useHistoryPage: () => history },
  };
  const load = id => deps[id] || {};
  load.r = () => {};
  load.d = (target, fields) => Object.defineProperty(target, "default", { get: fields.default });
  const host = {
    self: { webpackChunk_N_E: [] },
    URLSearchParams, AbortController, setTimeout, clearTimeout, setInterval: () => 0, clearInterval,
  };
  runInNewContext(readFileSync(bundle(pages, name), "utf8"), host);
  const factory = Object.values(host.self.webpackChunk_N_E[0][1]).find(fn => fn.toString().includes("ControlHeading"));
  const exports = {};
  factory({}, exports, load);
  return () => {
    index = 0;
    const root = exports.default();
    return predicate => elements(root, predicate).map(node => node.props);
  };
}

test("İstemci listesi alınamadığında yeniden denenebilir, modül değişikliği mevcut atamaları bildirir", async () => {
  const requests = [];
  let offline = true;
  const render = page("devices", async (url, init) => {
    if (url === "/api/modules") return [{ id: "ai", title: "Yapay zekâ", installed: true }];
    if (url === "/api/devices") {
      if (offline) throw Error("Bağlantı kesildi");
      return [{ id: "d1", name: "Çalışma İstasyonu", inventory: {}, modules: ["policy"] }];
    }
    requests.push([url, JSON.parse(init.body)]);
    return { ok: true };
  });
  render();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(render()(node => node.props.children === "Kayıtlı istemci yok").length, 0);
  offline = false;
  await render()(node => node.props.children === "Yeniden dene")[0].onClick();
  render()(node => node.props.type === "search")[0].onChange({ target: { value: "calisma istasyonu" } });
  render()(node => node.props.type === "checkbox")[0].onChange({ target: { checked: true } });
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(requests, [["/api/devices/d1", { modules: ["policy", "ai"], expected_modules: ["policy"] }]]);
});

test("İstemci bağlantı filtresi adres değişirken doğru listeyi gösterir", async () => {
  const router = {
    asPath: "/devices/?durum=cevrimdisi",
    pathname: "/devices",
    query: { durum: "cevrimdisi" },
    replace({ pathname, query }) {
      this.query = query;
      this.asPath = pathname + "?" + new URLSearchParams(query);
    },
  };
  const devices = [
    { id: "d1", name: "Merkez", online: true, modules: [] },
    { id: "d2", name: "Şube", online: false, modules: [] },
  ];
  const render = page("devices", async url => url === "/api/devices" ? devices : [], null, router);
  render();
  await new Promise(resolve => setImmediate(resolve));
  const names = () => render()(node => node.type === "strong").map(node => node.children);
  assert.deepEqual(names(), ["Şube"]);
  render()(node => node.type === "select")[0].onChange({ target: { value: "cevrimici" } });
  assert.deepEqual(names(), ["Merkez"]);
  router.asPath = "/devices/";
  assert.deepEqual(names(), ["Merkez", "Şube"]);
  router.asPath = "/devices/?durum=cevrimdisi";
  assert.deepEqual(names(), ["Şube"]);
});

test("Kayıt anahtarı için aynı anda tek istek gönderilir", async () => {
  let issued = 0;
  const render = page("devices", async url => {
    if (url !== "/api/enrollment-keys") return [];
    issued++;
    return { key: "test", server_url: "https://pmys.invalid", expires: Date.now() / 1000 + 60 };
  });
  const add = render()(node => node.type === "button" && node.props.children.includes("İstemci ekle"))[0];
  await Promise.all([add.onClick(), add.onClick()]);
  assert.equal(issued, 1);
});

test("Çift tıklama ikinci bir iptal isteği göndermez", async () => {
  const calls = [];
  let reloads = 0;
  const history = {
    rows: [{ id: "t1", status: "running", name: "test", action: "security_audit" }],
    load: () => { reloads++; },
  };
  const render = page("tasks", async url => {
    calls.push(url);
    return { id: "t1", status: "running", cancelled: true };
  }, history);
  const cancel = render()(node => node.props.children === "İptal et")[0];
  await Promise.all([cancel.onClick(), cancel.onClick()]);
  assert.deepEqual(calls, ["/api/tasks/t1/cancel"]);
  assert.equal(reloads, 1);
});

test("Günlük ve görev sayfası hata sonrasında aynı sorguyu tekrarlayabilir", () => {
  for (const name of ["audit", "tasks"]) {
    let retries = 0;
    const render = page(name, null, { rows: null, error: "Bağlantı kesildi", load: () => retries++ });
    render()(node => node.props.children === "Yeniden dene")[0].onClick();
    assert.equal(retries, 1);
  }
});

test("Çevrimiçi görünümde seçilen istemcinin bağlantısı işlemden önce doğrulanır", async t => {
  const { createInventoryPage } = await import(pathToFileURL(bundle(ui, "istemci-envanteri")));
  const device = { id: "d1", online: true, modules: ["ai"] };
  const record = { id: 1, uuid: "u1", pmys_device_id: "d1" };
  const state = [{ devices: [{ enabled: true, device, record }] }, "", "actions"];
  const react = {
    useEffect() {},
    useState(value) { return [state.shift() ?? value, () => {}]; },
    createElement(type, props, ...children) { return { type, props: { ...props, children } }; },
  };
  t.mock.method(global, "fetch", async url => ({
    ok: true,
    json: async () => url === "/api/devices" ? [{ ...device, online: false }] : [record],
  }));
  const view = createInventoryPage(react, "layout", "actions", "ai", "icon")({ onlineOnly: true });
  const workspace = elements(view, node => node.type === "actions")[0].props;
  assert.deepEqual(workspace.records, [record]);
  await assert.rejects(workspace.verify([record]), /bağlantı durumu/);
});
