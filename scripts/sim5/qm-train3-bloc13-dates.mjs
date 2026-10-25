// ============================================================
//  SIM5 · LOT QM TRAIN 3 — BLOC 13 : QUELLES DATES LA VUE D'OCTOBRE
//  CONTIENT-ELLE VRAIMENT ?
//
//  CE QU'IL FAUT TRANCHER. Comptes posés, même morceau : le mois 2026-10
//  du domaine `lohn` annonce 134 entrées, et les cinq semaines qui le
//  recouvrent en annoncent 110, dont zéro pour tout le 12→31 octobre. Deux
//  lectures de cela, et elles n'appellent pas la même correction :
//    (A) le filtre de SEMAINE perd des entrées du 12→31.10 ;
//    (B) le filtre de MOIS en ramasse qui ne sont pas d'octobre.
//  Tant que je ne sais pas laquelle, proposer une cause serait inventer.
//
//  LA MESURE QUI SÉPARE. Octobre rend 134 lignes et le plafond est à 150 :
//  la vue est donc ENTIÈRE, rien n'est coupé. Il suffit de lire les DATES
//  qu'elle groupe — `VerlaufView.jsx:526` rend un `.dayname` par jour, qui
//  porte « <jour> · AAAA-MM-JJ · <n> ». Si toutes les dates tombent dans
//  octobre et que certaines sont après le 11, c'est (A). Si des dates sont
//  hors d'octobre, c'est (B). Les deux peuvent coexister, et le relevé le
//  dira.
//
//  Une date n'est pas une donnée personnelle : on relève les `.dayname`,
//  jamais une ligne. Aucune capture, aucun nom, aucun export.
//
//  Usage : node scripts/sim5/qm-train3-bloc13-dates.mjs [--bereich lohn] [--monat 2026-10]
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

/** Le compte annoncé, les lignes, ET les jours que la vue groupe. */
function standInDerSeite() {
  const txt = (s) => String((s && s.textContent) || "").replace(/\s+/g, " ").trim();
  const el = document.querySelector(".vlf-zahl");
  const roh = el ? txt(el) : null;
  const m = roh ? /^(\d+)\s*\+?\s*Einträge/.exec(roh) : null;
  const tage = Array.from(document.querySelectorAll(".dayname")).map((d) => {
    const t = txt(d);
    const datum = (/(\d{4}-\d{2}-\d{2})/.exec(t) || [])[1] || null;
    const n = (/·\s*(\d+)\s*$/.exec(t) || [])[1];
    return { datum, zeilen: n ? Number(n) : null };
  }).filter((x) => x.datum);
  return { annonce: m ? Number(m[1]) : null, roh,
    gerendert: document.querySelectorAll("[data-anker='verlauf-zeile']").length, tage };
}

async function konvergieren(page, warten, maxMs = 90000) {
  const t0 = Date.now(); let gleich = 0, letzte = null, stand = null; const kurve = [];
  while (Date.now() - t0 < maxMs) {
    stand = await page.evaluate(standInDerSeite);
    kurve.push(stand.annonce);
    gleich = (letzte !== null && stand.annonce === letzte) ? gleich + 1 : 0;
    letzte = stand.annonce;
    if (gleich >= 4) return { ...stand, kurve, konvergiert: true, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(2000);
  }
  return { ...stand, kurve, konvergiert: false, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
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
  const BEREICH = arg("--bereich", "lohn");
  const MONAT = arg("--monat", "2026-10");

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-BLOC13 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-BLOC13 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "lot-mesures-qm-train3", bloc: 13, titel: "quelles dates la vue d'octobre contient vraiment",
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ, bereich: BEREICH, monat: MONAT,
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null },
    gesten: [], monat_sicht: null, wochen_sicht: [], bilanz: null, anmeldung: null, fehler: [] };
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund }); if (!ok) console.log(`  ✗ ${was} : ${grund}`); };

  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-BLOC13 · « ${BEREICH} » ${MONAT} — les dates, pas les comptes`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-bloc13" }) })) {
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

    const arch = await page.$("button:has-text('Archiv')");
    if (!arch) throw new Error("bouton d'archive absent");
    await arch.click(); geste("déplier l'archive", true);
    await konvergieren(page, warten);
    await wahlSetzen(page, A_BEREICH, BEREICH, warten);
    geste(`domaine « ${BEREICH} »`, true);
    await konvergieren(page, warten);

    await wahlSetzen(page, A_ZEIT, "monat", warten);
    const mf = await page.$(".vlf-wann input[type='month']");
    if (!mf) throw new Error("champ de mois absent");
    await mf.fill(MONAT);
    const k = await konvergieren(page, warten);
    geste(`mois ${MONAT}`, true);
    b.monat_sicht = k;
    const imMonat = k.tage.filter((t) => t.datum.startsWith(MONAT));
    const ausserhalb = k.tage.filter((t) => !t.datum.startsWith(MONAT));
    const nachDem11 = imMonat.filter((t) => Number(t.datum.slice(8, 10)) > 11);
    b.monat_sicht.tage_im_monat = imMonat.length;
    b.monat_sicht.tage_ausserhalb = ausserhalb;
    b.monat_sicht.tage_nach_dem_11 = nachDem11;
    b.monat_sicht.summe_tageszaehler = k.tage.reduce((s, t) => s + (t.zeilen || 0), 0);
    console.log(`  ${MONAT} : annoncé ${k.annonce}, rendu ${k.gerendert}, ${k.tage.length} jour(s) groupé(s), somme des compteurs de jour ${b.monat_sicht.summe_tageszaehler}`);
    console.log(`  dates : ${k.tage.map((t) => `${t.datum}(${t.zeilen})`).join(" ")}`);
    console.log(`  hors du mois : ${ausserhalb.length ? ausserhalb.map((t) => t.datum).join(", ") : "aucune"} · après le 11 : ${nachDem11.length ? nachDem11.map((t) => t.datum).join(", ") : "aucune"}`);

    // Contre-épreuve : les trois semaines à zéro, et leurs dates.
    await wahlSetzen(page, A_ZEIT, "woche", warten);
    for (const kw of [42, 43, 44]) {
      const woche = `2026-W${kw}`;
      const feld = await page.$(".vlf-wann input[type='week']");
      if (!feld) { geste(`semaine ${woche}`, false, "champ absent"); continue; }
      await feld.fill(woche);
      const w = await konvergieren(page, warten);
      b.wochen_sicht.push({ woche, annonce: w.annonce, gerendert: w.gerendert, tage: w.tage, konvergiert: w.konvergiert });
      geste(`semaine ${woche}`, true);
      console.log(`  ${woche} : annoncé ${w.annonce}, ${w.tage.length} jour(s) : ${w.tage.map((t) => t.datum).join(", ") || "—"}`);
    }

    b.bilanz = {
      monat_annonce: k.annonce, monat_gerendert: k.gerendert,
      tage_ausserhalb_des_monats: ausserhalb.map((t) => t.datum),
      tage_nach_dem_11: nachDem11.map((t) => `${t.datum}(${t.zeilen})`),
      zeilen_nach_dem_11: nachDem11.reduce((s, t) => s + (t.zeilen || 0), 0),
      urteil: null,
    };
    b.bilanz.urteil = ausserhalb.length
      ? `(B) — la vue du mois ${MONAT} groupe des jours HORS du mois : ${ausserhalb.map((t) => t.datum).join(", ")}. C'est le filtre de MOIS qui ramasse trop, et non la semaine qui perd.`
      : nachDem11.length
        ? `(A) — toutes les dates sont dans ${MONAT}, et ${b.bilanz.zeilen_nach_dem_11} ligne(s) tombent APRÈS le 11, là où les semaines W42-W44 annoncent zéro. C'est le filtre de SEMAINE qui perd.`
        : `NI (A) NI (B) — toutes les dates sont dans ${MONAT} et aucune après le 11 : les semaines W42-W44 ont raison d'être vides, et c'est le COMPTE du mois (${k.annonce}) qui ne correspond pas à ses propres jours.`;
    console.log(`  → ${b.bilanz.urteil}`);

    b.morceau.fenster_ende = await page.evaluate(morceauImFenster);
    b.schreibversuche_arretees = abg.filter((x) => x.blockiert).length;
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-BLOC13 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.morceau.rand_ende = await morceauVomRand(basis);
  b.morceau = garde(b.morceau);
  b.gesten_gescheitert = b.gesten.filter((g) => !g.ok).length;
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict} · gestes ratés : ${b.gesten_gescheitert}`);

  const datei = join(sortie, "RELEVE-BLOC13-DATES.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.morceau.gemischt || b.gesten_gescheitert ? 1 : 0);
}
