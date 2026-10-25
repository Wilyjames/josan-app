// ============================================================
//  SIM5 · LOT QM TRAIN 3 — BLOC 15 : RECADRER LA PREUVE RGPD.
//
//  CE QUE LA COORDINATION A TRANCHÉ. `patience-verlauf.png` est une capture
//  PLEINE PAGE de `/verlauf`, et le bloc 4 a mesuré que cet écran nomme
//  HUIT personnes réelles du staging VT2609 — ce que `CONSIGNES-SIM5 §7`
//  interdit de capturer. Décision : remplacer le fichier par une capture
//  recadrée sur l'EN-TÊTE (titre, tuiles, filtres, compteur), sans la
//  liste. Le blob d'origine reste dans l'historique de la branche : je ne
//  réécris pas un historique poussé, et ce commit-ci est un commit
//  ordinaire.
//
//  LE CADRE EST POSÉ PAR GARDE, PAS PAR PROMESSE. C'est la règle de ce lot
//  depuis le début, et elle vaut surtout ici : une capture mal cadrée ne se
//  rattrape pas une fois poussée. Le cliché n'est pris QUE si, mesuré dans
//  la page :
//    · le bas du cadre s'arrête AU-DESSUS du corps de liste
//      (`[data-anker='verlauf.koerper']`) ;
//    · AUCUN rectangle de `[data-anker='verlauf-zeile']` ne touche le cadre ;
//    · AUCUN rectangle de `.vlf-wer-n` — les porteurs de nom — ne le touche.
//  Si l'une des trois échoue, le bloc sort en erreur et n'écrit AUCUNE
//  image. Mieux vaut pas de preuve qu'une preuve interdite.
//
//  Et le relevé garde les trois mesures, pour qu'on puisse vérifier la
//  garde elle-même plutôt que me croire.
//
//  Usage : node scripts/sim5/qm-train3-bloc15-recadrage.mjs
// ============================================================
import { mkdirSync, writeFileSync, existsSync, statSync } from "node:fs";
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
const BILD = "patience-verlauf.png";

function lageInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const schirm = [...new Set(Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean))].filter((a) => !/^menue-/.test(a));
  return { laedt: /wird geladen|lädt\b|loading/i.test(txt), schirm_anker_anzahl: schirm.length,
    zeilen: document.querySelectorAll("[data-anker='verlauf-zeile']").length };
}

/** Le cadre proposé, et de quoi le juger — tout est mesuré, rien n'est promis. */
function rahmenInDerSeite() {
  const korb = document.querySelector("[data-anker='verlauf.koerper']");
  if (!korb) return { ok: false, grund: "corps de liste [data-anker='verlauf.koerper'] introuvable : sans lui je ne sais pas où s'arrête l'en-tête" };
  const kb = korb.getBoundingClientRect();
  // Le cadre : tout ce qui est AU-DESSUS du corps de liste, moins deux pixels
  // de marge pour ne pas mordre sa première ligne.
  const rahmen = { x: 0, y: 0, width: Math.ceil(document.documentElement.clientWidth), height: Math.floor(kb.top - 2) };
  const schneidet = (r) => !(r.right <= rahmen.x || r.left >= rahmen.x + rahmen.width
    || r.bottom <= rahmen.y || r.top >= rahmen.y + rahmen.height);
  const zeilen = Array.from(document.querySelectorAll("[data-anker='verlauf-zeile']")).map((e) => e.getBoundingClientRect());
  const namen = Array.from(document.querySelectorAll(".vlf-wer-n")).map((e) => e.getBoundingClientRect());
  return {
    ok: true, rahmen,
    korb_oben: Math.round(kb.top),
    zeilen_gesamt: zeilen.length, zeilen_im_rahmen: zeilen.filter(schneidet).length,
    namenstraeger_gesamt: namen.length, namenstraeger_im_rahmen: namen.filter(schneidet).length,
    hoehe_gueltig: rahmen.height > 80,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-BLOC15 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-BLOC15 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });
  const ziel = join(sortie, BILD);

  const b = { lot: "lot-mesures-qm-train3", bloc: 15, titel: "recadrer la preuve RGPD sur l'en-tête",
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ, datei: BILD,
    entscheidung: "coordination, 25.10.2026 : recadrer sur l'en-tête (option a)",
    alte_groesse_bytes: existsSync(ziel) ? statSync(ziel).size : null,
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null },
    rahmen_pruefung: null, bild_geschrieben: false, neue_groesse_bytes: null, fehler: [] };

  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-BLOC15 · recadrage de ${BILD} (ancienne taille ${b.alte_groesse_bytes} octets)`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-bloc15" }) })) {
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
      if (!l.laedt && l.schirm_anker_anzahl >= 13) { pose = { s: Math.round((Date.now() - t0) / 100) / 10, ...l }; break; }
      await warten(5000);
    }
    if (!pose) throw new Error("/verlauf jamais posé — pas de capture, pas de preuve");
    b.pose_apres_sekunden = pose.s;
    console.log(`  /verlauf posé à ${pose.s} s · ${pose.zeilen} lignes à l'écran`);

    // La capture d'origine valait sur un écran PLEIN : si la liste était vide,
    // le recadrage ne prouverait pas grand-chose. On exige un écran peuplé.
    if (!pose.zeilen) throw new Error("aucune ligne à l'écran : l'écran de remplacement doit être le même écran peuplé que l'original");

    const p = await page.evaluate(rahmenInDerSeite);
    b.rahmen_pruefung = p;
    if (!p.ok) throw new Error(p.grund);
    console.log(`  cadre proposé : ${p.rahmen.width}×${p.rahmen.height} px (corps de liste à y=${p.korb_oben})`);
    console.log(`  garde : ${p.zeilen_im_rahmen}/${p.zeilen_gesamt} ligne(s) dans le cadre · ${p.namenstraeger_im_rahmen}/${p.namenstraeger_gesamt} porteur(s) de nom dans le cadre`);

    // ---- LA GARDE. Trois conditions, et aucune n'est négociable.
    if (!p.hoehe_gueltig) throw new Error(`cadre trop court (${p.rahmen.height} px) : l'en-tête ne tient pas dedans, rien n'est capturé`);
    if (p.zeilen_im_rahmen > 0) throw new Error(`${p.zeilen_im_rahmen} ligne(s) du journal tombent dans le cadre : AUCUNE image n'est écrite`);
    if (p.namenstraeger_im_rahmen > 0) throw new Error(`${p.namenstraeger_im_rahmen} porteur(s) de nom tombent dans le cadre : AUCUNE image n'est écrite`);

    await page.screenshot({ path: ziel, clip: p.rahmen });
    b.bild_geschrieben = true;
    b.neue_groesse_bytes = statSync(ziel).size;
    console.log(`  ✓ capture recadrée écrite : ${b.neue_groesse_bytes} octets (au lieu de ${b.alte_groesse_bytes})`);

    b.morceau.fenster_ende = await page.evaluate(morceauImFenster);
    b.schreibversuche_arretees = abg.filter((x) => x.blockiert).length;
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-BLOC15 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  b.morceau.rand_ende = await morceauVomRand(basis);
  b.morceau = garde(b.morceau);
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict}`);

  writeFileSync(join(sortie, "RELEVE-BLOC15-RECADRAGE.json"), JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${join(sortie, "RELEVE-BLOC15-RECADRAGE.json")}`);
  process.exit(b.fehler.length || b.morceau.gemischt || !b.bild_geschrieben ? 1 : 0);
}
