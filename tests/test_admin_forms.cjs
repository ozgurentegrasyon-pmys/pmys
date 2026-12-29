const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

const pages = join(__dirname, "../main/web/out/_next/static/chunks/pages");

function component(name, method, context = {}) {
  const file = readdirSync(pages).find(
    (value) => value.startsWith(name + "-") && value.endsWith(".js"),
  );
  const script = readFileSync(join(pages, file), "utf8");
  const start = script.indexOf("      function " + method + "(");
  const end = script.indexOf("\n      }", start);
  assert.ok(start >= 0 && end > start, method);
  return runInNewContext("(" + script.slice(start, end + 8) + ")", context);
}

test("Ayar araması ve geri/ileri geçişlerinde taslaktan vazgeçme onayı korunur", () => {
  const window = new EventTarget();
  const location = new URL("https://pmys.test/settings/");
  const currentEntry = { index: 4 };
  const moves = [];
  const history = { state: {}, go: (delta) => moves.push(delta) };
  let back;
  const router = {
    beforePopState: (value) => {
      back = value;
    },
  };
  window.navigation = { currentEntry };
  window.confirm = () => false;
  const guard = component("_app", "protectHistory", {
    window,
    location,
    history,
    document: new EventTarget(),
    URL,
    clearTimeout,
    setTimeout,
    require: () => ({ default: router }),
  });
  const cleanup = guard("Kaydedilsin mi?");
  const search = () =>
    window.dispatchEvent(
      new CustomEvent("pmys-before-route", {
        cancelable: true,
        detail: { url: "/tasks/" },
      }),
    );
  assert.equal(search(), false);
  for (const delta of [-1, 1]) {
    location.pathname = "/tasks/";
    currentEntry.index += delta;
    assert.equal(back(), false);
    assert.equal(moves.at(-1), -delta);
    location.pathname = "/settings/";
    currentEntry.index -= delta;
    assert.equal(back(), false);
  }
  cleanup();
  assert.equal(search(), true);
  assert.equal(back(), true);
});

test("Geçersiz seçenekler ayar formu açılmadan reddedilir", () => {
  const check = component("settings", "checkDocument");
  const field = { key: "zone", type: "select", label: "Bölge", options: [null] };
  const doc = { revision: 1, groups: [{ key: "server", label: "Sunucu", fields: [field] }] };
  assert.throws(() => check(doc), /Ayarlar okunamadı/);
  field.options = [{ value: "local", label: "Yerel" }];
  check(doc);
});

test("Bozuk kurulum kaydı durum kutusuna aktarılmaz", () => {
  const check = component("install", "validJob");
  const record = { id: "job", status: "failed" };
  assert.equal(check({ ...record, error: {} }), false);
  assert.equal(check({ ...record, log: [] }), false);
  assert.equal(check({ ...record, error: "Bağlantı kesildi" }), true);
});
