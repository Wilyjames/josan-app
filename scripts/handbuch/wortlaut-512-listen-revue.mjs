// ============================================================
//  WORTLAUT 512 (08.10.2026, 16 h 25) : « regarde les erreur c est a
//  corriger....il ya bcp d erreur comme ca dans l application » (Proprietaire,
//  CEO, avec une capture du Wochenplan en production : la liste des semaines
//  ouverte, ses lignes rendues dans une colonne de quelques pixels, les
//  caracteres empiles). Deuxieme capture a 16 h 35 : la modale
//  « Sollbesetzung », liste « Funktion hinzufügen », chaque ligne une carte
//  de 60 px, le libelle « 175 · SA W » sur deux lignes, la feuille coupee
//  par le bord de la modale.
//
//  LA REVUE DE TOUTES LES LISTES DE LA MAISON. Meme parcours que
//  scripts/v10/demo-484-inventar.mjs : le harnais ?dev=dispo, chaque tuile
//  de « Profil wählen », chaque entree du menu, puis ?dev=ma&mid=<id> et les
//  onglets du Mitarbeiter ; au bureau (1280 x 900) ET au telephone
//  (390 x 844). Sur chaque ecran, chaque liste de la maison (JosanWahl, .jw)
//  visible et non verrouillee est OUVERTE, sa feuille mesuree, puis fermee
//  (Echap). Par feuille : sa largeur et celle du bouton, la ligne la plus
//  longue (scrollWidth du texte), la hauteur d une ligne, le nombre de lignes
//  dont le texte se replie (hauteur anormale) ou s ellipse (scrollWidth >
//  clientWidth), la coupe par un ancetre (elementFromPoint sur la derniere
//  ligne visible), la position dans la fenetre (bord gauche, bord droit).
//  Puis les listes qui vivent dans une MODALE (la Sollbesetzung du
//  Wochenplan, capture 2), ouvertes par leur recette.
//
//  AUCUN NOM DE PERSONNE n entre dans le releve : les textes des lignes sont
//  des libelles de l app et de la demo ; seul le texte le plus long est garde,
//  tronque.
//
//  Lancement : node scripts/handbuch/wortlaut-512-listen-revue.mjs
//    [--base http://127.0.0.1:5276] [--phase avant|apres] [--profil Administrator]
//    [--fenster 1280x900,390x844] [--nur-modale] [--mit-ma]
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { nimmWennFrei, gib } from "../v10/moteur/schleuse.mjs";
import { privatDir } from "../privat/namen.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://127.0.0.1:5276");
const PHASE = arg("--phase", "avant");
const NUR = arg("--profil", null);
const NUR_MODALE = process.argv.includes("--nur-modale");
const MIT_MA = process.argv.includes("--mit-ma");
const FENSTER = arg("--fenster", "1280x900,390x844").split(",").map((s) => s.split("x").map(Number));
const CHROME = process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUT = resolve(ICI, "../../docs/AUTOPILOT/LISTEN-512");
//  16.11.2026 · NOMS-3f : les relevés bruts (revue-avant/apres.json) portent des noms de
//  personnes ; ils vivent hors dépôt, dans privat/archiv/LISTEN-512 (non suivi).
const ROH = join(privatDir(), "archiv", "LISTEN-512");
mkdirSync(OUT, { recursive: true });
mkdirSync(ROH, { recursive: true });
mkdirSync(join(OUT, PHASE), { recursive: true });
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const LADEN = /Wird geladen|Chargement|Loading/;
const demoMid = (() => { try { const m = readFileSync(resolve(ICI, "../../src/lib/demoData.js"), "utf8").match(/mitarbeiter:\[[\s\S]*?id:"([^"]+)"/); return m ? m[1] : ""; } catch { return ""; } })();

const MOI = `wortlaut-512-revue-${process.pid}`;
const j = await nimmWennFrei("CHROME", MOI, { maxWartenMs: 20 * 60000 });
if (!j.genommen) { console.error("Écluse CHROME non obtenue : " + (j.grund || "occupée")); process.exit(2); }
process.on("exit", () => gib("CHROME", MOI, j.marke));

const ergebnis = { erzeugtAm: new Date().toISOString(), phase: PHASE, base: BASE, klausel: 512,
  quelle: "scripts/handbuch/wortlaut-512-listen-revue.mjs", fenster: FENSTER.map((f) => f.join("x")), listen: [] };

/** Dans la page : les boutons de liste visibles, non verrouilles, avec un nom. */
const KNOEPFE = () => [...document.querySelectorAll(".jw .jw-knopf")].map((k, i) => {
  const r = k.getBoundingClientRect();
  const jw = k.closest(".jw");
  const anker = k.getAttribute("data-anker") || jw.getAttribute("data-anker") || "";
  const name = anker || k.getAttribute("aria-label") || k.getAttribute("title") || "";
  const klasse = (jw.className || "").replace(/\bjw\b/, "").trim();
  // Une liste de la SCHALE (la barre du haut, le menu : langue, police) est la
  // meme sur chaque ecran ; elle se mesure une fois par profil et par fenetre.
  const schale = !k.closest(".content, .macontent, .modal-bg, .kmo-voile, .dle-voile, .frage-bg");
  return { i, anker: name || ("jw." + (klasse || "ohne") + "#" + i), klasse, schale, sichtbar: r.width > 0 && r.height > 0, disabled: k.disabled,
    wert: (k.querySelector(".jw-wert") || k).textContent.trim().slice(0, 60) };
});

/** Dans la page : la feuille du i-ieme bouton, mesuree. */
const MESSEN = (i, telefon) => {
  const k = document.querySelectorAll(".jw .jw-knopf")[i];
  if (!k) return { offen: false, grund: "bouton disparu" };
  const id = k.getAttribute("aria-controls");
  const blatt = id ? document.getElementById(id) : null;
  if (!blatt) return { offen: false, grund: "pas de feuille (aria-controls " + (id || "absent") + ")" };
  const kr = k.getBoundingClientRect(), br = blatt.getBoundingClientRect();
  const W = innerWidth, H = innerHeight;
  const zeilen = [...blatt.querySelectorAll(".jw-zeile")];
  const texte = zeilen.map((z) => z.querySelector(".jw-zeile-t") || z);
  const hoehen = zeilen.map((z) => Math.round(z.getBoundingClientRect().height));
  const median = hoehen.length ? [...hoehen].sort((a, b) => a - b)[Math.floor(hoehen.length / 2)] : 0;
  const lh = texte.length ? parseFloat(getComputedStyle(texte[0]).lineHeight) || 20 : 20;
  const soll = telefon ? 44 : 36;
  // Une ligne se REPLIE quand son TEXTE est plus haut qu une ligne et demie ;
  // elle s ELLIPSE quand son texte demande plus que sa boite. La largeur que
  // le texte demande se lit sur une seule ligne (nowrap pose le temps de la
  // mesure, puis rendu) : un texte replie cache son besoin derriere sa boite.
  const umgebrochen = texte.filter((t) => t.getBoundingClientRect().height > lh * 1.5).length;
  const ellipsiert = texte.filter((t) => t.scrollWidth > t.clientWidth + 1).length;
  const bedarf = texte.map((t) => { const alt = t.style.whiteSpace; t.style.whiteSpace = "nowrap"; const w = t.scrollWidth; t.style.whiteSpace = alt; return w; });
  const laengste = bedarf.reduce((m, w) => Math.max(m, w), 0);
  const laengsterText = texte.length ? texte[bedarf.indexOf(laengste)].textContent.trim().slice(0, 50) : "";
  // La derniere ligne VISIBLE dans la feuille (elle defile) : repond-elle au point ou elle se dessine ?
  const sichtbare = zeilen.filter((z) => { const r = z.getBoundingClientRect(); return r.top >= br.top - 1 && r.bottom <= br.bottom + 1 && r.bottom <= H && r.top >= 0; });
  const letzte = sichtbare[sichtbare.length - 1] || null;
  let coupe = null;
  if (letzte) {
    const r = letzte.getBoundingClientRect();
    const e = document.elementFromPoint(Math.min(r.left + 20, r.right - 2), r.top + r.height / 2);
    coupe = e && (e === letzte || letzte.contains(e)) ? null : (e ? e.tagName.toLowerCase() + "." + String(e.className).split(" ")[0] : "hors fenetre");
  }
  const s = getComputedStyle(blatt);
  return { offen: true, imBody: blatt.parentElement === document.body, position: s.position, zIndex: s.zIndex,
    knopf: [Math.round(kr.left), Math.round(kr.top), Math.round(kr.width), Math.round(kr.height)],
    blatt: [Math.round(br.left), Math.round(br.top), Math.round(br.width), Math.round(br.height)],
    zeilen: zeilen.length, zeilenHoehe: median, hoeheSoll: soll, laengsteZeile: laengste, laengsterText,
    umgebrochen, ellipsiert, coupe, linksRaus: br.left < -1, rechtsRaus: br.right > W + 1, untenRaus: br.bottom > H + 1, fensterBreite: W };
};

function urteil(m, telefon) {
  if (!m.offen) return { verdict: "NICHT_OFFEN", grund: m.grund };
  const g = [];
  if (m.umgebrochen > 0) g.push(`${m.umgebrochen} ligne(s) repliee(s)`);
  if (m.blatt[2] < m.knopf[2] - 1) g.push(`feuille ${m.blatt[2]} px plus etroite que le bouton ${m.knopf[2]} px`);
  if (m.zeilenHoehe && m.zeilenHoehe < m.hoeheSoll - 1) g.push(`ligne de ${m.zeilenHoehe} px au lieu de ${m.hoeheSoll}`);
  if (m.linksRaus) g.push("depasse le bord gauche");
  if (m.rechtsRaus) g.push("depasse le bord droit");
  if (m.untenRaus) g.push("depasse le bas de la fenetre");
  if (m.coupe) g.push(`derniere ligne couverte par ${m.coupe}`);
  if (!telefon && m.blatt[2] < m.laengsteZeile && m.ellipsiert && m.blatt[2] < m.fensterBreite - 32 - 1) g.push(`ellipse alors que la fenetre a la place (feuille ${m.blatt[2]}, texte ${m.laengsteZeile})`);
  return { verdict: g.length ? "DEFAUT" : "OK", grund: g.join(" ; ") };
}

async function bereit(page, sel, sekunden = 12) {
  const t0 = Date.now();
  while (Date.now() - t0 < sekunden * 1000) {
    const t = await page.evaluate((s) => { const c = document.querySelector(s); return c ? c.textContent.slice(0, 400) : null; }, sel);
    if (t !== null && !LADEN.test(t) && t.length > 0) return true;
    await warte(400);
  }
  return false;
}

/** Ouvre, mesure, ferme chaque liste visible de l ecran courant. */
const SCHALE_GESEHEN = new Set();
async function listenMessen(page, ctx, telefon, schirmName) {
  const knoepfe = await page.evaluate(KNOEPFE);
  const zeilen = [];
  for (const k of knoepfe) {
    if (k.schale) {
      const sk = `${ctx.fenster}|${ctx.profil}|${k.anker}|${k.klasse}`;
      if (SCHALE_GESEHEN.has(sk)) continue;
      SCHALE_GESEHEN.add(sk);
    }
    if (!k.sichtbar || k.disabled) { zeilen.push({ ...ctx, anker: k.anker, klasse: k.klasse, wert: k.wert, verdict: k.sichtbar ? "GESPERRT" : "UNSICHTBAR" }); continue; }
    await page.evaluate((i) => { const b = document.querySelectorAll(".jw .jw-knopf")[i]; if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); } }, k.i);
    await warte(120);
    // Un bouton que le defilement ne ramene pas dans la fenetre (mesure avant : erfahrung.festhalten-aktion a y = 2932) ne se mesure pas : la feuille suivrait un bouton que personne ne voit.
    const drinnen = await page.evaluate((i) => { const b = document.querySelectorAll(".jw .jw-knopf")[i]; if (!b) return false; const r = b.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; }, k.i);
    if (!drinnen) { zeilen.push({ ...ctx, anker: k.anker, klasse: k.klasse, wert: k.wert, verdict: "HORS_FENETRE", grund: "le bouton reste hors de la fenetre apres scrollIntoView" }); continue; }
    await page.evaluate((i) => { const b = document.querySelectorAll(".jw .jw-knopf")[i]; if (b) { b.focus(); b.click(); } }, k.i);
    await warte(280);
    const m = await page.evaluate(MESSEN, k.i, telefon);
    const u = urteil(m, telefon);
    if (u.verdict === "DEFAUT") {
      try { await page.screenshot({ path: join(OUT, PHASE, `${schirmName}-${k.anker.replace(/[^a-z0-9._-]/gi, "_").slice(0, 60)}-${telefon ? "tel" : "buero"}.png`) }); } catch { /* l oeil manque, la mesure reste */ }
    }
    // Fermer : Echap sur le bouton (il garde le focus), sinon un second clic.
    await page.keyboard.press("Escape");
    await warte(120);
    const nochOffen = await page.evaluate((i) => { const b = document.querySelectorAll(".jw .jw-knopf")[i]; return !!(b && b.getAttribute("aria-expanded") === "true"); }, k.i);
    if (nochOffen) { await page.evaluate((i) => { const b = document.querySelectorAll(".jw .jw-knopf")[i]; if (b) b.click(); }, k.i); await warte(120); }
    zeilen.push({ ...ctx, anker: k.anker, klasse: k.klasse, wert: k.wert, ...m, ...u });
  }
  return zeilen;
}

async function tuilen(page) {
  await page.goto(BASE + "/?dev=dispo", { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForSelector(".pw-tile, .side-wechsel", { timeout: 120000 }).catch(() => {});
  if (!(await page.$(".pw-tile"))) {
    const k = await page.$(".side-wechsel");
    if (k) { await k.evaluate((e) => e.click()); await page.waitForSelector(".pw-tile", { timeout: 20000 }).catch(() => {}); }
  }
  return page.$$eval(".pw-tile .pw-role", (a) => a.map((e) => e.textContent.trim()));
}

async function tuile(page, muster) {
  await page.waitForSelector(".pw-tile, [data-view]", { timeout: 120000 }).catch(() => {});
  await warte(1000);
  const tiles = await page.$$eval(".pw-tile", (a) => a.map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()));
  const idx = tiles.findIndex((t) => muster.test(t));
  if (idx >= 0) { const ts = await page.$$(".pw-tile"); await ts[idx].evaluate((e) => e.click()); }
  await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
  await warte(1000);
  return idx;
}
async function vue(page, id) {
  const ok = await page.evaluate((v) => { const b = document.querySelector(`.side-grp-items [data-view="${v}"]`); if (!b) return false; b.click(); return true; }, id);
  await warte(300);
  await bereit(page, ".content", 8);
  await warte(700);
  return ok;
}

/** Les listes qui ne vivent que dans une MODALE : la recette qui l ouvre. */
const MODALE = [
  { name: "soll-bogen", titel: "Wochenplan, modale Sollbesetzung, « Funktion hinzufügen » (capture 2 de Proprietaire)",
    hin: async (page) => {
      await tuilen(page);
      await tuile(page, /Administrator/);
      await vue(page, "plan");
      const ok = await page.evaluate(() => { const b = [...document.querySelectorAll("[data-anker='wochenplan.soll']")].find((x) => x.getBoundingClientRect().width > 0); if (!b) return false; b.click(); return true; });
      await warte(900);
      return ok && !!(await page.$("[data-anker='wochenplan.soll-bogen'] .jw"));
    },
    zu: async (page) => { await page.evaluate(() => { const b = [...document.querySelectorAll("[data-anker='wochenplan.soll-bogen'] button")].find((x) => /Abbrechen/.test(x.textContent)); if (b) b.click(); }); } },
];

/** Une mesure qui ne finit pas en 45 s est une mesure morte : on le dit, et on continue. */
const mitFrist = (p, ms, was) => Promise.race([p, new Promise((_, nein) => setTimeout(() => nein(new Error("FRIST " + was + " > " + ms + " ms")), ms))]);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 240000,
  args: ["--no-sandbox", "--disable-gpu", "--disable-extensions", "--js-flags=--max-old-space-size=512"] });
const log = (z) => console.log(`${(z.fenster || "").padEnd(9)} ${String(z.profil || z.schirm || "").slice(0, 16).padEnd(16)} ${String(z.vue || "").padEnd(16)} ${String(z.anker).slice(0, 38).padEnd(38)} ${(z.verdict || "").padEnd(10)} ${z.blatt ? `feuille ${z.blatt[2]}x${z.blatt[3]} bouton ${z.knopf[2]} texte ${z.laengsteZeile} ligne ${z.zeilenHoehe}` : ""} ${z.grund || ""}`);
try {
  for (const [bw, bh] of FENSTER) {
    const telefon = bw <= 560;
    const fenster = `${bw}x${bh}`;
    let page = await browser.newPage();
    const ruesten = async (pg) => { await pg.setViewport({ width: bw, height: bh, isMobile: telefon, hasTouch: telefon, deviceScaleFactor: 1 }); pg.on("dialog", (d) => d.dismiss().catch(() => {})); };
    await ruesten(page);
    // Une page morte (evaluate qui ne revient plus) se remplace, et le profil se rouvre.
    const neueSeite = async () => { try { await page.close(); } catch { /* deja morte */ } page = await browser.newPage(); await ruesten(page); };
    if (!NUR_MODALE) {
      const kacheln = await tuilen(page);
      console.log(`\n== ${fenster} : ${kacheln.length} tuiles`);
      for (let ki = 0; ki < kacheln.length; ki++) {
        const name = kacheln[ki];
        if (NUR && name !== NUR) continue;
        if (ki > 0 || NUR) await tuilen(page);
        const tiles = await page.$$(".pw-tile");
        if (!tiles[ki]) continue;
        await tiles[ki].evaluate((e) => e.click());
        await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
        await bereit(page, ".content", 20);
        await warte(2500);
        const eintraege = await page.$$eval(".side-grp-items [data-view]", (a) => a.map((e) => e.getAttribute("data-view")));
        for (const id of eintraege) {
          try {
            await mitFrist(vue(page, id), 30000, "vue " + id);
            const z = await mitFrist(listenMessen(page, { fenster, profil: name, vue: id }, telefon, `${name}-${id}`), 90000, "listes " + id);
            for (const x of z) { ergebnis.listen.push(x); if (x.verdict !== "UNSICHTBAR") log(x); }
          } catch (e) {
            ergebnis.listen.push({ fenster, profil: name, vue: id, anker: "(ecran)", verdict: "ERREUR", grund: String(e.message || e).slice(0, 200) });
            console.log(`  ERREUR ${name} ${id} ${String(e.message || e).slice(0, 160)}`);
            if (/FRIST|Protocol|Target closed|detached/.test(String(e.message || e))) {
              await neueSeite();
              await tuilen(page);
              const ts = await page.$(".pw-tile");
              if (ts[ki]) { await ts[ki].evaluate((e) => e.click()); await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {}); await bereit(page, ".content", 20); await warte(1500); }
            }
          }
        }
      }
      // Le Mitarbeiter de la demo.
      if (!NUR || MIT_MA) {
        await page.goto(BASE + "/?dev=ma&mid=" + encodeURIComponent(demoMid), { waitUntil: "domcontentloaded", timeout: 120000 });
        await page.waitForSelector('[data-anker="ma-tabbar"], .content', { timeout: 60000 }).catch(() => {});
        await warte(2500);
        await page.evaluate(() => { const b = document.querySelector(".bday-banner"); if (b) b.remove(); });
        const tabs = await page.evaluate(() => [...document.querySelectorAll('[data-anker^="ma-tab-"]')].map((b) => b.getAttribute("data-anker")));
        for (let i = 0; i < tabs.length; i++) {
          try {
            await page.evaluate((n) => { const c = [...document.querySelectorAll('[data-anker^="ma-tab-"]')]; c[n] && c[n].click(); }, i);
            await warte(300);
            await bereit(page, ".macontent, .content", 8);
            await warte(700);
            const z = await listenMessen(page, { fenster, profil: "Mitarbeiter", vue: tabs[i] }, telefon, `ma-${tabs[i]}`);
            for (const x of z) { ergebnis.listen.push(x); if (x.verdict !== "UNSICHTBAR") log(x); }
          } catch (e) {
            ergebnis.listen.push({ fenster, profil: "Mitarbeiter", vue: tabs[i], anker: "(ecran)", verdict: "ERREUR", grund: String(e.message || e).slice(0, 200) });
          }
        }
        // Au telephone, la liste de la langue vit au pied du tiroir ☰.
        if (telefon) {
          await page.evaluate(() => { const b = document.querySelector(".burger"); if (b) b.click(); });
          await warte(800);
          const z = await listenMessen(page, { fenster, profil: "Mitarbeiter", vue: "tiroir" }, telefon, "ma-tiroir");
          for (const x of z) { ergebnis.listen.push(x); if (x.verdict !== "UNSICHTBAR") log(x); }
        }
      }
    }
    // Les modales.
    for (const m of MODALE) {
      try {
        const da = await m.hin(page);
        if (!da) { ergebnis.listen.push({ fenster, profil: "Administrator", vue: m.name, anker: "(modale)", verdict: "NICHT_ERREICHT", grund: m.titel }); console.log(`  NICHT_ERREICHT ${m.name}`); continue; }
        try { await page.screenshot({ path: join(OUT, PHASE, `modale-${m.name}-zu-${telefon ? "tel" : "buero"}.png`) }); } catch { /* */ }
        const knoepfe = await page.evaluate(KNOEPFE);
        // Seules les listes DANS la modale comptent ici (celles de l ecran derriere sont relevees plus haut).
        const drin = await page.evaluate(() => [...document.querySelectorAll(".jw .jw-knopf")].map((k) => !!k.closest(".modal-bg, .kmo-voile, .dle-voile, .frage-bg")));
        const zeilen = [];
        for (const k of knoepfe) {
          if (!drin[k.i] || !k.sichtbar || k.disabled) continue;
          await page.evaluate((i) => { const b = document.querySelectorAll(".jw .jw-knopf")[i]; b.scrollIntoView({ block: "center", behavior: "instant" }); b.focus(); b.click(); }, k.i);
          await warte(300);
          const mess = await page.evaluate(MESSEN, k.i, telefon);
          const u = urteil(mess, telefon);
          try { await page.screenshot({ path: join(OUT, PHASE, `modale-${m.name}-offen-${telefon ? "tel" : "buero"}.png`) }); } catch { /* */ }
          await page.keyboard.press("Escape");
          await warte(150);
          const z = { fenster, profil: "Administrator", vue: m.name, modale: true, anker: k.anker, klasse: k.klasse, wert: k.wert, ...mess, ...u };
          zeilen.push(z); ergebnis.listen.push(z); log(z);
        }
        if (!zeilen.length) { ergebnis.listen.push({ fenster, profil: "Administrator", vue: m.name, anker: "(modale)", verdict: "KEINE_LISTE", grund: m.titel }); }
        await m.zu(page);
      } catch (e) {
        ergebnis.listen.push({ fenster, profil: "Administrator", vue: m.name, anker: "(modale)", verdict: "ERREUR", grund: String(e.message || e).slice(0, 200) });
        console.log(`  ERREUR modale ${m.name} ${String(e.message || e).slice(0, 160)}`);
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
  const gemessen = ergebnis.listen.filter((z) => z.offen);
  ergebnis.summe = { zeilen: ergebnis.listen.length, gemessen: gemessen.length,
    ok: gemessen.filter((z) => z.verdict === "OK").length, defaut: gemessen.filter((z) => z.verdict === "DEFAUT").length,
    nichtOffen: ergebnis.listen.filter((z) => z.verdict === "NICHT_OFFEN").length,
    gesperrt: ergebnis.listen.filter((z) => z.verdict === "GESPERRT").length,
    unsichtbar: ergebnis.listen.filter((z) => z.verdict === "UNSICHTBAR").length,
    horsFenetre: ergebnis.listen.filter((z) => z.verdict === "HORS_FENETRE").length,
    erreur: ergebnis.listen.filter((z) => z.verdict === "ERREUR").length };
  writeFileSync(join(ROH, `revue-${PHASE}.json`), JSON.stringify(ergebnis, null, 1) + "\n");
  console.log("\nSUMME", JSON.stringify(ergebnis.summe));
}
