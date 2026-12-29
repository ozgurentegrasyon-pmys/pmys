const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  vm = require("node:vm");
const path = require("node:path");
const { test } = require("node:test");
const pages = path.join(
  __dirname,
  "..",
  "main",
  "web",
  "out",
  "_next",
  "static",
  "chunks",
  "pages",
  "modules",
  "policy",
);
const files = fs.readdirSync(pages).filter((file) => /^laps-[a-z0-9]+\.js$/.test(file));
assert.equal(files.length, 1, "Arşivde tek bir LAPS sayfası bulunmalı");
const source = fs.readFileSync(path.join(pages, files[0]), "utf8");
const alice = {
    uuid: "client-a",
    hostname: "İstemci A",
    is_active: true,
    has_secret: true,
    rotation_status: null,
  },
  bob = {
    uuid: "client-b",
    hostname: "İstemci B",
    is_active: true,
    has_secret: true,
    rotation_status: null,
  };
const secret = {
  password: "SYNTHETIC-SECRET",
  account: "test-admin",
  view_ttl_seconds: 2,
  version: 1,
};
const pause = () => new Promise((done) => setImmediate(done));
function harness() {
  let cursor = 0,
    slots = [],
    callbacks = [],
    now = 1700000000000,
    timers = new Set(),
    view,
    disposed = false;
  const state = {
    copies: [],
    alerts: [],
    secretCalls: [],
    clients: [{ ...alice }, { ...bob }],
    rotations: [],
    bulkRotations: [],
    respond: null,
    grants: [],
    fetchSecret: async () => ({ ...secret }),
    fetchHistory: async () => [],
  };
  const fakeReact = {
    useState(init) {
      const j = cursor++;
      if (!(j in slots)) slots[j] = typeof init === "function" ? init() : init;
      return [
        slots[j],
        (newValue) => {
          slots[j] = typeof newValue === "function" ? newValue(slots[j]) : newValue;
        },
      ];
    },
    useRef(init) {
      const j = cursor++;
      return (slots[j] ??= { current: init });
    },
    useMemo(get) {
      cursor++;
      return get();
    },
    useEffect(cb, deps) {
      const j = cursor++;
      const old = slots[j];
      if (old && deps && deps.every((d, i) => d === old.deps[i])) return;
      callbacks.push(() => {
        old?.cleanup?.();
        const next = { deps, cleanup: null };
        slots[j] = next;
        next.cleanup = cb();
      });
    },
  };
  const api = {
    listClients: async () => state.clients.map((row) => ({ ...row })),
    clientAccounts: async () => [{ account_name: "test-admin" }, { account_name: "other-account" }],
    clientEffectivePolicy: async () => ({}),
    createGrant: async (payload) => {
      state.grants.push(payload.client);
      return { grant: "fixture-grant" };
    },
    getSecretWithGrant: async (id, key) => {
      assert.equal(key, "fixture-grant");
      state.secretCalls.push(id);
      return state.fetchSecret(id);
    },
  };
  const jsx = (type, props = {}, key) => ({ type, props, key });
  const dom = { addEventListener() {}, removeEventListener() {} };
  const calls = [];
  async function fetchFixture(url, options = {}) {
    calls.push({ url, options });
    const route = new URL(url, "https://fixture.invalid").pathname;
    const parts = route.split("/").filter(Boolean);
    if (state.respond) {
      const response = await state.respond(parts, options);
      if (response) return response;
    }
    let data;
    let status = 200;
    switch (parts.at(-1)) {
      case "clients":
        data = await api.listClients();
        break;
      case "accounts":
        data = await api.clientAccounts();
        break;
      case "effective-policy":
        data = await api.clientEffectivePolicy();
        break;
      case "rotate":
        assert.equal(options.method, "POST");
        state.rotations.push(parts.at(-2));
        data = {
          ok: true,
          meta: { task_id: "fixture-task", status: "pending" },
        };
        status = 202;
        break;
      case "bulk-rotate":
        assert.equal(options.method, "POST");
        state.bulkRotations.push(JSON.parse(options.body).keys);
        data = { ok: true, errors: [] };
        break;
      case "history":
        data = await state.fetchHistory(parts.at(-2));
        break;
      case "grants":
        data = await api.createGrant(JSON.parse(options.body));
        break;
      case "secret":
        data = await api.getSecretWithGrant(parts.at(-2), options.headers?.["X-LAPS-Grant"]);
        break;
      default:
        throw Error("Beklenmeyen test isteği: " + route);
    }
    return { ok: true, status, json: async () => data };
  }
  const env = {
    console,
    fetch: fetchFixture,
    alert: (m) => state.alerts.push(m),
    confirm: () => true,
    self: {},
    window: { ...dom },
    document: dom,
    navigator: {
      clipboard: {
        async writeText(v) {
          state.copies.push(v);
        },
      },
    },
    Date: class extends Date {
      static now() {
        return now;
      }
    },
    setTimeout: (f) => {
      const obj = { f };
      timers.add(obj);
      return obj;
    },
    setInterval: (f, ms) => {
      const obj = { f, ms };
      timers.add(obj);
      return obj;
    },
    clearTimeout: (h) => timers.delete(h),
    clearInterval: (h) => timers.delete(h),
  };
  vm.runInNewContext(source, env);
  const factories = Object.assign({}, ...env.self.webpackChunk_N_E.map((entry) => entry[1]));
  const libraryCache = new Map();
  function load(id) {
    if (id === 7876) return { jsx, jsxs: jsx };
    if (id === 4232) return fakeReact;
    if (libraryCache.has(id)) return libraryCache.get(id);
    if (!factories[id]) return new Proxy({}, { get: (_, key) => String(id) + "." + String(key) });
    const module = { exports: {} };
    libraryCache.set(id, module.exports);
    factories[id](module, module.exports, load);
    return module.exports;
  }
  load.r = () => {};
  load.d = (exports, properties) => {
    for (const [key, get] of Object.entries(properties))
      Object.defineProperty(exports, key, { get });
  };
  const entry = Object.entries(factories).find(([, factory]) =>
    factory.toString().includes('"/modules/policy/laps"'),
  );
  assert(entry, "LAPS sayfası kaydı bulunamadı");
  load(entry[0]);
  const route = env.window.__NEXT_P.find(([route]) => route === "/modules/policy/laps");
  assert(route, "LAPS sayfası yüklenemedi");
  view = route[1]().default();
  const clientsTab = nodes().find((n) => n.key === "clients");
  assert(clientsTab, "İstemciler sekmesi bulunamadı");
  const A = clientsTab.props.children.type;
  cursor = 0;
  slots = [];
  callbacks = [];
  function render() {
    assert(!disposed);
    cursor = 0;
    callbacks = [];
    view = A({ policies: [], refreshPolicies() {} });
    for (const cb of callbacks) cb();
    return view;
  }
  function nodes() {
    const result = [];
    function walk(one) {
      if (Array.isArray(one)) return one.forEach(walk);
      if (!one?.props) return;
      result.push(one);
      walk(one.props.children);
    }
    walk(view);
    return result;
  }
  function find(match, idx = 0) {
    const res = nodes().filter(match)[idx];
    assert(res, "UI control absent");
    return res;
  }
  const button = (text, idx = 0) =>
    find(
      (n) =>
        typeof n.props.children === "string" &&
        n.props.children.toLocaleLowerCase("tr") === text.toLocaleLowerCase("tr") &&
        typeof n.props.onPress === "function",
      idx,
    );
  async function open(client = 0) {
    button("Parolayı Göster", client).props.onPress();
    render();
    find((n) => n.props.label === "Gerekçe *").props.onChange({
      target: { value: "fixture reason" },
    });
    render();
  }
  async function approve() {
    await button("Onayla ve Göster").props.onPress();
    render();
  }
  async function mount() {
    render();
    await pause();
    render();
  }
  function detail(idx) {
    find(
      (n) => typeof n.props.onClick === "function" && n.props.className?.includes("cursor-pointer"),
      idx,
    ).props.onClick({ target: { tagName: "DIV" } });
    render();
  }
  async function detailReady(idx = 0) {
    detail(idx);
    await pause();
    render();
  }
  return {
    state,
    document: dom,
    navigator: env.navigator,
    calls,
    open,
    approve,
    mount,
    detailReady,
    async poll(ms) {
      const timer = [...timers].find((t) => t.ms === ms);
      assert(timer, "Durum sorgulaması için beklenen zamanlayıcı yok");
      timer.f();
      await pause();
      render();
    },
    render,
    find,
    button,
    nodes,
    tick(ms, run = true) {
      now += ms;
      if (run) {
        for (const h of [...timers]) h.f();
        render();
      }
    },
    close() {
      for (const s of slots) if (typeof s?.cleanup === "function") s.cleanup();
      disposed = true;
    },
  };
}
async function timerTest() {
  const h = harness();
  await h.mount();
  await h.open();
  await h.approve();
  assert.equal(
    h.find((n) => n.props["aria-label"] === "Parola alanı").props.value,
    secret.password,
  );
  const staleCopy = h.button("Kopyala").props.onPress;
  await staleCopy();
  assert.deepEqual(h.state.copies, [secret.password]);
  h.tick(2001, false);
  await staleCopy();
  assert.equal(h.state.copies.length, 1);
  h.tick(0);
  assert(
    !h.nodes().some((n) => n.props.value === secret.password || n.props.children === "Kopyala"),
  );
  h.close();
}
async function hideTest() {
  const h = harness();
  await h.mount();
  await h.open();
  await h.approve();
  h.find(
    (n) => Array.isArray(n.props.children) && n.props.children[0] === "Gizle (",
  ).props.onPress();
  h.render();
  assert(
    !h.nodes().some((n) => n.props.value === secret.password || n.props.children === "Kopyala"),
  );
  h.close();
}
async function staleTest() {
  const h = harness();
  await h.mount();
  await h.open();
  let done;
  h.state.fetchSecret = () => new Promise((resolve) => (done = resolve));
  const pending = h.button("Onayla ve Göster").props.onPress();
  await pause();
  await h.detailReady(1);
  done({ ...secret });
  await pending;
  h.render();
  assert(!h.nodes().some((n) => n.props.value === secret.password));
  h.close();
}
async function grantTest() {
  const h = harness();
  await h.mount();
  await h.detailReady();
  h.button("Göster", 1).props.onPress();
  h.render();
  assert.equal(h.state.secretCalls.length, 0);
  h.find((n) => n.props.label === "Gerekçe *").props.onChange({
    target: { value: "fixture reason" },
  });
  h.render();
  await h.approve();
  assert.deepEqual(h.state.grants, [alice.uuid]);
  assert.deepEqual(h.state.secretCalls, [alice.uuid]);
  assert.equal(h.state.alerts.length, 1);
  assert(!h.nodes().some((n) => n.props.value === secret.password));
  h.close();
}
async function remountTest() {
  const h = harness();
  await h.mount();
  await h.open(0);
  await h.approve();
  const oldCopy = h.button("Kopyala").props.onPress;
  await h.open(1);
  await h.approve();
  await oldCopy();
  assert.equal(h.state.copies.length, 0);
  h.close();
}
async function transportTest() {
  const h = harness();
  await h.mount();
  await h.open();
  await h.approve();
  const grant = h.calls.find((entry) => entry.url.endsWith("/grants/"));
  const secret = h.calls.find((entry) => entry.url.includes("/secret/"));
  assert.equal(secret.options.headers["X-LAPS-Grant"], "fixture-grant");
  assert(!secret.url.includes("fixture-grant"));
  assert.equal(secret.options.cache, "no-store");
  assert.equal(grant.options.cache, "no-store");
  h.close();
}
test("Görüntüleme süresi dolduğunda parola ve kopyalama kaldırılır", timerTest);
test("Gizlenen parola yeniden onay almadan gösterilmez", hideTest);
test("İstemci değiştiğinde önceki isteğin yanıtı gösterilmez", staleTest);
test("Hesap seçimi izin gerektirir ve dönen hesapla eşleşir", grantTest);
test("Eski kopyalama işlemi başka bir istemcinin oturumunda kullanılamaz", remountTest);
test("Tek kullanımlık izin yalnızca başlıkta taşınır ve yanıt önbelleğe alınmaz", transportTest);

test("Geçmiş seçilen istemciye açılır ve geciken yanıt diğer istemcinin kayıtlarını değiştirmez", async () => {
  const h = harness();
  await h.mount();
  const pending = new Map();
  h.state.fetchHistory = (id) =>
    new Promise((resolve) => {
      assert(!pending.has(id), "Aynı seçim için ikinci kez geçmiş istendi");
      pending.set(id, resolve);
    });
  function select(index, client) {
    h.button("Geçmiş", index).props.onPress();
    h.render();
    return h.find((node) => node.props.title === "İstemci bilgileri · " + client.hostname);
  }
  const hasText = (text) => h.nodes().some((node) => node.props.children === text);
  const first = select(0, alice);
  assert(hasText("Parola geçmişi yükleniyor…"));
  first.props.onClose();
  h.render();
  select(1, bob);
  assert(hasText("Parola geçmişi yükleniyor…"));
  assert.deepEqual([...pending.keys()], [alice.uuid, bob.uuid]);
  const record = (name) => ({
    account_name: name,
    version: 1,
    rotated_at: "2025-01-20T12:00:00Z",
  });
  pending.get(bob.uuid)([record("deneme-b")]);
  await pause();
  h.render();
  assert(hasText("deneme-b"));
  pending.get(alice.uuid)([record("deneme-a")]);
  await pause();
  h.render();
  assert(hasText("deneme-b"));
  assert(!hasText("deneme-a"));
  assert.deepEqual(h.state.grants, []);
  assert.deepEqual(h.state.secretCalls, []);
  h.close();
});

const hasText = (h, text) => h.nodes().some((node) => node.props.children === text);

test("İlk parola ajan tarafından onaylanana kadar gösterilmez; istek ve sonuç ayrı görünür", async () => {
  const h = harness();
  h.state.clients[0].has_secret = false;
  await h.mount();
  assert(h.button("Parolayı göster").props.isDisabled);
  assert(hasText(h, "Ajan tarafından doğrulanmış parola yok."));
  await h.button("Parolayı yenile").props.onPress();
  h.render();
  assert.deepEqual(h.state.rotations, [alice.uuid]);
  assert(hasText(h, "Yenileme isteği kabul edildi."));
  assert(hasText(h, "Yenileme bekleniyor. Ajanın sonucu henüz gelmedi."));
  assert(h.button("Parolayı yenile").props.isDisabled);
  assert(h.button("Parolayı göster").props.isDisabled);
  Object.assign(h.state.clients[0], {
    rotation_status: "completed",
    has_secret: true,
  });
  await h.poll(3000);
  assert(hasText(h, "Parola yenilendi ve ajan tarafından doğrulandı."));
  assert.equal(h.button("Parolayı göster").props.isDisabled, false);
  assert.deepEqual(h.state.grants, []);
  assert.deepEqual(h.state.secretCalls, []);
  await h.open();
  await h.approve();
  assert.deepEqual(h.state.secretCalls, [alice.uuid]);
  h.close();
});

test("Başka oturumun başlattığı yenileme görünür ve açık parola gizlenir", async () => {
  const h = harness();
  await h.mount();
  await h.open();
  await h.approve();
  const copy = h.button("Kopyala").props.onPress;
  h.state.clients[0].rotation_status = "pending";
  await h.poll(15000);
  assert(hasText(h, "Yenileme bekleniyor. Ajanın sonucu henüz gelmedi."));
  assert(!h.nodes().some((node) => node.props.value === secret.password));
  await copy();
  assert.equal(h.state.copies.length, 0);
  Object.assign(h.state.clients[0], {
    rotation_status: "failed",
    rotation_error: "Yerel hesap kullanımda değil.",
  });
  await h.poll(3000);
  assert(hasText(h, "Yenileme başarısız. Yerel hesap kullanımda değil."));
  assert.equal(h.button("Parolayı göster").props.isDisabled, false);
  assert.equal(h.state.secretCalls.length, 1);
  h.close();
});

test("Açık ayrıntıda yenilemenin sonucu güncellenir, istemci değişince diğer hesabı etkilemez", async () => {
  const h = harness();
  h.state.clients[0].has_secret = false;
  await h.mount();
  await h.detailReady();
  const status = "Yenileme bekleniyor. Ajanın sonucu henüz gelmedi.";
  await h.button("Parolayı yenile", 2).props.onPress();
  h.render();
  assert(h.nodes().some((node) => node.props.role === "status" && node.props.children === status));
  assert.equal(h.button("Göster").props.isDisabled, true);
  Object.assign(h.state.clients[0], {
    rotation_status: "failed",
    rotation_error: "Hesap doğrulanamadı.",
  });
  await h.poll(3000);
  assert(
    h
      .nodes()
      .some(
        (node) =>
          node.props.role === "status" &&
          node.props.children === "Yenileme başarısız. Hesap doğrulanamadı.",
      ),
  );
  assert.equal(h.button("Göster").props.isDisabled, true);
  await h.detailReady(1);
  assert.equal(h.button("Göster").props.isDisabled, false);
  assert.deepEqual(h.state.secretCalls, []);
  h.close();
});

test("Sıraya kısmen alınan toplu yenilemede başarılı ve hatalı istemciler ayrılır", async () => {
  const h = harness();
  await h.mount();
  for (const client of [alice, bob]) {
    h.find((n) => n.props["aria-label"] === "seç " + client.hostname).props.onValueChange(true);
    h.render();
  }
  h.state.respond = (parts, options) => {
    if (parts.at(-1) === "bulk-rotate") {
      assert.deepEqual(JSON.parse(options.body).keys, [alice.uuid, bob.uuid]);
      return {
        ok: false,
        status: 400,
        json: async () => ({
          ok: false,
          errors: [{ key: bob.uuid, error: "İstemci kayıtlı değil." }],
        }),
      };
    }
  };
  await h.find((n) => n.props["aria-label"] === "Seçilen parolaları yenile").props.onPress();
  h.render();
  assert(
    hasText(h, "1 istemci için yenileme isteği kabul edildi. İstemci B: İstemci kayıtlı değil."),
  );
  assert(h.button("Parolayı yenile", 0).props.isDisabled);
  assert.equal(h.button("Parolayı yenile", 1).props.isDisabled, false);
  assert.deepEqual(h.state.secretCalls, []);
  h.close();
});

test("Gösterme hatasında servis açıklaması korunur; yeni izin olmadan eski parola gösterilmez", async () => {
  const h = harness();
  await h.mount();
  await h.open();
  await h.approve();
  assert(h.nodes().some((node) => node.props.value === secret.password));
  h.state.respond = (parts) =>
    parts.at(-1) === "secret" && {
      ok: false,
      status: 404,
      json: async () => ({
        detail: "Ajan tarafından onaylanmış parola yok. Ajan sonucunu bekleyin.",
      }),
    };
  await h.open();
  await h.approve();
  assert(h.state.alerts.includes("Ajan tarafından onaylanmış parola yok. Ajan sonucunu bekleyin."));
  assert(!h.nodes().some((node) => node.props.value === secret.password));
  h.close();
});

test("Sayfa bekleyen bir görevle açıldığında yalnız durumu sorgular", async () => {
  const h = harness();
  Object.assign(h.state.clients[0], {
    has_secret: false,
    rotation_status: "pending",
  });
  await h.mount();
  assert(h.button("Parolayı göster").props.isDisabled);
  assert(h.button("Parolayı yenile").props.isDisabled);
  Object.assign(h.state.clients[0], {
    has_secret: true,
    rotation_status: "completed",
  });
  await h.poll(3000);
  assert.equal(h.button("Parolayı göster").props.isDisabled, false);
  assert.deepEqual(h.state.rotations, []);
  assert.deepEqual(h.state.secretCalls, []);
  h.close();
});

test("Hedef hesap tanımlı değilse ayrıntı varsayılan bir hesap veya işlem sunmaz", async () => {
  const h = harness();
  h.state.respond = (parts) =>
    parts.at(-1) === "accounts" && {
      ok: true,
      status: 200,
      json: async () => [],
    };
  await h.mount();
  await h.detailReady();
  assert(hasText(h, "Yönetilecek hesap belirlenmedi. Bu istemciye bir LAPS politikası atayın."));
  assert(!hasText(h, "Administrator"));
  assert(!hasText(h, "Göster"));
  assert.deepEqual(h.state.rotations, []);
  assert.deepEqual(h.state.secretCalls, []);
  h.close();
});

test("HTTP üzerinden parola yalnız geçerli gösterim sırasında kopyalanır", async () => {
  const h = harness();
  delete h.navigator.clipboard;
  await h.mount();
  await h.open();
  await h.approve();
  const input = h.find((n) => n.props["aria-label"] === "Parola alanı");
  const events = [];
  input.props.ref.current = {
    selectionStart: 2,
    selectionEnd: 2,
    focus() {
      events.push("focus");
    },
    select() {
      events.push("select");
    },
    setSelectionRange(start, end) {
      events.push([start, end]);
    },
  };
  h.document.activeElement = {
    focus() {
      events.push("restore");
    },
  };
  h.document.execCommand = (command) => {
    assert.equal(command, "copy");
    h.state.copies.push(input.props.value);
    return true;
  };
  const copy = h.button("Kopyala").props.onPress;
  await copy();
  assert.deepEqual(events, ["focus", "select", [2, 2], "restore"]);
  h.tick(2001, false);
  await copy();
  assert.deepEqual(h.state.copies, [secret.password]);
  assert.deepEqual(h.state.alerts, []);
  h.close();
});

test("Filtre dışındaki istemci toplu yenilemeye eklenmez", async () => {
  const h = harness();
  await h.mount();
  for (const item of [alice, bob]) {
    h.find((n) => n.props["aria-label"] === "seç " + item.hostname).props.onValueChange(true);
    h.render();
  }
  h.find((n) => n.props.label === "İstemci ara").props.onChange({ target: { value: alice.uuid } });
  h.render();
  await h.find((n) => n.props["aria-label"] === "Seçilen parolaları yenile").props.onPress();
  h.render();
  assert.deepEqual(h.state.bulkRotations, [[alice.uuid]]);
  h.close();
});

test("Başarılı yenileme tekrar denenecekler arasından çıkar", async () => {
  const h = harness();
  await h.mount();
  for (const item of [alice, bob]) {
    h.find((n) => n.props["aria-label"] === "seç " + item.hostname).props.onValueChange(true);
    h.render();
  }
  h.state.respond = (parts) => {
    if (parts.at(-1) === "bulk-rotate")
      return {
        ok: false,
        status: 400,
        json: async () => ({
          ok: false,
          errors: [{ key: bob.uuid, error: "İstemci ulaşılamıyor." }],
        }),
      };
  };
  await h.find((n) => n.props["aria-label"] === "Seçilen parolaları yenile").props.onPress();
  h.render();
  assert.equal(
    h.find((n) => n.props["aria-label"] === "seç " + alice.hostname).props.isSelected,
    false,
  );
  assert.equal(
    h.find((n) => n.props["aria-label"] === "seç " + bob.hostname).props.isSelected,
    true,
  );
  h.close();
});

test("Eksik toplu yanıt bir onay olarak gösterilmez", async () => {
  const h = harness();
  await h.mount();
  h.find((n) => n.props["aria-label"] === "seç " + alice.hostname).props.onValueChange(true);
  h.render();
  h.state.respond = (parts) => {
    if (parts.at(-1) === "bulk-rotate")
      return { ok: true, status: 200, json: async () => ({ ok: false, errors: [] }) };
  };
  await h.find((n) => n.props["aria-label"] === "Seçilen parolaları yenile").props.onPress();
  h.render();
  assert.equal(h.button("Parolayı yenile").props.isDisabled, false);
  assert(hasText(h, "Yenileme isteği doğrulanamadı. İstemci durumunu kontrol edin."));
  h.close();
});

test("Farklı istemci adına gelen sonuç ve beklenmeyen görüntüleme süresi reddedilir", async () => {
  for (const changed of [{ client_uuid: bob.uuid }, { view_ttl_seconds: 400 }]) {
    const h = harness();
    await h.mount();
    h.state.fetchSecret = async () => ({ ...secret, ...changed });
    await h.open();
    await h.approve();
    assert(!h.nodes().some((n) => n.props.value === secret.password));
    assert.equal(h.state.alerts.length, 1);
    h.close();
  }
});

test("Türkçe karakterli istemci adı sade harflerle aranabilir", async () => {
  const h = harness();
  h.state.clients[0].hostname = "Gölbaşı İstemcisi";
  await h.mount();
  h.find((n) => n.props.label === "İstemci ara").props.onChange({ target: { value: "golbasi" } });
  h.render();
  assert(h.nodes().some((n) => n.props.children === "Gölbaşı İstemcisi"));
  h.close();
});
