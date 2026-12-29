const fs = require("node:fs");
const path = require("node:path");
const { X509Certificate } = require("node:crypto");

function port(name, value, fallback) {
    if (!value) return fallback;
    if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535) {
        throw new Error(`${name} must be an integer from 1 to 65535.`);
    }
    return Number(value);
}

function readOrigin(value, production) {
    if (!value && !production) return "http://localhost:5173";
    try {
        const url = new URL(value);
        if (["http:", "https:"].includes(url.protocol) &&
            (!production || url.protocol === "https:") &&
            !url.username && !url.password && url.pathname === "/" &&
            !url.search && !url.hash) {
            return url.origin;
        }
    } catch {
        // Do not include the submitted URL in startup errors.
    }
    throw new Error("FRONTEND_URL must be a single origin without a path. Production requires HTTPS.");
}

function readCertificate(file, readFile) {
    try {
        const pem = readFile(file, "utf8");
        const certificate = new X509Certificate(pem);
        if (certificate.ca) return pem;
    } catch {
        // Avoid logging paths and certificate data.
    }
    throw new Error("Check DB_CA_PATH or backend/certs/ca.pem. A readable PEM CA certificate is required.");
}

function readEnvironment(env, readFile = fs.readFileSync) {
    const production = env.NODE_ENV === "production";
    if (env.NODE_ENV && !["production", "development", "test"].includes(env.NODE_ENV)) {
        throw new Error("NODE_ENV must be production, development or test.");
    }

    const required = ["JWT_SECRET"];
    if (production) {
        required.push("FRONTEND_URL", "DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME");
    }
    const missing = required.filter(key => !env[key]?.trim());
    if (missing.length) throw new Error("Missing configuration: " + missing.join(", "));

    if (production && Buffer.byteLength(env.JWT_SECRET.trim(), "utf8") < 32) {
        throw new Error("Production JWT_SECRET must contain at least 32 UTF-8 bytes.");
    }

    const config = {
        port: port("PORT", env.PORT, 3000),
        dbPort: port("DB_PORT", env.DB_PORT, 3306),
        frontendURL: readOrigin(env.FRONTEND_URL, production),
    };

    if (production) {
        if (env.TRUST_PROXY_HOPS !== undefined) {
            if (!/^[1-9]\d*$/.test(env.TRUST_PROXY_HOPS) ||
                !Number.isSafeInteger(Number(env.TRUST_PROXY_HOPS))) {
                throw new Error("TRUST_PROXY_HOPS must be a positive integer.");
            }
            config.trustProxyHops = Number(env.TRUST_PROXY_HOPS);
        }
        const file = env.DB_CA_PATH || path.join(__dirname, "../../certs/ca.pem");
        config.ssl = { ca: readCertificate(file, readFile), rejectUnauthorized: true };
    }
    return config;
}

module.exports = { readEnvironment };
