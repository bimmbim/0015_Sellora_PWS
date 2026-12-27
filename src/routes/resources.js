const router = require("express").Router();
const { Op } = require("sequelize");
const productView = (p) => ({
  id: p.id,
  kategori_id: p.kategori_id,
  nama_kategori:
    p.Kategori?.nama_kategori ||
    p.kategori?.nama_kategori ||
    p.nama_kategori ||
    null,
  nama: p.nama,
  harga: p.harga,
  stok: p.stok,
  deskripsi: p.deskripsi || null,
  foto: p.foto || null,
});
const orderView = (p) => ({
  id: p.id,
  sesi_live_id: p.sesi_live_id,
  sesi_judul: p.SesiLive?.judul || null,
  produk_id: p.produk_id,
  produk_nama: p.Produk?.nama || null,
  nama_pembeli: p.nama_pembeli,
  jumlah: p.jumlah,
  harga_satuan: p.harga_satuan,
  total_harga: p.total_harga,
  status_pembayaran: p.status_pembayaran,
  status_pesanan: p.status_pesanan,
  catatan: p.catatan || null,
  pencatat_nama: p.User?.nama || null,
  created_at: p.created_at,
});
const auth = require("../middleware/auth");
const { owner } = auth;
const { Kategori, Produk, SesiLive, Pesanan, User } = require("../models");
const { success, failure } = require("../utils/response");
const crud = (path, Model, searchField, ownerOnly = true) => {
  router.get("/" + path, auth, async (req, res, next) => {
    try {
      const where = req.query.search
        ? { [searchField]: { [Op.iLike]: `%${req.query.search}%` } }
        : {};
      const rows = await Model.findAll({
        where,
        order: [["id", "DESC"]],
        include:
          path === "produk"
            ? [{ model: Kategori, attributes: ["nama_kategori"] }]
            : [],
      });
      success(res, path === "produk" ? rows.map(productView) : rows);
    } catch (e) {
      next(e);
    }
  });
  router.get("/" + path + "/:id", auth, async (req, res, next) => {
    try {
      const row = await Model.findByPk(req.params.id, {
        include:
          path === "produk"
            ? [{ model: Kategori, attributes: ["nama_kategori"] }]
            : [],
      });
      if (!row) return failure(res, "Data tidak ditemukan", 404);
      success(res, path === "produk" ? productView(row) : row);
    } catch (e) {
      next(e);
    }
  });
  router.post(
    "/" + path,
    auth,
    ownerOnly ? owner : (req, res, next) => next(),
    async (req, res, next) => {
      try {
        const payload = { ...req.body };
        if (path === "sesi-live") {
          payload.user_id = req.user.user_id;
          payload.status = payload.status || "Direncanakan";
        }
        const row = await Model.create(payload);
        success(res, row, `${path} berhasil ditambahkan`, 201);
      } catch (e) {
        next(e);
      }
    },
  );
  router.put(
    "/" + path + "/:id",
    auth,
    ownerOnly ? owner : (req, res, next) => next(),
    async (req, res, next) => {
      try {
        const row = await Model.findByPk(req.params.id);
        if (!row) return failure(res, "Data tidak ditemukan", 404);
        await row.update(req.body);
        success(res, row, `${path} berhasil diupdate`);
      } catch (e) {
        next(e);
      }
    },
  );
  router.delete(
    "/" + path + "/:id",
    auth,
    ownerOnly ? owner : (req, res, next) => next(),
    async (req, res, next) => {
      try {
        const row = await Model.findByPk(req.params.id);
        if (!row) return failure(res, "Data tidak ditemukan", 404);
        if (
          path === "kategori" &&
          (await Produk.count({ where: { kategori_id: req.params.id } }))
        )
          return failure(res, "Kategori masih dipakai oleh produk");
        if (
          path === "produk" &&
          (await Pesanan.count({ where: { produk_id: req.params.id } }))
        )
          return failure(res, "Produk sudah dipakai pada pesanan");
        if (
          path === "sesi-live" &&
          (await Pesanan.count({ where: { sesi_live_id: req.params.id } }))
        )
          return failure(res, "Sesi live sudah memiliki pesanan");
        await row.destroy();
        success(res, null, `${path} berhasil dihapus`);
      } catch (e) {
        next(e);
      }
    },
  );
};
crud("kategori", Kategori, "nama_kategori");
crud("produk", Produk, "nama");
crud("sesi-live", SesiLive, "judul");
router.get("/staf/:id", auth, owner, async (req, res, next) => {
  try {
    const u = await User.findOne({
      where: { id: req.params.id, role: "staf" },
      attributes: ["id", "nama", "email", "role"],
    });
    if (!u) return failure(res, "Data tidak ditemukan", 404);
    success(res, u);
  } catch (e) {
    next(e);
  }
});
router.get("/staf", auth, owner, async (req, res, next) => {
  try {
    const w = { role: "staf" };
    if (req.query.search)
      w[Op.or] = [
        { nama: { [Op.iLike]: `%${req.query.search}%` } },
        { email: { [Op.iLike]: `%${req.query.search}%` } },
      ];
    success(
      res,
      await User.findAll({
        where: w,
        attributes: ["id", "nama", "email", "role"],
      }),
    );
  } catch (e) {
    next(e);
  }
});
router.post("/staf", auth, owner, async (req, res, next) => {
  try {
    const bcrypt = require("bcryptjs");
    const u = await User.create({
      nama: req.body.nama,
      email: req.body.email,
      password: await bcrypt.hash(req.body.password, 10),
      role: "staf",
    });
    success(
      res,
      { id: u.id, nama: u.nama, email: u.email, role: u.role },
      "Staf berhasil ditambahkan",
      201,
    );
  } catch (e) {
    next(e);
  }
});
router.put("/staf/:id", auth, owner, async (req, res, next) => {
  try {
    const u = await User.findOne({
      where: { id: req.params.id, role: "staf" },
    });
    if (!u) return failure(res, "Data tidak ditemukan", 404);
    const b = { ...req.body };
    if (b.password) {
      b.password = await require("bcryptjs").hash(b.password, 10);
    } else delete b.password;
    await u.update(b);
    success(res, null, "Staf berhasil diupdate");
  } catch (e) {
    next(e);
  }
});
router.delete("/staf/:id", auth, owner, async (req, res, next) => {
  const n = await User.destroy({ where: { id: req.params.id, role: "staf" } });
  return n
    ? success(res, null, "Staf berhasil dihapus")
    : failure(res, "Data tidak ditemukan", 404);
});
router.get("/pesanan", auth, async (req, res, next) => {
  try {
    const where = {};
    if (req.query.search)
      where.nama_pembeli = { [Op.iLike]: `%${req.query.search}%` };
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 20)));
    const page = Math.max(1, Number(req.query.page || 1));
    const result = await Pesanan.findAndCountAll({
      where,
      limit,
      offset: (page - 1) * limit,
      order: [
        ["created_at", "DESC"],
        ["id", "DESC"],
      ],
      include: [
        { model: SesiLive, attributes: ["judul"] },
        { model: Produk, attributes: ["nama"] },
        { model: User, attributes: ["nama"] },
      ],
    });
    success(res, {
      items: result.rows.map(orderView),
      page,
      total_pages: Math.max(1, Math.ceil(result.count / limit)),
    });
  } catch (e) {
    next(e);
  }
});
router.get("/pesanan/:id", auth, async (req, res, next) => {
  try {
    const r = await Pesanan.findByPk(req.params.id, {
      include: [
        { model: SesiLive, attributes: ["judul"] },
        { model: Produk, attributes: ["nama"] },
        { model: User, attributes: ["nama"] },
      ],
    });
    if (!r) return failure(res, "Data tidak ditemukan", 404);
    success(res, orderView(r));
  } catch (e) {
    next(e);
  }
});
router.post("/pesanan", auth, async (req, res, next) => {
  const { sequelize } = require("../models");
  const tx = await sequelize.transaction();
  try {
    const s = await SesiLive.findByPk(req.body.sesi_live_id, {
      transaction: tx,
    });
    if (!s) {
      await tx.rollback();
      return failure(res, "Data tidak ditemukan", 404);
    }
    const p = await Produk.findByPk(req.body.produk_id, {
      transaction: tx,
      lock: tx.LOCK.UPDATE,
    });
    if (!p) {
      await tx.rollback();
      return failure(res, "Data tidak ditemukan", 404);
    }
    const qty = Number(req.body.jumlah);
    if (!Number.isInteger(qty) || qty < 1) {
      await tx.rollback();
      return failure(res, "Jumlah wajib lebih dari 0");
    }
    if (qty > p.stok) {
      const left = p.stok;
      await tx.rollback();
      return failure(res, `Stok tidak cukup (tersisa ${left})`);
    }
    const r = await Pesanan.create(
      {
        ...req.body,
        user_id: req.user.user_id,
        harga_satuan: p.harga,
        total_harga: p.harga * qty,
        status_pembayaran: "Belum Dibayar",
        status_pesanan: "Baru",
      },
      { transaction: tx },
    );
    await p.decrement("stok", { by: qty, transaction: tx });
    await tx.commit();
    success(res, { id: r.id }, "Pesanan berhasil dibuat", 201);
  } catch (e) {
    if (!tx.finished) await tx.rollback();
    next(e);
  }
});
router.put("/pesanan/:id", auth, async (req, res, next) => {
  const { sequelize } = require("../models");
  const tx = await sequelize.transaction();
  try {
    const r = await Pesanan.findByPk(req.params.id, {
      transaction: tx,
      lock: tx.LOCK.UPDATE,
    });
    if (!r) {
      await tx.rollback();
      return failure(res, "Data tidak ditemukan", 404);
    }
    if (r.status_pesanan === "Batal") {
      await tx.rollback();
      return failure(res, "Pesanan yang dibatalkan tidak dapat diubah");
    }
    const qty =
      req.body.jumlah === undefined ? r.jumlah : Number(req.body.jumlah);
    if (!Number.isInteger(qty) || qty < 1) {
      await tx.rollback();
      return failure(res, "Jumlah wajib lebih dari 0");
    }
    const p = await Produk.findByPk(r.produk_id, {
      transaction: tx,
      lock: tx.LOCK.UPDATE,
    });
    const diff = qty - r.jumlah;
    if (diff > 0 && diff > p.stok) {
      await tx.rollback();
      return failure(res, `Stok tidak cukup (tersisa ${p.stok})`);
    }
    if (diff !== 0) await p.decrement("stok", { by: diff, transaction: tx });
    const wasCancelled = r.status_pesanan === "Batal";
    const becomingCancelled = req.body.status_pesanan === "Batal";
    if (becomingCancelled && !wasCancelled)
      await p.increment("stok", { by: qty, transaction: tx });
    const editable = {};
    for (const key of [
      "nama_pembeli",
      "jumlah",
      "catatan",
      "status_pembayaran",
      "status_pesanan",
    ])
      if (Object.prototype.hasOwnProperty.call(req.body, key))
        editable[key] = req.body[key];
    await r.update(
      { ...editable, jumlah: qty, total_harga: r.harga_satuan * qty },
      { transaction: tx },
    );
    await tx.commit();
    success(res, null, "Pesanan berhasil diupdate");
  } catch (e) {
    if (!tx.finished) await tx.rollback();
    next(e);
  }
});
router.delete("/pesanan/:id", auth, owner, async (req, res, next) => {
  try {
    const r = await Pesanan.findByPk(req.params.id);
    if (!r) return failure(res, "Data tidak ditemukan", 404);
    await r.destroy();
    success(res, null, "Pesanan berhasil dihapus");
  } catch (e) {
    next(e);
  }
});
router.post(
  "/produk/:id/foto",
  auth,
  owner,
  require("multer")({
    storage: require("multer").memoryStorage(),
    limits: { fileSize: 2097152 },
    fileFilter: (req, file, cb) =>
      cb(null, ["image/jpeg", "image/png"].includes(file.mimetype)),
  }).single("foto"),
  async (req, res, next) => {
    try {
      if (!req.file)
        return failure(res, "Foto harus JPG atau PNG dan maksimal 2 MB");
      const p = await Produk.findByPk(req.params.id);
      if (!p) return failure(res, "Data tidak ditemukan", 404);
      const {
        supabaseUrl,
        supabaseServiceKey,
        storageBucket,
      } = require("../config");
      if (!supabaseUrl || !supabaseServiceKey)
        return failure(res, "Penyimpanan foto belum dikonfigurasi", 503);
      const ext = req.file.mimetype === "image/png" ? "png" : "jpg";
      const name =
        "produk/" +
        require("crypto").randomBytes(16).toString("hex") +
        "." +
        ext;
      const upload = await fetch(
        `${supabaseUrl}/storage/v1/object/${storageBucket}/${name}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${supabaseServiceKey}`,
            "Content-Type": req.file.mimetype,
            "x-upsert": "false",
          },
          body: req.file.buffer,
        },
      );
      if (!upload.ok) return failure(res, "Foto gagal diunggah", 502);
      const foto = `${supabaseUrl}/storage/v1/object/public/${storageBucket}/${name}`;
      await p.update({ foto });
      success(res, { foto }, "Foto berhasil diunggah");
    } catch (e) {
      next(e);
    }
  },
);
router.get("/rekap/ringkasan", auth, owner, async (req, res, next) => {
  try {
    const [rows] = await require("../models").sequelize.query(
      "SELECT COALESCE(SUM(CASE WHEN status_pembayaran='Dibayar' AND status_pesanan <> 'Batal' THEN total_harga ELSE 0 END),0) AS total_omzet, COUNT(CASE WHEN status_pesanan <> 'Batal' THEN 1 END) AS jumlah_pesanan, COUNT(DISTINCT sesi_live_id) AS jumlah_sesi FROM pesanan",
    );
    success(res, rows[0]);
  } catch (e) {
    next(e);
  }
});
router.get("/rekap/sesi", auth, owner, async (req, res, next) => {
  try {
    const [rows] = await require("../models").sequelize.query(
      "SELECT s.id AS sesi_live_id,s.judul,s.tanggal,COALESCE(SUM(CASE WHEN p.status_pembayaran='Dibayar' AND p.status_pesanan <> 'Batal' THEN p.total_harga ELSE 0 END),0) AS omzet FROM sesi_live s LEFT JOIN pesanan p ON p.sesi_live_id=s.id GROUP BY s.id,s.judul,s.tanggal ORDER BY s.tanggal DESC,s.id DESC LIMIT 10",
    );
    success(res, rows.reverse());
  } catch (e) {
    next(e);
  }
});
router.get("/rekap/produk-terlaris", auth, owner, async (req, res, next) => {
  try {
    const [rows] = await require("../models").sequelize.query(
      "SELECT p.id AS produk_id,p.nama,COALESCE(SUM(CASE WHEN o.status_pesanan <> 'Batal' THEN o.jumlah ELSE 0 END),0) AS total_terjual FROM produk p LEFT JOIN pesanan o ON o.produk_id=p.id GROUP BY p.id,p.nama ORDER BY total_terjual DESC LIMIT 5",
    );
    success(res, rows);
  } catch (e) {
    next(e);
  }
});
module.exports = router;
