// ============================================================
//  SIM5 · LOT QM TRAIN 3 — BLOC 14 : L'EXPÉRIENCE LICITE, SUR DONNÉES
//  FERMÉES.
//
//  POURQUOI CELLE-CI ET PAS L'AUTRE. Le bloc 13 a retiré mon candidat :
//  j'avais comparé un compte de MOIS à des comptes de SEMAINES relevés
//  minutes plus tard, sur le mois COURANT et la semaine COURANTE d'un
//  journal qui grossit de plus de mille entrées à l'heure. Des fenêtres
//  mesurées à des instants différents sur une période ouverte ne se
//  soustraient pas. La règle qui manquait : **on ne compare que des
//  fenêtres FERMÉES.**
//
//  SEPTEMBRE EST FERMÉ. Plus personne n'y écrit, les comptes y sont des
//  quantités et non des flux. Et on évite en plus le piège des bords : au
//  lieu de comparer un mois à des semaines qui en débordent, on compare
//  **une semaine aux JOURS QU'ELLE CONTIENT** — une partition exacte, sans
//  reste. Deux semaines sont prises :
//    · W39 (21→27.09), qui annonçait 26 — une semaine PLEINE ;
//    · W38 (14→20.09), qui annonçait 0 — une semaine VIDE, et c'est le cas
//      intéressant : si l'un de ses sept jours porte quelque chose quand la
//      semaine dit zéro, le défaut est là, nommé et borné.
//
//  CHAQUE FENÊTRE ATTEND LE FAIT : compte relu toutes les 2 s jusqu'à cinq
//  lectures identiques (bloc 12). Et le bloc REFUSE DE CONCLURE si une
//  source est vide ou si une fenêtre n'a pas convergé — leçon du bloc 13,
//  où un sélecteur sans résultat avait produit un verdict qui semblait
//  plein.
//
//  LECTURES SEULES. Aucune capture, aucun nom, aucun export.
//
//  Usage : node scripts/sim5/qm-train3-bloc14-septembre.mjs [--bereich lohn]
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

/** Les deux semaines éprouvées et les jours qu'elles contiennent. */
const PRUEFUNGEN = [
  { woche: "2026-W38", tage: ["2026-09-14", "2026-09-15", "2026-09-16", "2026-09-17", "2026-09-18", "2026-09-19", "2026-09-20"] },
  { woche: "2026-W39", tage: ["2026-09-21", "2026-09-22", "2026-09-23", "2026-09-24", "2026-09-25", "2026-09-26", "2026-09-27"] },
];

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
  return { annonce: m ? Number(m[1]) : null, roh, feld_wert: feld ? String(feld.value || "") : null,
    zahl_vorhanden: !!el, gerendert: document.querySelectorAll("[data-anker='verlauf-zeile']").length };
}

async function konvergieren(page, sel, warten, maxMs = 90000) {
  const t0 = Date.now(); let gleich = 0, letzte = null, stand = null; const kurve = [];
  while (Date.now() - t0 < maxMs) {
    stand = await page.evaluate(standInDerSeite, sel);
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

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-BLOC14 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-BLOC14 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "lot-mesures-qm-train3", bloc: 14, titel: "septembre, mois fermé : une semaine contre ses jours",
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ, bereich: BEREICH,
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null },
    gesten: [], monat_september: null, pruefungen: [], bilanz: null, anmeldung: null, fehler: [] };
  const geste = (was, ok, grund = null) => { b.gesten.push({ was, ok, grund }); if (!ok) console.log(`  ✗ ${was} : ${grund}`); };

  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-BLOC14 · « ${BEREICH} » · septembre, mois FERMÉ · une semaine contre ses jours`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-bloc14" }) })) {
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
    await konvergieren(page, null, warten);
    await wahlSetzen(page, A_BEREICH, BEREICH, warten);
    geste(`domaine « ${BEREICH} »`, true);
    await konvergieren(page, null, warten);

    // Le mois de septembre, pour mémoire (il doit rester à 35 : il est clos).
    await wahlSetzen(page, A_ZEIT, "monat", warten);
    const mf = await page.$(".vlf-wann input[type='month']");
    if (!mf) throw new Error("champ de mois absent");
    await mf.fill("2026-09");
    b.monat_september = await konvergieren(page, ".vlf-wann input[type='month']", warten);
    geste("mois 2026-09", true);
    console.log(`  2026-09 : ${b.monat_september.annonce} (courbe ${b.monat_september.kurve.join("→")})`);

    for (const p of PRUEFUNGEN) {
      await wahlSetzen(page, A_ZEIT, "woche", warten);
      const wf = await page.$(".vlf-wann input[type='week']");
      if (!wf) { geste(`semaine ${p.woche}`, false, "champ absent"); continue; }
      await wf.fill(p.woche);
      const w = await konvergieren(page, ".vlf-wann input[type='week']", warten);
      geste(`semaine ${p.woche}`, true);
      console.log(`  ${p.woche} : ${w.annonce} (champ « ${w.feld_wert} », courbe ${w.kurve.join("→")})`);

      await wahlSetzen(page, A_ZEIT, "tag", warten);
      const tage = [];
      for (const tag of p.tage) {
        const tf = await page.$(".vlf-wann input[type='date']") || await page.$(".vlf-wann input");
        if (!tf) { geste(`jour ${tag}`, false, "champ de jour absent"); continue; }
        await tf.fill(tag);
        const t = await konvergieren(page, ".vlf-wann input", warten);
        tage.push({ tag, annonce: t.annonce, feld_wert: t.feld_wert, konvergiert: t.konvergiert,
          feld_hat_genommen: t.feld_wert === tag, kurve: t.kurve });
        geste(`jour ${tag}`, true);
        console.log(`    ${tag} : ${t.annonce}${t.feld_wert === tag ? "" : ` ⚠ champ = « ${t.feld_wert} »`}`);
      }
      const summe = tage.reduce((s, x) => s + (x.annonce || 0), 0);
      const alleGenommen = tage.length === p.tage.length && tage.every((x) => x.feld_hat_genommen);
      const alleKonvergiert = w.konvergiert && tage.every((x) => x.konvergiert);
      b.pruefungen.push({ woche: p.woche, woche_annonce: w.annonce, woche_kurve: w.kurve,
        tage, summe_der_tage: summe, alle_felder_genommen: alleGenommen, alle_konvergiert: alleKonvergiert,
        stimmt: w.annonce === summe,
        urteil: !alleGenommen ? "NON CONCLUANT — un champ de jour n'a pas pris sa valeur"
          : !alleKonvergiert ? "NON CONCLUANT — une fenêtre n'a pas convergé en 90 s"
          : w.annonce === summe ? `CONCORDE : semaine ${w.annonce} = somme des sept jours ${summe}`
          : `DISCORDE : semaine ${w.annonce}, somme des sept jours ${summe}` });
      console.log(`  → ${p.woche} : ${b.pruefungen[b.pruefungen.length - 1].urteil}`);
    }

    const nicht = b.pruefungen.filter((p) => !p.alle_felder_genommen || !p.alle_konvergiert);
    const discord = b.pruefungen.filter((p) => p.alle_felder_genommen && p.alle_konvergiert && !p.stimmt);
    b.bilanz = {
      september: b.monat_september.annonce,
      gepruefte_wochen: b.pruefungen.map((p) => ({ woche: p.woche, woche: p.woche, annonce: p.woche_annonce, summe_tage: p.summe_der_tage, stimmt: p.stimmt })),
      nicht_schluessig: nicht.map((p) => p.woche), discordant: discord.map((p) => p.woche),
      urteil: null,
    };
    b.bilanz.urteil = b.pruefungen.length === 0
      ? "AUCUNE ÉPREUVE MENÉE — rien ne se conclut (source vide)."
      : nicht.length
        ? `NON CONCLUANT pour ${nicht.map((p) => p.woche).join(", ")} — rien ne se conclut de celles-là.`
        : discord.length
          ? `DISCORDE sur données FERMÉES pour ${discord.map((p) => p.woche).join(", ")} : le filtre de semaine et le filtre de jour ne donnent pas le même contenu. CANDIDAT À REPRODUIRE.`
          : `CONCORDE sur toutes les semaines éprouvées, sur données FERMÉES : le découpage par semaine ne perd rien. Le soupçon des blocs 10-12 est CLOS, et il était bien de ma méthode.`;
    console.log(`  → ${b.bilanz.urteil}`);

    b.morceau.fenster_ende = await page.evaluate(morceauImFenster);
    b.schreibversuche_arretees = abg.filter((x) => x.blockiert).length;
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-BLOC14 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.morceau.rand_ende = await morceauVomRand(basis);
  b.morceau = garde(b.morceau);
  b.gesten_gescheitert = b.gesten.filter((g) => !g.ok).length;
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict} · gestes ratés : ${b.gesten_gescheitert}`);

  const datei = join(sortie, "RELEVE-BLOC14-SEPTEMBRE.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.morceau.gemischt || b.gesten_gescheitert ? 1 : 0);
}
