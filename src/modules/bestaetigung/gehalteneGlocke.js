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
// ============================================================
import { zuweisungStatusNotif } from "../notifications/ereignisse.js";
import { gehalteneSchicht } from "./kollisionGehalten.js";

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
