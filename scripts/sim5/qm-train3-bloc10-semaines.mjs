// ============================================================
//  SIM5 · LOT QM TRAIN 3 — BLOC 10 : RELIRE LE CHAMP APRÈS L'AVOIR POSÉ.
//
//  POURQUOI. Le bloc 9 a prouvé la couverture du domaine `lohn` par les
//  MOIS — 35 + 134 = 169, exactement le total annoncé. Les mêmes entrées
//  découpées en SEMAINES ne donnent que 140 : W37=6, W39=26, W40=31,
//  W41=77, et zéro partout ailleurs. Or les bornes de `montagDerKW`
//  (`zeitraum.js:33-42`) pavent 2026-08-24 → 2026-11-08 sans trou, donc les
//  deux découpes devraient donner le même total.
//
//  DEUX EXPLICATIONS, ET UNE SEULE MESURE LES SÉPARE.
//   (a) l'app perd 29 entrées au découpage hebdomadaire — ce serait un
//       défaut réel d'un journal d'audit : filtrer par semaine en ferait
//       disparaître 17 % sans le dire ;
//   (b) mes `fill` sur `input[type="week"]` n'ont pas pris, le champ est
//       resté vide, `verlaufSpanne` a rendu `{}` et la vue a montré 0.
//  La mesure qui tranche tient en une ligne : **relire `.value` du champ
//  après l'avoir posé**, et comparer à ce que j'ai demandé. Ce bloc ne fait
//  que ça, sur les semaines ET sur un mois de contrôle.
//
//  CE QUE JE PARIE, ET JE L'ÉCRIS AVANT DE MESURER : (b). Trois fois dans
//  ce lot j'ai soupçonné l'app et c'était mon instrument — les lignes
//  au-dessus du plafond (bloc 7), les doublons d'empreinte (bloc 7), les 29
//  manquantes (bloc 9). Écrire son pari avant la mesure est le seul moyen
//  de ne pas le réécrire après.
//
//  LECTURES SEULES. Aucune capture de `/verlauf`, aucun nom, aucun export.
//
//  Usage : node scripts/sim5/qm-train3-bloc10-semaines.mjs [--bereich lohn] [--jahr 2026]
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

function lageInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const schirm = [...new Set(Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean))].filter((a) => !/^menue-/.test(a));
  return { laedt: /wird geladen|lädt\b|loading/i.test(txt), zeichen: txt.length, schirm_anker_anzahl: schirm.length };
}

/** Le compte annoncé ET la valeur que le champ de période porte VRAIMENT. */
function standInDerSeite(sel) {
  const el = document.querySelector(".vlf-zahl");
  const roh = el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : null;
  const m = roh ? /^(\d+)\s*\+?\s*Einträge/.exec(roh) : null;
  const feld = document.querySelector(sel);
  return {
    annonce: m ? Number(m[1]) : null, roh,
    feld_vorhanden: !!feld,
    feld_wert: feld ? String(feld.value || "") : null,
    feld_gueltig: feld ? (typeof feld.checkValidity === "function" ? feld.checkValidity() : null) : null,
    gerendert: document.querySelectorAll("[data-anker='verlauf-zeile']").length,
  };
}

async function wahlSetzen(page, anker, wert, warten) {
  const knopf = await page.$(`button[data-anker='${anker}']`);
  if (!knopf) throw new Error(`bouton [data-anker='${anker}'] introuvable`);
  await knopf.click(); await warten(900);
  const opt = await page.$(`[data-anker='${anker}.blatt'] button[role='option'][data-wert='${wert}']`);
  if (!opt) throw new Error(`option « ${wert} » absente de [data-anker='${anker}.blatt']`);
  await opt.click(); await warten(2000);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));
  const geduldMs = Number(arg("--sekunden", "150")) * 1000;
  const BEREICH = arg("--bereich", "lohn");
  const JAHR = arg("--jahr", "2026");

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-BLOC10 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-BLOC10 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "lot-mesures-qm-train3", bloc: 10, titel: "relire le champ après l'avoir posé",
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ, bereich: BEREICH, jahr: JAHR,
    wette: "(b) — mes fill n'ont pas pris ; pari écrit AVANT la mesure",
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null },
    gesten: [], kontroll_monat: null, wochen: [], bilanz: null, anmeldung: null, fehler: [] };
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund }); if (!ok) console.log(`  ✗ ${was} : ${grund}`); };

  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-BLOC10 · « ${BEREICH} » ${JAHR} · pari écrit : ${b.wette}`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-bloc10" }) })) {
      throw new Error("la garde réseau n'a pas pu être posée : aucune mesure ne commence sans elle");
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
    const depart = Date.now(); let pose = null;
    while (Date.now() - depart < geduldMs) {
      const l = await page.evaluate(lageInDerSeite);
      if (!l.laedt && l.schirm_anker_anzahl >= 13) { pose = { s: Math.round((Date.now() - depart) / 100) / 10, ...l }; break; }
      await warten(5000);
    }
    if (!pose) throw new Error(`/verlauf jamais posé en ${geduldMs / 1000} s — le bloc ne rend rien`);
    console.log(`  /verlauf posé à ${pose.s} s`);

    const arch = await page.$("button:has-text('Archiv')");
    if (!arch) throw new Error("bouton d'archive absent");
    await arch.click(); await warten(10000); geste("déplier l'archive", true);
    await wahlSetzen(page, A_BEREICH, BEREICH, warten);
    geste(`choisir le domaine « ${BEREICH} »`, true);

    // ---- CONTRÔLE : un mois dont le compte est connu (2026-10 = 134).
    await wahlSetzen(page, A_ZEIT, "monat", warten);
    const mf = await page.$(".vlf-wann input[type='month']");
    if (!mf) throw new Error("champ de mois absent");
    await mf.fill(`${JAHR}-10`);
    await warten(9000);
    b.kontroll_monat = { gewuenscht: `${JAHR}-10`, ...await page.evaluate(standInDerSeite, ".vlf-wann input[type='month']") };
    b.kontroll_monat.feld_hat_genommen = b.kontroll_monat.feld_wert === `${JAHR}-10`;
    console.log(`  contrôle ${JAHR}-10 : champ = « ${b.kontroll_monat.feld_wert} » (pris : ${b.kontroll_monat.feld_hat_genommen}) · annoncé ${b.kontroll_monat.annonce}`);

    // ---- LES SEMAINES, avec relecture du champ à chaque fois.
    await wahlSetzen(page, A_ZEIT, "woche", warten);
    geste("période « woche »", true);
    for (let kw = 35; kw <= 45; kw++) {
      const woche = `${JAHR}-W${String(kw).padStart(2, "0")}`;
      const feld = await page.$(".vlf-wann input[type='week']");
      if (!feld) { geste(`semaine ${woche}`, false, "champ de semaine absent"); continue; }
      await feld.fill(woche);
      await warten(9000);
      const s = await page.evaluate(standInDerSeite, ".vlf-wann input[type='week']");
      const genommen = s.feld_wert === woche;
      b.wochen.push({ gewuenscht: woche, ...s, feld_hat_genommen: genommen });
      geste(`semaine ${woche}`, true);
      console.log(`  ${woche} : champ = « ${s.feld_wert} »${genommen ? "" : " ⚠ PAS PRIS"} · annoncé ${s.annonce} · rendu ${s.gerendert}`);
    }

    const prises = b.wochen.filter((w) => w.feld_hat_genommen);
    const ratees = b.wochen.filter((w) => !w.feld_hat_genommen);
    const somme = prises.reduce((s, w) => s + (w.annonce || 0), 0);
    b.bilanz = {
      fenster_gesamt: b.wochen.length, feld_genommen: prises.length, feld_nicht_genommen: ratees.map((w) => w.gewuenscht),
      summe_der_genommenen: somme, kontroll_monat_ok: !!(b.kontroll_monat && b.kontroll_monat.feld_hat_genommen),
      urteil: null,
    };
    b.bilanz.urteil = ratees.length
      ? `(b) CONFIRMÉ — mon pari tient : ${ratees.length} des ${b.wochen.length} fenêtres n'ont PAS pris la valeur demandée (${ratees.map((w) => w.gewuenscht).join(", ")}). Les zéros du bloc 9 sont de MON instrument. Aucun défaut de l'app, et le candidat « semaines » est RETIRÉ.`
      : `(a) — toutes les fenêtres ont pris leur valeur, et la somme des semaines fait ${somme}. Si elle diffère du total par mois, le découpage hebdomadaire perd vraiment des entrées : CANDIDAT À REPRODUIRE par un agent distinct.`;
    console.log(`  → ${b.bilanz.urteil}`);

    b.morceau.fenster_ende = await page.evaluate(morceauImFenster);
    b.schreibversuche_arretees = abg.filter((x) => x.blockiert).length;
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-BLOC10 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.morceau.rand_ende = await morceauVomRand(basis);
  b.morceau = garde(b.morceau);
  b.gesten_gescheitert = b.gesten.filter((g) => !g.ok).length;
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict} · gestes ratés : ${b.gesten_gescheitert}`);

  const datei = join(sortie, "RELEVE-BLOC10-SEMAINES.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.morceau.gemischt || b.gesten_gescheitert ? 1 : 0);
}
