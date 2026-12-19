// ============================================================
//  PLANSPIEL-3 · 19.12.2026 — AUDIT VISUEL DU PLANSPIEL (ordre COORD 01:33 : « le Chef est fâché contre le rendu au téléphone »).
//  Chromium sur un arbre de l'app (défaut : ce dépôt = prod pose m cff1236f3d ; --wurzel=<arbre> pour un autre), scène
//  scripts/planspiel-1219/szene/visuel.html = la scène du banc navigateur de l'hôte avec la carte read_from de PROD
//  (ist-prod-1219-0050.json). DONNÉES INVENTÉES (l'Übungswelt), aucune requête hors 127.0.0.1, rien n'est écrit.
//  Pour chaque profil × largeur × thème × vue (Überblick, Läuft, Mein Platz, Einstellen + fiches Baustelle, Mitarbeiter,
//  Ablauf, Signal ; « Wenn? » exclu : PLANSPIEL-2), relève, dans le Planspiel (.ps1215 et son en-tête) :
//   · debordement  : scrollWidth > clientWidth (+1) — « coupé » (overflow hidden/clip), « défile » (auto/scroll),
//                    « déborde » (visible, un enfant sort du cadre) ; la page qui défile en largeur ;
//   · tronque      : text-overflow: ellipsis effectif, ou line-clamp coupé ;
//   · chevauchement: deux éléments voisins visibles dont les boîtes se recouvrent (> 4 px²), aucun ne contenant l'autre ;
//   · intern       : un id ou un texte interne visible (bau.x, prof.x, clé_1215, snake_case, undefined, NaN, uuid…) ;
//   · null         : un « 0 » visible, avec son contexte (à trier : 0 mesuré ou « nicht gelesen » ?) ;
//   · klein        : texte < 12 px ; cible tactile < 44 px (largeurs ≤ 414) ;
//   · kontrast     : contraste < 4,5 (texte normal) ou < 3 (≥ 24 px, ou ≥ 18,66 px gras), fond effectif des ancêtres.
//  Le texte peint dans le <canvas> de la ville n'est pas mesurable ici : il est dit « non mesuré ».
//  Usage : node scripts/planspiel-1219/visuel-390.mjs [--wurzel=<arbre>] [--profile=…] [--breiten=360,390,414,1280]
//          [--aus=docs/plan-1217/pose-m/visuel-390] [--ohne-bilder] [--kein-bericht] [--nur-bericht] [--fix] [--innen] [--ziele=id,…] [--an=clé1,clé2] [--bericht=<md>]   (les deux derniers : le banc visuel-1219)
//  Sortie : <aus>/befunde.json, <aus>/captures/*.jpg, docs/plan-1217/pose-m/PLANSPIEL-VISUEL-390.md.
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const DEPOT = path.resolve(HIER, "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const WURZEL = path.resolve(typeof ARG.wurzel === "string" ? ARG.wurzel : DEPOT);
const PROFILE = (typeof ARG.profile === "string" ? ARG.profile : "chefin,master,teamleiter,einsatzleiter,verwaltung").split(",").filter(Boolean);
const BREITEN = (typeof ARG.breiten === "string" ? ARG.breiten : "360,390,414,1280").split(",").map(Number);
const THEMEN = ["hell", "dunkel"];
const AUS = path.resolve(DEPOT, typeof ARG.aus === "string" ? ARG.aus : "docs/plan-1217/pose-m/visuel-390");
const BERICHT = path.resolve(DEPOT, typeof ARG.bericht === "string" ? ARG.bericht : "docs/plan-1217/pose-m/PLANSPIEL-VISUEL-390.md");   // --bericht=<md> : un autre rapport (après correctifs)
const CAP = path.relative(path.dirname(BERICHT), path.join(AUS, "captures")).split(path.sep).join("/");
const SZENE_REL = "scripts/planspiel-1219/szene";
const REITER = [["ueberblick", "Überblick"], ["laeuft", "Läuft"], ["platz", "Mein Platz"], ["stellen", "Einstellen"]];
const FICHEN = [["baustelle", "Baustelle", "bs.A"], ["mitarbeiter", "Mitarbeiter", "prof.mitarbeiter"], ["ablauf", "Ablauf (Netz der Abläufe)", "netz"], ["signal", "Signal", "ort.kanal"]];
// LIVRAISON §B (--innen) : les intérieurs (couche .pli) — les fiches ci-dessus plus les lieux dont l'intérieur est de PLANSPIEL-3 ;
// --ziele=id1,id2 pour une autre liste
const INNEN_ZIELE = typeof ARG.ziele === "string" ? ARG.ziele.split(",").filter(Boolean).map((id) => [id.replace(/[^a-z0-9]+/gi, "-"), id, id])
  : [...FICHEN, ["i-unterkunft", "Unterkunft", "prof.unterkunft"], ["i-fahrgemeinschaft", "Fahrgemeinschaft", "prof.fahrgemeinschaft"], ["i-fuhrpark", "Fuhrpark", "prof.fuhrpark"], ["i-kraftstoff", "Kraftstoff", "prof.kraftstoff"], ["i-material", "Material", "prof.material"], ["i-qm", "QM", "prof.qm"], ["i-verwaltung", "Verwaltung", "prof.verwaltung"], ["i-teamleiter", "Teamleiter", "prof.teamleiter"], ["i-chefin", "Geschäftsführung", "prof.chefin"], ["q-quartiere", "Quartiere (V2)", "@quartiere"], ["q-zentrale", "Zentrale (Autopilot)", "@zentrale"]];   // §B : quartiere_echt / quartier_autopilot, ouverts par PL.innenStart
// captures : toutes à 390 ; aux autres largeurs, chefin seulement (le rapport reste lisible)
const MIT_BILD = (p, b) => !ARG["ohne-bilder"] && (b === 390 || p === "chefin");

/** Le relevé, exécuté DANS la page. `wurzel` = sélecteur de la zone mesurée ; `mobil` = cible tactile mesurée. */
function relevePage({ mobil }) {
  const zone = [...document.querySelectorAll(".ps1215, .pl-seite, .pl-kopf, .pl-fragen, .pli, .ps-pult, [data-geste^='planspiel-reiter']")];   // §B : .ps-pult = le Steuerpult (planspiel:pupitre_1217), sous la ville
  const raus = new Set();
  const sichtbar = (e) => { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const name = (e) => { let s = e.tagName.toLowerCase(); if (e.classList.length) s += "." + [...e.classList].slice(0, 3).join("."); for (const a of ["data-o", "data-frage", "data-geh", "data-reiter", "data-f", "data-geste"]) if (e.hasAttribute(a)) { s += `[${a}=${e.getAttribute(a)}]`; break; } return s; };
  const pfad = (e) => { const t = []; let x = e; for (let i = 0; x && x !== document.body && i < 4; i++, x = x.parentElement) t.unshift(name(x)); return t.join(" > "); };
  const text = (e) => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
  const alle = [];
  for (const z of zone) for (const e of [z, ...z.querySelectorAll("*")]) { if (raus.has(e)) continue; raus.add(e); if (e.closest("svg") && e.tagName.toLowerCase() !== "svg") continue; if (e.tagName === "CANVAS" || e.tagName === "STYLE" || e.tagName === "SCRIPT") continue; if (sichtbar(e)) alle.push(e); }
  const B = [];
  const add = (art, e, extra = {}) => B.push({ art, wo: pfad(e), text: text(e), ...extra });
  const seite = { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth };
  if (seite.scrollWidth > seite.innerWidth + 1) B.push({ art: "debordement", wo: "page", text: "", mal: "page", px: seite.scrollWidth - seite.innerWidth });
  // ① débordement + ② tronqué
  for (const e of alle) {
    const s = getComputedStyle(e);
    if (e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1 && e.tagName !== "svg" && !e.closest("details:not([open]) > :not(summary)")) {   // le contenu d'un <details> fermé n'est pas à l'écran
      const ox = s.overflowX;
      const mal = ox === "hidden" || ox === "clip" ? "coupé" : ox === "auto" || ox === "scroll" ? "défile" : "déborde";
      if (s.textOverflow === "ellipsis") add("tronque", e, { mal: "ellipsis", px: e.scrollWidth - e.clientWidth });
      else add("debordement", e, { mal, px: e.scrollWidth - e.clientWidth, w: e.clientWidth });
    }
    if (s.webkitLineClamp && s.webkitLineClamp !== "none" && e.scrollHeight > e.clientHeight + 1) add("tronque", e, { mal: "line-clamp" });
    // texte dont la boîte sort de la fenêtre à droite (coupé par le bord)
    const r = e.getBoundingClientRect();
    if (r.right > window.innerWidth + 1 && r.left < window.innerWidth && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) add("debordement", e, { mal: "hors écran", px: Math.round(r.right - window.innerWidth) });
  }
  // ③ chevauchement entre frères visibles (feuilles porteuses de texte ou de geste)
  const traeger = alle.filter((e) => e.matches("button, a, [role=button], li, span, b, em, i, h1, h2, h3, p, label") && !e.closest("button *, a *"));
  const jeEltern = new Map();
  for (const e of traeger) { const p = e.parentElement; if (!jeEltern.has(p)) jeEltern.set(p, []); jeEltern.get(p).push(e); }
  for (const l of jeEltern.values()) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const a = l[i].getBoundingClientRect(), b = l[j].getBoundingClientRect();
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w > 2 && h > 2 && w * h > 4 && getComputedStyle(l[i]).position !== "absolute" && getComputedStyle(l[j]).position !== "absolute") add("chevauchement", l[i], { mit: `${name(l[j])} « ${text(l[j]).slice(0, 30)} »`, px: Math.round(w * h) });
  }
  // ③b la ville (SVG) : étiquettes <text> qui se recouvrent (chips différents) ou coupées par le cadre visible de la ville
  const buehne = document.querySelector(".ps1215 .pl-karte, .ps1215 #pl-buehne") || document.querySelector(".ps1215 svg");
  if (buehne) {
    const rb = buehne.getBoundingClientRect();
    const sicht = { l: Math.max(rb.left, 0), r: Math.min(rb.right, window.innerWidth), o: Math.max(rb.top, 0), u: Math.min(rb.bottom, window.innerHeight) };
    const seiteR = document.querySelector(".pl-seite:not([hidden])"); const decke = seiteR ? seiteR.getBoundingClientRect().top : Infinity;
    const T = [...buehne.querySelectorAll("text")].filter((t) => t.textContent.trim() && sichtbar(t)).map((t) => ({ t, r: t.getBoundingClientRect(), g: t.closest("g[data-o]") || t.parentElement }))
      .filter((x) => x.r.right > sicht.l && x.r.left < sicht.r && x.r.bottom > sicht.o && x.r.top < Math.min(sicht.u, decke));
    const nm = (x) => `svg text « ${x.t.textContent.trim().slice(0, 30)} »${x.g && x.g.dataset && x.g.dataset.o ? ` [data-o=${x.g.dataset.o}]` : ""}`;
    for (const x of T) if (x.r.left < sicht.l - 1 || x.r.right > sicht.r + 1) B.push({ art: "debordement", mal: "étiquette coupée (bord de la ville)", wo: nm(x), text: x.t.textContent.trim().slice(0, 40), px: Math.round(Math.max(sicht.l - x.r.left, x.r.right - sicht.r)) });
    for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
      if (T[i].g === T[j].g) continue;
      const a = T[i].r, b = T[j].r; const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (w > 2 && h > 2) B.push({ art: "chevauchement", wo: nm(T[i]), text: T[i].t.textContent.trim().slice(0, 40), mit: nm(T[j]), px: Math.round(w * h) });
    }
  }
  // ③c le même libellé deux fois dans une ligne (titre répété à droite)
  for (const e of alle) { const k = [...e.children].filter((c) => sichtbar(c)).map((c) => text(c)).filter((t) => t && !/^nicht (gelesen|gemessen)\.?$/.test(t)); if (k.length >= 2 && new Set(k).size < k.length) add("intern", e, { treffer: `doublon « ${k.find((x, i) => k.indexOf(x) !== i).slice(0, 40)} »` }); }
  // ④ textes internes, ⑤ zéros : sur les nœuds texte visibles
  const INTERN = [/\b(bau|bs|prof|ma|sig|org|rk|bed|zw|kat|ort|kette|netz|ap|hand|ring|mitarbeiter)\.[a-z0-9_-]{2,}/i, /\b(undefined|null|NaN)\b/, /\[object /, /\b[a-z]+:[a-z0-9_]+_1[0-9]{3}\b/, /\b[a-z]{2,}_[a-z]{2,}(?:_[a-z0-9]+)*\b/, /\b[0-9a-f]{8}-[0-9a-f]{4}-/i, /\bent-[0-9a-f]{16}\b/];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const gesehen = new Set();
  for (let n = tw.nextNode(); n; n = tw.nextNode()) {
    const e = n.parentElement; if (!e || !raus.has(e) || !alle.includes(e)) continue;
    const t = n.textContent.replace(/\s+/g, " ").trim(); if (!t) continue;
    for (const re of INTERN) { const m = re.exec(t); if (m && !gesehen.has(`i${m[0]}${pfad(e)}`)) { gesehen.add(`i${m[0]}${pfad(e)}`); add("intern", e, { treffer: m[0] }); } }
    const ctx = (e.closest("li, button, p, div") || e); const satz = text(ctx);
    if (/(^|[^\d.,:/(–-])0(?![\d.,:%–-])/.test(t) && !gesehen.has(`0${satz}`)) { gesehen.add(`0${satz}`); add("null", e, { kontext: satz }); }
  }
  // ⑥ taille, cible tactile ; ⑦ contraste
  const farbe = (c) => { const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(c); return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const grund = (e) => { const st = []; for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.backgroundImage && s.backgroundImage !== "none") return null; const c = farbe(s.backgroundColor); if (c && c[3] > 0) { st.push(c); if (c[3] >= 1) break; } } let r = [255, 255, 255]; if (document.documentElement.dataset.theme === "dark" && !st.length) r = [20, 20, 20]; for (const c of st.reverse()) r = [0, 1, 2].map((k) => c[k] * c[3] + r[k] * (1 - c[3])); return r; };
  for (const e of alle) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const s = getComputedStyle(e), fs = parseFloat(s.fontSize), fett = Number(s.fontWeight) >= 700;
    if (fs < 12) add("klein", e, { mal: "schrift", px: Math.round(fs * 10) / 10 });
    const v = farbe(s.color), g = grund(e);
    if (v && g) { const vv = [0, 1, 2].map((k) => v[k] * v[3] + g[k] * (1 - v[3])); const a = lum(vv), b = lum(g); const k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); const gross = fs >= 24 || (fett && fs >= 18.66); if (k < (gross ? 3 : 4.5)) add("kontrast", e, { k: Math.round(k * 100) / 100, soll: gross ? 3 : 4.5 }); }
  }
  if (mobil) for (const e of alle.filter((x) => x.matches("button, a[href], [role=button], input, [tabindex='0']"))) { const r = e.getBoundingClientRect(), pa = getComputedStyle(e, "::after"), pw = pa.content && pa.content !== "none" && pa.position === "absolute" ? parseFloat(pa.width) || 0 : 0, ph = pw ? parseFloat(pa.height) || 0 : 0; if (Math.max(r.height, ph) < 44 || Math.max(r.width, pw) < 44)   /* zone de toucher : la boîte, ou son ::after absolu */ add("klein", e, { mal: "cible", px: `${Math.round(r.width)}×${Math.round(r.height)}` }); }
  return { seite, befunde: B };
}

async function zustand(browser, basis, profil, breite, thema) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite <= 414 ? 844 : 900 }, colorScheme: thema === "dunkel" ? "dark" : "light", timezoneId: "Europe/Berlin", locale: "de-DE", hasTouch: breite <= 414, isMobile: breite <= 414, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const fehler = [], fremd = [];
  page.on("pageerror", (e) => fehler.push(e.message.slice(0, 160)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.host); return r.abort(); });
  await page.goto(`${basis}/${SZENE_REL}/visuel.html?p=${profil}${thema === "dunkel" ? "&dark=1" : ""}${ARG.fix ? "&fix=1" : ""}${ARG.innen ? "&innen=1" : ""}${typeof ARG.an === "string" ? `&an=${encodeURIComponent(ARG.an)}` : ""}`, { timeout: 180000 });
  await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 180000 });
  await page.waitForTimeout(1200);
  // le « So geht's » d'accueil : fermé une fois (il n'est pas une vue)
  const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click(); await page.waitForTimeout(200); }
  const out = [];
  const messen = async (vue, titel) => {
    await page.waitForTimeout(500);
    const r = await page.evaluate(relevePage, { mobil: breite <= 414 });
    let bild = null;
    if (MIT_BILD(profil, breite)) { bild = `captures/${profil}-${breite}-${thema}-${vue}.jpg`; await page.screenshot({ path: path.join(AUS, bild), type: "jpeg", quality: 55 }); }
    // le texte de la vue (panneau ouvert) : la preuve « clé AUS = le même texte qu'en prod » compare ceci entre deux arbres
    const text = await page.evaluate(() => { const x = document.querySelector(".pli") || document.querySelector(".pl-innen") || document.querySelector(".pl-seite:not([hidden])"); const p = document.querySelector(".ps-pult"); return [x, p].filter(Boolean).map((e) => e.innerText.replace(/\s+/g, " ").trim()).join(" ¶ "); });   // §B : + le texte du Steuerpult s'il est là (AUS : absent, texte inchangé)
    out.push({ profil, breite, thema, vue, titel, bild, text, ...r });
  };
  for (const [k, t] of REITER) { const b = await page.$(`button[data-frage="${k}"]`); if (!b) { out.push({ profil, breite, thema, vue: k, titel: t, fehlt: true, befunde: [] }); continue; } await b.click(); await messen(k, t); }
  for (const [k, t, id] of (ARG.innen ? INNEN_ZIELE : FICHEN)) {
    let ok = false;
    // le geste d'un doigt sur la maison (pointerdown, pointerup, click) — le chemin du téléphone ; Entrée seule n'ouvre rien en prod
    ok = await page.evaluate((i) => { if (i[0] === "@") { const PL = window.PL; return !!(PL && typeof PL.innenStart === "function" && PL.innenStart(i.slice(1))); } const g = document.querySelector(`.ps1215 .o[data-o="${i}"]`); if (!g) return false;
      for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; }, id);
    if (!ok) { out.push({ profil, breite, thema, vue: k, titel: t, fehlt: true, befunde: [] }); continue; }
    // --innen : l'intérieur (couche .pli) ; sinon la fiche. Un lieu sans intérieur ouvre sa fiche : compté tel quel (vue « …·fiche »)
    ok = await page.waitForFunction((innen) => { const p = innen && (document.querySelector(".pli") || document.querySelector(".pl-innen")); if (p && p.innerText.trim().length > 0 && !/Wird gelesen/.test(p.innerText)) return true; const b = document.querySelector(".pl-seite:not([hidden]) .pl-blatt"); return !!b && b.innerText.trim().length > 0; }, !!ARG.innen, { timeout: 15000 }).then(() => true, () => false);
    if (!ok) { out.push({ profil, breite, thema, vue: k, titel: t, fehlt: true, befunde: [] }); continue; }
    const innenOffen = ARG.innen ? await page.evaluate(() => !!(document.querySelector(".pli") || document.querySelector(".pl-innen"))) : false;
    await messen(innenOffen || !ARG.innen ? k : `${k}·fiche`, innenOffen || !ARG.innen ? t : `${t} (fiche, kein Inneres)`);
    await page.keyboard.press("Escape"); await page.waitForTimeout(300);
    if (ARG.innen) for (let n = 0; n < 3 && (await page.evaluate(() => !!(document.querySelector(".pli") || document.querySelector(".pl-innen")))); n++) { await page.keyboard.press("Escape"); await page.waitForTimeout(400); }
  }
  await ctx.close();
  return { out, fehler, fremd };
}

// Ce que le DOM ne mesure pas (forme, sens), relevé À L'ŒIL sur les captures de CE relevé — chaque ligne nomme sa capture.
const AUGE = [
  ["Onglets d'une fiche sur deux rangées", "Au téléphone, « Was ist das? · Was passiert hier? · Einstellen · Was wäre, wenn? » passe sur deux lignes ; le trait de l'onglet actif se retrouve sur la seconde (la finition de la porte pose flex-wrap).", "chefin-360-hell-signal.jpg"],
  ["Sous-titres des gares hors de leur pastille", "Les gares 1–7 de la ville : « Ist nicht gelesen » / « Lohn · nur sichtbar » sortent de la pastille et se lisent sur les maisons voisines (mesuré aussi : étiquettes coupées par le bord, chevauchements).", "chefin-414-dunkel-ueberblick.jpg"],
  ["Noms internes dans « Einstellen »", "La carte Einstellen montre des noms de chantier : « MA1 · Mein Stand (Zwilling MA) », « MA2 · MaZwilling (Bande + Tiroir in …) », « Regel 10 · Terrain », la clé brute « mitarbeitergespraech », et « Hier gestellt · 449 » (un nombre sans unité).", "chefin-1280-hell-mitarbeiter.jpg"],
  ["Carte crème dans un panneau sombre", "La carte Einstellen garde la crème de la maquette V23 dans le panneau sombre ; ses gris (2,4–2,9:1) et son or foncé (4,3:1) ne passent pas le contraste 4,5:1.", "chefin-390-hell-ablauf.jpg"],
  ["« Mein Platz » : « keins », « keine », « nicht gelesen » mêlés", "« Kette der Stunde: keins » (mot fautif, et inventé quand rien n'est lu), « Bedingungen: keine » de même ; « Schritte: nicht gelesen » au-dessus de « Deine offenen Schritte · 2 ».", "chefin-390-hell-platz.jpg"],
  ["La ville réduite à une bande au téléphone", "Une fiche ou une question ouverte couvre la ville : il en reste une bande d'environ 130 px ; l'élément choisi y est à peine visible (forme du panneau, poignée « Karte kleiner oder größer »).", "chefin-390-hell-baustelle.jpg"],
];

async function main() {
  if (ARG["nur-bericht"]) { const d = JSON.parse(fs.readFileSync(path.join(AUS, "befunde.json"), "utf8")); bericht(d.zustaende, d.fehler, d.fremd); return; }
  fs.mkdirSync(path.join(AUS, "captures"), { recursive: true });
  // la scène est servie depuis l'arbre mesuré
  const ziel = path.join(WURZEL, SZENE_REL);
  if (path.resolve(ziel) !== path.resolve(HIER, "szene")) { fs.mkdirSync(ziel, { recursive: true }); for (const f of fs.readdirSync(path.join(HIER, "szene"))) fs.copyFileSync(path.join(HIER, "szene", f), path.join(ziel, f)); }
  const { paieAttrappe } = await import(path.join(WURZEL, "scripts/paie-attrappe/vite-plugin.mjs"));   // C3 K-BANCS-ATTRAPE 19.12 : la paie servie par son NOM, jamais lue (comme c3/rebase-planspiel-relais-boden)
  const server = await createServer({ root: WURZEL, plugins: [paieAttrappe()], configFile: path.join(WURZEL, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
  await server.listen();
  const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
  const browser = await chromium.launch();
  const alle = [], fehler = [], fremd = [];
  try {
    for (const p of PROFILE) for (const b of BREITEN) for (const t of THEMEN) {
      const r = await zustand(browser, basis, p, b, t);
      alle.push(...r.out); fehler.push(...r.fehler); fremd.push(...r.fremd);
      process.stderr.write(`${p} ${b} ${t} : ${r.out.reduce((n, x) => n + x.befunde.length, 0)} relevés\n`);
    }
  } finally { await browser.close(); await server.close(); }
  const quelle = WURZEL === DEPOT ? "ce dépôt" : path.basename(WURZEL);
  fs.writeFileSync(path.join(AUS, "befunde.json"), JSON.stringify({ quelle, am: new Date().toISOString(), fehler, fremd: [...new Set(fremd)], zustaende: alle }, null, 1) + "\n");
  if (!ARG["kein-bericht"]) bericht(alle, fehler, [...new Set(fremd)]);
}

/** Le rapport : les défauts UNIQUES (art + endroit), avec où ils apparaissent et une capture. */
function bericht(alle, fehler, fremd) {
  const je = new Map();
  // faux positif écarté : deux valeurs identiques dans une liste de définitions (« nicht gelesen » sous deux étiquettes)
  for (const z of alle) for (const b of z.befunde) { if (b.art === "intern" && /dl\.pl-dl$/.test(b.wo)) continue;
    const k = `${b.art}|${b.mal || ""}|${b.wo}|${b.art === "intern" ? b.treffer : b.art === "null" ? b.kontext : ""}`;
    if (!je.has(k)) je.set(k, { ...b, wo_: [], bild: null });
    const x = je.get(k); x.wo_.push(`${z.profil}/${z.breite}/${z.thema}/${z.vue}`); if (!x.bild && z.bild) x.bild = z.bild;
  }
  const ART = [["debordement", "Débordements (scrollWidth > clientWidth)"], ["tronque", "Textes tronqués"], ["chevauchement", "Chevauchements"], ["intern", "Ids ou textes internes visibles"], ["null", "« 0 » visibles (à trier : mesuré ou « nicht gelesen » ?)"], ["klein", "Tailles (texte < 12 px, cible < 44 px)"], ["kontrast", "Contrastes insuffisants"]];
  const kurz = (l) => { const s = new Set(l.map((w) => w.split("/")[1])), t = new Set(l.map((w) => w.split("/")[2])), v = new Set(l.map((w) => w.split("/")[3])), p = new Set(l.map((w) => w.split("/")[0])); return `${[...p].join(",")} · ${[...s].join(",")} · ${[...t].join(",")} · ${[...v].join(",")} (${l.length})`; };
  const esc = (s) => String(s == null ? "" : s).replace(/\|/g, "\\|").replace(/</g, "&lt;");
  const L = ["# Planspiel · audit visuel (téléphone et bureau) — PLANSPIEL-3, 19.12.2026",
    "", "> Généré par `scripts/planspiel-1219/visuel-390.mjs` (ne pas éditer à la main). Ordre de COORD 01:33.", "",
    `Build mesuré : **${alle.length ? JSON.parse(fs.readFileSync(path.join(AUS, "befunde.json"), "utf8")).quelle : "?"}** · clés : carte read_from de prod \`ist-prod-1219-0050.json\` + 7 clés allumées à 01:40 (en prod, les intérieurs « innen » sont AUS : une ouverture montre la fiche de prod).`,
    `Profils : ${PROFILE.join(", ")} · largeurs : ${BREITEN.join(", ")} · thèmes : clair, sombre · vues : ${REITER.map((r) => r[1]).join(", ")} + fiches ${FICHEN.map((f) => f[1]).join(", ")}. « Wenn? » exclu (PLANSPIEL-2).`,
    `Données inventées (Übungswelt de la ville), aucune requête hors 127.0.0.1 (${fremd.length ? `hôtes bloqués : ${fremd.join(", ")}` : "0 hôte bloqué"}), erreurs de page : ${fehler.length}.`,
    "Le texte peint dans le <canvas> de la ville (étiquettes des maisons) n'est pas mesurable par le DOM : **non mesuré** ici, vu sur les captures.", "",
    "## Synthèse", "", "| Catégorie | Défauts uniques | Occurrences |", "|---|---|---|"];
  for (const [a, t] of ART) { const l = [...je.values()].filter((x) => x.art === a); L.push(`| ${t} | ${l.length} | ${l.reduce((n, x) => n + x.wo_.length, 0)} |`); }
  const seiten = alle.filter((z) => z.befunde.some((b) => b.wo === "page"));
  L.push("", `Page qui défile en largeur : ${seiten.length ? seiten.map((z) => `${z.profil}/${z.breite}/${z.thema}/${z.vue}`).join(", ") : "jamais"}.`);
  for (const [a, t] of ART) {
    const l = [...je.values()].filter((x) => x.art === a).sort((x, y) => y.wo_.length - x.wo_.length);
    L.push("", `## ${t}`, "");
    if (!l.length) { L.push("Aucun."); continue; }
    L.push("| Où (élément) | Texte | Détail | Vu dans (profils · largeurs · thèmes · vues) | Capture |", "|---|---|---|---|---|");
    for (const x of l.slice(0, 80)) {
      const det = a === "debordement" ? `${x.mal} · +${x.px} px${x.w ? ` (cadre ${x.w} px)` : ""}` : a === "tronque" ? x.mal : a === "chevauchement" ? `avec ${x.mit} · ${x.px} px²` : a === "intern" ? `« ${x.treffer} »` : a === "null" ? `« ${x.kontext} »` : a === "klein" ? `${x.mal} ${x.px}${x.mal === "schrift" ? " px" : ""}` : `${x.k} (soll ≥ ${x.soll})`;
      L.push(`| \`${esc(x.wo)}\` | ${esc(x.text)} | ${esc(det)} | ${esc(kurz(x.wo_))} | ${x.bild ? `[jpg](${CAP.replace(/\/captures$/, "")}/${x.bild})` : "—"} |`);
    }
    if (l.length > 80) L.push("", `… et ${l.length - 80} autres (voir visuel-390/befunde.json).`);
  }
  L.push("", "## Relevé à l'œil (ce que le DOM ne mesure pas)", "", "| Défaut | Ce qu'on voit | Capture |", "|---|---|---|",
    ...AUGE.map(([a, b, c]) => `| ${esc(a)} | ${esc(b)} | [jpg](${CAP}/${c}) |`));
  L.push("", "## Captures à 390", "", ...PROFILE.flatMap((p) => [`- ${p} : ${[...REITER, ...FICHEN].map(([k, t]) => `${t} ([clair](${CAP}/${p}-390-hell-${k}.jpg) · [sombre](${CAP}/${p}-390-dunkel-${k}.jpg))`).join(" · ")}`]));
  fs.writeFileSync(BERICHT, L.join("\n") + "\n");
}

main().catch((e) => { console.error(e); process.exit(1); });
