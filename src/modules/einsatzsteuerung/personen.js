// ============================================================
//  W1 · 29.09.2026 — QUI REÇOIT LA CLOCHE D'UNE SCHICHT.
//
//  Wortlaut (clause 241) : « attention ce n est que les mitarbeiter qui sont
//  sur abgerechnet als qui doivent recevoir la notification du schicht. En ce
//  moment ce soit les mitarbeiter qui sont a gemeldet als qui recoivent les
//  notifications du systeme et c est falsch. c est les mitarbeiter de
//  abgerechnet als qui recoivent les notification. »
//
//  ------------------------------------------------------------
//  LE DÉFAUT, MESURÉ DANS LE CODE LE 29.09 (et non supposé).
//
//  `zellenEntscheidung` (logic.js) calcule qui prévenir avec ceci :
//
//      const wenDesFeldes = (z) => (f === "abgerechnet"
//        ? personDerZelle(stammdaten, z)                    // ← l'EFFECTIF
//        : personDerZelle(stammdaten, { gemeldet: …, maId: … }));  // ← ISOLÉ
//
//  Pour la colonne « gemeldet », la cellule est volontairement AMPUTÉE de sa
//  colonne « abgerechnet ». L'intention était juste — tracer au Verlauf ce
//  qui change DANS CETTE COLONNE, sans qu'un `abgerechnet` déjà posé réponde
//  à la place. Mais l'appelant (App.jsx) se sert de la MÊME valeur pour deux
//  métiers différents : écrire la ligne du Verlauf, et adresser la cloche.
//
//  Conséquence, sur une ligne qui porte « gemeldet X · abgerechnet Y » —
//  c'est-à-dire exactement la ligne dont parle la clause 241 :
//
//    ① taper un nom dans « gemeldet » (ou corriger X en X2) envoie
//       « Neue Schicht zugewiesen » à X2. Or X2 ne va pas sur ce chantier :
//       c'est Y qui y va, avant comme après. Une cloche à quelqu'un qui n'est
//       pas attendu, et le silence pour celui qui l'est.
//    ② le retrait part vers X, qui n'avait jamais été prévenu.
//
//  Le geste par « abgerechnet », lui, était déjà juste (correction Q01,
//  02.09) : c'est la preuve que la règle existait — elle n'était appliquée
//  que d'un côté. Ce module ne l'invente pas, il la met AU SEUL ENDROIT où
//  les deux côtés la lisent.
//
//  ------------------------------------------------------------
//  CE QUI N'EST PAS ICI, ET POURQUOI.
//
//  La règle « abgerechnet prime sur gemeldet » n'est pas réécrite ici : elle
//  vit dans `effektiveZelle` (lib/woche.js), qui la tient pour `weekEinsaetze`
//  et `teamHatSakra` aussi. La résolution d'un nom vers une fiche n'est pas
//  réécrite non plus : c'est `personDerZelle` (logic.js, U0.1) qui la tient,
//  avec ses quatre degrés de confiance. Ce fichier ASSEMBLE ces deux
//  autorités et n'en recopie aucune — une quatrième copie de la règle serait
//  exactement le défaut qu'on ferme.
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { effektiveZelle } from "../../lib/woche.js"; import { zelleAnders } from "./zwillingAbschluss1223.js";
import { logEreignis } from "../../lib/verlauf.js";
import { personDerZelle } from "./logic.js";
import { austragGrund } from "../../lib/planung/bestaetigteSchichtSchutz.js";   // R9 (19.11) : le motif d une case vidée, sous planung:bestaetigte_schicht_schutz_1119

/** La personne EFFECTIVE d'une cellule de jour, fiche comprise.
 *
 *  Rend :
 *    `name`       — le nom écrit dans la colonne qui prime ("" si la ligne
 *                   ne porte personne ce jour-là)
 *    `maId`       — l'identifiant effectif : `abMaId` si quelqu'un est
 *                   substitué, `maId` sinon ; et si la cellule n'en porte
 *                   aucun (semaine ancienne), celui que le nom désigne —
 *                   mais seulement quand il en désigne UN.
 *    `quelle`     — "abgerechnet" | "gemeldet" | null. D'où vient la
 *                   personne. `"gemeldet"` veut dire « wie gemeldet » : la
 *                   colonne « abgerechnet als » vide est son placeholder,
 *                   pas une absence de personne.
 *    `ma`         — la fiche, ou `null`
 *    `eindeutig`  — la lecture a-t-elle tranché ?
 *    `grund`      — sinon, pourquoi (chaîne DÉJÀ traduite en cinq langues
 *                   par `personDerZelle` : aucun libellé neuf n'entre ici)
 *    `aufloesung` — "id" | "name" | "unbekannt" | "" : comment on a résolu.
 *
 *  Pure : ni réseau, ni KV, ni React. */
export function effektivePerson(pd, sd) {
  const roh = effektiveZelle(pd);
  if (!roh.quelle) {
    return { name: "", maId: "", quelle: null, ma: null,
      eindeutig: true, grund: "", aufloesung: "" };
  }
  // U0.1 : l'autorité de la résolution est `personDerZelle`, pas une copie.
  // Elle choisit elle aussi `abgerechnet` d'abord (NAMENSFELDER) — les deux
  // lectures ne peuvent donc pas diverger.
  const p = personDerZelle(sd, pd) || {};
  return {
    name: roh.name,
    // Quand la cellule porte un identifiant, c'est lui. Quand elle n'en
    // porte pas, `personDerZelle` a pu en trouver un par le nom — et il ne
    // vaut que si le nom ne désigne qu'une personne (`eindeutig`). Poser
    // l'identifiant d'un homonyme « au cas où » enverrait la cloche à
    // quelqu'un d'autre avec l'assurance d'un enregistrement : c'est le
    // défaut n°152 retourné contre nous.
    maId: clean(roh.maId) || (p.eindeutig ? clean(p.maId) : ""),
    quelle: roh.quelle,
    ma: p.ma || null,
    eindeutig: p.eindeutig !== false,
    grund: clean(p.grund),
    aufloesung: clean(p.quelle),
  };
}

/** Les deux personnes sont-elles la MÊME ?
 *
 *  Par l'identifiant quand les deux en ont un — c'est la seule comparaison
 *  qui survit aux homonymes (« l'échange de deux homonymes est un geste
 *  muet », 02.09). Par le nom seulement quand au moins un côté n'a pas
 *  d'identifiant : une semaine ancienne n'en porte aucun. */
function selbePerson(a, b) {
  const ia = clean(a && a.maId), ib = clean(b && b.maId);
  if (ia && ib) return ia === ib;
  return gleicherName((a && a.name) || "", (b && b.name) || "");
}

/** Le changement de DESTINATAIRE entre deux états d'une même ligne.
 *
 *  `vorher` / `nachher` : la cellule de jour (`perDay[d]`) avant et après le
 *  geste. `sd` : les Stammdaten.
 *
 *  Rend `{ neu: [personne…], entfallen: [personne…], wegen }` :
 *    · `neu`       — qui doit recevoir « Neue Schicht zugewiesen »
 *    · `entfallen` — qui doit recevoir le retrait (et à qui il faut rendre
 *                    sa clef de déduplication)
 *    · `wegen`     — "abgerechnet" | "gemeldet" | "" : quelle colonne a fait
 *                    basculer le destinataire. C'est le motif du retrait,
 *                    exigé par la maison (« un refus exige son motif » — un
 *                    retrait aussi : celui qui reçoit « tu n'es plus
 *                    planifié » a le droit de savoir que quelqu'un a été
 *                    porté en « abgerechnet als » à sa place).
 *
 *  Les deux listes valent AU PLUS un élément aujourd'hui — une ligne porte
 *  une personne effective et une seule. Elles sont des listes parce que
 *  l'appelant boucle dessus sans avoir à distinguer « personne » de
 *  « quelqu'un » : `[]` est un cas, `null` en serait un second, et la maison
 *  ne confond pas les deux.
 *
 *  Le cas qui n'émet RIEN, et c'est le point de la correction : une ligne
 *  « gemeldet X · abgerechnet Y » dont on change X en X2. Y reste Y — le
 *  destinataire n'a pas bougé, donc aucune cloche. Le Verlauf, lui, a bien
 *  une ligne à écrire : ce sont deux métiers, ils ne se lisent plus dans la
 *  même valeur. */
export function empfaengerWechsel(vorher, nachher, sd) {
  const a = effektivePerson(vorher, sd);
  const b = effektivePerson(nachher, sd);
  if (selbePerson(a, b)) return { neu: [], entfallen: [], wegen: "" };
  // La colonne responsable : celle d'où vient le destinataire APRÈS le
  // geste, ou — quand il n'y a plus personne — celle d'où il venait avant.
  const wegen = b.quelle || a.quelle || "";
  return {
    neu: b.quelle ? [b] : [],
    entfallen: a.quelle ? [a] : [],
    wegen,
  };
}

/** Le code de Verlauf du changement de destinataire. Le libellé vit dans
 *  `AKTION_LABEL` (verlauf/aktionen.js) et les cinq langues dans
 *  `i18n.auto.js` — k1676. */
export const AKTION_EMPFAENGER_GEAENDERT = "schicht_empfaenger_geaendert";

/** Le motif que reçoit celui qu'on retire. Deux chaînes, traduites en cinq
 *  langues : « un refus exige son motif » — un retrait aussi. Celui qui lit
 *  « tu n'es plus planifié » a le droit de savoir ce qui l'a remplacé. */
// ============================================================
//  16.10.2026 · BUGS-947 S130-3 — LE MOTIF NOMMAIT LA MAUVAISE COLONNE.
//
//  `wegen` dit QUELLE colonne a fait basculer le destinataire :
//  « abgerechnet » ou « gemeldet ». Le second motif disait pourtant
//  « Abgerechnet als geändert » — un changement de la colonne « gemeldet als »
//  était donc annoncé à l'homme retiré comme un changement de l'AUTRE colonne.
//  Et la même phrase servait de REPLI quand `wegen` est vide : un retrait dont
//  on ne connait pas la cause affirmait tout de même une cause.
//
//  Chaque cas dit maintenant ce qui est vrai, et le repli est neutre. Les
//  deux phrases retenues sont des libellés que la maison porte DÉJÀ dans ses
//  cinq langues (`i18n.auto.js`) : « Empfänger der Schicht geändert » est le
//  libellé même de cette action (`AKTION_EMPFAENGER_GEAENDERT`).
//
//  A ROUTER (hors périmètre L10, lot L02 pour `i18n`) : un motif PROPRE au
//  cas « gemeldet », du type « Jemand anderes ist als „gemeldet als“
//  eingetragen. », serait plus précis que le libellé neutre — mais c'est un
//  texte NEUF, qui exige ses cinq traductions. Tant qu'il n'existe pas, un
//  motif neutre et vrai vaut mieux qu'un motif précis et faux.
// ============================================================
export const ENTZUG_GRUND = {
  abgerechnet: "Jemand anderes ist als „abgerechnet als“ eingetragen.",
  gemeldet: "Empfänger der Schicht geändert",
  /** Le repli : la colonne n'est pas connue, donc on ne la nomme pas. */
  standard: "Empfänger der Schicht geändert",
};

/** Le motif du retrait, pour un `wechsel` rendu par `empfaengerWechsel`.
 *  Jamais vide : un retrait sans motif est un retrait muet. */
export const entzugGrund = (wechsel) => {
  // R9 (19.11) · planung:bestaetigte_schicht_schutz_1119 (AUS) : AN, une case VIDÉE a son
  // propre motif (bestaetigteSchichtSchutz.js `austragGrund`) ; AUS, rien ne change.
  const aus = austragGrund(wechsel);
  if (aus) return aus;
  const wegen = (wechsel && wechsel.wegen) || "";
  return (wegen === "abgerechnet" || wegen === "gemeldet")
    ? ENTZUG_GRUND[wegen] : ENTZUG_GRUND.standard;
};

// ============================================================
//  LA TRACE — ET POURQUOI ELLE EST ICI, PAS DANS L'ÉCRAN.
//
//  Le reste de ce fichier est pur. Cette fonction ne l'est pas : elle écrit
//  au journal. Elle est ici quand même, et c'est délibéré.
//
//  ① « Le déclencheur manquant » : une règle juste que rien n'appelle quand
//     le fait arrive. Un libellé posé dans `AKTION_LABEL` sans émetteur est
//     un code MORT — le banc K-1676 ⑨ le dit, et il a raison de le dire.
//     L'émetteur naît donc avec la règle, pas six semaines après.
//  ② Le contenu de la ligne — qui part, qui arrive, par quelle colonne — est
//     exactement ce que `empfaengerWechsel` vient de calculer. Le laisser
//     recomposer par l'écran, c'est rouvrir la porte par laquelle ce défaut
//     est entré : deux endroits qui remontent la même chose, dont un se
//     trompe.
//
//  Best-effort, comme toute cloche et toute trace de la maison : une ligne de
//  journal qui échoue n'a JAMAIS le droit de manger la saisie (leçon du
//  06.08). Elle rend sa promesse pour l'appelant qui veut l'attendre.
// ============================================================
/** La ligne de Verlauf d'un changement de destinataire. `ort` = où :
 *  `{ woche, block, tag, baustelle }`. Rend la promesse de `logEreignis`.
 *  N'écrit RIEN quand le destinataire n'a pas bougé. */
export function empfaengerSpur(wechsel, ort = {}) {
  const w = wechsel || {};
  const neu = w.neu || [], entfallen = w.entfallen || [];
  if (!neu.length && !entfallen.length) return Promise.resolve(null);
  return logEreignis({
    domaene: "plan",
    aktion: "schicht_empfaenger_geaendert",
    ref: clean(ort.woche) || null,
    // `vorher` / `nachher` portent les NOMS — c'est ce que l'écran Verlauf
    // affiche. `null` quand il n'y a personne : une chaîne vide se lirait
    // comme un nom effacé, et « aucun » n'est pas « vide ».
    vorher: entfallen.map((p) => p.name).join(", ") || null,
    nachher: neu.map((p) => p.name).join(", ") || null,
    details: {
      woche: clean(ort.woche) || null,
      block: ort.block ?? null,
      tag: ort.tag ?? null,
      baustelle: clean(ort.baustelle) || null,
      // Par quelle colonne le destinataire a basculé — le motif du retrait.
      wegen: clean(w.wegen) || null,
      // Les identifiants voyagent à côté des noms : chez deux homonymes, un
      // nom ne désigne personne (n°152).
      neu: neu.map((p) => p.maId).filter(Boolean),
      entfallen: entfallen.map((p) => p.maId).filter(Boolean),
    },
  }).catch(() => null);
}

// ============================================================
//  27.10.2026 · R3.3 — WER AUS DER SCHICHT FAELLT, BEKOMMT KEIN « NEU
//  BESTAETIGEN » MEHR.
//
//  Zwei Wege legten die Glocke « Schicht geändert — neu bestätigen » genau
//  bei dem an, der die Schicht gerade VERLOR, und keiner zog sie zurueck:
//   · Zeile loeschen (App.jsx `delPersonenZeile`) rief `meldeAenderung`
//     VOR dem Loeschen — die geloeschte Zeile war noch « bestaetigt » und
//     bekam die Glocke; ihre offene Zuweisungs-Glocke blieb stehen.
//   · « Zwilling fertig » benachrichtigte die Person VORHER und NACHHER jeder
//     geaenderten Zelle — auch die, die aus der Zelle entfernt worden war.
//  Beide Entscheidungen leben jetzt hier, rein und pruefbar.
// ============================================================
/** Die bestaetigten (oder geaenderten) Einsaetze EINER Schicht, ohne die
 *  Zeile `ohnePi` (die gerade geloescht wird). `statusMap`: Map Einsatz-id ->
 *  { st }. */
// 05.11.2026 · Lot E5 — « benachrichtigt de tous les mouvements et
// Änderungen ». Seul celui qui avait CONFIRMÉ apprenait qu'une Schicht
// changeait : l'homme qui avait REÇU le plan (« Plan an alle senden »,
// state:wa) sans l'avoir encore confirmé partait à l'ancienne heure, au
// mauvais chantier. `informiert(e)` (facultatif) ajoute ceux à qui le plan de
// la semaine est parti. La planification encore silencieuse (planStille.js)
// ne sonne toujours pas : personne n'a rien reçu, personne n'est informé.
export function bestaetigteDerSchicht(einsaetze, statusMap, { block, tag, ohnePi = null, informiert = null } = {}) {
  return (einsaetze || []).filter((e) => e && e.block === block && e.tag === tag
    && (ohnePi == null || e.pi !== ohnePi))
    .filter((e) => {
      const s = statusMap && typeof statusMap.get === "function" ? statusMap.get(e.id) : null;
      if (s && (s.st === "bestaetigt" || s.st === "geaendert")) return true;
      try { return typeof informiert === "function" && !!informiert(e); } catch { return false; }
    });
}

/** Wer nach « Zwilling fertig » neu bestaetigen muss: nur wer die geaenderte
 *  Zelle JETZT traegt. Wer aus ihr entfernt wurde, hat dort nichts mehr zu
 *  bestaetigen (sein Rueckzug laeuft ueber `meldeEntfernt`).
 *  `seit`/`jetzt`: { "bi|pi|tag": { maId, … } }. Rend Map maId -> { block, tag }. */
export function zwillingNeuBestaetigen(seit, jetzt) {
  const vorher = seit || {}, nachher = jetzt || {};
  const out = new Map();
  for (const k of new Set([...Object.keys(vorher), ...Object.keys(nachher)])) {
    const av = vorher[k] || null, ap = nachher[k] || null;
    if (JSON.stringify(av) === JSON.stringify(ap) || !zelleAnders(av, ap)) continue;
    const id = clean(ap && ap.maId);
    if (!id || out.has(id)) continue;
    const teile = k.split("|");
    out.set(id, { block: Number(teile[0]), tag: Number(teile[2]) });
  }
  return out;
}
