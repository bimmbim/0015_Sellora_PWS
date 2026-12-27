const { Sequelize, DataTypes } = require("sequelize");
const pg = require("pg");
const config = require("../config");
const sequelize = new Sequelize(
  config.postgresUrl || "postgres://localhost/sellora",
  { ...config.sequelizeOptions, dialectModule: pg },
);
const User = sequelize.define(
  "User",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    nama: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    password: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM("owner", "staf"), allowNull: false },
    created_at: { type: DataTypes.DATE, defaultValue: Sequelize.NOW },
  },
  { tableName: "users", timestamps: false },
);
const RefreshToken = sequelize.define(
  "RefreshToken",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    token_hash: { type: DataTypes.STRING, allowNull: false },
    expires_at: { type: DataTypes.DATE, allowNull: false },
  },
  { tableName: "refresh_tokens", timestamps: false },
);
const Kategori = sequelize.define(
  "Kategori",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    nama_kategori: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    deskripsi: DataTypes.STRING(255),
  },
  { tableName: "kategori", timestamps: false },
);
const Produk = sequelize.define(
  "Produk",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    kategori_id: { type: DataTypes.INTEGER, allowNull: false },
    nama: { type: DataTypes.STRING(100), allowNull: false },
    harga: { type: DataTypes.INTEGER, allowNull: false },
    stok: { type: DataTypes.INTEGER, allowNull: false },
    deskripsi: DataTypes.TEXT,
    foto: DataTypes.STRING,
  },
  { tableName: "produk", timestamps: false },
);
const SesiLive = sequelize.define(
  "SesiLive",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    user_id: DataTypes.INTEGER,
    judul: DataTypes.STRING(100),
    platform: DataTypes.STRING,
    tanggal: DataTypes.DATEONLY,
    jam_mulai: DataTypes.TIME,
    jam_selesai: DataTypes.TIME,
    status: DataTypes.STRING,
    catatan: DataTypes.TEXT,
  },
  { tableName: "sesi_live", timestamps: false },
);
const Pesanan = sequelize.define(
  "Pesanan",
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    sesi_live_id: DataTypes.INTEGER,
    produk_id: DataTypes.INTEGER,
    user_id: DataTypes.INTEGER,
    nama_pembeli: DataTypes.STRING(100),
    jumlah: DataTypes.INTEGER,
    harga_satuan: DataTypes.INTEGER,
    total_harga: DataTypes.INTEGER,
    status_pembayaran: DataTypes.STRING,
    status_pesanan: DataTypes.STRING,
    catatan: DataTypes.TEXT,
    created_at: { type: DataTypes.DATE, defaultValue: Sequelize.NOW },
  },
  { tableName: "pesanan", timestamps: false },
);
User.hasMany(RefreshToken, { foreignKey: "user_id" });
RefreshToken.belongsTo(User, { foreignKey: "user_id" });
Kategori.hasMany(Produk, { foreignKey: "kategori_id" });
Produk.belongsTo(Kategori, { foreignKey: "kategori_id" });
SesiLive.hasMany(Pesanan, { foreignKey: "sesi_live_id" });
Pesanan.belongsTo(SesiLive, { foreignKey: "sesi_live_id" });
Produk.hasMany(Pesanan, { foreignKey: "produk_id" });
Pesanan.belongsTo(Produk, { foreignKey: "produk_id" });
User.hasMany(Pesanan, { foreignKey: "user_id" });
Pesanan.belongsTo(User, { foreignKey: "user_id" });
module.exports = {
  sequelize,
  User,
  RefreshToken,
  Kategori,
  Produk,
  SesiLive,
  Pesanan,
};
