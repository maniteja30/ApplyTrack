const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const registerUser = async (req, res) => {
    try{
        const {name, email, password} = req.body;
        if(!name || !email || !password){
            return res.status(400).json({
                status: "ERROR",
                message: "Name, email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if(!emailRegex.test(normalizedEmail)){
            return res.status(400).json({
                status: "ERROR",
                message: "Please provide a valid email address"
            });
        }

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
        if(!passwordRegex.test(password)){
            return res.status(400).json({
                status: "ERROR",
                message: "Password must contain at least 8 characters, 1 uppercase letter, 1 lowercase letter and 1 number"
            });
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
            { id: result.insertId },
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
        console.error("Registration error:", error);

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
        const {email, password} = req.body;
        
        if(typeof email !== "string" || typeof password !== "string" || !email.trim() || !password){
            return res.status(400).json({
                status: "ERROR",
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [users] = await pool.query(
            "SELECT id, name, email, password_hash FROM users WHERE email = ?",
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
            {id: user.id},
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
        console.error("Login error: ", error);
        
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
        console.error("Get current user error: ", error);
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

module.exports = { registerUser, loginUser, getCurrentUser, updateName };
