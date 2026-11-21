// ============================================================
//  M8.planung · nuit 21.11.2026 · lot n°96 — LA RÉPONSE GARDÉE SONNE CHEZ L'EINSATZPLANUNG.
//
//  Un Mitarbeiter répond à deux Schichten dans un tunnel, même onglet. La 2e réponse lève « Kollision
//  (veraltet): state:conf2 » à `kv.antwort` (lib/storage.js, garde n°428) APRÈS avoir gardé la saisie dans la
//  file (grund « kollision ») : elle part au retour du réseau. Mais la cloche vers la Disposition
//  (`zuweisungStatusNotif`, « <Name> hat bestätigt / abgesagt ») venait après cette ligne dans la façade : elle
//  ne partait jamais, et le rejeu de la file n'émet aucune cloche. Un REFUS gardé n'était sonné à personne.
//
//  Ici : quand `kv.antwort` lève et que la réponse est GARDÉE (`gehalteneSchicht`, kollisionGehalten.js — le
//  même juge que l'écran du n°72), la cloche part quand même :
//   · MÊME fabricant (`zuweisungStatusNotif`), MÊMES champs que la façade (repository.js, `antwort`) → MÊME id
//     `zuweisung-status:<maId>:<tag>:<schichtKey>:<status>` : jamais de seconde ligne pour la même réponse ;
//   · elle porte l'instant de la réponse gardée (`seit`, règle de la nuit) : le même refus redonné après
//     lecture repart NON LU ;
//   · UNE émission par geste : la file sérielle rejoue le geste après une Kollision (mitWiederholung), chaque
//     essai repasse ici avec le même `gesteTs` — seul le premier émet ;
//   · en TÂCHE DE FOND : le geste n'attend pas la cloche, et une cloche qui échoue ne change rien à ce que le
//     geste rend (l'erreur de la porte est relevée telle quelle par l'appelant).
//  Hors ligne, la cloche attend comme celle de la 1re réponse (file du magasin, ou warteschlange.js sur le
//  chemin TABLES) et part au retour du réseau.
//
//  LIMITE, dite en clair : la cloche part avec la réponse GARDÉE, pas avec la réponse ÉCRITE. Si, au rejeu, le
//  serveur refuse la saisie (ligne changée entre-temps, saisie garée, droit retiré), la Disposition aura été
//  sonnée pour une réponse que le magasin ne porte pas. C'est déjà vrai aujourd'hui pour la 1re réponse hors
//  ligne (cloche et réponse attendent dans deux files séparées).
//
//  Aucune écriture du magasin, aucun keying : ce module lit la file et émet une cloche.
//
//  LOT n°199 (21.11.2026) — LA CLOCHE « bitte bestätigen » DU MITARBEITER SE SOLDE AUSSI POUR LA RÉPONSE GARDÉE.
//  La façade solde la cloche qui demandait la réponse (`schichtGlockenErledigen`) APRÈS `kv.antwort` : pour la
//  réponse gardée elle n'était jamais atteinte, et la cloche restait ouverte, boutons actifs. Sous la clé
//  `bestaetigung:gehalten_glocke_erledigt_1121` (AUS = aujourd'hui), `gehalteneGlockeErledigen` demande ce solde
//  en tâche de fond, UNE fois par geste (même marque gesteTs). Gardée = hors ligne : le solde tombe faute de
//  réseau, il est retenu sur l'appareil et rejoué au retour du réseau (notifications/repository.js,
//  `schichtSoldeNachholen`, appelé par `glockenNachholen`).
// ============================================================
import { zuweisungStatusNotif } from "../notifications/ereignisse.js";
import { gehalteneSchicht } from "./kollisionGehalten.js";
import { schalterAn } from "../../lib/schalterKarte.js";

export const GEHALTEN_GLOCKE_ERLEDIGT_SCHALTER = "bestaetigung:gehalten_glocke_erledigt_1121";
/** n°199 — seule la valeur « an » allume ; carte illisible : AUS. */
export function gehaltenGlockeErledigtAn() {
  try { return schalterAn(GEHALTEN_GLOCKE_ERLEDIGT_SCHALTER) === true; } catch { return false; }
}

let zuletzt = null;   // `<id>|<gesteTs>` de la dernière cloche émise : les essais rejoués d'un même geste n'émettent pas deux fois

/** Appelée dans le `catch` de `kv.antwort`. Rend true si une cloche est partie. Ne lève jamais, n'attend rien. */
export function gehalteneAntwortMelden(err, args, melde, datumText) {
  try {
    if (!args || !args.status || typeof melde !== "function") return false;
    const schicht = gehalteneSchicht(err, args.tag, args.name, args.maId || null, args.schichtKey, args.status);
    if (!schicht) return false;
    const n = zuweisungStatusNotif({ name: args.name, maId: args.maId || null,
      status: args.status, baustelle: args.baustelle,
      tag: args.tag, datum: datumText ? datumText(args.tag, args.ziel && args.ziel.tag) : "", schichtKey: args.schichtKey, grund: args.grund, ziel: args.ziel || {} });
    const marke = args.gesteTs && n.id ? n.id + "|" + args.gesteTs : null;
    if (marke && marke === zuletzt) return false;
    zuletzt = marke;
    const seit = schicht.ts || args.gesteTs || new Date().toISOString();
    void Promise.resolve().then(() => melde({ ...n, seit })).catch(() => {});
    return true;
  } catch { return false; }
}

let zuletztErledigt = null;   // `<maId>|<schichtKey>|<gesteTs>` du dernier solde demandé : les essais rejoués d'un même geste n'en demandent pas deux

/** n°199 — appelée dans le `catch` de `kv.antwort`, à côté de `gehalteneAntwortMelden`. Sous la clé, pour une
 *  réponse GARDÉE, demande le solde de la cloche « bitte bestätigen » de la Schicht (`erledigen(maId, ziel)`,
 *  la même porte que la façade). Rend true si le solde est demandé. Ne lève jamais, n'attend rien. */
export function gehalteneGlockeErledigen(err, args, erledigen) {
  try {
    if (!gehaltenGlockeErledigtAn()) return false;
    if (!args || !args.status || !args.maId || !args.ziel || typeof erledigen !== "function") return false;
    if (!gehalteneSchicht(err, args.tag, args.name, args.maId, args.schichtKey, args.status)) return false;
    const marke = args.gesteTs ? [args.maId, args.schichtKey, args.gesteTs].join("|") : null;
    if (marke && marke === zuletztErledigt) return false;
    zuletztErledigt = marke;
    const ziel = { weekTag: args.tag, block: args.ziel.bi, tag: args.ziel.tag };
    void Promise.resolve().then(() => erledigen(args.maId, ziel)).catch(() => {});
    return true;
  } catch { return false; }
}

// ============================================================
//  21.11.2026 · M8.planung — « GANZE WOCHE BESTÄTIGEN » GARDÉE SONNE CHEZ L'EINSATZPLANUNG (suite du n°96).
//  La cloche de semaine (`zuweisungStatusNotif`, woche:true, id `zuweisung-status-woche:<maId>:<tag>`) venait après
//  `kv.wocheBestaetigen` : pour une semaine GARDÉE (toutes les Schichten du clic dans la saisie « kollision » en file,
//  même juge que le n°97) elle ne partait jamais. Sous `bestaetigung:gehalten_woche_glocke_1121` (AUS = aujourd'hui) :
//  MÊME fabricant, MÊMES champs, MÊME id que la façade ; `seit` = instant de la saisie gardée ; une émission par geste
//  (les essais rejoués du geste, ~1,3 s, retombent ici : même id dans les 10 s → rien) ; en tâche de fond.
//  LIMITE : comme le n°96, la cloche part avec la saisie GARDÉE, même si elle est garée au rejeu.
// ============================================================
export const GEHALTEN_WOCHE_GLOCKE_SCHALTER = "bestaetigung:gehalten_woche_glocke_1121";
export function gehaltenWocheGlockeAn() {
  try { return schalterAn(GEHALTEN_WOCHE_GLOCKE_SCHALTER) === true; } catch { return false; }
}
const WOCHE_FENSTER_MS = 10000;
let zuletztWoche = { id: null, t: 0 };

/** Appelée dans le `catch` de `kv.wocheBestaetigen`. Rend true si une cloche est partie. Ne lève jamais, n'attend rien. */
export function gehalteneWocheMelden(err, args, melde) {
  try {
    if (!gehaltenWocheGlockeAn()) return false;
    const faellige = (args && Array.isArray(args.faellige)) ? args.faellige : [];
    if (!faellige.length || typeof melde !== "function") return false;
    const gehalten = faellige.map((f) => f && gehalteneSchicht(err, args.tag, f.name || args.name, f.maId || null, f.schichtKey, "bestaetigt"));
    if (!gehalten.every(Boolean)) return false;
    const mitId = faellige.find((f) => f && f.maId);
    const n = zuweisungStatusNotif({ name: args.name, maId: (mitId && mitId.maId) || null,
      woche: true, status: "bestaetigt",
      baustelle: `Ganze Woche · ${args.tag}`, tag: args.tag,
      ziel: { weekTag: args.tag } });
    const jetzt = Date.now();
    const id = n.id || `woche:${args.tag}:${args.name}`;
    if (zuletztWoche.id === id && jetzt - zuletztWoche.t < WOCHE_FENSTER_MS) return false;
    zuletztWoche = { id, t: jetzt };
    const seit = gehalten.map((x) => x && x.ts).filter(Boolean).sort().pop() || new Date().toISOString();
    void Promise.resolve().then(() => melde({ ...n, seit })).catch(() => {});
    return true;
  } catch { return false; }
}
