const test = require("node:test");
const assert = require("node:assert/strict");
const { validateApplication } = require("../src/utils/application.validation");

const dbPath = require.resolve("../src/config/db");
const pool = {};
require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: pool };

const { registerUser, loginUser } = require("../src/controllers/auth.controller");
const { createApplication, updateApplication } = require("../src/controllers/applications.controller");
const res = {
    status(code) {
        return { json: body => ({ code, body }) };
    }
};
const account = { name: "Test User", email: "test@example.com", password: "SampleOnly42" };
const application = { company_name: "Example", role: "Developer" };

test("registration rejects malformed fields before a database lookup", async () => {
    let calls = 0;
    pool.query = async () => { calls++; };
    for (const body of [undefined, null, { ...account, name: "   " }, { ...account, name: 7 },
        { ...account, email: [] }, { ...account, password: {} },
        { ...account, name: "a".repeat(101) }, { ...account, email: "a".repeat(250) + "@test.com" }]) {
        assert.equal((await registerUser({ body }, res)).code, 400);
    }
    assert.equal(calls, 0);
});

test("registration accepts trimmed field limits and normalizes email", async () => {
    const email = "a".repeat(243) + "@example.com";
    const body = { ...account, name: " " + "x".repeat(100), email: email.toUpperCase() };
    let lookup;
    pool.query = async (sql, params) => {
        lookup = params;
        return [[{ id: 1 }]];
    };
    assert.equal((await registerUser({ body }, res)).code, 409);
    assert.deepEqual(lookup, [email]);
});

test("login handles missing request bodies", async () => {
    assert.equal((await loginUser({}, res)).code, 400);
});

test("company and role limits count Unicode characters after trimming", () => {
    for (const key of ["company_name", "role"]) {
        const value = "📚".repeat(150);
        assert.equal(validateApplication({ ...application, [key]: " " + value }), null);
        assert.match(validateApplication({ ...application, [key]: value + "x" }), /150/);
    }
});

test("application links accept 500 characters and reject 501", () => {
    const link = "https://example.com/".padEnd(500, "a");
    assert.equal(validateApplication({ ...application, application_link: link }), null);
    assert.match(validateApplication({ ...application, application_link: link + "a" }), /500/);
});

test("notes respect the UTF-8 byte limit", () => {
    const notes = "€".repeat(21845);
    assert.equal(validateApplication({ ...application, notes }), null);
    assert.match(validateApplication({ ...application, notes: notes + "x" }), /65,535/);
});

test("create and update reject oversized fields before querying", async () => {
    let calls = 0;
    pool.query = async () => { calls++; };
    const req = { user: { id: 1 }, params: { id: "1" }, body: { ...application, role: "x".repeat(151) } };
    for (const handler of [createApplication, updateApplication]) {
        assert.equal((await handler(req, res)).code, 400);
    }
    assert.equal(calls, 0);
});

test("registration logs only the database error code and returns a generic error", async t => {
    const log = t.mock.method(console, "error", () => {});
    pool.query = async () => {
        throw Object.assign(new Error("private data"), { code: "DB_ERROR", sql: "private SQL" });
    };
    const result = await registerUser({ body: account }, res);
    assert.equal(result.code, 500);
    assert.doesNotMatch(JSON.stringify(result.body), /private|DB_ERROR/);
    assert.deepEqual(log.mock.calls[0].arguments, ["Registration error:", "DB_ERROR"]);
});
