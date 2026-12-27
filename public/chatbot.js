(() => {
  let accessToken = null;
  let refreshToken = null;
  const $ = (id) => document.getElementById(id);
  const api = async (path, options = {}) => {
    const headers = { ...(options.headers || {}) };
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    const r = await fetch(path, { ...options, headers });
    let d = {};
    try {
      d = await r.json();
    } catch {}
    if (!r.ok) {
      const e = Error(d.message || "Permintaan gagal");
      e.status = r.status;
      throw e;
    }
    return d;
  };
  const friendly = (e) =>
    e.status === 401
      ? "Sesi berakhir. Silakan masuk lagi."
      : e.status === 429
        ? "Terlalu banyak permintaan. Tunggu sebentar."
        : e.status === 502
          ? "Layanan sedang lambat atau tidak tersedia. Coba lagi."
          : e.message || "Coba lagi.";
  const scroll = () => {
    $("conversation").scrollTop = $("conversation").scrollHeight;
  };
  const addMessage = (text, kind, thinking = "") => {
    const row = document.createElement("div");
    row.className = `message ${kind}`;
    row.textContent = text;
    if (kind === "bot") {
      if (thinking) {
        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "thinking-toggle";
        toggle.textContent = "+ Proses berpikir";
        const details = document.createElement("div");
        details.className = "thinking";
        details.textContent = thinking;
        details.hidden = true;
        toggle.onclick = () => {
          details.hidden = !details.hidden;
          toggle.textContent = details.hidden
            ? "+ Proses berpikir"
            : "− Proses berpikir";
        };
        row.prepend(details);
        row.prepend(toggle);
      }
      const tools = document.createElement("div");
      tools.className = "message-tools";
      const copy = document.createElement("button");
      copy.type = "button";
      copy.textContent = "Salin";
      copy.onclick = async () => {
        await navigator.clipboard.writeText(text);
        copy.textContent = "Tersalin";
        setTimeout(() => (copy.textContent = "Salin"), 1000);
      };
      tools.appendChild(copy);
      row.appendChild(tools);
    }
    $("messages").appendChild(row);
    scroll();
    return row;
  };
  const showLogin = () => {
    $("chat-view").classList.add("hidden");
    $("login-view").classList.remove("hidden");
    $("password").value = "";
    $("email").focus();
  };
  const newChat = () => {
    $("messages").replaceChildren();
    $("empty-state").classList.remove("hidden");
    $("message").value = "";
    $("counter").textContent = "0/2000";
    $("message").focus();
  };
  const sendMessage = async (text) => {
    if (!text || $("send").disabled) return;
    $("empty-state").classList.add("hidden");
    addMessage(text, "user");
    $("message").value = "";
    $("counter").textContent = "0/2000";
    $("send").disabled = true;
    const typing = document.createElement("div");
    typing.className = "typing";
    typing.textContent = "Sellora sedang berpikir...";
    $("messages").appendChild(typing);
    scroll();
    try {
      const d = await api("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      typing.remove();
      addMessage(d.data.reply, "bot", d.data.thinking || "");
    } catch (err) {
      typing.remove();
      const row = addMessage(friendly(err), "bot");
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Coba lagi";
      retry.className = "text-button";
      retry.onclick = () => {
        row.remove();
        sendMessage(text);
      };
      row.appendChild(retry);
    } finally {
      $("send").disabled = false;
      $("message").focus();
    }
  };
  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    $("login-error").textContent = "";
    const b = e.currentTarget.querySelector("button");
    b.disabled = true;
    try {
      const d = await api("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: $("email").value,
          password: $("password").value,
        }),
      });
      accessToken = d.data.access_token;
      refreshToken = d.data.refresh_token;
      $("login-view").classList.add("hidden");
      $("chat-view").classList.remove("hidden");
      $("account-name").textContent = d.data.user.nama || d.data.user.email;
      $("message").focus();
    } catch (err) {
      $("login-error").textContent = friendly(err);
    } finally {
      b.disabled = false;
    }
  });
  $("chat-form").addEventListener("submit", (e) => {
    e.preventDefault();
    sendMessage($("message").value.trim());
  });
  $("message").addEventListener("input", (e) => {
    $("counter").textContent = `${e.target.value.length}/2000`;
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 140) + "px";
  });
  $("message").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      $("chat-form").requestSubmit();
    }
  });
  document
    .querySelectorAll(".examples button")
    .forEach((b) =>
      b.addEventListener("click", () => sendMessage(b.textContent)),
    );
  $("logout").addEventListener("click", async () => {
    try {
      if (refreshToken)
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
    } finally {
      accessToken = null;
      refreshToken = null;
      newChat();
      showLogin();
    }
  });
  ["new-chat", "desktop-new", "mobile-new"].forEach((id) =>
    $(id)?.addEventListener("click", () => {
      newChat();
      $("sidebar").classList.remove("open");
    }),
  );
  $("menu").addEventListener("click", () => {
    $("sidebar").classList.toggle("open");
  });
  document.querySelectorAll(".topic").forEach((b) =>
    b.addEventListener("click", () => {
      sendMessage(b.textContent);
      $("sidebar").classList.remove("open");
    }),
  );
})();
