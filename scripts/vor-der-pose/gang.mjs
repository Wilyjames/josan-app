// Z3 · 25.12.2026 — CE QUE LES TROIS ESSAIS AVANT LA POSE ONT EN COMMUN (alle-schirme.mjs, --tief, --stadt) : ouvrir l'app d'un profil, attendre qu'elle ait fini, aller à un écran, relever les fautes.
import path from "node:path"; import { ansichtenVon } from "../../src/lib/roles.js";
const ANKUNFT = 3000, OFT = 3;
/** Dans la page : ce qui est à l'écran. `fenster` : le dialogue ouvert, s'il y en a un. */
const LESEN = (streng) => { const sicht = (e) => e.getClientRects().length > 0, haupt = document.querySelector("main") || document.querySelector("#root") || document.body, t = haupt.innerText || "";
  const klage = [...document.querySelectorAll("div.hint, .app-fehler, [data-fehler-schirm]")].filter((e) => sicht(e) && /Dieser Bereich konnte nicht geladen werden|Neue Version verfügbar/.test(e.innerText)).length, g = window.__grenzen || []; window.__grenzen = [];
  const alles = streng ? document.body.innerText : t, m = alles.match(streng ? /\[object Object\]|\bundefined\b|\bNaN\b|Invalid Date/ : /\[object Object\]/);
  return { ort: location.pathname, zeichen: t.replace(/\s+/g, "").length, laedt: [...haupt.querySelectorAll(".skel-lade")].filter(sicht).length, klage, wort: m ? alles.slice(Math.max(0, m.index - 60), m.index + 40).replace(/\s+/g, " ") : null, grenzen: g, gefallen: !document.querySelector("nav") && /Erneut versuchen/.test(document.body.innerText) }; };

/** → { s, p, aus, fertig, messen, merke, gehe, da, menue, ankommen, breite }. `sende(wo)` : le parent sait où l'essai se trouve (et l'arrête s'il ne bouge plus). */
export async function gangAuf(b, { drole, welt, breite = null, nr = "", streng = false, von = 0, aus: anzahl = 1 }, { sende, bilder = null }) {
  const tranche = `${von + 1}/${anzahl}`, B = breite || (drole === "mitarbeiter" ? 390 : 1440), aus = { drole, welt, tranche, breite: B, nr, schirme: [], fehler: [] };
  const s = await b.sitzung({ drole, breite: B, planspiel: false, ruhig: 250 }), p = s.page, teile = new Map(), unterwegs = () => [...teile.values()].some((t) => Date.now() - t < 4000); await p.emulateMedia({ reducedMotion: "reduce" });   // les animations mangent la machine, elles ne changent aucun écran
  let letzte = Date.now(); const stapel = []; let konsole = "";   // teile : les morceaux de l'app en route (un écran se télécharge à son premier affichage) ; un cadre fermé en route ne répond jamais, d'où les 4 s
  p.on("request", (q) => { if (/\/assets\//.test(q.url())) { teile.set(q, Date.now()); letzte = Date.now(); } }); for (const e of ["requestfinished", "requestfailed"]) p.on(e, (q) => { if (teile.delete(q)) letzte = Date.now(); });
  p.on("console", (m) => { if (/error|warning/.test(m.type()) && /\b(Type|Reference|Range)Error\b/.test(m.text())) konsole = m.text(); });
  p.on("pageerror", (e) => stapel.push({ text: String(e.message || e), stapel: String(e.stack || ""), teile: "" }));
  const fertig = async () => { await p.waitForTimeout(80); for (const bis = Date.now() + 9000; Date.now() < bis;) { await s.ruhig(3000, 160); if (!unterwegs() && Date.now() - letzte > 120 && !(await p.evaluate(() => [...document.querySelectorAll(".skel-lade")].some((e) => e.getClientRects().length)).catch(() => true))) break; await p.waitForTimeout(50); } };
  const merke = (schirm, f) => aus.fehler.push({ stapel: "", teile: "", ...f, schirm });
  const messen = async (schirm, { leer = 40 } = {}) => { sende(`${drole} › ${schirm}`); let r = await p.evaluate(LESEN, streng); if (r.zeichen < leer || r.laedt) { await p.waitForTimeout(1500); await fertig(); const g = r.grenzen; r = await p.evaluate(LESEN, streng); r.grenzen.unshift(...g); }
    const f = [...r.grenzen, ...stapel.splice(0)].map((x) => ({ art: "Fehler", ...x })); if (r.klage && !f.length) f.push({ art: "Bereich nicht geladen", text: `Dieser Bereich konnte nicht geladen werden. ${konsole.split("\n")[0]}`.trim(), stapel: konsole });
    if (r.gefallen && !f.length) f.push({ art: "App gefallen", text: `nur noch das Startbild ; ${konsole.split("\n")[0]}`, stapel: konsole });   // la page de départ cache la panne : elle a assez de lettres pour passer pour un écran
    if (r.zeichen < leer) f.push({ art: "leere Seite", text: `${r.zeichen} Zeichen` }); if (r.wort) f.push({ art: "Technik als Text", text: r.wort });
    aus.schirme.push(schirm); const kopf = schirm.split(" › ")[0]; for (const x of f) merke(x.ort && !x.ort.startsWith("/" + kopf) && kopf !== "Stadt" && drole !== "mitarbeiter" ? `${x.ort.split("/")[1]}${schirm === "Start" ? "" : ` (beim Wechsel zu ${schirm})`}` : schirm, x);
    if (f.length && bilder) await s.bild(path.join(bilder, `${drole}-${welt}-${B}-${schirm.replace(/[^a-z0-9_]+/gi, "_").slice(0, 80)}.jpg`)).catch(() => {}); return f.length; };
  const da = () => p.evaluate(() => !!document.querySelector('[data-anker^="menue-eintrag-"]')).catch(() => false); let gefallen = 0;
  /** faux : la page entière est tombée plusieurs fois de suite ; on le dit une fois, on n'y passe pas quatre minutes. */
  const gehe = async (v) => { if (await da()) await p.evaluate((o) => { history.pushState({ josanOrt: o }, "", o); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: o } })); }, "/" + v);
    else { const vorher = aus.schirme.at(-1); if (vorher && !aus.fehler.some((x) => x.schirm === vorher)) (aus.ohneMenue ||= []).push(vorher); if (++gefallen > OFT) { aus.rest = true; return false; } await p.goto(b.APP + "/" + v, { waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 15000 }).catch(() => {}); await fertig(); if (await da()) gefallen = 0; } await fertig(); return true; };   // le menu est revenu : un bouton l'avait seulement caché, on continue
  // L'app lit une grande partie de ses données après coup, 3 à 6 s après l'ouverture : la panne du 25.12. ne tombait qu'à ce moment. Tant qu'elle écrit « wird gezählt », elle n'a pas fini.
  const ankommen = async () => { await fertig(); await p.keyboard.press("Shift");   // le premier geste monte ce que l'app garde pour après les chiffres (lib/appTempo1223.js)
    await p.waitForTimeout(ANKUNFT); for (const bis = Date.now() + 25000; Date.now() < bis;) { if (!(await p.evaluate(() => /wird gezählt/i.test(document.body.innerText)).catch(() => false))) break; await p.waitForTimeout(150); }
    await s.ruhig(8000, 700); await p.waitForTimeout(500); await fertig(); await messen("Start"); };
  /** Les écrans du menu ; celui de départ revient à la fin, avec les données lues entre-temps. Sans menu (la page de départ est tombée) : la liste des droits. */
  const menue = async () => { const l = await p.evaluate(() => [...new Set([...document.querySelectorAll('[data-anker^="menue-eintrag-"]')].map((e) => e.dataset.view))]), start = (await p.evaluate(() => location.pathname)).split("/")[1];
    if (l.length) return l.sort((x, y) => (x === start) - (y === start)); if (!aus.fehler.length) merke("Start", { art: "Menü fehlt", text: "kein Eintrag im Menü" }); return [...ansichtenVon(drole)]; };
  const reiterMa = async () => { const l = await p.evaluate(() => [...new Set([...document.querySelectorAll('[data-anker^="ma-tab-"]')].map((e) => e.dataset.anker.slice(7)))]); if (!l.length) merke("Start", { art: "Leiste fehlt", text: "kein Reiter der Mitarbeiter-App" }); return l; };
  const geheMa = async (n) => { await p.evaluate((x) => [...document.querySelectorAll(`[data-anker="ma-tab-${x}"]`)].find((e) => e.getClientRects().length)?.click(), n); await fertig(); return true; };
  return { s, p, aus, sage: (wo) => sende(`${drole} › ${wo}`), fertig, messen, merke, gehe, da, menue, reiterMa, geheMa, ankommen, breite: B, app: b.APP };
}
