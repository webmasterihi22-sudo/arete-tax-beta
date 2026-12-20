(function () {
  // Beta password gate (beta build only). A deterrent, not security.
  var gate = document.getElementById("gate");
  if (gate) {
    var gform = gate.querySelector("form");
    gform.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var val = gform.querySelector("input").value.trim();
      crypto.subtle.digest("SHA-256", new TextEncoder().encode(val)).then(function (buf) {
        var hex = Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
        if (hex === gate.dataset.hash) {
          localStorage.setItem("aretetax-beta", gate.dataset.hash);
          document.documentElement.classList.remove("locked");
        } else {
          gate.querySelector(".err").textContent = "That password isn’t right. Check it and try again.";
        }
      });
    });
  }

  // Tax-year calendar: mark the next deadline and the current month
  var dates = document.querySelectorAll(".year [data-date]");
  if (dates.length) {
    var now = new Date(), y = now.getFullYear(), today = new Date(y, now.getMonth(), now.getDate()), next = null;
    dates.forEach(function (li) {
      var p = li.dataset.date.split("-"), d = new Date(y, +p[0] - 1, +p[1]);
      if (!next && d >= today) next = li;
    });
    (next || dates[0]).classList.add("next");
    var months = document.querySelectorAll(".year > li");
    if (months[now.getMonth()]) months[now.getMonth()].classList.add("now");
  }

  // Mobile menu
  var btn = document.querySelector(".menu-btn"), nav = document.getElementById("site-nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("open", !open);
    });
    nav.addEventListener("click", function (ev) {
      if (ev.target.closest("a")) { btn.setAttribute("aria-expanded", "false"); nav.classList.remove("open"); }
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && nav.classList.contains("open")) { btn.click(); btn.focus(); }
    });
  }

  // Close the mobile "Jump to a section" panel after a choice
  var jump = document.getElementById("jump");
  // (close first, then scroll, so the collapsing list doesn't shift the target)
  if (jump) jump.addEventListener("click", function (ev) {
    var a = ev.target.closest("a");
    if (!a) return;
    ev.preventDefault();
    jump.open = false;
    var id = a.getAttribute("href").slice(1), target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", "#" + id);
    }
  });

  // Highlight the current section in "On this page"
  var links = Array.prototype.slice.call(document.querySelectorAll(".toc ol a"));
  if (links.length && "IntersectionObserver" in window) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.remove("active"); });
          var a = byId[en.target.id];
          if (a) { a.classList.add("active"); a.scrollIntoView({ block: "nearest" }); }
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    document.querySelectorAll(".doc-sec").forEach(function (s) { obs.observe(s); });
  }

  // Back-to-top button
  var top = document.querySelector(".to-top");
  if (top) window.addEventListener("scroll", function () { top.classList.toggle("show", window.scrollY > 900); }, { passive: true });

  // Contact form: post to the configured endpoint, else fall back to email, else phone
  var form = document.getElementById("contact-form");
  if (form) form.addEventListener("submit", function (ev) {
    var note = form.querySelector(".form-note");
    if (form.getAttribute("action")) return; // real endpoint configured
    ev.preventDefault();
    var d = new FormData(form), email = form.dataset.email, phone = form.dataset.phone;
    if (email) {
      var body = ["Name: " + d.get("first_name") + " " + d.get("last_name"), "Email: " + d.get("email"),
        "Phone: " + (d.get("phone") || "-"), "Client type: " + d.get("client_type"), "Topic: " + d.get("topic"),
        "", d.get("message") || ""].join("\n");
      window.location.href = "mailto:" + email + "?subject=" + encodeURIComponent("Consultation request: " + d.get("topic")) +
        "&body=" + encodeURIComponent(body);
      note.textContent = "Your email app should open with your request filled in. Just press send.";
    } else {
      note.textContent = "Thanks! Online requests aren’t connected yet. Please call us at " + phone + " and we’ll get you scheduled.";
    }
  });
})();
