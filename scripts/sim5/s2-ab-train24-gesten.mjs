// ============================================================
//  SIM5 · S2 · A/B DU TRAIN 24 — LA MOITIÉ « APRÈS », PAR LE GESTE.
//
//  CE QUE CETTE PASSE PROUVE, ET POURQUOI AUCUNE AUTRE NE LE PEUT.
//  Le train 24 ajoute quatre champs `grund: <variable>` à quatre appels de
//  `logEreignis` (azk.js:118, :159 ; sonderfall.js:92, :133). Une VALEUR
//  passée en variable ne laisse aucun littéral neuf dans le paquet : le
//  correctif ne se prouve donc pas en lisant le morceau servi, il se prouve
//  en PROVOQUANT les gestes et en relisant le journal.
//
//  LES QUATRE CODES, ET EUX SEULS :
//    azk_korrektur_gesetzt · azk_korrektur_zurueckgenommen
//    lohn_sonderfall_gesetzt · lohn_sonderfall_aufgehoben
//
//  LE TÉMOIN NÉGATIF, QUI NE DOIT PAS BOUGER : `azk_korrektur` (sans
//  suffixe), émis par `NachweisTab.jsx:168-174` quand on règle l'AZK du mois
//  PRÉCÉDENT à la main. Celui-là passait DÉJÀ un `grund` avant la pose (lot
//  QM, bloc 6 : 2 lignes sur 2 avec `💬`). On ne le provoque pas, et on le
//  compte À PART. Comme `azk_korrektur` est un PRÉFIXE des deux codes
//  corrigés, tout se compte EN ÉGALITÉ EXACTE sur `data-wert` — jamais par
//  sous-chaîne, jamais par la recherche de l'écran (qui, elle, cherche dans
//  Aktion, Grund et Bezug à la fois).
//
//  LES GESTES SONT RÉELS, ET ILS SE NEUTRALISENT. Chaque pose est suivie de
//  sa reprise : la correction AZK est posée puis reprise (le solde revient
//  où il était — la ligne reste, marquée, parce que le magasin est
//  append-only et que c'est sa doctrine), le Sonderfall est posé puis levé
//  (la journée repaie à la règle). Les motifs disent en toutes lettres ce
//  qu'ils sont. Aucun rôle, aucune affectation, aucune donnée de personnel
//  n'est touchée.
//
//  LA GARDE RÉSEAU DU JEU À BLANC N'EST PAS POSÉE, ET C'EST VOULU :
//  `netz.mjs` le dit lui-même — « Cette garde ne vit QU'À BLANC. Au jeu
//  réel, rien n'est routé : les gestes doivent écrire. » On OBSERVE les
//  écritures au lieu de les arrêter : méthode, chemin, statut, jamais un
//  en-tête ni un jeton (CONSIGNES-SIM5 §7).
//
//  Usage :
//    node scripts/sim5/s2-ab-train24-gesten.mjs --mensch "Alice Muster" \
//         [--sonderfall-mensch "…"] [--sonderfall-monat-pas 0] [--url …]
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { navigieren, fensterSchliessen, refusGelesen } from "../v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../v10/lauf4/ecran/chromium-resoudre.mjs";
import { chaineLesen, garde, morceauImFenster } from "./s2-ab-train24-garde.mjs";
import { bisFakt, wahlWaehlen } from "./s2-ab-train24-erkunden.mjs";
import { azkPanelInDerSeite, detailInDerSeite } from "./s2-ab-train24-diag.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-lohn@josan-test.invalid";
const KURZ = "p-rolle-lohn";
const MINDEST_PFLICHT_AB = "2026-10-22";
const PLAFOND = 150; // VerlaufView.jsx:253 — la fenêtre vive de l'écran
const ZIEL = ["azk_korrektur_gesetzt", "azk_korrektur_zurueckgenommen",
  "lohn_sonderfall_gesetzt", "lohn_sonderfall_aufgehoben"];
const ZEUGE = "azk_korrektur"; // le témoin négatif — PRÉFIXE des deux premiers
const CODES = [...ZIEL, ZEUGE];
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

/** Les motifs. Ils disent ce qu'ils sont ; le journal est lu par des
 *  humains, et une mesure qui se cache dans un journal d'argent est une
 *  mesure malhonnête. */
const MOTIV = {
  azk_setzen: "SIM5 A/B Zug 24 — Messung der Spalte Grund im Verlauf; diese Korrektur wird sofort zurückgenommen (Saldo-Wirkung null)",
  azk_zurueck: "SIM5 A/B Zug 24 — Rücknahme der Messkorrektur; das Arbeitszeitkonto steht wieder wie zuvor",
  sf_setzen: "SIM5 A/B Zug 24 — Messung der Spalte Grund im Verlauf; dieser Sonderfall wird sofort aufgehoben",
  sf_aufheben: "SIM5 A/B Zug 24 — Aufhebung der Messmarkierung; der Tag zahlt wieder nach der Regel",
};

/** Choisir une option dans la N-ième JosanWahl d'une barre. `:nth-of-type`
 *  ne sert à rien ici (les boutons ne sont pas frères du même type) : on
 *  prend la liste et son index, ce qui est ce qu'on voulait dire. */
async function wahlNr(page, sel, nr, wert) {
  const knoepfe = await page.$$(sel);
  const k = knoepfe[nr];
  if (!k) return { ok: false, grund: `la liste n°${nr} est absente (${knoepfe.length} liste(s) sous « ${sel} »)` };
  await k.click(); await warten(900);
  const ziel = await page.$(`[role='listbox'] button[role='option'][data-wert="${String(wert).replace(/"/g, '\\"')}"]`);
  if (!ziel) { await k.click().catch(() => {}); return { ok: false, grund: `option « ${wert} » absente de la feuille` }; }
  await ziel.click(); await warten(2000);
  return { ok: true };
}

/** Les options de la N-ième JosanWahl d'une barre. */
async function wahlNrOptionen(page, sel, nr) {
  const knoepfe = await page.$$(sel);
  const k = knoepfe[nr];
  if (!k) return { ok: false, grund: `la liste n°${nr} est absente (${knoepfe.length} liste(s))`, optionen: [] };
  await k.click(); await warten(900);
  const optionen = await page.evaluate(() => {
    const blatt = document.querySelector("[role='listbox']");
    return blatt ? Array.from(blatt.querySelectorAll("button[role='option']")).map((o) => ({
      wert: o.getAttribute("data-wert"), text: String(o.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) })) : null;
  });
  await k.click().catch(() => {}); await warten(400);
  return optionen ? { ok: true, optionen } : { ok: false, grund: "la feuille [role=listbox] ne s'est pas ouverte", optionen: [] };
}

/** La boîte de la maison (`frage()`), jamais un prompt : on remplit son
 *  champ et on clique SON bouton — `.frage-box`, `.inp.frage-voll`,
 *  `.m-actions .btn-prim` (components/Bestaetigen.jsx). */
async function frageBeantworten(page, text, { sekunden = 30 } = {}) {
  const da = await bisFakt(page, () => ({ fertig: !!document.querySelector(".frage-box .inp.frage-voll") }), { sekunden, taktMs: 500 });
  if (!da.ok) return { ok: false, grund: "la boîte de question ne s'est pas ouverte (aucun .frage-box .inp.frage-voll)" };
  await page.fill(".frage-box .inp.frage-voll", text);
  const getippt = await page.evaluate(() => (document.querySelector(".frage-box .inp.frage-voll") || {}).value || "");
  if (getippt !== text) return { ok: false, grund: `le champ de la boîte n'a pas pris le motif (${getippt.length} signes posés sur ${text.length})` };
  const klick = await page.evaluate(() => {
    const b = document.querySelector(".frage-box .m-actions .btn-prim");
    if (!b) return { da: false };
    if (b.disabled) return { da: true, gesperrt: true };
    b.click(); return { da: true, gesperrt: false };
  });
  if (!klick.da) return { ok: false, grund: "la boîte n'a pas de bouton de confirmation" };
  if (klick.gesperrt) return { ok: false, grund: "le bouton de confirmation de la boîte était désactivé : rien n'a été envoyé" };
  return { ok: true };
}

/** Les écritures retombées : `window.__josanInFlight` à zéro. On attend le
 *  FAIT, jamais une durée devinée (20 à 135 s sur ce staging, c'est mesuré). */
async function schreibungenAbgesetzt(page, { sekunden = 180 } = {}) {
  return bisFakt(page, () => {
    const n = typeof window.__josanInFlight === "number" ? window.__josanInFlight : null;
    return { fertig: n === 0 || n === null, inFlight: n };
  }, { sekunden, taktMs: 1000 });
}

/** Le Verlauf, compté PAR ÉGALITÉ EXACTE sur `data-wert`. */
export function verlaufInDerSeite() {
  const t = (e) => String((e && e.textContent) || "").replace(/\s+/g, " ").trim();
  const zeilen = Array.from(document.querySelectorAll("[data-anker='verlauf-zeile']"));
  const pro = {};
  for (const z of zeilen) {
    const a = z.getAttribute("data-wert"); // la valeur BRUTE, jamais un libellé
    const k = a === null ? "(ohne data-wert)" : a;
    if (!pro[k]) pro[k] = { zeilen: 0, mit_grund: 0, etikett: null, beispiel_grund: [] };
    pro[k].zeilen += 1;
    if (!pro[k].etikett) pro[k].etikett = t(z.querySelector(".vlf-akt"));
    const g = z.querySelector(".vlf-grund");
    if (g) { pro[k].mit_grund += 1; if (pro[k].beispiel_grund.length < 3) pro[k].beispiel_grund.push(t(g).replace(/^💬\s*/, "").slice(0, 140)); }
  }
  return { fertig: zeilen.length > 0, zeilen_gesamt: zeilen.length, am_plafond: zeilen.length >= 150, pro_aktion: pro };
}

/** Les lignes d'UN code, en égalité exacte — avec leur heure et leur motif. */
export function zeilenEinesCodes(code) {
  const t = (e) => String((e && e.textContent) || "").replace(/\s+/g, " ").trim();
  return Array.from(document.querySelectorAll("[data-anker='verlauf-zeile']"))
    .filter((z) => z.getAttribute("data-wert") === code)
    .map((z, i) => ({ i, code, zeit: t(z.querySelector(".vlf-zeit")), etikett: t(z.querySelector(".vlf-akt")),
      hat_grund: !!z.querySelector(".vlf-grund"),
      grund: z.querySelector(".vlf-grund") ? t(z.querySelector(".vlf-grund")).replace(/^💬\s*/, "") : null,
      wandel: t(z.querySelector(".vlf-wandel")).slice(0, 160) }));
}

/** Le CSV du Verlauf, découpé selon la forme que `csv.js` écrit.
 *
 *  LE SÉPARATEUR EST LE POINT-VIRGULE, ET LUI SEUL (`csv.js:174`,
 *  `.join(";")`). Une première écriture de ce découpeur acceptait AUSSI la
 *  virgule « au cas où » : c'était un piège silencieux. `esc` (csv.js:84)
 *  met TOUTES les cellules entre guillemets, donc aucune virgule ne traîne
 *  hors guillemets aujourd'hui — mais le jour où une seule cellule sortirait
 *  nue, une virgule de motif (« 0,5 h ») aurait décalé toute la ligne d'une
 *  colonne, et la colonne « Grund » lue en 7 n'aurait plus été la sienne.
 *  Un découpeur qui devine est un découpeur qui ment un jour. */
export function csvZerlegen(text) {
  const zeilen = []; let feld = "", rec = [], inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') { if (text[i + 1] === '"') { feld += '"'; i++; } else inQ = false; }
      else feld += c;
    } else if (c === '"') inQ = true;
    else if (c === ";") { rec.push(feld); feld = ""; }
    else if (c === "\n") { rec.push(feld); zeilen.push(rec); rec = []; feld = ""; }
    else if (c !== "\r") feld += c;
  }
  if (feld || rec.length) { rec.push(feld); zeilen.push(rec); }
  return zeilen.filter((r) => r.some((x) => String(x).trim()));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const hat = (n) => args.includes(n);

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr(); if (gefahr) { console.error(`S2-GESTEN : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden(); if (!coffre.da) { console.error(`S2-GESTEN : ${coffre.grund}`); process.exit(2); }
  const MENSCH = arg("--mensch", "Alice Muster");
  const SF_MENSCH = arg("--sonderfall-mensch", MENSCH);
  const SF_PAS = Number(arg("--sonderfall-monat-pas", "0"));
  const OHNE_SF = hat("--ohne-sonderfall");
  const OHNE_VERLAUF = hat("--ohne-verlauf");
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/S2-AB-TRAIN24"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "sim5-ab-train24-s2", bloc: "la moitié « après », par le geste",
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ, mensch: MENSCH, sonderfall_mensch: SF_MENSCH,
    plafond_anzeige: PLAFOND, ziel_codes: ZIEL, zeuge_code: ZEUGE, motive: MOTIV,
    chaine_anfang: null, chaine_ende: null, morceau_fenster_anfang: null, morceau_fenster_ende: null,
    anmeldung: null, gesten: [], schreibungen: [], konsole_fehler: [], toasts: [],
    azk: {}, sonderfall: {}, verlauf: null, csv: null, fehler: [] };
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund, um: new Date().toISOString() }); console.log(`  ${ok ? "✓" : "✗"} ${was}${grund ? ` : ${grund}` : ""}`); };

  console.log(`S2 · GESTES « APRÈS » · ${basis} · ${KURZ} · ${MENSCH}`);
  b.chaine_anfang = await chaineLesen(basis, { praefixe: ["App", "DiagnoseView"], nebenMorceaux: ["sonderfall"], codes: CODES });
  console.log(`  chaîne au bord, DÉBUT : ${b.chaine_anfang.kopf}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1600, height: 1100 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    // On OBSERVE les écritures, on ne les arrête pas : méthode, chemin,
    // statut. Jamais un en-tête, jamais un corps, jamais un jeton.
    // LES TOASTS, CAPTURÉS AU VOL. La maison dit ses refus dans un toast
    // (`[data-testid=toast]`, data-typ ok|warn|err) qui s'efface. Une
    // première passe n'a lu le refus qu'APRÈS 181 s d'attente : le toast
    // était parti depuis longtemps, et le relevé disait « refus : null » là
    // où l'écran avait peut-être parlé. On l'observe donc en continu, par
    // un MutationObserver posé avant le geste.
    await page.addInitScript(() => {
      window.__s2Toasts = [];
      const lire = () => {
        for (const el of document.querySelectorAll("[data-testid=toast]")) {
          const t = String(el.textContent || "").replace(/\s+/g, " ").trim();
          if (!t) continue;
          const typ = el.getAttribute("data-typ") || null;
          const last = window.__s2Toasts[window.__s2Toasts.length - 1];
          if (!last || last.text !== t || last.typ !== typ) window.__s2Toasts.push({ text: t.slice(0, 300), typ, um: new Date().toISOString() });
        }
      };
      const start = () => { try { new MutationObserver(lire).observe(document.body, { childList: true, subtree: true, characterData: true }); lire(); } catch { /* rien */ } };
      if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
    });
    page.on("console", (m) => { if (m.type() === "error") b.konsole_fehler.push(String(m.text()).slice(0, 220)); });
    page.on("pageerror", (e) => { b.konsole_fehler.push(`pageerror: ${String((e && e.message) || e).slice(0, 220)}`); });
    page.on("response", (res) => {
      try {
        const q = res.request(); const m = q.method().toUpperCase();
        if (["GET", "HEAD", "OPTIONS"].includes(m)) return;
        const u = new URL(res.url());
        b.schreibungen.push({ methode: m, host: u.host, pfad: u.pathname, status: res.status(), um: new Date().toISOString() });
      } catch { /* une adresse illisible ne fait pas tomber une mesure */ }
    });

    await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 120000 });
    const r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO, kurz: KURZ }, sekunden: 90 });
    b.anmeldung = { lebt: r.lebt, zustand: r.zustand, grund: r.grund, sekunden: r.sekunden };
    if (!r.lebt) throw new Error(`connexion impossible : ${r.grund}`);
    geste("connexion p-rolle-lohn", true, `${r.sekunden} s`);
    b.morceau_fenster_anfang = await page.evaluate(morceauImFenster);
    console.log(`  morceau à l'écran : ${b.morceau_fenster_anfang}`);

    // ============ GESTE 1 et 2 : la correction AZK, posée puis reprise ============
    await fensterSchliessen(page).catch(() => {});
    const nav1 = await navigieren(page, "/lohnauto", { haltenMs: 3000 });
    geste("ouvrir /lohnauto", nav1.ok, nav1.grund);
    await bisFakt(page, () => ({ fertig: !!document.querySelector("[data-anker='lohnauto']") }), { sekunden: 180 });
    await page.evaluate(() => { const bs = Array.from(document.querySelectorAll(".lohn-bar .seg2 button")); if (bs[2]) bs[2].click(); });
    await warten(3000);
    const w1 = await wahlWaehlen(page, ".kf-lt-akt button.jw-knopf:nth-of-type(1)", MENSCH);
    geste(`choisir ${MENSCH} au Nachweis`, w1.ok, w1.grund);
    if (!w1.ok) throw new Error(`le Nachweis n'a pas pris ${MENSCH} : ${w1.grund}`);

    const vorher = await bisFakt(page, azkPanelInDerSeite, { sekunden: 90, taktMs: 1500 });
    b.azk.vorher = vorher.lage;
    geste("panneau AZK lu AVANT", vorher.ok, `${(vorher.lage || {}).zeilen_anzahl} ligne(s) de correction au mois`);

    // ------------------------------------------------------------
    //  LE MOIS CLOS, MESURÉ ET CONTOURNÉ PAR LE HAUT — PAS FORCÉ.
    //
    //  Première passe : la porte a refusé, et elle a dit pourquoi, en toutes
    //  lettres — « Der Monat 2026-10 ist geschlossen. Monat wieder öffnen »
    //  (`azk.js#monatZu`). C'est un refus JUSTE : un mois clos ne se corrige
    //  pas. On ne rouvre donc RIEN (rouvrir un mois pour faire passer une
    //  mesure serait exactement le geste que les consignes interdisent) :
    //  on essaie les mois que la liste offre, du plus récent au plus ancien,
    //  et CHAQUE refus s'inscrit au relevé avec ses mots. Le premier mois
    //  qui accepte porte la mesure ; si aucun n'accepte, le relevé porte
    //  autant de refus nommés qu'il y a de mois, et c'est un blanc daté,
    //  pas un silence.
    // ------------------------------------------------------------
    const monatsListe = await wahlNrOptionen(page, ".kf-lt-akt button.jw-knopf", 1);
    b.azk.monate_angeboten = monatsListe;
    geste("mois offerts au Nachweis", monatsListe.ok,
      monatsListe.ok ? monatsListe.optionen.map((o) => o.wert).join(" · ") : monatsListe.grund);

    const kandidaten = monatsListe.ok && monatsListe.optionen.length
      ? monatsListe.optionen.map((o) => o.wert).filter(Boolean)
      : [null]; // null = le mois déjà affiché, sans y toucher
    b.azk.versuche = [];
    let posiert = { ok: false, s: 0, lage: null };
    let gewaehlterMonat = null;

    for (const m of kandidaten) {
      if (m) {
        const wm = await wahlNr(page, ".kf-lt-akt button.jw-knopf", 1, m);
        if (!wm.ok) { b.azk.versuche.push({ monat: m, gespielt: false, grund: wm.grund }); geste(`choisir le mois ${m}`, false, wm.grund); continue; }
        await bisFakt(page, azkPanelInDerSeite, { sekunden: 60, taktMs: 1500 });
      }
      await page.evaluate(() => { try { window.__s2Toasts = []; } catch { /* rien */ } });
      await page.fill(".ln-panel input[type='number']", "0.5");
      const grundFeld = ".ln-panel input.inp:not([type='number'])";
      await page.fill(grundFeld, MOTIV.azk_setzen);
      const bereit = await page.evaluate((sel) => {
        const k = document.querySelector("[data-anker='lohn-nachweis-azk-korrektur']");
        return { stunden: (document.querySelector(".ln-panel input[type='number']") || {}).value || "",
          grund_laenge: ((document.querySelector(sel) || {}).value || "").length,
          knopf_gesperrt: k ? !!k.disabled : null };
      }, grundFeld);
      if (bereit.knopf_gesperrt !== false) {
        b.azk.versuche.push({ monat: m, gespielt: false, grund: `le bouton est resté désactivé : ${JSON.stringify(bereit)}` });
        geste(`mois ${m} · champs remplis`, false, JSON.stringify(bereit));
        continue;
      }
      await page.click("[data-anker='lohn-nachweis-azk-korrektur']");
      // LA SECONDE QUI SUIT LE CLIC EST CELLE QUI PARLE : `buchen` vide ses
      // deux champs et toaste « gebucht ✓ » quand la porte a rendu la main,
      // et toaste le message de la PORTE quand elle refuse.
      const sofort = await bisFakt(page, () => {
        const k = document.querySelector("[data-anker='lohn-nachweis-azk-korrektur']");
        const p = k ? k.closest(".ln-panel") : null;
        const st = p ? (p.querySelector("input[type='number']") || {}).value : null;
        const ts = window.__s2Toasts || [];
        return { fertig: ts.length > 0 || st === "", stunden_feld: st, toasts: ts.slice(-4) };
      }, { sekunden: 30, taktMs: 500 });
      const toasts = (sofort.lage || {}).toasts || [];
      const refus = toasts.find((t) => t.typ === "err");
      b.azk.versuche.push({ monat: m, gespielt: true, sekunden: sofort.s,
        felder_geleert: (sofort.lage || {}).stunden_feld === "", toasts,
        verweigert: !!refus, verweigerung: refus ? refus.text : null });
      geste(`GESTE 1 · correction AZK tentée sur ${m || "le mois affiché"}`, !refus,
        refus ? `la porte refuse : « ${refus.text} »` : `l'écran répond : ${JSON.stringify(toasts.map((t) => t.text))}`);
      if (refus) continue;
      posiert = await bisFakt(page, (mo) => {
        const t = (e) => String((e && e.textContent) || "").replace(/\s+/g, " ").trim();
        const k = document.querySelector("[data-anker='lohn-nachweis-azk-korrektur']");
        const p = k ? k.closest(".ln-panel") : null;
        const zs = p ? Array.from(p.querySelectorAll("table.tbl tbody tr")).map((r) => t(r.children[2])) : [];
        return { fertig: zs.some((x) => x === mo), zeilen: zs.length };
      }, { sekunden: 180, taktMs: 2000, arg: MOTIV.azk_setzen });
      if (posiert.ok) { gewaehlterMonat = m; break; }
    }
    b.azk.monat_gespielt = gewaehlterMonat;
    const sofortLeer = { ok: posiert.ok };
    const ab1 = await schreibungenAbgesetzt(page);
    b.azk.gesetzt = { gelungen: posiert.ok, monat: gewaehlterMonat, sekunden: posiert.s, lage: posiert.lage, in_flight_abgesetzt: ab1.ok, sofortLeer };
    geste("GESTE 1 · correction AZK posée (+0,5 h)", posiert.ok,
      posiert.ok ? `la ligne porte son motif au panneau (mois ${gewaehlterMonat}) après ${posiert.s} s`
        : `aucun des ${kandidaten.length} mois offerts n'a accepté la correction — refus relevés : ${JSON.stringify(b.azk.versuche.map((v) => v.verweigerung).filter(Boolean))}`);
    b.azk.nach_setzen = await page.evaluate(azkPanelInDerSeite);

    // REPRENDRE. La boîte `frage()` exige son motif.
    if (posiert.ok) {
      const geklickt = await page.evaluate((m) => {
        const t = (e) => String((e && e.textContent) || "").replace(/\s+/g, " ").trim();
        const k = document.querySelector("[data-anker='lohn-nachweis-azk-korrektur']");
        const p = k ? k.closest(".ln-panel") : null;
        const r = p ? Array.from(p.querySelectorAll("table.tbl tbody tr")).find((x) => t(x.children[2]) === m) : null;
        const b2 = r ? r.querySelector("td.no-print button") : null;
        if (!b2) return { da: false, zeile: !!r };
        b2.click(); return { da: true };
      }, MOTIV.azk_setzen);
      geste("ouvrir la boîte de reprise (⎌)", geklickt.da, JSON.stringify(geklickt));
      if (geklickt.da) {
        const rep = await frageBeantworten(page, MOTIV.azk_zurueck, { sekunden: 40 });
        geste("motif de reprise saisi et confirmé", rep.ok, rep.grund);
        if (rep.ok) {
          const repris = await bisFakt(page, (m) => {
            const t = (e) => String((e && e.textContent) || "").replace(/\s+/g, " ").trim();
            const k = document.querySelector("[data-anker='lohn-nachweis-azk-korrektur']");
            const p = k ? k.closest(".ln-panel") : null;
            const r = p ? Array.from(p.querySelectorAll("table.tbl tbody tr")).find((x) => t(x.children[2]) === m) : null;
            return { fertig: !!r && !r.querySelector("td.no-print button"), status: r ? t(r.children[4]) : null };
          }, { sekunden: 180, taktMs: 2000, arg: MOTIV.azk_setzen });
          const ab2 = await schreibungenAbgesetzt(page);
          b.azk.zurueckgenommen = { gelungen: repris.ok, sekunden: repris.s, lage: repris.lage, in_flight_abgesetzt: ab2.ok };
          geste("GESTE 2 · correction AZK reprise", repris.ok,
            repris.ok ? `la ligne porte « ${(repris.lage || {}).status} » après ${repris.s} s` : `la ligne n'a pas basculé après ${repris.s} s — ${JSON.stringify(repris.lage)}`);
        }
      }
      b.azk.nach_ruecknahme = await page.evaluate(azkPanelInDerSeite);
      // La preuve d'écran du panneau : l'ÉLÉMENT seul, et il ne nomme que le
      // salarié du jeu choisi (CONSIGNES-SIM5 §7).
      try {
        const el = await page.$("[data-anker='lohn-nachweis-azk-korrektur']");
        const panel = el ? await el.evaluateHandle((x) => x.closest(".ln-panel")) : null;
        if (panel) { await panel.asElement().screenshot({ path: join(sortie, "AZK-PANEL-NACH-DEN-ZWEI-GESTEN.png") }); b.azk.bild = "AZK-PANEL-NACH-DEN-ZWEI-GESTEN.png"; }
      } catch (e) { b.azk.bild_fehler = String((e && e.message) || e).slice(0, 120); }
    }

    // ============ GESTE 3 et 4 : le Sonderfall, posé puis levé ============
    if (!OHNE_SF) {
      await fensterSchliessen(page).catch(() => {});
      const nav2 = await navigieren(page, "/lohnmonat", { haltenMs: 3000 });
      geste("ouvrir /lohnmonat", nav2.ok, nav2.grund);
      await bisFakt(page, () => ({ fertig: document.querySelectorAll(".plan-toolbar .seg2 button").length > 0 }), { sekunden: 180 });
      await page.evaluate(() => { const bs = Array.from(document.querySelectorAll(".plan-toolbar .seg2 button")); if (bs[1]) bs[1].click(); });
      await warten(3500);
      const w2 = await wahlWaehlen(page, ".plan-toolbar button.jw-knopf", SF_MENSCH);
      geste(`choisir ${SF_MENSCH} au Lohn-Monat`, w2.ok, w2.grund);
      for (let i = 0; i < SF_PAS; i++) {
        const ok = await page.evaluate(() => { const bs = Array.from(document.querySelectorAll(".mp button")); const x = bs[0]; if (!x || x.disabled) return false; x.click(); return true; });
        geste(`reculer d'un mois (${i + 1}/${SF_PAS})`, ok); await warten(2500);
      }
      const dLage = await bisFakt(page, detailInDerSeite, { sekunden: 90, taktMs: 1500, arg: MINDEST_PFLICHT_AB });
      b.sonderfall.vorher = dLage.lage;
      geste("détail du mois lu", dLage.ok, `${(dLage.lage || {}).monat} · ${(dLage.lage || {}).zeilen_anzahl} journée(s) · ${(dLage.lage || {}).sonderfall_knoepfe} bouton(s) Sonderfall`);

      if ((dLage.lage || {}).sonderfall_knoepfe > 0) {
        const z = await page.evaluate(() => {
          const b2 = document.querySelector("[data-anker='lohn-monat-sonderfall']");
          const td = b2 ? b2.closest("td") : null;
          return { zelle: td ? String(td.textContent || "").replace(/\s+/g, " ").trim().slice(0, 110) : null,
            zustand: b2 ? String(b2.textContent || "").trim() : null };
        });
        b.sonderfall.ziel_tag = z;
        geste("journée visée", !!z.zelle, `${z.zelle} · bouton « ${z.zustand} »`);

        await page.click("[data-anker='lohn-monat-sonderfall']");
        const f1 = await frageBeantworten(page, MOTIV.sf_setzen, { sekunden: 40 });
        geste("motif du Sonderfall saisi et confirmé", f1.ok, f1.grund);
        if (f1.ok) {
          const gesetzt = await bisFakt(page, () => {
            const b2 = document.querySelector("[data-anker='lohn-monat-sonderfall']");
            return { fertig: !!b2 && String(b2.textContent || "").trim() === "⚑", zustand: b2 ? String(b2.textContent || "").trim() : null };
          }, { sekunden: 180, taktMs: 2000 });
          const ab3 = await schreibungenAbgesetzt(page);
          b.sonderfall.gesetzt = { gelungen: gesetzt.ok, sekunden: gesetzt.s, lage: gesetzt.lage, in_flight_abgesetzt: ab3.ok };
          geste("GESTE 3 · Sonderfall posé", gesetzt.ok, gesetzt.ok ? `le drapeau est passé à ⚑ après ${gesetzt.s} s` : `le drapeau n'a pas basculé après ${gesetzt.s} s · refus : ${await refusGelesen(page)}`);

          if (gesetzt.ok) {
            await page.click("[data-anker='lohn-monat-sonderfall']");
            const f2 = await frageBeantworten(page, MOTIV.sf_aufheben, { sekunden: 40 });
            geste("motif de la levée saisi et confirmé", f2.ok, f2.grund);
            if (f2.ok) {
              const auf = await bisFakt(page, () => {
                const b2 = document.querySelector("[data-anker='lohn-monat-sonderfall']");
                return { fertig: !!b2 && String(b2.textContent || "").trim() === "⚐", zustand: b2 ? String(b2.textContent || "").trim() : null };
              }, { sekunden: 180, taktMs: 2000 });
              const ab4 = await schreibungenAbgesetzt(page);
              b.sonderfall.aufgehoben = { gelungen: auf.ok, sekunden: auf.s, lage: auf.lage, in_flight_abgesetzt: ab4.ok };
              geste("GESTE 4 · Sonderfall levé", auf.ok, auf.ok ? `le drapeau est revenu à ⚐ après ${auf.s} s` : `le drapeau n'est pas revenu après ${auf.s} s`);
            }
          }
        }
        b.sonderfall.nachher = await page.evaluate(detailInDerSeite, MINDEST_PFLICHT_AB);
      } else {
        b.sonderfall.blanc = "aucun bouton Sonderfall sur le mois affiché : la porte n'est pas jouable ici (une journée d'Einsatz au ou après le 22.10.2026 est requise)";
        b.sonderfall.blanc_worte = (dLage.lage || {}).leer_text || [];
        geste("GESTES 3 et 4", false, b.sonderfall.blanc);
      }
    } else {
      b.sonderfall.blanc = "volet Sonderfall écarté de cette passe (--ohne-sonderfall)";
    }

    // ============ LA RELECTURE : le Verlauf, par ÉGALITÉ EXACTE ============
    await fensterSchliessen(page).catch(() => {});
    const nav3 = OHNE_VERLAUF ? { ok: false, grund: "passe demandée sans relecture (--ohne-verlauf) : elle appartient au compte QM" } : await navigieren(page, "/verlauf", { haltenMs: 3000 });
    geste("ouvrir /verlauf", nav3.ok, nav3.grund);
    const pose3 = nav3.ok
      ? await bisFakt(page, () => ({ fertig: document.querySelectorAll("[data-anker='verlauf-zeile']").length > 0 || !!document.querySelector("[data-anker='verlauf.koerper']") }), { sekunden: 240, taktMs: 3000 })
      : { ok: false, s: 0 };
    geste("/verlauf posé", pose3.ok, `${pose3.s} s`);

    const ANKER = "verlauf.filter-bereich";
    const knopf = await page.$(`button[data-anker='${ANKER}']`);
    if (!knopf) {
      // MESURE DU 25.10 : sous `p-rolle-lohn`, /verlauf ne s'ouvre PAS.
      // L'app le dit elle-même — « Diese Ansicht ist für dein Profil nicht
      // freigegeben (Lohnbuchhaltung) » — et `roles.js:354` le confirme : la
      // paie n'a pas la vue `verlauf`. L'ÉCRIVAIN NE RELIT PAS LE JOURNAL
      // QU'IL ÉCRIT. Ce n'est pas « la porte a changé » (ce que disait ma
      // première écriture, et c'était faux) : c'est un droit qui manque à
      // CE compte. La relecture se fait donc par `p-rolle-qm`, l'autre
      // compte du périmètre S2, dans `s2-ab-train24-lesen.mjs`.
      b.verlauf = { gelesen: false, blanc: "ce compte n'a pas la vue « verlauf » (roles.js:354) ; la relecture appartient à la passe QM",
        refus_am_schirm: await refusGelesen(page) };
      b.csv = { blanc: "pas de Verlauf à l'écran sous ce compte : aucun export CSV à demander" };
      geste("relecture du Verlauf sous ce compte", false, b.verlauf.blanc);
    } else {
    await knopf.click(); await warten(1200);
    const ziel = await page.$(`[data-anker='${ANKER}.blatt'] button[role='option'][data-wert='lohn']`);
    if (!ziel) { geste("filtrer sur le domaine lohn", false, "option « lohn » absente de la feuille"); }
    else { await ziel.click(); await warten(3500); geste("filtrer sur le domaine lohn", true); }

    const v = await bisFakt(page, verlaufInDerSeite, { sekunden: 120, taktMs: 2000 });
    b.verlauf = { ...v.lage, gelesen: v.ok, sekunden: v.s };
    b.verlauf.pro_ziel = {};
    for (const c of [...ZIEL, ZEUGE]) b.verlauf.pro_ziel[c] = await page.evaluate(zeilenEinesCodes, c);
    console.log(`  Verlauf (domaine lohn) : ${b.verlauf.zeilen_gesamt} lignes${b.verlauf.am_plafond ? " ⚠ AU PLAFOND" : ""}`);
    for (const c of [...ZIEL, ZEUGE]) {
      const zs = b.verlauf.pro_ziel[c];
      const mit = zs.filter((x) => x.hat_grund).length;
      console.log(`    ${c === ZEUGE ? "témoin" : "cible "} ${c.padEnd(30)} ${String(zs.length).padStart(3)} ligne(s), ${String(mit).padStart(3)} avec 💬`);
    }

    // Les preuves d'écran : CHAQUE ligne cible, l'élément seul.
    b.verlauf.bilder = [];
    for (const c of ZIEL) {
      try {
        const els = await page.$$(`[data-anker='verlauf-zeile'][data-wert='${c}']`);
        if (els[0]) { const f = `VERLAUF-ZEILE-${c}.png`; await els[0].screenshot({ path: join(sortie, f) }); b.verlauf.bilder.push(f); }
      } catch (e) { b.verlauf.bilder.push({ code: c, fehler: String((e && e.message) || e).slice(0, 120) }); }
    }

    // ============ LE CSV : la colonne « Grund », index 7 ============
    try {
      const [dl] = await Promise.all([
        page.waitForEvent("download", { timeout: 60000 }),
        page.evaluate(() => {
          const b2 = Array.from(document.querySelectorAll("[data-anker='verlauf.liste'] .sec-act button"))
            .find((x) => /CSV/i.test(String(x.textContent || "")));
          if (b2) b2.click();
          return !!b2;
        }),
      ]);
      const pfad = join(sortie, "VERLAUF-LOHN.csv");
      await dl.saveAs(pfad);
      const txt = await (await import("node:fs/promises")).readFile(pfad, "utf8");
      const rows = csvZerlegen(txt);
      const kopf = rows.findIndex((r) => r.includes("Zeitpunkt") && r.includes("Grund"));
      const kopfZeile = kopf >= 0 ? rows[kopf] : null;
      const iAktion = kopfZeile ? kopfZeile.indexOf("Aktion") : -1;
      const iGrund = kopfZeile ? kopfZeile.indexOf("Grund") : -1;
      const etiketten = {};
      for (const c of [...ZIEL, ZEUGE]) { const z = (b.verlauf.pro_ziel[c] || [])[0]; if (z && z.etikett) etiketten[c] = z.etikett; }
      const proEtikett = {};
      if (kopf >= 0 && iAktion >= 0 && iGrund >= 0) {
        for (const r of rows.slice(kopf + 1)) {
          const a = r[iAktion];
          if (a === undefined) continue;
          if (!proEtikett[a]) proEtikett[a] = { zeilen: 0, mit_grund: 0, beispiel: [] };
          proEtikett[a].zeilen += 1;
          if (String(r[iGrund] || "").trim()) { proEtikett[a].mit_grund += 1; if (proEtikett[a].beispiel.length < 2) proEtikett[a].beispiel.push(String(r[iGrund]).slice(0, 140)); }
        }
      }
      b.csv = { datei: "VERLAUF-LOHN.csv", name_vom_browser: dl.suggestedFilename(), oktette: Buffer.byteLength(txt),
        kopf_index: kopf, kopf: kopfZeile, spalte_aktion: iAktion, spalte_grund: iGrund,
        zeilen_gesamt: Math.max(0, rows.length - (kopf + 1)),
        etikett_je_code: etiketten,
        je_ziel: Object.fromEntries([...ZIEL, ZEUGE].map((c) => [c, etiketten[c] ? (proEtikett[etiketten[c]] || { zeilen: 0, mit_grund: 0, beispiel: [] }) : { ohne_etikett: "aucune ligne de ce code à l'écran : son libellé est inconnu, le CSV ne peut pas être interrogé pour lui" }])),
      };
      geste("export CSV du Verlauf", kopf >= 0 && iGrund === 7,
        `en-tête à la ligne ${kopf} · « Grund » en colonne ${iGrund} (attendu 7) · ${b.csv.zeilen_gesamt} ligne(s) de données`);
      for (const c of [...ZIEL, ZEUGE]) {
        const x = b.csv.je_ziel[c];
        if (x && x.zeilen !== undefined) console.log(`    CSV ${c.padEnd(30)} « ${etiketten[c] || "?"} » ${String(x.zeilen).padStart(3)} ligne(s), ${String(x.mit_grund).padStart(3)} avec Grund`);
      }
    } catch (e) {
      b.csv = { fehler: String((e && e.message) || e).slice(0, 200) };
      geste("export CSV du Verlauf", false, b.csv.fehler);
    }

    }
    b.refus = await refusGelesen(page);
    b.toasts = await page.evaluate(() => window.__s2Toasts || []).catch(() => []);
    b.morceau_fenster_ende = await page.evaluate(morceauImFenster);
  } catch (e) {
    b.fehler.push(String((e && e.message) || e).slice(0, 300));
    console.error(`S2-GESTEN : ${(e && e.message) || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.chaine_ende = await chaineLesen(basis, { praefixe: ["App", "DiagnoseView"], nebenMorceaux: ["sonderfall"], codes: CODES });
  b.garde = garde(b.chaine_anfang, b.chaine_ende);
  b.garde.morceau_fenster = { anfang: b.morceau_fenster_anfang, ende: b.morceau_fenster_ende, gleich: b.morceau_fenster_anfang === b.morceau_fenster_ende };
  // Les écritures observées, repliées par chemin — jamais une valeur.
  const parPfad = new Map();
  for (const s of b.schreibungen) { const k = `${s.methode} ${s.pfad} → ${s.status}`; parPfad.set(k, (parPfad.get(k) || 0) + 1); }
  b.schreibungen_zusammen = [...parPfad.entries()].map(([k, n]) => ({ anfrage: k, mal: n })).sort((x, y) => y.mal - x.mal);
  b.gesten_gescheitert = b.gesten.filter((g) => !g.ok).length;
  console.log(`  ${b.garde.verdict}`);
  console.log(`  morceau à l'écran : ${b.morceau_fenster_anfang} → ${b.morceau_fenster_ende}`);
  console.log(`  gestes ratés : ${b.gesten_gescheitert} · écritures observées : ${b.schreibungen.length}`);

  const datei = join(sortie, "RELEVE-02-GESTEN.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.garde.gemischt ? 1 : 0);
}
