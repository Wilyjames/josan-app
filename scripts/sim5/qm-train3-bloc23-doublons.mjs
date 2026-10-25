// ============================================================
//  SIM5 · LOT QM TRAIN 3 — BLOC 23 : UNE OU DEUX ? L'ARCHIVE DÉPLIÉE
//  DOUBLE-T-ELLE LA LIGNE ?
//
//  DEUX QUESTIONS, UNE SEULE MESURE LES TRANCHE.
//  ① MON TÉMOIN. Le bloc 22 voit `azk_korrektur_gesetzt` ×2 et
//     `azk_korrektur_zurueckgenommen` ×2. S2, qui a posé ces gestes, dit en
//     avoir écrit UN de chaque. Deux lectures d'un même fait, et l'écart
//     porte sur ce que mon témoin compte.
//  ② L'ÉCART DE S2 (`VERLAUF-DOPPELZAEHLUNG-ARCHIV-01`) : la même entrée se
//     compterait deux fois quand l'archive est dépliée. Octobre montre 138
//     lignes pour 127 empreintes distinctes — 11 doublons — pendant que
//     septembre, mois CLOS, en montre 35 pour 35 empreintes, zéro doublon.
//
//  L'EXPÉRIENCE. La même fenêtre (`lohn`, 2026-10), lue DEUX FOIS : archive
//  REPLIÉE, puis archive DÉPLIÉE. Pour chaque code cible : le nombre de
//  lignes, le nombre d'empreintes DISTINCTES parmi elles, et l'heure
//  affichée de chacune. Si replié donne une ligne par code et déplié deux,
//  avec la MÊME empreinte et la MÊME heure, l'écart de S2 est reproduit et
//  mon « 2 » était un « 1 » compté deux fois. Si les deux lignes ont des
//  heures ou des empreintes différentes, ce sont deux entrées réelles et
//  c'est le récit de S2 qu'il faut reprendre.
//
//  Les entrées visées datent d'aujourd'hui : elles sont forcément dans la
//  fenêtre VIVE, donc visibles archive repliée. L'expérience est licite.
//
//  Une heure affichée n'est pas une donnée personnelle. Aucun nom n'est
//  recopié, aucune capture n'est prise.
//
//  Usage : node scripts/sim5/qm-train3-bloc23-doublons.mjs
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { gardeSetzen } from "../v10/lauf4/ecran/netz.mjs";
import { navigieren, fensterSchliessen } from "../v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../v10/lauf4/ecran/chromium-resoudre.mjs";
import { morceauVomRand, morceauImFenster, garde } from "./qm-bloc-garde.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-qm@josan-test.invalid";
const KURZ = "p-rolle-qm";
const A_BEREICH = "verlauf.filter-bereich";
const A_ZEIT = "verlauf.filter-zeitraum";
const ZIEL = ["azk_korrektur", "azk_korrektur_gesetzt", "azk_korrektur_zurueckgenommen",
  "lohn_sonderfall_gesetzt", "lohn_sonderfall_aufgehoben"];

function lageInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const schirm = [...new Set(Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean))].filter((a) => !/^menue-/.test(a));
  return { laedt: /wird geladen|lädt\b|loading/i.test(txt), schirm_anker_anzahl: schirm.length };
}

function standInDerSeite(ziel) {
  const txt = (s) => String((s && s.textContent) || "").replace(/\s+/g, " ").trim();
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h; };
  const el = document.querySelector(".vlf-zahl");
  const roh = el ? txt(el) : null;
  const m = roh ? /^(\d+)\s*\+?\s*Einträge/.exec(roh) : null;
  const zeilen = Array.from(document.querySelectorAll("[data-anker='verlauf-zeile']"));
  const alle = []; const proZiel = {};
  for (const z of zeilen) {
    const a = z.getAttribute("data-wert") || "(ohne)";
    const h = hash(a + "|" + txt(z));
    alle.push(h);
    if (ziel.includes(a)) {
      if (!proZiel[a]) proZiel[a] = [];
      // Heure affichee + empreinte. Aucun nom.
      proZiel[a].push({ zeit: txt(z.querySelector(".vlf-zeit")), empreinte: h, hat_grund: !!z.querySelector(".vlf-grund") });
    }
  }
  const resume = {};
  for (const [k, v] of Object.entries(proZiel)) {
    resume[k] = { zeilen: v.length, empreintes_einzig: new Set(v.map((x) => x.empreinte)).size,
      zeiten: v.map((x) => x.zeit), mit_grund: v.filter((x) => x.hat_grund).length, detail: v };
  }
  const bk = document.querySelector("button[data-anker='verlauf.filter-bereich']");
  const zk = document.querySelector("button[data-anker='verlauf.filter-zeitraum']");
  return { annonce: m ? Number(m[1]) : null, gerendert: zeilen.length,
    empreintes_einzig: new Set(alle).size, doppelte: zeilen.length - new Set(alle).size, ziele: resume,
    filter_bereich: bk ? txt(bk) : null, filter_zeitraum: zk ? txt(zk) : null };
}

async function konvergieren(page, warten, ziel, maxMs = 90000) {
  const t0 = Date.now(); let gleich = 0, letzte = null, stand = null; const kurve = [];
  while (Date.now() - t0 < maxMs) {
    stand = await page.evaluate(standInDerSeite, ziel);
    kurve.push(stand.annonce);
    gleich = (letzte !== null && stand.annonce === letzte) ? gleich + 1 : 0;
    letzte = stand.annonce;
    if (gleich >= 4) return { ...stand, kurve, konvergiert: true };
    await warten(2000);
  }
  return { ...stand, kurve, konvergiert: false };
}

async function wahlSetzen(page, anker, wert, warten) {
  const knopf = await page.$(`button[data-anker='${anker}']`);
  if (!knopf) throw new Error(`bouton [data-anker='${anker}'] introuvable`);
  await knopf.click(); await warten(900);
  const opt = await page.$(`[data-anker='${anker}.blatt'] button[role='option'][data-wert='${wert}']`);
  if (!opt) throw new Error(`option « ${wert} » absente`);
  await opt.click(); await warten(1500);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-BLOC23 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-BLOC23 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "lot-mesures-qm-train3", bloc: 23, titel: "une ou deux ? l'archive dépliée double-t-elle la ligne ?",
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ,
    frage: "S2 dit avoir ecrit UNE entree de chaque code ; le bloc 22 en voit DEUX. Et octobre montre 11 doublons d'empreinte la ou septembre (clos) en montre zero.",
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null },
    gesten: [], zugeklappt: null, aufgeklappt: null, urteil: null, anmeldung: null, fehler: [] };
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund }); if (!ok) console.log(`  ✗ ${was} : ${grund}`); };

  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-BLOC23 · lohn / 2026-10 · archive REPLIÉE puis DÉPLIÉE`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-bloc23" }) })) {
      throw new Error("la garde réseau n'a pas pu être posée");
    }
    const page = await context.newPage();
    await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 120000 });
    const r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO, kurz: KURZ }, sekunden: 90 });
    b.anmeldung = { lebt: r.lebt, grund: r.grund, sekunden: r.sekunden };
    if (!r.lebt) throw new Error(`connexion impossible : ${r.grund}`);
    await warten(4000);
    b.morceau.fenster_anfang = await page.evaluate(morceauImFenster);

    await fensterSchliessen(page).catch(() => {});
    await navigieren(page, "/verlauf", { haltenMs: 2500 });
    const t0 = Date.now(); let pose = null;
    while (Date.now() - t0 < 150000) {
      const l = await page.evaluate(lageInDerSeite);
      if (!l.laedt && l.schirm_anker_anzahl >= 13) { pose = Math.round((Date.now() - t0) / 100) / 10; break; }
      await warten(5000);
    }
    if (pose == null) throw new Error("/verlauf jamais posé");
    console.log(`  /verlauf posé à ${pose} s`);

    // ---- ① ARCHIVE DÉPLIÉE D'ABORD : « lohn » n'apparaît dans la liste
    //      des domaines que si l'archive est chargée (la liste se construit
    //      sur les entrées présentes). Premier essai de ce bloc : je l'avais
    //      lue repliée, et l'option n'existait pas — le bloc est sorti en
    //      INCOMPLET, comme il doit.
    const arch = await page.$("button:has-text('Archiv')");
    if (!arch) throw new Error("bouton d'archive absent");
    await arch.click(); geste("déplier l'archive", true);
    await warten(9000);
    await wahlSetzen(page, A_BEREICH, "lohn", warten);
    geste("domaine « lohn »", true);
    await wahlSetzen(page, A_ZEIT, "monat", warten);
    const mf = await page.$(".vlf-wann input[type='month']");
    if (!mf) throw new Error("champ de mois absent");
    await mf.fill("2026-10");
    b.aufgeklappt = await konvergieren(page, warten, ZIEL);
    geste("lire 2026-10, archive DÉPLIÉE", true);
    console.log(`  DÉPLIÉE  : ${b.aufgeklappt.annonce} annoncées, ${b.aufgeklappt.gerendert} rendues, ${b.aufgeklappt.empreintes_einzig} empreintes, ${b.aufgeklappt.doppelte} doublon(s) · filtre « ${b.aufgeklappt.filter_bereich} »`);
    for (const [k, v] of Object.entries(b.aufgeklappt.ziele)) console.log(`      ${k.padEnd(32)} ${v.zeilen} ligne(s), ${v.empreintes_einzig} empreinte(s), heures ${v.zeiten.join(" / ")}`);

    // ---- ② ON REPLIE, SANS TOUCHER AUX FILTRES.
    const arch2 = await page.$("button:has-text('Archiv')");
    if (!arch2) throw new Error("bouton d'archive introuvable au repli");
    await arch2.click(); geste("replier l'archive", true);
    await warten(9000);
    b.zugeklappt = await konvergieren(page, warten, ZIEL);
    const filterGehalten = b.zugeklappt.filter_bereich === b.aufgeklappt.filter_bereich
      && b.zugeklappt.filter_zeitraum === b.aufgeklappt.filter_zeitraum;
    b.filter_gehalten = filterGehalten;
    geste("replier sans perdre les filtres", filterGehalten,
      filterGehalten ? null : `filtre passé de « ${b.aufgeklappt.filter_bereich} » à « ${b.zugeklappt.filter_bereich} » : la comparaison ne vaut rien`);
    console.log(`  REPLIÉE  : ${b.zugeklappt.annonce} annoncées, ${b.zugeklappt.gerendert} rendues, ${b.zugeklappt.empreintes_einzig} empreintes, ${b.zugeklappt.doppelte} doublon(s) · filtre « ${b.zugeklappt.filter_bereich} »`);
    for (const [k, v] of Object.entries(b.zugeklappt.ziele)) console.log(`      ${k.padEnd(32)} ${v.zeilen} ligne(s), ${v.empreintes_einzig} empreinte(s), heures ${v.zeiten.join(" / ")}`);

    // ---- LE VERDICT, calculé.
    const z = b.zugeklappt.ziele || {}, a = b.aufgeklappt.ziele || {};
    const verdoppelt = [], echt = [];
    for (const c of ZIEL) {
      const zz = z[c], aa = a[c];
      if (!aa) continue;
      if (aa.zeilen > aa.empreintes_einzig) verdoppelt.push(`${c} (déplié : ${aa.zeilen} lignes pour ${aa.empreintes_einzig} empreinte(s))`);
      else if (zz && aa.zeilen > zz.zeilen) verdoppelt.push(`${c} (replié ${zz.zeilen} → déplié ${aa.zeilen}, empreintes distinctes)`);
      else echt.push(`${c} : ${aa.zeilen} ligne(s), ${aa.empreintes_einzig} empreinte(s), heures ${aa.zeiten.join("/")}`);
    }
    b.urteil = {
      filter_gehalten: b.filter_gehalten, verdoppelt, echt,
      doublons_gesamt_zugeklappt: b.zugeklappt.doppelte, doublons_gesamt_aufgeklappt: b.aufgeklappt.doppelte,
      satz: !b.filter_gehalten ? "NON CONCLUANT — replier l'archive a changé les filtres, les deux lectures ne portent pas sur la même fenêtre."
        : verdoppelt.length
        ? `DOUBLE COMPTAGE REPRODUIT sur : ${verdoppelt.join(" ; ")}. Mon « 2 » du bloc 22 est à corriger, et l'écart de S2 se tient.`
        : `PAS DE DOUBLE COMPTAGE sur les codes cibles : ${echt.join(" ; ")}. Les lignes sont des entrées DISTINCTES — c'est le compte de S2 qu'il faut reprendre, pas le mien.`,
    };
    console.log(`  → ${b.urteil.satz}`);

    b.morceau.fenster_ende = await page.evaluate(morceauImFenster);
    b.schreibversuche_arretees = abg.filter((x) => x.blockiert).length;
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-BLOC23 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.morceau.rand_ende = await morceauVomRand(basis);
  b.morceau = garde(b.morceau);
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict}`);

  writeFileSync(join(sortie, "RELEVE-BLOC23-DOUBLONS.json"), JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${join(sortie, "RELEVE-BLOC23-DOUBLONS.json")}`);
  process.exit(b.fehler.length || b.morceau.gemischt ? 1 : 0);
}
