const router = require("express").Router();
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User, RefreshToken } = require("../models");
const { jwtSecret, accessExpire, refreshDays } = require("../config");
const { success, failure } = require("../utils/response");
const userView = (u) => ({
  id: u.id,
  nama: u.nama,
  email: u.email,
  role: u.role,
});
const token = () => crypto.randomBytes(32).toString("hex");
router.post("/register", async (req, res, next) => {
  try {
    const { nama, email, password } = req.body;
    if (!nama || !email || !password)
      return failure(res, "Email, password, dan nama wajib diisi");
    if (password.length < 8) return failure(res, "Password minimal 8 karakter");
    const u = await User.create({
      nama,
      email,
      password: await bcrypt.hash(password, 10),
      role: "owner",
    });
    success(res, userView(u), "Registrasi berhasil", 201);
  } catch (e) {
    next(e);
  }
});
router.post("/login", async (req, res, next) => {
  try {
    const u = await User.findOne({ where: { email: req.body.email } });
    if (!u || !(await bcrypt.compare(req.body.password || "", u.password)))
      return failure(res, "Email atau password salah", 401);
    const refresh = token();
    await RefreshToken.create({
      user_id: u.id,
      token_hash: crypto.createHash("sha256").update(refresh).digest("hex"),
      expires_at: new Date(Date.now() + refreshDays * 86400000),
    });
    success(
      res,
      {
        access_token: jwt.sign({ user_id: u.id, role: u.role }, jwtSecret, {
          expiresIn: accessExpire,
        }),
        refresh_token: refresh,
        user: userView(u),
      },
      "Login berhasil",
    );
  } catch (e) {
    next(e);
  }
});
router.post("/refresh", async (req, res, next) => {
  try {
    const hash = crypto
      .createHash("sha256")
      .update(req.body.refresh_token || "")
      .digest("hex");
    const r = await RefreshToken.findOne({ where: { token_hash: hash } });
    if (!r || r.expires_at < new Date())
      return failure(res, "Refresh token tidak valid atau kadaluarsa", 401);
    const u = await User.findByPk(r.user_id);
    await r.destroy();
    const fresh = token();
    await RefreshToken.create({
      user_id: u.id,
      token_hash: crypto.createHash("sha256").update(fresh).digest("hex"),
      expires_at: new Date(Date.now() + refreshDays * 86400000),
    });
    success(
      res,
      {
        access_token: jwt.sign({ user_id: u.id, role: u.role }, jwtSecret, {
          expiresIn: accessExpire,
        }),
        refresh_token: fresh,
      },
      "Token berhasil diperbarui",
    );
  } catch (e) {
    next(e);
  }
});
router.post("/logout", async (req, res, next) => {
  try {
    const hash = crypto
      .createHash("sha256")
      .update(req.body.refresh_token || "")
      .digest("hex");
    await RefreshToken.destroy({ where: { token_hash: hash } });
    success(res, null, "Berhasil logout");
  } catch (e) {
    next(e);
  }
});
module.exports = router;
