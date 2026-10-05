const { test } = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync(
  require("node:path").join(__dirname, "../src/auth/authStorage.ts"),
  "utf8",
);

// In-memory mock for AsyncStorage
const store = new Map();
const mockAsyncStorage = {
  getItem: async (k) => store.get(k) ?? null,
  setItem: async (k, v) => store.set(k, String(v)),
  removeItem: async (k) => store.delete(k),
  clear: async () => store.clear(),
};

const exportsObject = {};
const mockRequire = (id) => {
  if (id === "@react-native-async-storage/async-storage") {
    return { default: mockAsyncStorage };
  }
  return {};
};

vm.runInNewContext(
  ts.transpile(source, { module: ts.ModuleKind.CommonJS }),
  {
    exports: exportsObject,
    require: mockRequire,
    Date,
    Math,
    JSON,
    Array,
    String,
  },
);

const {
  signup,
  login,
  loginAsDemo,
  loginAsGuest,
  logout,
  getActiveUser,
} = exportsObject;

test("demo login creates valid Alex Morgan session", async () => {
  await store.clear();
  const demo = await loginAsDemo();
  assert.equal(demo.name, "Alex Morgan");
  assert.equal(demo.initials, "AM");
  assert.equal(demo.email, "alex.morgan@careerpilot.ai");
  assert.equal(demo.isGuest, false);

  const active = await getActiveUser();
  assert.deepEqual(active, demo);
});

test("guest login creates temporary guest session", async () => {
  await store.clear();
  const guest = await loginAsGuest();
  assert.equal(guest.isGuest, true);
  assert.equal(guest.initials, "GE");

  const active = await getActiveUser();
  assert.equal(active?.isGuest, true);
});

test("signup enforces name, valid email, and minimum password length", async () => {
  await store.clear();

  const emptyName = await signup("", "test@example.com", "secret123");
  assert.equal(emptyName.ok, false);
  assert.match(emptyName.error, /full name/i);

  const invalidEmail = await signup("John Doe", "notanemail", "secret123");
  assert.equal(invalidEmail.ok, false);
  assert.match(invalidEmail.error, /valid email/i);

  const shortPass = await signup("John Doe", "john@example.com", "123");
  assert.equal(shortPass.ok, false);
  assert.match(shortPass.error, /at least 6 characters/i);
});

test("signup creates account, stores session, and rejects duplicates", async () => {
  await store.clear();

  const created = await signup("Sarah Connor", "sarah@skynet.com", "resistance123");
  assert.equal(created.ok, true);
  if (created.ok) {
    assert.equal(created.user.name, "Sarah Connor");
    assert.equal(created.user.initials, "SC");
    assert.equal(created.user.email, "sarah@skynet.com");
  }

  const dup = await signup("Sarah Connor", "sarah@skynet.com", "differentPassword");
  assert.equal(dup.ok, false);
  assert.match(dup.error, /already exists/i);
});

test("login verifies credentials, rejects bad passwords, and handles logout", async () => {
  await store.clear();
  await signup("David Miller", "david@example.com", "pass1234");

  // Wrong password
  const fail = await login("david@example.com", "wrongPass");
  assert.equal(fail.ok, false);
  assert.match(fail.error, /incorrect password/i);

  // Correct password
  const success = await login("david@example.com", "pass1234");
  assert.equal(success.ok, true);
  if (success.ok) {
    assert.equal(success.user.name, "David Miller");
    assert.equal(success.user.initials, "DM");
  }

  // Active user is set
  const active = await getActiveUser();
  assert.equal(active?.email, "david@example.com");

  // Logout clears active user
  await logout();
  const loggedOut = await getActiveUser();
  assert.equal(loggedOut, null);
});
