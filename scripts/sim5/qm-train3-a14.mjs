// ============================================================
//  SIM5 · LOT QM TRAIN 3 — A14 PAR SA VRAIE PORTE, ET LES TROIS ÉCRANS LUS
//  DANS LEUR CADRE (25.10.2026).
//
//  POURQUOI CETTE TROISIÈME PASSE. La seconde cherchait la Baustellen-
//  Checkliste depuis `/projekte` : ce n'est pas sa porte. La Checkliste est un
//  écran de la phase C, ouvert par `phaseCOeffnen` depuis le BAUSTELLEN-
//  POSTFACH (`bau-postfach.checkliste`, BaustellenPostfach.jsx:1258) — le
//  premier devoir du QM (roles.js:99) et la porte même que le train QM avait
//  essayée le 22.10 (« keine Akte », BLANC-QM-checkliste-01).
//
//  ET POURQUOI LES TROIS ÉCRANS SONT RELUS. Le relevé de la seconde passe
//  bornait le texte aux 20-45 premières lignes : sous cette app, ce sont les
//  lignes du MENU. Les chiffres de `/qmcockpit`, l'état vide de
//  `/auditmappe` et les deux dossiers de `/abweichungen` vivent après. On lit
//  donc le CADRE de l'écran (`*.schirm`), pas le corps du document.
//
//  MÊMES GARDES : staging seul, mot de passe jamais hors de la porte, un
//  compte une session, aucun clic qui écrit, garde réseau en filet.
//  LE SEUL CLIC D'ÉCRITURE QUE CETTE PASSE NE FERA PAS : cocher un point de
//  la Checkliste. `projekte/repository.js:75` ne l'abat qu'à qui peut écrire
//  « projekte », et `SCHREIB_BEREICHE.projekte` ne nomme pas le qm : on
//  mesure donc que la case EXISTE et qu'elle est refusée, jamais qu'elle
//  s'abat.
//
//  Usage : node scripts/sim5/qm-train3-a14.mjs [--url …] [--sortie D]
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { gardeSetzen } from "../v10/lauf4/ecran/netz.mjs";
import { navigieren, fensterSchliessen, refusGelesen } from "../v10/lauf4/ecran/seite.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-qm@josan-test.invalid";
const KURZ = "p-rolle-qm";

/** Le texte d'un écran DANS SON CADRE, borné — jamais le corps du document. */
function cadreInDerSeite({ sel, max = 60 }) {
  const el = document.querySelector(sel);
  if (!el) return { da: false, sel, zeilen: [] };
  return { da: true, sel, zeilen: String(el.innerText || "").split("\n").map((l) => l.trim()).filter(Boolean).slice(0, max) };
}

/** Les boutons de la phase C au Baustellen-Postfach : offerts ? actifs ? motif ? */
function phaseCKnoepfeInDerSeite() {
  const lire = (a) => {
    const b = document.querySelector(`[data-anker="${a}"]`);
    if (!b) return { da: false };
    return { da: true, aus: !!b.disabled, text: String(b.textContent || "").trim().slice(0, 40),
      titel: String(b.getAttribute("title") || "").slice(0, 140) || null };
  };
  return {
    akte: lire("bau-postfach.akte"), checkliste: lire("bau-postfach.checkliste"), kontrolle: lire("bau-postfach.kontrolle"),
    fehler: String((document.querySelector("[data-anker='bau-postfach.phasec-fehler'],.ln-fehler,[role=alert]") || {}).textContent || "").slice(0, 200) || null,
  };
}

/** Le relevé de la Checkliste : la case existe-t-elle, et s'abat-elle ? */
function checklisteInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const btns = Array.from(document.querySelectorAll("button.ckl-box-btn"));
  return {
    schirm: !!document.querySelector("[data-anker='checkliste.schirm']"),
    leer: !!document.querySelector("[data-anker='checkliste.leer']"),
    kopf: String((document.querySelector("[data-anker='checkliste.kopf']") || {}).innerText || "").replace(/\s+/g, " ").trim().slice(0, 160),
    punkte: document.querySelectorAll(".ckl-liste li").length,
    box: document.querySelectorAll(".ckl-box").length,
    box_ok: document.querySelectorAll(".ckl-box-ok").length,
    box_btn: btns.length,
    box_btn_sichtbar: btns.filter(vu).length,
    box_btn_aus: btns.filter((b) => b.disabled).length,
    box_btn_titel: [...new Set(btns.map((b) => String(b.getAttribute("title") || "").slice(0, 120)).filter(Boolean))].slice(0, 5),
    fehler: String((document.querySelector("[data-anker='checkliste.fehler']") || {}).textContent || "").slice(0, 200) || null,
    zeilen: String((document.querySelector("[data-anker='checkliste.schirm']") || { innerText: "" }).innerText || "")
      .split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 50),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-A14 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-A14 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });
  console.log(`QM-A14 · ${basis} · ${KURZ}`);

  const b = { lot: "lot-mesures-qm-train3", passe: "a14-et-cadres", erzeugtAm: new Date().toISOString(), basis, konto: KURZ,
    build_servi: null, anmeldung: null, postfach: null, a14: null, cadres: {}, abgewiesen: [], fehler: [] };

  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-a14" }) })) {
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

    // ---- A14 : le Baustellen-Postfach, puis la Checkliste de l'Akte.
    await navigieren(page, "/postfach", { haltenMs: 3500 }); await warten(4000);
    b.postfach = {
      cadre: await page.evaluate(cadreInDerSeite, { sel: "[data-anker='postfach']", max: 70 }),
      phasec: await page.evaluate(phaseCKnoepfeInDerSeite),
    };
    console.log(`  /postfach : Checkliste ${b.postfach.phasec.checkliste.da ? (b.postfach.phasec.checkliste.aus ? "OFFERTE mais inactive" : "offerte et active") : "ABSENTE"}`);

    const ckl = b.postfach.phasec.checkliste;
    if (!ckl.da) {
      b.a14 = { erreicht: false, grund: "le Baustellen-Postfach du QM ne porte aucun bouton « Checkliste » (ancre bau-postfach.checkliste absente de l'écran)" };
    } else if (ckl.aus) {
      b.a14 = { erreicht: false, grund: `le bouton « Checkliste » est OFFERT mais INACTIF, motif porté par le title AVANT le clic : « ${ckl.titel || "—"} »`, motif_avant_clic: ckl.titel };
    } else {
      await page.click("[data-anker='bau-postfach.checkliste']");
      await warten(4000);
      b.a14 = { erreicht: true, ...await page.evaluate(checklisteInDerSeite), refus: await refusGelesen(page) };
      await page.screenshot({ path: join(sortie, "a14-checkliste.png") });
    }
    await page.screenshot({ path: join(sortie, "a14-postfach.png") });
    console.log(`  A14 : ${b.a14.erreicht ? `Checkliste ouverte — ${b.a14.punkte} point(s), ${b.a14.box_btn} case(s), ${b.a14.box_btn_aus} inactive(s)` : b.a14.grund}`);

    // ---- Les trois écrans, lus dans leur cadre.
    for (const [view, sel] of [["qmcockpit", "[data-anker='qm.schirm']"], ["auditmappe", "[data-anker='auditmappe.schirm']"], ["abweichungen", "[data-anker='nk.schirm']"]]) {
      await fensterSchliessen(page).catch(() => {});
      await navigieren(page, `/${view}`, { haltenMs: 3000 }); await warten(2500);
      b.cadres[view] = await page.evaluate(cadreInDerSeite, { sel, max: 70 });
      console.log(`  cadre /${view} : ${b.cadres[view].da ? `${b.cadres[view].zeilen.length} ligne(s)` : "cadre absent"}`);
    }

    const parPfad = new Map();
    for (const a of abg.filter((x) => x.blockiert)) {
      const k = `${a.methode} ${a.host}${a.pfad}`; parPfad.set(k, (parPfad.get(k) || 0) + 1);
    }
    b.abgewiesen = [...parPfad.entries()].map(([k, n]) => ({ anfrage: k, mal: n })).sort((x, y) => y.mal - x.mal);
    b.schreibversuche_arretees = b.abgewiesen.reduce((s, x) => s + x.mal, 0);
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-A14 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
  const datei = join(sortie, "RELEVE-A14.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length ? 1 : 0);
}
