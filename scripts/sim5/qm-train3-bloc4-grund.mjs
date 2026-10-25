// ============================================================
//  SIM5 · LOT QM TRAIN 3 — BLOC 4 : LE TÉMOIN DE LA COLONNE « grund »
//  AU VERLAUF, ET LA PARADE CONTRE LE BUILD QUI CHANGE EN COURS DE BLOC.
//
//  POURQUOI CE BLOC EXISTE, ET POURQUOI IL EST COURT. Une passe précédente
//  de ce lot a mélangé deux paquets : les verdicts portaient sur
//  `index-C6paDQ0l`, l'écran servait `index-BpVJWF4F`. Passe perdue. Le
//  train 24 est en cours de pose : le morceau servi va changer de nouveau.
//  On ne se protège pas d'un redéploiement en l'espérant lent — on relève
//  le morceau AU DÉBUT ET À LA FIN, et un bloc dont les deux relevés
//  diffèrent est MIXTE : il se jette, il ne se rend pas. D'où des blocs
//  courts : un rejeu de deux minutes ne coûte rien, un rejeu de douze si.
//
//  LA PARADE EST GRATUITE. Le morceau se lit par un simple GET de la page
//  d'accueil — pas de navigateur, pas de session, pas de compte. On le lit
//  donc aussi SOUVENT qu'on veut, et on le confronte à ce que le navigateur
//  voit vraiment (`script[src]`) : le GET dit ce que le bord sert, l'écran
//  dit ce que CETTE session exécute, et les deux peuvent diverger.
//
//  CE QUE LE BLOC MESURE. Le train 24 fait remplir la colonne `grund` par
//  une correction AZK ou un Sonderfall journalisé : ligne « 💬 » au Verlauf
//  (`VerlaufView.jsx:574`) et colonne « Grund » à l'export CSV
//  (`csv.js:37-38`). Dans la source d'AVANT la pose (celle de cette
//  branche), `azk.js:116-118` et `sonderfall.js:88-89` passent le motif en
//  `nachher` et en `details.grund` — JAMAIS en `grund` de premier rang.
//  Donc `{e.grund && …}` ne rend rien et la colonne « Grund » reste vide
//  pour ces entrées. C'est un attendu qui BASCULE À LA POSE, et qui se
//  mesure à l'écran sans rien écrire : on compte, par code d'action, les
//  lignes du journal et celles qui portent un « 💬 ».
//
//  RGPD — ET UN AVEU. Le Verlauf nomme des personnes, et ce staging porte
//  des fiches RÉELLES (CONSIGNES-SIM5 §7). Ce bloc ne capture donc AUCUNE
//  image de cet écran et ne recopie AUCUN nom : il compte les porteurs de
//  nom et dit combien tombent hors des cinq du jeu — un compte, pas une
//  liste. Et il pose la question que ma passe patiente n'a pas posée :
//  `patience-verlauf.png`, déjà poussé, est une capture pleine page de ce
//  même écran. Si le compte ci-dessous est non nul, cette image montre des
//  personnes réelles et la coordination doit en décider.
//
//  CE QU'IL NE FAIT PAS. Il ne presse pas « ⬇ CSV » : l'export emporterait
//  un fichier nominatif de personnes réelles hors du staging. La colonne
//  « Grund » du CSV se nourrit du MÊME champ `e.grund` (`csv.js:37-38`,
//  `VerlaufView.jsx:396`) ; dire qu'elle est vide est une lecture de code,
//  elle reste un candidat STATIQUE et n'est pas un verdict d'écran.
//
//  Usage : node scripts/sim5/qm-train3-bloc4-grund.mjs [--url …] [--sekunden 90]
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { anmeldenVt2609ImFenster, kampagneCoffreVorhanden } from "../v10/oeil/vt2609-anmeldung.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";
import { gardeSetzen } from "../v10/lauf4/ecran/netz.mjs";
import { navigieren, fensterSchliessen, refusGelesen } from "../v10/lauf4/ecran/seite.mjs";
import { resoudreCheminChromium } from "../v10/lauf4/ecran/chromium-resoudre.mjs";

const STAGING = "https://josan-app-staging.josan-cockpit.workers.dev";
const KONTO = "p-rolle-qm@josan-test.invalid";
const KURZ = "p-rolle-qm";

/** Les cinq du jeu (`paket/03-FIXTURE-5-MA.json`). Tout autre porteur de nom
 *  au Verlauf est une personne réelle du staging VT2609. */
const DIE_FUENF = ["alice muster", "benoit muster", "cem muster", "daria muster", "elena beispiel"];

/** Les codes d'action que le train 24 touche. Ils se lisent en `data-wert`,
 *  donc à l'abri des cinq langues du jeu. */
const ZIEL_AKTIONEN = ["azk_korrektur", "azk_korrektur_gesetzt", "azk_korrektur_zurueckgenommen",
  "lohn_sonderfall_gesetzt", "lohn_sonderfall_aufgehoben"];

/** Le morceau servi, lu SANS navigateur : un GET de la page d'accueil. */
async function morceauVomRand(basis) {
  try {
    const r = await fetch(basis, { redirect: "follow" });
    const html = await r.text();
    const m = /\/(index-[A-Za-z0-9_-]+)\.js/.exec(html);
    return { ok: r.ok, status: r.status, morceau: m ? m[1] : null, gelesenAm: new Date().toISOString() };
  } catch (e) {
    return { ok: false, status: null, morceau: null, fehler: String(e.message || e).slice(0, 160), gelesenAm: new Date().toISOString() };
  }
}

/** Le morceau que CETTE fenêtre exécute. */
function morceauImFenster() {
  const m = Array.from(document.querySelectorAll("script[src]"))
    .map((x) => /\/(index-[A-Za-z0-9_-]+)\.js/.exec(x.src)).find(Boolean);
  return m ? m[1] : null;
}

/** L'écran est-il POSÉ ? Deux signes, jamais un (passe patiente). */
function lageInDerSeite() {
  const vu = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
  const txt = String(document.body.innerText || "");
  const schirm = [...new Set(Array.from(document.querySelectorAll("[data-anker]")).filter(vu)
    .map((e) => e.getAttribute("data-anker")).filter(Boolean))].filter((a) => !/^menue-/.test(a));
  return { pfad: location.pathname, laedt: /wird geladen|lädt\b|loading/i.test(txt),
    zeichen: txt.length, schirm_anker_anzahl: schirm.length };
}

/** Le relevé du journal : par code d'action, combien de lignes et combien
 *  portent un « 💬 ». AUCUN texte de motif n'est recopié pour les actions
 *  hors cible — un motif peut nommer une personne. */
function journalInDerSeite({ zielAktionen, dieFuenf }) {
  const zeilen = Array.from(document.querySelectorAll("[data-anker='verlauf-zeile']"));
  const proAktion = {};
  for (const z of zeilen) {
    const a = z.getAttribute("data-wert") || "(ohne)";
    const g = z.querySelector(".vlf-grund");
    if (!proAktion[a]) proAktion[a] = { zeilen: 0, mit_grund: 0 };
    proAktion[a].zeilen += 1;
    if (g) proAktion[a].mit_grund += 1;
  }
  // Les noms : on COMPTE, on ne liste pas.
  const namen = Array.from(document.querySelectorAll(".vlf-wer-n"))
    .map((e) => String(e.textContent || "").trim()).filter(Boolean);
  const einzig = [...new Set(namen.map((n) => n.toLowerCase()))];
  return {
    zeilen_gesamt: zeilen.length,
    zeilen_mit_grund: zeilen.filter((z) => z.querySelector(".vlf-grund")).length,
    pro_aktion: proAktion,
    ziel_aktionen_am_schirm: zielAktionen.filter((a) => proAktion[a]),
    namen_traeger: namen.length,
    namen_einzig: einzig.length,
    namen_ausserhalb_der_fuenf: einzig.filter((n) => !dieFuenf.includes(n)).length,
    filter_anker: [...new Set(Array.from(document.querySelectorAll("[data-anker^='verlauf']"))
      .map((e) => e.getAttribute("data-anker")))].sort(),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const warten = (ms) => new Promise((r) => setTimeout(r, ms));
  const geduldMs = Number(arg("--sekunden", "90")) * 1000;

  const basis = basisPruefen(arg("--url", STAGING));
  const gefahr = journalGefahr();
  if (gefahr) { console.error(`QM-BLOC4 : ${gefahr}`); process.exit(2); }
  const coffre = kampagneCoffreVorhanden();
  if (!coffre.da) { console.error(`QM-BLOC4 : ${coffre.grund}`); process.exit(2); }
  const sortie = arg("--sortie", join(process.cwd(), "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/evidence/LOT-QM-TRAIN3"));
  mkdirSync(sortie, { recursive: true });

  const b = { lot: "lot-mesures-qm-train3", bloc: 4, titel: "le témoin de la colonne « grund » au Verlauf",
    erzeugtAm: new Date().toISOString(), basis, konto: KURZ,
    morceau: { rand_anfang: null, rand_ende: null, fenster_anfang: null, fenster_ende: null, gemischt: null },
    verlauf: null, anmeldung: null, abgewiesen: [], fehler: [] };

  // ---- PARADE, 1er relevé : AVANT tout le reste, et sans navigateur.
  b.morceau.rand_anfang = await morceauVomRand(basis);
  console.log(`QM-BLOC4 · ${basis} · ${KURZ}`);
  console.log(`  morceau au bord, DÉBUT : ${b.morceau.rand_anfang.morceau || "illisible"}`);

  const { chromium } = await import("playwright");
  // Le Chromium de ce conteneur n'est pas celui que la version épinglée de
  // Playwright cherche : on le résout par le chemin, comme le reste de la
  // maison (`chromium-resoudre.mjs`), plutôt que d'en télécharger un autre.
  const chromePfad = resoudreCheminChromium();
  const browser = await chromium.launch({ headless: true, ...(chromePfad ? { executablePath: chromePfad } : {}) });
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  try {
    const abg = [];
    if (!await gardeSetzen(context, (n) => abg.push(n), { basis, lesenOffen: true, geste: () => ({ id: "qm-bloc4" }) })) {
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

    // ---- /verlauf, avec la patience que la passe précédente a mesurée (25,1 s).
    await fensterSchliessen(page).catch(() => {});
    const nav = await navigieren(page, "/verlauf", { haltenMs: 2500 });
    const depart = Date.now();
    const takte = []; let pose = null;
    while (Date.now() - depart < geduldMs) {
      const l = await page.evaluate(lageInDerSeite);
      const s = Math.round((Date.now() - depart) / 100) / 10;
      takte.push({ s, laedt: l.laedt, zeichen: l.zeichen, schirm_anker: l.schirm_anker_anzahl });
      if (!l.laedt && l.schirm_anker_anzahl >= 13) { pose = { s, ...l }; break; }
      await warten(5000);
    }
    const journal = pose ? await page.evaluate(journalInDerSeite, { zielAktionen: ZIEL_AKTIONEN, dieFuenf: DIE_FUENF }) : null;
    b.verlauf = {
      navigation: { ok: nav.ok, grund: nav.grund },
      pose_apres_sekunden: pose ? pose.s : null,
      verdict_schirm: pose ? "POSÉ" : `JAMAIS POSÉ en ${geduldMs / 1000} s`,
      refus: await refusGelesen(page), takte, journal,
      // AUCUNE capture : écran nominatif à personnel réel (CONSIGNES §7).
      bild: null, bild_grund: "écran nominatif à personnel réel — CONSIGNES-SIM5 §7",
    };
    if (journal) {
      console.log(`  /verlauf posé à ${pose.s} s · ${journal.zeilen_gesamt} lignes, ${journal.zeilen_mit_grund} avec « 💬 »`);
      console.log(`  actions cibles à l'écran : ${journal.ziel_aktionen_am_schirm.length ? journal.ziel_aktionen_am_schirm.join(", ") : "AUCUNE"}`);
      console.log(`  porteurs de nom : ${journal.namen_einzig} distincts, dont ${journal.namen_ausserhalb_der_fuenf} hors des cinq du jeu`);
    } else {
      console.log(`  /verlauf : ${b.verlauf.verdict_schirm}`);
    }

    b.morceau.fenster_ende = await page.evaluate(morceauImFenster);

    const parPfad = new Map();
    for (const a of abg.filter((x) => x.blockiert)) {
      const k = `${a.methode} ${a.host}${a.pfad}`; parPfad.set(k, (parPfad.get(k) || 0) + 1);
    }
    b.abgewiesen = [...parPfad.entries()].map(([k, n]) => ({ anfrage: k, mal: n })).sort((x, y) => y.mal - x.mal);
    b.schreibversuche_arretees = b.abgewiesen.reduce((s, x) => s + x.mal, 0);
  } catch (e) {
    b.fehler.push(String(e.message || e).slice(0, 300));
    console.error(`QM-BLOC4 : ${e.message || e}`);
  } finally {
    await context.close().catch(() => {});
    await browser.close().catch(() => {});
  }

  // ---- PARADE, 2e relevé : APRÈS, et le verdict de mixité.
  b.morceau.rand_ende = await morceauVomRand(basis);
  // Les QUATRE relevés, et rien d'autre. (Ce tableau a porté un défaut :
  // il comparait l'OBJET `rand_ende` aux trois chaînes, donc l'ensemble
  // faisait toujours deux éléments et la garde criait MIXTE à tous les
  // coups. Une garde qui crie toujours ne garde rien.)
  const vier = [b.morceau.rand_anfang.morceau, b.morceau.fenster_anfang,
    b.morceau.fenster_ende, b.morceau.rand_ende.morceau].filter(Boolean);
  b.morceau.gemischt = new Set(vier).size > 1;
  b.morceau.relevés = vier.length;
  b.morceau.verdict = b.morceau.gemischt
    ? "BLOC MIXTE — le morceau a changé pendant le bloc. Ce relevé NE SE REND PAS : il se rejoue."
    : vier.length < 4
      ? `bloc INCOMPLET (${vier.length}/4 relevés) sur ${vier[0] || "morceau illisible"} — le bloc n'est pas allé au bout`
      : `bloc homogène sur ${vier[0]}`;
  console.log(`  morceau au bord, FIN : ${b.morceau.rand_ende.morceau || "illisible"}`);
  console.log(`  ${b.morceau.verdict}`);

  const datei = join(sortie, "RELEVE-BLOC4-GRUND.json");
  writeFileSync(datei, JSON.stringify(b, null, 2) + "\n");
  console.log(`relevé écrit : ${datei}`);
  process.exit(b.fehler.length || b.morceau.gemischt ? 1 : 0);
}
