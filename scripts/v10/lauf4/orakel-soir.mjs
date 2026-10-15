// ============================================================
//  LAUF 4 · L'ORACLE DU SOIR (lot K3) — le verdict de CHACUN des 28 soirs du
//  Drehbuch, mesuré des deux côtés par LES MÊMES LECTEURS.
//
//  LE ROUGE QUI L'IMPOSE (LANCEMENT-CLOUD-LAUF-4.md §2) : « Oracle : 3 soirs
//  fermés sur 28 ». Mesuré le 14.10.2026 sur la tête du jour, la coupe exacte
//  est : 3 fermés (04.12, 05.12, 07.12), 4 ouverts (03.12, 06.12, 08.12,
//  09.12) et VINGT-UN SANS AUCUN JUGEMENT. Le bilan (bilan.mjs §9) ne sait
//  juger un soir que par les gestes du Drehbuch qui CITENT l'oracle ; or sur
//  les 86 fichiers du Drehbuch il n'y a que 65 citations, toutes sur sept
//  jours, et toutes vers des valeurs de FIN DE FENÊTRE (`kosten.*`,
//  `lohnTotal`, `statistik.*`). Les vingt et un autres soirs portent pourtant
//  2 800 attendus — écrits à la main, ne citant rien. Un soir sans citation
//  n'est pas un soir juste : c'est un soir que PERSONNE ne juge.
//
//  LA DÉFINITION DU JUGEMENT N'EST PAS ICI. Elle vit dans
//  `messung.js#abendUrteilMessen`, à côté de `weltZaehlerMessen` qui a dérivé
//  l'oracle, et cet instrument l'APPELLE. Ce qu'il apporte en propre : le monde
//  du soir du banc chargé depuis l'instantané committé, la cause nommée quand
//  les moteurs refusent de le lire, le chemin d'oracle de chaque écart, et une
//  ligne de commande pour les 28 soirs à la fois. Une définition, deux
//  appelants : le joueur du banc passe son monde, cette commande passe celui
//  de l'instantané.
//
//  CE QUE CET INSTRUMENT AJOUTE, ET POURQUOI IL NE REMONTE AUCUN CHIFFRE.
//  L'oracle porte DÉJÀ ce qu'il faut : les vingt-trois compteurs du monde à
//  chacun des 28 soirs (`orakel.json#tagesJalon.tage.<jour>` pour les 21 jours,
//  `#winterJalon.tage.<jour>` pour les 7 jours d'hiver), dérivés par les
//  moteurs de l'app. Le banc du lot K2 écrit DÉJÀ le monde de chaque soir
//  (`SCHNAPPSCHUSS-BANC-<jour>.json`, `zustand.mem`). Rien ne les comparait.
//  L'objet manquant était donc dans l'OUTIL, et le voici : il charge le monde
//  du soir dans le magasin, le mesure avec `weltZaehlerMessen` — LA MÊME
//  fonction qui a dérivé l'oracle, jamais une seconde définition — et nomme
//  chaque écart. Aucun nombre n'est posé à la main des deux côtés.
//
//  UNE SEULE AUTORITÉ, ET CE N'EST PAS CELLE-CI. Le compte de référence des
//  « soirs fermés » reste celui de `bilan.mjs` §9, mesuré par
//  `src/__tests__/vt2609/welt/_orakel-28-abende.mjs` : il dit si QUELQU'UN a
//  posé la question à l'oracle ce soir-là (3 fermés, 4 ouverts, 21 muets au
//  14.10). Cet instrument-ci mesure AUTRE CHOSE, et son nom le dit :
//  l'ÉCART DU SOIR — le monde que le banc a écrit ce soir-là porte-t-il les 23
//  compteurs que l'oracle dérive pour ce soir-là. Les deux ne se remplacent
//  pas : le premier dit si la question est posée, le second si le monde
//  pourrait y répondre.
//
//  CE QUI LES RÉUNIRA. Le verdict sort dans la forme que `bilan.mjs` lit DÉJÀ
//  en premier (`istOrakelZeile` : une ligne de preuve d'`art: "orakel"`, avec
//  `geprueft` et `gleich`). Le jour où le lot K2 écrit cette ligne dans
//  `BEWEIS-BANC-<jour>.jsonl` au soir de chaque journée, le §9 du bilan
//  comptera CE verdict et la question sera posée les 28 soirs — sans jamais
//  deux comptes du même « soirs fermés », puisque le bilan n'en lit qu'un.
//
//  UNE ABSENCE N'EST JAMAIS UN ZÉRO. Pas d'instantané pour ce soir, ou pas de
//  jalon à ce jour : le verdict est `null` (« inconnu »), jamais « fermé » et
//  jamais « 0 sur 23 ». C'est la règle de la maison (invarianten/welt.mjs,
//  `ohne_gegenstand`), et c'est ce qui empêche un soir muet de passer pour
//  un soir juste.
//
//  Usage :
//    node scripts/v10/lauf4/orakel-soir.mjs                      (les 28 soirs)
//    node scripts/v10/lauf4/orakel-soir.mjs --tag 2026-12-06
//         [--orakel <fichier>] [--instantanes <dossier>] [--zeilen]
//  `--zeilen` sort les lignes de preuve (JSONL) que le banc du lot K2 écrit.
//  Sortie 0 si tous les soirs demandés sont à 23 sur 23 ; 1 sinon ; 2 si une
//  source manque ou si l'oracle est introuvable.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { RACINE } from "./geste-schema.mjs";

export const LAUF4_DIR = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");
export const ORAKEL_STANDARD = join(RACINE, "src", "__tests__", "vt2609", "welt", "orakel.json");
export const MESSUNG = join(RACINE, "src", "__tests__", "vt2609", "welt", "messung.js");
export const SPEICHER = join(RACINE, "src", "lib", "storage.js");

/** Les 28 soirs du Drehbuch : les 21 jours de la fenêtre, puis les 7 jours d'hiver.
 *  Lus dans l'oracle lui-même (`tagesJalon.tage` et `winterJalon.tage`), jamais
 *  recopiés : le jour où la fenêtre bouge, cette liste bouge avec elle. Le jour de
 *  référence du jalon d'hiver (le 16.12, dernier jour du lauf) n'est pas un soir de
 *  plus — il est déjà dans les 21. */
export function soirsDesOrakels(orakel) {
  const a = Object.keys((orakel && orakel.tagesJalon && orakel.tagesJalon.tage) || {});
  const b = Object.keys((orakel && orakel.winterJalon && orakel.winterJalon.tage) || {});
  return [...new Set([...a, ...b])].sort();
}

/** Le jalon du soir d'un jour, et le chemin d'oracle qui le porte. Les 21 jours de
 *  la fenêtre vivent dans `tagesJalon`, les 7 jours d'hiver dans `winterJalon` ;
 *  un jour présent dans les deux (le 16.12) est pris dans `tagesJalon`, qui est sa
 *  table d'origine. */
export function jalonDesAbends(orakel, tag) {
  const t = (orakel && orakel.tagesJalon && orakel.tagesJalon.tage) || {};
  if (Object.prototype.hasOwnProperty.call(t, tag)) return { wert: t[tag], pfad: `tagesJalon.tage.${tag}` };
  const w = (orakel && orakel.winterJalon && orakel.winterJalon.tage) || {};
  if (Object.prototype.hasOwnProperty.call(w, tag)) return { wert: w[tag], pfad: `winterJalon.tage.${tag}` };
  return null;
}

/** Les feuilles d'un compteur, à plat : `abwesenheiten: {krank: 14}` devient
 *  `abwesenheiten.krank -> 14`. Les vingt-trois compteurs comptent VINGT-TROIS
 *  feuilles, et c'est ce nombre qui fait le `geprueft` du verdict. */
export function blaetter(x, praefix = "") {
  if (!x || typeof x !== "object" || Array.isArray(x)) return [[praefix.replace(/\.$/, ""), x]];
  return Object.entries(x).flatMap(([k, v]) => blaetter(v, `${praefix}${k}.`));
}

/** Le monde du soir, tel que le banc du lot K2 l'a écrit. On ne lit QUE
 *  `zustand.mem` : c'est déjà la table clef -> valeur que `sGet` lit, et le
 *  moteur des invariants (invarianten/welt.mjs) l'a mesuré ainsi. */
export function memDesSchnappschusses(snap) {
  const z = snap && typeof snap === "object" && snap.zustand && typeof snap.zustand === "object" ? snap.zustand : null;
  if (!z || !z.mem || typeof z.mem !== "object" || Array.isArray(z.mem)) return null;
  return z.mem;
}

/** Le chemin de l'instantané d'un soir. */
export const instantaneDatei = (dir, tag) => join(dir, `SCHNAPPSCHUSS-BANC-${tag}.json`);

/**
 * Mesure les vingt-trois compteurs du monde d'un soir, avec LES LECTEURS DE
 * L'ORACLE. Le magasin est chargé de `mem`, puis `mondeAusSpeicher()` demande aux
 * moteurs ce qu'ils voient et `weltZaehlerMessen(W, tag)` compte. Les deux viennent
 * de `messung.js` : une définition, deux appelants.
 *
 * Le magasin est VIDÉ avant chaque mesure. Sans cela le soir du 27.11 hériterait
 * des clefs du 26.11 restées en mémoire, et un compteur qui ne sait que compter le
 * dépôt entier (dix-sept des vingt-trois) compterait deux soirs à la fois.
 */
export async function abendWeltAusMem(mem) {
  const { MEM } = await import(SPEICHER);
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const [k, v] of Object.entries(mem)) MEM[k] = v;
  const { mondeAusSpeicher } = await import(MESSUNG);
  return mondeAusSpeicher();
}

/** Ce que le monde du soir a de TRONQUÉ avant qu'on le mesure, nommé plutôt que
 *  deviné : `plan:index` nomme une semaine dont la clef `plan:week:<semaine>` est
 *  absente. Les quatre premiers soirs du Drehbuch (26.11 au 29.11) sont dans cet
 *  état — l'index porte « 30.11-06.12.26 » dès le J0, la semaine n'est écrite
 *  qu'au 30.11.
 *
 *  CORRECTION DU 15.10.2026, ET ELLE EST CONTRE MOI. Ce commentaire accusait
 *  `src/lib/geld.js:183` de jeter un TypeError « au lieu de lire une semaine
 *  vide », et rangeait quatre soirs au compte d'un défaut d'app chez M4. FAUX,
 *  mesuré : `readWeek` rend `null` par contrat pour une semaine absente
 *  (`src/data/repositories/planung.js:118`), et c'est MON lecteur
 *  (`messung.js#mondeAusSpeicher`) qui empilait ce `null` dans `weeks` avant de
 *  le tendre à `buildGeld`. Le moteur d'argent de l'app n'a jamais été en
 *  cause ; le reste de la maison garde déjà ce cas de la même façon
 *  (`src/modules/dokumentation/repository.js:754`, « semaine illisible »).
 *  Le lecteur est corrigé et NOMME désormais les semaines absentes.
 *
 *  CE QUI RESTE, ET QUI N'EST PAS UN DÉFAUT D'APP : un monde tronqué ne se juge
 *  pas. Les compteurs d'argent porteraient sur moins de semaines que le sol, donc
 *  l'écart qui en sortirait ne serait pas un écart de l'oracle. Troisième état,
 *  motivé — jamais un zéro, jamais un rouge menteur. */
export function weltBruch(mem) {
  const index = mem["plan:index"];
  if (!Array.isArray(index)) return null;
  const fehlend = index.filter((w) => mem[`plan:week:${w}`] === undefined);
  if (!fehlend.length) return null;
  return `le monde du soir est TRONQUÉ : plan:index nomme ${fehlend.map((w) => `« ${w} »`).join(", ")} sans la clef plan:week correspondante, donc les compteurs d'argent porteraient sur moins de semaines que le sol. Ce n'est pas un défaut de l'app — le lecteur de l'oracle saute la semaine absente et la nomme (messung.js#mondeAusSpeicher) — et ce n'est pas jugeable tant que le monde est incomplet`;
}

/**
 * Le verdict d'un soir. Rend :
 *   { tag, pfad, geprueft, gleich, geschlossen, ecarts: [{ compteur, orakel, banc, chemin }] }
 * ou, quand une source manque, { tag, geprueft: null, gleich: null, geschlossen: null, grund }.
 * `geschlossen` ne vaut `true` qu'à vingt-trois compteurs égaux sur vingt-trois.
 */
export async function abendUrteil({ tag, orakel, mem, quellen = {} }) {
  const { abendUrteilMessen } = await import(MESSUNG);
  const j = jalonDesAbends(orakel, tag);
  if (!j) {
    // La définition dit elle-même ce qu'est un jour sans jalon ; on ne le redit pas.
    const u = await abendUrteilMessen(tag, orakel, { W: {} });
    return { ...u, geprueft: null, gleich: null, geschlossen: null, ecarts: [],
      grund: `l'oracle ne porte aucun jalon du soir pour le ${tag}`, quellen };
  }
  if (!mem) return { art: "orakel", tag, pfad: j.pfad, geprueft: null, gleich: null, geschlossen: null, ecarts: [],
    grund: `le banc n'a pas écrit le monde du soir du ${tag} (SCHNAPPSCHUSS-BANC-${tag}.json, zustand.mem)`, quellen };
  const bruch = weltBruch(mem);
  let u;
  try { u = await abendUrteilMessen(tag, orakel, { W: await abendWeltAusMem(mem) }); }
  catch (e) {
    // Les moteurs de l'app ont refusé de lire ce monde. L'oracle ne devine pas à
    // leur place : le soir reste ILLISIBLE, avec ce que les moteurs ont dit et, quand
    // on sait pourquoi, la cause nommée.
    return { art: "orakel", tag, pfad: j.pfad, geprueft: null, gleich: null, geschlossen: null, ecarts: [],
      grund: `les moteurs de l'app n'ont pas pu lire le monde du soir du ${tag} : ${e.message}${bruch ? ` — ${bruch}` : ""}`,
      ...(bruch ? { bruch } : {}), quellen };
  }
  // Le seul ajout de cet instrument au jugement : le CHEMIN d'oracle de chaque écart,
  // pour qu'un geste du Drehbuch puisse le citer sans le chercher.
  const ecarts = (u.abweichungen || []).map((a) => ({
    compteur: a.zaehler, orakel: a.soll, banc: a.ist === undefined ? null : a.ist,
    chemin: `orakel.json#${j.pfad}.${a.zaehler}`,
  }));
  return { ...u, pfad: j.pfad, ecarts, quellen };
}

/** La ligne de preuve que le banc du lot K2 écrit dans `BEWEIS-BANC-<jour>.jsonl`
 *  au soir d'une journée. C'est la forme que `bilan.mjs` lit DÉJÀ EN PREMIER
 *  (`istOrakelZeile`, puis `orakelNorm`) : `art: "orakel"`, `geprueft` et `gleich`.
 *  Un verdict inconnu sort quand même, avec son motif : le bilan dira « inconnu »
 *  et non « fermé », ce qui est la vérité. */
export function urteilAlsBeweisZeile(u) {
  return {
    art: "orakel", id: `${u.tag}|orakel`, tag: u.tag, seite: "banc",
    geprueft: u.geprueft, gleich: u.gleich, geschlossen: u.geschlossen,
    ...(u.pfad ? { orakelPfad: `orakel.json#${u.pfad}` } : {}),
    ...(u.grund ? { grund: u.grund } : {}),
    // `abweichungen` est la forme de `messung.js#abendUrteilMessen` : la ligne écrite
    // ne porte QUE celle-là, pour qu'un relecteur n'ait jamais deux listes d'écarts
    // du même soir sous les yeux. Les chemins d'oracle restent à l'affichage.
    ...(u.abweichungen && u.abweichungen.length ? { abweichungen: u.abweichungen } : {}),
    richter: "orakel-soir.mjs → messung.js#abendUrteilMessen",
  };
}

/**
 * LE MOTIF DU ROUGE, dans la forme que la coordination a tranchée (R8, 14.10.2026) :
 * « dépend de la porte D, <date>, <ce qui manque exactement> ». Un rouge qui porte sa
 * cause est honnête ; un vert obtenu en baissant l'exigence ne l'est pas.
 *
 * ET LA MESURE OBLIGE À DISTINGUER DEUX COLONNES, parce que les dire ensemble serait
 * faux : la colonne ÉCRAN de l'oracle dépend bien de la porte D — aucun écran n'est
 * joué, donc aucune valeur d'écran ne peut être confrontée, et K9 tient cette porte.
 * La colonne BANC n'en dépend PAS : le joueur du banc juge le soir sans aucun écran
 * (`messung.js#abendUrteilMessen`). Ce qui lui manque est mesuré ici même, et nommé.
 */
export const R8 = Object.freeze({
  date: "14.10.2026",
  porte: "D",
  ecran: "dépend de la porte D (14.10.2026) : aucun écran du Drehbuch n'est joué, donc aucune valeur d'écran ne peut être confrontée à l'oracle aux quatre jalons — il manque un écran joué, et K9 tient la porte D",
});

/** Ce qui manque à la colonne BANC, mesuré sur les soirs qu'on vient de juger.
 *
 *  CORRECTION DU 15.10.2026, CONTRE MOI AUSSI. Ce motif imputait les écarts à
 *  « le monde détruit par un contrôle du Gate Sweep le 04.12 à 19 h 31 ». Un
 *  événement unique ne peut pas être la cause d'écarts qui COMMENCENT LE 30.11,
 *  quatre jours plus tôt : l'affirmation était fausse par sa date, et je l'avais
 *  reprise sans la confronter aux jours. La cause se lit maintenant dans ce que
 *  l'instantané du banc DÉCLARE DE LUI-MÊME, soir par soir (`summe` : PASS,
 *  FAIL, NICHT_SPIELBAR, MONDE), et le premier soir en écart est nommé.
 *
 *  POURQUOI CE N'EST NI UN DÉFAUT DE L'ORACLE NI UNE ERREUR DE CATÉGORIE, et je
 *  l'ai vérifié avant de l'écrire : le Drehbuch porte bien les gestes qui
 *  exécutent ce que le jalon attend — 182 `durchfuehrungRepository.setzen`, 13
 *  `alleDurchgefuehrt`, 39 `bueroRepository.eintragen`, 15
 *  `rechnungRepository.bestaetigen`. Le monde du banc part du sol au J0 et c'est
 *  aux gestes de l'avancer ; quand ils échouent, les compteurs du soir restent en
 *  arrière. L'écart MESURE ces échecs, il ne les invente pas. */
export function motifDuRouge(urteile) {
  const illisibles = urteile.filter((u) => u.geschlossen === null && u.grund
    && /(moteurs de l'app|TRONQUÉ|tronqué)/.test(u.grund)).map((u) => u.tag);
  const enEcart = urteile.filter((u) => u.geschlossen === false);
  const ecarts = enEcart.length;
  const parts = [`la colonne BANC ne dépend pas de la porte ${R8.porte} : le joueur du banc juge le soir sans écran`];
  if (ecarts) {
    const n = (c) => enEcart.reduce((t, u) => t + (((u.bankSumme || {})[c]) || 0), 0);
    const premier = enEcart.map((u) => u.tag).sort()[0];
    parts.push(`${ecarts} soir(s) en écart, à partir du ${premier}, et la cause est déclarée par les instantanés du banc eux-mêmes sur ces soirs : `
      + `${n("FAIL")} geste(s) FAIL, ${n("NICHT_SPIELBAR")} NICHT_SPIELBAR et ${n("MONDE")} MONDE (classe I) contre ${n("PASS")} PASS. `
      + "Le monde du banc part du sol au J0 et c'est aux gestes de l'avancer : ces écarts MESURENT leurs échecs, ils n'en ajoutent aucun. "
      + "La dépendance est donc celle des gestes en échec, chez les lots qui les tiennent, et non un événement unique du 04.12");
  }
  if (illisibles.length) parts.push(`${illisibles.length} soir(s) au monde TRONQUÉ (${illisibles.join(", ")}) : plan:index nomme une semaine sans sa clef plan:week, donc rien à juger — ce n'est PAS un défaut d'app, et l'accusation portée le 14.10 contre src/lib/geld.js:183 était la mienne, corrigée le 15.10 dans messung.js#mondeAusSpeicher`);
  return { ecran: R8.ecran, banc: parts.join(" ; ") };
}

/** Les 28 soirs, l'un après l'autre. `tage` restreint la liste. */
export async function soirsLaufen({ orakelDatei = ORAKEL_STANDARD, instantane = LAUF4_DIR, tage = null } = {}) {
  if (!existsSync(orakelDatei)) throw new Error(`oracle absent : ${relative(RACINE, orakelDatei)}`);
  const orakel = JSON.parse(readFileSync(orakelDatei, "utf8"));
  const liste = tage && tage.length ? tage : soirsDesOrakels(orakel);
  if (!liste.length) throw new Error("l'oracle ne porte aucun jalon du soir");
  const urteile = [];
  for (const tag of liste) {
    const datei = instantaneDatei(instantane, tag);
    let mem = null, grund = null, bankSumme = null;
    if (!existsSync(datei)) grund = `instantané absent : ${relative(RACINE, datei)}`;
    else {
      try {
        const snap = JSON.parse(readFileSync(datei, "utf8"));
        mem = memDesSchnappschusses(snap);
        // Ce que le banc déclare de SON propre jour : la cause d'un écart se lit
        // là, pas dans une anecdote. `summe` est écrite par le joueur du banc.
        bankSumme = (snap && typeof snap.summe === "object" && snap.summe) || null;
      } catch (e) { grund = `instantané illisible : ${relative(RACINE, datei)} (${e.message})`; }
      if (!grund && !mem) grund = `instantané sans zustand.mem : ${relative(RACINE, datei)}`;
    }
    const u = await abendUrteil({ tag, orakel, mem,
      quellen: { orakel: relative(RACINE, orakelDatei), instantane: existsSync(datei) ? relative(RACINE, datei) : null } });
    const mitGrund = grund ? { ...u, grund } : u;
    urteile.push(bankSumme ? { ...mitGrund, bankSumme } : mitGrund);
  }
  const fermes = urteile.filter((u) => u.geschlossen === true).length;
  const ouverts = urteile.filter((u) => u.geschlossen === false).length;
  const inconnus = urteile.filter((u) => u.geschlossen === null).length;
  return { urteile, summe: { soirs: urteile.length, fermes, ouverts, inconnus } };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2);
  const lire = (n) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : null; };
  try {
    const tag = lire("--tag");
    const { urteile, summe } = await soirsLaufen({
      orakelDatei: lire("--orakel") || ORAKEL_STANDARD,
      instantane: lire("--instantanes") || LAUF4_DIR,
      tage: tag ? [tag] : null,
    });
    if (a.includes("--zeilen")) for (const u of urteile) console.log(JSON.stringify(urteilAlsBeweisZeile(u)));
    else {
      for (const u of urteile) {
        const etat = u.geschlossen === true ? "SANS ÉCART" : u.geschlossen === false ? "ÉCART"
          : (u.grund && /(TRONQUÉ|tronqué)/.test(u.grund)) ? "TRONQUÉ" : "SANS JALON";
        console.log(`${u.tag} ${etat} ${u.geprueft === null ? u.grund : `${u.gleich}/${u.geprueft}`}${u.ecarts && u.ecarts.length ? ` · ${u.ecarts.map((e) => `${e.compteur} ${JSON.stringify(e.orakel)}≠${JSON.stringify(e.banc)}`).join(" · ")}` : ""}`);
      }
      console.log(`LAUF 4 · écart du soir : ${summe.fermes} soir(s) sur ${summe.soirs} à 23 compteurs sur 23, ${summe.ouverts} avec écart, ${summe.inconnus} au monde tronqué. Le compte des « soirs fermés » reste celui de bilan.mjs §9 (_orakel-28-abende.mjs).`);
      const m = motifDuRouge(urteile);
      console.log(`ROUGE REQUALIFIÉ (R8, tranché le ${R8.date}) · à l'écran : ${m.ecran}.`);
      console.log(`ROUGE REQUALIFIÉ (R8) · au banc : ${m.banc}.`);
    }
    process.exit(summe.fermes === summe.soirs ? 0 : 1);
  } catch (e) {
    console.error(`LAUF 4 · oracle du soir : ${e.message}`);
    process.exit(2);
  }
}
