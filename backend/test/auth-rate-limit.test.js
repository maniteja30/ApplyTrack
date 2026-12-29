const test = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const express = require("express");

// Load the actual router with isolated handlers. No database or real credentials.
function stub(path, exports) {
    const id = require.resolve(path);
    require.cache[id] = { id, filename: id, loaded: true, exports };
}

const ok = (_req, res) => res.sendStatus(200);
stub("../src/controllers/auth.controller", {
    loginUser: (req, res) => res.sendStatus(req.query.ok ? 200 : 401),
    registerUser: ok, getCurrentUser: ok, updateName: ok,
    changePassword: ok, deleteAccount: ok
});
stub("../src/middleware/auth.middleware", (req, res, next) => {
    if (!req.query.fixture) return res.sendStatus(401);
    req.user = { id: Number(req.query.fixture) };
    next();
});

const router = require("../src/routes/auth.routes");

async function client(t) {
    const app = express();
    app.use(router);
    const server = app.listen(0, "127.0.0.1");
    t.after(() => new Promise(resolve => server.close(resolve)));
    await once(server, "listening");
    const base = "http://127.0.0.1:" + server.address().port;
    return async (path, expected, method = "POST") => {
        const response = await fetch(base + path, { method });
        const body = await response.text();
        assert.equal(response.status, expected, path);
        if (expected === 429) {
            assert.ok(Number(response.headers.get("retry-after")) > 0);
            const error = JSON.parse(body);
            assert.equal(error.status, "ERROR");
            assert.match(error.message, /try again/i);
        }
    };
}

test("successful logins do not consume the ten failed sign-in attempts", async t => {
    const request = await client(t);
    await request("/login?ok=1", 200);
    for (let i = 0; i < 10; i++) await request("/login", 401);
    await request("/login", 429);
});

test("registration has its own five-request allowance", async t => {
    const request = await client(t);
    for (let i = 0; i < 5; i++) await request("/register", 200);
    await request("/register", 429);
});

test("password and deletion share a budget only within one authenticated account", async t => {
    const request = await client(t);
    await request("/password", 401, "PATCH");
    for (let i = 0; i < 5; i++) await request("/password?fixture=1", 200, "PATCH");
    await request("/account?fixture=1", 429, "DELETE");
    await request("/account?fixture=2", 200, "DELETE");
    await request("/me?fixture=1", 200, "GET");
});
