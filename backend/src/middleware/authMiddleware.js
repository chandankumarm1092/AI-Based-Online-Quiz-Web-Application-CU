const jwt = require("jsonwebtoken");
const pool = require("../config/db");
const asyncHandler = require("../utils/asyncHandler");
const HttpError = require("../utils/httpError");

const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    throw new HttpError(401, "Authentication required");
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new HttpError(401, "Invalid or expired token");
  }

  const [users] = await pool.execute(
    "SELECT id, name, email, role FROM users WHERE id = ?",
    [payload.sub]
  );

  if (!users.length) {
    throw new HttpError(401, "User no longer exists");
  }

  req.user = users[0];
  next();
});

function authorize(...roles) {
  return function roleGuard(req, res, next) {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new HttpError(403, "Forbidden"));
    }

    return next();
  };
}

module.exports = {
  authenticate,
  authorize
};
