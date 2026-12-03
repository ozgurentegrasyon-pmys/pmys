CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    created REAL NOT NULL,
    can_manage_settings INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    csrf TEXT NOT NULL,
    expires REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS enrollment_keys (
    token_hash TEXT PRIMARY KEY,
    created REAL NOT NULL,
    expires REAL NOT NULL,
    uses_left INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS enrollment_receipts (
    token_hash TEXT NOT NULL,
    request_id TEXT NOT NULL,
    machine_id TEXT NOT NULL,
    response TEXT NOT NULL,
    expires REAL NOT NULL,
    PRIMARY KEY (token_hash, request_id, machine_id)
);

CREATE TABLE IF NOT EXISTS devices (
    id TEXT PRIMARY KEY,
    machine_id TEXT NOT NULL UNIQUE,
    token_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    inventory TEXT NOT NULL DEFAULT '{}',
    modules TEXT NOT NULL DEFAULT '[]',
    last_seen REAL NOT NULL,
    created REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    device_id TEXT NOT NULL REFERENCES devices(id),
    module TEXT NOT NULL,
    action TEXT NOT NULL,
    payload TEXT NOT NULL,
    status TEXT NOT NULL,
    result TEXT,
    error TEXT,
    idempotency_key TEXT,
    claim_key TEXT,
    cancelled INTEGER NOT NULL DEFAULT 0,
    created REAL NOT NULL,
    started REAL,
    finished REAL,
    delivered INTEGER NOT NULL DEFAULT 0,
    next_delivery REAL NOT NULL DEFAULT 0,
    delivery_attempts INTEGER NOT NULL DEFAULT 0,
    UNIQUE (device_id, module, idempotency_key)
);

CREATE UNIQUE INDEX IF NOT EXISTS task_claim ON tasks(device_id, claim_key)
    WHERE claim_key IS NOT NULL;

CREATE TABLE IF NOT EXISTS installations (
    id TEXT PRIMARY KEY,
    modules TEXT NOT NULL,
    status TEXT NOT NULL,
    stage TEXT NOT NULL,
    log TEXT NOT NULL DEFAULT '',
    error TEXT,
    created REAL NOT NULL,
    finished REAL
);

CREATE UNIQUE INDEX IF NOT EXISTS single_installation ON installations((1))
    WHERE status='running';

CREATE TABLE IF NOT EXISTS state (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit (
    id INTEGER PRIMARY KEY,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    target TEXT,
    created REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS heartbeat_delivery (
    device_id TEXT NOT NULL,
    module TEXT NOT NULL,
    body TEXT NOT NULL,
    updated REAL NOT NULL,
    PRIMARY KEY (device_id, module)
);

CREATE INDEX IF NOT EXISTS sessions_expires ON sessions(expires);
CREATE INDEX IF NOT EXISTS enrollment_keys_expires ON enrollment_keys(expires);
CREATE INDEX IF NOT EXISTS enrollment_receipts_expires ON enrollment_receipts(expires);
