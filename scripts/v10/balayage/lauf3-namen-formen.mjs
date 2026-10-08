// ============================================================
//  LAUF 3 · LE STAGING PASSE AUX FORMES RÉELLES (décision 456, 08.10.2026)
//
//  CE QUE CET OUTIL FAIT. Le monde de test VT2609 portait deux formes que le
//  lecteur de la maison ne reconnaît pas :
//    · quinze noms qui portent leur code (« M01 Jonas Weber »), et
//      `personenName` (src/lib/dispoImport.js) refuse tout nom qui porte un
//      chiffre — ce refus est JUSTE et n'a pas bougé ;
//    · sept A-Nummern en « A-VT2609-9001 », que `ANR_FORMEN` ne coupe pas, et
//      qui partaient donc entières dans le nom du Kunde.
//  Le sol du monde est déjà passé aux formes réelles (« Jonas Weber »,
//  « A9001001 ») ; cet outil fait suivre le STAGING, et lui seul.
//
//  IL NE DÉCIDE RIEN : CE FICHIER EXÉCUTE LA DÉCISION ÉCRITE CI-DESSOUS.
//
//  CE QUI SE RENOMME, ET CE QUI NE SE RENOMME PAS — LE MOTIF.
//  La frontière n'est pas « ancien contre nouveau », elle est « IDENTITÉ
//  contre RÉCIT ».
//    ① L'IDENTITÉ et les IDENTIFIANTS se renomment, parce que l'app les RELIT
//       pour calculer : la fiche du Mitarbeiter (`app:stammdaten`), les
//       cellules de plan (`plan:week:*`, où la paie retrouve l'homme PAR SON
//       NOM, pas par son id), et les A-Nummern des Projekte, des Kunden et des
//       Kästen (`state:projekte`, `state:dokumente`, `state:ln`, …), parce
//       qu'une A-Nummer est le NUMÉRO DE L'AFFAIRE et que l'import de la Dispo
//       s'aiguille sur elle. Une cellule de plan dont le nom ne retrouve plus
//       sa fiche est une ligne de paie orpheline : c'est pour cela que les
//       semaines PASSÉES se renomment aussi, et non seulement les futures.
//    ② LE RÉCIT ne se renomme pas : `state:eventlog`, `state:eventlog_archiv`,
//       `state:notifv2`, `state:msgs`, `chat:konv:*`, et les textes libres
//       d'une Klärung ou d'une Feststellung. Un journal garde les mots qui y
//       ont été posés ; les réécrire falsifierait le registre. « M01 Jonas
//       Weber hat die Schicht bestätigt » reste vrai de l'instant où la phrase
//       a été écrite, et plusieurs sondes vont chercher leur preuve dans ces
//       mots-là, au mot près.
//    ③ LES SAUVEGARDES ne se renomment pas (`backup:*`). Une sauvegarde est la
//       PHOTO d'un état passé ; une photo retouchée ferait mentir la
//       restauration.
//  Conséquence assumée, et il faut la dire : après le passage, le journal et la
//  fiche ne portent plus la même orthographe du même homme. C'est le prix d'un
//  registre qui ne se réécrit pas, et c'est le moindre des deux.
//
//  CE QU'IL NE TOUCHE JAMAIS. Un Mitarbeiter qui n'est pas l'un des quinze du
//  monde VT2609 (le staging en porte dix-huit), une A-Nummer qui n'est pas
//  l'une des sept, un autre monde que le staging, et la PRODUCTION : la ref de
//  production est refusée franchement, avant toute lecture.
//
//  TROIS MODES.
//    node scripts/v10/balayage/lauf3-namen-formen.mjs
//        LE PLAN. Rien n'est écrit. Il imprime chaque clef, chaque champ,
//        l'avant et l'après, et compte les occurrences.
//    node scripts/v10/balayage/lauf3-namen-formen.mjs --anwenden
//        ÉCRIT SUR LE STAGING SEULEMENT. Chaque clef remplacée est d'abord
//        copiée sous `backup:lauf3-namen-formen:<clef>:<ts>`. Le passage est
//        IDEMPOTENT : rejoué, il ne trouve plus rien et n'écrit rien.
//    node scripts/v10/balayage/lauf3-namen-formen.mjs --zurueck <ts>
//        LE RETOUR. Il remet chaque clef de cette empreinte à sa valeur
//        d'avant, et ne touche aucune clef que cette empreinte ne nomme pas.
//
//  LE JETON NE S'IMPRIME JAMAIS, comme partout dans ce dossier.
// ============================================================
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { sql, refs } from "./sql-mondes.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const REPO = join(ici, "..", "..", "..");
const APP_STATE = "public.app_state";
export const PRAEFIX = "backup:lauf3-namen-formen";

// ------------------------------------------------------------
//  1. LA TABLE DES FORMES, LUE DANS LE SOL ET JAMAIS RECOPIÉE À LA MAIN
// ------------------------------------------------------------
/** Les quinze noms et les sept A-Nummern, dans leurs deux formes, déduits du
 *  sol du monde ([[lire-la-forme-chez-son-producteur]]) : l'ancienne forme d'un
 *  nom est `nr` suivi du nom, celle d'une A-Nummer est « A-VT2609-900n ».
 *  @param {object} sol  le contenu de `src/__tests__/vt2609/welt/datensatz.json`
 *  @returns {{von:string,nach:string,art:string,wer:string}[]} */
export function formenTabelle(sol) {
  const out = [];
  for (const m of sol.mitarbeiter || []) {
    // Le sol écrit le code sous `code` (et `testRolle`) ; le générateur le
    // nomme `nr`. On lit les trois, chez leur producteur, plutôt que d'en
    // deviner un seul et de rendre une table vide en silence.
    const nr = m.code || m.testRolle || m.nr;
    if (!nr || !m.name) continue;
    out.push({ von: `${nr} ${m.name}`, nach: m.name, art: "name", wer: m.id });
  }
  for (const b of sol.baustellen || []) {
    if (!b.anr) continue;
    const n = String(b.anr).replace(/^A900100/, "");
    out.push({ von: `A-VT2609-900${n}`, nach: b.anr, art: "anr", wer: b.key });
  }
  // Une table qui ne remplace rien serait un outil qui ne fait rien en
  // silence : on le dit tout de suite.
  if (!out.length) throw new Error("la table des formes est vide : le sol ne porte ni nr ni anr");
  return out;
}

export const SOL = () => JSON.parse(readFileSync(join(REPO, "src/__tests__/vt2609/welt/datensatz.json"), "utf8"));

// ------------------------------------------------------------
//  2. LES CLEFS QUE L'ON TOUCHE — UNE LISTE BLANCHE, PAS UNE LISTE NOIRE
// ------------------------------------------------------------
//  Une liste noire laisse passer la clef qu'on n'a pas prévue ; une liste
//  blanche refuse ce qu'on n'a pas nommé. Le RÉCIT et les SAUVEGARDES ne sont
//  donc pas « exclus » : ils ne sont simplement jamais nommés ici.
export const ERLAUBTE_SCHLUESSEL = Object.freeze([
  { muster: /^app:stammdaten$/, wozu: "les quinze fiches : l'identité" },
  { muster: /^plan:week:/, wozu: "les cellules de plan, passées et futures : la paie y retrouve l'homme par son nom" },
  { muster: /^plan:praesenz:/, wozu: "la présence de la semaine, écrite par nom" },
  { muster: /^state:projekte$/, wozu: "les Projekte : l'A-Nummer de l'affaire" },
  { muster: /^state:dokumente$/, wozu: "les Kästen et les documents : l'A-Nummer" },
  { muster: /^state:ln$/, wozu: "les Leistungsnachweise : l'A-Nummer et l'homme" },
  { muster: /^state:lnanfragen$/, wozu: "les demandes de LN" },
  { muster: /^state:rechnreg$/, wozu: "le registre des Rechnungen : l'A-Nummer" },
  { muster: /^state:finanzen$/, wozu: "les finances par affaire : l'A-Nummer" },
  { muster: /^state:anwesen$/, wozu: "la présence, écrite par nom" },
  { muster: /^state:material$/, wozu: "les sorties de Material, au nom du destinataire" },
  { muster: /^state:fuelreq$/, wozu: "les Kraftstoff-Anfragen, au nom du demandeur" },
  { muster: /^state:tankbelegzuordnung$/, wozu: "les Tankbelege, au nom et à l'A-Nummer" },
  { muster: /^state:fuhrpark$/, wozu: "le parc, au nom du conducteur" },
  { muster: /^state:unterkunft$/, wozu: "les logements, au nom de l'occupant" },
  { muster: /^state:unterkunft_entscheidungen$/, wozu: "les décisions d'Unterkunft, au nom" },
  { muster: /^state:fahrgemeinschaften$/, wozu: "les Fahrgemeinschaften, au nom" },
  { muster: /^state:fahrgemeinschaft_vorschlaege$/, wozu: "les propositions de FG, au nom" },
  { muster: /^state:fahrgemeinschaft_probleme$/, wozu: "les problèmes de FG, au nom" },
  { muster: /^state:fahrgemeinschaft_papierkorb$/, wozu: "la corbeille des FG, au nom" },
  { muster: /^state:antraege$/, wozu: "les Anträge, au nom du demandeur" },
  { muster: /^state:sonstige_antraege$/, wozu: "les Anträge Sonstiges, au nom" },
  { muster: /^state:planungsfaelle$/, wozu: "les cas de planification, au nom" },
  { muster: /^state:lohnklaerung$/, wozu: "les Klärungen du Lohn, au nom" },
  { muster: /^state:lnklaerung$/, wozu: "les Klärungen du LN, au nom" },
  { muster: /^state:lohnfreigabe$/, wozu: "la Freigabe du Lohn, au nom" },
  { muster: /^state:lohnexporte$/, wozu: "les exports du Lohn, au nom" },
  { muster: /^state:bueroabschluss$/, wozu: "la clôture du bureau, au nom" },
  { muster: /^state:monatsabschluss$/, wozu: "la clôture du mois, au nom" },
  { muster: /^state:dokumentationen$/, wozu: "les Dokumentationen, au nom" },
  { muster: /^state:psaq$/, wozu: "la file PSA, au nom" },
  { muster: /^state:warueck$/, wozu: "les retours de Warnmittel, au nom" },
  { muster: /^state:sakrakanal$/, wozu: "le canal Sakra, au nom" },
  { muster: /^state:verwaltung$/, wozu: "les positions de la Verwaltung, au nom" },
]);

/** LE RÉCIT ET LES SAUVEGARDES, nommés POUR MÉMOIRE : cet outil ne les touche
 *  pas, et c'est un choix, pas un oubli. Lire le motif en tête de fichier. */
//  Les clefs du journal sont celles que leur PRODUCTEUR nomme, src/lib/verlauf.js
//  (`EVENTLOG_KEY`, `EVENTLOG_ARCHIV_KEY`, `EVENTLOG_ARCHIV_TAG_PRAEFIX`,
//  `EVENTLOG_ARCHIV_STAND_KEY`) : depuis la clause 480 l'archive se découpe en
//  tranches par jour, et une liste qui ne connaîtrait que les deux anciennes
//  clefs se lirait comme un oubli. Elles ne sont de toute façon pas dans la
//  liste blanche ci-dessus, donc jamais touchées ; ce qui se joue ici est
//  l'HONNÊTETÉ de ce que l'outil déclare ne pas toucher.
export const ERZAEHLUNG_UNBERUEHRT = Object.freeze([
  "backup:*", "state:eventlog", "state:eventlog_archiv",
  "state:eventlog_archiv_tag_*", "state:eventlog_archiv_stand",
  "state:notifv2", "state:msgs", "chat:konv:*",
]);

/** La clef est-elle de celles que l'on touche ? */
export const schluesselErlaubt = (key) => ERLAUBTE_SCHLUESSEL.some((x) => x.muster.test(String(key)));

// ------------------------------------------------------------
//  3. LE CŒUR, PUR : CE QUI CHANGERAIT, ET RIEN D'AUTRE
// ------------------------------------------------------------
/** Le plan d'une seule clef. Fonction PURE : aucune base, aucune horloge.
 *  Rend `null` quand rien ne change — c'est ce qui rend le passage idempotent.
 *  @param {string} key
 *  @param {string} text   la valeur, telle que `app_state.value` la porte
 *  @param {{von:string,nach:string,art:string,wer:string}[]} tabelle */
export function planFuerSchluessel(key, text, tabelle) {
  if (!schluesselErlaubt(key)) return null;
  const roh = String(text == null ? "" : text);
  let neu = roh;
  const ersetzungen = [];
  for (const f of tabelle) {
    // Un compte franc : on ne devine pas, on découpe sur la forme exacte.
    const stuecke = neu.split(f.von);
    if (stuecke.length === 1) continue;
    ersetzungen.push({ ...f, anzahl: stuecke.length - 1 });
    neu = stuecke.join(f.nach);
  }
  if (!ersetzungen.length) return null;
  return { key, vorher: roh, nachher: neu, ersetzungen,
    laenge: { vorher: roh.length, nachher: neu.length } };
}

/** Le plan complet, sur une liste de clefs déjà lues. Fonction PURE. */
export function planBauen(eintraege, tabelle) {
  const plan = [];
  for (const e of eintraege) {
    const p = planFuerSchluessel(e.key, e.value, tabelle);
    if (p) plan.push(p);
  }
  return plan;
}

/** Un extrait qui MONTRE le remplacement : les quarante signes autour de la
 *  première occurrence, avant et après. Sans cela « 133 occurrences » ne dit
 *  pas ce qui a été touché. */
export function auszug(p, f) {
  const i = p.vorher.indexOf(f.von);
  if (i < 0) return null;
  const a = Math.max(0, i - 40), b = Math.min(p.vorher.length, i + f.von.length + 40);
  return { vorher: p.vorher.slice(a, b), nachher: p.vorher.slice(a, i) + f.nach + p.vorher.slice(i + f.von.length, b) };
}

// ------------------------------------------------------------
//  4. LA PORTE : STAGING SEULEMENT, PRODUCTION REFUSÉE
// ------------------------------------------------------------
const sqlText = (s) => `'${String(s).replace(/'/g, "''")}'`;

/** La production est refusée AVANT toute lecture, et le motif est nommé.
 *  Une garde s'écrit comme le processus : on ne compare pas un nom de monde,
 *  on compare la REF, parce que c'est la ref qui décide où la requête part. */
export function portePruefen(env, R = refs) {
  if (env !== "staging") throw new Error(`cet outil n'écrit que sur le staging ; monde demandé : « ${env} »`);
  if (!R.staging) throw new Error("la ref du staging est inconnue : .env doit porter VITE_SUPABASE_URL_STAGING");
  if (R.produktion && R.staging === R.produktion)
    throw new Error("la ref du staging et celle de la production sont la MÊME : refus, rien ne part");
  return R.staging;
}

const lesen = (liste) => sql("staging",
  `select key, value::text as value from ${APP_STATE} where ${liste.map((k) => `key = ${sqlText(k)}`).join(" or ")}`);

async function schluesselListe() {
  const r = await sql("staging", `select key from ${APP_STATE} order by key`);
  return r.map((x) => x.key).filter(schluesselErlaubt);
}

// ------------------------------------------------------------
//  5. LES TROIS MODES
// ------------------------------------------------------------
const arg = (nom) => { const i = process.argv.indexOf(nom); return i > 0 ? (process.argv[i + 1] || true) : null; };

async function main() {
  const anwenden = process.argv.includes("--anwenden");
  const zurueck = arg("--zurueck");
  portePruefen("staging");

  if (zurueck && zurueck !== true) {
    const lignes = await sql("staging",
      `select key from ${APP_STATE} where key like ${sqlText(`${PRAEFIX}:%:${zurueck}`)} order by key`);
    if (!lignes.length) { console.log(`aucune sauvegarde à l'empreinte « ${zurueck} » : rien à remettre`); return; }
    console.log(`RETOUR à l'empreinte « ${zurueck} » — ${lignes.length} clef(s) :`);
    for (const l of lignes) {
      const ziel = String(l.key).slice(`${PRAEFIX}:`.length, -(`:${zurueck}`).length);
      console.log(`  ${ziel}`);
      if (anwenden) await sql("staging",
        `update ${APP_STATE} a set value = b.value from ${APP_STATE} b where a.key = ${sqlText(ziel)} and b.key = ${sqlText(l.key)}`);
    }
    console.log(anwenden ? "REMIS." : "PLAN seulement — ajouter --anwenden pour remettre.");
    return;
  }

  const tabelle = formenTabelle(SOL());
  console.log(`LA TABLE DES FORMES — ${tabelle.filter((x) => x.art === "name").length} noms, ${tabelle.filter((x) => x.art === "anr").length} A-Nummern :`);
  for (const f of tabelle) console.log(`  ${f.art.padEnd(5)} ${f.wer.padEnd(5)} « ${f.von} » → « ${f.nach} »`);
  console.log("");
  console.log(`LE RÉCIT ET LES SAUVEGARDES NE SONT PAS TOUCHÉS : ${ERZAEHLUNG_UNBERUEHRT.join(", ")}`);
  console.log("");

  const clefs = await schluesselListe();
  const eintraege = clefs.length ? await lesen(clefs) : [];
  const plan = planBauen(eintraege, tabelle);
  if (!plan.length) {
    console.log("RIEN À FAIRE : aucune clef permise ne porte encore une ancienne forme (le passage est idempotent).");
    return;
  }
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  let total = 0;
  for (const p of plan) {
    const n = p.ersetzungen.reduce((s, f) => s + f.anzahl, 0);
    total += n;
    console.log(`${p.key} — ${n} occurrence(s), ${p.laenge.vorher} → ${p.laenge.nachher} signes`);
    for (const f of p.ersetzungen) {
      console.log(`  ${f.art} ${f.wer} : « ${f.von} » → « ${f.nach} » ×${f.anzahl}`);
      const a = auszug(p, f);
      if (a) { console.log(`      avant  …${a.vorher}…`); console.log(`      après  …${a.nachher}…`); }
    }
    if (anwenden) {
      await sql("staging", `insert into ${APP_STATE} (key, value) select ${sqlText(`${PRAEFIX}:${p.key}:${ts}`)}, value from ${APP_STATE} where key = ${sqlText(p.key)} on conflict (key) do nothing`);
      await sql("staging", `update ${APP_STATE} set value = ${sqlText(p.nachher)} where key = ${sqlText(p.key)}`);
    }
  }
  console.log("");
  console.log(`${plan.length} clef(s), ${total} occurrence(s).`);
  if (anwenden) {
    console.log(`ÉCRIT sur le STAGING. Sauvegardes sous « ${PRAEFIX}:<clef>:${ts} ».`);
    console.log(`Retour : node scripts/v10/balayage/lauf3-namen-formen.mjs --zurueck ${ts} --anwenden`);
  } else {
    console.log("PLAN seulement — RIEN N'A ÉTÉ ÉCRIT. Ajouter --anwenden.");
  }
}

// Importé par un banc, ce fichier n'exécute rien.
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => { console.error(String(e && e.message ? e.message : e)); process.exit(1); });
}
