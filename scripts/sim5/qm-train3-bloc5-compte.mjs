// ============================================================
//  SIM5 · LOT QM TRAIN 3 — BLOC 5 : REMPLACER MON ÉCHANTILLON PAR LE COMPTE.
//
//  POURQUOI CE BLOC EXISTE. Le bloc 4 a lu 150 lignes du Verlauf et conclu
//  « aucune entrée AZK ni Sonderfall ». Il avait tort de le dire ainsi :
//  `VerlaufView.jsx:253` plafonne l'AFFICHAGE à `limit = 150`, et j'en ai
//  lu exactement 150 — l'app avait fait le `head` à ma place, et un `head`
//  sur une sortie comptée transforme un compte en échantillon. « Aucune
//  dans les 150 premières » n'est pas « aucune au journal ».
//
//  Or l'écran porte le compte, et je ne l'avais pas relevé :
//   · la tuile « Einträge (aktuell) » (`:424`), qui dit « N+ » quand la
//     fenêtre vive est PLEINE — donc même elle peut n'être qu'un plancher ;
//   · la ligne « N Einträge · angezeigt: 150 » (`:499-501`) ;
//   · le bouton d'archive « 🗄 Archiv einblenden (N) » (`:486-488`), dont
//     le compte vient d'un compteur et non d'une lecture d'entrées.
//  Et le filtre par domaine (`verlauf.filter-bereich`) fait entrer dans la
//  fenêtre des 150 les lignes d'un domaine qui n'y tenaient pas.
//
//  CE SONT DES LECTURES, TOUTES. Choisir une option d'un filtre et déplier
//  l'archive ne changent qu'un état d'affichage (`setFDomaene`,
//  `setMitArchiv`) et déclenchent des LECTURES bornées. Rien n'est créé,
//  rien n'est modifié ; la garde réseau reste en filet et compterait toute
//  écriture, comme aux blocs précédents.
//
//  CE QUE LE BLOC NE FAIT PAS. Aucune capture de `/verlauf` : l'écran nomme
//  huit personnes réelles (mesuré au bloc 4), et CONSIGNES-SIM5 §7 l'interdit.
//  Aucun nom recopié : on compte. Aucun export CSV : il emporterait un
//  fichier nominatif hors du staging.
//
//  Usage : node scripts/sim5/qm-train3-bloc5-compte.mjs [--url …] [--sekunden 120]
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { gardeSetzen } from "../v10/lauf4/ecran/netz.mjs";
import { navigieren, fensterSchliessen, refusGelesen } from "../v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../v10/lauf4/ecran/chromium-resoudre.mjs";
import { morceauVomRand, morceauImFenster, garde } from "./qm-bloc-garde.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-qm@josan-test.invalid";
const KURZ = "p-rolle-qm";

const ZIEL_AKTIONEN = ["azk_korrektur", "azk_korrektur_gesetzt", "azk_korrektur_zurueckgenommen",
  "lohn_sonderfall_gesetzt", "lohn_sonderfall_aufgehoben"];

function lageInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const schirm = [...new Set(Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean))].filter((a) => !/^menue-/.test(a));
  return { laedt: /wird geladen|lädt\b|loading/i.test(txt), zeichen: txt.length, schirm_anker_anzahl: schirm.length };
}

/** LES COMPTES QUE L'ÉCRAN PORTE — c'est tout l'objet du bloc. On relève le
 *  texte des compteurs tel quel (ils ne portent aucun nom), et on dit si la
 *  fenêtre vive est PLEINE (le « + », qui fait du compte un plancher). */
function zaehlerInDerSeite() {
  const txt = (s) => String((s && s.textContent) || "").replace(/\s+/g, " ").trim();
  const kpis = Array.from(document.querySelectorAll(".kpi")).map((k) => ({
    wert: txt(k.querySelector(".kv")), schild: txt(k.querySelector(".kl")),
  })).filter((x) => x.wert || x.schild);
  const archivKnopf = Array.from(document.querySelectorAll("button"))
    .map((b) => txt(b)).find((t) => /archiv/i.test(t)) || null;
  const kopf = Array.from(document.querySelectorAll("div"))
    .map(txt).filter((t) => /\bEinträge\b/.test(t) && t.length < 120);
  return { kpis, archiv_knopf: archivKnopf, eintraege_zeilen: [...new Set(kopf)].slice(0, 6) };
}

/** Par code d'action : combien de lignes, combien avec « 💬 ». Aucun nom. */
function journalInDerSeite() {
  const zeilen = Array.from(document.querySelectorAll("[data-anker='verlauf-zeile']"));
  const pro = {};
  for (const z of zeilen) {
    const a = z.getAttribute("data-wert") || "(ohne)";
    if (!pro[a]) pro[a] = { zeilen: 0, mit_grund: 0 };
    pro[a].zeilen += 1;
    if (z.querySelector(".vlf-grund")) pro[a].mit_grund += 1;
  }
  return { zeilen_gesamt: zeilen.length, pro_aktion: pro };
}

/** Les domaines que le filtre offre — valeur ET libellé. */
function bereicheInDerSeite() {
  const sel = document.querySelector("[data-anker='verlauf.filter-bereich']");
  if (!sel) return null;
  return Array.from(sel.querySelectorAll("option")).map((o) => ({
    wert: o.value, text: String(o.textContent || "").trim().slice(0, 40) }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));
  const geduldMs = Number(arg("--sekunden", "120")) * 1000;

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-BLOC5 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-BLOC5 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "lot-mesures-qm-train3", bloc: 5, titel: "le compte du Verlauf, à la place de mon échantillon",
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ,
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null },
    ohne_filter: null, bereiche: null, nach_bereich: [], mit_archiv: null,
    anmeldung: null, abgewiesen: [], fehler: [] };

  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-BLOC5 · ${basis} · ${KURZ}`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-bloc5" }) })) {
      throw new Error("la garde réseau n'a pas pu être posée : aucune mesure ne commence sans elle");
    }
    const page = await context.newPage();
    await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 120000 });
    const r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO, kurz: KURZ }, sekunden: 90 });
    b.anmeldung = { lebt: r.lebt, grund: r.grund, sekunden: r.sekunden };
    if (!r.lebt) throw new Error(`connexion impossible : ${r.grund}`);
    await warten(4000);
    b.morceau.fenster_anfang = await page.evaluate(morceauImFenster);
    console.log(`  morceau à l'écran, DÉBUT : ${b.morceau.fenster_anfang || "illisible"}`);

    await fensterSchliessen(page).catch(() => {});
    const nav = await navigieren(page, "/verlauf", { haltenMs: 2500 });
    const depart = Date.now(); let pose = null;
    while (Date.now() - depart < geduldMs) {
      const l = await page.evaluate(lageInDerSeite);
      if (!l.laedt && l.schirm_anker_anzahl >= 13) { pose = { s: Math.round((Date.now() - depart) / 100) / 10, ...l }; break; }
      await warten(5000);
    }
    if (!pose) throw new Error(`/verlauf jamais posé en ${geduldMs / 1000} s — le bloc ne rend rien`);
    console.log(`  /verlauf posé à ${pose.s} s`);

    b.ohne_filter = { navigation: { ok: nav.ok, grund: nav.grund }, pose_apres_sekunden: pose.s,
      zaehler: await page.evaluate(zaehlerInDerSeite), journal: await page.evaluate(journalInDerSeite),
      refus: await refusGelesen(page) };
    console.log(`  compteurs : ${JSON.stringify(b.ohne_filter.zaehler.eintraege_zeilen)}`);
    console.log(`  archive   : ${b.ohne_filter.zaehler.archiv_knopf}`);

    // ---- Les domaines offerts, puis CHAQUE domaine, pour sortir du plafond.
    b.bereiche = await page.evaluate(bereicheInDerSeite);
    const werte = (b.bereiche || []).map((x) => x.wert).filter(Boolean);
    console.log(`  domaines offerts : ${werte.length}`);
    for (const w of werte) {
      await page.selectOption("[data-anker='verlauf.filter-bereich']", w).catch(() => {});
      await warten(2500);
      const j = await page.evaluate(journalInDerSeite);
      const ziel = ZIEL_AKTIONEN.filter((a) => j.pro_aktion[a]);
      b.nach_bereich.push({ bereich: w, zeilen: j.zeilen_gesamt, am_plafond: j.zeilen_gesamt >= 150,
        ziel_aktionen: ziel, pro_aktion: j.pro_aktion,
        zaehler: await page.evaluate(zaehlerInDerSeite) });
      if (ziel.length) console.log(`  ⚑ ${w} : ${j.zeilen_gesamt} lignes — ACTIONS CIBLES ${ziel.join(", ")}`);
    }
    await page.selectOption("[data-anker='verlauf.filter-bereich']", "").catch(() => {});
    await warten(2000);

    // ---- L'archive dépliée : « le compte est entier » (`:495-499`).
    const archivKnopf = await page.$("button:has-text('Archiv')");
    if (!archivKnopf) {
      b.mit_archiv = { erreicht: false, grund: "bouton d'archive absent de l'écran" };
    } else {
      await archivKnopf.click();
      await warten(9000);
      const j = await page.evaluate(journalInDerSeite);
      b.mit_archiv = { erreicht: true, zaehler: await page.evaluate(zaehlerInDerSeite),
        journal: j, ziel_aktionen: ZIEL_AKTIONEN.filter((a) => j.pro_aktion[a]) };
      console.log(`  archive dépliée : ${JSON.stringify(b.mit_archiv.zaehler.eintraege_zeilen)}`);
    }

    b.morceau.fenster_ende = await page.evaluate(morceauImFenster);

    const parPfad = new Map();
    for (const a of abg.filter((x) => x.blockiert)) {
      const k = `${a.methode} ${a.host}${a.pfad}`; parPfad.set(k, (parPfad.get(k) || 0) + 1);
    }
    b.abgewiesen = [...parPfad.entries()].map(([k, n]) => ({ anfrage: k, mal: n })).sort((x, y) => y.mal - x.mal);
    b.schreibversuche_arretees = b.abgewiesen.reduce((s, x) => s + x.mal, 0);
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-BLOC5 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.morceau.rand_ende = await morceauVomRand(basis);
  b.morceau = garde(b.morceau);
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict}`);

  const datei = join(sortie, "RELEVE-BLOC5-COMPTE.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.morceau.gemischt ? 1 : 0);
}
