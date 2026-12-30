"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { LINKS, isPlaceholder } from "../lib/links";

const FalconScene = dynamic(() => import("./FalconScene"), { ssr: false });

const CHAPTERS = [
  { id: "hero", label: "Intro", bg: "#12060c", accent: "#ff2d55", tint: "#ffffff", lane: 1, y: 0.55, scale: 1 },
  { id: "insta", label: "Insta", bg: "#2a0a24", accent: "#ff2d95", tint: "#ffb7dd", lane: 1, y: 0.35, scale: 0.92 },
  { id: "pixel", label: "Pixel", bg: "#04222e", accent: "#00c8ff", tint: "#b7ecff", lane: -1, y: 0.35, scale: 0.92 },
  { id: "mfc", label: "MFC", bg: "#2b1404", accent: "#ff8c00", tint: "#ffd9ae", lane: 1, y: 0.35, scale: 0.92 },
  { id: "guard", label: "Guard", bg: "#04241a", accent: "#00e68c", tint: "#b9ffe2", lane: -1, y: 0.35, scale: 0.95, eye: 0.9, spin: 2.6 },
  { id: "scan", label: "Scan", bg: "#160a2e", accent: "#8b5cff", tint: "#ddd0ff", lane: 1, y: 1.25, scale: 0.55 },
  { id: "story", label: "Story", bg: "#241104", accent: "#ffb020", tint: "#ffe6b0", lane: -1, y: 0.9, scale: 0.6 },
  { id: "team", label: "Team", bg: "#241c04", accent: "#ffbe28", tint: "#ffffff", lane: 1, y: 1.0, scale: 0.62 },
  { id: "contact", label: "Contact", bg: "#0a0a14", accent: "#ffc850", tint: "#ffffff", lane: 1, y: -1.55, scale: 0.72 },
];

const PROJECTS = [
  {
    id: "insta", num: "01", kicker: "Trap 01 — The Free Badge", title: "Insta Blue Tick",
    body: "A page promising a free verified badge. It looks like Instagram, talks like Instagram — but the login box sends your username and password straight to the trap operator.",
    bait: "“Get verified free, today only.”", takes: "your real Instagram login.",
    tell: "Instagram never gives badges from a random link.", tag: "Trap — Login", links: LINKS.insta,
  },
  {
    id: "pixel", num: "02", kicker: "Trap 02 — The Quality Upgrade", title: "PixelBoost Pro",
    body: "“Make any photo 4K.” One section quietly asks for camera permission to print an A4 picture — and a page with your camera can watch far more than your photo.",
    bait: "free photo quality boost, no app needed.", takes: "live camera access from your browser.",
    tell: "enhancing a photo never needs your camera.", tag: "Trap — Camera", links: LINKS.pixelboost,
  },
  {
    id: "mfc", num: "03", kicker: "Trap 03 — The Nearby Deal", title: "MFC Location",
    body: "“Hot deals near you — allow location to continue.” One tap on Allow and the page knows exactly where you are standing, down to the street.",
    bait: "discount deals at a branch “near you”.", takes: "your precise GPS location.",
    tell: "a menu page never needs exact location first.", tag: "Trap — Location", links: LINKS.mfc,
  },
];

const TEAM = [
  { name: "Mohsin", role: "Trap Design", node: "Node 01 — Insta pink", color: "#ff2d95", body: "Builds the traps people actually fall for — the bait, the look, the one tempting tap." },
  { name: "Aryan", role: "Detector Logic", node: "Node 02 — Pixel cyan", color: "#00c8ff", body: "Writes the brain of PhishGuard — how a page behaves decides the risk score." },
  { name: "Mudassar", role: "Interface", node: "Node 03 — MFC orange", color: "#ff8c00", body: "Makes every page look real and premium — so the lesson lands before the warning." },
  { name: "Jaffar", role: "Testing & Demo", node: "Node 04 — Guard green", color: "#00e68c", body: "Breaks everything before the class sees it — every trap tested, every score checked." },
];

/* ---------- sound (WebAudio, no files) ---------- */
function useSound() {
  const ctxRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [locked, setLocked] = useState(true);
  const mutedRef = useRef(false);
  const ensure = useCallback(() => {
    if (!ctxRef.current) {
      try { ctxRef.current = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      ctxRef.current.onstatechange = () => setLocked(ctxRef.current.state !== "running");
    }
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    setLocked(ctxRef.current.state !== "running");
    return ctxRef.current;
  }, []);
  useEffect(() => {
    const unlock = () => ensure();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [ensure]);
  const tone = useCallback((type) => {
    if (mutedRef.current) return;
    const ctx = ensure(); if (!ctx || ctx.state !== "running") return;
    const t = ctx.currentTime;
    if (type === "whoosh") {
      const dur = 0.45, buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const src = ctx.createBufferSource(); src.buffer = buf;
      const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
      f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(1800, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(ctx.destination); src.start();
    } else {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(880, t);
      o.frequency.exponentialRampToValueAtTime(520, t + 0.09);
      g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      o.connect(g).connect(ctx.destination); o.start(); o.stop(t + 0.11);
    }
  }, [ensure]);
  const toggle = useCallback(() => {
    setMuted((m) => { mutedRef.current = !m; return !m; });
    ensure();
  }, [ensure]);
  return { tone, muted, toggle, locked };
}

/* ---------- magnetic wrapper (micro-interaction) ---------- */
function Magnetic({ children, className }) {
  const ref = useRef(null);
  const move = (e) => {
    const el = ref.current; if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.28, y: (e.clientY - r.top - r.height / 2) * 0.28, duration: 0.4, ease: "power3.out" });
  };
  const leave = () => gsap.to(ref.current, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1,0.4)" });
  return <span ref={ref} className={className} onPointerMove={move} onPointerLeave={leave} style={{ display: "inline-block" }}>{children}</span>;
}

/* ---------- Explore bubble -> Webpage + Panel ---------- */
function ExploreBubble({ links, onSound }) {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState("");
  const go = (url, name) => {
    onSound("click");
    if (isPlaceholder(url)) { setHint(name + " link abhi paste nahi hua — lib/links.js mein paste karo."); return; }
    window.open(url, "_blank", "noopener");
  };
  return (
    <div className="explore-wrap">
      {!open ? (
        <Magnetic>
          <button className="explore-btn" onClick={() => { onSound("click"); setOpen(true); }} aria-expanded={open}>
            Explore <span className="plus">+</span>
          </button>
        </Magnetic>
      ) : (
        <div className="explore-split" role="group" aria-label="Project links">
          <Magnetic><button className="split-btn primary" onClick={() => go(links.webpage, "Webpage")}>Webpage ↗</button></Magnetic>
          <Magnetic><button className="split-btn ghost" onClick={() => go(links.panel, "Panel")}>Panel ↗</button></Magnetic>
          <button className="split-close" onClick={() => setOpen(false)} aria-label="Close links">×</button>
        </div>
      )}
      {hint && <p className="link-hint">{hint}</p>}
      <p className="class-demo">Class demo only</p>
    </div>
  );
}

export default function Experience() {
  const [splash, setSplash] = useState(true);
  const [splashGone, setSplashGone] = useState(false);
  const [active, setActive] = useState("hero");
  const [webglFail, setWebglFail] = useState(false);
  const [traps, setTraps] = useState(1247);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const scoreRef = useRef(null);
  const scanBarRef = useRef(null);
  const trailRef = useRef(null);
  const { tone, muted, toggle, locked } = useSound();
  const toneRef = useRef(tone); toneRef.current = tone;
  const lastChapter = useRef("hero");

  const skipSplash = useCallback(() => {
    setSplash(false);
    setTimeout(() => setSplashGone(true), 700);
  }, []);

  useEffect(() => {
    const t = setTimeout(skipSplash, 3200);
    return () => clearTimeout(t);
  }, [skipSplash]);

  useEffect(() => {
    const id = setInterval(() => setTraps((n) => n + (Math.random() > 0.55 ? 1 : 0)), 2600);
    return () => clearInterval(id);
  }, []);

  /* Lenis + GSAP choreography */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({ duration: reduced ? 0 : 1.15, smoothWheel: !reduced });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;

    const root = document.documentElement;
    const ctx = gsap.context(() => {
      CHAPTERS.forEach((ch) => {
        ScrollTrigger.create({
          trigger: `#${ch.id}`, start: "top 55%", end: "bottom 45%",
          onToggle: (self) => {
            if (!self.isActive) return;
            setActive(ch.id);
            if (lastChapter.current !== ch.id) { lastChapter.current = ch.id; toneRef.current("whoosh"); }
            gsap.to(root, { "--bg": ch.bg, "--accent": ch.accent, duration: 0.9, ease: "power2.out", overwrite: "auto" });
            const F = window.__falcon;
            if (F) {
              const mobile = window.innerWidth < 768;
              const base = mobile ? 0.30 : 0.95;
              gsap.to(F.group.position, { x: ch.lane * F.laneX(), y: mobile ? (ch.id === "contact" ? -2.35 : ch.y + 1.55) : ch.y, duration: 1.15, ease: "power3.inOut", overwrite: "auto" });
              gsap.to(F.group.scale, { x: base * ch.scale, y: base * ch.scale, z: base * ch.scale, duration: 1.15, ease: "power3.inOut", overwrite: "auto" });
              F.tint.set(ch.tint);
              F.eyeTarget = ch.eye || 0;
              F.spinBoost = ch.spin || 1;
              F.rim.color.set(ch.accent);
              F.pMat.color.set(ch.accent);
              F.ring2Mat.color.set(ch.accent);
            }
          },
        });
      });

      gsap.utils.toArray(".reveal").forEach((el) => {
        gsap.fromTo(el, { y: 56, opacity: 0 }, {
          y: 0, opacity: 1, duration: 1, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 86%" },
        });
      });

      // Live scan score scrub 0 -> 89
      const score = { v: 0 };
      gsap.to(score, {
        v: 89, ease: "none",
        scrollTrigger: { trigger: "#scan", start: "top 70%", end: "bottom 80%", scrub: 0.4 },
        onUpdate: () => {
          if (scoreRef.current) scoreRef.current.textContent = Math.round(score.v);
          if (scanBarRef.current) scanBarRef.current.style.transform = `scaleX(${score.v / 100})`;
        },
      });
      gsap.utils.toArray(".flag").forEach((el, i) => {
        gsap.fromTo(el, { opacity: 0.15, x: -18 }, {
          opacity: 1, x: 0, ease: "none",
          scrollTrigger: { trigger: "#scan", start: `${18 + i * 14}% 70%`, end: `${30 + i * 14}% 60%`, scrub: true },
        });
      });
    });

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      ctx.revert(); gsap.ticker.remove(raf); lenis.destroy();
    };
  }, []);

  /* Cursor dust trail (desktop only) */
  useEffect(() => {
    if (!window.matchMedia("(pointer:fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = trailRef.current; if (!canvas) return;
    const ctx2 = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth), h = (canvas.height = window.innerHeight);
    const parts = [];
    const onMove = (e) => {
      for (let i = 0; i < 2; i++)
        parts.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 0.7, vy: Math.random() * 0.7 + 0.2, life: 1, r: Math.random() * 2 + 0.6 });
      if (parts.length > 220) parts.splice(0, parts.length - 220);
    };
    const onResize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    let raf;
    const draw = () => {
      raf = requestAnimationFrame(draw);
      ctx2.clearRect(0, 0, w, h);
      const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent") || "#ffc850";
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.x += p.vx; p.y += p.vy; p.life -= 0.022;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx2.globalAlpha = p.life * 0.8; ctx2.fillStyle = accent;
        ctx2.beginPath(); ctx2.arc(p.x, p.y, p.r, 0, 7); ctx2.fill();
      }
      ctx2.globalAlpha = 1;
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); window.removeEventListener("resize", onResize); };
  }, []);

  const jump = (id) => {
    tone("click");
    const el = document.getElementById(id);
    if (window.__lenis && el) window.__lenis.scrollTo(el, { offset: 0, duration: 1.4 });
    else el && el.scrollIntoView({ behavior: "smooth" });
  };

  const searchResults = query.trim()
    ? [...PROJECTS.map((p) => ({ id: p.id, name: p.title })), { id: "guard", name: "PhishGuard Detector" }, { id: "team", name: "The Team" }, { id: "contact", name: "Contact Us" }]
        .filter((r) => r.name.toLowerCase().includes(query.toLowerCase()))
    : [];

  return (
    <main>
      {!splashGone && (
        <div className={`splash ${splash ? "" : "splash-out"}`} onClick={skipSplash} role="button" aria-label="Skip intro">
          <div className="splash-pin" />
          <div className="splash-swing">
            <p className="splash-kicker">Cyber Security Portfolio</p>
            <h1 className="signature splash-sig">made by <span>4SUPS</span></h1>
            <p className="splash-tag">If you think you are safe, think again 💀</p>
            <div className="splash-bar"><span /></div>
            <p className="splash-tap">Tap to skip</p>
          </div>
        </div>
      )}

      <FalconScene onFail={() => setWebglFail(true)} />
      {webglFail && <img src="/falcon.png" alt="Golden falcon emblem" className="falcon-fallback" />}
      <canvas ref={trailRef} className="cursor-trail" aria-hidden="true" />

      <header className="nav">
        <button className="brand" onClick={() => jump("hero")} aria-label="Back to top">
          <img src="/falcon-small.png" alt="" width="38" height="38" />
          <span className="brand-text"><strong>4SUPS</strong><em className="signature">made by 4SUPS</em></span>
        </button>
        <nav className="nav-links" aria-label="Sections">
          <button onClick={() => jump("insta")}>Work</button>
          <button onClick={() => jump("scan")}>Live Scan</button>
          <button onClick={() => jump("story")}>Story</button>
          <button onClick={() => jump("team")}>Team</button>
          <button onClick={() => jump("contact")}>Contact</button>
        </nav>
        <div className="nav-tools">
          <div className={`search ${searchOpen ? "open" : ""}`}>
            <button className="icon-btn" aria-label="Search projects" onClick={() => setSearchOpen(!searchOpen)}>⌕</button>
            {searchOpen && (
              <div className="search-box">
                <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a project…" aria-label="Find a project" />
                {searchResults.map((r) => (
                  <button key={r.id} className="search-hit" onClick={() => { jump(r.id); setSearchOpen(false); setQuery(""); }}>{r.name}</button>
                ))}
                {query && !searchResults.length && <p className="search-none">No match — try Insta, Pixel, MFC, Guard</p>}
              </div>
            )}
          </div>
          <button className="icon-btn" onClick={toggle} aria-label={muted ? "Unmute sound" : "Mute sound"} aria-pressed={muted}>
            {muted ? "🔇" : "🔊"}
          </button>
        </div>
      </header>

      <aside className="rail" aria-label="Chapters">
        {CHAPTERS.map((c) => (
          <button key={c.id} className={active === c.id ? "rail-dot active" : "rail-dot"} onClick={() => jump(c.id)}>
            <span>{c.label}</span><i />
          </button>
        ))}
      </aside>

      {locked && !muted && <div className="tap-sound">Tap for sound 🔊</div>}

      {/* HERO */}
      <section id="hero" className="chapter hero">
        <div className="sticky">
          <p className="kicker reveal">Projects by 4 SUPS — Cyber Security Portfolio</p>
          <h2 className="mega reveal">SECURITY<br /><span className="outline">PORTFOLIO</span></h2>
          <div className="hero-meta reveal">
            <div className="counter"><span>Traps caught</span><strong>{traps.toLocaleString()}</strong></div>
            <div className="chips"><span>● 3 Traps</span><span>● 1 Detector</span><span>● Think Again</span></div>
          </div>
          <p className="lede reveal">
            We built <b>three traps</b> that steal logins, camera and location — then built <b>PhishGuard</b>,
            the detector that catches them. One scroll, one golden falcon — four friends, one hunter, every trap in its sights.
          </p>
          <p className="hero-tag reveal">If you think you are safe, <em>think again</em> 💀</p>
          <p className="scroll-cue reveal">Scroll — the falcon travels with you ↓</p>
        </div>
      </section>

      {/* PROJECTS */}
      {PROJECTS.map((p, i) => (
        <section key={p.id} id={p.id} className="chapter project">
          <div className="sticky">
            <div className={`panel ${i % 2 ? "panel-right" : ""} reveal`}>
              <p className="kicker">Chapter {p.num} — The Traps</p>
              <p className="case">{p.kicker} · CASE {p.num} / 04</p>
              <h2 className="title">{p.title}</h2>
              <p className="body">{p.body}</p>
              <ul className="facts">
                <li><b>The bait:</b> {p.bait}</li>
                <li><b>What it takes:</b> {p.takes}</li>
                <li><b>The tell:</b> {p.tell}</li>
              </ul>
              <ExploreBubble links={p.links} onSound={tone} />
              <button className="caught-link" onClick={() => jump("scan")}>See it get caught ↗</button>
              <p className="tagline-row">{p.tag}</p>
            </div>
          </div>
        </section>
      ))}

      {/* PHISHGUARD */}
      <section id="guard" className="chapter project">
        <div className="sticky">
          <div className="panel panel-right reveal">
            <p className="kicker">Chapter 04 — The Defence</p>
            <p className="case">The Defence — Our Answer · CASE 04 / 04</p>
            <h2 className="title">PhishGuard Detector</h2>
            <p className="body">
              Paste any suspicious link. PhishGuard studies <b>what the page takes, where data goes, and who is
              accountable</b> — then gives a clear risk score before you tap anything.
            </p>
            <ul className="facts">
              <li><b>Behaviour engine:</b> judges actions, not just the URL.</li>
              <li><b>Most-dangerous rule:</b> one evil section decides the verdict.</li>
              <li><b>Honest scores:</b> a real small site lands on “Suspicious”, never “Scam”.</li>
            </ul>
            <Magnetic>
              <a className="explore-btn" href={LINKS.phishguard} target="_blank" rel="noopener noreferrer" onClick={() => tone("click")}>
                Open Website ↗
              </a>
            </Magnetic>
            <p className="class-demo">Live — try it on any link</p>
            <p className="tagline-row">Defence — Detector</p>
          </div>
        </div>
      </section>

      {/* LIVE SCAN */}
      <section id="scan" className="chapter scan">
        <div className="sticky">
          <div className="panel reveal">
            <p className="kicker">Chapter 05 — Live Scan</p>
            <h2 className="title">Watch a trap get caught</h2>
            <p className="body">Keep scrolling. PhishGuard sweeps the page, marks every red flag, and scores the danger — the same way it judges a real link.</p>
            <div className="fake-page">
              <p className="fake-url">https://insta-blue-tick-free.example/verify</p>
              <p className="fake-head">✓ Get Your Blue Tick — Free!</p>
              <p className="fake-sub">Login to claim verification before the offer ends.</p>
              <div className="fake-field">Username</div>
              <div className="fake-field">Password ••••••••</div>
              <div className="fake-btn">Claim My Badge</div>
            </div>
            <ul className="flags">
              <li className="flag">🚩 Brand claim does not match the address</li>
              <li className="flag">🚩 Password asked on a free-host page</li>
              <li className="flag">🚩 Login data sent to an unknown operator</li>
              <li className="flag">🚩 No accountable owner anywhere</li>
            </ul>
            <div className="score-row">
              <strong><span ref={scoreRef}>0</span><small> / 100 RISK</small></strong>
              <div className="score-bar"><span ref={scanBarRef} /></div>
            </div>
            <p className="body dim">The page looks friendly. Looks are the trap.</p>
          </div>
        </div>
      </section>

      {/* STORY */}
      <section id="story" className="chapter story">
        <div className="sticky">
          <p className="kicker reveal">Chapter 06 — The Trap Story</p>
          <h2 className="title reveal">How a trap actually works</h2>
          <div className="steps">
            {[
              ["1", "The Bait", "Something free, urgent or exciting — a badge, a 4K photo, a hot deal. If it feels too good and too fast, that feeling is the hook."],
              ["2", "The Trust", "Familiar colours, a copied logo, a clean login box. Your brain says “I know this page” — and stops checking the address."],
              ["3", "The Permission", "One tap: login, camera, or location. The trap never breaks in — it is invited in, politely, by you."],
              ["4", "The Defence", "Check the address, question the permission, and run the link through PhishGuard first. Ten seconds of doubt beats a stolen account."],
            ].map(([n, t, b]) => (
              <article key={n} className="step reveal"><span>{n}</span><h3>{t}</h3><p>{b}</p></article>
            ))}
          </div>
          <div className="chips reveal">
            <span>Next.js</span><span>React</span><span>Three.js</span><span>GSAP</span><span>Lenis</span><span>Vercel</span>
          </div>
          <p className="body dim reveal">Golden Falcon — our emblem · Gold ring — four friends, four projects · Emerald glow — PhishGuard defence · Scan ring — hunting every trap</p>
        </div>
      </section>

      {/* TEAM */}
      <section id="team" className="chapter team">
        <div className="sticky">
          <p className="kicker reveal">Chapter 07 — The Team</p>
          <h2 className="title reveal">Four friends, one falcon</h2>
          <p className="body reveal">Every node on the falcon's ring is one of us — and one of our projects. Four friends, four jobs, one hunter watching every trap.</p>
          <div className="team-grid">
            {TEAM.map((m) => (
              <article key={m.name} className="member reveal" style={{ "--member": m.color }}>
                <span className="member-initial">{m.name[0]}</span>
                <p className="member-role">{m.role}</p>
                <h3>{m.name}</h3>
                <p>{m.body}</p>
                <p className="member-node">● {m.node}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT + FOOTER */}
      <section id="contact" className="chapter contact">
        <div className="sticky contact-sticky">
          <div className="panel reveal">
            <p className="kicker">Let's Talk</p>
            <h2 className="title">Ready for yours? Contact Us</h2>
            <p className="body">Questions about the traps, PhishGuard, or a website of your own? Message us on WhatsApp — we reply like humans, not bots.</p>
            <div className="contact-actions">
              <Magnetic>
                <a className="explore-btn" href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => tone("click")}>WhatsApp Us ↗</a>
              </Magnetic>
              <a className="phone-btn" href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer">{LINKS.phoneDisplay}</a>
            </div>
          </div>
          <footer className="footer">
            <div className="footer-text">
              <p className="signature footer-sig">made by 4SUPS</p>
              <p className="footer-tag">If you think you are safe, think again 💀</p>
              <p className="footer-meta">4 SUPS — Cyber Security Portfolio</p>
              <p className="footer-meta">Symbol: Golden Falcon · Gold ring = 4 friends, 4 projects · Emerald glow = PhishGuard</p>
              <p className="footer-meta">Team: Mohsin · Aryan · Mudassar · Jaffar</p>
              <p className="footer-links">
                <a href={LINKS.phishguard} target="_blank" rel="noopener noreferrer">PhishGuard Detector ↗</a>
                <button onClick={() => jump("hero")}>Back to top ↑</button>
              </p>
            </div>
            {/* Falcon 3D emblem settles in this right-side space (same row as text) */}
            <div className="footer-dock" aria-hidden="true" />
          </footer>
        </div>
      </section>
    </main>
  );
}
