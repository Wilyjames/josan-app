// C4-ABNAHME-3 · 23.12.2026 — le chemin de chaque métier dans le Planspiel direct, par vrais clics (souris à 1440, doigt à 390).
//   node scripts/planspiel-direkt-wege-1223/wege.mjs <seite.html | http…> <dossier> [maisons,séparées] [1440|390]
// Contre l'app : PS_APP_DATEN=<daten.json> (forme de bauen-app.py), l'adresse en premier argument.
// Aucune maison, personne ou date en dur : tout vient de la page (HAUS, OBJ). Une lacune est écrite, jamais sautée en silence.
//
// Par maison : l'enseigne de la ville (sinon la recherche, et c'est dit) → chaque pièce par son onglet → un objet bloqué, un en attente,
// un en ordre par son bouton → cinq réponses, qui est dran, délai → le premier geste (sa fenêtre nomme l'objet) → « Ganze Stadt ».
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const [wo, aus, nur, breiten] = process.argv.slice(2);
if (!wo || !aus) { console.error("Aufruf: wege.mjs <seite.html|http…> <ordner> [maisons] [breite]"); process.exit(2); }
fs.mkdirSync(aus, { recursive: true });
const FRAGEN = ["Was ist geplant?", "Was ist getan?", "Was beweist es?", "Was fehlt?", "Was ist zu tun?"];
const MUELL = /\bundefined\b|\bnull\b|\bNaN\b|\[object|\bInfinity\b|\d{4}-\d\d-\d\d/;
const VOLL = !!process.env.VOLL;   // VOLL=1 : tout le parcours en vrai plein écran, ouvert et fermé à la main
const daten = process.env.PS_APP_DATEN ? fs.readFileSync(process.env.PS_APP_DATEN, "utf8") : "";
const browser = await chromium.launch();

async function gang(w) {
  const mobil = w < 700, h = mobil ? 844 : 900;
  const p = await browser.newPage({ viewport: { width: w, height: h }, isMobile: mobil, hasTouch: mobil });
  const fehler = [], netz = [], maisons = [];
  p.on("pageerror", (e) => fehler.push(String(e.message).slice(0, 200)));
  p.on("request", (r) => { if (!/^(file|data|blob):/.test(r.url()) && !r.url().startsWith(wo.split("/planspiel")[0])) netz.push(r.url().slice(0, 120)); });
  if (daten) await p.addInitScript((d) => { try { if (location.pathname.startsWith("/planspiel-fassung")) sessionStorage.setItem("josan-planspiel-fassung", d); } catch { /* la page le dit */ } }, daten);
  await p.goto(/^https?:/.test(wo) ? wo : "file://" + path.resolve(wo));
  await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 60000 });
  await p.evaluate(() => { S.spielt = false; });
  await p.waitForTimeout(600);

  // Un vrai clic : seulement là où l'élément est vraiment dessus. Rend true, ou la raison.
  const punkt = (sel) => p.evaluate((s) => {
    const e = typeof s === "string" ? document.querySelector(s) : null;
    if (!e) return { nein: "fehlt" };
    let r = e.getBoundingClientRect();
    if (!r.width) return { nein: "unsichtbar" };
    const oben = () => { for (const [a, b] of [[0.5, 0.5], [0.25, 0.5], [0.75, 0.5], [0.5, 0.2], [0.5, 0.8]]) { const x = r.x + r.width * a, y = r.y + r.height * b, t = document.elementFromPoint(x, y); if (t && (t === e || e.contains(t))) return { x, y }; } return null; };
    let q = oben();
    if (!q && !e.closest("#schilder")) { e.scrollIntoView({ block: "center", behavior: "instant" }); r = e.getBoundingClientRect(); q = oben(); }
    if (q) return q;
    const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return { nein: t ? "verdeckt von " + (t.closest("[id]") || t).id : "außerhalb des Bildes" };
  }, sel);
  const tippe = async (sel, ms = 260) => {
    let q = await punkt(sel);
    for (let i = 0; i < 3 && q.nein; i += 1) { await p.waitForTimeout(150); q = await punkt(sel); }
    if (q.nein) return q.nein;
    if (mobil) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y);
    await p.waitForTimeout(ms);
    return true;
  };
  const eng = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);

  const allgemein = [], imVollbild = () => p.evaluate(() => !!(S.voll && document.fullscreenElement && innerWidth === document.querySelector("#rahmen").getBoundingClientRect().width));
  if (VOLL) { const z = await tippe('#werkzeug [data-do="voll"]', 900); if (z !== true || !(await imVollbild())) allgemein.push("Vollbild: Knopf " + (z === true ? "gedrückt, kein echtes Vollbild" : z)); }
  const alle = await p.evaluate(() => Object.keys(HAUS).filter((k) => !HAUS[k].modul && !/^(ma|bs)\.|^g\d$|^bed\.|^ort\.|^netz$|^kat$/.test(k) && k !== "lohn"));
  for (const k of nur ? nur.split(",") : alle) {
    const M = await p.evaluate((x) => ({ n: HAUS[x].n, ort: HAUS[x].o, raeume: HAUS[x].r.map((r) => ({ n: r[0], text: r[2], leer: r[7] || "", ids: r[3], z: r[3].map((i) => OBJ[i].z) })) }), k);
    const m = { haus: k, name: M.n, weg: "", raeume: [], funde: [] }, f = (x) => m.funde.push(x);
    // 1 · entrer
    let e = await tippe(`#schilder [data-ort="${M.ort}"]`, 700);
    const drin = () => p.evaluate(() => S.haus || "");
    m.weg = e === true && (await drin()) === k ? "Schild" : "";
    if (!m.weg && e === true && !(await drin())) { const t = await tippe(`#seite [data-do="haus:${k}"], #fenster [data-do="haus:${k}"]`, 700); if (t === true && (await drin()) === k) m.weg = "Schild, dann Tafel"; }
    if (!m.weg) {
      m.schild = e === true ? "führt zu " + ((await drin()) || "keinem Haus") : e;
      if (await drin()) await tippe('#innenKopf [data-do="raus"]', 500);
      const s = await tippe('[data-do="suche"]', 400);
      if (s === true) { await p.locator("#suche").fill(M.n); await p.waitForTimeout(350); const t = await tippe(`#treffer [data-do="haus:${k}"]`, 800); if (t === true && (await drin()) === k) m.weg = "Suche"; else m.suche = String(t); } else m.suche = "Lupe " + s;
    }
    if (!m.weg) { f("nicht erreichbar: Schild " + m.schild + ", Suche " + m.suche); await p.evaluate(() => { document.getElementById("fenster").close(); }); await p.evaluate((x) => act("haus:" + x), k); await p.waitForTimeout(600); }
    if (await p.evaluate(() => document.getElementById("innen").hidden)) f("kein gezeichnetes Inneres");
    // 2 · chaque pièce, un objet par état
    for (let i = 0; i < M.raeume.length; i += 1) {
      const R = M.raeume[i], r = { n: R.n, dinge: R.ids.length, geprueft: 0 };
      const t = await tippe(`#raumtabs [data-raum="${i}"]`);
      if (t !== true) { f(`${R.n}: Reiter ${t}`); const l = await tippe(`#seite .raumz[data-raum="${i}"]`); if (l !== true) { f(`${R.n}: auch die Liste rechts ${l}`); continue; } }
      const b = await p.evaluate((x) => { const g = [...document.querySelectorAll("#seite .raumz")][x], s = document.getElementById("seite").innerText; return { an: !!g && g.classList.contains("an"), text: g ? g.innerText.replace(/\s+/g, " ") : "", seite: s, gez: document.querySelectorAll(`#schnitt .ding[data-ding^="${x}:"]`).length }; }, i);
      if (!b.an) f(`${R.n}: Raum ist nach dem Klick nicht gewählt`);
      if (!R.ids.length && !(R.leer && b.seite.includes(R.leer))) f(`${R.n}: leer, ohne Grund auf der Tafel`);
      if (b.gez !== R.ids.length) f(`${R.n}: ${b.gez} gezeichnet, ${R.ids.length} im Raum`);
      if (MUELL.test(b.seite)) f(`${R.n}: technischer Text „${MUELL.exec(b.seite)[0]}“`);
      for (const z of ["x", "w", "ok"]) {
        const j = R.z.indexOf(z);
        if (j < 0) continue;
        const D = await p.evaluate((x) => { const o = OBJ[x]; return { n: o.n, g: o.g || "", v: o.v || "", f: o.f || "", q: o.q || [], h: o.h || [] }; }, R.ids[j]);
        const d = await tippe(`#seite [data-ding="${i}:${j}"]`);
        if (d !== true) { f(`${R.n}: Ding ${z} nicht antippbar (${d})`); continue; }
        const s = await p.evaluate(() => ({ t: document.getElementById("tafelR").innerText, geste: [...document.querySelectorAll('#seite [data-do^="geste:"]')].map((x) => [x.dataset.do, x.innerText.trim()]) }));
        r.geprueft += 1;
        const fehlt = FRAGEN.filter((x) => !s.t.includes(x));
        if (fehlt.length) f(`${R.n} (${z}): ohne „${fehlt.join("“, „")}“`);
        if (z !== "ok") {
          if (!/\bDran\b/.test(s.t) || !D.v) f(`${R.n} (${z}): niemand ist dran`);
          if (!/\bFrist\b/.test(s.t)) f(`${R.n} (${z}): keine Frist, auch nicht „ohne Frist“`);
          if (/^(Nichts\.?|)$/.test((D.q[3] || "").trim())) f(`${R.n} (${z}): „Was fehlt? Nichts“ bei einem offenen Ding`);
          if (!s.geste.length) f(`${R.n} (${z}): kein Handgriff${/kein|wartet|nur /i.test(D.q[4] || "") ? " (gesagt: " + D.q[4].slice(0, 60) + ")" : ""}`);
          else {
            const g = await tippe(`#seite [data-do="${s.geste[0][0]}"]`, 350);
            const w2 = await p.evaluate(() => { const x = document.getElementById("fenster"); return x.open ? x.innerText : ""; });
            if (g !== true) f(`${R.n} (${z}): Handgriff ${g}`);
            else if (!w2 && !(await p.evaluate(() => /In der App öffnet sich hier/.test((document.getElementById("toast") || {}).innerText || "")))) f(`${R.n} (${z}): „${s.geste[0][1]}“ öffnet nichts`);
            else if (w2 && !w2.includes(D.n.split(" · ")[0])) f(`${R.n} (${z}): Fenster nennt das Ding nicht`);
            const zu = await tippe('#fenster [data-do="zu"]', 200);
            if (w2 && zu !== true) { f(`${R.n}: Fenster lässt sich nicht schließen (${zu})`); await p.evaluate(() => document.getElementById("fenster").close()); }
            r.geste = s.geste[0][1];
          }
        }
        await tippe('#seite [data-do="dingZu"]', 150);
      }
      const x = await eng(); if (x > 0) f(`${R.n}: Seite ${x} zu breit`);
      m.raeume.push(r);
    }
    if (nur || m.funde.length) await p.screenshot({ path: path.join(aus, `${k}-${w}.jpg`), quality: 70, type: "jpeg" });
    // 3 · revenir
    const z = await tippe('#innenKopf [data-do="raus"]', 500);
    if (z !== true || (await drin())) { f("„Ganze Stadt“ führt nicht zurück: " + z); await p.evaluate(() => act("raus")); await p.waitForTimeout(400); }
    maisons.push(m);
  }
  if (VOLL) {   // sortir : le bouton du haut, à la main
    if (!(await imVollbild())) allgemein.push("Vollbild: unterwegs verloren"); const z = await tippe('header [data-do="voll"]', 700); if (z !== true || (await imVollbild())) allgemein.push("Vollbild: „beenden“ " + z);
  }
  const fassung = await p.evaluate(() => window.VERSION || "");
  await p.close();
  return { breite: w, voll: VOLL, allgemein, fassung, fehler, netz, maisons };
}

const t0 = Date.now(), W = breiten ? breiten.split(",").map(Number) : [1440, 390];
const erg = await Promise.all(W.map(gang));
await browser.close();
fs.writeFileSync(path.join(aus, `wege${nur ? "-teil" : ""}.json`), JSON.stringify(erg, null, 1));
for (const g of erg) {
  const n = g.maisons.reduce((a, m) => a + m.funde.length, 0), d = g.maisons.reduce((a, m) => a + m.raeume.reduce((b, r) => b + r.geprueft, 0), 0);
  if (g.voll) console.log("Vollbild: " + (g.allgemein.join(" ; ") || "an, hält durch, geht aus"));
  console.log(`== ${g.breite}${g.voll ? " Vollbild" : ""} · ${g.fassung} · ${g.maisons.length} Häuser, ${g.maisons.reduce((a, m) => a + m.raeume.length, 0)} Räume, ${d} Dinge · ${n} Funde · Seitenfehler ${g.fehler.length} · fremdes Netz ${g.netz.length}`);
  for (const m of g.maisons) console.log(`${m.name} [${m.weg || "—"}${m.schild ? "; Schild: " + m.schild : ""}] ${m.funde.length ? "\n   " + m.funde.join("\n   ") : "ohne Fund"}`);
}
console.log(Math.round((Date.now() - t0) / 1000) + " s");
