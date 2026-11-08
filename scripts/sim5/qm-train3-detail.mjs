// ============================================================
//  SIM5 · LOT QM TRAIN 3 — LA SECONDE PASSE : CE QUE LE BALAYAGE A LAISSÉ
//  OUVERT (25.10.2026).
//
//  Le balayage (`qm-train3-mesure.mjs`) a dit quels écrans s'ouvrent. Il n'a
//  pas dit ce qu'ils PORTENT. Cette passe-ci lit, sur les seuls écrans du
//  train 3 :
//    · `/abweichungen` : combien de dossiers, et lesquels nomment un des cinq
//      salariés du jeu — la cause portée par DEP-qm-M01..M05 depuis le 24.10
//      (« aucun Abweichung rattaché à M01-M05 ») se juge là ;
//    · `/antr` et `/fuel` : l'inventaire des BOUTONS offerts au QM, avec leur
//      état actif/inactif. A5 ne demande pas seulement que le QM VOIE : il
//      demande qu'« un geste non prévu soit refusé avec motif » ;
//    · `/projekte` → l'Akte → la Checkliste : A14. Le droit d'écrire
//      « projekte » n'est PAS au QM (roles.js SCHREIB_BEREICHE.projekte),
//      et repository.js:75 n'abat un point qu'à qui l'a : on mesure donc que
//      la case EXISTE et qu'elle est refusée, jamais qu'elle s'abat ;
//    · `/qmcockpit` : les faits de la file `qm.nachfassen`.
//
//  MÊMES GARDES QUE LA PREMIÈRE PASSE, et une de plus : AUCUN CLIC QUI
//  ÉCRIT. Les seuls clics permis ici sont de LECTURE — un onglet, une ligne
//  de liste, un panneau qui s'ouvre. La garde réseau reste le filet : toute
//  écriture vers la base est arrêtée et comptée, nommée ou non.
//
//  Usage : node scripts/sim5/qm-train3-detail.mjs [--url …] [--sortie D]
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { gardeSetzen } from "../v10/lauf4/ecran/netz.mjs";
import { navigieren, fensterSchliessen, refusGelesen } from "../v10/lauf4/ecran/seite.mjs";
import { FIXTURE_5 } from "./qm-train3-mesure.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-qm@josan-test.invalid";
const KURZ = "p-rolle-qm";

/** L'inventaire des boutons VISIBLES : ancre, libellé court, actif ou non.
 *  Rien n'est cliqué ici ; on dit ce qui est OFFERT. */
function knoepfeInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  return Array.from(document.querySelectorAll("button")).filter(vu).map((b) => ({
    anker: b.getAttribute("data-anker") || null,
    text: String(b.textContent || "").trim().slice(0, 48),
    klasse: String(b.className || "").slice(0, 40),
    aus: !!b.disabled,
    titel: String(b.getAttribute("title") || "").slice(0, 60) || null,
  })).filter((b) => b.anker || b.text);
}

/** Les dossiers d'un registre : leur état et les noms du jeu qu'ils portent. */
function dossiersInDerSeite(noms) {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const sel = "[data-anker='nk.dossier'],[data-anker='nk.liste']>*,.nk-dossier,.nk-zeile";
  const els = Array.from(document.querySelectorAll(sel)).filter(vu);
  return {
    anzahl: els.length,
    dossiers: els.slice(0, 30).map((e) => {
      const t = String(e.innerText || "").replace(/\s+/g, " ").trim();
      return { kopf: t.slice(0, 90), namen: noms.filter((n) => t.toLowerCase().includes(n.toLowerCase())) };
    }),
  };
}

/** Le texte d'un écran réduit à ses lignes non vides, borné (garde RGPD). */
function zeilenInDerSeite(max) {
  return String(document.body.innerText || "").split("\n")
    .map((l) => l.trim()).filter(Boolean).slice(0, max);
}

/** Le relevé de la Checkliste : la case existe-t-elle, et s'abat-elle ? */
function checklisteInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const btns = Array.from(document.querySelectorAll("button.ckl-box-btn"));
  return {
    schirm: !!document.querySelector("[data-anker='checkliste.schirm']"),
    leer: !!document.querySelector("[data-anker='checkliste.leer']"),
    kopf: String((document.querySelector("[data-anker='checkliste.kopf']") || {}).innerText || "").replace(/\s+/g, " ").trim().slice(0, 120),
    punkte: document.querySelectorAll(".ckl-liste li").length,
    box: document.querySelectorAll(".ckl-box").length,
    box_ok: document.querySelectorAll(".ckl-box-ok").length,
    box_btn: btns.length,
    box_btn_sichtbar: btns.filter(vu).length,
    box_btn_aus: btns.filter((b) => b.disabled).length,
    fehler: String((document.querySelector("[data-anker='checkliste.fehler']") || {}).textContent || "").slice(0, 160) || null,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-DETAIL : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-DETAIL : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });
  const noms = FIXTURE_5.map((f) => f.name);
  console.log(`QM-DETAIL · ${basis} · ${KURZ}`);

  const b = { lot: "lot-mesures-qm-train3", passe: "detail", erzeugtAm: new Date().toISOString(), basis, konto: KURZ,
    build_servi: null, anmeldung: null, abweichungen: null, antr: null, fuel: null, projekte: null,
    checkliste: null, qmcockpit: null, auditmappe: null, abgewiesen: [], fehler: [] };

  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-detail" }) })) {
      throw new Error("la garde réseau n'a pas pu être posée : aucune mesure ne commence sans elle");
    }
    const page = await context.newPage();
    await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 120000 });
    const r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO, kurz: KURZ }, sekunden: 90 });
    b.anmeldung = { lebt: r.lebt, grund: r.grund, sekunden: r.sekunden };
    if (!r.lebt) throw new Error(`connexion impossible : ${r.grund}`);
    await warten(4000);
    b.build_servi = await page.evaluate(() => {
      const m = Array.from(document.querySelectorAll("script[src]")).map((x) => /\/(index-[A-Za-z0-9_-]+)\.js/.exec(x.src)).find(Boolean);
      return m ? m[1] : null;
    });
    console.log(`  build : ${b.build_servi}`);

    // ---- /abweichungen : le registre, dossier par dossier.
    await navigieren(page, "/abweichungen", { haltenMs: 3000 }); await warten(2500);
    b.abweichungen = {
      ...await page.evaluate(dossiersInDerSeite, noms),
      zeilen: await page.evaluate(zeilenInDerSeite, 40),
      knoepfe: await page.evaluate(knoepfeInDerSeite),
    };
    console.log(`  /abweichungen : ${b.abweichungen.anzahl} dossier(s)`);

    // ---- /antr : A5 volet Urlaub — ce qui est OFFERT au QM.
    await fensterSchliessen(page).catch(() => {});
    await navigieren(page, "/antr", { haltenMs: 3000 }); await warten(2500);
    b.antr = { knoepfe: await page.evaluate(knoepfeInDerSeite), zeilen: await page.evaluate(zeilenInDerSeite, 30) };
    console.log(`  /antr : ${b.antr.knoepfe.length} bouton(s) visibles`);

    // ---- /fuel : A5 volet Tank — la file, ses onglets, ses boutons.
    await fensterSchliessen(page).catch(() => {});
    await navigieren(page, "/fuel", { haltenMs: 3000 }); await warten(3000);
    b.fuel = { knoepfe: await page.evaluate(knoepfeInDerSeite), zeilen: await page.evaluate(zeilenInDerSeite, 40),
      reiter: {} };
    for (const reiter of ["kraftstoff.reiter-anfragen", "kraftstoff.reiter-belege", "kraftstoff.reiter-einstellungen"]) {
      try {
        const el = await page.$(`[data-anker="${reiter}"]`);
        if (!el) { b.fuel.reiter[reiter] = { da: false }; continue; }
        await el.click(); await warten(2500);
        b.fuel.reiter[reiter] = { da: true, zeilen: await page.evaluate(zeilenInDerSeite, 25),
          knoepfe: (await page.evaluate(knoepfeInDerSeite)).filter((x) => x.anker && x.anker.startsWith("kraftstoff")),
          refus: await refusGelesen(page) };
      } catch (e) { b.fuel.reiter[reiter] = { da: true, fehler: String(e.message || e).slice(0, 140) }; }
    }
    await page.screenshot({ path: join(sortie, "detail-fuel-anfragen.png") });
    console.log(`  /fuel : onglets lus — ${Object.keys(b.fuel.reiter).join(", ")}`);

    // ---- /projekte → Akte → Checkliste : A14.
    await fensterSchliessen(page).catch(() => {});
    await navigieren(page, "/projekte", { haltenMs: 3000 }); await warten(2500);
    b.projekte = { knoepfe: await page.evaluate(knoepfeInDerSeite), zeilen: await page.evaluate(zeilenInDerSeite, 30) };
    const projekt = await page.$("[data-anker='projekte.projekt']");
    if (!projekt) {
      b.checkliste = { erreicht: false, grund: "aucune ligne de projet (ancre projekte.projekt) à l'écran du QM" };
    } else {
      await projekt.click(); await warten(3000);
      const nachKlick = { zeilen: await page.evaluate(zeilenInDerSeite, 35), knoepfe: await page.evaluate(knoepfeInDerSeite) };
      const cklKnopf = nachKlick.knoepfe.find((k) => /checkliste/i.test(k.text) || /checkliste/i.test(k.titel || ""));
      if (!cklKnopf) {
        b.checkliste = { erreicht: false, grund: "la fiche du projet ouverte sous QM n'offre aucun bouton « Checkliste »", nach_klick: nachKlick };
      } else {
        const h = await page.$(`button[title*="Checkliste"], button:has-text("Checkliste")`);
        if (h) { await h.click(); await warten(3000); }
        b.checkliste = { erreicht: true, ...await page.evaluate(checklisteInDerSeite),
          refus: await refusGelesen(page), nach_klick: nachKlick };
        await page.screenshot({ path: join(sortie, "detail-checkliste.png") });
      }
    }
    console.log(`  A14 Checkliste : ${b.checkliste.erreicht ? `atteinte (${b.checkliste.box_btn} case(s), ${b.checkliste.box_btn_aus} inactive(s))` : `NON atteinte — ${b.checkliste.grund}`}`);

    // ---- /qmcockpit : la file nachfassen.
    await fensterSchliessen(page).catch(() => {});
    await navigieren(page, "/qmcockpit", { haltenMs: 3000 }); await warten(2500);
    b.qmcockpit = { zeilen: await page.evaluate(zeilenInDerSeite, 45),
      knoepfe: (await page.evaluate(knoepfeInDerSeite)).filter((x) => x.anker && x.anker.startsWith("qm")) };
    await page.screenshot({ path: join(sortie, "detail-qmcockpit.png") });

    // ---- /auditmappe : l'état vide, nommé.
    await fensterSchliessen(page).catch(() => {});
    await navigieren(page, "/auditmappe", { haltenMs: 3000 }); await warten(2500);
    b.auditmappe = { zeilen: await page.evaluate(zeilenInDerSeite, 20), knoepfe: await page.evaluate(knoepfeInDerSeite) };

    const parPfad = new Map();
    for (const a of abg.filter((x) => x.blockiert)) {
      const k = `${a.methode} ${a.host}${a.pfad}`; parPfad.set(k, (parPfad.get(k) || 0) + 1);
    }
    b.abgewiesen = [...parPfad.entries()].map(([k, n]) => ({ anfrage: k, mal: n })).sort((x, y) => y.mal - x.mal);
    b.schreibversuche_arretees = b.abgewiesen.reduce((s, x) => s + x.mal, 0);
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-DETAIL : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
  const datei = join(sortie, "RELEVE-DETAIL.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length ? 1 : 0);
}
