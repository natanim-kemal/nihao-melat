(() => {

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const nav = document.querySelector("[data-nav]");
  const hero = document.querySelector("[data-hero]");
  if (nav && hero) {
    const sync = () => nav.classList.toggle("is-solid", window.scrollY > hero.offsetHeight - 90);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
  }

  const heroVideo = document.querySelector("[data-hero-video]");
  if (heroVideo && !reduced && !navigator.connection?.saveData) {
    heroVideo.src = matchMedia("(min-width: 900px)").matches ? "/video/port-wide.mp4" : "/video/port.mp4";
    heroVideo.play().catch(() => {});
  }

  const reveals = [...document.querySelectorAll("[data-reveal]")];
  if (reveals.length) {
    if (reduced || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-in"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      reveals.forEach((el) => {
        if (el.getBoundingClientRect().top > window.innerHeight) el.classList.add("pre-reveal");
        io.observe(el);
      });
    }
  }

  const strip = document.querySelector("[data-strip]");
  if (strip) {
    const prev = document.querySelector("[data-strip-prev]");
    const next = document.querySelector("[data-strip-next]");
    const step = () => {
      const card = strip.querySelector(".photo-card");
      return card ? card.getBoundingClientRect().width + 16 : 320;
    };
    const sync = () => {
      const max = strip.scrollWidth - strip.clientWidth;
      if (prev) prev.disabled = strip.scrollLeft <= 4;
      if (next) next.disabled = strip.scrollLeft >= max - 4;
    };
    if (prev) prev.addEventListener("click", () => strip.scrollBy({ left: -step(), behavior: reduced ? "auto" : "smooth" }));
    if (next) next.addEventListener("click", () => strip.scrollBy({ left: step(), behavior: reduced ? "auto" : "smooth" }));
    strip.addEventListener("scroll", sync, { passive: true });
    addEventListener("resize", sync);
    sync();

    let down = false;
    let startX = 0;
    let startLeft = 0;
    let moved = 0;
    strip.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true;
      moved = 0;
      startX = e.clientX;
      startLeft = strip.scrollLeft;
      strip.classList.add("is-drag");
      strip.setPointerCapture(e.pointerId);
    });
    strip.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > moved) moved = Math.abs(dx);
      strip.scrollLeft = startLeft - dx;
    });
    const endDrag = () => {
      if (!down) return;
      down = false;
      strip.classList.remove("is-drag");
    };
    strip.addEventListener("pointerup", endDrag);
    strip.addEventListener("pointercancel", endDrag);
    strip.addEventListener("click", (e) => { if (moved > 6) e.preventDefault(); }, true);
  }

  const orbit = document.querySelector("[data-orbit]");
  if (orbit && !reduced) {
    const items = [...orbit.querySelectorAll("[data-orbit-item], .radial-node")];
    if (items.length) {
      const label = orbit.querySelector("[data-orbit-label]") || orbit.querySelector(".radial-hub strong");
      const sub = orbit.querySelector("[data-orbit-sub]") || orbit.querySelector(".radial-hub span:last-child");
      const nameOf = (el) => (el.querySelector(".r-name") || el).textContent.trim();
      const subOf = (el) => {
        const s = el.querySelector(".r-sub");
        return s ? s.textContent.trim() : "";
      };
      let at = 0;
      let timer = 0;
      const show = (n) => {
        at = n;
        items.forEach((el, k) => el.classList.toggle("is-on", k === n));
        if (label) label.textContent = nameOf(items[n]);
        if (sub) sub.textContent = subOf(items[n]);
      };
      const stop = () => clearInterval(timer);
      const start = () => {
        stop();
        timer = setInterval(() => show((at + 1) % items.length), 2600);
      };
      items.forEach((el, k) => el.addEventListener("mouseenter", () => { stop(); show(k); }));
      orbit.addEventListener("mouseenter", stop);
      orbit.addEventListener("mouseleave", start);
      start();
    }
  }

  const form = document.querySelector("[data-form]");
  if (form) {
    const ok = form.querySelector("[data-form-ok]");
    const fail = (name, bad) => {
      const input = form.elements[name];
      const err = form.querySelector(`[data-err="${name}"]`);
      const field = input && input.closest(".field");
      if (err) err.hidden = !bad;
      if (field) field.classList.toggle("is-bad", bad);
      if (input) input.setAttribute("aria-invalid", String(bad));
    };
    const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const els = form.elements;
      const checks = {
        name: els.name.value.trim().length > 1,
        email: validEmail(els.email.value),
        kind: els.kind.value !== "",
        message: els.message.value.trim().length > 4,
      };
      let firstBad = null;
      Object.entries(checks).forEach(([k, good]) => {
        fail(k, !good);
        if (!good && !firstBad) firstBad = els[k];
      });
      if (ok) ok.hidden = true;
      if (firstBad) { firstBad.focus(); return; }

      const subject = `Shipment brief: ${els.kind.value}`;
      const body = [
        `Name: ${els.name.value.trim()}`,
        els.company.value.trim() ? `Company: ${els.company.value.trim()}` : "",
        `Email: ${els.email.value.trim()}`,
        `Moving: ${els.kind.value}`,
        "",
        els.message.value.trim(),
      ].filter(Boolean).join("\r\n");
      window.location.href = `mailto:hello@nihaomelat.example?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (ok) ok.hidden = false;
    });

    form.querySelectorAll("input, select, textarea").forEach((el) => {
      el.addEventListener("input", () => {
        const field = el.closest(".field");
        if (field && field.classList.contains("is-bad")) {
          field.classList.remove("is-bad");
          el.removeAttribute("aria-invalid");
          const err = form.querySelector(`[data-err="${el.name}"]`);
          if (err) err.hidden = true;
        }
      });
    });
  }

  const calc = document.querySelector("[data-calc]");
  if (calc) {
    const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
    const money = (n) => "€ " + nf.format(Math.max(0, Math.round(n)));
    const val = (n) => Math.max(0, parseFloat(calc.elements[n].value) || 0);
    const seg = {
      goods: calc.querySelector(".calc-bar .seg-goods"),
      freight: calc.querySelector(".calc-bar .seg-freight"),
      duty: calc.querySelector(".calc-bar .seg-duty"),
      vat: calc.querySelector(".calc-bar .seg-vat"),
    };
    const out = (n) => calc.querySelector(`[data-out="${n}"]`);
    const update = () => {
      const goods = val("goods");
      const freight = val("freight");
      const duty = (goods * val("duty")) / 100;
      const vat = ((goods + freight + duty) * val("vat")) / 100;
      const total = goods + freight + duty + vat;
      Object.entries({ goods, freight, duty, vat }).forEach(([k, v]) => {
        if (seg[k]) seg[k].style.width = total ? ((v / total) * 100).toFixed(2) + "%" : "0%";
      });
      out("duty").textContent = money(duty);
      out("vat").textContent = money(vat);
      out("total").textContent = money(total);
    };
    calc.addEventListener("input", update);
    update();
  }
})();
