"use client";

import Script from "next/script";
import { Fragment, cloneElement, createContext, isValidElement, useContext, useEffect, useState } from "react";
import { AM, ZH } from "./i18n";

const DICTS = { en: {}, zh: ZH, am: AM };
const LANGS = [
  { id: "en", short: "EN", name: "English" },
  { id: "zh", short: "中文", name: "中文" },
  { id: "am", short: "አማ", name: "አማርኛ" },
];
const LangContext = createContext({ lang: "en", setLang: () => {}, t: (s) => s });

function makeT(lang) {
  const raw = DICTS[lang] || {};
  const dict = {};
  for (const [k, v] of Object.entries(raw)) dict[k.trim()] = v.trim();
  return (s) => {
    if (typeof s !== "string") return s;
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
    const tr = dict[m[2]];
    return tr === undefined ? s : m[1] + tr + m[3];
  };
}

function translate(node, t) {
  if (typeof node === "string") return t(node);
  if (Array.isArray(node)) return node.map((child, i) => <Fragment key={i}>{translate(child, t)}</Fragment>);
  if (isValidElement(node)) {
    const props = { ...node.props };
    if ("children" in props) props.children = translate(props.children, t);
    for (const k of ["placeholder", "aria-label", "title", "alt", "data-name", "data-sub"]) {
      if (typeof props[k] === "string") props[k] = t(props[k]);
    }
    return cloneElement(node, props);
  }
  return node;
}

function Localized({ children }) {
  const { t } = useContext(LangContext);
  return translate(children, t);
}

function LangSwitch() {
  const { lang, setLang } = useContext(LangContext);
  const [open, setOpen] = useState(false);
  return (
    <div className={"lang" + (open ? " is-open" : "")} role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          lang={l.id}
          className={"lang-btn" + (lang === l.id ? " is-on" : "")}
          aria-pressed={lang === l.id}
          aria-expanded={lang === l.id ? open : undefined}
          onClick={() => {
            if (open) {
              setLang(l.id);
              setOpen(false);
            } else if (lang === l.id) {
              setOpen(true);
            } else {
              setLang(l.id);
            }
          }}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}

function FaqItem({ q, a, open, onToggle, id }) {
  const { t } = useContext(LangContext);
  return (
    <div className={"faq-item" + (open ? " is-open" : "")}>
      <button type="button" className="faq-q" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        <span>{t(q)}</span>
        <span className="faq-chev" aria-hidden="true">
          <svg className="ico" viewBox="0 0 16 16"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
        </span>
      </button>
      <div className="faq-panel" id={id} role="region">
        <div className="faq-panel-in"><p>{t(a)}</p></div>
      </div>
    </div>
  );
}

const ORBIT = [
  { name: "Sourcing", sub: "Factory vetting", x: "0%", y: "-38%", on: true,
    icon: <path d="M3 21V9l6-3v15M9 21V6l6 3v12M15 21V12l6 2v7M3 21h18" /> },
  { name: "Inspection", sub: "Against your spec", x: "26.87%", y: "-26.87%",
    icon: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m20 20-4.6-4.6M8 10.5l2 2 3.5-4" /></> },
  { name: "Freight", sub: "Sea, rail, air, road", x: "38%", y: "0%",
    icon: <><path d="M3 15h18l-2.5 4H5.5L3 15Z" /><path d="M6 15V9l4-3h6l2 9" /><path d="M10 9h4" /></> },
  { name: "Customs", sub: "One clean file", x: "26.87%", y: "26.87%",
    icon: <><path d="M4 20V6a2 2 0 0 1 2-2h8l4 4v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" /><path d="M14 4v4h4M8 12h6M8 16h6" /></> },
  { name: "Duty", sub: "Priced before you buy", x: "0%", y: "38%",
    icon: <><circle cx="9" cy="9" r="3" /><circle cx="15" cy="15" r="3" /><path d="m18 6-12 12" /></> },
  { name: "Storage", sub: "Bonded or standard", x: "-26.87%", y: "26.87%",
    icon: <><path d="M3 10 12 4l9 6v10H3V10Z" /><path d="M7 20v-6h10v6M9 10h6" /></> },
  { name: "Compliance", sub: "Labels and papers", x: "-38%", y: "0%",
    icon: <><path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6l-8-3Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></> },
  { name: "Delivery", sub: "Last mile, one set of papers", x: "-26.87%", y: "-26.87%",
    icon: <><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></> },
];

const FAQS = [
  ["Do you handle imports and exports?", "Both, and transit too. The same file runs in either direction, and you keep one contact for the whole crossing."],
  ["What do you need for a first quote?", "Product, quantity, origin, destination and a deadline. An HS code helps if you have one. Rough is fine, we ask the rest."],
  ["Who clears the goods?", "We prepare the declaration and coordinate with a licensed broker in each market. We stay accountable for the file."],
  ["Can you source in China?", "Yes, from Yiwu and the wider manufacturing belt: factory vetting, samples, inspection and consolidation before the cargo moves."],
  ["What does it cost?", "A fee per shipment or a monthly retainer, scoped after the first brief. You see the landed cost before you commit to an order."],
  ["Do you work outside the EU?", "Yes: Asia, the Gulf and east Africa, with partners on the ground where a local presence matters."],
];

const Arrow = () => (
  <svg className="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" /></svg>
);

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <img src="/icon.png" alt="" />
    </span>
  );
}

export default function Home() {
  const [lang, setLang] = useState("en");
  const t = makeT(lang);

  useEffect(() => {
    const saved = window.localStorage.getItem("nihao-lang");
    if (saved && DICTS[saved]) setLang(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    window.localStorage.setItem("nihao-lang", lang);
  }, [lang]);

  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    if (menuOpen) {
      const first = document.querySelector("#menu a");
      if (first) first.focus();
    }
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        document.querySelector("[data-menu-btn]")?.focus();
      }
    };
    const onResize = () => { if (window.innerWidth > 960) setMenuOpen(false); };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
    <Localized>
    <>
      <a className="skip" href="#main">Skip to content</a>

      <header className={"nav" + (menuOpen ? " is-menu" : "")} data-nav>
        <div className="nav-in">
          <nav className="nav-links" aria-label="Main">
            <a href="#services">Services</a>
            <a href="#process">Process</a>
            <a href="#lanes">Lanes</a>
            <a href="#about">About</a>
          </nav>
          <a className="brand" href="#top" aria-label="Nihao Melat, home">
            <BrandMark />
            <span className="brand-name">Nihao Melat</span>
          </a>
          <div className="nav-right">
            <LangSwitch />
            <a className="btn nav-cta" href="#contact">
              <span>Start a shipment</span>
              <span className="btn-ico" aria-hidden="true"><Arrow /></span>
            </a>
          </div>
          <button
            className="menu-btn"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="menu"
            data-menu-btn
            onClick={() => setMenuOpen((v) => !v)}
          >
            <svg className="menu-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M3 7C3 5.89543 3.89543 5 5 5H19C20.1046 5 21 5.89543 21 7V17C21 18.1046 20.1046 19 19 19H5C3.89543 19 3 18.1046 3 17V7Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <path d="M7 9V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div
          className="menu"
          id="menu"
          hidden={!menuOpen}
          data-menu
          onClick={(e) => { if (e.target.closest("a")) setMenuOpen(false); }}
        >
          <nav aria-label="Menu">
            <a href="#services">Services</a>
            <a href="#process">Process</a>
            <a href="#lanes">Lanes</a>
            <a href="#estimate">Duty &amp; VAT</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="menu-foot">
            <LangSwitch />
            <p>Mokotów, Warsaw, Poland<br />Yiwu, Zhejiang, China<br />
              <a href="mailto:hello@nihaomelat.example">hello@nihaomelat.example</a></p>
          </div>
        </div>
      </header>

      <main id="main">

        <section className="hero" id="top" data-hero>
          <div className="hero-media" aria-hidden="true">
            <video className="hero-video" data-hero-video muted loop playsInline preload="none" poster="/images/hero-poster.webp" tabIndex={-1} />
          </div>
          <div className="hero-shade" aria-hidden="true" />

          <div className="hero-content">
            <p className="eyebrow" data-enter style={{ "--d": "0.05s" }}>Import and export consultancy</p>
            <h1 data-enter style={{ "--d": "0.14s" }}>From factory floor <span className="tail">to your door.</span></h1>
            <p className="hero-sub" data-enter style={{ "--d": "0.24s" }}>One file, one team, one landed cost.</p>
            <div className="actions" data-enter style={{ "--d": "0.34s" }}>
              <a className="btn btn-cream" href="#contact">
                <span>Send a shipment brief</span>
                <span className="btn-ico" aria-hidden="true"><Arrow /></span>
              </a>
              <a className="btn btn-glass" href="#process">See how we work</a>
            </div>
          </div>
        </section>

        <div className="panel-light">


          <section className="wrap services-intro" id="services">
            <div className="cluster" role="img" aria-label="Illustration of the trade tools we run: sourcing, inspection, freight, customs, duty, storage, compliance and delivery" data-reveal>
              <figure className="cl-card cl-tall"><img src="/images/cluster-warehouse.webp" alt="" /></figure>
              <figure className="cl-card cl-port"><img src="/images/cluster-port.webp" alt="" /></figure>
              <figure className="cl-card cl-ship"><img src="/images/cluster-ship.webp" alt="" /></figure>
              <div className="cl-ui">
                <div className="cl-ui-head"><span>Shipment file</span><span className="cl-id">NM / 0142</span></div>
                <div className="cl-route"><b>Yiwu</b><i aria-hidden="true" /><b>Warsaw</b></div>
                <div className="cl-docs"><span>Invoice</span><span>Packing list</span><span>Bill of lading</span></div>
                <div className="cl-status"><i aria-hidden="true" />In transit</div>
              </div>
              <span className="cl-chip cl-chip-a">HS codes</span>
              <span className="cl-chip cl-chip-b">FCL</span>
              <span className="cl-chip cl-chip-c">Duty &amp; VAT</span>
            </div>

            <div className="services-copy" data-reveal style={{ "--d": "0.1s" }}>
              <h2>The whole crossing, <span className="tail">not just a leg.</span></h2>
              <p className="lede">Most problems live between the players: the factory says one thing, the forwarder another, the broker a third. We hold the thread.</p>
              <ul className="chips">
                <li>FCL</li>
                <li>LCL</li>
                <li>Air</li>
                <li>Rail</li>
                <li>Road</li>
                <li>Customs</li>
                <li>HS codes</li>
                <li>Duty &amp; VAT</li>
                <li>Inspection</li>
                <li>Warehousing</li>
              </ul>
              <div className="actions">
                <a className="btn btn-ink" href="#process">
                  <span>See how we work</span>
                  <span className="btn-ico" aria-hidden="true"><Arrow /></span>
                </a>
                <a className="btn btn-line" href="#contact">Send a shipment brief</a>
              </div>
            </div>
          </section>

          <section className="wrap" aria-label="Services">
            <div className="services-grid">
              <article className="svc" data-reveal>
                <div className="svc-top">
                  <span className="svc-ico"><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="7" r="2.2" /><circle cx="18" cy="7" r="2.2" /><circle cx="12" cy="18" r="2.2" /><path d="M7.6 8.6 10.8 16M16.4 8.6 13.2 16M8.2 7h7.6" /></svg></span>
                </div>
                <h3>Sourcing and supplier vetting</h3>
                <p>We find factories, audit them, compare quotes, and negotiate in Mandarin and English. Samples arrive before any money does.</p>
              </article>
              <article className="svc" data-reveal style={{ "--d": "0.05s" }}>
                <div className="svc-top">
                  <span className="svc-ico"><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m20 20-4.6-4.6M8 10.5l2 2 3.5-4" /></svg></span>
                </div>
                <h3>Quality control</h3>
                <p>Pre-shipment inspection measured against your spec, with a defect report and photos. The goods hold until they pass.</p>
              </article>
              <article className="svc" data-reveal style={{ "--d": "0.1s" }}>
                <div className="svc-top">
                  <span className="svc-ico"><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15h18l-2.5 4H5.5L3 15Z" /><path d="M6 15V9l4-3h6l2 9" /><path d="M10 9h4" /></svg></span>
                </div>
                <h3>Freight, multi-modal</h3>
                <p>Sea, rail, air and road. Full container or consolidated, with a tracking view you can actually read.</p>
              </article>
              <article className="svc" data-reveal>
                <div className="svc-top">
                  <span className="svc-ico"><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V6a2 2 0 0 1 2-2h8l4 4v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" /><path d="M14 4v4h4M8 12h6M8 16h6" /></svg></span>
                </div>
                <h3>Customs and duties</h3>
                <p>HS classification, origin and valuation, duty and VAT planning. Landed cost is priced before you commit to the order.</p>
              </article>
              <article className="svc" data-reveal style={{ "--d": "0.05s" }}>
                <div className="svc-top">
                  <span className="svc-ico"><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6l-8-3Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg></span>
                </div>
                <h3>Compliance and documents</h3>
                <p>Certificates, labels, declarations and export papers, prepared so the file clears on the first pass, not the third.</p>
              </article>
              <article className="svc" data-reveal style={{ "--d": "0.1s" }}>
                <div className="svc-top">
                  <span className="svc-ico"><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10 12 4l9 6v10H3V10Z" /><path d="M7 20v-6h10v6M9 10h6" /></svg></span>
                </div>
                <h3>Warehousing and last mile</h3>
                <p>Bonded or standard storage, re-packing, and delivery into the EU, UK, Africa or Asia with one final set of papers.</p>
              </article>
            </div>
          </section>

          <section className="routes" id="lanes" aria-labelledby="lanes-h">
            <div className="sec-center" data-reveal>
              <h2 id="lanes-h">Routes we know <span className="tail">by heart.</span></h2>
              <p className="lede">From the manufacturing belt of eastern China to European ports and inland hubs, the Gulf, and east Africa.</p>
            </div>

            <div className="strip-wrap">
              <div className="strip" data-strip>
                <article className="photo-card">
                  <img src="/images/lane-sea.webp" alt="Container ship at a port" loading="lazy" />
                  <div className="photo-body">
                    <h3>Sea</h3>
                    <p>The default for volume. FCL or LCL, port to port or door to door.</p>
                  </div>
                </article>
                <article className="photo-card">
                  <img src="/images/lane-rail.webp" alt="Freight train on the rails" loading="lazy" />
                  <div className="photo-body">
                    <h3>Rail</h3>
                    <p>The middle way into inland Europe when sea is too slow and air too dear.</p>
                  </div>
                </article>
                <article className="photo-card">
                  <img src="/images/lane-air.webp" alt="Aircraft above the clouds" loading="lazy" />
                  <div className="photo-body">
                    <h3>Air</h3>
                    <p>For samples, launches and anything with a date it cannot miss.</p>
                  </div>
                </article>
                <article className="photo-card">
                  <img src="/images/lane-road.webp" alt="Trucks on a highway" loading="lazy" />
                  <div className="photo-body">
                    <h3>Road</h3>
                    <p>Regional distribution, cross-border trucking and the last mile.</p>
                  </div>
                </article>
                <article className="photo-card">
                  <img src="/images/lane-source.webp" alt="Work on the factory floor" loading="lazy" />
                  <div className="photo-body">
                    <h3>Sourcing</h3>
                    <p>We find factories, audit them, compare quotes, and negotiate in Mandarin and English. Samples arrive before any money does.</p>
                  </div>
                </article>
                <article className="photo-card">
                  <img src="/images/lane-store.webp" alt="Warehouse shelves stacked with boxes" loading="lazy" />
                  <div className="photo-body">
                    <h3>Warehousing</h3>
                    <p>Bonded or standard storage, re-packing, and delivery into the EU, UK, Africa or Asia with one final set of papers.</p>
                  </div>
                </article>
                <article className="photo-card photo-card-map">
                  <svg className="lanemap" viewBox="0 0 760 400" role="img" aria-label="Sketch of trade lanes from China to Europe, the Gulf and east Africa">
                    <defs>
                      <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
                        <circle cx="1.2" cy="1.2" r="1.2" fill="currentColor" opacity=".34" />
                      </pattern>
                    </defs>
                    <rect width="760" height="400" fill="url(#dots)" />
                    <g className="lane lane-sea"><path d="M120 150 C 260 120, 380 190, 520 150 S 660 120, 690 130" /></g>
                    <g className="lane lane-rail"><path d="M120 150 C 300 220, 420 250, 610 250" /></g>
                    <g className="lane lane-air"><path d="M120 150 C 330 60, 520 60, 690 130" /></g>
                    <g className="stations">
                      <g className="st st-origin"><circle cx="120" cy="150" r="7" /><text x="120" y="182" textAnchor="middle">China belt</text><text className="sub" x="120" y="199" textAnchor="middle">Yiwu · Ningbo · Shenzhen</text></g>
                      <g className="st"><circle cx="520" cy="150" r="5" /><text x="520" y="132" textAnchor="middle">Europe</text></g>
                      <g className="st"><circle cx="610" cy="250" r="5" /><text x="610" y="276" textAnchor="middle">Gulf</text></g>
                      <g className="st"><circle cx="690" cy="130" r="5" /><text x="690" y="112" textAnchor="middle">East Africa</text></g>
                    </g>
                    <g className="legend">
                      <line x1="40" y1="352" x2="70" y2="352" className="lg lg-sea" /><text x="78" y="356">Sea</text>
                      <line x1="130" y1="352" x2="160" y2="352" className="lg lg-rail" /><text x="168" y="356">Rail</text>
                      <line x1="220" y1="352" x2="250" y2="352" className="lg lg-air" /><text x="258" y="356">Air</text>
                    </g>
                  </svg>
                  <div className="map-note">
                    <p>A sketch, not a timetable. Lanes are illustrative.</p>
                  </div>
                </article>
              </div>
            </div>

            <div className="strip-nav">
              <button className="round-btn" type="button" data-strip-prev aria-label="Previous">
                <svg className="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8H4M7.5 4.5 4 8l3.5 3.5" /></svg>
              </button>
              <button className="round-btn" type="button" data-strip-next aria-label="Next">
                <svg className="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" /></svg>
              </button>
            </div>
          </section>
        </div>

        <section className="panel-warm" id="process">
          <div className="wrap process-grid">
            <div className="process-copy" data-reveal>
              <h2>Four steps, <span className="tail">no black box.</span></h2>
              <p className="lede">You always know what is happening, what it costs, and who is doing it.</p>
              <ol className="steps">
                <li className="step">
                  <div>
                    <h3>Brief</h3>
                    <p>Tell us what you buy, where it goes, and when it must arrive. A call or a few lines is enough to start.</p>
                  </div>
                </li>
                <li className="step">
                  <div>
                    <h3>Plan</h3>
                    <p>We map the route, price the landed cost, and name the risks before they become invoices.</p>
                  </div>
                </li>
                <li className="step">
                  <div>
                    <h3>Move</h3>
                    <p>Sourcing, inspection, booking and clearance, tracked in one place with weekly plain-language updates.</p>
                  </div>
                </li>
                <li className="step">
                  <div>
                    <h3>Deliver</h3>
                    <p>Goods at your door, documents filed, and the final numbers explained line by line.</p>
                  </div>
                </li>
              </ol>
            </div>

            <div className="dossier-stage" data-reveal style={{ "--d": "0.1s" }}>
              <span className="ring ring-a" aria-hidden="true" />
              <span className="ring ring-b" aria-hidden="true" />
              <figure className="dossier" aria-label="Illustration of a shipment file moving through four stages">
                <div className="d-head">
                  <span>Shipment file</span>
                  <span className="d-id">NM / 0142</span>
                  <span className="d-live"><i aria-hidden="true" />In transit</span>
                </div>
                <div className="d-route">
                  <div><b>Yiwu</b><small>CN · origin</small></div>
                  <span className="d-line" aria-hidden="true"><i /></span>
                  <div className="d-end"><b>Warsaw</b><small>PL · destination</small></div>
                </div>
                <ol className="d-steps">
                  <li className="is-done"><span className="d-name">Brief</span><span className="d-state">Received</span><span className="d-date">Dec 02</span></li>
                  <li className="is-done"><span className="d-name">Plan</span><span className="d-state">Priced</span><span className="d-date">Dec 03</span></li>
                  <li className="is-now"><span className="d-name">Move</span><span className="d-state">In transit</span><span className="d-date">Dec 09</span></li>
                  <li><span className="d-name">Deliver</span><span className="d-state">Queued</span><span className="d-date">Dec 18</span></li>
                </ol>
                <div className="d-docs" aria-hidden="true">
                  <span><svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6V3Z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></svg>Invoice</span>
                  <span><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10" /></svg>Packing list</span>
                  <span><svg viewBox="0 0 24 24"><path d="M3 15h18l-2.5 4H5.5L3 15Z" /><path d="M6 15V9l4-3h6l2 9" /></svg>Bill of lading</span>
                  <span><svg viewBox="0 0 24 24"><path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6l-8-3Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>Customs</span>
                </div>
                <div className="d-bar" aria-hidden="true"><span /></div>
              </figure>
              <span className="float-pill fp-a">FCL</span>
              <span className="float-pill fp-b">Bill of lading</span>
            </div>
          </div>
        </section>

        <section className="panel-dark" id="estimate" aria-labelledby="calc-h">
          <div className="panel-dark-bg" aria-hidden="true" />
          <div className="panel-dark-shade" aria-hidden="true" />
          <div className="dark-inner">
            <div className="dark-head" data-reveal>
              <h2 id="calc-h">A quick landed-cost sketch</h2>
              <p className="lede lede-light">Move the numbers and watch duty and VAT stack on top of the goods and the freight. Illustrative arithmetic, not a customs ruling.</p>
            </div>

            <form className="calc" data-calc data-reveal style={{ "--d": "0.1s" }}>
              <div className="calc-inputs">
                <label>Goods value (EUR)
                  <input name="goods" type="number" min="0" step="100" defaultValue="10000" inputMode="decimal" />
                </label>
                <label>Freight (EUR)
                  <input name="freight" type="number" min="0" step="50" defaultValue="1200" inputMode="decimal" />
                </label>
                <label>Duty rate (%)
                  <input name="duty" type="number" min="0" max="50" step="0.5" defaultValue="6" inputMode="decimal" />
                </label>
                <label>VAT rate (%)
                  <input name="vat" type="number" min="0" max="30" step="1" defaultValue="23" inputMode="decimal" />
                </label>
              </div>

              <div className="calc-bar" aria-hidden="true">
                <span className="seg seg-goods" />
                <span className="seg seg-freight" />
                <span className="seg seg-duty" />
                <span className="seg seg-vat" />
              </div>
              <div className="calc-legend" aria-hidden="true">
                <span><i className="seg-goods" />Goods</span>
                <span><i className="seg-freight" />Freight</span>
                <span><i className="seg-duty" />Duty</span>
                <span><i className="seg-vat" />VAT</span>
              </div>

              <dl className="calc-out">
                <div><dt>Duty</dt><dd data-out="duty">€ 600</dd></div>
                <div><dt>VAT</dt><dd data-out="vat">€ 2,714</dd></div>
                <div className="calc-total"><dt>Landed total</dt><dd data-out="total" aria-live="polite">€ 14,514</dd></div>
              </dl>
            </form>

            <ul className="dark-chips" data-reveal>
              <li>Sea</li>
              <li>Rail</li>
              <li>Air</li>
              <li>Road</li>
              <li>Customs</li>
              <li>Duty &amp; VAT</li>
              <li>Inspection</li>
              <li>Warehousing</li>
            </ul>
            <a className="btn btn-cream" href="#contact" data-reveal>
              <span>Send a shipment brief</span>
              <span className="btn-ico" aria-hidden="true"><Arrow /></span>
            </a>
          </div>
        </section>

        <section className="section-radial" aria-labelledby="numbers-h">
          <div className="wrap radial-grid">
            <div className="radial-copy" data-reveal>
              <h2 id="numbers-h">Small desk, <span className="tail">wide reach.</span></h2>
              <p className="lede">The shape of the work, not a scoreboard. Every figure is a property of how the desk runs.</p>
              <dl className="stats">
                <div><dt>Continents</dt><dd><strong>3</strong><span>Asia, Europe and Africa, with the documents each one expects.</span></dd></div>
                <div><dt>Modes</dt><dd><strong>4</strong><span>Sea, rail, air and road, chosen per shipment.</span></dd></div>
                <div><dt>Accountable team</dt><dd><strong>1</strong><span>The same people from sample to delivery.</span></dd></div>
                <div><dt>Hand-offs</dt><dd><strong>0</strong><span>Nobody passes you to a stranger mid-file.</span></dd></div>
              </dl>
              <p className="stats-note">Figures describe the concept desk, not audited performance.</p>
            </div>

            <figure className="radial-stage" role="img" aria-label="Illustration of the trade tools we run: sourcing, inspection, freight, customs, duty, storage, compliance and delivery" data-reveal style={{ "--d": "0.1s" }}>
              <div className="radial" data-orbit>
                {ORBIT.map((item, i) => (
                  <span
                    key={item.name}
                    className={"radial-node " + (i % 2 ? "is-white" : "is-dash") + (item.on ? " is-on" : "")}
                    style={{ "--x": item.x, "--y": item.y }}
                  >
                    <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">{item.icon}</svg>
                    <span className="r-name">{item.name}</span>
                    <span className="r-sub">{item.sub}</span>
                  </span>
                ))}
                <div className="radial-hub">
                  <strong>Sourcing</strong>
                  <span>Factory vetting</span>
                </div>
              </div>
            </figure>
          </div>
        </section>

        <section className="about-wrap" id="about">
          <div className="about-banner" data-reveal>
            <img className="about-bg" src="/images/about-worker.webp" alt="" loading="lazy" />
            <div className="about-shade" aria-hidden="true" />
            <div className="about-content">
              <h2>Our name is <span className="tail">a greeting.</span> <span className="about-hi">你好</span></h2>
              <p className="about-lead">Nihao is how you say hello in Mandarin. Melat is the name we answer to. We are a small, senior trade desk that likes the unglamorous parts: the classification, the inspection, the file that clears.</p>
              <dl className="spec">
                <div><dt>Based</dt><dd>Mokotowska, Mokotów, Warsaw, Poland</dd></div>
                <div><dt>Desk</dt><dd>Yiwu, Zhejiang, China</dd></div>
                <div><dt>Languages</dt><dd>English · 中文 · Polski</dd></div>
                <div><dt>Mail</dt><dd><a href="mailto:hello@nihaomelat.example">hello@nihaomelat.example</a></dd></div>
              </dl>
            </div>
          </div>
        </section>

        <section className="faq-sec" id="faq" aria-labelledby="faq-h">
          <div className="faq-inner">
            <div className="faq-head" data-reveal>
              <h2 id="faq-h">Answers, <span className="tail">before you ask.</span></h2>
              <p className="lede">The short version of what usually comes up on the first call.</p>
            </div>
            <div className="faq-list" data-reveal>
              {FAQS.map(([q, a], i) => (
                <FaqItem
                  key={q}
                  id={"faq-p-" + i}
                  q={q}
                  a={a}
                  open={openFaq === i}
                  onToggle={() => setOpenFaq(openFaq === i ? -1 : i)}
                />
              ))}
            </div>
          </div>
        </section>

        <section className="contact-sec" id="contact" aria-labelledby="contact-h">
          <div className="contact-card" data-reveal>
            <div className="contact-copy">
              <h2 id="contact-h">Tell us <span className="tail">what is moving.</span></h2>
              <p className="contact-lede">A product, a route, a deadline. We reply within one working day with the questions we still need, or a first read on the route.</p>
              <ul className="contact-list">
                <li><span>Email</span><a href="mailto:hello@nihaomelat.example">hello@nihaomelat.example</a></li>
                <li><span>Office</span>Mokotowska, Mokotów, Warsaw</li>
                <li><span>Desk</span>Yiwu, Zhejiang, China</li>
              </ul>
            </div>

            <form className="form" data-form noValidate>
              <div className="field">
                <label htmlFor="f-name">Your name</label>
                <input id="f-name" name="name" type="text" autoComplete="name" required />
                <p className="err" data-err="name" hidden>Please add your name.</p>
              </div>
              <div className="field">
                <label htmlFor="f-company">Company <span>(optional)</span></label>
                <input id="f-company" name="company" type="text" autoComplete="organization" />
              </div>
              <div className="field">
                <label htmlFor="f-email">Email</label>
                <input id="f-email" name="email" type="email" autoComplete="email" required />
                <p className="err" data-err="email" hidden>Please add a valid email address.</p>
              </div>
              <div className="field">
                <label htmlFor="f-kind">What are you moving?</label>
                <div className="select-wrap">
                  <select id="f-kind" name="kind" required defaultValue="">
                    <option value="">Choose one</option>
                    <option>Import into the EU</option>
                    <option>Export from the EU</option>
                    <option>Asia sourcing</option>
                    <option>Something else</option>
                  </select>
                  <svg className="select-chev" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5 6 6.5 11 1.5" /></svg>
                </div>
                <p className="err" data-err="kind" hidden>Please choose an option.</p>
              </div>
              <div className="field field-wide">
                <label htmlFor="f-msg">The brief</label>
                <textarea id="f-msg" name="message" rows="4" placeholder="Product, route, volume, deadline. Rough is fine." required />
                <p className="err" data-err="message" hidden>Please add a line or two about the shipment.</p>
              </div>
              <button className="btn btn-cream form-btn" type="submit">
                <span>Send the brief</span>
                <span className="btn-ico" aria-hidden="true"><Arrow /></span>
              </button>
              <p className="form-note">This trial page has no server. The button opens your mail app with the brief filled in.</p>
              <p className="form-ok" data-form-ok hidden>Your mail app should be open with the brief. If it is not, write to <a href="mailto:hello@nihaomelat.example">hello@nihaomelat.example</a>.</p>
            </form>
          </div>
        </section>

      </main>

      <footer className="site-foot">
        <div className="wrap">
          <div className="foot-top">
            <div className="foot-brand">
              <a className="brand" href="#top"><BrandMark /><span className="brand-name">Nihao Melat</span></a>
              <p className="foot-line">Sourcing in Asia.<br />Delivery without surprises.</p>
            </div>
            <nav className="foot-nav" aria-label="Footer">
              <div>
                <p className="foot-h">Explore</p>
                <a href="#services">Services</a>
                <a href="#process">Process</a>
                <a href="#lanes">Lanes</a>
                <a href="#about">About</a>
              </div>
              <div>
                <p className="foot-h">Reach</p>
                <a href="mailto:hello@nihaomelat.example">hello@nihaomelat.example</a>
                <a href="#contact">Shipment brief</a>
                <a href="#top">Back to top</a>
              </div>
            </nav>
          </div>
          <div className="foot-bar">
            <p>© 2026 Nihao Melat. A concept site, built as a trial.</p>
          </div>
        </div>
      </footer>

      <Script src="/main.js" strategy="afterInteractive" />
    </>
    </Localized>
    </LangContext.Provider>
  );
}
