(function () {
  var MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var BK = window.BK = {
    KIND: {
      listrik: { label: "Listrik PLN", emo: "⚡", fee: 2500, page: "bayar-listrik.html" },
      air: { label: "Air PDAM", emo: "💧", fee: 2000, page: "bayar-air.html" },
      indihome: { label: "IndiHome", emo: "🌐", fee: 3000, page: "bayar-indihome.html" }
    },
    NAMES: ["Devita", "Rafi", "Bima", "Rivaldo"],
    $: function (i) { return document.getElementById(i); },
    esc: function (s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; },
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { } },
    rp: function (n) { return "Rp " + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); },
    hash: function (s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1000003; return h; },
    bulan: function (back) { var d = new Date(); d.setMonth(d.getMonth() - back); return MONTHS[d.getMonth()] + " " + d.getFullYear(); },
    tgl: function (t) { var d = new Date(t), p = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear() + ", " + p(d.getHours()) + ":" + p(d.getMinutes()); },
    users: function () {
      var u = BK.get("bk_users", null);
      if (!u) { u = [{ name: "Demo Pengguna", email: "demo@bayarku.id", phone: "081234567890", pass: "demo123", pin: "123456", saldo: 750000 }]; BK.set("bk_users", u); }
      return u;
    },
    me: function () { var s = BK.get("bk_session", null); if (!s) return null; return BK.users().filter(function (u) { return u.email === s.email; })[0] || null; },
    saveUser: function (x) { var us = BK.users(); us.forEach(function (u, i) { if (u.email === x.email) us[i] = x; }); BK.set("bk_users", us); },
    txs: function () { var m = BK.me(); return m ? BK.get("bk_tx", []).filter(function (t) { return t.email === m.email; }).sort(function (a, b) { return b.t - a.t; }) : []; },
    chk: function (id, bad, msg) { var e = BK.$("e-" + id); if (e) e.textContent = bad ? msg : ""; return !bad; },
    flash: function (m) { BK.set("bk_flash", m); },
    toast: function (t) {
      var e = BK.$("toast");
      if (!e) { e = document.createElement("div"); e.id = "toast"; e.className = "toast"; e.setAttribute("role", "status"); document.body.appendChild(e); }
      e.textContent = t; e.hidden = false; clearTimeout(BK.tt); BK.tt = setTimeout(function () { e.hidden = true; }, 4200);
    },
    need: function () { if (!BK.me()) { BK.flash("Silakan masuk terlebih dahulu."); location.href = "login.html"; return false; } return true; },
    steps: function (n) { return '<ol class="steps">' + ["Isi data", "Konfirmasi", "Struk"].map(function (s, i) { return '<li' + (i + 1 === n ? ' class="on"' : "") + '><b>' + (i + 1) + '</b>' + s + '</li>'; }).join("") + '</ol>'; },
    showBill: function (b, el) {
      var total = b.amount + b.fee;
      el.innerHTML = '<h2>' + BK.KIND[b.kind].emo + ' Detail tagihan</h2>' + b.detail.map(function (d) { return '<div class="dl"><span>' + d[0] + '</span><span>' + BK.esc(d[1]) + '</span></div>'; }).join("") +
        '<div class="dl"><span>Tagihan</span><span>' + BK.rp(b.amount) + '</span></div><div class="dl"><span>Biaya admin</span><span>' + BK.rp(b.fee) + '</span></div><div class="dl tot"><span>Total</span><span>' + BK.rp(total) + '</span></div>' +
        '<p style="margin:16px 0 0"><button class="btn block" id="go" type="button">Lanjut ke pembayaran</button></p>';
      BK.$("go").addEventListener("click", function () { BK.set("bk_pending", b); location.href = "konfirmasi.html"; });
    },
    init: function (active, bare) {
      if (bare) return;
      var m = BK.me(), L = [
        ["dashboard", "Beranda"],
        ["bayar-listrik", "Listrik"],
        ["bayar-air", "Air"],
        ["bayar-indihome", "IndiHome"],
        ["riwayat", "Riwayat"],
        ["profil", "Profil"]
      ];
      var nav = L.map(function (x) { return '<a href="' + x[0] + '.html"' + (x[0] === active ? ' class="on"' : "") + ">" + x[1] + "</a>"; }).join("");
      BK.$("hdr").innerHTML = '<header><div class="bar"><a class="logo" href="dashboard.html"><i aria-hidden="true">💳</i>BayarKu</a><nav aria-label="Menu utama">' + nav + '</nav>' + (m ? '<span class="saldo-chip">' + BK.rp(m.saldo) + '</span><button class="tgl" id="out" type="button">Keluar</button>' : "") + '<button class="tgl" id="tgl" type="button" aria-label="Ganti tema">🌓</button></div></header>';
      BK.$("ftr").innerHTML = '<footer class="foot">BayarKu · Aplikasi demo, tidak terhubung ke PLN, PDAM, atau IndiHome sungguhan.</footer>';
      if (BK.$("out")) BK.$("out").addEventListener("click", function () { BK.del("bk_session"); BK.flash("Anda sudah keluar."); location.href = "login.html"; });
      BK.$("tgl").addEventListener("click", function () { var r = document.documentElement, d = r.dataset.theme ? r.dataset.theme === "dark" : matchMedia("(prefers-color-scheme:dark)").matches; r.dataset.theme = d ? "light" : "dark"; });
    },
    flashShow: function () { var f = BK.get("bk_flash", null); if (f) { BK.del("bk_flash"); BK.toast(f); } }
  };
})();