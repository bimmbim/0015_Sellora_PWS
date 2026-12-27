const router = require("express").Router();
const rate = require("express-rate-limit");
const auth = require("../middleware/auth");
const { nvidiaKey, nvidiaModel } = require("../config");
const { success, failure } = require("../utils/response");
const limiter = rate({
  windowMs: 60000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});
const systemPrompt =
  "Kamu adalah asisten Tanya Sellora. Sellora adalah aplikasi untuk penjual kecil yang melakukan live streaming di TikTok atau Shopee. Fitur utamanya meliputi kategori, produk dengan harga dan stok, sesi live, pesanan, status pembayaran, status pesanan, rekap omzet, dan manajemen staf. Owner dapat mengelola semua data dan melihat rekap; staf dapat membaca kategori, produk dan sesi live serta membuat dan mengubah pesanan, tetapi tidak dapat mengelola master data, menghapus pesanan, mengelola staf, atau melihat rekap. Saat pesanan dibuat, stok dikunci dan dikurangi; harga satuan disimpan; pesanan yang dibatalkan mengembalikan stok. Jawab hanya tentang Sellora, jangan mengarang tindakan database, jawab singkat dalam bahasa Indonesia.";
const splitAnswer = (message) => {
  let thinking = String(message.reasoning_content || "").trim();
  let answer = String(message.content || "").trim();
  const tagged = answer.match(/<think>([\s\S]*?)<\/think>/i);
  if (tagged) {
    thinking = thinking ? `${thinking}\n${tagged[1].trim()}` : tagged[1].trim();
    answer = answer.replace(tagged[0], "").trim();
  }
  const marker = answer.match(/<thinking>([\s\S]*?)<\/thinking>/i);
  if (marker) {
    thinking = thinking ? `${thinking}\n${marker[1].trim()}` : marker[1].trim();
    answer = answer.replace(marker[0], "").trim();
  }
  return { thinking, answer: answer || "Tidak ada jawaban" };
};
router.post("/", auth, limiter, async (req, res) => {
  const message = String(req.body.message || "").trim();
  if (!message || message.length > 2000)
    return failure(res, "Pesan wajib diisi dan maksimal 2000 karakter");
  if (!nvidiaKey)
    return failure(res, "Layanan chatbot belum dikonfigurasi", 503);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const r = await fetch(
      "https://integrate.api.nvidia.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${nvidiaKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: nvidiaModel,
          temperature: 0.2,
          max_tokens: 1200,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: message },
          ],
        }),
        signal: controller.signal,
      },
    );
    if (!r.ok) return failure(res, "Layanan NVIDIA gagal merespons", 502);
    const d = await r.json();
    const parsed = splitAnswer(d.choices?.[0]?.message || {});
    success(
      res,
      { reply: parsed.answer, thinking: parsed.thinking },
      "Jawaban chatbot",
    );
  } catch (e) {
    failure(
      res,
      e.name === "AbortError"
        ? "Layanan NVIDIA timeout"
        : "Layanan NVIDIA tidak tersedia",
      502,
    );
  } finally {
    clearTimeout(timeout);
  }
});
module.exports = router;
