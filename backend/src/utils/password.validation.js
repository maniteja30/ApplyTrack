function validateNewPassword(password) {
    if (typeof password !== "string" || Buffer.byteLength(password, "utf8") > 72) {
        return "Password must be a string of at most 72 UTF-8 bytes.";
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
        return "Password must contain at least 8 characters, 1 uppercase letter, 1 lowercase letter and 1 number.";
    }

    return null;
}

module.exports = { validateNewPassword };
