const express = require("express");
const cors = require("cors");
const { port, corsOrigin } = require("./config");
const { failure } = require("./utils/response");
const auth = require("./routes/auth");
const resources = require("./routes/resources");
const chatbot = require("./routes/chatbot");
const openapi = require("./swagger");
const app = express();
app.use(express.static(require("path").join(__dirname, "../public")));
app.use(
  "/uploads",
  express.static(require("path").join(__dirname, "../uploads")),
);
app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));
const SWAGGER_CDN = "https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14";
app.get("/api-docs/swagger.json", (req, res) => res.json(openapi));
app.get(["/api-docs", "/api-docs/"], (req, res) =>
  res
    .type("html")
    .send(
      `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sellora API</title><link rel="stylesheet" href="${SWAGGER_CDN}/swagger-ui.css"></head><body><div id="swagger-ui"></div><script src="${SWAGGER_CDN}/swagger-ui-bundle.js"></script><script>SwaggerUIBundle({url:'/api-docs/swagger.json',dom_id:'#swagger-ui'});</script></body></html>`,
    ),
);
app.use("/api-docs", (req, res) =>
  res.status(404).type("text").send("Not found"),
);
app.get("/health", (req, res) =>
  res.json({
    success: true,
    message: "OK",
    data: { service: "sellora-node-api" },
  }),
);
app.use("/api/auth", auth);
app.use("/api", resources);
app.use("/api/chatbot", chatbot);
app.use((req, res) => failure(res, "Endpoint tidak ditemukan", 404));
app.use((err, req, res, next) => {
  console.error(err);
  failure(
    res,
    err.name === "SequelizeUniqueConstraintError"
      ? "Email sudah terdaftar"
      : "Terjadi kesalahan pada server",
    err.status || 500,
  );
});
if (require.main === module)
  app.listen(port, () => console.log(`Sellora API listening on ${port}`));
module.exports = app;
