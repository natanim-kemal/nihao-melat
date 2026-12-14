(() => {
  const nav = document.querySelector("[data-nav]");
  if (nav) {
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
  }

  const orbit = document.querySelector("[data-orbit]");
  if (orbit && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const items = [...orbit.querySelectorAll("[data-orbit-item]")];
    const label = orbit.querySelector("[data-orbit-label]");
    const sub = orbit.querySelector("[data-orbit-sub]");
    let at = 0;
    let timer = 0;

    const show = (n) => {
      at = n;
      items.forEach((el, k) => el.classList.toggle("is-on", k === n));
      if (label) label.textContent = items[n].dataset.name;
      if (sub) sub.textContent = items[n].dataset.sub;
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
      goods: calc.querySelector(".seg-goods"),
      freight: calc.querySelector(".seg-freight"),
      duty: calc.querySelector(".seg-duty"),
      vat: calc.querySelector(".seg-vat"),
    };
    const out = (n) => calc.querySelector(`[data-out="${n}"]`);
    const update = () => {
      const goods = val("goods");
      const freight = val("freight");
      const duty = goods * val("duty") / 100;
      const vat = (goods + freight + duty) * val("vat") / 100;
      const total = goods + freight + duty + vat;
      Object.entries({ goods, freight, duty, vat }).forEach(([k, v]) => {
        if (seg[k]) seg[k].style.width = total ? (v / total * 100).toFixed(2) + "%" : "0%";
      });
      out("duty").textContent = money(duty);
      out("vat").textContent = money(vat);
      out("total").textContent = money(total);
    };
    calc.addEventListener("input", update);
    update();
  }
})();
