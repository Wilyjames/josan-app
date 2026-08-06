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
import { sGet, sSet, setGlobalDemo } from "../../lib/storage.js";
import { BACKUP_KEYS, sammleBackup } from "../../lib/backup.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";

export const GLOBAL_DEMO_KEY = "app:demoglobal"; // hors préfixe — le drapeau vit dans le réel
export const WERKSRESET_BACKUP_KEY = "backup:werksreset:latest";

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
  const kopien = [];
  for (const k of BACKUP_KEYS) {
    const v = await sGet(k, null);
    if (v != null) { await sSet("demo:" + k, v); kopien.push(k); }
  }
  const sd = await sGet("app:stammdaten", null);
  if (sd != null) await sSet("demo:app:stammdaten", sd);
  const idx = await sGet("plan:index", null);
  if (idx != null) {
    await sSet("demo:plan:index", idx);
    for (const tag of Array.isArray(idx) ? idx : [])
      await sSet("demo:plan:week:" + tag, await sGet("plan:week:" + tag, null));
  }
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
  setGlobalDemo(false); // d'abord local — l'écriture du drapeau vise le RÉEL
  await sSet(GLOBAL_DEMO_KEY, { aktiv: false, von: akteur, ts: new Date().toISOString() });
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
const KOMPLETT_LEEREN = [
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
];
const LEER_WERT = (k) => (["state:msgs", "state:dispomsgs", "state:antraege", "state:lohn",
  "state:brett", "state:showroom", "state:notifv2", "state:eventlog",
  "state:eventlog_archiv",
  "state:planungsfaelle", "state:warueck", "state:buero", "state:chatindex",
  "state:lnklaerung", "state:baustelle_delete_audit"].includes(k) ? []
  // `state:anschlaege` n'est ni un tableau ni un objet nu : le repository le
  // lit avec le défaut `{ items: [] }`. Le vider en `{}` lui rendrait un
  // `items` undefined — une forme que personne n'attend.
  : (k === "state:anschlaege" ? { items: [] } : {}));

/** LA SORTIE D'USINE. Sauvegarde complète d'abord (réversible), puis le
 *  grand ménage — la configuration reste. Master seul, en monde RÉEL
 *  seulement (jamais pendant la démo globale). */
export async function werksReset(akteur, rolle) {
  nurMaster(rolle);
  const flag = await globalDemoStatus();
  if (flag.aktiv) throw new Error("Erst die globale Demo ausschalten — der Reset gilt der echten Welt.");

  // 1) La sauvegarde COMPLÈTE — l'acte est réversible.
  const backup = await sammleBackup();
  await sSet(WERKSRESET_BACKUP_KEY, backup);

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
  await sSet("state:verwaltung", { ...verwaltung, kostenPositionen: [],
    schulungen: [], medizinischZugriffe: [] });                   // Dokumente/Typen/Urlaubskonten RESTENT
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

  // 5) L'acte fondateur du nouveau journal — la seule entrée qui reste.
  await logEreignis({ domaene: "system", aktion: "werksreset", akteur,
    details: { backup: WERKSRESET_BACKUP_KEY, bereiche: KOMPLETT_LEEREN.length + 8 } });
  try { queryClient.invalidateQueries(); } catch { /* hors app */ }
  return { backup: WERKSRESET_BACKUP_KEY };
}
