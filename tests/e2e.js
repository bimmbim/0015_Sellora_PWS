const base = process.env.API_URL || "http://localhost:3000";
const suffix = Date.now();
const email = `e2e-owner-${suffix}@example.com`;
const staffEmail = `e2e-staff-${suffix}@example.com`;
let token, staffToken, categoryId, productId, sessionId, orderId, staffId;
let failures = 0;
async function request(
  name,
  path,
  method = "GET",
  body,
  auth = token,
  expected,
) {
  const headers = {};
  if (body instanceof FormData) {
  } else if (body) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }
  if (auth) headers.Authorization = `Bearer ${auth}`;
  const r = await fetch(base + path, { method, headers, body });
  const text = await r.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }
  if (expected !== undefined && !expected.includes(r.status)) {
    failures++;
    console.error(`FAIL ${name}: HTTP ${r.status}; body=${text}`);
  } else console.log(`${r.status} ${name}`);
  return { status: r.status, body: json };
}
function id(result, name) {
  const value = result.body?.data?.id;
  if (value === undefined || value === null) {
    throw new Error(
      `${name} did not return data.id: ${JSON.stringify(result.body)}`,
    );
  }
  return value;
}
(async () => {
  let r = await request(
    "register",
    "/api/auth/register",
    "POST",
    { nama: `E2E Owner ${suffix}`, email, password: "password123" },
    null,
    [201],
  );
  r = await request(
    "login",
    "/api/auth/login",
    "POST",
    { email, password: "password123" },
    null,
    [200],
  );
  token = r.body.data.access_token;
  const refreshToken = r.body.data.refresh_token;
  if (r.body.data.user.password !== undefined)
    throw new Error("password exposed in login response");
  r = await request(
    "refresh",
    "/api/auth/refresh",
    "POST",
    { refresh_token: refreshToken },
    null,
    [200],
  );
  const rotatedRefresh = r.body.data.refresh_token;
  await request(
    "old refresh reuse",
    "/api/auth/refresh",
    "POST",
    { refresh_token: refreshToken },
    null,
    [401],
  );
  await request(
    "logout",
    "/api/auth/logout",
    "POST",
    { refresh_token: rotatedRefresh },
    null,
    [200],
  );
  await request(
    "logout token reuse",
    "/api/auth/refresh",
    "POST",
    { refresh_token: rotatedRefresh },
    null,
    [401],
  );
  r = await request(
    "category create",
    "/api/kategori",
    "POST",
    { nama_kategori: `E2E Category ${suffix}`, deskripsi: "test" },
    token,
    [201],
  );
  categoryId = id(r, "category create");
  await request(
    "category list search",
    "/api/kategori?search=E2E",
    "GET",
    undefined,
    token,
    [200],
  );
  await request(
    "category detail",
    "/api/kategori/" + categoryId,
    "GET",
    undefined,
    token,
    [200],
  );
  await request(
    "category update",
    "/api/kategori/" + categoryId,
    "PUT",
    { nama_kategori: `E2E Category Updated ${suffix}` },
    token,
    [200],
  );
  r = await request(
    "product create",
    "/api/produk",
    "POST",
    {
      kategori_id: categoryId,
      nama: `E2E Product ${suffix}`,
      harga: 100,
      stok: 10,
    },
    token,
    [201],
  );
  productId = id(r, "product create");
  await request(
    "product list search",
    "/api/produk?search=E2E",
    "GET",
    undefined,
    token,
    [200],
  );
  await request(
    "product detail",
    "/api/produk/" + productId,
    "GET",
    undefined,
    token,
    [200],
  );
  await request(
    "product update",
    "/api/produk/" + productId,
    "PUT",
    { nama: `E2E Product Updated ${suffix}` },
    token,
    [200],
  );
  r = await request(
    "session create",
    "/api/sesi-live",
    "POST",
    {
      judul: `E2E Session ${suffix}`,
      platform: "TikTok",
      tanggal: "2026-12-27",
      jam_mulai: "10:00:00",
    },
    token,
    [201],
  );
  sessionId = id(r, "session create");
  await request(
    "session list search",
    "/api/sesi-live?search=E2E",
    "GET",
    undefined,
    token,
    [200],
  );
  await request(
    "session detail",
    "/api/sesi-live/" + sessionId,
    "GET",
    undefined,
    token,
    [200],
  );
  await request(
    "session update",
    "/api/sesi-live/" + sessionId,
    "PUT",
    { judul: `E2E Session Updated ${suffix}` },
    token,
    [200],
  );
  r = await request(
    "staff create",
    "/api/staf",
    "POST",
    { nama: `E2E Staff ${suffix}`, email: staffEmail, password: "password123" },
    token,
    [201],
  );
  staffId = id(r, "staff create");
  await request(
    "staff list search",
    "/api/staf?search=E2E",
    "GET",
    undefined,
    token,
    [200],
  );
  await request(
    "staff detail",
    "/api/staf/" + staffId,
    "GET",
    undefined,
    token,
    [200],
  );
  await request(
    "staff update",
    "/api/staf/" + staffId,
    "PUT",
    { nama: `E2E Staff Updated ${suffix}` },
    token,
    [200],
  );
  r = await request(
    "staff login",
    "/api/auth/login",
    "POST",
    { email: staffEmail, password: "password123" },
    null,
    [200],
  );
  staffToken = r.body.data.access_token;
  r = await request(
    "order create",
    "/api/pesanan",
    "POST",
    {
      sesi_live_id: sessionId,
      produk_id: productId,
      nama_pembeli: `E2E Buyer ${suffix}`,
      jumlah: 2,
    },
    staffToken,
    [201],
  );
  orderId = id(r, "order create");
  await request(
    "order list search",
    "/api/pesanan?search=E2E",
    "GET",
    undefined,
    staffToken,
    [200],
  );
  await request(
    "order detail",
    "/api/pesanan/" + orderId,
    "GET",
    undefined,
    staffToken,
    [200],
  );
  await request(
    "order update",
    "/api/pesanan/" + orderId,
    "PUT",
    { jumlah: 3 },
    staffToken,
    [200],
  );
  await request(
    "order cancel",
    "/api/pesanan/" + orderId,
    "PUT",
    { status_pesanan: "Batal" },
    staffToken,
    [200],
  );
  await request(
    "order insufficient stock",
    "/api/pesanan",
    "POST",
    {
      sesi_live_id: sessionId,
      produk_id: productId,
      nama_pembeli: "Too many",
      jumlah: 999999,
    },
    staffToken,
    [400],
  );
  await request(
    "session delete dependency",
    "/api/sesi-live/" + sessionId,
    "DELETE",
    undefined,
    token,
    [400],
  );
  await request(
    "product delete dependency",
    "/api/produk/" + productId,
    "DELETE",
    undefined,
    token,
    [400],
  );
  await request(
    "category delete dependency",
    "/api/kategori/" + categoryId,
    "DELETE",
    undefined,
    token,
    [400],
  );
  const jpeg = Buffer.from(
    "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAH/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAEFAqf/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/AYf/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/AYf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAY/Ap//xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAE/IV//2gAMAwEAAgADAAAAEP/EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQMBAT8QH//EABQRAQAAAAAAAAAAAAAAAAAAABD/2gAIAQIBAT8QH//EABQQAQAAAAAAAAAAAAAAAAAAABD/2gAIAQEAAT8QH//Z",
    "base64",
  );
  const jpgForm = new FormData();
  jpgForm.append("foto", new Blob([jpeg], { type: "image/jpeg" }), "test.jpg");
  await request(
    "jpg upload",
    "/api/produk/" + productId + "/foto",
    "POST",
    jpgForm,
    token,
    [200],
  );
  await request(
    "chatbot no token",
    "/api/chatbot",
    "POST",
    { message: "hello" },
    null,
    [401],
  );
  await request(
    "chatbot input limit",
    "/api/chatbot",
    "POST",
    { message: "x".repeat(2001) },
    token,
    [400],
  );
  const protectedGets = [
    ["kategori", "/api/kategori"],
    ["produk", "/api/produk"],
    ["sesi", "/api/sesi-live"],
    ["pesanan", "/api/pesanan"],
    ["staf", "/api/staf"],
    ["rekap", "/api/rekap/ringkasan"],
  ];
  for (const [name, path] of protectedGets) {
    await request(`${name} no token`, path, "GET", undefined, null, [401]);
    await request(
      `${name} invalid token`,
      path,
      "GET",
      undefined,
      "invalid-token",
      [401],
    );
    await request(`${name} staff`, path, "GET", undefined, staffToken, [
      name === "staf" || name === "rekap" ? 403 : 200,
    ]);
  }
  await request(
    "order delete",
    "/api/pesanan/" + orderId,
    "DELETE",
    undefined,
    token,
    [200],
  );
  await request(
    "session delete",
    "/api/sesi-live/" + sessionId,
    "DELETE",
    undefined,
    token,
    [200],
  );
  await request(
    "product delete",
    "/api/produk/" + productId,
    "DELETE",
    undefined,
    token,
    [200],
  );
  await request(
    "category delete",
    "/api/kategori/" + categoryId,
    "DELETE",
    undefined,
    token,
    [200],
  );
  await request(
    "staff delete",
    "/api/staf/" + staffId,
    "DELETE",
    undefined,
    token,
    [200],
  );
  if (failures) process.exitCode = 1;
  else console.log("E2E PASS");
})().catch((e) => {
  console.error("E2E ERROR:", e.stack);
  process.exitCode = 1;
});
