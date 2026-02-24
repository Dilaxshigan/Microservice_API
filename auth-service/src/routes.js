const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./models/User");
const redis = require("./redis");
const { jwtSecret } = require("./config");

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      role: user.role
    },
    jwtSecret,
    { expiresIn: "1h" }
  );
}

router.post("/register", async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ message: "User already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, passwordHash, role: role || "user" });

  const token = signToken(user);
  res.status(201).json({
    token,
    user: { id: user._id, email: user.email, role: user.role }
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = signToken(user);
  res.json({
    token,
    user: { id: user._id, email: user.email, role: user.role }
  });
});

router.post("/logout", async (req, res) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;

  if (!token) {
    return res.status(400).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    const expSeconds = decoded.exp;
    const ttl = expSeconds - Math.floor(Date.now() / 1000);
    if (ttl > 0) {
      await redis.set(`bl:${token}`, "1", "EX", ttl);
    }
  } catch {
    // ignore invalid token on logout
  }

  return res.status(200).json({ message: "Logged out" });
});

router.get("/me", async (req, res) => {
  const userId = req.headers["x-user-id"];
  const userEmail = req.headers["x-user-email"];
  const userRole = req.headers["x-user-role"];

  if (!userId) {
    return res.status(401).json({ message: "Unauthenticated" });
  }

  res.json({
    id: userId,
    email: userEmail,
    role: userRole
  });
});

module.exports = router;

