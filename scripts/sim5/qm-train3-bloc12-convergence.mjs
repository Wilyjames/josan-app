// ============================================================
//  SIM5 · LOT QM TRAIN 3 — BLOC 12 : ATTENDRE QUE LE COMPTE SE POSE.
//
//  CE QUI FORCE CE BLOC. Le bloc 10 a posé un candidat — le découpage
//  hebdomadaire du Verlauf perdrait des entrées — sur la foi de comptes
//  ANNONCÉS, champs relus, bloc homogène. Le bloc 11, sur le MÊME morceau
//  `index-D4ndsxHK`, a lu pour la MÊME fenêtre `2026-10` un compte annoncé
//  de **105**, là où le bloc 10 lisait **134**. Le même écran, le même
//  filtre, le même compteur, deux valeurs — et leur différence est 29,
//  exactement l'écart que je poursuis depuis le bloc 8.
//
//  Un compteur qui donne deux valeurs n'est pas une autorité : il est une
//  valeur QUI SE POSE, comme l'écran lui-même, et je l'ai lu avant qu'il se
//  pose. Changer de période REDEMANDE l'archive pour la nouvelle fenêtre
//  (`VerlaufView.jsx:266`, `verlaufArchiv(null, sp)`), et l'archive porte
//  20 000 des 21 900 entrées : tant qu'elle n'est pas revenue, le compte
//  affiché n'est que la part VIVE de la fenêtre. Mes 9 secondes fixes ne
//  suffisent pas, et les ZÉROS des semaines W42-W44 s'expliqueraient de la
//  même façon — des semaines dont tout le contenu est à l'archive.
//
//  CE BLOC NE FIXE DONC AUCUN DÉLAI. Il relit le compte toutes les deux
//  secondes jusqu'à ce qu'il soit IDENTIQUE cinq fois de suite, ou que 90 s
//  passent, et il garde la COURBE. « L'échéance fabrique le verdict » :
//  on attend le fait — que le compte cesse de bouger — et jamais une durée
//  devinée. La courbe dira aussi s'il monte par paliers (la part vive puis
//  l'archive) ou d'un coup.
//
//  CE QU'IL DÉCIDE. Si les fenêtres convergent vers des comptes qui se
//  recollent, `ABW-CANDIDAT-QM-VERLAUF-WOCHENFILTER-01` est de MOI et se
//  RETIRE. S'ils ne se recollent pas une fois posés, le candidat tient, et
//  il tient enfin sur des comptes stables.
//
//  LECTURES SEULES. Aucune capture de `/verlauf`, aucun nom, aucun export.
//
//  Usage : node scripts/sim5/qm-train3-bloc12-convergence.mjs [--bereich lohn]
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
const ZIEL_AKTIONEN = ["azk_korrektur", "azk_korrektur_gesetzt", "azk_korrektur_zurueckgenommen",
  "lohn_sonderfall_gesetzt", "lohn_sonderfall_aufgehoben"];

function lageInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const schirm = [...new Set(Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean))].filter((a) => !/^menue-/.test(a));
  return { laedt: /wird geladen|lädt\b|loading/i.test(txt), zeichen: txt.length, schirm_anker_anzahl: schirm.length };
}

function standInDerSeite(sel) {
  const el = document.querySelector(".vlf-zahl");
  const roh = el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : null;
  const m = roh ? /^(\d+)\s*\+?\s*Einträge/.exec(roh) : null;
  const feld = sel ? document.querySelector(sel) : null;
  const zeilen = Array.from(document.querySelectorAll("[data-anker='verlauf-zeile']"));
  const pro = {};
  for (const z of zeilen) {
    const a = z.getAttribute("data-wert") || "(ohne)";
    if (!pro[a]) pro[a] = { zeilen: 0, mit_grund: 0 };
    pro[a].zeilen += 1;
    if (z.querySelector(".vlf-grund")) pro[a].mit_grund += 1;
  }
  return { annonce: m ? Number(m[1]) : null, roh, feld_wert: feld ? String(feld.value || "") : null,
    gerendert: zeilen.length, pro_aktion: pro,
    laedt: /wird geladen|lädt\b|loading/i.test(String(document.body.innerText || "")) };
}

/** ATTENDRE LE FAIT : on relit toutes les 2 s jusqu'à cinq lectures
 *  identiques de suite, ou 90 s. On rend la courbe entière. */
async function konvergieren(page, sel, warten, maxMs = 90000) {
  const t0 = Date.now(); const kurve = []; let gleich = 0; let letzte = null; let stand = null;
  while (Date.now() - t0 < maxMs) {
    stand = await page.evaluate(standInDerSeite, sel);
    const s = Math.round((Date.now() - t0) / 100) / 10;
    kurve.push({ s, annonce: stand.annonce, gerendert: stand.gerendert, laedt: stand.laedt });
    gleich = (letzte !== null && stand.annonce === letzte) ? gleich + 1 : 0;
    letzte = stand.annonce;
    if (gleich >= 4) return { ...stand, kurve, konvergiert: true, sekunden: s };
    await warten(2000);
  }
  return { ...stand, kurve, konvergiert: false, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
}

async function wahlSetzen(page, anker, wert, warten) {
  const knopf = await page.$(`button[data-anker='${anker}']`);
  if (!knopf) throw new Error(`bouton [data-anker='${anker}'] introuvable`);
  await knopf.click(); await warten(900);
  const opt = await page.$(`[data-anker='${anker}.blatt'] button[role='option'][data-wert='${wert}']`);
  if (!opt) throw new Error(`option « ${wert} » absente de [data-anker='${anker}.blatt']`);
  await opt.click(); await warten(1500);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));
  const BEREICH = arg("--bereich", "lohn");
  const JAHR = arg("--jahr", "2026");

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-BLOC12 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-BLOC12 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "lot-mesures-qm-train3", bloc: 12, titel: "attendre que le compte se pose",
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ, bereich: BEREICH,
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null },
    gesten: [], fenster: [], bilanz: null, anmeldung: null, fehler: [] };
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund }); if (!ok) console.log(`  ✗ ${was} : ${grund}`); };

  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-BLOC12 · « ${BEREICH} » — on attend le FAIT, jamais une durée devinée`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-bloc12" }) })) {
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
    const t0 = Date.now(); let pose = null;
    while (Date.now() - t0 < 150000) {
      const l = await page.evaluate(lageInDerSeite);
      if (!l.laedt && l.schirm_anker_anzahl >= 13) { pose = Math.round((Date.now() - t0) / 100) / 10; break; }
      await warten(5000);
    }
    if (pose == null) throw new Error("/verlauf jamais posé — le bloc ne rend rien");
    console.log(`  /verlauf posé à ${pose} s`);

    const arch = await page.$("button:has-text('Archiv')");
    if (!arch) throw new Error("bouton d'archive absent");
    await arch.click(); geste("déplier l'archive", true);
    const nachArchiv = await konvergieren(page, null, warten);
    console.log(`  archive dépliée : compte posé à ${nachArchiv.annonce} après ${nachArchiv.sekunden} s`);

    await wahlSetzen(page, A_BEREICH, BEREICH, warten);
    geste(`domaine « ${BEREICH} »`, true);
    const ganz = await konvergieren(page, null, warten);
    b.fenster.push({ was: "domaine seul (période « alles »)", gewuenscht: null, ...ganz });
    console.log(`  ${BEREICH}, « alles » : posé à ${ganz.annonce} après ${ganz.sekunden} s · courbe ${ganz.kurve.map((k) => k.annonce).join("→")}`);

    // ---- Le mois litigieux : 105 au bloc 11, 134 au bloc 10.
    await wahlSetzen(page, A_ZEIT, "monat", warten);
    for (const monat of [`${JAHR}-09`, `${JAHR}-10`]) {
      const feld = await page.$(".vlf-wann input[type='month']");
      if (!feld) { geste(`mois ${monat}`, false, "champ absent"); continue; }
      await feld.fill(monat);
      const k = await konvergieren(page, ".vlf-wann input[type='month']", warten);
      b.fenster.push({ was: `mois ${monat}`, gewuenscht: monat, ...k,
        ziel_aktionen: ZIEL_AKTIONEN.filter((a) => k.pro_aktion && k.pro_aktion[a]) });
      geste(`mois ${monat}`, true);
      console.log(`  ${monat} : posé à ${k.annonce} après ${k.sekunden} s${k.konvergiert ? "" : " ⚠ NON CONVERGÉ"} · courbe ${k.kurve.map((x) => x.annonce).join("→")}`);
    }

    // ---- Les semaines à zéro, celles qui portaient le candidat.
    await wahlSetzen(page, A_ZEIT, "woche", warten);
    for (const kw of [40, 41, 42, 43, 44]) {
      const woche = `${JAHR}-W${String(kw).padStart(2, "0")}`;
      const feld = await page.$(".vlf-wann input[type='week']");
      if (!feld) { geste(`semaine ${woche}`, false, "champ absent"); continue; }
      await feld.fill(woche);
      const k = await konvergieren(page, ".vlf-wann input[type='week']", warten);
      b.fenster.push({ was: `semaine ${woche}`, gewuenscht: woche, ...k,
        ziel_aktionen: ZIEL_AKTIONEN.filter((a) => k.pro_aktion && k.pro_aktion[a]) });
      geste(`semaine ${woche}`, true);
      console.log(`  ${woche} : posé à ${k.annonce} après ${k.sekunden} s${k.konvergiert ? "" : " ⚠ NON CONVERGÉ"} · courbe ${k.kurve.map((x) => x.annonce).join("→")}`);
    }

    const f = (w) => (b.fenster.find((x) => x.was === w) || {}).annonce;
    const okt = f(`mois ${JAHR}-10`);
    const wochenOkt = [40, 41, 42, 43, 44].map((k) => f(`semaine ${JAHR}-W${k}`) || 0);
    const sWo = wochenOkt.reduce((a, c) => a + c, 0);
    b.bilanz = {
      oktober: okt, wochen_die_oktober_decken: wochenOkt, summe_dieser_wochen: sWo,
      alle_konvergiert: b.fenster.every((x) => x.konvergiert),
      urteil: null,
    };
    b.bilanz.urteil = !b.bilanz.alle_konvergiert
      ? "AU MOINS UNE FENÊTRE N'A PAS CONVERGÉ en 90 s — rien ne se conclut de ce bloc."
      : sWo >= okt
        ? `CANDIDAT RETIRÉ : une fois les comptes POSÉS, les semaines qui couvrent octobre (${wochenOkt.join(" + ")} = ${sWo}) couvrent bien le mois (${okt}). L'écart venait de mon impatience, pas de l'app.`
        : `CANDIDAT MAINTENU : comptes posés, octobre ${okt}, semaines ${wochenOkt.join(" + ")} = ${sWo}. L'écart survit à la convergence.`;
    console.log(`  → ${b.bilanz.urteil}`);

    b.morceau.fenster_ende = await page.evaluate(morceauImFenster);
    b.schreibversuche_arretees = abg.filter((x) => x.blockiert).length;
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-BLOC12 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.morceau.rand_ende = await morceauVomRand(basis);
  b.morceau = garde(b.morceau);
  b.gesten_gescheitert = b.gesten.filter((g) => !g.ok).length;
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict} · gestes ratés : ${b.gesten_gescheitert}`);

  const datei = join(sortie, "RELEVE-BLOC12-CONVERGENCE.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.morceau.gemischt || b.gesten_gescheitert ? 1 : 0);
}
