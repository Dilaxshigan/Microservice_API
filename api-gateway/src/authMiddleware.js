const jwt = require("jsonwebtoken");
const { jwtSecret } = require("./config");

function authOptional(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return next();
  }
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, jwtSecret);
    attachUserToRequest(req, payload);
  } catch {
    // ignore invalid token for optional auth
  }
  return next();
}

function authRequired(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Missing Bearer token" });
  }
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, jwtSecret);
    attachUserToRequest(req, payload);
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

function attachUserToRequest(req, payload) {
  req.user = {
    id: payload.sub,
    email: payload.email,
    role: payload.role
  };
  req.headers["x-user-id"] = payload.sub;
  req.headers["x-user-email"] = payload.email;
  req.headers["x-user-role"] = payload.role;
}

module.exports = {
  authOptional,
  authRequired
};

