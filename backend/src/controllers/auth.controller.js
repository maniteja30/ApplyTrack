const bcrypt = require("bcrypt");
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

        return res.status(201).json({
            status: "OK",
            message: "User registered successfully",
            user:{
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

module.exports = {registerUser};