const test = require("node:test");
const assert = require("node:assert/strict");
const { apiError, missingRoute } = require("../src/middleware/api-errors");

const res = { status: status => ({ json: body => ({ status, body }) }) };

test("unknown API paths return a JSON error", () => {
    const result = missingRoute({}, res);
    assert.equal(result.status, 404);
    assert.equal(result.body.status, "ERROR");
});

test("parser errors keep their HTTP status without returning submitted data", () => {
    for (const status of [400, 413, 415]) {
        const result = apiError({ status, body: "private", message: "private" }, {}, res);
        assert.equal(result.status, status);
        assert.doesNotMatch(JSON.stringify(result.body), /private/);
    }
});

test("unexpected failures omit error details from both logs and responses", t => {
    const log = t.mock.method(console, "error", () => {});
    const result = apiError(new Error("private"), { method: "POST" }, res);
    assert.equal(result.status, 500);
    assert.doesNotMatch(JSON.stringify(result.body), /private/);
    assert.deepEqual(log.mock.calls[0].arguments, ["Unhandled API error", "POST"]);
});

test("already started responses delegate to Express", () => {
    const error = new Error("late failure");
    assert.equal(apiError(error, {}, { headersSent: true }, value => value), error);
});
