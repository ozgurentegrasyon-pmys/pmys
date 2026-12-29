const assert = require("node:assert/strict");
const { readdirSync, readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const vm = require("node:vm");

const chunks = path.join(__dirname, "../main/web/out/_next/static/chunks");
const asset = readdirSync(chunks).find((name) => /^politika-katalogu-\w+\.js$/.test(name));
const host = { self: { webpackChunk_N_E: [] }, AbortController, URL };
vm.runInNewContext(readFileSync(path.join(chunks, asset), "utf8"), host);
const factories = host.self.webpackChunk_N_E[0][1];

function catalog(rows) {
  const state = [];
  const effects = [];
  let index = 0;
  const react = {
    useEffect: (run) => effects.push(run),
    useRef: (current) => ({ current }),
    useState(initial) {
      const slot = index++;
      if (!(slot in state)) state[slot] = initial;
      return [
        state[slot],
        (value) => {
          state[slot] = typeof value === "function" ? value(state[slot]) : value;
        },
      ];
    },
    createElement: (type, props, ...children) => ({
      type,
      props: props || {},
      children: children.flat(),
    }),
  };
  const shared = {};
  const modules = {
    4232: react,
    81011: {},
    2022: { FH: async (url) => (url.includes("/policies/") ? rows : []) },
    9099: { useRouter: () => ({ query: {} }) },
  };
  const load = (id) => modules[id];
  load.r = () => {};
  load.d = (target, fields) => Object.assign(target, fields);
  factories[72100](shared, {}, load);
  modules[72100] = shared.exports;
  const page = {};
  factories[2272]({}, page, load);
  function render() {
    index = 0;
    const tree = page.default()();
    function find(node, cls) {
      if (!node?.children) return [];
      return node.props.className === cls
        ? [node]
        : node.children.flatMap((child) => find(child, cls));
    }
    const filter = (name) =>
      find(tree, "pr-filters")[0].children.find((b) => b.children[0] === name);
    return {
      names: find(tree, "pr-link").map((link) => link.children[0]),
      reasons: find(tree, "pr-warning").map((warning) => warning.children[0]),
      select: (name) => filter(name).props.onClick(),
      count: (name) => filter(name).children[1].children[0],
    };
  }
  render();
  for (const run of effects) run();
  return render;
}

function policy(id, attributes = {}) {
  return {
    id,
    name: "Kural " + id,
    policy_type: id,
    parameters: {},
    agent_supported: true,
    ...attributes,
  };
}

test("Atama filtresi ajan desteğini ve eksik parametreleri birlikte değerlendirir", async () => {
  const render = catalog([
    policy(1),
    policy(2, { agent_supported: false, is_cis: true }),
    policy(3, { assignment_warning: "Süreyi girin." }),
    policy(4, { is_cis: true }),
  ]);
  await new Promise(setImmediate);
  const all = render();
  assert.equal(all.count("Tümü"), 4);
  assert.equal(all.count("Atanabilir"), 2);
  assert.equal(all.count("Atanamayan"), 2);
  all.select("Atanamayan");
  assert.deepEqual(render().names, ["Kural 2", "Kural 3"]);
  assert.deepEqual(render().reasons, ["Ajan bu politika türünü desteklemiyor.", "Süreyi girin."]);
  render().select("Atanabilir");
  assert.deepEqual(render().names, ["Kural 1", "Kural 4"]);
  assert.deepEqual(render().reasons, []);
  render().select("CIS");
  assert.deepEqual(render().names, ["Kural 2", "Kural 4"]);
  render().select("Diğer");
  assert.deepEqual(render().names, ["Kural 1", "Kural 3"]);
});

test("Atama sayıları yalnızca açık sayfayı değil tüm kataloğu kapsar", async () => {
  const rows = Array.from({ length: 13 }, (_, n) => policy(n + 1, { agent_supported: n < 11 }));
  const render = catalog(rows);
  await new Promise(setImmediate);
  assert.equal(render().names.length, 10);
  assert.equal(render().count("Atanabilir"), 11);
  render().select("Atanamayan");
  assert.deepEqual(render().names, ["Kural 12", "Kural 13"]);
});
