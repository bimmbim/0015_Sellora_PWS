exports.success = (res, data = null, message = "Berhasil", status = 200) =>
  res.status(status).json({ success: true, message, data });
exports.failure = (res, message, status = 400) =>
  res.status(status).json({ success: false, message });
