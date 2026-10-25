// ============================================================
//  SIM5 · LOT QM TRAIN 3 — LA RE-CERTIFICATION DES §3-6, EN BLOCS COURTS.
//
//  POURQUOI. Les verdicts des §3-6 (la porte : 35 vues ; les interdits : 33
//  vues ; les 7 écrans du train 3) ont été mesurés sur `index-C6paDQ0l`.
//  Deux poses sont passées depuis — `BpVJWF4F`, puis `D4ndsxHK`. Des
//  mesures faites sur des morceaux différents ne se combinent pas, donc
//  ces verdicts ne valent pas sur le morceau servi aujourd'hui. La
//  coordination a tranché : on re-certifie, **en blocs courts**.
//
//  EN BLOCS COURTS, ET VOICI POURQUOI ÇA COMPTE. Le balayage d'origine est
//  d'un seul tenant, ~12 min : si le morceau change au milieu, tout est à
//  refaire — c'est exactement ce qui m'est arrivé. Ici `--phase` et
//  `--von/--bis` découpent le travail en tranches de deux à trois minutes,
//  chacune avec ses quatre relevés de morceau. Au pire, une tranche se
//  rejoue.
//
//  MÊMES CRITÈRES QUE L'ORIGINAL, UNE SEULE CHOSE CHANGÉE — ET ELLE EST
//  ASSUMÉE. Le jugement est celui du balayage d'origine : une vue permise
//  est « ouverte » si la navigation aboutit ; une vue interdite doit être
//  refusée AVEC MOTIF. Ce que je ne reprends pas, c'est son budget
//  d'attente : 2,5 s + 1,2 s par écran. C'est ce budget qui m'avait fait
//  déclarer `/verlauf` « bloqué » alors qu'il se pose à 25-60 s — je l'ai
//  rétracté au §11. Re-certifier avec une patience dont je SAIS qu'elle
//  fabrique des faux « bloqué » serait refaire sciemment une faute connue.
//  Chaque écran attend donc d'être POSÉ (plus de « Wird geladen » ET au
//  moins 13 ancres d'écran), jusqu'à `--geduld` secondes, et le relevé
//  garde le temps de pose de chacun. Un écran qui ne se pose pas dans ce
//  budget n'est PAS déclaré bloqué : il est marqué `NON_POSE_DANS_LE_BUDGET`
//  et re-joué seul, avec une longue patience, dans une tranche à part.
//
//  AUCUNE CAPTURE PLEINE PAGE. Le §7 vient d'être tranché pour
//  `patience-verlauf.png`, et la même question se pose pour tout écran
//  nominatif. Ce runner ne capture RIEN : ses preuves sont des ancres, des
//  titres, des compteurs et des motifs de refus — ce que les verdicts des
//  §3-6 demandent réellement. Il COMPTE en revanche les porteurs de nom de
//  chaque écran, pour que la coordination sache lesquels des PNG déjà
//  poussés posent la même question.
//
//  Usage :
//    node scripts/sim5/qm-train3-recert.mjs --phase porte     --von 0 --bis 12
//    node scripts/sim5/qm-train3-recert.mjs --phase interdits --von 0 --bis 17
//    node scripts/sim5/qm-train3-recert.mjs --phase cibles
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ansichtenVon } from "../../src/lib/roles.js";
import { verboteneAnsichten, ZIELE_TRAIN3, FIXTURE_5 } from "./qm-train3-mesure.mjs";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { gardeSetzen } from "../v10/lauf4/ecran/netz.mjs";
import { navigieren, refusGelesen, fensterSchliessen, menueHatInDerSeite } from "../v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../v10/lauf4/ecran/chromium-resoudre.mjs";
import { morceauVomRand, morceauImFenster, garde } from "./qm-bloc-garde.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-qm@josan-test.invalid";
const KURZ = "p-rolle-qm";

/** L'écran est-il POSÉ ? Les deux signes de la passe patiente, jamais un. */
function lageInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const schirm = [...new Set(Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean))].filter((a) => !/^menue-/.test(a));
  return { pfad: location.pathname, laedt: /wird geladen|lädt\b|loading/i.test(txt),
    zeichen: txt.length, schirm_anker_anzahl: schirm.length };
}

/** Le relevé d'un écran — mêmes champs que le balayage d'origine, plus le
 *  COMPTE des porteurs de nom (jamais les noms eux-mêmes). */
function relevéInDerSeite({ noms, cherche = [] }) {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const bas = txt.toLowerCase();
  const titres = Array.from(document.querySelectorAll("h1,h2,h3,.modal-h b,.karte-h,.sec-h"))
    .filter(vu).map((e) => String(e.textContent || "").trim()).filter(Boolean).slice(0, 40);
  const ankren = Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean);
  const schirmAnkren = [...new Set(ankren)].filter((a) => !/^menue-/.test(a));
  // RGPD : on COMPTE les porteurs de nom, on n'en rend aucun.
  const traeger = Array.from(document.querySelectorAll(".vlf-wer-n,.kf-chip,.ma-name,.person-name")).filter(vu);
  return {
    pfad: location.pathname, zeichen: txt.length,
    worte_im_text: cherche.filter((w) => bas.includes(String(w).toLowerCase())),
    laedt: /wird geladen|lädt|loading/i.test(bas),
    leer_satz: /keine |kein /i.test(bas),
    titres, schirm_ankren: schirmAnkren.slice(0, 120),
    schirm_anker_anzahl: schirmAnkren.length, anker_anzahl: ankren.length,
    namen_des_spiels_im_text: noms.filter((n) => bas.includes(String(n).toLowerCase())),
    namenstraeger_anzahl: traeger.length,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));
  const PHASE = arg("--phase", "porte");
  const GEDULD = Number(arg("--geduld", "30")) * 1000;

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-RECERT : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-RECERT : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  const erlaubt = ansichtenVon("qm");
  const verboten = verboteneAnsichten("qm");
  const voll = PHASE === "porte" ? erlaubt : PHASE === "interdits" ? verboten : ZIELE_TRAIN3.map((z) => z.view);
  const von = Number(arg("--von", "0"));
  const bis = Number(arg("--bis", String(voll.length)));
  const scheibe = voll.slice(von, bis);
  const noms = FIXTURE_5.map((f) => f.name);

  const b = { lot: "lot-mesures-qm-train3", bloc: `recert/${PHASE}/${von}-${bis}`,
    titel: `re-certification §3-6 — phase « ${PHASE} », tranche ${von}…${bis}`,
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ,
    phase: PHASE, von, bis, geduld_sekunden: GEDULD / 1000,
    ganze_liste_laenge: voll.length, scheibe,
    abweichung_vom_original: "patience par écran au lieu de 2,5 s + 1,2 s — le budget d'origine fabriquait de faux « bloqué » (§11). Critères de jugement inchangés.",
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null },
    schirme: [], verbote: [], cibles: [], nicht_posiert: [], anmeldung: null, abgewiesen: [], fehler: [] };

  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-RECERT · phase « ${PHASE} » · tranche ${von}…${bis} sur ${voll.length} · patience ${GEDULD / 1000} s/écran`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: `qm-recert-${PHASE}` }) })) {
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

    /** Attendre que l'écran se pose, et dire à quelle seconde. */
    const posieren = async () => {
      const t0 = Date.now();
      while (Date.now() - t0 < GEDULD) {
        const l = await page.evaluate(lageInDerSeite);
        if (!l.laedt && l.schirm_anker_anzahl >= 13) return { posiert: true, sekunden: Math.round((Date.now() - t0) / 100) / 10, ...l };
        await warten(1500);
      }
      return { posiert: false, sekunden: GEDULD / 1000, ...await page.evaluate(lageInDerSeite) };
    };

    for (const view of scheibe) {
      const pfad = `/${view}`;
      try {
        await fensterSchliessen(page).catch(() => {});
        const nav = await navigieren(page, pfad, { haltenMs: 1500 });

        if (PHASE === "interdits") {
          const jetzt = await page.evaluate(() => location.pathname);
          const motif = await refusGelesen(page);
          const refuse = !nav.ok || jetzt !== pfad;
          b.verbote.push({ view, pfad, refuse, mit_motiv: !!motif, lande_auf: jetzt, motif: motif || null, grund: nav.grund });
          console.log(`  ${refuse ? (motif ? "refusé+motif" : "refusé SANS motif ⚠") : "OUVERT ⚠ ÉCART"} ${pfad}`);
          continue;
        }

        const pose = await posieren();
        const ziel = ZIELE_TRAIN3.find((z) => z.view === view);
        const rel = await page.evaluate(relevéInDerSeite, { noms, cherche: ziel ? ziel.cherche : [] });
        const im_menue = await page.evaluate(menueHatInDerSeite, view).catch(() => null);
        const zeile = { view, pfad, ok: nav.ok, grund: nav.grund, im_menue,
          posiert: pose.posiert, pose_sekunden: pose.sekunden, ...rel };
        if (PHASE === "cibles") { zeile.titre_attendu = ziel ? ziel.titre : null; b.cibles.push(zeile); }
        else b.schirme.push(zeile);
        if (!pose.posiert) b.nicht_posiert.push(view);
        console.log(`  ${nav.ok ? "ouvert " : "RABATTU"} ${pfad} · ${pose.posiert ? `posé à ${pose.sekunden} s` : `NON POSÉ en ${GEDULD / 1000} s`} · ${rel.schirm_anker_anzahl} ancres${rel.namenstraeger_anzahl ? ` · ${rel.namenstraeger_anzahl} porteur(s) de nom` : ""}${ziel ? ` · mots: ${rel.worte_im_text.join("/") || "aucun"}` : ""}`);
      } catch (e) {
        const z = { view, pfad, ok: false, grund: `instrument : ${String(e.message || e).slice(0, 160)}` };
        if (PHASE === "interdits") b.verbote.push(z); else if (PHASE === "cibles") b.cibles.push(z); else b.schirme.push(z);
        console.log(`  ERREUR  ${pfad} : ${String(e.message || e).slice(0, 120)}`);
      }
    }

    // ---- Le bilan de la tranche, calculé et non raconté.
    if (PHASE === "interdits") {
      const ecarts = b.verbote.filter((v) => v.refuse === false);
      const sansMotif = b.verbote.filter((v) => v.refuse && !v.mit_motiv);
      b.bilanz = { geprueft: b.verbote.length, refuses: b.verbote.filter((v) => v.refuse).length,
        mit_motiv: b.verbote.filter((v) => v.mit_motiv).length,
        geoeffnet_ecart: ecarts.map((v) => v.view), refus_ohne_motiv: sansMotif.map((v) => v.view),
        urteil: ecarts.length ? `ÉCART : ${ecarts.length} vue(s) interdite(s) se sont OUVERTES`
          : sansMotif.length ? `${sansMotif.length} refus SANS motif`
          : `tranche conforme : ${b.verbote.length}/${b.verbote.length} refusées avec motif` };
    } else {
      const liste = PHASE === "cibles" ? b.cibles : b.schirme;
      const zu = liste.filter((s) => !s.ok);
      b.bilanz = { geprueft: liste.length, geoeffnet: liste.filter((s) => s.ok).length,
        rabattu: zu.map((s) => s.view), nicht_posiert: b.nicht_posiert,
        urteil: zu.length ? `${zu.length} vue(s) RABATTUE(S) : ${zu.map((s) => s.view).join(", ")}`
          : b.nicht_posiert.length ? `${liste.length}/${liste.length} ouvertes, mais ${b.nicht_posiert.length} non posée(s) dans le budget : ${b.nicht_posiert.join(", ")} — à rejouer seules, patience longue`
          : `tranche conforme : ${liste.length}/${liste.length} ouvertes et posées` };
    }
    console.log(`  → ${b.bilanz.urteil}`);

    b.morceau.fenster_ende = await page.evaluate(morceauImFenster);
    const parPfad = new Map();
    for (const a of abg.filter((x) => x.blockiert)) {
      const k = `${a.methode} ${a.host}${a.pfad}`; parPfad.set(k, (parPfad.get(k) || 0) + 1);
    }
    b.abgewiesen = [...parPfad.entries()].map(([k, n]) => ({ anfrage: k, mal: n })).sort((x, y) => y.mal - x.mal);
    b.schreibversuche_arretees = b.abgewiesen.reduce((s, x) => s + x.mal, 0);
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-RECERT : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.morceau.rand_ende = await morceauVomRand(basis);
  b.morceau = garde(b.morceau);
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict}`);

  const datei = join(sortie, `RELEVE-RECERT-${PHASE}-${von}-${bis}.json`);
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.morceau.gemischt ? 1 : 0);
}
