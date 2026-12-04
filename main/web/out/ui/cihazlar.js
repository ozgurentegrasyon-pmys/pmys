async function read(path, signal) {
  const response = await fetch(path, {
    credentials: "same-origin",
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal,
  });
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

async function moduleRecords(module, signal) {
  const path = `/api/modules/${module}/client/clients/`;
  const records = [];
  const ids = new Set();
  let page = 1;
  let total;
  while (true) {
    const result = await read(page === 1 ? path : `${path}?page=${page}`, signal);
    if (page === 1 && Array.isArray(result)) return result;
    if (!Array.isArray(result?.results) || !Number.isSafeInteger(result.count)) throw new Error();
    if (page === 1) total = result.count;
    if (total !== result.count) throw new Error();
    for (const row of result.results) {
      if (row?.id == null || ids.has(row.id)) throw new Error();
      ids.add(row.id);
      records.push(row);
    }
    if (result.next === null && records.length === total) return records;
    if (!result.next || !result.results.length || records.length >= total) throw new Error();
    const next = new URL(result.next, "http://localhost").searchParams.get("page");
    page++;
    if (String(page) !== next) throw new Error();
  }
}

export async function loadDeviceInventory(module, { signal } = {}) {
  if (!["ai", "policy"].includes(module)) throw new Error("Geçersiz modül.");
  const [central, local] = await Promise.allSettled([
    read("/api/devices", signal),
    moduleRecords(module, signal),
  ]);
  if (signal?.aborted) throw signal.reason;
  if (central.status !== "fulfilled" || !Array.isArray(central.value)) {
    throw new Error("Merkezi istemci listesi alınamadı.");
  }
  const byId = new Map();
  const devices = central.value.map((device) => {
    if (!device?.id || byId.has(device.id) || !Array.isArray(device.modules)) {
      throw new Error("Merkezi istemci listesi doğrulanamadı.");
    }
    const item = { device, record: null, enabled: device.modules.includes(module) };
    byId.set(device.id, item);
    return item;
  });
  const history = [];
  if (local.status === "fulfilled") {
    const links = new Set();
    for (const record of local.value) {
      if (record?.id == null || (record.pmys_device_id && links.has(record.pmys_device_id))) {
        return { devices, history: [], moduleError: "Modülün istemci kayıtları doğrulanamadı." };
      }
      if (record.pmys_device_id) links.add(record.pmys_device_id);
    }
    for (const record of local.value) {
      const item = byId.get(record.pmys_device_id);
      if (item) item.record = record;
      else history.push(record);
    }
  }
  return {
    devices,
    history,
    moduleError: local.status === "rejected" ? "Modülün istemci kayıtları alınamadı." : "",
  };
}
