
export const validateComplaintData = (data) => {
    const errors = [];

    // Required fields
    if (!data.description || data.description.trim() === '') {
        errors.push('Description is required');
    }

    if (!data.category || data.category.trim() === '') {
        errors.push('Category is required');
    }

    // Validate description length
    if (data.description && data.description.length > 2000) {
        errors.push('Description cannot exceed 2000 characters');
    }

    // Validate category options
    const validCategories = [
        'Workplace Harassment',
        'Cyber Bullying',
        'Online Stalking',
        'Image Abuse',
        'Identity Theft',
        'Defamation',
        'Public Safety',
        'Cyber Crime',
        'Other'
    ];

    if (data.category && !validCategories.includes(data.category)) {
        errors.push('Invalid category selected');
    }

    // Validate email format if provided
    if (data.email && data.email.trim() !== '') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            errors.push('Invalid email format');
        }
    }

    // Validate phone format if provided (basic validation)
    if (data.phone && data.phone.trim() !== '') {
        const phoneRegex = /^[+]?[\d\s-]{10,}$/;
        if (!phoneRegex.test(data.phone.replace(/\s/g, ''))) {
            errors.push('Invalid phone number format');
        }
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

/**
 * Validates file uploads
 * @param {Array} files - Array of uploaded files
 * @returns {Object} - { isValid: boolean, errors: string[] }
 */
export const validateFiles = (files) => {
    const errors = [];
    const maxFileSize = 25 * 1024 * 1024; // 25MB
    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'video/mp4',
        'audio/mpeg',
        'audio/mp3'
    ];

    if (files && files.length > 0) {
        files.forEach((file, index) => {
            // Check file size
            if (file.size > maxFileSize) {
                errors.push(`File ${index + 1} exceeds maximum size of 25MB`);
            }

            // Check file type
            if (!allowedTypes.includes(file.mimetype)) {
                errors.push(`File ${index + 1} has an unsupported format`);
            }
        });
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

/**
 * Sanitizes input data to prevent XSS
 * @param {string} input - Input string to sanitize
 * @returns {string} - Sanitized string
 */
export const sanitizeInput = (input) => {
    if (typeof input !== 'string') return input;
    return input
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .trim();
};

/**
 * Middleware to validate complaint submission
 */
export const validateComplaintMiddleware = (req, res, next) => {
    const dataValidation = validateComplaintData(req.body);
    const fileValidation = validateFiles(req.files);

    const allErrors = [...dataValidation.errors, ...fileValidation.errors];

    if (allErrors.length > 0) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: allErrors
        });
    }

    // Sanitize text inputs
    req.body.description = sanitizeInput(req.body.description);
    req.body.category = sanitizeInput(req.body.category);
    if (req.body.name) req.body.name = sanitizeInput(req.body.name);
    if (req.body.email) req.body.email = sanitizeInput(req.body.email);
    if (req.body.phone) req.body.phone = sanitizeInput(req.body.phone);

    next();
};
