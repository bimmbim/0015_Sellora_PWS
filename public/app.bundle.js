(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // public/js/api.js
  var access, refresh, state, setTokens, clearTokens, request, login, logout;
  var init_api = __esm({
    "public/js/api.js"() {
      access = "";
      refresh = "";
      state = { user: null };
      setTokens = (a, r, u) => {
        access = a;
        refresh = r;
        state.user = u;
      };
      clearTokens = () => {
        access = "";
        refresh = "";
        state.user = null;
      };
      request = async (path, options = {}) => {
        const headers = { ...options.headers || {} };
        if (access) headers.Authorization = `Bearer ${access}`;
        let response = await fetch(`/api${path}`, { ...options, headers });
        if (response.status === 401 && refresh) {
          const renewed = await fetch("/api/auth/refresh", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: refresh }) });
          if (renewed.ok) {
            const d = await renewed.json();
            access = d.data.access_token;
            refresh = d.data.refresh_token;
            headers.Authorization = `Bearer ${access}`;
            response = await fetch(`/api${path}`, { ...options, headers });
          } else clearTokens();
        }
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw Error(data.message || "Permintaan gagal");
        return data;
      };
      login = (email, password) => request("/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      logout = () => fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: refresh }) });
    }
  });

  // public/js/ui.js
  var $;
  var init_ui = __esm({
    "public/js/ui.js"() {
      $ = (id) => document.getElementById(id);
    }
  });

  // public/js/app.js
  var require_app = __commonJS({
    "public/js/app.js"() {
      init_api();
      init_ui();
      var root = document.createElement("div");
      var conversations = [];
      var activeConversation = null;
      var newConversation = () => ({ id: crypto.randomUUID(), title: "Percakapan baru", messages: [] });
      var getConversation = () => activeConversation || (activeConversation = newConversation());
      function renderLogin() {
        root.className = "login";
        root.replaceChildren();
        const welcome = document.createElement("section");
        welcome.className = "login-hero";
        const copy = document.createElement("div");
        const eyebrow = document.createElement("p");
        eyebrow.textContent = "SELLORA \xB7 AI ASSISTANT";
        const heading = document.createElement("h1");
        heading.textContent = "Berpikir lebih jernih untuk setiap live.";
        const description = document.createElement("p");
        description.className = "login-description";
        description.textContent = "Asisten kerja untuk membantu Anda menyiapkan, menjalankan, dan mengevaluasi live selling.";
        copy.append(eyebrow, heading, description);
        welcome.append(copy);
        const panel = document.createElement("section");
        panel.className = "login-panel";
        const form = document.createElement("form");
        form.className = "auth-card";
        const title = document.createElement("h2");
        title.textContent = "Masuk ke Sellora";
        const subtitle = document.createElement("p");
        subtitle.className = "form-subtitle";
        subtitle.textContent = "Gunakan akun Anda untuk melanjutkan percakapan.";
        const email = document.createElement("input");
        email.type = "email";
        email.placeholder = "nama@email.com";
        email.required = true;
        email.autocomplete = "email";
        const emailLabel = document.createElement("label");
        emailLabel.className = "field";
        emailLabel.textContent = "Email";
        emailLabel.append(email);
        const password = document.createElement("input");
        password.type = "password";
        password.placeholder = "Masukkan password";
        password.required = true;
        password.autocomplete = "current-password";
        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "password-toggle";
        toggle.textContent = "Tampilkan";
        toggle.onclick = () => {
          password.type = password.type === "password" ? "text" : "password";
          toggle.textContent = password.type === "password" ? "Tampilkan" : "Sembunyikan";
        };
        const passwordWrap = document.createElement("div");
        passwordWrap.className = "password-wrap";
        passwordWrap.append(password, toggle);
        const passwordLabel = document.createElement("label");
        passwordLabel.className = "field";
        passwordLabel.textContent = "Password";
        passwordLabel.append(passwordWrap);
        const submit = document.createElement("button");
        submit.className = "primary";
        submit.textContent = "Masuk";
        const error = document.createElement("p");
        error.className = "error";
        error.setAttribute("role", "alert");
        form.append(title, subtitle, emailLabel, passwordLabel, submit, error);
        panel.append(form);
        root.append(welcome, panel);
        $("root").replaceChildren(root);
        form.onsubmit = async (event) => {
          event.preventDefault();
          submit.disabled = true;
          error.textContent = "";
          try {
            const result = await login(email.value, password.value);
            setTokens(result.data.access_token, result.data.refresh_token, result.data.user);
            conversations.length = 0;
            activeConversation = newConversation();
            conversations.push(activeConversation);
            renderChat();
          } catch (err) {
            error.textContent = err.message;
          } finally {
            submit.disabled = false;
          }
        };
      }
      function renderChat() {
        const conversation = getConversation();
        root.className = "chat-app";
        root.replaceChildren();
        const sidebar = document.createElement("aside");
        sidebar.className = "chat-sidebar";
        const sideTop = document.createElement("div");
        sideTop.className = "sidebar-top";
        const brand = document.createElement("div");
        brand.className = "brand";
        brand.textContent = "Sellora";
        const brandSub = document.createElement("span");
        brandSub.textContent = "AI assistant";
        brand.append(brandSub);
        const newButton = document.createElement("button");
        newButton.className = "new-chat";
        newButton.textContent = "+ Percakapan baru";
        newButton.onclick = () => {
          activeConversation = newConversation();
          conversations.push(activeConversation);
          renderChat();
        };
        sideTop.append(brand, newButton);
        const historyHeading = document.createElement("p");
        historyHeading.className = "history-heading";
        historyHeading.textContent = "Percakapan";
        const history = document.createElement("nav");
        history.className = "history";
        history.setAttribute("aria-label", "Riwayat percakapan");
        conversations.forEach((item) => {
          const button = document.createElement("button");
          button.textContent = item.title;
          button.className = item.id === conversation.id ? "history-item active" : "history-item";
          button.onclick = () => {
            activeConversation = item;
            renderChat();
          };
          history.append(button);
        });
        const account = document.createElement("div");
        account.className = "account";
        const user = document.createElement("span");
        user.textContent = state.user?.nama || "Akun Sellora";
        const logoutButton = document.createElement("button");
        logoutButton.className = "link";
        logoutButton.textContent = "Keluar";
        logoutButton.onclick = async () => {
          await logout().catch(() => {
          });
          clearTokens();
          renderLogin();
        };
        account.append(user, logoutButton);
        sidebar.append(sideTop, historyHeading, history, account);
        const workspace = document.createElement("section");
        workspace.className = "chat-workspace";
        const header = document.createElement("header");
        header.className = "chat-header";
        const mobileMenu = document.createElement("button");
        mobileMenu.className = "mobile-menu";
        mobileMenu.textContent = "Menu";
        mobileMenu.setAttribute("aria-label", "Buka navigasi");
        mobileMenu.onclick = () => sidebar.classList.toggle("open");
        const headerInfo = document.createElement("div");
        const headerTitle = document.createElement("h2");
        headerTitle.textContent = conversation.title;
        const status = document.createElement("span");
        status.textContent = "AI assistant Sellora";
        headerInfo.append(headerTitle, status);
        header.append(mobileMenu, headerInfo);
        const main = document.createElement("main");
        main.className = "chat-main";
        const intro = document.createElement("section");
        intro.className = conversation.messages.length ? "chat-intro compact" : "chat-intro";
        const eyebrow = document.createElement("p");
        eyebrow.className = "eyebrow";
        eyebrow.textContent = "ASISTEN OPERASIONAL";
        const heading = document.createElement("h1");
        heading.textContent = conversation.messages.length ? "Lanjutkan percakapan Anda." : "Apa yang ingin Anda pikirkan hari ini?";
        const copy = document.createElement("p");
        copy.textContent = "Tanyakan ide konten, strategi live, pengelolaan pesanan, atau hal lain tentang toko Anda.";
        intro.append(eyebrow, heading, copy);
        const log = document.createElement("section");
        log.className = "messages";
        log.setAttribute("aria-live", "polite");
        conversation.messages.forEach((message) => appendMessage(log, message));
        const composer = document.createElement("form");
        composer.className = "chat-composer";
        const input = document.createElement("textarea");
        input.rows = 2;
        input.maxLength = 2e3;
        input.placeholder = "Tulis pertanyaan Anda...";
        input.setAttribute("aria-label", "Pertanyaan untuk Sellora");
        const meta = document.createElement("div");
        meta.className = "composer-meta";
        const count = document.createElement("small");
        count.textContent = "0 / 2000";
        input.oninput = () => {
          count.textContent = `${input.value.length} / 2000`;
        };
        const send = document.createElement("button");
        send.className = "primary";
        send.textContent = "Kirim";
        meta.append(count, send);
        composer.append(input, meta);
        input.onkeydown = (event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            composer.requestSubmit();
          }
        };
        composer.onsubmit = async (event) => {
          event.preventDefault();
          const text = input.value.trim();
          if (!text || send.disabled) return;
          send.disabled = true;
          const userMessage = { role: "user", text };
          conversation.messages.push(userMessage);
          if (conversation.messages.length === 1) {
            conversation.title = text.length > 34 ? `${text.slice(0, 34)}\u2026` : text;
          }
          renderChat();
          const currentLog = root.querySelector(".messages");
          const loading = { role: "loading", text: "Sellora sedang berpikir\u2026" };
          appendMessage(currentLog, loading);
          try {
            const result = await request("/chatbot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text }) });
            conversation.messages.push({ role: "assistant", text: result.data.reply, thinking: result.data.thinking });
            renderChat();
          } catch (err) {
            conversation.messages.push({ role: "error", text: err.message });
            renderChat();
          }
        };
        main.append(intro, log, composer);
        workspace.append(header, main);
        root.append(sidebar, workspace);
        $("root").replaceChildren(root);
        input.focus();
      }
      function renderMessageText(container, text) {
        String(text ?? "").split("\n").forEach((line, index) => {
          line.split(/(\*\*.*?\*\*)/g).forEach((part) => {
            if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
              const strong = document.createElement("strong");
              strong.textContent = part.slice(2, -2);
              container.append(strong);
            } else container.append(document.createTextNode(part));
          });
          if (index < String(text ?? "").split("\n").length - 1) container.append(document.createElement("br"));
        });
      }
      function appendMessage(log, message) {
        const article = document.createElement("article");
        article.className = `message ${message.role}`;
        const body = document.createElement("div");
        renderMessageText(body, message.text);
        article.append(body);
        if (message.role === "assistant") {
          const actions = document.createElement("div");
          actions.className = "message-actions";
          const copy = document.createElement("button");
          copy.className = "link";
          copy.textContent = "Salin";
          copy.onclick = () => navigator.clipboard?.writeText(message.text);
          actions.append(copy);
          if (message.thinking) {
            const toggle = document.createElement("button");
            toggle.className = "link";
            toggle.textContent = "+ Proses berpikir";
            const detail = document.createElement("div");
            detail.className = "thinking";
            detail.hidden = true;
            detail.textContent = message.thinking;
            toggle.onclick = () => {
              detail.hidden = !detail.hidden;
              toggle.textContent = detail.hidden ? "+ Proses berpikir" : "\u2212 Proses berpikir";
            };
            actions.append(toggle, detail);
          }
          article.append(actions);
        }
        log.append(article);
        log.scrollTop = log.scrollHeight;
      }
      state.user ? renderChat() : renderLogin();
    }
  });
  require_app();
})();
