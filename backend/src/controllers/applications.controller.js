const pool = require("../config/db");
const { validateApplication } = require("../utils/application.validation");

const createApplication = async (req, res) => {
    try {
        const validationError = validateApplication(req.body);

        if (validationError) {
            return res.status(400).json({
                status: "ERROR",
                message: validationError
            });
        }

        const {
            company_name,
            role,
            application_link,
            status,
            applied_date,
            deadline,
            interview_date,
            notes
        } = req.body;

        const [result] = await pool.query(
            `INSERT INTO applications
            (user_id, company_name, role, application_link, status,
             applied_date, deadline, interview_date, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                req.user.id,
                company_name.trim(),
                role.trim(),
                application_link ? application_link.trim() : null,
                status || "Applied",
                applied_date || null,
                deadline || null,
                interview_date || null,
                notes ? notes.trim() : null
            ]
        );

        return res.status(201).json({
            status: "OK",
            message: "Application created successfully",
            application: {
                id: result.insertId,
                company_name: company_name.trim(),
                role: role.trim(),
                application_link: application_link ? application_link.trim() : null,
                status: status || "Applied",
                applied_date: applied_date || null,
                deadline: deadline || null,
                interview_date: interview_date || null,
                notes: notes ? notes.trim() : null
            }
        });

    } catch (error) {
        console.error("Create application error:", error.code);

        return res.status(500).json({
            status: "ERROR",
            message: "Something went wrong while creating the application"
        });
    }
};

const getApplications = async (req, res) => {
    try {
        const { search, status } = req.query;

        const validStatuses = [
            "Applied",
            "Assessment",
            "Interview",
            "Offer",
            "Rejected"
        ];

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                status: "ERROR",
                message: "Invalid application status"
            });
        }

        let sql = `
            SELECT *
            FROM applications
            WHERE user_id = ?
        `;

        const params = [req.user.id];

        if (search) {
            sql += `
                AND (
                    company_name LIKE ?
                    OR role LIKE ?
                )
            `;

            params.push(`%${search}%`, `%${search}%`);
        }

        if (status) {
            sql += " AND status = ?";
            params.push(status);
        }

        sql += " ORDER BY created_at DESC";

        const [applications] = await pool.query(sql, params);

        return res.status(200).json({
            status: "OK",
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error("Get applications error:", error.code);

        return res.status(500).json({
            status: "ERROR",
            message: "Something went wrong while fetching applications"
        });
    }
};

const updateApplication = async (req, res) => {
    try {

        const validationError = validateApplication(req.body);

        if (validationError) {
            return res.status(400).json({
                status: "ERROR",
                message: validationError
            });
        }
        const { id } = req.params;

        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                status: "ERROR",
                message: "Invalid application ID"
            });
        }

        const {
            company_name,
            role,
            application_link,
            status,
            applied_date,
            deadline,
            interview_date,
            notes
        } = req.body;

        const [existingApplications] = await pool.query(
            "SELECT id FROM applications WHERE id = ? AND user_id = ?",
            [id, req.user.id]
        );

        if (existingApplications.length === 0) {
            return res.status(404).json({
                status: "ERROR",
                message: "Application not found"
            });
        }

        await pool.query(
            `UPDATE applications
             SET company_name = ?,
                 role = ?,
                 application_link = ?,
                 status = ?,
                 applied_date = ?,
                 deadline = ?,
                 interview_date = ?,
                 notes = ?
             WHERE id = ? AND user_id = ?`,
            [
                company_name.trim(),
                role.trim(),
                application_link ? application_link.trim() : null,
                status || "Applied",
                applied_date || null,
                deadline || null,
                interview_date || null,
                notes ? notes.trim() : null,
                id,
                req.user.id
            ]
        );

        return res.status(200).json({
            status: "OK",
            message: "Application updated successfully"
        });

    } catch (error) {
        console.error("Update application error:", error.code);

        return res.status(500).json({
            status: "ERROR",
            message: "Something went wrong while updating the application"
        });
    }
};

const deleteApplication = async (req, res) => {
    try{
        const { id } = req.params;

        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                status: "ERROR",
                message: "Invalid application ID"
            });
        }

        const [existingApplications] = await pool.query(
            "SELECT id FROM applications WHERE id = ? AND user_id = ?",
            [id, req.user.id]
        );

        if (existingApplications.length === 0) {
            return res.status(404).json({
                status: "ERROR",
                message: "Application not found"
            });
        }

        await pool.query(
            "DELETE FROM applications WHERE id = ? AND user_id = ?",
            [id, req.user.id]
        );

        return res.status(200).json({
            status: "OK",
            message: "Application deleted successfully"
        });    
    }catch(error){
        console.error("Delete application error: ", error.code);
        return res.status(500).json({
            status: "ERROR",
            message: "Something went wrong while deleting the application"
        });
    }
};

const getApplicationStats = async (req, res) => {
    try {
        const [stats] = await pool.query(
            `
                SELECT
                    COUNT(*) AS total,
                    SUM(CASE WHEN status = 'Applied' THEN 1 ELSE 0 END) AS applied,
                    SUM(CASE WHEN status = 'Assessment' THEN 1 ELSE 0 END) AS assessment,
                    SUM(CASE WHEN status = 'Interview' THEN 1 ELSE 0 END) AS interview,
                    SUM(CASE WHEN status = 'Offer' THEN 1 ELSE 0 END) AS offer,
                    SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) AS rejected
                FROM applications
                WHERE user_id = ?
            `,
            [req.user.id]
        );

        const numericStats = Object.fromEntries(
            Object.entries(stats[0]).map(([key, value]) => [
                key,
                Number(value)
            ])
        );

        return res.status(200).json({
            status: "OK",
            stats: numericStats
        });

    } catch (error) {
        console.error("Get application stats error:", error.code);

        return res.status(500).json({
            status: "ERROR",
            message: "Something went wrong while fetching application statistics"
        });
    }
};

module.exports = { createApplication, getApplications, updateApplication, deleteApplication, getApplicationStats };
