// K7 · L3 · 23.12.2026 — LE VRAI STOPP PAR BEREICH, dans l'app entière montée, sur la base INVENTÉE (PGlite, vraies migrations) : la vraie page, la vraie feuille
// de l'app, les vraies fonctions zwilling_bereich_stopp_*. La direction arrête puis relance ; l'Administrator voit sans bouton ; le serveur tombé est dit ; clé AUS : rien.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/stopp-live.mjs --dist <dist> --karte <CLES.tsv> [--breiten 1440,390] [--bilder d]     rc 0 = tout vert
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), KEY = "planspiel:fassung_stopp_1223", RPC = /rpc\/zwilling_bereich_stopp/;
const warte = (ms) => new Promise((r) => setTimeout(r, ms)); let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).slice(0, 420)}` : ""}`); if (!w) rot++; return w; };
const breiten = String(arg("breiten", "1440,390")).split(",").map(Number), AN = ["planspiel:fassung_1223", "planspiel:pupitre_stopp_1217"];
const bis = async (f, max = 20000) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(80); } return null; };
async function auf(bank, drole, breite) {
  const s = await bank.sitzung({ drole, breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page, K = '[data-geste="planspiel-reiter-planspiel"]';
  await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 90000 }); await s.ruhig(15000); await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.click(K);
  const stadt = async () => { for (const f of p.frames()) if (/\/stadt(\.html)?(\?|$)/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return f; } catch { /* il part */ } return null; };
  const da = await bis(stadt, 90000); if (!da) throw new Error("die Stadt steht nicht"); await s.ruhig(20000); await warte(4000);
  const js = async (f, a) => (await bis(stadt)).evaluate(f, a), tafel = () => js(() => document.getElementById("seite").innerText.replace(/\s+/g, " "));
  const bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `stopp-${breite}-${n}.png`) }); } };
  return { s, p, stadt, js, tafel, bild, rufe: () => s.schreiben.filter((x) => /zwilling_bereich_stopp_(setzen|aufheben)/.test(x.pfad)).length };
}
const zeilen = async (db) => (await db.query("select domaene, grund from public.zwilling_bereich_stopp")).rows, spur = async (db) => (await db.query("select ziel, nachher, grund from public.zwilling_regler_verlauf where ziel like 'stopp:%' order by id")).rows;
const stufen = async (db) => (await db.query("select a.ablauf_id i, (s.r->>'wirksam')::int w, s.r->>'deckel_quelle' d from public.zwilling_ablauf_domaene a cross join lateral (select public.vernetzung_stufe(a.ablauf_id) r) s where a.domaene = 'plan' order by 1")).rows;
const ZEILE = '[data-stopp="plan"]';
try {
  const bank = await bankStarten({ karte: arg("karte"), an: [...AN, KEY], dist: arg("dist") }), db = bank.db;
  for (const breite of breiten) {
    const N = breite + " · ", sp0 = (await spur(db)).length, stVor = await stufen(db), A = await auf(bank, "chefin", breite), { p, js, tafel, bild } = A;
    await js(() => act("mauto:0")); const h = await bis(async () => { const t = await tafel(); return /In der App: kein Bereich gestoppt/.test(t) && t; }); ok(N + "Steuern: „Unterbrochen“ gilt nur für die Probe, der echte Stand steht dabei", !!h, h ? "" : await tafel());
    await js(() => act("apT:2")); const t1 = await bis(async () => { const t = await tafel(); return /Echter Stopp je Bereich/.test(t) && /Gelesen am/.test(t) && t; });
    ok(N + "Rechte: zehn Bereiche laufen, Lohn ohne Stopp", !!t1 && (t1.match(/ läuft/g) || []).length >= 10 && /kein Stopp nötig/.test(t1), (t1 || await tafel()).slice(0, 700)); ok(N + "beim Ansehen nichts geschrieben", A.rufe() === 0 && (await zeilen(db)).length === 0);
    const kn = await js(() => [...document.querySelectorAll('[data-do^="stopp:"]')].map((q) => Math.round(q.getBoundingClientRect().height))); ok(N + "Knöpfe groß genug", kn.length === 10 && kn.every((x) => x >= 44), kn);
    ok(N + "nichts läuft quer", await js(() => { const e = document.getElementById("seite"); return e.scrollWidth - e.clientWidth <= 1; })); await js((z) => document.querySelector(z).scrollIntoView({ block: "center" }), ZEILE); await warte(300); await bild("1-rechte");
    // fermer sans Ja
    const klick = async () => (await A.stadt()).locator(`${ZEILE} button`).click(); await klick(); await p.waitForSelector("[data-pfs=stopp] [data-pfs-ja]", { timeout: 20000 }); await warte(500); const f1 = await p.locator("[data-pfs]").innerText(); await bild("2-frage");
    ok(N + "die App fragt, mit dem Namen des Bereichs", /Planung: stoppen\?/.test(f1) && /Ja, stoppen/.test(f1), f1.replace(/\s+/g, " ")); ok(N + "die Frage passt in den Bildschirm", await p.evaluate(() => { const r = document.querySelector("[data-pfs]").getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }));
    await p.keyboard.press("Escape"); await warte(400); ok(N + "geschlossen ohne Ja: nichts geschrieben", A.rufe() === 0 && (await zeilen(db)).length === 0 && await js(() => STOPPAPP.letzte.stand === "zu"));
    // Ja, stoppen
    await klick(); await p.waitForSelector("[data-pfs-ja]"); await p.locator("[data-pfs] input").fill("Übung am Prüfstand"); await p.locator("[data-pfs-ja]").click(); const nach = await bis(async () => { const t = await js((z) => document.querySelector(z).innerText.replace(/\s+/g, " "), ZEILE); return /gestoppt/.test(t) && t; }); await warte(300);
    const f2 = await p.locator("[data-pfs]").innerText(), z = await zeilen(db); await bild("3-gestoppt"); ok(N + "Ja: einmal geschrieben, die App sagt es", A.rufe() === 1 && z.length === 1 && z[0].domaene === "plan" && /Planung: gestoppt/.test(f2), JSON.stringify(z) + f2.replace(/\s+/g, " "));
    ok(N + "der neue Stand steht in der Stadt, mit Zeit und Grund", !!nach && /gestoppt · seit \d\d\.\d\d\.\d{4}, \d\d:\d\d Uhr/.test(nach) && /Übung am Prüfstand/.test(nach) && /Wieder starten/.test(nach), nach); const sp = (await spur(db)).slice(sp0); ok(N + "die Spur im Verlauf der App", sp.length === 1 && sp[0].nachher.gestoppt === true && /Übung/.test(sp[0].grund), JSON.stringify(sp));
    const stPlan = await stufen(db); ok(N + "am Server: jeder Ablauf des Bereichs steht auf 0", stPlan.length > 0 && stPlan.every((q) => q.w === 0 && q.d === "stopp"), `${stPlan.length} Abläufe, vorher über 0: ${stVor.filter((q) => q.w > 0).length}`);
    const pr = await js(() => { const k = Object.keys(ZUSATZ.ged.auto.fall)[0], q = ZUSATZ.ged.auto.fall[k]; q[4] = null; q[6] = 5; q[7] = "plan"; for (const f of FALL) if (f.id === k && f.f.ab) f.f.ab.s.forEach((y) => { y[6] = null; }); AUTO.rechteNeu("Übung"); const l = AUTO.akt(); return { n: l.filter((a) => a.stufeT === "Gestoppt").length, falsch: l.filter((a) => a.stufeT === "Gestoppt" && a.s !== "block").length, plan: Object.values(ZUSATZ.ged.auto.fall).filter((q) => q[7] === "plan").length }; }); ok(N + "die Probe führt im gestoppten Bereich nichts aus", pr.falsch === 0 && (pr.n > 0), JSON.stringify(pr));
    await p.locator("[data-pfs] .psd-blatt-fuss button").click(); await warte(300); await js((q) => document.querySelector(q).scrollIntoView({ block: "center" }), ZEILE); await bild("4-stadt-gestoppt");
    // le serveur tombe : l'ancien état reste avec son heure, dit « nicht gelesen », sans bouton
    A.s.stoerung = (pf) => RPC.test(pf); await js(() => act("stoppLesen")); const aus = await bis(async () => { const t = await tafel(); return /Gerade nicht gelesen/.test(t) && t; }); ok(N + "Server fort: „nicht gelesen“, alter Stand nur mit seiner Zeit, kein Knopf", !!aus && /Unten steht der Stand von \d\d\./.test(aus) && await js(() => document.querySelectorAll('[data-do^="stopp:"]').length) === 0, (aus || "").slice(0, 500)); await bild("5-nicht-gelesen");
    A.s.stoerung = null; await js(() => act("stoppLesen")); ok(N + "Server wieder da: neu gelesen", !!(await bis(async () => !/Gerade nicht gelesen/.test(await tafel()) && await js(() => document.querySelectorAll('[data-do^="stopp:"]').length) === 10)));
    // Administrator : l'état, pas de bouton
    if (breite === breiten[0]) { const E = await auf(bank, "master", breite); await E.js(() => { document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); act("mauto:2"); }); const t = await bis(async () => { const x = await E.tafel(); return /Gelesen am|Nicht gelesen\./.test(x) && x; }); ok(N + "Administrator: sieht den Stopp, ohne Knopf", !!t && /gestoppt · seit/.test(t) && /nur die Geschäftsführung/.test(t) && await E.js(() => document.querySelectorAll('[data-do^="stopp:"]').length) === 0, (t || "").slice(0, 500));
      await E.js(() => STOPPAPP.senden("geld", "stopp")); await E.p.waitForSelector("[data-pfs]"); await warte(700); ok(N + "Administrator: auch die App bietet kein Ja", await E.p.locator("[data-pfs-ja]").count() === 0 && E.rufe() === 0, await E.p.locator("[data-pfs]").innerText()); await E.s.zu(); }
    // Wieder starten
    await klick(); await p.waitForSelector("[data-pfs=start] [data-pfs-ja]"); await p.locator("[data-pfs-ja]").click(); const wieder = await bis(async () => { const t = await js((q) => document.querySelector(q).innerText, ZEILE); return /läuft/.test(t) && t; }); ok(N + "wieder gestartet: Zeile weg, Spur da, die Stadt sagt „läuft“", !!wieder && (await zeilen(db)).length === 0 && (await spur(db)).length === sp0 + 2 && A.rufe() === 2); await warte(300); await bild("6-wieder");
    ok(N + "am Server: genau die Stufen von vorher", JSON.stringify(await stufen(db)) === JSON.stringify(stVor));
    ok(N + "keine Fehler der Seite", !(A.s.fehler || []).length, JSON.stringify(A.s.fehler || [])); await A.s.zu();
  }
  await bank.zu();
  const B = await bankStarten({ karte: arg("karte"), an: AN, dist: arg("dist") }), A = await auf(B, "chefin", breiten[0]); await A.js(() => act("mauto:2")); await warte(1500);
  ok("Schlüssel AUS: kein Block, keine Frage an den Server", !/Echter Stopp/.test(await A.tafel()) && !A.s.rufe.some((x) => RPC.test(x.pfad || String(x)))); await A.s.zu(); await B.zu();
} catch (e) { ok("Ablauf ganz", false, String((e && e.stack) || e).slice(0, 1500)); }
console.log(rot ? `ROT: ${rot}` : "ALLES GRÜN"); process.exit(rot ? 1 : 0);
