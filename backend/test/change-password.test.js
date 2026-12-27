const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { randomBytes } = require("node:crypto");

// This file runs in its own test process, with no connection to MariaDB.
process.env.JWT_SECRET = randomBytes(32).toString("hex");
const dbPath = require.resolve("../src/config/db");
const pool = {};
require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: pool };

const { changePassword } = require("../src/controllers/auth.controller");
const auth = require("../src/middleware/auth.middleware");

const res = {
    status(code) {
        return { json: (body) => ({ code, body }) };
    }
};

const user = { id: 7, tokenVersion: 3 };
const currentPassword = "SampleCurrent42";
const newPassword = "SampleReplacement53";
const submit = (body) => changePassword({ user, body }, res);

test("rejects invalid requests before querying the database", async () => {
    for (const body of [
        undefined,
        { currentPassword, newPassword: "short" },
        { currentPassword, newPassword: "Ab1" + "é".repeat(35) },
        { currentPassword, newPassword, id: 8 },
        { currentPassword: 42, newPassword }
    ]) {
        assert.equal((await submit(body)).code, 400);
    }
});

test("wrong and reused passwords leave the account unchanged", async () => {
    const password_hash = await bcrypt.hash(currentPassword, 4);
    pool.query = async (sql, values) => {
        assert.match(sql, /^SELECT password_hash/);
        assert.deepEqual(values, [7, 3]);
        return [[{ password_hash }]];
    };

    assert.equal((await submit({ currentPassword: "wrong", newPassword })).code, 403);
    assert.equal((await submit({ currentPassword, newPassword: currentPassword })).code, 400);
});

test("only one concurrent change succeeds and the previous JWT stops working", async () => {
    let version = 3;
    let hash = await bcrypt.hash(currentPassword, 4);
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "1h" });
    const headers = { authorization: "Bearer " + token };
    const checkSession = () => auth({ headers }, res, () => ({ code: 200 }));

    pool.query = async (sql, values) => {
        if (sql.startsWith("SELECT token_version")) {
            assert.deepEqual(values, [7]);
            return [[{ token_version: version }]];
        }

        if (sql.startsWith("SELECT password_hash")) {
            assert.deepEqual(values, [7, 3]);
            return [version === values[1] ? [{ password_hash: hash }] : []];
        }

        assert.match(sql, /token_version = token_version \+ 1/);
        assert.match(sql, /WHERE id = \? AND token_version = \?/);
        assert.deepEqual(values.slice(1), [7, 3]);

        if (version !== values[2]) {
            return [{ affectedRows: 0 }];
        }

        hash = values[0];
        version += 1;
        return [{ affectedRows: 1 }];
    };

    assert.equal((await checkSession()).code, 200);
    const results = await Promise.all([
        submit({ currentPassword, newPassword }),
        submit({ currentPassword, newPassword }),
    ]);
    assert.deepEqual(results.map((result) => result.code).sort(), [200, 401]);
    assert.equal(version, 4);
    assert.equal(await bcrypt.compare(newPassword, hash), true);
    assert.equal(await bcrypt.compare(currentPassword, hash), false);
    assert.equal((await checkSession()).body.code, "SESSION_INVALID");
});
