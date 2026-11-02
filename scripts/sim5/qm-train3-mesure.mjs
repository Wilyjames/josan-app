// ============================================================
//  SIM5 · LOT « MESURES ÉCRAN DU TRAIN 3 RESTANTES (QM + 2) » — 25.10.2026
//
//  CE QUE CET INSTRUMENT FAIT, ET CE QU'IL NE FAIT PAS. Il ouvre UNE session
//  p-rolle-qm sur le STAGING, parcourt les écrans du profil Qualitäts-
//  management, et relève ce qui EST : l'adresse tient ou elle est rabattue,
//  l'écran charge ou il reste sur « Wird geladen », la file attendue est là
//  ou elle est vide. Il ne crée rien, ne modifie rien, ne clique aucun geste
//  d'écriture — et il ne se contente pas de le promettre : la GARDE RÉSEAU
//  de M3 (`ecran/netz.mjs`, mode lecture ouverte) ARRÊTE toute écriture vers
//  la base, nommée ou non, et chaque refus est compté dans la preuve.
//
//  LES GARDES :
//    · STAGING SEUL : `basisPruefen` refuse toute adresse que l'app ne
//      brancherait pas sur « staging » (src/lib/umgebung.js) ;
//    · le mot de passe ne sort JAMAIS d'ici : seule la porte de la maison
//      (`anmeldenVt2609ImFenster`) le touche, il n'entre dans aucun
//      page.evaluate, aucun argument de commande, aucun fichier rendu ;
//    · refus de démarrer si DEBUG/PWDEBUG demandent les journaux de
//      Playwright (ils écriraient le texte tapé) ;
//    · UN COMPTE = UNE SESSION : un seul contexte, un seul compte, refermé
//      à la fin ;
//    · RGPD (limite posée par le train QM le 22.10) : ce staging est partagé
//      avec la campagne VT2609. Aucun texte d'écran n'est recopié en entier
//      dans la preuve : on rend les TITRES, les ancres, les compteurs, et la
//      recherche nominative des cinq noms du jeu (03-FIXTURE-5-MA) — jamais
//      le relevé intégral d'un écran de personnel.
//
//  Usage :
//    node scripts/sim5/qm-train3-mesure.mjs [--url https://…staging…]
//         [--sortie DOSSIER] [--ecrans a,b,c] [--sichtbar]
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ansichtenVon, DISPO_ALLOW } from "../../src/lib/roles.js";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { gardeSetzen } from "../v10/lauf4/ecran/netz.mjs";
import { navigieren, refusGelesen, fensterSchliessen, menueHatInDerSeite } from "../v10/lauf4/ecran/seite.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-qm@josan-test.invalid";
const KURZ = "p-rolle-qm";

/** Les cinq noms du jeu SIM5 (`paket/03-FIXTURE-5-MA.json`). */
export const FIXTURE_5 = Object.freeze([
  { ma: "M01", name: "Alice" }, { ma: "M02", name: "Benoit" }, { ma: "M03", name: "Cem" },
  { ma: "M04", name: "Daria" }, { ma: "M05", name: "Elena" },
]);

/** Les écrans du train 3 lus en profondeur, avec ce qu'on y cherche. */
export const ZIELE_TRAIN3 = Object.freeze([
  { view: "qmcockpit", titre: "QM-Übersicht (QmUebersicht.jsx, qm.nachfassen)", png: true,
    cherche: ["nachfass", "tankanfrage", "urlaub", "erinner"] },
  { view: "fuel", titre: "A5 volet Tank — la file des Tankanfragen vue par le QM (siehtLeitstand)", png: true,
    cherche: ["tankanfrage", "leitstand", "tankbeleg", "anfrage"] },
  { view: "antr", titre: "A5 volet Urlaub — les demandes d'Urlaub vues par le QM", png: true,
    cherche: ["urlaub", "antrag", "offen", "genehmigt"] },
  { view: "abwesenheiten", titre: "A5 volet Urlaub — les absences vues par le QM", png: true,
    cherche: ["urlaub", "abwesen", "krank"] },
  { view: "projekte", titre: "A14 — la Baustellen-Checkliste et sa case à cocher", png: true,
    cherche: ["checkliste", "baustelle", "geprüft"] },
  { view: "auditmappe", titre: "Audit-Mappe du QM", png: true, cherche: ["audit", "mappe", "paket"] },
  { view: "abweichungen", titre: "Abweichungen & Maßnahmen (registre du chapitre 22)", png: true,
    cherche: ["abweichung", "maßnahme", "massnahme", "nichtkonform"] },
]);

/** L'univers des écrans : tout ce que DISPO_ALLOW nomme, tous profils réunis. */
export function alleAnsichten(allow = DISPO_ALLOW) {
  return [...new Set(Object.values(allow).flat())].sort();
}

/** Ce qui est INTERDIT au QM : l'univers moins ce que sa matrice lui donne. */
export function verboteneAnsichten(drole = "qm") {
  const erlaubt = new Set(ansichtenVon(drole));
  return alleAnsichten().filter((v) => !erlaubt.has(v));
}

/** Le relevé d'un écran, SANS son texte intégral (garde RGPD).
 *  `cherche` est cherché DANS le texte entier sans jamais le rendre : on ne
 *  rend que la liste des mots trouvés, un booléen par mot. */
function relevéInDerSeite({ noms, cherche = [] }) {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const bas = txt.toLowerCase();
  const titres = Array.from(document.querySelectorAll("h1,h2,h3,.modal-h b,.karte-h,.sec-h"))
    .filter(vu).map((e) => String(e.textContent || "").trim()).filter(Boolean).slice(0, 40);
  const ankren = Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean);
  const schirmAnkren = [...new Set(ankren)].filter((a) => !/^menue-/.test(a));
  return {
    pfad: location.pathname,
    zeichen: txt.length,
    worte_im_text: cherche.filter((w) => bas.includes(String(w).toLowerCase())),
    laedt: /wird geladen|lädt|loading/i.test(bas),
    leer_satz: /keine |kein /i.test(bas),
    titres,
    schirm_ankren: schirmAnkren.slice(0, 120),
    schirm_anker_anzahl: schirmAnkren.length,
    anker_anzahl: ankren.length,
    knoepfe: Array.from(document.querySelectorAll("button")).filter(vu).length,
    modal_offen: Array.from(document.querySelectorAll(".modal-bg")).filter(vu).length,
    ckl_box: document.querySelectorAll(".ckl-box").length,
    ckl_box_btn: document.querySelectorAll("button.ckl-box-btn").length,
    ckl_box_btn_aktiv: Array.from(document.querySelectorAll("button.ckl-box-btn")).filter((b) => !b.disabled).length,
    namen: noms.filter((n) => bas.includes(n.toLowerCase())),
  };
}

/** Les mots cherchés trouvés : dans le texte de l'écran, ou dans ses ancres. */
function wortTreffer(relevé, cherche) {
  const foin = [...(relevé.titres || []), ...(relevé.schirm_ankren || [])].join(" ").toLowerCase();
  const parAnker = cherche.filter((w) => foin.includes(String(w).toLowerCase()));
  return [...new Set([...(relevé.worte_im_text || []), ...parAnker])];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const flag = (n) => args.includes(n);
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-TRAIN3 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-TRAIN3 : ${coffre.grund}`); process.exit(2); }
  console.log(`QM-TRAIN3 · ${basis} · compte ${KURZ} · coffre : ${coffre.art}`);

  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  const erlaubt = ansichtenVon("qm");
  const verboten = verboteneAnsichten("qm");
  const ecransArg = arg("--ecrans");
  const zuLesen = ecransArg ? ecransArg.split(",").map((s) => s.trim()).filter(Boolean) : erlaubt;
  const noms = FIXTURE_5.map((f) => f.name);

  const bericht = {
    lot: "lot-mesures-qm-train3", erzeugtAm: new Date().toISOString(), basis, konto: KURZ,
    garde: "netz.mjs lesenOffen — toute écriture vers la base est ARRÊTÉE (mesure seule)",
    build_servi: null, anmeldung: null,
    erlaubt_laut_matrix: erlaubt, verboten_laut_matrix: verboten,
    schirme: [], verbote: [], train3: [], abgewiesen: [], fehler: [],
  };

  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ headless: !flag("--sichtbar") });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abgewiesen = [];
    const garde = await gardeSetzen(context, (n) => abgewiesen.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-train3" }) });
    if (!garde) throw new Error("la garde réseau n'a pas pu être posée : aucune mesure ne commence sans elle");

    const page = await context.newPage();
    await page.goto(basis, { waitUntil: "domcontentloaded", timeout: 120000 });
    const r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO, kurz: KURZ }, sekunden: 90 });
    bericht.anmeldung = { lebt: r.lebt, zustand: r.zustand, geste: r.geste, grund: r.grund, welt: r.welt || null, sekunden: r.sekunden };
    console.log(`  connexion : ${r.lebt ? "vivante" : "ÉCHEC"} — ${r.grund}`);
    if (!r.lebt) {
      bericht.fehler.push("connexion impossible : rien n'est mesuré, tout reste BLOCKED_ENV");
    } else {
      await warten(4000);
      bericht.build_servi = await page.evaluate(() => {
        const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.src);
        const m = s.map((u) => /\/(index-[A-Za-z0-9_-]+)\.js/.exec(u)).find(Boolean);
        return m ? m[1] : null;
      });
      console.log(`  build servi à l'écran : ${bericht.build_servi || "illisible"}`);

      // ---- 1. LA PORTE : chaque écran permis par la matrice, demandé et jugé.
      for (const view of zuLesen) {
        const pfad = `/${view}`;
        try {
          const nav = await navigieren(page, pfad, { haltenMs: 2500 });
          await warten(1200);
          const im_menue = await page.evaluate(menueHatInDerSeite, view).catch(() => null);
          const rel = await page.evaluate(relevéInDerSeite, { noms });
          bericht.schirme.push({ view, pfad, ok: nav.ok, grund: nav.grund, im_menue, ...rel });
          console.log(`  ${nav.ok ? "ouvert " : "RABATTU"} ${pfad}${rel.laedt ? " (reste sur « Wird geladen »)" : ""}${rel.namen.length ? ` · noms: ${rel.namen.join("/")}` : ""}`);
        } catch (e) {
          bericht.schirme.push({ view, pfad, ok: false, grund: `instrument : ${String(e.message || e).slice(0, 160)}` });
          console.log(`  ERREUR  ${pfad} : ${String(e.message || e).slice(0, 120)}`);
        }
      }

      // ---- 2. LES INTERDITS (sautés en --probe : le probe ne juge que l'instrument)
      if (flag("--probe")) { bericht.probe = true; }
      else {
      // ---- 2. LES INTERDITS : un geste non prévu doit être refusé AVEC MOTIF.
      for (const view of verboten) {
        const pfad = `/${view}`;
        try {
          await fensterSchliessen(page).catch(() => {});
          const nav = await navigieren(page, pfad, { haltenMs: 2200 });
          const jetzt = await page.evaluate(() => location.pathname);
          const motif = await refusGelesen(page);
          const refuse = !nav.ok || jetzt !== pfad;
          bericht.verbote.push({ view, pfad, refuse, lande_auf: jetzt, motif: motif || null, grund: nav.grund });
          console.log(`  ${refuse ? (motif ? "refusé+motif" : "refusé SANS motif") : "OUVERT (écart)"} ${pfad}`);
        } catch (e) {
          bericht.verbote.push({ view, pfad, refuse: null, grund: `instrument : ${String(e.message || e).slice(0, 160)}` });
        }
      }

      }
      if (!flag("--probe")) {
      // ---- 3. LES ÉCRANS DU TRAIN 3, lus en profondeur + capture.
      for (const z of ZIELE_TRAIN3) {
        const pfad = `/${z.view}`;
        try {
          await fensterSchliessen(page).catch(() => {});
          const nav = await navigieren(page, pfad, { haltenMs: 3000 });
          await warten(2500);
          const rel = await page.evaluate(relevéInDerSeite, { noms, cherche: z.cherche });
          const treffer = wortTreffer(rel, z.cherche);
          let png = null;
          if (z.png) {
            png = join(sortie, `train3-${z.view}.png`);
            await page.screenshot({ path: png, fullPage: false });
          }
          bericht.train3.push({ view: z.view, titre: z.titre, pfad, ok: nav.ok, grund: nav.grund, gesucht: z.cherche, gefunden: treffer, nicht_gefunden: z.cherche.filter((w) => !treffer.includes(w)),
            preuve: png ? png.replace(/\\/g, "/").split("/josan-app/")[1] || png : null, ...rel });
          console.log(`  TRAIN3 ${pfad} : ${nav.ok ? "ouvert" : "RABATTU"} · trouvé [${treffer.join(", ") || "—"}]${rel.laedt ? " · « Wird geladen »" : ""}`);
        } catch (e) {
          bericht.train3.push({ view: z.view, titre: z.titre, pfad, ok: false, grund: `instrument : ${String(e.message || e).slice(0, 160)}` });
          console.log(`  TRAIN3 ERREUR ${pfad} : ${String(e.message || e).slice(0, 120)}`);
        }
      }
      }
    }

    // La preuve de l'innocuité : ce que la garde a arrêté, par nom de chemin.
    const parPfad = new Map();
    for (const a of abgewiesen.filter((x) => x.blockiert)) {
      const k = `${a.methode} ${a.host}${a.pfad}`;
      parPfad.set(k, (parPfad.get(k) || 0) + 1);
    }
    bericht.abgewiesen = [...parPfad.entries()].map(([k, n]) => ({ anfrage: k, mal: n })).sort((a, b) => b.mal - a.mal);
    bericht.schreibversuche_arretees = bericht.abgewiesen.reduce((s, x) => s + x.mal, 0);
  } catch (e) {
    bericht.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-TRAIN3 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  const datei = join(sortie, "RELEVE.json");
  writeFileSync(datei, JSON.stringify(bericht, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(bericht.fehler.length ? 1 : 0);
}
