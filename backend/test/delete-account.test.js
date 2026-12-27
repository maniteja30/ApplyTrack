const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { randomBytes } = require("node:crypto");

// Isolate the database before loading the controller or middleware.
process.env.JWT_SECRET = randomBytes(32).toString("hex");
const dbPath = require.resolve("../src/config/db");
const pool = {};
require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: pool };

const { deleteAccount } = require("../src/controllers/auth.controller");
const auth = require("../src/middleware/auth.middleware");
const user = { id: 7, tokenVersion: 3 };
const currentPassword = "DisposableTest42";
const res = {
    status(code) {
        return { json: (body) => ({ code, body }) };
    }
};
const submit = (body) => deleteAccount({ user, body }, res);

test("rejects invalid input and client-supplied account IDs without querying", async () => {
    let calls = 0;
    pool.query = async () => { calls += 1; };
    for (const body of [undefined, {}, { currentPassword: "" }, { currentPassword: 1 }, { currentPassword, id: 9 }]) {
        assert.equal((await submit(body)).code, 400);
    }
    assert.equal(calls, 0);
});

test("a missing user or stale version ends the session before deletion", async () => {
    pool.query = async (sql, values) => {
        assert.match(sql, /^SELECT password_hash FROM users WHERE id = \? AND token_version = \?$/);
        assert.deepEqual(values, [7, 3]);
        return [[]];
    };
    const result = await submit({ currentPassword });
    assert.equal(result.code, 401);
    assert.equal(result.body.code, "SESSION_INVALID");
});

test("an incorrect password does not delete anything or invalidate the session", async () => {
    const password_hash = await bcrypt.hash(currentPassword, 4);
    pool.query = async (sql) => {
        assert.match(sql, /^SELECT /);
        return [[{ password_hash }]];
    };
    const result = await submit({ currentPassword: "incorrect" });
    assert.equal(result.code, 403);
    assert.equal(result.body.code, undefined);
});

test("a concurrent password change prevents the pending deletion", async () => {
    const password_hash = await bcrypt.hash(currentPassword, 4);
    pool.query = async (sql, values) => {
        if (sql.startsWith("SELECT")) {
            return [[{ password_hash }]];
        }
        assert.equal(sql, "DELETE FROM users WHERE id = ? AND token_version = ?");
        assert.deepEqual(values, [7, 3]);
        return [{ affectedRows: 0 }];
    };
    const result = await submit({ currentPassword });
    assert.equal(result.code, 401);
    assert.equal(result.body.code, "SESSION_INVALID");
});

test("only the authenticated account is removed and its old JWT stops working", async () => {
    const password_hash = await bcrypt.hash(currentPassword, 4);
    const users = new Map([[7, { password_hash, token_version: 3 }], [9, { token_version: 3 }]]);
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "1h" });
    const headers = { authorization: "Bearer " + token };
    const checkSession = () => auth({ headers }, res, () => ({ code: 200 }));

    pool.query = async (sql, values) => {
        const row = users.get(values[0]);
        if (sql.startsWith("SELECT token_version")) {
            return [row ? [row] : []];
        }
        assert.deepEqual(values, [7, 3]);
        if (sql.startsWith("SELECT password_hash")) {
            return [row ? [row] : []];
        }
        assert.equal(sql, "DELETE FROM users WHERE id = ? AND token_version = ?");
        return [{ affectedRows: Number(users.delete(values[0])) }];
    };

    assert.equal((await checkSession()).code, 200);
    assert.equal((await submit({ currentPassword })).code, 200);
    assert.deepEqual([...users.keys()], [9]);
    assert.equal((await checkSession()).body.code, "SESSION_INVALID");
});
