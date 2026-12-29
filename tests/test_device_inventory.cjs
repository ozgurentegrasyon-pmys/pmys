const { test } = require("node:test");
const assert = require("node:assert/strict");
const { resolve } = require("node:path");
const { pathToFileURL } = require("node:url");

const inventory = import(pathToFileURL(resolve(__dirname, "../main/web/out/ui/cihazlar.js")));
const devices = [
  { id: "a", name: "pardus", modules: ["policy"], online: true },
  { id: "b", name: "pardus", modules: [], online: false },
];

function respond(t, pages) {
  return t.mock.method(global, "fetch", async (path, options) => {
    assert.equal(options.credentials, "same-origin");
    assert.ok(Object.hasOwn(pages, path), path);
    const body = pages[path];
    if (body == null) throw new Error("offline");
    return { ok: true, json: async () => body };
  });
}

test("reads every module page and joins devices only on their central ID", async (t) => {
  const path = "/api/modules/policy/client/clients/";
  const legacy = { id: 1, uuid: "a", hostname: "pardus", pmys_device_id: null };
  const first = { id: 9, uuid: "module-local", pmys_device_id: "a" };
  const second = { id: 14, uuid: "old", pmys_device_id: "b" };
  respond(t, {
    "/api/devices": devices,
    [path]: {
      count: 3,
      results: [legacy, first],
      next: "http://internal.invalid/client/clients/?page=2",
    },
    [`${path}?page=2`]: { count: 3, results: [second], next: null },
  });
  const result = await (await inventory).loadDeviceInventory("policy");
  assert.equal(result.moduleError, "");
  assert.deepEqual(result.history, [legacy]);
  assert.deepEqual(
    result.devices.map((row) => [row.record, row.enabled]),
    [
      [first, true],
      [second, false],
    ],
  );
});

test("keeps authoritative devices on module failure and rejects ambiguous projections", async (t) => {
  const path = "/api/modules/ai/client/clients/";
  const pages = { "/api/devices": devices, [path]: null };
  respond(t, pages);
  for (const projection of [
    null,
    [
      { id: 1, pmys_device_id: "a" },
      { id: 2, pmys_device_id: "a" },
    ],
  ]) {
    pages[path] = projection;
    const result = await (await inventory).loadDeviceInventory("ai");
    assert.ok(result.moduleError);
    assert.deepEqual(result.history, []);
    assert.deepEqual(
      result.devices.map((row) => row.record),
      [null, null],
    );
  }
  pages["/api/devices"] = null;
  await assert.rejects((await inventory).loadDeviceInventory("ai"), /Merkezi istemci/);
});

test("devices with no module history stay visible", async (t) => {
  respond(t, { "/api/devices": devices, "/api/modules/ai/client/clients/": [] });
  const result = await (await inventory).loadDeviceInventory("ai");
  assert.equal(result.moduleError, "");
  assert.deepEqual(
    result.devices.map((row) => row.device.online),
    [true, false],
  );
  assert.deepEqual(
    result.devices.map((row) => row.record),
    [null, null],
  );
});
