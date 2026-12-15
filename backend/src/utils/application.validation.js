const validStatuses = [
    "Applied",
    "Assessment",
    "Interview",
    "Offer",
    "Rejected"
];

const isValidDate = (value) => {
    if (typeof value !== "string") return false;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

    const date = new Date(`${value}T00:00:00.000Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value
    );
};

const validateApplication = (body) => {
    if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
    ) {
        return "Request body must be a valid object";
    }

    const allowedFields = [
        "company_name",
        "role",
        "application_link",
        "status",
        "applied_date",
        "deadline",
        "interview_date",
        "notes"
    ];

    const unexpectedFields = Object.keys(body).filter(
        field => !allowedFields.includes(field)
    );

    if (unexpectedFields.length > 0) {
        return `Unexpected fields: ${unexpectedFields.join(", ")}`;
    }

    if (
        typeof body.company_name !== "string" ||
        typeof body.role !== "string" ||
        !body.company_name.trim() ||
        !body.role.trim()
    ) {
        return "Valid company name and role are required";
    }

    if (
        body.status !== undefined &&
        (
            typeof body.status !== "string" ||
            !validStatuses.includes(body.status)
        )
    ) {
        return "Invalid application status";
    }

    const optionalStrings = {
        application_link: body.application_link,
        notes: body.notes
    };

    for (const [field, value] of Object.entries(optionalStrings)) {
        if (
            value !== undefined &&
            value !== null &&
            (typeof value !== "string" || !value.trim())
        ) {
            return `Invalid ${field}`;
        }
    }

    if (body.application_link) {
        try {
            const parsedUrl = new URL(body.application_link);

            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                throw new Error("Invalid protocol");
            }
        } catch {
            return "Application link must be a valid HTTP or HTTPS URL";
        }
    }

    const dateFields = {
        applied_date: body.applied_date,
        deadline: body.deadline,
        interview_date: body.interview_date
    };

    for (const [field, value] of Object.entries(dateFields)) {
        if (
            value !== undefined &&
            value !== null &&
            !isValidDate(value)
        ) {
            return `${field} must be a valid date in YYYY-MM-DD format`;
        }
    }

    return null;
};

module.exports = {
    validStatuses,
    isValidDate,
    validateApplication
};