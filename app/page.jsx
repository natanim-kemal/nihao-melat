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
  return (
    <div className="lang" role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          lang={l.id}
          className={"lang-btn" + (lang === l.id ? " is-on" : "")}
          aria-pressed={lang === l.id}
          onClick={() => setLang(l.id)}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}

const ORBIT = [  { name: "Sourcing", sub: "Factory vetting", x: "0%", y: "-38%", on: true,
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
    const onResize = () => { if (window.innerWidth > 900) setMenuOpen(false); };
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

      <header className="nav" data-nav>
        <div className="nav-pill">
          <a className="brand" href="#top" aria-label="Nihao Melat, home">
            <BrandMark />
            <span className="brand-name">Nihao Melat</span>
          </a>
          <nav className="nav-links" aria-label="Main">
            <a href="#services">Services</a>
            <a href="#process">Process</a>
            <a href="#lanes">Lanes</a>
            <a href="#about">About</a>
          </nav>
          <LangSwitch />
          <a className="btn btn-ink nav-cta" href="#contact">
            <span>Start a shipment</span>
            <span className="btn-ico" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" /></svg></span>
          </a>
          <button className="menu-btn" type="button" aria-expanded={menuOpen} aria-controls="menu" data-menu-btn onClick={() => setMenuOpen((v) => !v)}>
            <span className="menu-word">Menu</span>
            <span className="menu-bars" aria-hidden="true"><i></i><i></i></span>
          </button>
        </div>

        <div className="menu" id="menu" hidden={!menuOpen} data-menu onClick={(e) => { if (e.target.closest("a")) setMenuOpen(false); }}>
          <nav aria-label="Menu">
            <a href="#services"><span>01</span>Services</a>
            <a href="#process"><span>02</span>Process</a>
            <a href="#lanes"><span>03</span>Lanes</a>
            <a href="#about"><span>04</span>About</a>
            <a href="#contact"><span>05</span>Contact</a>
          </nav>
          <LangSwitch />
          <p className="menu-foot">Mokotów, Warsaw, Poland<br />Yiwu, Zhejiang, China<br />
            <a href="mailto:hello@nihaomelat.example">hello@nihaomelat.example</a></p>
        </div>
      </header>

      <main id="main">

        <section className="hero" id="top">
          <div className="hero-sheen" aria-hidden="true" />
          <div className="wrap hero-grid">
            <div className="hero-copy" data-enter>
              <h1>From factory floor <span className="tail">to your&nbsp;door.</span></h1>
              <p className="hero-sub">One desk for your{" "}
                <span className="nw"><span className="chip"><span className="chip-ic chip-sea" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 15h18l-2.5 4H5.5L3 15Z" /><path d="M6 15V9l4-3h6l2 9" /><path d="M10 9h4" /></svg></span>sea</span></span>,{" "}
                <span className="nw"><span className="chip"><span className="chip-ic chip-rail" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="13" rx="3" /><path d="M5 11h14M9 20l-2 2M15 20l2 2" /><circle cx="9" cy="14" r=".6" /><circle cx="15" cy="14" r=".6" /></svg></span>rail</span></span>,{" "}
                <span className="nw"><span className="chip"><span className="chip-ic chip-air" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M2 13.5 21 4l-6 17-3-7-7-3Z" /></svg></span>air</span></span>{" "}
                and <span className="nw"><span className="chip"><span className="chip-ic chip-road" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 16V7h10v9M13 10h4l4 4v2h-8" /><circle cx="7" cy="17.5" r="2" /><circle cx="17.5" cy="17.5" r="2" /></svg></span>road</span></span>{" "}
                freight, and the customs that follows.</p>
              <div className="actions">
                <a className="btn btn-quiet" href="#process">See how we work</a>
                <a className="btn btn-ink" href="#contact">
                  <span>Send a shipment brief</span>
                  <span className="btn-ico" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" /></svg></span>
                </a>
              </div>
            </div>

            <div className="hero-side" data-enter data-delay="1">
              <figure className="orbit-card" aria-label="Illustration of the trade tools we run: sourcing, inspection, freight, customs, duty, storage, compliance and delivery">
                <div className="orbit" data-orbit>
                  <div className="orbit-disc" aria-hidden="true" />
                  <div className="orbit-hub">
                    <span className="hub-kicker">Tool</span>
                    <strong data-orbit-label>Sourcing</strong>
                    <span className="hub-sub" data-orbit-sub>Factory vetting</span>
                  </div>
                  {ORBIT.map((item) => (
                    <span
                      key={item.name}
                      className={"orbit-item" + (item.on ? " is-on" : "")}
                      style={{ "--x": item.x, "--y": item.y }}
                      data-orbit-item
                      data-name={item.name}
                      data-sub={item.sub}
                      aria-hidden="true"
                    >
                      <svg viewBox="0 0 24 24">{item.icon}</svg>
                    </span>
                  ))}
                  <span className="doc-chip doc-a" aria-hidden="true"><i />BL-0142.pdf</span>
                  <span className="doc-chip doc-b" aria-hidden="true"><i />HS 8471</span>
                </div>
              </figure>
            </div>
          </div>

          <div className="wrap">
            <dl className="proof">
              <div><dt>Yiwu <span aria-hidden="true">→</span> Warsaw</dt><dd><b>Route desk</b>China belt to inland Europe</dd></div>
              <div><dt>EN · 中文 · PL</dt><dd><b>Languages</b>Negotiating in each market</dd></div>
              <div><dt>1 working day</dt><dd><b>First reply</b>On every brief we receive</dd></div>
            </dl>
          </div>
        </section>

        <div className="lane-strip">
          <div className="wrap lane-strip-in">
            <span className="mono-label">Lanes</span>
            <ul>
              <li>Yiwu</li>
              <li>Ningbo</li>
              <li>Shenzhen</li>
              <li>Warsaw</li>
              <li>Gdańsk</li>
              <li>Rotterdam</li>
              <li>Dubai</li>
              <li>Addis Ababa</li>
            </ul>
          </div>
        </div>

        <section className="section" id="services">
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-title">
                <h2>The whole crossing, <span className="tail">not just a leg.</span></h2>
              </div>
              <p className="sec-lede">Most problems live between the players: the factory says one thing, the forwarder another, the broker a third. We hold the thread.</p>
            </div>

            <div className="cards">
              <article className="card">
                <div className="card-top">
                  <span className="icon-tile"><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="7" r="2.2" /><circle cx="18" cy="7" r="2.2" /><circle cx="12" cy="18" r="2.2" /><path d="M7.6 8.6 10.8 16M16.4 8.6 13.2 16M8.2 7h7.6" /></svg></span>
                  <span className="card-num">01</span>
                </div>
                <h3>Sourcing and supplier vetting</h3>
                <p>We find factories, audit them, compare quotes, and negotiate in Mandarin and English. Samples arrive before any money does.</p>
              </article>

              <article className="card">
                <div className="card-top">
                  <span className="icon-tile"><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m20 20-4.6-4.6M8 10.5l2 2 3.5-4" /></svg></span>
                  <span className="card-num">02</span>
                </div>
                <h3>Quality control</h3>
                <p>Pre-shipment inspection measured against your spec, with a defect report and photos. The goods hold until they pass.</p>
              </article>

              <article className="card">
                <div className="card-top">
                  <span className="icon-tile"><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15h18l-2.5 4H5.5L3 15Z" /><path d="M6 15V9l4-3h6l2 9" /><path d="M10 9h4" /></svg></span>
                  <span className="card-num">03</span>
                </div>
                <h3>Freight, multi-modal</h3>
                <p>Sea, rail, air and road. Full container or consolidated, with a tracking view you can actually read.</p>
              </article>

              <article className="card">
                <div className="card-top">
                  <span className="icon-tile"><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V6a2 2 0 0 1 2-2h8l4 4v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" /><path d="M14 4v4h4M8 12h6M8 16h6" /></svg></span>
                  <span className="card-num">04</span>
                </div>
                <h3>Customs and duties</h3>
                <p>HS classification, origin and valuation, duty and VAT planning. Landed cost is priced before you commit to the order.</p>
              </article>

              <article className="card">
                <div className="card-top">
                  <span className="icon-tile"><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6l-8-3Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg></span>
                  <span className="card-num">05</span>
                </div>
                <h3>Compliance and documents</h3>
                <p>Certificates, labels, declarations and export papers, prepared so the file clears on the first pass, not the third.</p>
              </article>

              <article className="card">
                <div className="card-top">
                  <span className="icon-tile"><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10 12 4l9 6v10H3V10Z" /><path d="M7 20v-6h10v6M9 10h6" /></svg></span>
                  <span className="card-num">06</span>
                </div>
                <h3>Warehousing and last mile</h3>
                <p>Bonded or standard storage, re-packing, and delivery into the EU, UK, Africa or Asia with one final set of papers.</p>
              </article>
            </div>

            <div className="estimate">
              <div className="estimate-head">
                <h3>A quick landed-cost sketch</h3>
                <p>Move the numbers and watch duty and VAT stack on top of the goods and the freight. Illustrative arithmetic, not a customs ruling.</p>
              </div>
              <form className="calc" data-calc>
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
            </div>
          </div>
        </section>

        <section className="section section-mosaic" aria-labelledby="numbers-h">
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-title">
                <h2 id="numbers-h">Small desk, <span className="tail">wide reach.</span></h2>
              </div>
              <p className="sec-lede">The shape of the work, not a scoreboard. Every figure is a property of how the desk runs.</p>
            </div>

            <div className="hill-stage">
              <svg className="hill" viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
                <defs>
                  <linearGradient id="hill-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#a9c4ff" />
                    <stop offset=".45" stopColor="#4a74e8" />
                    <stop offset="1" stopColor="#1a2c76" />
                  </linearGradient>
                  <pattern id="hill-dots" width="10" height="10" patternUnits="userSpaceOnUse">
                    <circle cx="1.4" cy="1.4" r="1.1" fill="#fff" opacity=".3" />
                  </pattern>
                </defs>
                <path d="M0 320 C 150 210, 300 180, 460 230 C 620 280, 730 150, 900 128 C 1040 110, 1130 170, 1200 205 L 1200 560 L 0 560 Z" fill="url(#hill-grad)" />
                <path d="M0 320 C 150 210, 300 180, 460 230 C 620 280, 730 150, 900 128 C 1040 110, 1130 170, 1200 205 L 1200 560 L 0 560 Z" fill="url(#hill-dots)" />
              </svg>
              <div className="mosaic">
              <div className="tile tile-blue tile-tall">
                <span className="tile-k">Continents</span>
                <strong>3</strong>
                <span className="tile-l">Asia, Europe and Africa, with the documents each one expects.</span>
              </div>
              <div className="tile tile-white">
                <span className="tile-k">Modes</span>
                <strong>4</strong>
                <span className="tile-l">Sea, rail, air and road, chosen per shipment.</span>
              </div>
              <div className="tile tile-blue tile-mid">
                <span className="tile-k">Accountable team</span>
                <strong>1</strong>
                <span className="tile-l">The same people from sample to delivery.</span>
              </div>
              <div className="tile tile-white tile-low">
                <span className="tile-k">Hand-offs</span>
                <strong>0</strong>
                <span className="tile-l">Nobody passes you to a stranger mid-file.</span>
              </div>
              </div>
            </div>
            <p className="mosaic-note">Figures describe the concept desk, not audited performance.</p>
          </div>
        </section>

        <section className="section" id="process">
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-title">
                <h2>Four steps, <span className="tail">no black box.</span></h2>
              </div>
              <p className="sec-lede">You always know what is happening, what it costs, and who is doing it.</p>
            </div>

            <div className="process-grid">
              <ol className="steps">
                <li className="step">
                  <span className="step-num">01</span>
                  <div>
                    <h3>Brief</h3>
                    <p>Tell us what you buy, where it goes, and when it must arrive. A call or a few lines is enough to start.</p>
                  </div>
                </li>
                <li className="step">
                  <span className="step-num">02</span>
                  <div>
                    <h3>Plan</h3>
                    <p>We map the route, price the landed cost, and name the risks before they become invoices.</p>
                  </div>
                </li>
                <li className="step">
                  <span className="step-num">03</span>
                  <div>
                    <h3>Move</h3>
                    <p>Sourcing, inspection, booking and clearance, tracked in one place with weekly plain-language updates.</p>
                  </div>
                </li>
                <li className="step">
                  <span className="step-num">04</span>
                  <div>
                    <h3>Deliver</h3>
                    <p>Goods at your door, documents filed, and the final numbers explained line by line.</p>
                  </div>
                </li>
              </ol>

              <figure className="dossier" aria-label="Illustration of a shipment file moving through four stages">
                <div className="d-head">
                  <span className="d-kicker">Shipment file</span>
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
            </div>
          </div>
        </section>

        <section className="section" id="lanes">
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-title">
                <h2>Routes we know <span className="tail">by heart.</span></h2>
              </div>
              <p className="sec-lede">From the manufacturing belt of eastern China to European ports and inland hubs, the Gulf, and east Africa.</p>
            </div>

            <div className="lanes-grid">
              <figure className="map-card">
                <div className="map-scroll">
                  <svg className="lanemap" viewBox="0 0 760 400" role="img" aria-label="Sketch of trade lanes from China to Europe, the Gulf and east Africa">
                    <defs>
                      <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
                        <circle cx="1.2" cy="1.2" r="1.2" fill="currentColor" opacity=".22" />
                      </pattern>
                    </defs>
                    <rect width="760" height="400" fill="url(#dots)" />
                    <g className="lane lane-sea"><path d="M120 150 C 260 120, 380 190, 520 150 S 660 120, 690 130" /></g>
                    <g className="lane lane-rail"><path d="M120 150 C 300 220, 420 250, 610 250" /></g>
                    <g className="lane lane-air"><path d="M120 150 C 330 60, 520 60, 690 130" /></g>
                    <g className="stations">
                      <g className="st st-origin"><circle cx="120" cy="150" r="7" /><text x="120" y="182" textAnchor="middle">China belt</text><text className="sub" x="120" y="198" textAnchor="middle">Yiwu · Ningbo · Shenzhen</text></g>
                      <g className="st"><circle cx="520" cy="150" r="5" /><text x="520" y="130" textAnchor="middle">Europe</text></g>
                      <g className="st"><circle cx="610" cy="250" r="5" /><text x="610" y="274" textAnchor="middle">Gulf</text></g>
                      <g className="st"><circle cx="690" cy="130" r="5" /><text x="690" y="110" textAnchor="middle">East Africa</text></g>
                    </g>
                    <g className="legend">
                      <line x1="40" y1="350" x2="70" y2="350" className="lg lg-sea" /><text x="78" y="354">Sea</text>
                      <line x1="130" y1="350" x2="160" y2="350" className="lg lg-rail" /><text x="168" y="354">Rail</text>
                      <line x1="220" y1="350" x2="250" y2="350" className="lg lg-air" /><text x="258" y="354">Air</text>
                    </g>
                  </svg>
                </div>
                <figcaption>A sketch, not a timetable. Lanes are illustrative.</figcaption>
              </figure>

              <div className="modes-list">
                <div className="mode-row"><span className="mode-name">Sea</span><span className="mode-use">The default for volume. FCL or LCL, port to port or door to door.</span></div>
                <div className="mode-row"><span className="mode-name">Rail</span><span className="mode-use">The middle way into inland Europe when sea is too slow and air too dear.</span></div>
                <div className="mode-row"><span className="mode-name">Air</span><span className="mode-use">For samples, launches and anything with a date it cannot miss.</span></div>
                <div className="mode-row"><span className="mode-name">Road</span><span className="mode-use">Regional distribution, cross-border trucking and the last mile.</span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="band" id="principles">
          <div className="wrap">
            <p className="band-line">Most delays are not accidents. <span className="tail">They are paperwork, seen too late.</span></p>
            <div className="band-cols">
              <div className="band-item"><span>01</span><p>Costs before cargo. You see the landed number before anything ships.</p></div>
              <div className="band-item"><span>02</span><p>One team, one thread. The same people from sample to delivery.</p></div>
              <div className="band-item"><span>03</span><p>Nothing clears by luck. Every document is checked twice.</p></div>
            </div>
          </div>
        </section>

        <section className="section" id="about">
          <div className="wrap about-grid">
            <div className="about-lead">
              <h2>Our name is <span className="tail">a greeting.</span></h2>
            </div>
            <div className="about-body">
              <p className="big-p">Nihao is how you say hello in Mandarin. Melat is the name we answer to. We are a small, senior trade desk that likes the unglamorous parts: the classification, the inspection, the file that clears.</p>
              <dl className="spec">
                <div><dt>Based</dt><dd>Mokotowska, Mokotów, Warsaw, Poland</dd></div>
                <div><dt>Desk</dt><dd>Yiwu, Zhejiang, China</dd></div>
                <div><dt>Languages</dt><dd>English · 中文 · Polski</dd></div>
                <div><dt>Mail</dt><dd><a href="mailto:hello@nihaomelat.example">hello@nihaomelat.example</a></dd></div>
              </dl>
            </div>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="wrap">
            <div className="sec-head">
              <div className="sec-title">
                <h2>Answers, <span className="tail">before you ask.</span></h2>
              </div>
              <p className="sec-lede">The short version of what usually comes up on the first call.</p>
            </div>

            <div className="faq">
              <details>
                <summary><span>Do you handle imports and exports?</span><span className="pm" aria-hidden="true">+</span></summary>
                <p>Both, and transit too. The same file runs in either direction, and you keep one contact for the whole crossing.</p>
              </details>
              <details>
                <summary><span>What do you need for a first quote?</span><span className="pm" aria-hidden="true">+</span></summary>
                <p>Product, quantity, origin, destination and a deadline. An HS code helps if you have one. Rough is fine, we ask the rest.</p>
              </details>
              <details>
                <summary><span>Who clears the goods?</span><span className="pm" aria-hidden="true">+</span></summary>
                <p>We prepare the declaration and coordinate with a licensed broker in each market. We stay accountable for the file.</p>
              </details>
              <details>
                <summary><span>Can you source in China?</span><span className="pm" aria-hidden="true">+</span></summary>
                <p>Yes, from Yiwu and the wider manufacturing belt: factory vetting, samples, inspection and consolidation before the cargo moves.</p>
              </details>
              <details>
                <summary><span>What does it cost?</span><span className="pm" aria-hidden="true">+</span></summary>
                <p>A fee per shipment or a monthly retainer, scoped after the first brief. You see the landed cost before you commit to an order.</p>
              </details>
              <details>
                <summary><span>Do you work outside the EU?</span><span className="pm" aria-hidden="true">+</span></summary>
                <p>Yes: Asia, the Gulf and east Africa, with partners on the ground where a local presence matters.</p>
              </details>
            </div>
          </div>
        </section>

        <section className="section section-contact" id="contact">
          <div className="wrap contact-grid">
            <div className="contact-copy">
              <h2>Tell us <span className="tail">what is moving.</span></h2>
              <p className="sec-lede">A product, a route, a deadline. We reply within one working day with the questions we still need, or a first read on the route.</p>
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
                <select id="f-kind" name="kind" required defaultValue="">
                  <option value="">Choose one</option>
                  <option>Import into the EU</option>
                  <option>Export from the EU</option>
                  <option>Asia sourcing</option>
                  <option>Something else</option>
                </select>
                <p className="err" data-err="kind" hidden>Please choose an option.</p>
              </div>
              <div className="field">
                <label htmlFor="f-msg">The brief</label>
                <textarea id="f-msg" name="message" rows="4" placeholder="Product, route, volume, deadline. Rough is fine." required />
                <p className="err" data-err="message" hidden>Please add a line or two about the shipment.</p>
              </div>
              <button className="btn btn-ink form-btn" type="submit">
                <span>Send the brief</span>
                <span className="btn-ico" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" /></svg></span>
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
              <a className="brand brand-foot" href="#top"><BrandMark /><span className="brand-name">Nihao Melat</span></a>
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
          <div className="foot-mark" aria-hidden="true">Nihao Melat</div>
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
