const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

const source = readFileSync(join(__dirname, "../main/web/out/ui/desktop.js"), "utf8");
const fire = (target, type, props) => target.dispatchEvent(Object.assign(new Event(type), props));

function desktop() {
  const timers = new Map();
  const window = new EventTarget();
  const location = new URL("https://pmys.invalid/api/vnc/console/d1");
  const messages = [],
    sockets = [],
    viewers = [],
    elements = {};
  const parent = { postMessage: (data) => messages.push(data.type) };
  const element = (id) =>
    (elements[id] ??= Object.assign(new EventTarget(), {
      style: {},
      dataset: {},
      querySelector: () => null,
      replaceChildren() {},
      classList: {
        toggle(key, value) {
          this[key] = value;
        },
      },
    }));
  class WebSocket extends EventTarget {
    static OPEN = 1;
    static CLOSING = 2;
    readyState = 1;
    sent = [];
    constructor() {
      super();
      sockets.push(this);
    }
    send(data) {
      this.sent.push(data);
    }
    receive(data) {
      this.onmessage({ data });
    }
    close() {
      this.readyState = 3;
    }
  }
  class RFB extends EventTarget {
    constructor() {
      super();
      viewers.push(this);
    }
    disconnect() {
      this.closed = true;
    }
    focus() {}
  }
  const command = (type, value, origin = location.origin) =>
    fire(window, "message", {
      source: parent,
      origin,
      data: { from: "pmys-console", type, value },
    });
  runInNewContext(source.replace(/^import RFB .*$/m, ""), {
    window,
    location,
    parent,
    URL,
    WebSocket,
    RFB,
    document: {
      cookie: "pmys_csrf=fixture",
      getElementById: element,
      documentElement: element("root"),
    },
    matchMedia: () => ({ matches: false }),
    setTimeout(fn, delay) {
      if (!delay) queueMicrotask(fn);
      else timers.set(fn, delay);
      return fn;
    },
    clearTimeout(fn) {
      timers.delete(fn);
    },
    setInterval() {},
    clearInterval() {},
  });
  return { sockets, viewers, messages, element, command, timers };
}

test("Kullanıcı onayından önce görüntü istenmez, yalnız izleme yetkisi değiştirilemez", () => {
  const {
    sockets: [socket],
    viewers,
    element,
    command,
    messages,
  } = desktop();
  fire(socket, "open");
  socket.receive("pending");
  assert.equal(element("screen").hidden, true);
  assert.equal(viewers.length, 0);
  assert.deepEqual(socket.sent, ["fixture"]);
  socket.receive("view_only");
  const [viewer] = viewers;
  assert.equal(viewer.viewOnly, true);
  assert.deepEqual(socket.sent, ["fixture", "start"]);
  fire(viewer, "connect");
  command("observe", false);
  assert.equal(viewer.viewOnly, true);
  assert.equal(messages.at(-1), "connected");
});

test("Tema ve görüntü ayarları yalnızca aynı kaynaktaki panelden alınır", () => {
  const {
    sockets: [socket],
    viewers,
    element,
    command,
  } = desktop();
  command("theme", "dark");
  assert.equal(element("root").classList.dark, true);
  command("theme", "light", "https://other.invalid");
  assert.equal(element("root").classList.dark, true);
  socket.receive("ready");
  const [viewer] = viewers;
  fire(viewer, "connect");
  const quality = () => [viewer.qualityLevel, viewer.compressionLevel];
  assert.deepEqual(quality(), [6, 2]);
  command("quality", "fast");
  assert.deepEqual(quality(), [3, 6]);
  command("quality", "sharp", "https://other.invalid");
  assert.deepEqual(quality(), [3, 6]);
  command("quality", "sharp");
  assert.deepEqual(quality(), [9, 1]);
  command("fit", false);
  assert.equal(viewer.scaleViewport, false);
  assert.equal(viewer.resizeSession, false);
  command("observe", true);
  assert.equal(viewer.viewOnly, true);
  command("observe", false);
  assert.equal(viewer.viewOnly, false);
});

test("Yeniden denemede önceki soketin yanıtı yok sayılır, kapatılan oturum tekrar açılmaz", async () => {
  const { sockets, viewers, element, command } = desktop();
  const first = sockets[0];
  first.receive("reject");
  assert.equal(element("retry").hidden, false);
  assert.equal(first.readyState, 3);
  fire(element("retry"), "click");
  const next = sockets[1];
  next.receive("pending");
  first.receive("ready");
  fire(first, "close", { code: 1006 });
  await Promise.resolve();
  assert.equal(viewers.length, 0);
  assert.equal(element("message").dataset.step, "pending");
  next.receive("ready");
  fire(viewers[0], "connect");
  command("close");
  assert.equal(viewers[0].closed, true);
  assert.equal(next.readyState, 3);
  next.receive("ready");
  assert.equal(viewers.length, 1);
});

test("Onay beklerken iptal isteği soketi kapatır ve paneli bilgilendirir", () => {
  const {
    sockets: [socket],
    viewers,
    element,
    messages,
  } = desktop();
  socket.receive("pending");
  fire(element("cancel"), "click");
  assert.equal(socket.readyState, 3);
  assert.equal(messages.at(-1), "cancel");
  socket.receive("ready");
  assert.equal(viewers.length, 0);
});

test("Bağlantı süresi kullanıcının onay süresinden düşülmez", () => {
  const {
    sockets: [socket],
    timers,
    viewers,
  } = desktop();
  const [first] = timers.keys();
  socket.receive("pending");
  assert.equal(timers.has(first), false);
  assert.equal(timers.size, 1);
  assert.ok([...timers.values()][0] > 30000);
  socket.receive("view_only");
  assert.equal(timers.size, 1);
  fire(viewers[0], "connect");
  assert.equal(timers.size, 0);
});

test("Ajan bağlantısı kurulamadan kullanıcı yanıt vermedi uyarısı çıkmaz", () => {
  const { timers, element, viewers } = desktop();
  [...timers.keys()][0]();
  assert.equal(element("heading").textContent, "İstemciye ulaşılamadı");
  assert.equal(viewers.length, 0);
});
