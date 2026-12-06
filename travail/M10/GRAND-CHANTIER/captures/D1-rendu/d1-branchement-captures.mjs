// M40-W2 (06.12) — porte visuelle du bloc AbrufVorschlaege (D1 branché, clé CLIENT projekte:ln_abruf_vorschlag_1204), prod 79df3b6abc.
// Lancer depuis la racine du dépôt : node <ce fichier> --dist <dossier> --bilder <dossier>
// Monde : harnais du circuit Offenbach (PGlite, toutes les migrations ; double PostgREST ; réseau bloqué hors 127.0.0.1) — méthode M40-P8 (C-versand).
// DONNÉES INVENTÉES SEULEMENT : projets du banc (BS TEST …-Probe), LN fictifs X-2026-01xx, personnes « (erfunden) » jamais affichées.
import fs from "node:fs";
import path from "node:path";
const WURZEL = process.cwd();
const H = path.join(WURZEL, "src/__tests__/offenbach-circuit-1204");
const { weltStarten, bauen, PROJEKTE, projektId, SCHLUESSEL_PROD } = await import(path.join(H, "offenbach-circuit-1204-browser-welt.mjs"));
const arg = (n) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : null; };
const DIST = path.resolve(arg("dist")); const BILDER = path.resolve(arg("bilder"));
fs.mkdirSync(BILDER, { recursive: true });
bauen(DIST, WURZEL);
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const w = await weltStarten({ dist: DIST, schluessel: SCHLUESSEL_PROD });
const neu0 = w.browser.newContext.bind(w.browser);
w.browser.newContext = (o = {}) => neu0({ ...o, deviceScaleFactor: 2 });
const D1 = "projekte:ln_abruf_vorschlag_1204";
const F = PROJEKTE.find((p) => p.buchstabe === "F"); const K = PROJEKTE.find((p) => p.buchstabe === "K");
// ---- données de démo : par projet, 3 LN fictifs : A complet (lettre C), B avec une ligne de la lettre K (« zuzuordnen »),
//      C déjà confirmé (Abruf avec ausLn) puis repassé en Entwurf sans Freigabe → Abweichung « nicht mehr freigegeben ».
const zeile = (o) => ({ nr: "1", name: "Person A (erfunden)", datumLang: "16.", tag: "MI", von: "07:00", bis: "16:00", pause: "30", taetigkeit: "C", svs: "8,5", nz: null, fz: null, ...o });
const FREIGABE = { art: "freigabe", am: "2026-11-27T09:30:00.000Z", von: "LN-Manager (erfunden)", version: 1 };
const dok = (pid, id, nr, o = {}) => ({ id, wurzel: id, version: 1, vorlage: "LNW-INFRAGO", zustand: "freigegeben", lnProjekt: pid, lnNummer: nr,
  tabellen: { blatt1: [zeile(), { leer: true }, zeile({ nr: "2", name: "Person B (erfunden)", svs: "9" })] }, entscheidungen: [FREIGABE], ...o });
function doksFuer(p, n) {
  const pid = projektId(p.pnr);
  return [
    dok(pid, `dok-w2-${n}a`, `X-2026-01${n}1`),
    dok(pid, `dok-w2-${n}b`, `X-2026-01${n}2`, { tabellen: { blatt1: [zeile(), zeile({ nr: "2", name: "Person B (erfunden)", taetigkeit: "K", svs: "9" })] } }),
    dok(pid, `dok-w2-${n}c`, `X-2026-01${n}3`, { zustand: "entwurf", entscheidungen: [] }),
  ];
}
const DOKS = [...doksFuer(F, 1), ...doksFuer(K, 2)];
const r0 = (await w.sqlLesen("select value, version from public.app_state where key = 'state:dokumente'"))[0];
let seed = "dokument_setzen(chefin)";
for (const d of DOKS) {
  const v = (await w.sqlLesen("select version from public.app_state where key = 'state:dokumente'"))[0]?.version ?? null;
  const r = await w.sqlAls("chefin", "select public.dokument_setzen('state:dokumente', $1, $2) r", [JSON.stringify(d), v]);
  if (!r.ok || !r.rows[0].r || r.rows[0].r.ok !== true) { seed = "kv (secours) — " + JSON.stringify(r).slice(0, 200); break; }
}
if (seed !== "dokument_setzen(chefin)") {
  const alt = r0 ? (typeof r0.value === "string" ? JSON.parse(r0.value) : r0.value) : [];
  await w.kv("state:dokumente", [...(Array.isArray(alt) ? alt : []), ...DOKS]);
}
console.log("seed:", seed);
// Abrufe confirmés (C) dans le Los des deux projets ; K passe au Nachtrag-Modell
const liste = await w.kvLesen("state:projekte");
await w.kv("state:projekte", liste.map((p) => {
  const n = p.id === projektId(F.pnr) ? 1 : p.id === projektId(K.pnr) ? 2 : 0; if (!n) return p;
  const los = { ...p.lose[0], abrufe: [{ ln: `X-2026-01${n}3`, rechnungNr: "", datum: null, mengen: { "01.01.0010": 8.5 }, ausLn: { dokId: `dok-w2-${n}c`, version: 1 } }] };
  return { ...p, ...(n === 2 ? { nachtragModell: true } : {}), lose: [los] };
}));
async function schalter(z) {
  if (z === "aus") await w.sqlLesen("update public.app_config set value = value - $1 where key = 'read_from'", [D1]);
  else await w.sqlLesen("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ [D1]: "an" })]);
  return (await w.sqlLesen("select value->>$1 v from public.app_config where key = 'read_from'", [D1]))[0].v;
}
const klick = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; e.scrollIntoView({ block: "center" }); e.click(); return true; }, sel);
const klickText = (page, text, tags, wurzel = "body") => page.evaluate(({ text, tags, wurzel }) => {
  const r0 = document.querySelector(wurzel) || document.body; const t = (e) => (e.innerText || "").replace(/\s+/g, " ").trim();
  const el = [...r0.querySelectorAll(tags)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).find((e) => t(e) === text) ||
    [...r0.querySelectorAll(tags)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).find((e) => t(e).includes(text));
  if (el) { el.scrollIntoView({ block: "center" }); el.click(); return t(el); } return false; }, { text, tags, wurzel });
const da = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, sel);
async function zumLos(page, reiter) {
  const p = reiter === "heute" ? F : K;
  const sel = '[data-anker="menue-eintrag-projekte"]';
  for (let i = 0; i < 40 && !(await page.$(sel)); i++) await warten(500);
  await klick(page, sel); await warten(2500);
  if (await page.$('[data-anker="projekte.zurueck"]')) { await klick(page, '[data-anker="projekte.zurueck"]'); await warten(1000); }
  let r = null; for (let i = 0; i < 8 && !r; i++) { r = await klickText(page, p.titel, "[role=button],button"); if (!r) await warten(1500); }
  if (!r) throw new Error("projet introuvable " + p.titel);
  await warten(2500);
  for (let i = 0; i < 5 && !(await da(page, '[data-testid="lv-lose"],[data-testid="nachtrag-modell"]')); i++) { await klickText(page, "LV & Lose", "button,[role=button],[role=tab],a,summary"); await warten(2000); }
  if (reiter === "heute") {
    for (let i = 0; i < 5 && !(await da(page, '[data-testid="lv-ln-erfassen"]')); i++) { await klick(page, '[data-testid="trk-reiter-lose"]'); await warten(1500); }
    if (!(await da(page, '[data-testid="lv-ln-erfassen"]'))) throw new Error("onglet LV & Lose (Los) introuvable");
  } else {
    for (let i = 0; i < 5 && !(await da(page, '[data-testid="nm-ln-erfassung"]')); i++) { await klickText(page, "Los ", "[role=tab],button", '[data-testid="nm-ansichten"]'); await warten(1500); }
    if (!(await da(page, '[data-testid="nm-ln-erfassung"]'))) throw new Error("onglet Los du Nachtrag-Modell introuvable");
  }
}
const ERG = [];
for (const z of (arg("nur") ? [arg("nur")] : ["aus", "an"])) {
  const cfg = await schalter(z);
  for (const reiter of ["heute", "modell"]) for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const name = `d1-${reiter}-${z}-${breite}-${dunkel ? "dunkel" : "hell"}`;
    const e = { name, zustand: z, read_from_d1: cfg, reiter, breite, dunkel };
    let s = null;
    try {
      s = await w.anmelden("chefin", { breite, hoehe: breite <= 500 ? 844 : 900, dunkel });
      await zumLos(s.page, reiter);
      if (dunkel) { await s.page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark")); }
      await warten(1500);
      const anker = z === "an" ? '[data-testid="lv-abruf-vorschlaege-bereich"]' : '[data-testid="lv-ln-erfassen"]';
      e.blocDa = await da(s.page, '[data-testid="lv-abruf-vorschlaege-bereich"]');
      // en AN : choisir une position pour la ligne « zuzuordnen » ? NON (l'état de repos est capturé) ; le select reste sur « zuzuordnen ».
      e.releve = await s.page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const b = document.querySelector('[data-testid="lv-abruf-vorschlaege-bereich"]');
        const rgb = (c) => { const m = (c || "").match(/[\d.]+/g); return m ? m.map(Number) : null; };
        const lum = ([r, g, b]) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const fond = (el) => { for (let x = el; x; x = x.parentElement) { const c = rgb(getComputedStyle(x).backgroundColor); if (c && (c.length < 4 || c[3] > 0.5)) return c.slice(0, 3); } return [255, 255, 255]; };
        const kontrast = (el) => { const a = lum(rgb(getComputedStyle(el).color).slice(0, 3)), f = lum(fond(el)); return Math.round(((Math.max(a, f) + 0.05) / (Math.min(a, f) + 0.05)) * 100) / 100; };
        const besch = (x) => `${x.tagName.toLowerCase()}${x.dataset.testid ? "[" + x.dataset.testid + "]" : x.className ? "." + String(x.className).split(" ")[0] : ""}`;
        const out = { overflowSeite: document.documentElement.scrollWidth - vw, theme: document.documentElement.getAttribute("data-theme") || "hell" };
        if (!b) return { ...out, bloc: false, textErfassen: (document.querySelector('[data-testid="lv-ln-erfassen"]') || {}).innerText || null };
        const alle = [...b.querySelectorAll("*")];
        out.bloc = true;
        out.horsEcran = alle.filter((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && (r.right > vw + 1 || r.left < -1); }).map(besch).slice(0, 8);
        out.debordementInterne = alle.filter((x) => { const cs = getComputedStyle(x); return x.scrollWidth > x.clientWidth + 1 && x.clientWidth > 0 && !/auto|scroll/.test(cs.overflowX); }).map(besch).slice(0, 8);
        out.cibles = [...b.querySelectorAll("button,select,a,input,summary")].map((x) => { const r = x.getBoundingClientRect(); return { el: besch(x), txt: (x.innerText || x.value || "").trim().slice(0, 30), w: Math.round(r.width), h: Math.round(r.height) }; });
        const textEls = alle.filter((x) => [...x.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && x.getBoundingClientRect().width > 0);
        out.kontrastMin = textEls.map((x) => ({ el: besch(x), txt: x.textContent.trim().slice(0, 40), k: kontrast(x), px: getComputedStyle(x).fontSize })).sort((a, c) => a.k - c.k).slice(0, 4);
        out.texteCoupe = textEls.filter((x) => x.scrollWidth > x.clientWidth + 1 && /hidden|clip/.test(getComputedStyle(x).overflowX)).map(besch);
        out.select = [...b.querySelectorAll("select")].map((x) => { const r = x.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), wert: x.options[x.selectedIndex]?.text, optionen: x.options.length, optionLaengste: Math.max(...[...x.options].map((o) => o.text.length)) }; });
        out.vorschlaege = [...b.querySelectorAll('[data-testid^="lv-abruf-vorschlag-"]')].map((x) => x.dataset.testid);
        out.abweichungen = [...b.querySelectorAll('[data-testid="lv-abruf-abweichung"]')].map((x) => x.innerText.trim());
        out.namen = /erfunden|Person [AB]/.test(document.body.innerText);
        out.groessen = [...new Set(alle.map((x) => getComputedStyle(x).fontSize))]; out.graisses = [...new Set(alle.map((x) => getComputedStyle(x).fontWeight))];
        out.knoepfe = [...b.querySelectorAll("button")].map((x) => ({ txt: x.innerText.trim(), disabled: x.disabled, title: x.title, bg: getComputedStyle(x).backgroundColor, color: getComputedStyle(x).color, opacity: getComputedStyle(x).opacity }));
        return out;
      });
      // capture « bloc » : du bloc (ou, AUS, de l'endroit où il serait) jusqu'à « Leistungsnachweis erfassen », pleine largeur
      const clip = await s.page.evaluate((anker) => {
        const a = document.querySelector(anker); const z = document.querySelector('[data-testid="lv-ln-erfassen"]');
        a.scrollIntoView({ block: "center" });
        const y0 = Math.min(a.getBoundingClientRect().top, z.getBoundingClientRect().top) + window.scrollY - 140;
        const y1 = Math.max(a.getBoundingClientRect().bottom, z.getBoundingClientRect().bottom) + window.scrollY + 24;
        return { x: 0, y: Math.max(0, y0), width: document.documentElement.clientWidth, height: Math.round(y1 - Math.max(0, y0)) };
      }, anker);
      await s.page.screenshot({ path: path.join(BILDER, name + "-bloc.png"), clip, fullPage: true });
      // défilement VÉRIFIÉ : le haut du bloc (ou de « Leistungsnachweis erfassen ») doit être dans la fenêtre avant la prise
      for (let i = 0; i < 5; i++) {
        await s.page.evaluate((anker) => { document.documentElement.style.scrollBehavior = "auto"; const y = document.querySelector(anker).getBoundingClientRect().top + window.scrollY - 160; window.scrollTo({ top: y, behavior: "instant" }); }, anker);
        await warten(700);
        const top = await s.page.evaluate((anker) => document.querySelector(anker).getBoundingClientRect().top, anker);
        e.ecranTop = Math.round(top);
        if (top > 40 && top < 400) break;
      }
      await s.page.screenshot({ path: path.join(BILDER, name + "-ecran.png"), fullPage: false });
      if (z === "an") {   // la ligne « zuzuordnen » avec une position choisie (la plus longue) : le select coupe-t-il le libellé ?
        e.wahl = await s.page.evaluate(() => { const sel = document.querySelector('[data-testid="lv-abruf-vorschlaege-bereich"] select'); if (!sel) return null;
          const o = [...sel.options].sort((a, b) => b.text.length - a.text.length)[0]; const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
          setter.call(sel, o.value); sel.dispatchEvent(new Event("change", { bubbles: true })); return o.text; });
        await warten(600);
        e.wahlMasse = await s.page.evaluate(() => { const sel = document.querySelector('[data-testid="lv-abruf-vorschlaege-bereich"] select'); const r = sel.getBoundingClientRect();
          const c = document.createElement("canvas").getContext("2d"); const cs = getComputedStyle(sel); c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          return { wert: sel.options[sel.selectedIndex].text, breite: Math.round(r.width), textBreite: Math.round(c.measureText(sel.options[sel.selectedIndex].text).width), knopf: document.querySelector('[data-testid="lv-abruf-vorschlaege-bereich"] button:last-of-type')?.disabled }; });
        const el = (await s.page.$$('[data-testid="lv-abruf-vorschlaege"] > li')).at(-1);   // la proposition entière (LN avec la ligne « zuzuordnen »)
        await el.screenshot({ path: path.join(BILDER, name + "-wahl.png") });
      }
      e.pageerrors = s.konsole.filter((x) => x.startsWith("pageerror")); e.konsoleFehler = s.konsole.filter((x) => !x.startsWith("pageerror") && !x.startsWith("[planFolger]")).slice(0, 6);
      e.netzFremd = s.fremd.length;
    } catch (err) { e.fehler = String((err && err.message) || err).slice(0, 300); if (s) { try { await s.page.screenshot({ path: path.join(BILDER, name + "-FEHLER.png"), fullPage: true }); } catch {} } }
    if (s) await s.ctx.close();
    ERG.push(e); console.log(JSON.stringify(e));
  }
}
fs.writeFileSync(path.join(BILDER, "releve.json"), JSON.stringify({ seed, ERG }, null, 1));
await w.schliessen();
console.log("FINI");
