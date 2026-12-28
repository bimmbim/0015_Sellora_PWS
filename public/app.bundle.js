(() => {
  var __defProp = Object.defineProperty;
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
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // public/js/api.js
  var api_exports = {};
  __export(api_exports, {
    clearTokens: () => clearTokens,
    date: () => date,
    esc: () => esc,
    getRefresh: () => getRefresh,
    login: () => login,
    logout: () => logout,
    request: () => request,
    rupiah: () => rupiah,
    setTokens: () => setTokens,
    state: () => state
  });
  var access, refresh, state, setTokens, clearTokens, getRefresh, request, login, logout, rupiah, date, esc;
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
      getRefresh = () => refresh;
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
      rupiah = (value) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(value) || 0);
      date = (id) => id ? new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(id)) : "";
      esc = (value) => String(value ?? "");
    }
  });

  // public/js/ui.js
  var $, toast, button, field, modal, table, empty;
  var init_ui = __esm({
    "public/js/ui.js"() {
      $ = (id) => document.getElementById(id);
      toast = (message) => {
        const el = $("toast");
        el.textContent = message;
        el.classList.remove("hidden");
        setTimeout(() => el.classList.add("hidden"), 2400);
      };
      button = (label, action, kind = "") => {
        const b = document.createElement("button");
        b.textContent = label;
        b.className = kind;
        b.onclick = action;
        return b;
      };
      field = (label, name, value = "", type = "text", required = false) => {
        const l = document.createElement("label");
        l.className = "field";
        l.textContent = label;
        const i = document.createElement(type === "textarea" ? "textarea" : "input");
        i.name = name;
        i.value = value ?? "";
        i.type = type === "textarea" ? "text" : type;
        i.required = required;
        l.append(i);
        return l;
      };
      modal = (title, fields, onSave) => {
        const wrap = document.createElement("div");
        wrap.className = "modal";
        const box = document.createElement("form");
        box.className = "modal-card";
        const h = document.createElement("h3");
        h.textContent = title;
        box.append(h, ...fields);
        const error = document.createElement("p");
        error.className = "error";
        box.append(error);
        const actions = document.createElement("div");
        actions.className = "actions";
        actions.append(button("Batal", () => wrap.remove()), button("Simpan", async () => {
          const save = actions.lastChild;
          save.disabled = true;
          try {
            await onSave(Object.fromEntries(new FormData(box)));
            wrap.remove();
          } catch (e) {
            error.textContent = e.message;
            save.disabled = false;
          }
        }, "primary"));
        box.append(actions);
        wrap.append(box);
        document.body.append(wrap);
        return wrap;
      };
      table = (heads, rows) => {
        const wrap = document.createElement("div");
        wrap.className = "table-wrap";
        const t = document.createElement("table");
        t.className = "table";
        const tr = document.createElement("tr");
        heads.forEach((x) => {
          const th = document.createElement("th");
          th.textContent = x;
          tr.append(th);
        });
        const head = document.createElement("thead");
        head.append(tr);
        t.append(head);
        const body = document.createElement("tbody");
        rows.forEach((row) => body.append(row));
        t.append(body);
        wrap.append(t);
        return wrap;
      };
      empty = (text = "Belum ada data") => {
        const p = document.createElement("p");
        p.textContent = text;
        return p;
      };
    }
  });

  // public/js/pages.js
  async function manage(kind, root) {
    const c = configs[kind];
    root.innerHTML = "";
    const toolbar = document.createElement("div");
    toolbar.className = "toolbar";
    const search = field("Cari", "search");
    const add = button("Tambah", () => edit(c, {}, null, root), "primary");
    toolbar.append(search, button("Cari", () => load()), add);
    root.append(toolbar);
    const panel = document.createElement("div");
    panel.className = "panel";
    panel.append(document.createElement("div"));
    root.append(panel);
    async function load() {
      panel.firstChild.replaceChildren();
      const loading = document.createElement("div");
      loading.className = "skeleton";
      panel.firstChild.append(loading);
      try {
        const d = await request(`${c.path}?search=${encodeURIComponent(search.querySelector("input").value)}`);
        const rows = (d.data || []).map((x) => {
          const tr = document.createElement("tr");
          const cells = c.cells(x);
          if (kind === "produk") {
            const td2 = document.createElement("td");
            if (x.foto) {
              const im = document.createElement("img");
              im.src = x.foto;
              im.alt = x.nama;
              im.width = 70;
              td2.append(im);
            }
            tr.append(td2);
          }
          cells.forEach((v) => {
            const td2 = document.createElement("td");
            td2.textContent = kind === "produk" && typeof v === "number" && cells.indexOf(v) === 1 ? rupiah(v) : esc(v);
            tr.append(td2);
          });
          const td = document.createElement("td");
          td.className = "actions";
          td.append(button("Edit", () => edit(c, x, x.id, root)));
          if (kind === "produk") {
            const upload = button("Foto", () => {
              const input = document.createElement("input");
              input.type = "file";
              input.accept = "image/jpeg,image/png";
              input.onchange = async () => {
                if (!input.files[0] || input.files[0].size > 2097152) return toast("Foto maksimal 2 MB");
                const preview = document.createElement("img");
                preview.src = URL.createObjectURL(input.files[0]);
                preview.alt = "Pratinjau foto";
                preview.width = 70;
                td.prepend(preview);
                const body = new FormData();
                body.append("foto", input.files[0]);
                await request(`/produk/${x.id}/foto`, { method: "POST", body });
                toast("Foto diunggah");
                load();
              };
              input.click();
            });
            td.append(upload);
          }
          td.append(button("Hapus", async () => {
            if (confirm("Hapus data ini?")) {
              await request(`${c.path}/${x.id}`, { method: "DELETE" });
              toast("Data dihapus");
              load();
            }
          }, "danger"));
          tr.append(td);
          return tr;
        });
        panel.firstChild.replaceWith(rows.length ? table(c.heads, rows) : empty());
      } catch (e) {
        panel.firstChild.textContent = e.message;
      }
    }
    load();
  }
  async function edit(c, data, id, root) {
    const fs = c.fields.map(([n, l, t, r]) => field(l, n, data[n], t, r));
    modal(id ? "Edit " + c.title : "Tambah " + c.title, fs, async (body) => {
      await request(`${c.path}${id ? "/" + id : ""}`, { method: id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      toast("Tersimpan");
      manage(c.path.slice(1), root);
    });
  }
  async function orders(root) {
    root.innerHTML = "";
    const filter = document.createElement("div");
    filter.className = "toolbar";
    const search = field("Cari pembeli", "search");
    const status = field("Status pesanan", "status");
    status.querySelector("input").placeholder = "Baru / Batal";
    const find = button("Terapkan", () => load());
    filter.append(search, status, find);
    root.append(filter);
    const form = document.createElement("div");
    form.className = "panel";
    const active = field("ID sesi live", "sesi_live_id", "", "number", true), product = field("ID produk", "produk_id", "", "number", true), buyer = field("Nama pembeli", "nama_pembeli", "", "text", true), qty = field("Jumlah", "jumlah", "1", "number", true);
    const total = document.createElement("p");
    total.textContent = "Total dihitung saat pesanan dibuat.";
    form.append(document.createElement("h3"), active, product, buyer, qty, total, button("Catat pesanan", async () => {
      try {
        await request("/pesanan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
        toast("Pesanan dicatat");
        load();
      } catch (e) {
        total.textContent = e.message;
      }
    }, "primary"));
    root.append(form);
    const panel = document.createElement("div");
    panel.className = "panel";
    root.append(panel);
    async function load() {
      try {
        const params = new URLSearchParams({ search: search.querySelector("input").value, limit: "10", page: String(Number(panel.dataset.page || 1)) });
        if (status.querySelector("input").value) params.set("status_pesanan", status.querySelector("input").value);
        const d = await request(`/pesanan?${params}`);
        const items = (d.data.items || []).filter((x) => !status.querySelector("input").value || x.status_pesanan.toLowerCase() === status.querySelector("input").value.toLowerCase());
        panel.replaceChildren(...items.map((x) => {
          const ticket = document.createElement("article");
          ticket.className = "ticket";
          const h = document.createElement("div");
          h.className = "ticket-head";
          h.textContent = `${x.nama_pembeli} \xB7 ${x.produk_nama}`;
          const p = document.createElement("p");
          p.textContent = `${x.jumlah} \xD7 ${rupiah(x.harga_satuan)} = ${rupiah(x.total_harga)} \xB7 ${x.status_pesanan}`;
          ticket.append(h, p);
          const sel = document.createElement("select");
          ["Baru", "Dikemas", "Dikirim", "Selesai", "Batal"].forEach((v) => {
            const o = document.createElement("option");
            o.value = v;
            o.textContent = v;
            o.selected = v === x.status_pesanan;
            sel.append(o);
          });
          sel.onchange = async () => {
            await request(`/pesanan/${x.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status_pesanan: sel.value }) });
            toast("Status diperbarui");
            load();
          };
          ticket.append(sel);
          if (state.user.role === "owner") ticket.append(button("Hapus", async () => {
            if (confirm("Hapus pesanan ini?")) {
              await request(`/pesanan/${x.id}`, { method: "DELETE" });
              load();
            }
          }, "danger"));
          return ticket;
        }));
        const controls = document.createElement("div");
        controls.className = "actions";
        const prev = button("Sebelumnya", () => {
          panel.dataset.page = Math.max(1, Number(panel.dataset.page || 1) - 1);
          load();
        });
        const next = button("Berikutnya", () => {
          panel.dataset.page = Number(panel.dataset.page || 1) + 1;
          load();
        });
        controls.append(prev, next);
        panel.append(controls);
      } catch (e) {
        panel.textContent = e.message;
      }
    }
    load();
  }
  async function dashboard(root) {
    const [a, b, c] = await Promise.all([request("/rekap/ringkasan"), request("/rekap/sesi"), request("/rekap/produk-terlaris")]);
    root.innerHTML = "";
    const hero = document.createElement("section");
    hero.className = "hero";
    hero.innerHTML = "<h1>Ritme live, tetap terkendali.</h1><p>Ringkasan operasional Sellora.</p>";
    root.append(hero);
    const stats = document.createElement("div");
    stats.className = "stats";
    [["Omzet", rupiah(a.data.total_omzet)], ["Pesanan", a.data.jumlah_pesanan], ["Sesi", a.data.jumlah_sesi]].forEach(([l, v]) => {
      const x = document.createElement("div");
      x.className = "panel";
      x.textContent = l;
      const n = document.createElement("strong");
      n.className = "stat-number";
      n.textContent = v;
      x.append(n);
      stats.append(x);
    });
    root.append(stats);
    root.append(document.createElement("div"));
    const chart = document.createElement("div");
    chart.className = "panel";
    chart.append(Object.assign(document.createElement("h3"), { textContent: "Omzet per sesi" }));
    (b.data || []).forEach((x) => {
      const row = document.createElement("div");
      row.className = "chart-row";
      row.innerHTML = `<span>${esc(x.judul)}</span><span class="bar" style="width:${Math.min(100, Number(x.omzet) / 1e5 * 100)}%"></span><b>${rupiah(x.omzet)}</b>`;
      chart.append(row);
    });
    root.append(chart);
  }
  async function chat(root) {
    root.innerHTML = "";
    const box = document.createElement("section");
    box.className = "chat-side";
    const log = document.createElement("div");
    log.className = "chat-log";
    const input = field("Pertanyaan", "message", "", "textarea");
    const send = button("Kirim", async () => {
      const text = input.querySelector("textarea").value.trim();
      if (!text) return;
      const q = document.createElement("div");
      q.className = "chat-message";
      q.textContent = text;
      log.append(q);
      try {
        const d = await request("/chatbot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text }) });
        const ans = document.createElement("div");
        ans.className = "chat-message";
        ans.textContent = d.data.reply;
        if (d.data.thinking) {
          const t = button("+ Proses berpikir", () => {
            details.hidden = !details.hidden;
            t.textContent = details.hidden ? "+ Proses berpikir" : "\u2212 Proses berpikir";
          });
          const details = document.createElement("div");
          details.className = "thinking";
          details.textContent = d.data.thinking;
          details.hidden = true;
          ans.append(t, details);
        }
        log.append(ans);
        input.querySelector("textarea").value = "";
      } catch (e) {
        toast(e.message);
      }
    }, "primary");
    box.append(Object.assign(document.createElement("h3"), { textContent: "Tanya Sellora" }), log, input, send);
    root.append(box);
  }
  var configs;
  var init_pages = __esm({
    "public/js/pages.js"() {
      init_api();
      init_ui();
      configs = { kategori: { title: "Kategori", path: "/kategori", fields: [["nama_kategori", "Nama kategori", "text", true], ["deskripsi", "Deskripsi", "textarea"]], heads: ["Nama", "Deskripsi", "Aksi"], cells: (x) => [x.nama_kategori, x.deskripsi] }, produk: { title: "Produk", path: "/produk", fields: [["kategori_id", "ID kategori", "number", true], ["nama", "Nama", "text", true], ["harga", "Harga", "number", true], ["stok", "Stok", "number", true], ["deskripsi", "Deskripsi", "textarea"]], heads: ["Foto", "Produk", "Harga", "Stok", "Aksi"], cells: (x) => [x.nama, x.harga, x.stok] }, "sesi-live": { title: "Sesi Live", path: "/sesi-live", fields: [["judul", "Judul", "text", true], ["platform", "Platform", "text", true], ["tanggal", "Tanggal", "date", true], ["jam_mulai", "Jam mulai", "time", true], ["jam_selesai", "Jam selesai", "time"], ["status", "Status"]], heads: ["Judul", "Platform", "Tanggal", "Status", "Aksi"], cells: (x) => [x.judul, x.platform, x.tanggal, x.status] }, staf: { title: "Staf", path: "/staf", fields: [["nama", "Nama", "text", true], ["email", "Email", "email", true], ["password", "Password", "password"]], heads: ["Nama", "Email", "Role", "Aksi"], cells: (x) => [x.nama, x.email, x.role] } };
    }
  });

  // public/js/app.js
  var require_app = __commonJS({
    "public/js/app.js"() {
      init_api();
      init_ui();
      init_pages();
      var current = "pesanan";
      var root = document.createElement("div");
      var loginView = () => {
        root.className = "login";
        root.innerHTML = "";
        const hero = document.createElement("section");
        hero.className = "login-hero";
        const heroCopy = document.createElement("div");
        const eyebrow = document.createElement("p");
        eyebrow.textContent = "SELLORA \xB7 LIVE SELLING DESK";
        const h = document.createElement("h1");
        h.textContent = "Jalankan live dengan tenang.";
        const sample = document.createElement("div");
        sample.className = "sample-ticket";
        sample.textContent = "CONTOH PESANAN";
        const sampleLine = document.createElement("strong");
        sampleLine.textContent = "2 \xD7 Produk siap jual";
        sample.append(sampleLine);
        heroCopy.append(eyebrow, h, sample);
        hero.append(heroCopy);
        const panel = document.createElement("section");
        panel.className = "login-panel";
        const form = document.createElement("form");
        form.className = "auth-card";
        const title = document.createElement("h2");
        title.textContent = "Masuk ke Sellora";
        const email = document.createElement("input");
        email.type = "email";
        email.required = true;
        email.placeholder = "nama@email.com";
        const emailLabel = document.createElement("label");
        emailLabel.className = "field";
        emailLabel.textContent = "Email";
        emailLabel.append(email);
        const password = document.createElement("input");
        password.type = "password";
        password.required = true;
        password.placeholder = "Masukkan password";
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
        form.append(title, emailLabel, passwordLabel, submit, error);
        form.onsubmit = async (e) => {
          e.preventDefault();
          submit.disabled = true;
          try {
            const d = await login(email.value, password.value);
            setTokens(d.data.access_token, d.data.refresh_token, d.data.user);
            render();
          } catch (x) {
            error.textContent = x.message;
          } finally {
            submit.disabled = false;
          }
        };
        panel.append(form);
        root.append(hero, panel);
        $("root").replaceChildren(root);
      };
      var shell = () => {
        root.className = "shell";
        root.innerHTML = "";
        const aside = document.createElement("aside");
        aside.className = "sidebar";
        const brand = document.createElement("div");
        brand.className = "brand";
        brand.textContent = "Sellora";
        const nav = document.createElement("nav");
        nav.className = "nav";
        const items = [["pesanan", "Pesanan"], ["produk", "Produk"], ["kategori", "Kategori"], ["sesi-live", "Sesi Live"], ["dashboard", "Recap"], ["staf", "Staf"], ["chatbot", "Tanya Sellora"]];
        items.forEach(([key, label]) => {
          if ((key === "staf" || key === "dashboard") && state.user.role !== "owner") return;
          const b = document.createElement("button");
          b.textContent = label;
          b.dataset.page = key;
          if (key === current) b.classList.add("active");
          b.onclick = () => {
            current = key;
            render();
          };
          nav.append(b);
        });
        const account = document.createElement("div");
        account.className = "account";
        account.textContent = `${state.user.nama} \xB7 ${state.user.role}`;
        const out = document.createElement("button");
        out.className = "link";
        out.textContent = "Keluar";
        out.onclick = async () => {
          await logout();
          clearTokens();
          loginView();
        };
        account.append(out);
        aside.append(brand, nav, account);
        const main = document.createElement("main");
        main.className = "main";
        const top = document.createElement("header");
        const menu = document.createElement("button");
        menu.className = "mobile-menu";
        menu.textContent = "Menu";
        menu.onclick = () => aside.classList.toggle("open");
        const heading = document.createElement("h2");
        heading.textContent = items.find((x) => x[0] === current)?.[1] || "Sellora";
        const ask = document.createElement("button");
        ask.textContent = "Tanya Sellora";
        ask.className = "primary";
        ask.onclick = () => {
          const panel = document.createElement("div");
          panel.className = "chat-side";
          const close = document.createElement("button");
          close.textContent = "Tutup";
          close.onclick = () => panel.remove();
          const body = document.createElement("div");
          body.className = "chat-log";
          const input = document.createElement("textarea");
          input.placeholder = "Pertanyaan...";
          const send = document.createElement("button");
          send.textContent = "Kirim";
          send.className = "primary";
          send.onclick = async () => {
            const q = input.value.trim();
            if (!q) return;
            const m = document.createElement("div");
            m.className = "chat-message";
            m.textContent = q;
            body.append(m);
            try {
              const r = await (await Promise.resolve().then(() => (init_api(), api_exports))).request("/chatbot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: q }) });
              const a = document.createElement("div");
              a.className = "chat-message";
              a.textContent = r.data.reply;
              if (r.data.thinking) {
                const t = document.createElement("button");
                t.textContent = "+ Proses berpikir";
                const d = document.createElement("div");
                d.className = "thinking";
                d.textContent = r.data.thinking;
                d.hidden = true;
                t.onclick = () => {
                  d.hidden = !d.hidden;
                  t.textContent = d.hidden ? "+ Proses berpikir" : "\u2212 Proses berpikir";
                };
                a.append(t, d);
              }
              body.append(a);
              input.value = "";
            } catch (e) {
              const a = document.createElement("p");
              a.className = "error";
              a.textContent = e.message;
              panel.append(a);
            }
          };
          panel.append(close, body, input, send);
          document.body.append(panel);
        };
        top.append(menu, heading, ask);
        const content = document.createElement("div");
        content.className = "page";
        main.append(top, content);
        const footer = document.createElement("footer");
        footer.className = "footer";
        ["Sellora", "Produk", "Pesanan", "Tanya Sellora"].forEach((x) => {
          const a = document.createElement("a");
          a.textContent = x;
          footer.append(a);
        });
        main.append(footer);
        const tabs = document.createElement("div");
        tabs.className = "bottom-tabs";
        items.slice(0, 4).forEach(([key, label]) => {
          const b = document.createElement("button");
          b.textContent = label;
          b.onclick = () => {
            current = key;
            render();
          };
          tabs.append(b);
        });
        root.append(aside, main, tabs);
        $("root").replaceChildren(root);
        const run = { pesanan: orders, produk: (r) => manage("produk", r), kategori: (r) => manage("kategori", r), "sesi-live": (r) => manage("sesi-live", r), staf: (r) => manage("staf", r), dashboard, chatbot: chat };
        run[current]?.(content);
      };
      var render = () => state.user ? shell() : loginView();
      render();
    }
  });
  require_app();
})();
