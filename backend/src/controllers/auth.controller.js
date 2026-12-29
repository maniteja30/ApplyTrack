const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const { validateNewPassword } = require("../utils/password.validation");

const registerUser = async (req, res) => {
    try{
        const { name, email, password } = req.body || {};
        if (typeof name !== "string" || !name.trim() ||
            typeof email !== "string" || !email.trim() ||
            typeof password !== "string" || !password) {
            return res.status(400).json({
                status: "ERROR",
                message: "Name, email and password are required"
            });
        }

        if (Array.from(name.trim()).length > 100) {
            return res.status(400).json({
                status: "ERROR",
                message: "Name must be at most 100 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        if (Array.from(normalizedEmail).length > 255) {
            return res.status(400).json({
                status: "ERROR",
                message: "Email address must be at most 255 characters."
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if(!emailRegex.test(normalizedEmail)){
            return res.status(400).json({
                status: "ERROR",
                message: "Please provide a valid email address"
            });
        }

        const passwordError = validateNewPassword(password);
        if (passwordError) {
            return res.status(400).json({ status: "ERROR", message: passwordError });
        }

        const [existingUsers] = await pool.query(
            "SELECT id FROM users where email = ?",
            [normalizedEmail]
        );

        if(existingUsers.length > 0){
            return res.status(409).json({
                status: "ERROR",
                message: "Email already registered"
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const [result] = await pool.query(
            "INSERT INTO users (name, email, password_hash) values (?, ?, ?)",
            [name.trim(), normalizedEmail, passwordHash]
        );

        const token = jwt.sign(
            { id: result.insertId, tokenVersion: 0 },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(201).json({
            status: "OK",
            message: "User registered successfully",
            token,
            user: {
                id: result.insertId,
                name: name.trim(),
                email: normalizedEmail
            }
        });
    } catch(error) {
        console.error("Registration error:", error.code);

        if(error.code === "ER_DUP_ENTRY"){
            return res.status(409).json({
                status: "ERROR",
                message: "Email already registered"
            });
        }

        return res.status(500).json({
            status: "ERROR",
            message: "Something went wrong while registering user"
        });
    }

};

const loginUser = async (req, res)=>{
    try{
        const { email, password } = req.body || {};
        
        if(typeof email !== "string" || typeof password !== "string" || !email.trim() || !password){
            return res.status(400).json({
                status: "ERROR",
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [users] = await pool.query(
            "SELECT id, name, email, password_hash, token_version FROM users WHERE email = ?",
            [normalizedEmail]
        );

        if(users.length === 0){
            return res.status(401).json({
                status: "ERROR",
                message: "Invalid email or password"
            });
        }

        const user = users[0];

        const isPasswordValid = await bcrypt.compare(password, user.password_hash);

        if(!isPasswordValid){
            return res.status(401).json({
                status: "ERROR",
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: user.id, tokenVersion: user.token_version },
            process.env.JWT_SECRET,
            {expiresIn: "1d"}
        );

        return res.status(200).json({
            status: "OK",
            message: "Login successful",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });

    } catch(error) {
        console.error("Login error: ", error.code);
        
        return res.status(500).json({
            status: "ERROR",
            message: "Something went wrong while logging in"
        });
    }
};

const getCurrentUser = async (req, res)=>{
    try{
        const [users] = await pool.query(
            "SELECT id, name, email, created_at FROM users WHERE id = ?",
            [req.user.id]
        );

        if(users.length === 0){
            return res.status(404).json({
                status: "ERROR",
                message: "User not found"
            });
        }

        const user = users[0];

        return res.status(200).json({
            status: "OK",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                created_at: user.created_at
            }
        });

    } catch(error){
        console.error("Get current user error: ", error.code);
        return res.status(500).json({
            status: "ERROR",
            message: "Something went wrong"
        });
    }
};

const updateName = async (req, res) => {
    const body = req.body;

    if (!body || typeof body.name !== "string" || Object.keys(body).length !== 1) {
        return res.status(400).json({
            status: "ERROR",
            message: "Provide only your name."
        });
    }

    const name = body.name.trim();

    if (!name || Array.from(name).length > 100) {
        return res.status(400).json({
            status: "ERROR",
            message: "Enter a name between 1 and 100 characters."
        });
    }

    try {
        await pool.query(
            "UPDATE users SET name = ? WHERE id = ?",
            [name, req.user.id]
        );

        return getCurrentUser(req, res);
    } catch (error) {
        console.error("Update name error:", error.code);
        return res.status(500).json({
            status: "ERROR",
            message: "Unable to update your name. Please try again."
        });
    }
};

const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};

    if (
        typeof currentPassword !== "string" || !currentPassword ||
        typeof newPassword !== "string" || Object.keys(req.body).length !== 2
    ) {
        return res.status(400).json({
            status: "ERROR",
            message: "Provide only the current password and new password."
        });
    }

    const passwordError = validateNewPassword(newPassword);
    if (passwordError) {
        return res.status(400).json({ status: "ERROR", message: passwordError });
    }

    const { id, tokenVersion } = req.user;
    const sessionInvalid = () => res.status(401).json({
        status: "ERROR",
        code: "SESSION_INVALID",
        message: "Please sign in again."
    });

    try {
        const [users] = await pool.query(
            "SELECT password_hash FROM users WHERE id = ? AND token_version = ?",
            [id, tokenVersion]
        );

        if (!users.length) {
            return sessionInvalid();
        }

        const matches = await bcrypt.compare(currentPassword, users[0].password_hash);
        if (!matches) {
            return res.status(403).json({
                status: "ERROR",
                message: "Current password is incorrect."
            });
        }

        if (await bcrypt.compare(newPassword, users[0].password_hash)) {
            return res.status(400).json({
                status: "ERROR",
                message: "Choose a password different from your current password."
            });
        }

        const hash = await bcrypt.hash(newPassword, 12);

        // A concurrent password change must invalidate this request too.
        const [result] = await pool.query(
            `UPDATE users
             SET password_hash = ?, token_version = token_version + 1
             WHERE id = ? AND token_version = ?`,
            [hash, id, tokenVersion]
        );

        if (result.affectedRows !== 1) {
            return sessionInvalid();
        }

        return res.status(200).json({
            status: "OK",
            message: "Password changed. Sign in again with your new password."
        });
    } catch (error) {
        console.error("Password change failed:", error.code);
        return res.status(500).json({
            status: "ERROR",
            message: "Unable to change your password. Please try again."
        });
    }
};

const deleteAccount = async (req, res) => {
    const { currentPassword } = req.body || {};

    if (
        typeof currentPassword !== "string" ||
        !currentPassword ||
        Object.keys(req.body).length !== 1
    ) {
        return res.status(400).json({
            status: "ERROR",
            message: "Provide only your current password."
        });
    }

    const { id, tokenVersion } = req.user;
    const sessionInvalid = () => res.status(401).json({
        status: "ERROR",
        code: "SESSION_INVALID",
        message: "Please sign in again."
    });

    try {
        const [users] = await pool.query(
            "SELECT password_hash FROM users WHERE id = ? AND token_version = ?",
            [id, tokenVersion]
        );

        if (!users.length) {
            return sessionInvalid();
        }

        const matches = await bcrypt.compare(currentPassword, users[0].password_hash);

        if (!matches) {
            return res.status(403).json({
                status: "ERROR",
                message: "Current password is incorrect."
            });
        }

        // Recheck the session after bcrypt in case the password changed meanwhile.
        const [result] = await pool.query(
            "DELETE FROM users WHERE id = ? AND token_version = ?",
            [id, tokenVersion]
        );

        if (result.affectedRows !== 1) {
            return sessionInvalid();
        }

        return res.status(200).json({
            status: "OK",
            message: "Your account and its applications have been deleted."
        });
    } catch (error) {
        console.error("Account deletion failed:", error.code);
        return res.status(500).json({
            status: "ERROR",
            message: "Could not confirm account deletion. Check your account before retrying."
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getCurrentUser,
    updateName,
    changePassword,
    deleteAccount
};
