// ============================================================
//  LE CONDUCTEUR DU LAUF BE : les quinze profils, l un apres l autre.
//
//  POURQUOI UN PAR UN, ET PAS QUINZE EN MEME TEMPS. Deux raisons, mesurees
//  toutes les deux sur ce poste. Un dossier de profil Chrome ne s ouvre que
//  par un navigateur a la fois : deux lanceurs sur le meme profil l abiment
//  (l ecluse les met en file, mais la file coute plus cher que l ordre). Et
//  la machine n a que sept gigaoctets : sous un demi-gigaoctet de libre, la
//  page se fige puis repart, et un geste fige se lit comme un defaut de
//  l application alors que c est un defaut de la machine.
//
//  LA SESSION NE SE REFAIT PLUS AVANT LE LAUF, ET C EST L INVERSE DE CE QUE
//  CE SCRIPT FAISAIT LE 14.09 AU MATIN. Mesure du soir meme : le geste cense
//  reparer les sessions etait celui qui les cassait. Le refresh token de
//  Supabase TOURNE a chaque chargement de l application ; un premier
//  navigateur qui ouvre le profil pour « verifier la session » consomme le
//  jeton du disque, en recoit un neuf, et se ferme ; le lanceur arrive
//  ensuite avec un jeton depense et trouve le formulaire de connexion. Le
//  lauf `gf` du 14.09 a perdu ses trente-trois fonctions ainsi.
//
//  Depuis, le lanceur cree LUI-MEME sa session dans la fenetre ou il mesure
//  (scripts/v10/oeil/vt2609-anmeldung.mjs). Il n y a donc plus rien a
//  preparer : `--mit-sitzung` existe encore pour un cas de force majeure,
//  mais c est un piege, et il faut le demander expressement.
//
//  LE LAUF NE REJOUE QUE CE QUI N EST PAS ENCORE PASS (--nur-offen) : un
//  tour de reprise ne recommence pas ce qui tient deja.
//
//  ET IL REFUSE DE MESURER CONTRE UN BUILD QUI N EST PAS CELUI DE LA
//  SOURCE. Le 14.09, le staging servait un build anterieur au commit que les
//  recettes lisaient : chaque ecart de build se serait lu comme un defaut de
//  recette, et on aurait passe la nuit a chercher au bon endroit la mauvaise
//  cause. Le build attendu est ecrit une fois dans BE-BUILD.txt
//  (--build-festlegen) ; tant qu il ne correspond pas a celui que le staging
//  sert, ce script ne joue rien. Il le relit aussi APRES chaque profil : un
//  deploiement qui traverse un lauf le coupe au lieu de le laisser rendre
//  moitie d une verite et moitie d une autre.
//
//  CE SCRIPT NE JUGE RIEN. Les verdicts viennent des recettes, qui les
//  rendent sur ce que l ecran RELIT. Ici on ne fait qu ouvrir les portes
//  dans le bon ordre et ecrire ce qui s est passe.
//
//  Usage :
//    node scripts/v10/kampagne/be-treiben.mjs --build-festlegen   (une fois, apres la bascule du staging)
//    node scripts/v10/kampagne/be-treiben.mjs                     (les quinze profils)
//    node scripts/v10/kampagne/be-treiben.mjs --profile unterkunft,lnb
//    node scripts/v10/kampagne/be-treiben.mjs --mit-sitzung       (piege : voir plus haut)
// ============================================================
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, unlinkSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { SPIELER_VON_PROFIL } from "./be-lauf.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const REPO = join(ICI, "..", "..", "..");
const PLAN = join(REPO, "docs", "AUTOPILOT", "VT2609", "BE-PLAN.json");
const URL = "https://josan-app-staging.josan-cockpit.workers.dev";

const arg = (n, d = null) => { const i = process.argv.indexOf(`--${n}`); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const drapeau = (n) => process.argv.includes(`--${n}`);

const plan = JSON.parse(readFileSync(PLAN, "utf8"));
// ============================================================
//  L ORDRE DES PROFILS : LES FOURNISSEURS D ABORD, LES DECIDEURS ENSUITE.
//
//  Le 17.09, le premier tour jouait les profils du plus leger au plus lourd,
//  pour voir un defaut de forme une demi-heure plus tot. Mesure : kraftstoff
//  7/28, avec vingt refus qui disaient tous la meme chose — « aucune Anfrage
//  marquee BE-KS1 au statut eingereicht », « aucune creance ouverte », « aucune
//  transaction Beleg fehlt ». Le Leitstand ne fait que DECIDER sur ce qu un
//  salarie a DEPOSE, et depuis la revue adverse la recette refuse de decider
//  sur un dossier de la campagne : elle veut sa propre demande, marquee BE.
//  Or c est le profil mitarbeiter qui la depose, et il passait EN DERNIER,
//  parce qu il est le plus lourd. Le fournisseur arrivait apres ses
//  consommateurs. Meme chose pour lnb (aucune carte eingereicht dans la
//  semaine ouverte) et pour les decisions de la chefin.
//
//  Donc : mitarbeiter d abord (Anfragen, Tankbelege, Antraege, Krankmeldungen,
//  confirmations, chat), einsatzleiter ensuite (Schichten, Durchfuehrung,
//  constats), puis les autres par taille croissante. --nur-offen fait le
//  reste : un second tour ne rejoue que ce qui n etait pas vert.
// ============================================================
const ZUERST = ["mitarbeiter", "einsatzleiter"];
const TOUS = [...new Set(plan.zeilen.map((z) => z.profil))]
  .sort((a, b) => {
    const ia = ZUERST.indexOf(a), ib = ZUERST.indexOf(b);
    if (ia >= 0 || ib >= 0) return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    return plan.zeilen.filter((z) => z.profil === a).length - plan.zeilen.filter((z) => z.profil === b).length;
  });

const gewollt = (arg("profile") || "").split(",").map((s) => s.trim()).filter(Boolean);
const PROFILE = gewollt.length ? TOUS.filter((p) => gewollt.includes(p)) : TOUS;

const lauf = (argv, sekunden) => spawnSync(process.execPath, argv, { cwd: REPO, encoding: "utf8", timeout: sekunden * 1000, maxBuffer: 64 * 1024 * 1024 });

/** Le nom du morceau principal que le staging sert EN CE MOMENT. C est la
 *  seule facon honnete de savoir quel code on mesure : le nom du commit local
 *  ne dit rien de ce qui est en ligne.
 *
 *  UNE SEULE LECTURE NE SUFFIT PAS (17.09.2026). Mesure d une autre fenetre,
 *  juste apres une bascule : DEUX lectures consecutives du meme fichier ont
 *  rendu deux versions differentes, l une servie par le cache du bord
 *  (CF-Cache-Status HIT) et portant encore l ancien contenu. Un garde qui
 *  conclut sur une lecture unique coupe donc un lauf pour une reponse de
 *  cache, et le pupitre part chercher une bascule qui n a pas eu lieu. On
 *  exige des lectures CONCORDANTES, espacees, et on rend null quand elles ne
 *  s accordent pas : ne pas savoir se dit, et ne se confond pas avec un
 *  changement. */
function gedientesBuild({ lesungen = 3, pauseMs = 1500 } = {}) {
  const gesehen = [];
  for (let i = 0; i < lesungen; i++) {
    if (i) { const t = Date.now(); while (Date.now() - t < pauseMs) { /* le bord a besoin de souffler */ } }
    const r = spawnSync("curl", ["-s", "--max-time", "25", URL + "/"], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
    const m = /\/assets\/(index-[A-Za-z0-9_-]+\.js)/.exec(String(r.stdout || ""));
    gesehen.push(m ? m[1] : null);
  }
  const einig = gesehen.every((x) => x && x === gesehen[0]);
  if (!einig) {
    console.error(`  le bord ne dit pas la meme chose d une lecture a l autre : ${gesehen.join(" · ")} — on ne conclut pas`);
    return null;
  }
  return gesehen[0];
}

/** Ce que le registre d un profil retient VRAIMENT, dernier verdict par ancre.
 *  Le registre est append-only et s ecrit au fil du jeu : il est la seule
 *  source honnete quand la sortie du lauf manque (profil coupe au cap). */
function ausRegister(profil) {
  const datei = join(REPO, "docs", "AUTOPILOT", "VT2609", "PROBE", `BEWEIS-BE-${profil}.jsonl`);
  if (!existsSync(datei)) return { pass: 0, total: 0 };
  const letzte = new Map();
  for (const zeile of readFileSync(datei, "utf8").split("\n")) {
    if (!zeile.trim()) continue;
    let o = null;
    try { o = JSON.parse(zeile); } catch { continue; }
    const anker = (o && o.ref && o.ref.anker) || (o && o.be && o.be[0]) || (o && o.id);
    if (anker) letzte.set(anker, o.statut);
  }
  let pass = 0;
  for (const s of letzte.values()) if (s === "PASS") pass++;
  return { pass, total: letzte.size };
}

const BUILD_DATEI = join(REPO, "docs", "AUTOPILOT", "VT2609", "BE-BUILD.txt");
const erwartet = existsSync(BUILD_DATEI) ? readFileSync(BUILD_DATEI, "utf8").trim() : null;
const gedient = gedientesBuild();

if (!gedient) {
  console.error(`le staging ne repond pas ou ne nomme aucun morceau principal (${URL}) : rien n'est joue`);
  process.exit(3);
}
if (drapeau("build-festlegen")) {
  writeFileSync(BUILD_DATEI, gedient + "\n", "utf8");
  console.log(`build attendu fixe a ${gedient} (${BUILD_DATEI})`);
  if (!drapeau("profile") && !gewollt.length) process.exit(0);
} else if (!erwartet) {
  console.error(`aucun build attendu n'est inscrit (${BUILD_DATEI}). Le staging sert ${gedient}.`);
  console.error("Verifie D'ABORD que ce build porte bien la source que les recettes lisent, puis fixe-le :");
  console.error("  node scripts/v10/kampagne/be-treiben.mjs --build-festlegen");
  process.exit(3);
} else if (erwartet !== gedient) {
  console.error(`LE STAGING NE SERT PAS LE BUILD ATTENDU : attendu ${erwartet}, servi ${gedient}.`);
  console.error("Mesurer maintenant reviendrait a lire des ecarts de build comme des defauts de recette.");
  console.error("Soit on attend la bascule, soit on accepte le build servi : --build-festlegen");
  process.exit(3);
}
console.log(`build servi par le staging : ${gedient}`);

// ============================================================
//  23.09.2026 — VORSPIEL : LE MOIS DE L HORLOGE DOIT ETRE OUVERT AVANT QUE
//  QUICONQUE NE JOUE. Le troisieme tour l a mesure profil apres profil :
//  2026-10 clos sur le staging depuis le 17.09 (chefin-monat-schliessen
//  l avait ferme et n avait pas su le rouvrir), et « Monat 2026-10 ist
//  geschlossen » derriere fg-fahrt-anlegen, einsatzleiter-fg-vorschlag-
//  valider, les huit portes Kraftstoff (`monatsTor`), le Kasten BE-EL2 qui
//  ne nait pas (quatorze ancres einsatzleiter et huit LN en cascade), les
//  retraits de la Verwaltung (`monatsWache`)… Or la seule recette qui sait
//  rouvrir est chefin-monat-oeffnen (gf-3), et la GF passe onzieme.
//
//  On la joue donc SEULE, en tete, sous le profil chefin, avec
//  `--register-nur PASS,FAIL` : PASS si elle a rouvert (la fonction est
//  prouvee, --nur-offen la laissera ensuite de cote), FAIL si elle n y arrive
//  pas (defaut reel), et RIEN au registre quand le mois etait deja ouvert :
//  « rien a rouvrir » est la sante du monde, pas un verdict. Le fait se lit
//  dans `--ausgabe` (la ligne entiere, `lu.besucht`), jamais dans les 180
//  caracteres du motif imprime. Si le mois reste clos, on S ARRETE (code 4) :
//  mesurer derriere un verrou reviendrait a lire trois heures de refus comme
//  des defauts. `--ohne-vorspiel` le saute, pour un essai a une ancre.
// ============================================================
const VORSPIEL_MONAT = "2026-10";   // le mois de l horloge des recettes (be-lauf, --tag 2026-10-07)
// Le chemin est un CONTRAT : be/kraftstoff-1.mjs (`vorspielSagtOffen`) le relit
// comme constat que le mois est ouvert. Il est ignore par git depuis a28228c2.
const VORSPIEL_AUSGABE = join(REPO, "docs", "AUTOPILOT", "VT2609", "PROBE", ".vorspiel-monat.json");
const schlafen = (ms) => { try { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms); } catch { const t = Date.now(); while (Date.now() - t < ms) { /* attente */ } } };
const zeitUeberschritten = (r) => !!(r && r.error && (r.error.code === "ETIMEDOUT" || /timed? ?out/i.test(String(r.error.message || "")))) || !!(r && r.signal === "SIGTERM");

// ============================================================
//  24.09.2026 — CONTRE-VERIFICATION DU VORSPIEL. Trois trous, et le premier
//  a ete MESURE le 23.09 a 18:42Z sur ce meme geste.
//
//  ① UN ESSAI QUI N A RIEN LU N EST PAS UN MOIS CLOS. « la recette n a pas
//     ete JOUEE — le coureur l a sautee : ecran INDECIS apres 312 s » (famine,
//     ou service worker juste apres une bascule : la premiere sonde d ecran est
//     jetable) rend BLOCKED avec `lu: null`. Le conducteur s arretait alors en
//     ecrivant « LE MOIS N EST PAS OUVERT » — un fait qu aucun ecran n avait dit.
//     On rejoue UNE fois, apres 30 s, et SEULEMENT si le premier essai n a pas
//     LU 2026-10 (pas de ligne, recette sautee, navigation ratee, panneau non
//     rendu). Un FAIL, un « clos sans porte », un mois relu clos ne se rejouent
//     pas : ce sont des faits. Jamais apres un depassement du cap (le coureur
//     orphelin tiendrait encore le profil chefin). Le second essai est juge par
//     la MEME regle : rien ne se ramollit.
//  ② UN FICHIER D HIER N EST PAS LE VERDICT DU JOUR. `--ausgabe` n etait pas
//     efface avant le lancement : un be-lauf tue au cap, ou qui jette avant
//     d ecrire, laissait le conducteur relire la ligne du tour precedent — un
//     PASS d hier aurait ouvert le tour. On l efface avant CHAQUE essai.
//  ③ LE PASS DOIT NOMMER LE MOIS. gf-3 rouvre le mois de l horloge DE LA PAGE
//     (`monatJetzt`). Une horloge de page qui retomberait au temps reel
//     (2026-09, clos par le Drehbuch) ferait rouvrir 2026-09 et rendre PASS :
//     le PASS ne vaut que si `lu.monat` est VORSPIEL_MONAT.
// ============================================================
function vorspielEssai() {
  try { unlinkSync(VORSPIEL_AUSGABE); } catch { /* absent : rien a effacer */ }
  const v = lauf([join(REPO, "scripts", "v10", "kampagne", "be-lauf.mjs"), "--profil", "gf", "--anker", "chefin-monat-oeffnen",
    "--register-nur", "PASS,FAIL", "--ausgabe", VORSPIEL_AUSGABE], 20 * 60);
  const vs = String(v.stdout || "");
  process.stdout.write(vs.split("\n").map((l) => "   " + l).join("\n") + "\n");
  if (v.stderr && v.stderr.trim()) console.log("   [stderr] " + String(v.stderr).slice(0, 400).replace(/\n/g, "\n   "));
  let zeile = null;
  try { zeile = JSON.parse(readFileSync(VORSPIEL_AUSGABE, "utf8")).find((x) => x && x.ref && x.ref.anker === "chefin-monat-oeffnen") || null; } catch { zeile = null; }
  const lu = (zeile && zeile.lu) || null;
  const besucht = (lu && Array.isArray(lu.besucht)) ? lu.besucht : [];
  const hier = besucht.find((b) => b && b.monat === VORSPIEL_MONAT) || null;
  const wieder = !!(zeile && zeile.statut === "PASS" && lu && lu.monat === VORSPIEL_MONAT);
  const anderer = (zeile && zeile.statut === "PASS" && lu && lu.monat !== VORSPIEL_MONAT) ? String(lu.monat || "?") : null;
  const schonOffen = !!(hier && /rien a rouvrir/.test(String(hier.warum || "")));
  // LU : PASS et FAIL ont lu le mois ; une visite de ce mois aussi, sauf quand
  // son panneau n etait meme pas rendu (« aucun panneau MonatsAbschluss »).
  const gelesen = !!zeile && (zeile.statut === "PASS" || zeile.statut === "FAIL"
    || (!!hier && !/^aucun panneau/.test(String(hier.warum || ""))));
  return { v, zeile, wieder, anderer, schonOffen, gelesen, cap: zeitUeberschritten(v) };
}

/** Rend { ok } : vrai seulement si l ECRAN a dit, a cet essai, que le mois
 *  de l horloge est ouvert (rouvert par PASS, ou relu « rien a rouvrir »). */
function vorspiel(anlass) {
  console.log(`\n── ${anlass} · le mois de l horloge (${VORSPIEL_MONAT}) doit etre ouvert : chefin-monat-oeffnen sous chefin ──`);
  let e = vorspielEssai();
  if (!e.wieder && !e.schonOffen && !e.gelesen && !e.cap) {
    console.log(`   premier essai SANS LECTURE de ${VORSPIEL_MONAT} (${e.zeile ? `${e.zeile.statut} — ${String(e.zeile.grund || "").slice(0, 240)}` : `aucune ligne de verdict, code ${e.v.status}`}) :`
      + " l ecran n a rien dit du mois. Second et dernier essai dans 30 s.");
    schlafen(30000);
    e = vorspielEssai();
  }
  if (e.wieder || e.schonOffen) {
    console.log(`   mois de l horloge ${VORSPIEL_MONAT} : ${e.wieder ? "ROUVERT par le Vorspiel (PASS inscrit au registre gf)" : "deja ouvert (rien inscrit)"}`);
    return { ok: true };
  }
  const was = e.anderer
    ? `PASS, mais c est ${e.anderer} qui a ete rouvert et non ${VORSPIEL_MONAT} : l horloge de la page n etait pas celle du lauf. ${VORSPIEL_MONAT} n est PAS prouve ouvert, et ${e.anderer} doit etre verifie a la main`
    : !e.gelesen
      ? `l ecran n a PAS LU ${VORSPIEL_MONAT}${e.cap ? " (be-lauf coupe au cap de 20 min : son coureur peut encore tenir le profil chefin)" : " apres deux essais"} — on ne sait pas s il est ouvert`
      : `${VORSPIEL_MONAT} N EST PAS OUVERT`;
  console.error(`\n${anlass.toUpperCase()} : ${was}. `
    + (e.zeile ? `${e.zeile.statut} — ${String(e.zeile.grund || "").slice(0, 600)}` : `aucune ligne de verdict (${e.v.error ? String(e.v.error.message) : "sortie vide, code " + e.v.status})`));
  console.error("Tout ce qui serait mesure derriere ce verrou se lirait comme un defaut. Rouvrir a la main (Lohn-Monat › MONATSABSCHLUSS › « Monat wieder öffnen », un motif, « Öffnen ») ou corriger gf-3, puis relancer.");
  return { ok: false };
}

if (!drapeau("ohne-vorspiel") && !vorspiel("Vorspiel").ok) process.exit(4);

// ============================================================
//  24.09.2026 — LES SEMOIRS, JOUES APRES LE VORSPIEL (le declencheur qui
//  manquait). be/mitarbeiter-2.mjs ecrit : « Le conducteur la joue en tete de
//  tour, apres le Vorspiel du mois, sous le compte m01 ». Personne ne la
//  jouait : be-lauf ne connaissait pas `--saat`, et ce conducteur ne
//  l appelait pas. Un semoir rate ne coupe PAS le tour : ses consommateurs
//  rendent BLOCKED en nommant la semence, ce qui est honnete. Il n est joue
//  que si un de ses consommateurs est dans le tour. `--ohne-saat` le saute.
// ============================================================
//  24.09, 02 h 30 — L ORDRE DES SEMOIRS EST CELUI DES DEPENDANCES. `be-hub`
//  (einsatzleiter-2) pose le moyeu BE-EL2 — trois Kasten dont huit ancres LN,
//  la fahrgemeinschaft, kraftstoff, statistiker, teamleiter et le pm ont
//  besoin — et passe donc EN PREMIER ; `ziel-el` (teamleiter-2) pose le Ziel
//  « BE-TL Ziel EL » que einsatzleiter-5 consomme, AVANT le profil
//  einsatzleiter ; `kraftstoff-saat` ensuite. Les `-abbau` ne sont pas ici :
//  ils se jouent une fois, en fin de campagne, sous condition (BE-SEMOIRE.json,
//  instrument en cours). Cette table migrera dans ce fichier JSON.
const SAATEN = [
  { profil: "einsatzleiter", saat: "be-hub", fuer: ["einsatzleiter", "lnb", "fahrgemeinschaft", "kraftstoff", "statistiker", "teamleiter", "projektmanager", "material", "mitarbeiter"] },
  { profil: "teamleiter", saat: "ziel-el", fuer: ["einsatzleiter"] },
  { profil: "mitarbeiter", saat: "kraftstoff-saat", fuer: ["kraftstoff", "mitarbeiter", "gf"] },
  //  `material-uebergabe-saat` (be/material-2.mjs) depose une remise « am
  //  Ausgabeort ablegen » NON REPONDUE vers M01 : mitarbeiter-material-
  //  uebergabe (sous m01) et material-ma-uebergabe-bestaetigen (rejouee sous
  //  m01 par UMSPIELER) l attendent, et le lot material, joue APRES le
  //  mitarbeiter, la deposait toujours trop tard.
  { profil: "material", saat: "material-uebergabe-saat", fuer: ["material", "mitarbeiter"] },
];
if (!drapeau("ohne-saat")) for (const s of SAATEN) {
  if (!s.fuer.some((p) => PROFILE.includes(p))) continue;
  const aus = join(REPO, "docs", "AUTOPILOT", "local", `saat-${s.saat}.json`);   // docs/AUTOPILOT/local/ est ignore par git
  try { unlinkSync(aus); } catch { /* absent */ }
  console.log(`\n── Semoir · ${s.saat} sous ${SPIELER_VON_PROFIL[s.profil] || s.profil} (hors des 469 : registre SAAT-BE-${s.profil}.jsonl) ──`);
  const r = lauf([join(REPO, "scripts", "v10", "kampagne", "be-lauf.mjs"), "--profil", s.profil, "--saat", s.saat, "--ausgabe", aus], 20 * 60);
  process.stdout.write(String(r.stdout || "").split("\n").map((l) => "   " + l).join("\n") + "\n");
  if (r.stderr && r.stderr.trim()) console.log("   [stderr] " + String(r.stderr).slice(0, 400).replace(/\n/g, "\n   "));
  let z = null;
  try { z = (JSON.parse(readFileSync(aus, "utf8")) || [])[0] || null; } catch { z = null; }
  console.log(`   semoir ${s.saat} : ${z ? z.statut : "AUCUNE LIGNE"}${z && z.statut !== "PASS" ? " — " + String(z.grund || "").slice(0, 300) : ""}`
    + `${z && z.statut === "PASS" ? "" : ` — le tour continue ; ${s.fuer.join(", ")} rendront BLOCKED en nommant la semence`}`);
}

/** Les lignes qu un profil vient d ecrire a son registre (horloge de ligne >= depart). */
function zeilenSeit(profil, seitIso) {
  const datei = join(REPO, "docs", "AUTOPILOT", "VT2609", "PROBE", `BEWEIS-BE-${profil}.jsonl`);
  if (!existsSync(datei)) return [];
  const aus = [];
  for (const zeile of readFileSync(datei, "utf8").split("\n")) {
    if (!zeile.trim()) continue;
    let o = null;
    try { o = JSON.parse(zeile); } catch { continue; }
    if (o && String(o.zeit || "") >= seitIso) aus.push(o);
  }
  return aus;
}

console.log(`CONDUCTEUR BE · ${PROFILE.length} profil(s) : ${PROFILE.join(", ")}`);
const bilan = [];
let monatZu = null;   // le profil apres lequel le mois de l horloge n a pas pu etre rendu
for (const profil of PROFILE) {
  const spieler = SPIELER_VON_PROFIL[profil] || profil;
  const n = plan.zeilen.filter((z) => z.profil === profil).length;
  console.log(`\n══ ${profil} (compte ${spieler}) · ${n} fonction(s) ══`);

  // 14.09.2026 — REFAIRE LA SESSION AVANT LE LAUF EST LE GESTE QUI LA CASSE
  // (voir l en-tete). Le lanceur s en charge lui-meme, dans sa fenetre.
  // `--mit-sitzung` reste pour un cas de force majeure, et il faut le demander.
  if (drapeau("mit-sitzung")) {
    console.log("   ATTENTION : --mit-sitzung ouvre un SECOND navigateur sur ce profil ; le jeton tourne et le lanceur peut arriver sur le formulaire.");
    const s = lauf([join(REPO, "scripts", "v10", "oeil", "vt2609-profile.mjs"), "--url", URL, "--nur", spieler], 240);
    const ligne = String(s.stdout || "").split("\n").find((l) => /^(OK|ECHEC)/.test(l)) || String(s.stderr || "").slice(0, 160);
    console.log(`   session : ${ligne.trim() || "(sans reponse)"}`);
  }

  // 17.09.2026 — UN PROFIL COUPE NE S INSCRIT PLUS « 0/0 » EN SILENCE.
  //  Le cap etait de 3600 s. `spawnSync` TUE le profil a l echeance, la ligne
  //  de bilan « n/m PASS » n est jamais imprimee, la regexp ci-dessous ne
  //  trouve rien, et le profil entrait au bilan comme 0 joue sur 0 : une
  //  coupure se lisait exactement comme un profil vide. C est la forme que ce
  //  depot s interdit (« ne pas rendre moitie d une verite »), et elle devient
  //  probable depuis que les attentes d apres-ecriture valent 240 s : un gros
  //  profil dont dix gestes echouent y passe quarante minutes de plus.
  //  Deux corrections : le cap passe a trois heures, et la coupure SE DIT,
  //  avec ce que le registre a reellement retenu — il s ecrit au fil du jeu,
  //  donc les gestes joues avant la coupure sont comptes.
  const CAP_S = 3 * 3600;
  const t0 = Date.now();
  const r = lauf([join(REPO, "scripts", "v10", "kampagne", "be-lauf.mjs"), "--profil", profil, "--nur-offen"], CAP_S);
  const dauerMin = Math.round((Date.now() - t0) / 60000);
  const sortie = String(r.stdout || "");
  process.stdout.write(sortie.split("\n").map((l) => "   " + l).join("\n") + "\n");
  if (r.stderr && r.stderr.trim()) console.log("   [stderr] " + String(r.stderr).slice(0, 400).replace(/\n/g, "\n   "));
  const abgeschnitten = !!(r.error && (r.error.code === "ETIMEDOUT" || /timed? ?out/i.test(String(r.error.message || "")))) || r.signal === "SIGTERM";
  const m = /(\d+)\/(\d+) PASS/.exec(sortie);
  if (abgeschnitten || !m) {
    const z = ausRegister(profil);
    console.error(`   ${abgeschnitten ? `PROFIL COUPE au cap de ${Math.round(CAP_S / 60)} min` : "PAS DE LIGNE DE BILAN dans la sortie"} apres ${dauerMin} min`
      + ` — compte pris dans le registre : ${z.pass}/${z.total} PASS sur les ancres deja ecrites`
      + `${abgeschnitten ? ". Les ancres qui suivaient n ont PAS ete jouees : le prochain tour les reprendra (--nur-offen)." : "."}`);
    bilan.push({ profil, pass: z.pass, gespielt: z.total, exit: r.status, abgeschnitten, dauerMin });
  } else {
    bilan.push({ profil, pass: Number(m[1]), gespielt: Number(m[2]), exit: r.status, abgeschnitten: false, dauerMin });
  }

  // ============================================================
  //  24.09.2026 — LE REJEU SOUS UN AUTRE COMPTE (UMSPIELER).
  //  Quatre ancres du document « material » decrivent un geste du SALARIE
  //  (Mitarbeiter › Material) : la fiche vit dans le profil material
  //  (BE-PLAN.json), mais l ecran n existe que sous la coquille Mitarbeiter
  //  (nav.tabbar / .maapp), jamais sous un compte Disposition — mesure tour 4,
  //  les quatre rendent BLOCKED « coquille Mitarbeiter absente » et NOMMENT
  //  deja le rejeu qu il leur faut : « be-lauf.mjs --profil material
  //  --spieler m01 --anker … ». Ce sont de VRAIES fonctions des 469 (pas un
  //  semoir) : le rejeu ecrit dans le MEME registre BEWEIS-BE-material.jsonl,
  //  --nur-offen les saute des qu elles sont PASS. L ordre du plan pose
  //  « Mitnehmen » avant « Rückgabe einreichen » : la seconde trouve ainsi de
  //  quoi rendre sans dependre d une autre ancre. `--ohne-umspieler` le saute.
  // ============================================================
  const UMSPIELER = { material: { spieler: "m01",
    anker: ["material-ma-mitnehmen", "material-ma-rueckgabe-einreichen",
      "material-ma-uebergabe-bestaetigen", "material-ma-mein-verlauf"] } };
  if (UMSPIELER[profil] && !drapeau("ohne-umspieler")) {
    const u = UMSPIELER[profil];
    console.log(`\n   ↺ rejeu de ${u.anker.length} ancre(s) du profil ${profil} sous ${u.spieler} : ${u.anker.join(", ")}`);
    const ru = lauf([join(REPO, "scripts", "v10", "kampagne", "be-lauf.mjs"),
      "--profil", profil, "--spieler", u.spieler, "--anker", u.anker.join(","), "--nur-offen"], CAP_S);
    process.stdout.write(String(ru.stdout || "").split("\n").map((l) => "   " + l).join("\n") + "\n");
    if (ru.stderr && ru.stderr.trim()) console.log("   [stderr] " + String(ru.stderr).slice(0, 400).replace(/\n/g, "\n   "));
    const mu = /(\d+)\/(\d+) PASS/.exec(String(ru.stdout || ""));
    const dernier = bilan[bilan.length - 1];
    if (mu && dernier && dernier.profil === profil) {
      dernier.pass += Number(mu[1]); dernier.gespielt += Number(mu[2]);
    } else if (!mu) {
      console.error(`   rejeu sous ${u.spieler} : PAS DE LIGNE DE BILAN dans la sortie — non compte`);
    }
  }

  // Un deploiement qui traverse un lauf le coupe : mieux vaut s arreter avec ce
  // qu on a mesure que rendre moitie d une verite et moitie d une autre.
  const jetzt = gedientesBuild();
  if (jetzt && jetzt !== gedient) {
    console.error(`
LE BUILD A CHANGE PENDANT LE TOUR : ${gedient} devient ${jetzt}. On s'arrete ici.`);
    console.error("Les profils deja joues l ont ete contre l ancien build : les rejouer apres avoir fixe le nouveau (--build-festlegen).");
    break;
  }

  // ============================================================
  //  24.09.2026 — NACHSPIEL : UN PROFIL QUI DIT AVOIR LAISSE UN MOIS CLOS.
  //  MESURE du tour 4 : le Vorspiel a rouvert 2026-10, le lot gf ne l a PAS
  //  referme (chefin-monat-schliessen BLOCKED « ouvert (📋) et FERMABLE — ET
  //  POURTANT ECARTE »), mais le lot lohn l a ferme (lohn-abschluss-erzwungen)
  //  et n a pas su le rouvrir : « le mois de paie 2026-10 a ete ferme par
  //  cette recette et RESTE CLOS ». material a joue derriere ce verrou, et
  //  `.vorspiel-monat.json` disait encore « ouvert » a be/kraftstoff-1.mjs
  //  pendant six heures. Quand un profil ecrit « RESTE CLOS », ou un FAIL sur
  //  une ancre de mois, le Vorspiel est rejoue avant le profil suivant (et
  //  apres le dernier : le fichier du Vorspiel redit alors l etat vrai). S il
  //  ne peut pas rendre le mois, le tour s arrete la, bilan compris, code 4.
  // ============================================================
  if (!drapeau("ohne-vorspiel")) {
    const verdaechtig = zeilenSeit(profil, new Date(t0).toISOString()).filter((l) => /RESTE CLOS/.test(String(l.grund || ""))
      || (l.statut === "FAIL" && /abschluss|monat/.test(String((l.ref && l.ref.anker) || ""))));
    if (verdaechtig.length) {
      console.log(`   ${profil} a ecrit ${verdaechtig.length} ligne(s) qui disent un mois reste clos ou une porte de mois en echec`
        + ` (${[...new Set(verdaechtig.map((l) => (l.ref && l.ref.anker) || l.id))].join(", ")}) : le Vorspiel est rejoue`);
      if (!vorspiel(`Nachspiel apres ${profil}`).ok) { monatZu = profil; break; }
    }
  }
}

console.log("\n══ BILAN DU TOUR ══");
// Un profil coupe porte sa marque DANS le bilan : sans elle, « 12/40 » se lit
// comme quarante fonctions jugees, alors que la moitie n a pas ete jouee.
for (const b of bilan) {
  console.log(`   ${b.profil.padEnd(18)} ${String(b.pass).padStart(3)}/${String(b.gespielt).padStart(3)} PASS`
    + (b.dauerMin != null ? `   ${String(b.dauerMin).padStart(3)} min` : "")
    + (b.abgeschnitten ? "   COUPE AU CAP — les ancres suivantes n ont pas ete jouees" : ""));
}
const coupes = bilan.filter((b) => b.abgeschnitten);
if (coupes.length) console.error(`\n${coupes.length} profil(s) coupe(s) au cap : ${coupes.map((b) => b.profil).join(", ")}. Le tour n est PAS complet.`);
if (monatZu) {
  console.error(`\nLE TOUR S EST ARRETE APRES « ${monatZu} » : le mois de l horloge ${VORSPIEL_MONAT} n a pas pu etre rendu ouvert. Les profils suivants n ont PAS ete joues.`);
  process.exitCode = 4;
}
const r = lauf([join(REPO, "scripts", "v10", "kampagne", "be-bilan.mjs")], 120);
process.stdout.write(String(r.stdout || ""));
