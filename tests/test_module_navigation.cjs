const { strict: assert } = require("node:assert");
const { readFileSync, readdirSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");
const web = path.join(__dirname, "../main/web/out");
const pages = path.join(web, "_next/static/chunks/pages");
const shell = readdirSync(pages).find((name) => /^_app-[a-f0-9]+\.js$/.test(name));
const host = { URLSearchParams, self: { webpackChunk_N_E: [] } };
vm.runInNewContext(readFileSync(path.join(pages, shell), "utf8"), host);
const factories = host.self.webpackChunk_N_E.flatMap((chunk) => Object.values(chunk[1]));
const factory = factories.find((fn) => /function ModuleNavigation\(/.test(fn.toString()));
assert.ok(factory, "Ortak modül gezintisi bulunmalı");
const React = {
  useMemo: (create) => create(),
  useCallback: (callback) => callback,
  useRef: (current) => ({ current }),
  useState: (initial) => [typeof initial === "function" ? initial() : initial, () => {}],
  useEffect: () => {},
  createElement: (type, props, ...children) => ({
    type,
    props: props || {},
    children: children.flat(),
  }),
};
let activeRoute;
const imports = (id) => {
  if (id === 4232) return React;
  if (id === 8230) return "link";
  if (id === 9099) return { useRouter: () => activeRoute };
  throw Error("Beklenmeyen bağımlılık " + id);
};
imports.n = (value) => () => value;
imports.d = (target, defs) => {
  for (const [name, getter] of Object.entries(defs))
    Object.defineProperty(target, name, { get: getter });
};
const api = {};
factory({}, api, imports);
const symbols = new Set(
  [...readFileSync(path.join(web, "ui/ikonlar.svg"), "utf8").matchAll(/<symbol id="([^"]+)"/g)].map(
    (match) => match[1],
  ),
);
function find(node, match, output = []) {
  if (node && typeof node === "object") {
    if (match(node)) output.push(node);
    for (const child of node.children) find(child, match, output);
  }
  return output;
}
function routeInfo(href) {
  const address = new URL(href, "https://pmys.test");
  return {
    pathname: address.pathname,
    query: Object.fromEntries(address.searchParams),
  };
}
const nativeScreens = {
  ai: ["", "clients", "ai-center", "users", "policies", "logs"],
  policy: ["", "clients", "policies", "users", "ldap", "laps", "logs"],
};
const embeddedGroups = {
  aeks: [
    ["Genel görünüm", [""]],
    ["Cihazlar", ["cihazlar", "tum-cihazlar", "cevrimici", "kimliksiz", "istatistikler"]],
    ["Erişim", ["onay", "izinler"]],
    ["Ağ keşfi", ["ag-kesfi"]],
    ["Güvenlik", ["tehditler", "sorgular", "butunluk", "oneriler"]],
    ["Kayıtlar", ["gunlukler", "bildirimler"]],
    ["Ayarlar", ["ayarlar", "bilgi"]],
  ],
  compliance: [
    ["Genel görünüm", [""]],
    ["Ajanlar", ["ajanlar", "isleyis"]],
    ["Canlı izleme", ["canli-izleme"]],
    ["Bulgular", ["kvkk", "rekabet"]],
    ["Bütünlük", ["butunluk"]],
    ["Kayıtlar", ["gunlukler", "bildirimler"]],
  ],
};

function screenByKey(id, key) {
  const screen = api.modules[id].screens.find((item) => item.key === key);
  assert.ok(screen, id + "/" + key);
  return screen;
}

function expectedGroups(id) {
  return embeddedGroups[id] || nativeScreens[id].map((key) => [screenByKey(id, key).label, [key]]);
}

function screenHref(id, screen) {
  const base = "/modules/" + id + "/";
  if (!screen.key) return base;
  return api.modules[id].embedded
    ? base + "?ekran=" + encodeURIComponent(screen.key)
    : base + screen.path + "/";
}

function visibleLabel(node) {
  if (typeof node === "string") return node;
  if (!node?.children || node.props["aria-hidden"] || node.type === api.Icon) return "";
  return node.children.map(visibleLabel).join("").trim();
}

function hasClass(node, name) {
  return node.props.className?.split(/\s+/).includes(name);
}

function isLink(node) {
  return node.type === "link" || node.type === "a";
}

function assertCurrent(links, href, states) {
  const marked = links.filter((node) => {
    const current = node.props["aria-current"];
    return current && current !== "false";
  });
  assert.equal(marked.length, 1, "Gezintide tek etkin bağlantı bulunmalı");
  assert.ok(states.includes(marked[0].props["aria-current"]));
  assert.equal(marked[0].props.href, href);
}

function assertNavigation(id, router, selected) {
  const groups = expectedGroups(id);
  const menu = api.ModuleNavigation({ id, router });
  assert.equal(find(menu, (node) => ["select", "option"].includes(node.type)).length, 0);
  const tabs = find(menu, (node) => hasClass(node, "pm-nav-link"));
  assert.equal(tabs.length, groups.length);
  const tabHref = (keys) => screenHref(id, screenByKey(id, keys[0]));
  groups.forEach(([label, keys], index) => {
    assert.ok(isLink(tabs[index]));
    assert.equal(visibleLabel(tabs[index]), label);
    assert.equal(tabs[index].props.href, tabHref(keys));
  });

  const [, keys] = groups.find(([, keys]) => keys.includes(selected.key));
  assertCurrent(tabs, tabHref(keys), ["page", "location"]);
  const section = api.SectionNavigation({ id, screen: selected });
  if (keys.length === 1) {
    assert.equal(section, null, "Tek ekranlı grupta alt gezinme bulunmamalı");
    return;
  }

  assert.equal(section.type, "nav");
  assert.ok(hasClass(section, "pm-section-links"));
  const links = find(section, isLink);
  assert.equal(links.length, keys.length);
  keys.forEach((key, index) => {
    const screen = screenByKey(id, key);
    assert.equal(visibleLabel(links[index]), screen.shortLabel || screen.label);
    assert.equal(links[index].props.href, screenHref(id, screen));
  });
  assertCurrent(links, screenHref(id, selected), ["page"]);
}

function assertOverviewCards(id, groups) {
  const cards = find(api.OverviewTools({ id }), isLink);
  const expected = new Map(
    groups.slice(1).map(([label, keys]) => [screenHref(id, screenByKey(id, keys[0])), label]),
  );
  assert.equal(cards.length, expected.size);
  for (const card of cards) {
    const href = card.props.href;
    assert.ok(expected.has(href), href);
    const headings = find(card, (node) => node.type === "h3");
    assert.equal(headings.length, 1);
    assert.equal(visibleLabel(headings[0]), expected.get(href));
    expected.delete(href);
  }
  assert.equal(expected.size, 0);
}

test("Uyumluluk raporu ve günlük filtreleri geçmişteki adresle geri yüklenir", () => {
  const history = [
    ["ekran=canli-izleme", "canli-izleme", ""],
    ["ekran=kvkk&id=ofis%2F3%26a", "kvkk", "reports/?id=ofis%2F3%26a"],
    ["ekran=gunlukler&page=2", "gunlukler", "logs/?page=2"],
  ];
  const backward = history.slice(0, -1).reverse();
  const forward = history.slice(1);
  const otherFilters = [
    ["ekran=gunlukler&page=-2", "gunlukler", "logs/"],
    ["ekran=ajanlar&id=ofis", "ajanlar", "clients/"],
  ];
  for (const [query, key, framePath] of [...history, ...backward, ...forward, ...otherFilters]) {
    activeRoute = routeInfo("/modules/compliance/?" + query);
    const screen = api.currentScreen("compliance", activeRoute);
    assert.equal(screen.key, key);
    assertNavigation("compliance", activeRoute, screen);
    const workspace = api.EmbeddedWorkspace({ id: "compliance", screen });
    const frames = find(workspace.type(workspace.props), (node) => node.type === "iframe");
    assert.equal(frames.length, 1);
    assert.equal(frames[0].props.src, "/apps/compliance/" + framePath);
  }
});

for (const id of [...Object.keys(nativeScreens), ...Object.keys(embeddedGroups)]) {
  test(id + " ekranlarında üst sekmeler, alt bağlantılar ve kartlar doğru adresi açar", () => {
    const definition = api.modules[id];
    const groups = expectedGroups(id);
    const keys = groups.flatMap(([, keys]) => keys);
    assert.equal(new Set(keys).size, keys.length);
    assert.deepEqual(
      Array.from(definition.screens, (screen) => screen.key).sort(),
      [...keys].sort(),
    );
    assert.ok(symbols.has(definition.icon));
    for (const selected of definition.screens) {
      assert.ok(symbols.has(selected.icon), selected.icon);
      const router = routeInfo(screenHref(id, selected));
      assert.equal(api.currentScreen(id, router).key, selected.key);
      assertNavigation(id, router, selected);
    }
    const unknown = routeInfo("/modules/" + id + "/bilinmeyen/?ekran=bilinmeyen");
    const fallback = api.currentScreen(id, unknown);
    assert.equal(fallback.key, "");
    assertNavigation(id, unknown, fallback);
    assertOverviewCards(id, groups);
  });
}

test("Desteklenmeyen politika yalnız önceki atamanın sahibinde kalır", () => {
  const rules = [
    { id: 11, agent_supported: false },
    { id: 12, agent_supported: false },
    { id: 13, agent_supported: true },
    { id: 14 },
  ];
  const owners = [new Set(["11"]), new Set()];
  const wanted = (chosen, existing) =>
    chosen.filter((rule) => api.canAssignPolicy(rule, existing)).map((rule) => rule.id);
  assert.deepEqual(wanted(rules, owners[0]), [11, 13, 14]);
  assert.deepEqual(wanted(rules, owners[1]), [13, 14]);
  assert.deepEqual(wanted(rules.slice(1), owners[0]), [13, 14]);
});

test("Modül yüklenirken ve sayfa değiştiğinde dışarı tıklayınca menü kapanır", () => {
  const source = readFileSync(path.join(pages, shell), "utf8");
  const start = source.indexOf("function bindHeaderMenus(");
  const end = source.indexOf("\n      function ", start + 1);
  const document = new EventTarget();
  const window = new EventTarget();
  const frame = { contentDocument: new EventTarget() };
  document.querySelector = () => frame;
  const menu = { open: false, contains: (target) => target === document };
  const header = {
    contains: menu.contains,
    querySelector: () => ({ getAttribute: () => "false" }),
    querySelectorAll: () => (menu.open ? [menu] : []),
  };
  const bind = vm.runInNewContext("(" + source.slice(start, end) + ")", { document, window });
  const cleanup = bind(header, () => {});
  const previous = frame.contentDocument;
  frame.contentDocument = new EventTarget();
  document.dispatchEvent(new Event("click"));
  menu.open = true;
  previous.dispatchEvent(new Event("click"));
  assert.ok(menu.open);
  frame.contentDocument.dispatchEvent(new Event("click"));
  assert.equal(menu.open, false);
  const next = new EventTarget();
  frame.contentDocument = next;
  window.dispatchEvent(new Event("blur"));
  menu.open = true;
  next.dispatchEvent(new Event("click"));
  assert.equal(menu.open, false);
  cleanup();
  menu.open = true;
  next.dispatchEvent(new Event("click"));
  assert.ok(menu.open);
});

test("Modül hatasında yeniden deneme aynı adresi açar, yetki hatasında içeriği gizler", () => {
  activeRoute = routeInfo("/modules/compliance/?ekran=gunlukler&page=3");
  const screen = api.currentScreen("compliance", activeRoute);
  const workspace = api.EmbeddedWorkspace({ id: "compliance", screen });
  const useState = React.useState;
  const state = [];
  let index;
  React.useState = (initial) => {
    const key = index++;
    if (!(key in state)) state[key] = initial;
    return [
      state[key],
      (next) => {
        state[key] = typeof next === "function" ? next(state[key]) : next;
      },
    ];
  };
  const render = () => {
    index = 0;
    return workspace.type(workspace.props);
  };
  const load = (frame, responseStatus) => {
    const performance = { getEntriesByType: () => [{ responseStatus }] };
    frame.props.onLoad({ currentTarget: { contentDocument: { defaultView: { performance } } } });
  };
  try {
    const isFrame = (node) => node.type === "iframe";
    const isRetry = (node) => node.type === "button" && node.children.includes("Yeniden dene");
    const initial = find(render(), isFrame)[0];
    load(initial, 503);
    const failed = render();
    assert.equal(find(failed, isFrame).length, 0);
    assert.equal(find(failed, (node) => node.props.role === "alert").length, 1);
    find(failed, isRetry)[0].props.onClick();
    const second = find(render(), isFrame)[0];
    assert.notEqual(second.props.key, initial.props.key);
    assert.equal(second.props.src, "/apps/compliance/logs/?page=3");
    load(second, 403);
    const denied = render();
    assert.equal(find(denied, isFrame).length, 0);
    assert.equal(find(denied, isRetry).length, 0);
    assert.equal(
      find(denied, (node) => node.children.includes("Bu sayfayı görüntüleme yetkiniz yok.")).length,
      1,
    );
  } finally {
    React.useState = useState;
  }
});

for (const id of ["aeks", "compliance"]) {
  test(id + " alt sayfaları başlıktan yönetilir, içerik ikinci bir karta alınmaz", () => {
    const dir = path.join(pages, "modules");
    const file = readdirSync(dir).find((name) => name.startsWith(id + "-") && name.endsWith(".js"));
    const context = { self: { webpackChunk_N_E: [] } };
    vm.runInNewContext(readFileSync(path.join(dir, file), "utf8"), context);
    const page = Object.values(context.self.webpackChunk_N_E[0][1]).find((fn) =>
      fn.toString().includes("moduleUi.currentScreen"),
    );
    const jsx = (type, { children, ...props }) => React.createElement(type, props, children);
    const load = (key) => {
      if (key === 81011) return api;
      if (key === 7876) return { jsx, jsxs: jsx };
      return imports(key);
    };
    Object.assign(load, { n: imports.n, d: imports.d, r() {} });
    const exports = {};
    page({}, exports, load);
    for (const screen of api.modules[id].screens.filter((item) => item.key)) {
      activeRoute = routeInfo(screenHref(id, screen));
      const tree = exports.default();
      const [heading] = find(tree, (node) => node.type === "header");
      const [nav] = find(heading, (node) => node.type === api.SectionNavigation);
      assert.equal(nav.props.screen, screen);
      const workspace = api.EmbeddedWorkspace({ id, screen });
      const body = workspace.type(workspace.props);
      assert.equal(find(body, (node) => node.type === api.SectionNavigation).length, 0);
      assert.equal(hasClass(body, "pm-card"), false);
    }
  });
}

test("Dar ekranda kısalan sekmeler tam erişilebilir adlarını korur", () => {
  for (const id of ["ai", "policy", "aeks", "compliance"]) {
    const menu = api.ModuleNavigation({ id, router: routeInfo("/modules/" + id + "/") });
    const groups = expectedGroups(id);
    const tabs = find(menu, (node) => hasClass(node, "pm-nav-link"));
    assert.equal(tabs.length, groups.length);
    for (const [index, tab] of tabs.entries()) {
      const short = find(tab, (node) => hasClass(node, "pm-nav-compact"));
      if (short.length || index === 0) {
        assert.equal(short.length, 1);
        assert.equal(short[0].props["aria-hidden"], true);
        assert.equal(tab.props["aria-label"], groups[index][0]);
      }
    }
    const tools = find(menu, (node) => node.props.id === "pm-assistant-tools");
    assert.equal(tools.length, id === "ai" ? 1 : 0);
  }
});

test("Modül sekmelerinde klavye odağı ilk ve son bağlantıda durur", () => {
  const menu = api.ModuleNavigation({ id: "ai", router: routeInfo("/modules/ai/") });
  const [strip] = find(menu, (node) => hasClass(node, "pm-nav-tabs"));
  let current = 1;
  const links = strip.children.map((_, index) => ({
    focus: () => {
      current = index;
    },
  }));
  function press(key, shiftKey = false) {
    let handled = false;
    strip.props.onKeyDown({
      key,
      shiftKey,
      target: links[current],
      currentTarget: { querySelectorAll: () => links },
      preventDefault: () => {
        handled = true;
      },
    });
    return handled;
  }
  assert.equal(press("End"), true);
  assert.equal(current, links.length - 1);
  press("ArrowRight");
  assert.equal(current, links.length - 1);
  press("Home");
  press("ArrowLeft");
  assert.equal(current, 0);
  press("ArrowRight");
  assert.equal(current, 1);
  assert.equal(press("ArrowRight", true), false);
  assert.equal(press("Tab"), false);
  assert.equal(current, 1);
});

test("Görev ve günlük bağlantılarında soru işareti sonraki filtreleri silmez", () => {
  for (const [section, key, value] of [
    ["tasks", "status", "failed"],
    ["audit", "category", "session"],
  ]) {
    activeRoute = { asPath: `/${section}/?q=Ankara?Birim&${key}=${value}&days=7#tablo` };
    const { filters } = api.useHistoryPage("/api/" + section);
    assert.equal(filters.q, "Ankara?Birim");
    assert.equal(filters[key], value);
    assert.equal(filters.days, "7");
    activeRoute = { asPath: `/${section}/#tablo?days=30` };
    assert.equal(api.useHistoryPage("/api/" + section).filtered, false);
  }
});
