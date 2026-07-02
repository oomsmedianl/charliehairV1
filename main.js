/* ===== Charlie Hair Concept — interactions ===== */
(function () {
  "use strict";

  var header = document.getElementById("siteHeader");
  var startSolid = header && header.hasAttribute("data-solid");
  var SOLID_AT = 40;

  /* offset anchor jumps for the fixed header */
  function setScrollPad() {
    var h = header ? header.offsetHeight : 80;
    document.documentElement.style.scrollPaddingTop = h + 16 + "px";
  }

  /* --- header background on scroll --- */
  function onScroll() {
    if (!header) return;
    if (startSolid || window.scrollY > SOLID_AT) header.classList.add("is-solid");
    else header.classList.remove("is-solid");
  }

  /* --- desktop dropdowns (click / touch pin; hover handled in CSS) --- */
  function initDropdowns() {
    var toggles = document.querySelectorAll(".nav .nav__toggle");
    toggles.forEach(function (btn) {
      var parent = btn.closest(".has-dropdown");
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        var open = parent.getAttribute("data-open") === "true";
        closeAllDropdowns();
        parent.setAttribute("data-open", open ? "false" : "true");
        btn.setAttribute("aria-expanded", open ? "false" : "true");
      });
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".has-dropdown")) closeAllDropdowns();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeAllDropdowns(); closeMobile(); }
    });
  }
  function closeAllDropdowns() {
    document.querySelectorAll(".nav .has-dropdown[data-open='true']").forEach(function (p) {
      p.setAttribute("data-open", "false");
      var b = p.querySelector(".nav__toggle");
      if (b) b.setAttribute("aria-expanded", "false");
    });
  }

  /* --- mobile menu --- */
  var navToggle = document.getElementById("navToggle");
  var mobileNav = document.getElementById("mobileNav");
  function openMobile() {
    if (!mobileNav) return;
    mobileNav.classList.add("is-open");
    document.body.classList.add("nav-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.classList.add("is-active");
  }
  function closeMobile() {
    if (!mobileNav) return;
    mobileNav.classList.remove("is-open");
    document.body.classList.remove("nav-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.classList.remove("is-active");
  }
  if (navToggle) {
    navToggle.addEventListener("click", function () {
      if (mobileNav.classList.contains("is-open")) closeMobile();
      else openMobile();
    });
  }
  /* mobile accordion groups */
  document.querySelectorAll(".m-group > .m-link").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var g = btn.closest(".m-group");
      var open = g.getAttribute("data-open") === "true";
      document.querySelectorAll(".m-group[data-open='true']").forEach(function (o) {
        if (o !== g) o.setAttribute("data-open", "false");
      });
      g.setAttribute("data-open", open ? "false" : "true");
    });
  });
  /* close mobile nav when a real link is tapped */
  document.querySelectorAll("#mobileNav a").forEach(function (a) {
    a.addEventListener("click", closeMobile);
  });

  /* --- scroll reveal --- */
  function initReveal() {
    var items = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window) || !items.length) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* --- hero load reveal --- */
  function initHero() {
    var heroes = document.querySelectorAll(".hero, .page-hero:not(.page-hero--solid):not(.page-hero--light)");
    heroes.forEach(function (h) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { h.classList.add("is-loaded"); });
      });
    });
  }

  /* --- contact form (submits via FormSubmit; graceful fallback) --- */
  function initForm() {
    var form = document.getElementById("contactForm");
    if (!form) return;
    var status = form.querySelector(".form__status");
    var btn = form.querySelector("button[type='submit']");
    var btnLabel = btn ? btn.innerHTML : "";

    function setStatus(msg, ok) {
      if (!status) return;
      status.innerHTML = msg;
      status.classList.remove("is-ok", "is-err");
      status.classList.add("show", ok ? "is-ok" : "is-err");
    }
    function fieldsValid() {
      var ok = true;
      form.querySelectorAll("[required]").forEach(function (f) {
        var bad = !f.value.trim() || (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
        f.closest(".field") && f.closest(".field").classList.toggle("has-error", bad);
        if (bad) ok = false;
      });
      return ok;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!fieldsValid()) {
        setStatus("Vul de gemarkeerde velden in, zodat we je kunnen bereiken.", false);
        return;
      }
      var email = form.getAttribute("data-email") || "";
      var endpoint = "https://formsubmit.co/ajax/" + encodeURIComponent(email);
      if (btn) { btn.disabled = true; btn.innerHTML = "Versturen&hellip;"; }

      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
      })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (data) {
          if (data && (data.success === true || data.success === "true")) {
            setStatus("Bedankt &mdash; je bericht is verzonden. We nemen snel contact met je op. Met spoed? Bel <a href='tel:+31113211402'>0113-211402</a>.", true);
            form.reset();
          } else {
            throw new Error("not-configured");
          }
        })
        .catch(function () {
          setStatus("Het versturen lukte even niet. Mail ons direct of bel <a href='tel:+31113211402'>0113-211402</a> &mdash; we helpen je graag.", false);
        })
        .finally(function () {
          if (btn) { btn.disabled = false; btn.innerHTML = btnLabel; }
        });
    });
  }

  /* --- merken slideshow (crossfade, every 3s) --- */
  function initSlideshow() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll("[data-slideshow]").forEach(function (box) {
      var imgs = box.querySelectorAll("img");
      if (imgs.length < 2 || reduce) return;
      var i = 0;
      setInterval(function () {
        imgs[i].classList.remove("is-active");
        i = (i + 1) % imgs.length;
        imgs[i].classList.add("is-active");
      }, 3000);
    });
  }

  /* --- init --- */
  setScrollPad();
  onScroll();
  initDropdowns();
  initReveal();
  initHero();
  initForm();
  initSlideshow();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", setScrollPad);
  document.getElementById("year") && (document.getElementById("year").textContent = new Date().getFullYear());
})();
