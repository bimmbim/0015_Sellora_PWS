const response = {
  description: "Response API",
  content: {
    "application/json": { schema: { $ref: "#/components/schemas/Response" } },
  },
};
const auth = { bearerAuth: [] };
const id = {
  name: "id",
  in: "path",
  required: true,
  schema: { type: "integer" },
};
const crud = (name, fields) => ({
  get: {
    summary: `List/search ${name}`,
    security: [auth],
    parameters: [{ name: "search", in: "query", schema: { type: "string" } }],
    responses: { 200: response, 401: response },
  },
  post: {
    summary: `Create ${name}`,
    security: [auth],
    requestBody: {
      required: true,
      content: {
        "application/json": { schema: { type: "object", properties: fields } },
      },
    },
    responses: { 201: response, 400: response, 401: response, 403: response },
  },
});
const detail = (name, fields) => ({
  get: {
    summary: `Get ${name}`,
    security: [auth],
    parameters: [id],
    responses: { 200: response, 404: response },
  },
  put: {
    summary: `Update ${name}`,
    security: [auth],
    parameters: [id],
    requestBody: {
      content: {
        "application/json": { schema: { type: "object", properties: fields } },
      },
    },
    responses: { 200: response, 400: response, 404: response },
  },
  delete: {
    summary: `Delete ${name}`,
    security: [auth],
    parameters: [id],
    responses: { 200: response, 400: response, 403: response, 404: response },
  },
});
const fields = {
  nama_kategori: { type: "string", maxLength: 50 },
  deskripsi: { type: "string", nullable: true },
};
const openapi = {
  openapi: "3.0.3",
  info: { title: "Sellora API", version: "1.0.0" },
  servers: [{ url: "https://0015-sellora-pws-mu.vercel.app" }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      Response: {
        type: "object",
        required: ["success", "message", "data"],
        properties: {
          success: { type: "boolean" },
          message: { type: "string" },
          data: {
            oneOf: [
              { $ref: "#/components/schemas/User" },
              { $ref: "#/components/schemas/Category" },
              { $ref: "#/components/schemas/Product" },
              { $ref: "#/components/schemas/Session" },
              { $ref: "#/components/schemas/Order" },
              { $ref: "#/components/schemas/Paginated" },
            ],
            nullable: true,
          },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "integer" },
          nama: { type: "string" },
          email: { type: "string", format: "email" },
          role: { type: "string", enum: ["owner", "staf"] },
        },
      },
      Category: {
        type: "object",
        properties: {
          id: { type: "integer" },
          nama_kategori: { type: "string", maxLength: 50 },
          deskripsi: { type: "string", nullable: true },
        },
      },
      Product: {
        type: "object",
        properties: {
          id: { type: "integer" },
          kategori_id: { type: "integer" },
          nama_kategori: { type: "string" },
          nama: { type: "string" },
          harga: { type: "integer" },
          stok: { type: "integer" },
          deskripsi: { type: "string", nullable: true },
          foto: { type: "string", nullable: true },
        },
      },
      Session: {
        type: "object",
        properties: {
          id: { type: "integer" },
          user_id: { type: "integer" },
          judul: { type: "string" },
          platform: { type: "string", enum: ["TikTok", "Shopee"] },
          tanggal: { type: "string", format: "date" },
          jam_mulai: { type: "string" },
          jam_selesai: { type: "string", nullable: true },
          status: { type: "string" },
          catatan: { type: "string", nullable: true },
          jumlah_pesanan: { type: "integer" },
          total_omzet: { type: "integer" },
        },
      },
      Order: {
        type: "object",
        properties: {
          id: { type: "integer" },
          sesi_live_id: { type: "integer" },
          sesi_judul: { type: "string" },
          produk_id: { type: "integer" },
          produk_nama: { type: "string" },
          nama_pembeli: { type: "string" },
          jumlah: { type: "integer" },
          harga_satuan: { type: "integer" },
          total_harga: { type: "integer" },
          status_pembayaran: { type: "string" },
          status_pesanan: { type: "string" },
          catatan: { type: "string", nullable: true },
          pencatat_nama: { type: "string", nullable: true },
          created_at: { type: "string", format: "date-time" },
        },
      },
      Paginated: {
        type: "object",
        properties: {
          items: {
            type: "array",
            items: { $ref: "#/components/schemas/Order" },
          },
          page: { type: "integer" },
          total_pages: { type: "integer" },
        },
      },
    },
  },
  paths: {
    "/api/auth/register": {
      post: {
        summary: "Register owner",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nama", "email", "password"],
                properties: {
                  nama: { type: "string" },
                  email: { type: "string", format: "email" },
                  password: { type: "string", minLength: 8 },
                },
              },
            },
          },
        },
        responses: { 201: response, 400: response },
      },
    },
    "/api/auth/login": {
      post: {
        summary: "Login",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email" },
                  password: { type: "string" },
                },
              },
            },
          },
        },
        responses: { 200: response, 400: response, 401: response },
      },
    },
    "/api/auth/refresh": {
      post: {
        summary: "Rotate refresh token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["refresh_token"],
                properties: { refresh_token: { type: "string" } },
              },
            },
          },
        },
        responses: { 200: response, 401: response },
      },
    },
    "/api/auth/logout": {
      post: {
        summary: "Revoke refresh token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["refresh_token"],
                properties: { refresh_token: { type: "string" } },
              },
            },
          },
        },
        responses: { 200: response, 401: response },
      },
    },
    "/api/kategori": crud("kategori", fields),
    "/api/kategori/{id}": detail("kategori", fields),
    "/api/produk": crud("produk", {
      kategori_id: { type: "integer" },
      nama: { type: "string" },
      harga: { type: "integer" },
      stok: { type: "integer" },
      deskripsi: { type: "string" },
    }),
    "/api/produk/{id}": detail("produk", fields),
    "/api/produk/{id}/foto": {
      post: {
        summary: "Upload JPG/PNG product photo",
        security: [auth],
        parameters: [id],
        requestBody: {
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["foto"],
                properties: { foto: { type: "string", format: "binary" } },
              },
            },
          },
        },
        responses: {
          200: response,
          400: response,
          403: response,
          502: response,
        },
      },
    },
    "/api/sesi-live": crud("live session", {
      judul: { type: "string" },
      platform: { type: "string", enum: ["TikTok", "Shopee"] },
      tanggal: { type: "string", format: "date" },
      jam_mulai: { type: "string" },
      jam_selesai: { type: "string" },
      status: { type: "string" },
    }),
    "/api/sesi-live/{id}": detail("live session", fields),
    "/api/pesanan": crud("order", {
      sesi_live_id: { type: "integer" },
      produk_id: { type: "integer" },
      nama_pembeli: { type: "string" },
      jumlah: { type: "integer" },
    }),
    "/api/pesanan/{id}": detail("order", fields),
    "/api/staf": crud("staff", {
      nama: { type: "string" },
      email: { type: "string", format: "email" },
      password: { type: "string" },
    }),
    "/api/staf/{id}": detail("staff", fields),
    "/api/rekap/ringkasan": {
      get: {
        summary: "Revenue summary",
        security: [auth],
        responses: { 200: response, 403: response },
      },
    },
    "/api/rekap/sesi": {
      get: {
        summary: "Session revenue report",
        security: [auth],
        responses: { 200: response, 403: response },
      },
    },
    "/api/rekap/produk-terlaris": {
      get: {
        summary: "Best-selling products",
        security: [auth],
        responses: { 200: response, 403: response },
      },
    },
    "/api/chatbot": {
      post: {
        summary: "Ask Sellora chatbot",
        security: [auth],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["message"],
                properties: { message: { type: "string", maxLength: 2000 } },
              },
            },
          },
        },
        responses: { 200: response, 401: response, 502: response },
      },
    },
  },
};
openapi.info.description =
  "REST API Sellora untuk mengelola produk, stok, sesi live, pesanan, staf, rekap omzet, dan chatbot. Cara mencoba: jalankan POST /api/auth/login, salin access_token, klik Authorize, lalu masukkan Bearer token.";
openapi.tags = [
  { name: "Auth", description: "Registrasi, login, refresh token, dan logout" },
  { name: "Kategori", description: "Manajemen kategori produk" },
  { name: "Produk", description: "Manajemen produk, stok, dan foto" },
  { name: "Sesi Live", description: "Manajemen sesi live TikTok atau Shopee" },
  { name: "Pesanan", description: "Pencatatan pesanan dan perubahan stok" },
  { name: "Staf", description: "Manajemen akun staf oleh owner" },
  { name: "Rekap", description: "Ringkasan omzet dan penjualan" },
  { name: "Chatbot", description: "Asisten Sellora" },
];
const tagFor = (path) =>
  path.includes("/auth/")
    ? "Auth"
    : path.includes("/kategori")
      ? "Kategori"
      : path.includes("/produk")
        ? "Produk"
        : path.includes("/sesi-live")
          ? "Sesi Live"
          : path.includes("/pesanan")
            ? "Pesanan"
            : path.includes("/staf")
              ? "Staf"
              : path.includes("/rekap")
                ? "Rekap"
                : "Chatbot";
Object.entries(openapi.paths).forEach(([path, methods]) =>
  Object.values(methods).forEach((operation) => {
    if (operation && typeof operation === "object")
      operation.tags = [tagFor(path)];
  }),
);
module.exports = openapi;
