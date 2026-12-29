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
  const files = readdirSync(dir).filter(
    (file) => file.startsWith(name + "-") && file.endsWith(".js"),
  );
  assert.equal(files.length, 1);
  return join(dir, files[0]);
}

function elements(root, predicate) {
  if (Array.isArray(root)) return root.flatMap((node) => elements(node, predicate));
  if (!root?.props) return [];
  return [...(predicate(root) ? [root] : []), ...elements(root.props.children, predicate)];
}

function page(name, fetch, history, router = { asPath: "/devices/" }) {
  const state = [];
  let index = 0;
  const hooks = {
    createElement(type, props, ...children) {
      return { type, props: { ...props, children } };
    },
    lazy: (loader) => ({ loader }),
    Suspense: "Suspense",
    useState(value) {
      const key = index++;
      if (!(key in state)) state[key] = value;
      return [
        state[key],
        (next) => {
          state[key] = typeof next === "function" ? next(state[key]) : next;
        },
      ];
    },
    useRef(current) {
      return (state[index++] ??= { current });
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
    8625: {
      j() {
        const [isOpen, change] = hooks.useState(false);
        return {
          isOpen,
          onOpen: () => change(true),
          onClose: () => change(false),
          onOpenChange: change,
        };
      },
    },
    9099: { useRouter: () => router },
    2022: { FH: fetch, HJ: String, p5: String, hT: {}, cK: {} },
    7963: { A: (name) => name },
    81011: { useHistoryPage: () => history },
  };
  const load = (id) => deps[id] || {};
  load.r = () => {};
  load.d = (target, fields) => Object.defineProperty(target, "default", { get: fields.default });
  const host = {
    self: { webpackChunk_N_E: [] },
    URL,
    URLSearchParams,
    AbortController,
    setTimeout,
    clearTimeout,
    setInterval: () => 0,
    clearInterval,
  };
  const clients = name === "clients";
  const folder = clients ? join(pages, "modules/ai") : pages;
  const source = readFileSync(bundle(folder, name), "utf8");
  runInNewContext(
    clients ? source.replace("default: () => Devices", "default: () => A") : source,
    host,
  );
  const key = clients ? "createVncDialog" : "ControlHeading";
  const factory = Object.values(host.self.webpackChunk_N_E[0][1]).find((fn) =>
    fn.toString().includes(key),
  );
  const exports = {};
  factory({}, exports, load);
  return (props) => {
    index = 0;
    const root = exports.default(props);
    return (predicate) => elements(root, predicate).map((node) => node.props);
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
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(render()((node) => node.props.children === "Kayıtlı istemci yok").length, 0);
  offline = false;
  await render()((node) => node.props.children === "Yeniden dene")[0].onClick();
  render()((node) => node.props.type === "search")[0].onChange({
    target: { value: "calisma istasyonu" },
  });
  render()((node) => node.props.type === "checkbox")[0].onChange({ target: { checked: true } });
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(requests, [
    ["/api/devices/d1", { modules: ["policy", "ai"], expected_modules: ["policy"] }],
  ]);
});

test("İstemci bağlantı filtresi adres değişirken doğru listeyi gösterir", async () => {
  const router = {
    asPath: "/devices/?q=Ofis?Birim&durum=cevrimdisi",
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
  const render = page(
    "devices",
    async (url) => (url === "/api/devices" ? devices : []),
    null,
    router,
  );
  render();
  await new Promise((resolve) => setImmediate(resolve));
  const names = () => render()((node) => node.type === "strong").map((node) => node.children);
  assert.deepEqual(names(), ["Şube"]);
  render()((node) => node.type === "select")[0].onChange({ target: { value: "cevrimici" } });
  assert.deepEqual(names(), ["Merkez"]);
  router.asPath = "/devices/";
  assert.deepEqual(names(), ["Merkez", "Şube"]);
  router.asPath = "/devices/?durum=cevrimdisi";
  assert.deepEqual(names(), ["Şube"]);
});

test("Kayıt anahtarı için aynı anda tek istek gönderilir", async () => {
  let issued = 0;
  const render = page("devices", async (url) => {
    if (url !== "/api/enrollment-keys") return [];
    issued++;
    return { key: "test", server_url: "https://pmys.invalid", expires: Date.now() / 1000 + 60 };
  });
  const add = render()(
    (node) => node.type === "button" && node.props.children.includes("İstemci ekle"),
  )[0];
  await Promise.all([add.onClick(), add.onClick()]);
  assert.equal(issued, 1);
});

test("Çift tıklama ikinci bir iptal isteği göndermez", async () => {
  const calls = [];
  let reloads = 0;
  const history = {
    rows: [{ id: "t1", status: "running", name: "test", action: "security_audit" }],
    load: () => {
      reloads++;
    },
  };
  const render = page(
    "tasks",
    async (url) => {
      calls.push(url);
      return { id: "t1", status: "running", cancelled: true };
    },
    history,
  );
  const cancel = render()((node) => node.props.children === "İptal et")[0];
  await Promise.all([cancel.onClick(), cancel.onClick()]);
  assert.deepEqual(calls, ["/api/tasks/t1/cancel"]);
  assert.equal(reloads, 1);
});

test("Günlük ve görev sayfası hata sonrasında aynı sorguyu tekrarlayabilir", () => {
  for (const name of ["audit", "tasks"]) {
    let retries = 0;
    const render = page(name, null, {
      rows: null,
      error: "Bağlantı kesildi",
      load: () => retries++,
    });
    render()((node) => node.props.children === "Yeniden dene")[0].onClick();
    assert.equal(retries, 1);
  }
});

test("Çevrimiçi görünümde seçilen istemcinin bağlantısı işlemden önce doğrulanır", async (t) => {
  const { createInventoryPage } = await import(pathToFileURL(bundle(ui, "istemci-envanteri")));
  const device = { id: "d1", online: true, modules: ["ai"] };
  const record = { id: 1, uuid: "u1", pmys_device_id: "d1" };
  const state = [{ devices: [{ enabled: true, device, record }] }, "", "actions"];
  const react = {
    useEffect() {},
    useState(value) {
      return [state.shift() ?? value, () => {}];
    },
    createElement(type, props, ...children) {
      return { type, props: { ...props, children } };
    },
  };
  t.mock.method(global, "fetch", async (url) => ({
    ok: true,
    json: async () => (url === "/api/devices" ? [{ ...device, online: false }] : [record]),
  }));
  const view = createInventoryPage(react, "layout", "actions", "ai", "icon")({ onlineOnly: true });
  const workspace = elements(view, (node) => node.type === "actions")[0].props;
  assert.deepEqual(workspace.records, [record]);
  assert.ok(workspace.onlineIds.has("d1"));
  await assert.rejects(workspace.verify([record]), /bağlantı durumu/);
  state.push({ devices: [{ enabled: true, device, record }] }, "", "actions");
  const all = createInventoryPage(react, "layout", "actions", "ai", "icon")();
  const actions = elements(all, (node) => node.type === "actions")[0].props;
  assert.deepEqual(await actions.verify([record]), [record]);
  await assert.rejects(actions.verify([record], { requireOnline: true }), /bağlantı durumu/);
});

test("VNC merkezi bağlantı durumunu kullanır ve yalnızca son seçilen istemciyi açar", async () => {
  const records = ["masa-1", "masa-2", "masa-3"].map((hostname, id) => ({
    hostname,
    id,
    uuid: "u" + id,
    pmys_device_id: "d" + id,
    status: id === 2 ? "Online" : "Offline",
  }));
  const pending = [];
  const verify = ([row], options) =>
    new Promise((resolve) => {
      assert.equal(options.requireOnline, true);
      pending.push(() => resolve([row]));
    });
  const render = page("clients");
  const props = { records, verify, onlineIds: new Set(["d0", "d1"]) };
  const buttons = () => render(props)((node) => node.props.children === "VNC");
  const dialogs = () => render(props)((node) => node.props.deviceId);
  assert.deepEqual(
    buttons().map((button) => button.isDisabled),
    [false, false, true],
  );
  assert.equal(buttons()[0].startContent.props.name, "monitor");
  const first = buttons()[0].onPress();
  assert.equal(buttons()[0].isLoading, true);
  const next = buttons()[1].onPress();
  pending[1]();
  await next;
  assert.equal(dialogs()[0].deviceId, "d1");
  pending[0]();
  await first;
  assert.equal(dialogs().length, 1);
  assert.equal(dialogs()[0].uuid, "u1");
  dialogs()[0].onClose();
  const last = buttons()[0].onPress();
  props.onlineIds = new Set(["d1"]);
  render(props);
  pending[2]();
  await last;
  assert.equal(dialogs().length, 0);
  assert.ok(render(props)((node) => node.props.role === "alert").length);
});

test("Model araması çalışma yeri, modül ve kullanım etiketlerini birlikte süzer", async () => {
  const models = ["motor", "belge", "denetim", "taslak"].map((id, index) => ({
    id,
    title: id,
    module: index === 0 ? "ai" : "compliance",
    url: "https://depo.test/" + id,
    filename: id + ".gguf",
    ollama_name: id,
    size: 1,
    sha256: "a".repeat(64),
    parameters: {},
  }));
  const render = page("models", async () => ({
    models,
    revision: 1,
    parameter_schema: { ai: [], compliance: [] },
    assignments: { ai: "motor", kvkk: "belge", rekabet: "denetim" },
  }));
  render({});
  await new Promise((resolve) => setImmediate(resolve));
  const change = (label, value) =>
    render({})((node) => node.props["aria-label"] === label)[0].onChange({ target: { value } });
  const matches = (query) => {
    change("Model ara", query);
    return render({})((node) => node.props.model).map((row) => row.model.id);
  };
  assert.deepEqual(matches("SUNUCU"), ["motor"]);
  assert.deepEqual(matches("istemci"), ["belge", "denetim", "taslak"]);
  assert.deepEqual(matches("UYUMLULUK   kvkk"), ["belge"]);
  assert.deepEqual(matches("yapay zeka sunucu"), ["motor"]);
  assert.deepEqual(matches("atanmamis"), ["taslak"]);
  assert.deepEqual(matches("depo.test denetim.gguf"), ["denetim"]);
  change("Çalışma yeri", "ai");
  assert.deepEqual(matches("istemci"), []);
  assert.deepEqual(matches(""), ["motor"]);
});

test("Çelişkili iptal yanıtı başarı olarak gösterilmez", async () => {
  for (const result of [
    { status: "running", cancelled: false },
    { status: "cancelled" },
    { status: "succeeded", cancelled: true },
    { status: "failed", cancelled: "false" },
  ]) {
    let reloads = 0;
    const history = {
      rows: [{ id: "t1", status: "running", name: "test", action: "security_audit" }],
      load: () => {
        reloads++;
      },
    };
    const render = page("tasks", async () => ({ id: "t1", ...result }), history);
    await render()((node) => node.props.children === "İptal et")[0].onClick();
    assert.equal(reloads, 0);
    assert.ok(
      render()((node) => node.props.children === "Görevin iptal durumu doğrulanamadı.").length,
    );
  }
});
