const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.create({ email, password: await bcrypt.hash(password, 10) });
    res.json({ id: user._id });
  } catch {
    res.status(400).json({ error: "Email already exists or invalid data" });
  }
});

router.post("/login", async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user || !(await bcrypt.compare(req.body.password, user.password)))
    return res.status(400).json({ error: "Invalid credentials" });
  res.json({ token: jwt.sign({ id: user._id }, process.env.JWT_SECRET) });
});

module.exports = router;