// ============================================================
//  SIM5 · LOT QM TRAIN 3 — LA PASSE PATIENTE : LES DEUX ÉCRANS QUE J'AI
//  DÉCLARÉS BLOCKED_ENV SUR 3,7 SECONDES (25.10.2026).
//
//  POURQUOI CETTE PASSE EXISTE. Le balayage donnait à chaque écran 2,5 s
//  d'arrivée puis 1,2 s d'attente, et il a rendu `/ln` et `/verlauf`
//  « reste sur Wird geladen ». Sur trente-cinq écrans c'est un bon rapport
//  qualité/temps ; sur un VERDICT c'est trop court pour dire « bloqué ».
//  La ligne QM elle-même attendait 120 s et plus (`etat/TRAIN-QM.json`,
//  consigne de reprise §1), et c'est ce qui lui a permis de distinguer un
//  écran LENT d'un écran MORT. On refait donc les deux, patiemment, et on
//  dit à quelle seconde l'écran se pose — ou qu'il ne se pose pas.
//
//  ET ON FERME UN AVEU DU RENDU : l'état des boutons `checkliste.*` sous
//  p-rolle-qm (dont `checkliste.akte-anlegen`, que le qm POURRAIT presser —
//  il détient le droit « akte ») n'avait pas été relevé. On le relève. On ne
//  le presse pas : créer une Akte serait créer une donnée.
//
//  MÊMES GARDES : staging seul, mot de passe jamais hors de la porte, un
//  compte une session, aucun clic qui écrit, garde réseau en filet.
//
//  Usage : node scripts/sim5/qm-train3-patience.mjs [--url …] [--sekunden 150]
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
const GEDULD = ["ln", "verlauf"];

/** Un écran est-il POSÉ ? Deux signes, et non un : plus de « Wird geladen »
 *  dans le texte, ET des ancres d'écran (hors menu) présentes. Un écran chargé
 *  en portait 15 à 52 au balayage ; un écran qui tourne n'en porte presque
 *  aucune. */
function lageInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const ankren = Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean);
  const schirm = [...new Set(ankren)].filter((a) => !/^menue-/.test(a));
  return {
    pfad: location.pathname,
    laedt: /wird geladen|lädt\b|loading/i.test(txt),
    zeichen: txt.length,
    schirm_anker_anzahl: schirm.length,
    schirm_ankren: schirm.slice(0, 40),
    titres: Array.from(document.querySelectorAll("h1,h2,h3,.karte-h,.sec-h,.ln-h4")).filter(vu)
      .map((e) => String(e.textContent || "").trim()).filter(Boolean).slice(0, 25),
  };
}

/** Tous les boutons `checkliste.*`, avec leur état — rien n'est pressé. */
function checklisteKnoepfeInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const liste = Array.from(document.querySelectorAll("[data-anker^='checkliste.']"));
  return {
    anker_vorhanden: [...new Set(liste.map((e) => e.getAttribute("data-anker")))].sort(),
    knoepfe: liste.filter((e) => e.tagName === "BUTTON").map((b) => ({
      anker: b.getAttribute("data-anker"), text: String(b.textContent || "").trim().slice(0, 48),
      aus: !!b.disabled, sichtbar: vu(b), titel: String(b.getAttribute("title") || "").slice(0, 140) || null,
    })),
    ckl_box: document.querySelectorAll(".ckl-box").length,
    ckl_box_btn: document.querySelectorAll("button.ckl-box-btn").length,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));
  const geduldMs = Number(arg("--sekunden", "150")) * 1000;

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-PATIENCE : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-PATIENCE : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });
  console.log(`QM-PATIENCE · ${basis} · ${KURZ} · patience ${geduldMs / 1000} s par écran`);

  const b = { lot: "lot-mesures-qm-train3", passe: "patience", erzeugtAm: new Date().toISOString(), basis, konto: KURZ,
    geduld_sekunden: geduldMs / 1000, build_servi: null, anmeldung: null, geduldige_schirme: [], checkliste_knoepfe: null,
    abgewiesen: [], fehler: [] };

  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-patience" }) })) {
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

    for (const view of GEDULD) {
      const pfad = `/${view}`;
      await fensterSchliessen(page).catch(() => {});
      const nav = await navigieren(page, pfad, { haltenMs: 2500 });
      const depart = Date.now();
      const takte = [];
      let pose = null;
      // On regarde toutes les 5 s, et on note CHAQUE regard : une courbe dit
      // plus qu'un oui/non, et c'est elle qui distingue lent de mort.
      while (Date.now() - depart < geduldMs) {
        const l = await page.evaluate(lageInDerSeite);
        const s = Math.round((Date.now() - depart) / 100) / 10;
        takte.push({ s, laedt: l.laedt, zeichen: l.zeichen, schirm_anker: l.schirm_anker_anzahl });
        if (!l.laedt && l.schirm_anker_anzahl >= 13) { pose = { s, ...l }; break; }
        await warten(5000);
      }
      const fin = pose || { s: Math.round((Date.now() - depart) / 100) / 10, ...await page.evaluate(lageInDerSeite) };
      b.geduldige_schirme.push({
        view, pfad, navigation: { ok: nav.ok, grund: nav.grund },
        pose_apres_sekunden: pose ? pose.s : null,
        verdict: pose ? "POSÉ (écran LENT, pas mort)" : `JAMAIS POSÉ en ${geduldMs / 1000} s`,
        refus: await refusGelesen(page), takte, final: fin,
      });
      await page.screenshot({ path: join(sortie, `patience-${view}.png`) });
      console.log(`  ${pfad} : ${pose ? `posé après ${pose.s} s (${pose.schirm_anker_anzahl} ancres d'écran)` : `JAMAIS posé en ${geduldMs / 1000} s`}`);
    }

    // ---- L'aveu du rendu refermé : les boutons de la Checkliste sous qm.
    await fensterSchliessen(page).catch(() => {});
    await navigieren(page, "/postfach", { haltenMs: 3500 }); await warten(4000);
    const ckl = await page.$("[data-anker='bau-postfach.checkliste']");
    if (!ckl) {
      b.checkliste_knoepfe = { erreicht: false, grund: "bouton « Checkliste » absent du Postfach" };
    } else {
      await ckl.click(); await warten(4500);
      b.checkliste_knoepfe = { erreicht: true, ...await page.evaluate(checklisteKnoepfeInDerSeite) };
      await page.screenshot({ path: join(sortie, "patience-checkliste-knoepfe.png") });
    }
    console.log(`  Checkliste : ${b.checkliste_knoepfe.erreicht ? `${b.checkliste_knoepfe.knoepfe.length} bouton(s) checkliste.* relevé(s)` : b.checkliste_knoepfe.grund}`);

    const parPfad = new Map();
    for (const a of abg.filter((x) => x.blockiert)) {
      const k = `${a.methode} ${a.host}${a.pfad}`; parPfad.set(k, (parPfad.get(k) || 0) + 1);
    }
    b.abgewiesen = [...parPfad.entries()].map(([k, n]) => ({ anfrage: k, mal: n })).sort((x, y) => y.mal - x.mal);
    b.schreibversuche_arretees = b.abgewiesen.reduce((s, x) => s + x.mal, 0);
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-PATIENCE : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }
  const datei = join(sortie, "RELEVE-PATIENCE.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length ? 1 : 0);
}
