const assert = require("node:assert/strict");
const { readFileSync, readdirSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

const folder = join(__dirname, "../main/web/out/_next/static/chunks/pages/modules/ai");
const files = readdirSync(folder);
const tick = () => new Promise((resolve) => setImmediate(resolve));

function mount(name, http) {
  const matches = files.filter((file) => file.startsWith(name + "-") && file.endsWith(".js"));
  assert.equal(matches.length, 1);
  const page = { self: { webpackChunk_N_E: [] }, AbortController };
  runInNewContext(readFileSync(join(folder, matches[0]), "utf8"), page);
  const modules = page.self.webpackChunk_N_E[0][1];
  const key = name === "ai-center" ? "/client/ai/audits/" : "/client/ai/generate_script/";
  const factory = Object.values(modules).find((fn) => fn.toString().includes(key));
  const state = [];
  let index;
  const jsx = (type, props) => ({ type, props });
  const parts = {
    7876: { jsx, jsxs: jsx },
    7153: { A: http },
    588: { tE: "", ij: (value) => (Array.isArray(value) ? value : value.results) },
    4232: {
      useMemo: (fn) => fn(),
      useRef: (current) => (state[index++] ??= { current }),
      useState(value) {
        const slot = index++;
        if (!(slot in state)) state[slot] = value;
        return [
          state[slot],
          (next) => {
            state[slot] = typeof next === "function" ? next(state[slot]) : next;
          },
        ];
      },
      useEffect(effect, deps) {
        const slot = index++;
        const prev = state[slot];
        if (prev && deps.every((v, i) => v === prev.deps[i])) return;
        prev?.cleanup?.();
        state[slot] = { deps, cleanup: effect() };
      },
    },
  };
  const load = (id) => parts[id] || {};
  load.r = () => {};
  load.d = (target, entries) => {
    target.render = entries.default();
  };
  const exports = {};
  factory({}, exports, load);
  return () => {
    index = 0;
    const nodes = [];
    function visit(node) {
      if (Array.isArray(node)) return node.forEach(visit);
      if (!node?.props) return;
      nodes.push(node);
      visit(node.props.children);
    }
    visit(exports.render());
    return (find) =>
      nodes.find(({ type, props }) =>
        typeof find === "string" ? props.children === find : find(props, type),
      )?.props;
  };
}

test("İstemci listesi bozuk yanıt ve boş sonuçtan sonra yeniden yüklenir", async () => {
  const replies = [
    {},
    [],
    [
      { uuid: "b", hostname: "PC-12" },
      { uuid: "a", hostname: "PC-2" },
    ],
  ];
  const render = mount("ai-center", { get: async () => ({ data: replies.shift() }) });
  const select = (_, type) => type === "select";
  assert.equal(render()(select).disabled, true);
  await tick();
  render()("Yeniden dene").onClick();
  render();
  await tick();
  assert.ok(render()("Kayıtlı istemci yok"));
  render()("Yenile").onClick();
  render();
  await tick();
  assert.equal(render()(select).disabled, false);
  assert.equal(render()(select).children[1][0].props.value, "a");
});

if (files.some((name) => name.startsWith("ai-generator-"))) {
  test("İptal edilen betiğin geç yanıtı yeni taslağın üzerine yazılmaz", async () => {
    const requests = [];
    const render = mount("ai-generator", {
      post: (url, body, options) =>
        new Promise((resolve) => requests.push({ resolve, signal: options.signal })),
    });
    render()((props) => props.label === "Betik ne yapmalı?").onChange({
      target: { value: "Deneme" },
    });
    const first = render()("Betik oluştur").onPress();
    render()("İptal").onClick();
    assert.equal(requests[0].signal.aborted, true);
    const second = render()("Betik oluştur").onPress();
    requests[1].resolve({ data: { script_content: "yeni" } });
    await second;
    requests[0].resolve({ data: { script_content: "eski" } });
    await first;
    assert.equal(render()((props, type) => type === "pre").children, "yeni");
  });
}

test("Eksik rapor sayfayı bozmaz, sonraki istek geçerli raporu gösterir", async () => {
  const valid = {
    overall_health_score: 92,
    report_title: "Durum",
    summary: "Ölçüm tamamlandı.",
    visual_report_markdown: "Ölçüm",
    decisions: [],
  };
  const results = [{}, { ...valid, decisions: [null] }, valid];
  const render = mount("ai-center", {
    get: async () => ({ data: [{ uuid: "a", hostname: "İstemci" }] }),
    post: async () => ({ data: results.shift() }),
  });
  render();
  await tick();
  render()((_, type) => type === "select").onChange({ target: { value: "a" } });
  for (let index = 0; index < 2; index++) {
    await render()("Rapor oluştur").onPress();
    assert.match(render()((props) => props.role === "alert").children, /Analiz yanıtı/);
  }
  await render()("Rapor oluştur").onPress();
  assert.equal(render()("Durum").children, "Durum");
  assert.equal(
    render()((props) => props.role === "alert"),
    undefined,
  );
});

test("Analiz iptal edildiğinde diğer işlemler açılır ve eski yanıt yoksayılır", async () => {
  let finish, signal;
  const render = mount("ai-center", {
    get: async () => ({ data: [{ uuid: "a", hostname: "İstemci" }] }),
    post: (_, body, options) =>
      new Promise((resolve) => {
        finish = resolve;
        signal = options.signal;
      }),
  });
  render();
  await tick();
  render()((_, type) => type === "select").onChange({ target: { value: "a" } });
  const report = render()("Rapor oluştur").onPress();
  assert.equal(render()("Planla").isDisabled, true);
  render()("İptal").onClick();
  assert.ok(signal.aborted);
  assert.equal(render()("Planla").isDisabled, false);
  finish({ data: { error: "Geç gelen hata" } });
  await report;
  assert.equal(render()("Geç gelen hata"), undefined);
});

test("Kullanım ölçümleri hesaba göre ayrılır ve istemci değiştiğinde temizlenir", async () => {
  const bodies = [];
  const render = mount("ai-center", {
    get: async () => ({
      data: [
        { uuid: "a", hostname: "A" },
        { uuid: "b", hostname: "B" },
      ],
    }),
    post: async (_, body) => {
      bodies.push(body);
      const second = body.username === "deniz";
      return {
        data: {
          username: body.username || "efe",
          available_users: ["deniz", "efe"],
          valid_sample_count: second ? 3 : 1,
          sample_days: second ? 2 : 1,
          last_sample_at: "2026-12-25T12:15:00+03:00",
          genel_verimlilik: second ? 40 : 100,
          mesai_saatleri: ["12:00"],
          mola_saatleri: second ? ["15:00"] : [],
          pasif_saatler: [],
        },
      };
    },
  });
  const account = (props) => props["aria-label"] === "Kullanım profili hesabı";
  const device = (_, type) => type === "select";
  render();
  await tick();
  render()(device).onChange({ target: { value: "a" } });
  await render()("Kullanım profilini oluştur").onPress();
  assert.ok(render()("Son ölçüm · efe"));
  assert.equal(render()("Yoğun kullanım"), undefined);
  assert.equal(render()(account).value, "efe");
  await render()(account).onChange({ target: { value: "deniz" } });
  assert.equal(bodies[1].username, "deniz");
  assert.ok(render()("Ortalama etkinlik · deniz"));
  assert.ok(render()("Yoğun kullanım"));
  render()(device).onChange({ target: { value: "b" } });
  assert.equal(render()(account), undefined);
  assert.equal(render()("Ortalama etkinlik · deniz"), undefined);
  await render()("Kullanım profilini oluştur").onPress();
  assert.equal(bodies[2].client_uuid, "b");
  assert.equal(bodies[2].username, undefined);
});
