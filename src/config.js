require("dotenv").config();
const isProd = process.env.NODE_ENV === "production";
module.exports = {
  port: Number(process.env.PORT || 3000),
  jwtSecret: process.env.JWT_SECRET || "development-only-change-me",
  accessExpire: process.env.ACCESS_TOKEN_EXPIRE || "15m",
  refreshDays: Number(process.env.REFRESH_TOKEN_DAYS || 7),
  nvidiaKey: process.env.NVIDIA_API_KEY,
  nvidiaModel:
    process.env.NVIDIA_MODEL || "nvidia/llama-3.1-nemotron-ultra-253b-v1",
  corsOrigin: process.env.CORS_ORIGIN || "*",
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  storageBucket: process.env.SUPABASE_STORAGE_BUCKET || "produk",
  postgresUrl: process.env.POSTGRES_URL,
  sequelizeOptions: {
    dialect: "postgres",
    logging: false,
    dialectOptions: isProd
      ? { ssl: { require: true, rejectUnauthorized: false } }
      : {},
  },
};
