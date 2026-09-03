// ============================================================
//  LES DEUX INTERRUPTEURS DU MASTER — Wortlaut 41/41bis/42 (Bloc 6).
//
//  1) DÉMO GLOBALE (42) : « seul le master peut le faire..tout ceux qui
//     se connectent est automatiquement dans une version demo..online
//     pour tous ceux qui interagissent ». Au branchement : photographie
//     du monde réel dans l'espace demo:, drapeau global — chaque
//     navigateur bascule tout seul (temps réel + boot). Au débranchement,
//     chacun retrouve le réel INTACT.
//
//  2) SORTIE D'USINE (41/41bis) : « l'app doit être comme sortie d'usine..
//     sans toucher les bases de données de chaque Abteilung ; Mitarbeiter,
//     fonctions etc..tu ne supprimeras pas les invitations et les
//     personnes connectées ». Sauvegarde COMPLÈTE d'abord, puis :
//     la CONFIGURATION reste, les SAISIES d'exploitation partent.
// ============================================================
import { sGet, sSet, setGlobalDemo, istGlobalDemo } from "../../lib/storage.js";
// R25 (03.09) : la clé photo d'un accès Disposition — la règle vit dans
// roles.js, on ne la ré-écrit pas ici.
import { dpAvatarId } from "../../lib/roles.js";
import { BACKUP_KEYS, sammleBackup, sicherungAblegen, WERKSRESET_BACKUP_KEY } from "../../lib/backup.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";

export const GLOBAL_DEMO_KEY = "app:demoglobal"; // hors préfixe — le drapeau vit dans le réel
// R26 ⒟⒡ (02.09) : la clef vit désormais dans lib/backup.js, où vivent les
// chemins de retour — ici on la ré-exporte pour les lecteurs existants.
export { WERKSRESET_BACKUP_KEY };

const nurMaster = (rolle) => {
  if (rolle !== "master") throw new Error("Nur der Administrator (Master) darf das.");
};

/** L'état du drapeau — lu par App au boot et par le temps réel. */
export async function globalDemoStatus() {
  const f = await sGet(GLOBAL_DEMO_KEY, null);
  return f && f.aktiv ? f : { aktiv: false };
}

/** BRANCHER la démo globale : photographie du réel → espace demo:, drapeau
 *  levé. Tout le monde bascule (boot + temps réel). Master seul. */
export async function globalDemoAktivieren(akteur, rolle) {
  nurMaster(rolle);
  // ============================================================
  //  R25 (03.09.2026, agents) — RALLUMER DEUX FOIS ÉCRIVAIT DANS LA COPIE.
  //  MESURE : le master clique « Demo einschalten », l'écran ne répond pas
  //  assez vite (DiagnoseView n'a qu'un `busy` local, pas de verrou partagé),
  //  il reclique. Au second clic le drapeau LOCAL vaut déjà `true` à l'entrée,
  //  et deux choses partaient du mauvais côté du mur :
  //   · `logEreignis` atterrissait dans `demo:state:eventlog` — le journal
  //     RÉEL ne portait qu'un branchement sur deux, alors qu'allumer la démo
  //     est une décision réelle (banc szenario.27c, A8) ;
  //   · la photographie se lisait ELLE-MÊME — `sGet("state:msgs")` rendait
  //     `demo:state:msgs`, que `demoRaumLeeren` venait de vider : le second
  //     clic EFFAÇAIT le monde parallèle au lieu de le refaire.
  //  La promesse écrite juste en dessous (« photographier AVANT de lever le
  //  drapeau, les clés sont encore réelles ») est donc tenue même quand le
  //  drapeau est déjà levé : on le baisse d'abord. Et si la photographie
  //  échoue, il retrouve sa valeur d'avant — jamais une page qui se croit
  //  réelle pendant que le drapeau SERVEUR dit « démo » (c'est le défaut A7,
  //  refermé plus bas dans `globalDemoDeaktivieren`).
  // ============================================================
  // 03.09.2026 — WILFRID TRANCHE (Q2). Le second clic NE REFAIT RIEN tant que
  // le drapeau DURABLE dit deja « aktiv » : la demo en cours continue, ce qui a
  // ete saisi dedans survit, et une seule trace part au journal reel. Le
  // drapeau lu est celui du SERVEUR, pas le local : c est lui qui dit ce que
  // voient les autres. Le geste devient idempotent — recliquer sur un ecran qui
  // n a pas encore repondu ne detruit plus le monde parallele.
  const durable = await globalDemoStatus();
  if (durable && durable.aktiv) return { kopiert: 0, schonAktiv: true, seit: durable.ts || null };
  const warSchonDemo = istGlobalDemo();
  setGlobalDemo(false);
  try {
    return await demoWeltFotografieren(akteur);
  } catch (e) {
    setGlobalDemo(warSchonDemo);
    throw e;
  }
}

/** La photographie elle-même, drapeau LOCAL baissé : tout `sGet` ci-dessous
 *  lit donc le monde RÉEL, tout `sSet("demo:"+k)` écrit la copie. */
async function demoWeltFotografieren(akteur) {
  // Photographier AVANT de lever le drapeau (les clés sont encore réelles).
  // AUDIT 06.08 (JOSAN-P1-019) — c'était `STATE_KEYS`, la portée du RESET, pas
  // celle d'une photographie complète. Quinze magasins n'étaient donc jamais
  // copiés : Projekte, Nachträge, Kundenkataloge, Unterkunft, Fahrgemeinschaft,
  // Monatsabschluss, Datencenter, Büro, Nachweis, LN-Anfragen/Klärungen…
  // Le master allumait la Démo globale et ces modules s'ouvraient VIDES —
  // aucun projet, aucun logement, aucun trajet, les mois clos redevenus
  // ouverts. Or le n°68 exige que la démo tourne « comme en conditions
  // NORMALES, tous les modules, tous les circuits ».
  // Même défaut que JOSAN-P1-009, de l'autre côté : deux listes qui devaient
  // s'accorder. `BACKUP_KEYS` est celle qui dit « tout ».
  // R25 (02.09, agents) : un magasin ABSENT du réel gardait les données de la
  // démo précédente, et une semaine créée en démo survivait en orpheline. Le
  // monde parallèle repart de zéro AVANT d'être re-photographié.
  await demoRaumLeeren();
  const kopien = [];
  for (const k of BACKUP_KEYS) {
    const v = await sGet(k, null);
    await sSet("demo:" + k, v);
    if (v != null) kopien.push(k);
  }
  const sd = await sGet("app:stammdaten", null);
  await sSet("demo:app:stammdaten", sd);
  const idx = await sGet("plan:index", null);
  await sSet("demo:plan:index", idx);
  for (const tag of Array.isArray(idx) ? idx : [])
    await sSet("demo:plan:week:" + tag, await sGet("plan:week:" + tag, null));
  // Bloc 27c (audit 06.08) : « le site doit fonctionner comme si c'était
  // normal ». Sans ces trois familles, la démo globale s'ouvrait AMPUTÉE —
  // conversations vides, pièces jointes (LN, Tankbelege, photos de chantier)
  // impossibles à ouvrir, avatars disparus. Mêmes index incrémentaux que le
  // backup (il n'existe pas d'API de listage de clés).
  let kopierteDateien = 0;
  for (const konvId of (await sGet("state:chatindex", [])) || []) {
    const v = await sGet("chat:konv:" + konvId, null);
    if (v != null) { await sSet("demo:chat:konv:" + konvId, v); kopierteDateien++; }
  }
  for (const fileId of (await sGet("state:fileindex", [])) || []) {
    const v = await sGet("file:" + fileId, null);
    if (v != null) { await sSet("demo:file:" + fileId, v); kopierteDateien++; }
  }
  for (const m of ((sd && sd.mitarbeiter) || [])) {
    const v = await sGet("foto:" + m.id, null);
    if (v != null) { await sSet("demo:foto:" + m.id, v); kopierteDateien++; }
  }
  // R25 (03.09.2026, agents) — LA MOITIÉ DES AVATARS RESTAIENT DEHORS.
  //  Deux familles vivent sous `foto:` : celle des Mitarbeiter (`foto:<ma.id>`,
  //  au-dessus) et celle des accès Disposition (`foto:` + `dpAvatarId(email)`,
  //  qui rend `d:<email>` — App.jsx, KontoView). Seule la première était
  //  photographiée : le master allumait la démo pour montrer l'app, et TOUTE la
  //  Disposition perdait sa vignette (messagerie, Showroom, Schwarzes Brett),
  //  alors que le n°68 exige que la démo tourne « comme en conditions
  //  NORMALES ». L'index de ces accès est `state:dispoprofiles` : l'écran
  //  Disposition y inscrit chaque accès dès l'entrée (roles.js
  //  `dispoEintragFaellig`, « l'ABSENCE de fiche s'écrit dans tous les cas »),
  //  et la photo ne se téléverse que depuis KontoView, donc après cette
  //  inscription — il n'existe pas d'avatar Dispo hors de cet index.
  for (const em of Object.keys((await sGet("state:dispoprofiles", {})) || {})) {
    const k = "foto:" + dpAvatarId(em);
    const v = await sGet(k, null);
    if (v != null) { await sSet("demo:" + k, v); kopierteDateien++; }
  }
  await logEreignis({ domaene: "system", aktion: "demo_global_an", akteur,
    details: { kopiert: kopien.length, dateien: kopierteDateien } });
  await sSet(GLOBAL_DEMO_KEY, { aktiv: true, von: akteur, ts: new Date().toISOString() });
  setGlobalDemo(true);
  try { queryClient.invalidateQueries(); } catch { /* hors app */ }
  return { kopiert: kopien.length };
}

/** DÉBRANCHER : le drapeau tombe, chacun retrouve le réel intact. L'espace
 *  demo: reste en place (le prochain branchement le re-photographie). */
export async function globalDemoDeaktivieren(akteur, rolle) {
  nurMaster(rolle);
  // ============================================================
  //  R25 A7 (03.09.2026, agents) — L'ORDRE ÉTAIT L'INVERSE, ET L'ASYMÉTRIE
  //  ÉTAIT LE DÉFAUT. `setGlobalDemo(false)` passait AVANT l'écriture durable,
  //  sans `try`/`catch`. Si cette écriture jette — hors ligne, session morte
  //  (n°339), collision (n°428) — la page repassait dans le monde RÉEL alors
  //  que le drapeau SERVEUR disait encore « démo » : ce navigateur écrivait en
  //  production ce que tous les autres écrivaient dans la copie. L'activation,
  //  elle, échouait déjà dans le bon sens (le drapeau local ne se lève qu'après
  //  l'écriture).
  //  L'ancien commentaire (« d'abord local — l'écriture du drapeau vise le
  //  RÉEL ») visait juste mais n'était pas nécessaire : `app:demoglobal` ne
  //  fait partie d'AUCUN préfixe basculé (storage.js, `inDemoWelt`) — le
  //  drapeau vit dans le réel quel que soit l'état de la page, et le banc
  //  R25 le mesure (« le drapeau ne prend pas le préfixe »). L'écriture
  //  durable passe donc d'abord : tant qu'elle n'a pas abouti, cette page
  //  reste du même côté du mur que ce que le serveur raconte aux autres.
  // ============================================================
  await sSet(GLOBAL_DEMO_KEY, { aktiv: false, von: akteur, ts: new Date().toISOString() });
  setGlobalDemo(false);
  await logEreignis({ domaene: "system", aktion: "demo_global_aus", akteur });
  try { queryClient.invalidateQueries(); } catch { /* hors app */ }
  return true;
}

// ============================================================
//  SORTIE D'USINE — la stratégie par magasin (41bis) :
//  · GARDER   : la configuration / les bases de référence
//  · VIDER    : les saisies d'exploitation et protocoles de test
//  · MIXTE    : garder la config DANS le magasin, vider ses opérations
// ============================================================
export const KOMPLETT_LEEREN = [
  "state:conf", "state:conf2", "state:warueck", "state:erinner", "state:wa",
  "state:ln", "state:ist", "state:anwesen", "state:psaq", "state:hinweise",
  "state:msgs", "state:dispomsgs", "state:antraege", "state:lohn",
  "state:lohnabschluss", "state:abschluss", "state:finanzen", "state:fuelwk",
  "state:rechnreg", "state:brett", "state:brettack", "state:showroom",
  // AUDIT 06.08 (JOSAN-P1-020) — `state:brett` est le magasin LEGACY des
  // annonces ; App.jsx:500 le migre vers `state:anschlaege` à CHAQUE boot.
  // La sortie d'usine vidait donc un magasin déjà vide et laissait le magasin
  // VIVANT intact : au premier vrai jour d'exploitation, chaque Mitarbeiter
  // retrouvait les annonces de test au tableau d'affichage. Le n°41 demande
  // « tout est neuf, aucune entrée… tout ce que j'ai mis fictivement pour
  // tester doit être geloscht ».
  "state:anschlaege", "state:anschlag_lesungen",
  "state:notifv2", "state:notifstatus", "state:eventlog", "state:eventlog_archiv", "state:planungsfaelle",
  "state:durchfuehrung", "state:elkontrolle", "state:sakrakanal", "state:chatindex",
  "state:baustellenfotos", "state:rechnungzuordnung", "state:tankbelegzuordnung",
  "state:dateien_status", "state:datencenter", "state:notation",
  "state:lnklaerung", "state:buero", "state:nachweis",
  "state:fahrgemeinschaft", "state:baustelle_delete_audit",
  // ============================================================
  //  EXTENSION 08.08 — « efface tout les données de test dans tous les
  //  modules ». L'audit de la veille avait confronté la portée du reset aux
  //  60 clés RÉELLES de la production : neuf magasins y survivaient, dont
  //  cinq qui ne sont pas de la référence mais de l'ACTIVITÉ. On repartait
  //  d'usine avec les projets, les avances, les clarifications de paie et
  //  les disponibilités de la recette encore en place.
  //
  //  S'y ajoutent ici les clés SŒURS des modules récents (Unterkunft,
  //  Fahrgemeinschaft, Statistik, LN, Abschluss) : elles n'existent pas
  //  encore en production, mais le jour où ces modules serviront, le reset
  //  les aurait oubliées exactement de la même façon. On ferme le défaut
  //  avant qu'il ne se produise, pas après.
  //
  //  RÈGLE DE PARTAGE, la même partout : ce qui se PARAMÈTRE reste
  //  (`*_regeln`, `*konfig`, `kundenkataloge`, `dispoprofiles`, `qualis`,
  //  `lohnkonfig`), ce qui se SAISIT part.
  // ============================================================
  "state:projekte", "state:nachtraege",          // les catalogues clients RESTENT
  "state:sonstige_antraege", "state:lohnklaerung", "state:verf",
  "state:lnanfragen", "state:monatsabschluss", "state:bueroabschluss",
  "state:unterkunft_zuordnungen", "state:unterkunft_vertraege",
  "state:unterkunft_zahlungen",                  // `unterkunft_regeln` RESTE
  "state:fahrgemeinschaft_vorschlaege", "state:fahrgemeinschaften",
  "state:fahrgemeinschaft_probleme",             // `fahrgemeinschaft_regeln` RESTE
  "state:statistik_entscheidungen",              // `statistik_wirtschaftregeln` RESTE
  "state:fileindex",                             // les blobs file: partent avec (§2bis)
];

// Les magasins qui sont des TABLEAUX. Rendre `{}` à un lecteur qui fait
// `.filter` ne donne pas « aucune donnée » mais un écran blanc : la forme
// vide de chaque magasin est celle que son repository lit par défaut.
const LEER_LISTE = new Set([
  "state:msgs", "state:dispomsgs", "state:antraege", "state:lohn",
  "state:brett", "state:showroom", "state:notifv2", "state:eventlog",
  "state:eventlog_archiv",
  "state:planungsfaelle", "state:warueck", "state:buero", "state:chatindex",
  "state:lnklaerung", "state:baustelle_delete_audit",
  "state:projekte", "state:nachtraege", "state:lohnklaerung",
  "state:lnanfragen", "state:fileindex",
]);
// Et ceux dont la forme vide n'est ni `[]` ni `{}`.
const LEER_FORM = {
  // `state:anschlaege` n'est ni un tableau ni un objet nu : le repository le
  // lit avec le défaut `{ items: [] }`. Le vider en `{}` lui rendrait un
  // `items` undefined — une forme que personne n'attend.
  "state:anschlaege": { items: [] },
  "state:sonstige_antraege": { antraege: [], checkins: [] },
};
const LEER_WERT = (k) => (LEER_FORM[k] ? JSON.parse(JSON.stringify(LEER_FORM[k]))
  : LEER_LISTE.has(k) ? [] : {});

/** Vide tout l'espace demo: atteignable — les mêmes chemins que la
 *  photographie (il n'existe pas d'API de listage de clés). Rend le compte. */
export async function demoRaumLeeren() {
  let n = 0;
  const leer = async (k) => { await sSet("demo:" + k, null); n++; };
  for (const konvId of (await sGet("demo:state:chatindex", [])) || []) await leer("chat:konv:" + konvId);
  for (const fileId of (await sGet("demo:state:fileindex", [])) || []) await leer("file:" + fileId);
  const sd = await sGet("demo:app:stammdaten", null);
  for (const m of ((sd && sd.mitarbeiter) || [])) await leer("foto:" + m.id);
  // R25 (03.09) : les avatars des accès Disposition partent par le même
  // chemin que celui qui les a copiés — sinon la photo d'hier survivrait à la
  // remise à zéro de l'espace démo (et à la sortie d'usine, qui appelle ici).
  for (const em of Object.keys((await sGet("demo:state:dispoprofiles", {})) || {}))
    await leer("foto:" + dpAvatarId(em));
  const idx = await sGet("demo:plan:index", []);
  for (const tag of Array.isArray(idx) ? idx : []) await leer("plan:week:" + tag);
  for (const k of BACKUP_KEYS) await leer(k);
  await leer("app:stammdaten"); await leer("plan:index");
  return n;
}

/** LA SORTIE D'USINE. Sauvegarde complète d'abord (réversible), puis le
 *  grand ménage — la configuration reste. Master seul, en monde RÉEL
 *  seulement (jamais pendant la démo globale). */
export async function werksReset(akteur, rolle) {
  nurMaster(rolle);
  const flag = await globalDemoStatus();
  if (flag.aktiv) throw new Error("Erst die globale Demo ausschalten — der Reset gilt der echten Welt.");

  // 1) La sauvegarde COMPLÈTE — l'acte est réversible.
  // R26 ⒜ (02.09) : un second clic photographiait l'app DÉJÀ VIDÉE par-dessus
  // la seule photo récupérable. La plus pleine reste (lib/backup.js).
  const { backup, behalten: backupBehalten } = await sicherungAblegen(WERKSRESET_BACKUP_KEY, await sammleBackup());

  // 2bis) LES PIÈCES JOINTES ET LES CONVERSATIONS — avant de vider les index.
  //  Il n'existe pas d'API de listage de clés : `state:chatindex` et
  //  `state:fileindex` sont le SEUL chemin vers les blobs `chat:konv:*` et
  //  `file:*`. Les vider d'abord (comme le faisait `state:chatindex`) rendait
  //  les blobs inatteignables sans les effacer : les photos de chantier, les
  //  Tankbelege et les pièces jointes LN de la recette restaient en base,
  //  invisibles, à jamais. Ils sont dans la sauvegarde faite juste au-dessus
  //  (backup.js:123-130) — l'acte reste réversible.
  //  Les `foto:` des Mitarbeiter, eux, sont de la donnée de référence : ils
  //  suivent leur fiche et RESTENT.
  //  On ne compte que ce qui EXISTAIT. Un index peut porter des références
  //  orphelines — vu en production le 08.08 : 8 entrées, 6 blobs réels. Compter
  //  les entrées faisait dire au journal « 8 effacés » pour 6 suppressions, et
  //  un journal qui exagère ne sert plus à rien le jour où il faut le croire.
  let geloeschteBlobs = 0;
  for (const konvId of (await sGet("state:chatindex", [])) || []) {
    if ((await sGet("chat:konv:" + konvId, null)) == null) continue;
    await sSet("chat:konv:" + konvId, null); geloeschteBlobs++;
  }
  for (const fileId of (await sGet("state:fileindex", [])) || []) {
    if ((await sGet("file:" + fileId, null)) == null) continue;
    await sSet("file:" + fileId, null); geloeschteBlobs++;
  }

  // 2) Les magasins d'exploitation : vidés.
  for (const k of KOMPLETT_LEEREN) await sSet(k, LEER_WERT(k));

  // 3) Les magasins MIXTES : la configuration reste, les opérations partent.
  const material = await sGet("state:material", {});
  await sSet("state:material", { ...material, bewegungen: [], rueckgaben: [],
    vorschlagEntscheidungen: {}, audit: [] });                    // l'inventaire du Lager RESTE
  const fuhrpark = await sGet("state:fuhrpark", {});
  await sSet("state:fuhrpark", { ...fuhrpark, ereignisse: [], kfzKosten: [],
    zuordnungen: [] });                                           // les véhicules RESTENT
  const verwaltung = await sGet("state:verwaltung", {});
  // Le DROIT à congé se paramètre (anspruch, uebertrag) : il reste. Ce qui a
  // été CONSOMMÉ pendant la recette part — `state:antraege` vient d'être vidé,
  // et `gebuchteAntraege` pointe précisément sur ces Anträge disparus. Garder
  // `genommen` laisserait chaque salarié amputé de jours qu'il n'a pas pris,
  // sans qu'aucun Antrag ne puisse plus expliquer le chiffre.
  const urlaubKonto = {};
  for (const [maId, k] of Object.entries(verwaltung.urlaubKonto || {}))
    urlaubKonto[maId] = (k && typeof k === "object" && !Array.isArray(k))
      ? { ...k, genommen: 0, gebuchteAntraege: {} }
      : k;   // forme inattendue (ancien format) : on n'y touche pas
  await sSet("state:verwaltung", { ...verwaltung, kostenPositionen: [],
    schulungen: [], medizinischZugriffe: [],
    psaBestellungen: [],      // les commandes PSA de test — le CATALOGUE psaArtikel RESTE
    urlaubFreigaben: {},      // clés = antragId, tous supprimés ci-dessus
    urlaubKonto });                                               // Dokumente/Typen/Anspruch RESTENT
  const statistik = await sGet("state:statistik", {});
  await sSet("state:statistik", { ...statistik, eigeneKosten: [], zuordnungen: {} }); // le Kostenmodell RESTE
  const fuelreq = await sGet("state:fuelreq", {});
  await sSet("state:fuelreq", { ...fuelreq, anfragen: [], transaktionen: [],
    belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [],
    lohnabzuege: [], belegverluste: [] });
  const unterkunft = await sGet("state:unterkunft", {});
  await sSet("state:unterkunft", { unterkuenfte: ((unterkunft.unterkuenfte) || [])
    .map((u) => ({ ...u, belegungen: [], zahlungen: [] })) });    // les logements RESTENT
  const koord = await sGet("state:koordination", {});
  await sSet("state:koordination", { ...koord, todos: [], ziele: [] });

  // 4) Le PLAN : toutes les semaines de test partent.
  const idx = await sGet("plan:index", []);
  for (const tag of Array.isArray(idx) ? idx : []) await sSet("plan:week:" + tag, null);
  await sSet("plan:index", []);

  // 4bis) Q44 (Wilfrid, 02.09) : « tout ce que j'ai mis fictivement pour tester
  //  doit être effacé » (Wortlaut 41) — le monde démo part avec.
  const demoGeleert = await demoRaumLeeren();

  // 5) L'acte fondateur du nouveau journal — la seule entrée qui reste.
  await logEreignis({ domaene: "system", aktion: "werksreset", akteur,
    details: { backup: WERKSRESET_BACKUP_KEY, backupAm: backup.erstelltAm, backupBehalten, bereiche: KOMPLETT_LEEREN.length + 8,
      blobs: geloeschteBlobs, demo: demoGeleert } });
  try { queryClient.invalidateQueries(); } catch { /* hors app */ }
  return { backup: WERKSRESET_BACKUP_KEY };
}
