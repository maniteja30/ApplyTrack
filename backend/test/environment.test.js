const test = require("node:test");
const assert = require("node:assert/strict");
const { rootCertificates } = require("node:tls");
const { readEnvironment } = require("../src/config/environment");

const production = {
    NODE_ENV: "production",
    JWT_SECRET: "x".repeat(32),
    FRONTEND_URL: "https://example.com/",
    DB_HOST: "db.example.com",
    DB_USER: "test",
    DB_PASSWORD: "fixture",
    DB_NAME: "test"
};

test("local startup keeps defaults and skips the certificate", () => {
    const result = readEnvironment({ JWT_SECRET: "local" }, assert.fail);
    assert.deepEqual(result, { port: 3000, dbPort: 3306, frontendURL: "http://localhost:5173" });
});

test("missing settings report names only", () => {
    assert.throws(() => readEnvironment({}), /JWT_SECRET/);
    assert.throws(() => readEnvironment({ ...production, DB_HOST: "", DB_NAME: " " }),
        { message: "Missing configuration: DB_HOST, DB_NAME" });
});

test("short production signing settings fail before reading files", () => {
    assert.throws(() => readEnvironment({ ...production, JWT_SECRET: "x".repeat(31) }, assert.fail), /JWT_SECRET/);
});

test("rejects invalid environment names and ports", () => {
    assert.throws(() => readEnvironment({ NODE_ENV: "prod" }), /NODE_ENV/);
    for (const key of ["PORT", "DB_PORT"]) {
        for (const value of ["-1", "0", "1.5", "65536", "abc"]) {
            assert.throws(() => readEnvironment({ ...production, [key]: value }), new RegExp(key));
        }
    }
});

test("rejects wildcard, insecure and non-origin production URLs", () => {
    for (const value of ["*", "http://example.com", "https://example.com/path",
        "https://user:pass@example.com", "https://example.com?a=1"]) {
        assert.throws(() => readEnvironment({ ...production, FRONTEND_URL: value }), /FRONTEND_URL/);
    }
});

test("normalizes origin and keeps TLS verification enabled", () => {
    let file;
    const result = readEnvironment(production, name => {
        file = name;
        return rootCertificates[0];
    });
    assert.match(file, /certs[\\/]ca\.pem$/);
    assert.equal(result.frontendURL, "https://example.com");
    assert.equal(result.ssl.rejectUnauthorized, true);
});

test("uses the configured CA path and numeric ports", () => {
    const result = readEnvironment({ ...production, DB_CA_PATH: "/custom.pem", PORT: "8080", DB_PORT: "4000" },
        file => file === "/custom.pem" ? rootCertificates[0] : "");
    assert.equal(result.port, 8080);
    assert.equal(result.dbPort, 4000);
    assert.equal(result.ssl.ca, rootCertificates[0]);
});

test("missing or malformed CA data stops startup", () => {
    assert.throws(() => readEnvironment(production, () => "invalid"), /DB_CA_PATH/);
    assert.throws(() => readEnvironment(production, () => { throw new Error("private"); }), /DB_CA_PATH/);
});

test("proxy trust requires an explicit positive hop count in production", () => {
    const ca = () => rootCertificates[0];
    assert.equal(readEnvironment(production, ca).trustProxyHops, undefined);
    assert.equal(readEnvironment({ JWT_SECRET: "local", TRUST_PROXY_HOPS: "1" }).trustProxyHops, undefined);
    assert.equal(readEnvironment({ ...production, TRUST_PROXY_HOPS: "2" }, ca).trustProxyHops, 2);
    for (const value of ["true", "", "0", "-1", "1.5", "9007199254740992"]) {
        assert.throws(() => readEnvironment({ ...production, TRUST_PROXY_HOPS: value }, assert.fail),
            /TRUST_PROXY_HOPS/);
    }
});
