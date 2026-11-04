const jwt = require("jsonwebtoken");

const authenticate = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const token = authHeader.split(" ")[1];

        // algorithm pin kar diya, token apna algorithm khud decide na kare
        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET, {
            algorithms: ["HS256"]
        });

        req.user = decoded;

        next();
    } catch (error) {
        // token ki galti (expire, tampered, malformed) = 401
        if (
            error.name === "TokenExpiredError" ||
            error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired access token"
            });
        }

        // baaki (jaise JWT_ACCESS_SECRET set hi nahi hai) server ki galti hai,
        // isko 401 bolenge to frontend bekar me refresh loop me fas jayega
        return next(error);
    }
};

module.exports = authenticate;