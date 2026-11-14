// KS-11 (C5, train 41) — les raisons des trois gardes D1 de la Prüfung du
// Tankbeleg, déplacées ici MOT POUR MOT depuis kraftstoff/repository.js pour que
// ce fichier garde ses numéros de ligne (LAUF 4 les cite : kontrollen.mjs,
// registre des liens). Le code reste à sa place dans repository.js :
//   · la garde du doublon sans fichier → belegGleich (ci-dessous), l.866 ;
//   · le même fichier redéposé → « JSON.stringify(beleg) === JSON.stringify(alt) », l.1481 ;
//   · la même clé pour les deux avis de la Prüfung → « pruefGlocke », l.1837.
import { clean } from "../../lib/format.js";

// ① la garde du doublon (repository.js, Tankbeleg direct du Postfach)
// 15.10.2026 · D1 — LA GARDE ÉTAIT ACCROCHÉE AU FICHIER, ET LE POSTFACH
// EN ENVOIE SANS. La signature laisse `dateiId` absent, et la porte écrit
// alors `dateiId: null` : un Tankbeleg du Postfach sans pièce passait donc
// DEUX FOIS cette garde, et le chantier payait son plein deux fois dans
// `kraftstoffProBaustelle` — exactement le dommage que le commentaire
// ci-dessus dit empêcher. Mesuré : avec un fichier 1 Beleg, sans fichier 2.
// (Relevé du banc de K12, `BEWEIS-BANC-2026-12-04.jsonl:78`, DOUBLE CLICK
// et IDEMPOTENCE : le seul des neuf FAIL de ce lot qui était un défaut
// d'app encore ouvert.)
//
// Faute de fichier, c'est le CONTENU qui identifie le dépôt : le montant,
// la période de l'Einsatz, la station, la note. Un second plein réel en
// diffère toujours par l'un des quatre — et s'il n'en diffère par aucun,
// il est indiscernable d'un double-clic, ce que la maison a déjà tranché
// pour la pièce jointe (« un seul justificatif »). Pour qu'un dépôt
// vraiment distinct passe, il suffit de ce qui le distingue : son fichier,
// son montant, sa période ou sa note.
export function belegGleich(b, { dateiId, belegBetrag, von, bis, tankstelle, note }) {
  return !!(b && b.direkt && !b.geloescht
    && (dateiId
      ? b.dateiId === dateiId
      : !b.dateiId
        && (b.belegBetrag == null ? null : b.belegBetrag) === (belegBetrag == null ? null : belegBetrag)
        && (b.von || null) === (von || null)
        && (b.bis || null) === (bis || null)
        && clean(b.tankstelle) === clean(tankstelle)
        && clean(b.note) === clean(note)));
}

// ② le même fichier redéposé (repository.js, complément d'un Beleg)
// 15.10.2026 · D1 (Gate Sweep ⑦) — LE MÊME FICHIER REDÉPOSÉ N'EST PAS UN
// COMPLÉMENT. La garde du dessus (`alt.status !== "eingereicht" → refus`)
// porte sur un statut que le SUCCÈS DE CETTE PORTE NE DÉPLACE PAS : un
// Beleg complété reste « eingereicht ». Le second appel passait donc, et
// n'écrivait rien — `dateien` est un `new Set`, le même fichier n'y entre
// pas deux fois ; sans `belegBetrag` la somme ne bouge pas ; `delta` vaut
// 0, donc aucune Bewegung — mais la cloche « bitte erneut prüfen » repartait
// au gestionnaire, sans `id`, donc elle S'EMPILAIT : on le rappelait sur un
// dossier qui n'avait pas changé. Une garde de transition ne suffit pas à
// tenir une porte : il faut qu'elle surveille quelque chose que le succès
// déplace. Ici, c'est le CONTENU qui tranche. Un vrai complément (fichier
// neuf, montant, ticket OCR) change `beleg` et passe comme avant.

// ③ la cloche de la Prüfung (repository.js, belegPruefen)
// 14.10.2026 · LAUF 4 · D1 — LA PRÜFUNG SONNE TOUJOURS, ET PAS SEULEMENT
//  QUAND L'ARGENT BOUGE (`D-AVIS-QUI-NE-PART-PAS`, 3 gestes :
//  `2026-12-03|kraftstoff|beleg-pruefen|nr7#v3`, `nr11#v3`, `nr26#v3`).
//
//  L'avis était sous condition d'argent : `if (delta !== 0)`. Quand le
//  montant contrôlé ÉGALE ce qui avait été versé, rien ne partait — alors
//  que la porte vient de mettre le ticket à `geprueft`, de FERMER la
//  demande, de fixer le montant qui compte et de classer le justificatif.
//  Le Mitarbeiter ne l'apprenait jamais : LA BONNE NOUVELLE ÉTAIT MUETTE,
//  et seule la correction sonnait. Code N1 du catalogue, « le tore décide
//  et ne prévient personne ».
//
//  L'asymétrie était interne au module, et c'est elle qui tranche : les
//  trois autres décisions sur une demande sonnent SANS condition —
//  `annehmen`, `ablehnen`, `revisionAnfordern`. La Prüfung est une
//  décision comme elles.
//
//  DEUX AVIS DISTINCTS, JAMAIS DEUX À LA FOIS, et le second ne MENT pas :
//  sans correction il ne parle pas de correction, il dit le montant
//  retenu. Un avis qui annoncerait un ajustement de compte inexistant
//  serait pire que le silence qu'il remplace.
//  15.10.2026 · D1 — ET LA CLÉ DE LA PIÈCE SUR LES DEUX BRANCHES, parce
//  que « jamais deux à la fois » doit être MÉCANIQUE et pas une intention.
//  CE QUE ÇA PAIE : en coupant cette cloche en deux (plus haut, le
//  14.10), j'ai fait monter de 8 à 9 les émissions SANS clé stable de ce
//  fichier, et le compteur du Wortlaut 477 ③ « ne doit que baisser »
//  (plafond 64, mesuré 65 sur ma branche contre 64 sur le socle). Un
//  plafond est une GARDE : on ne le relève pas, on paie la dette.
//  POURQUOI LA MÊME CLÉ POUR LES DEUX : c'est LE MÊME FAIT — la Prüfung
//  de CE ticket — dit de deux façons selon que le compte bouge ou non.
//  `sende` rend alors exactement ce que la phrase ci-dessus promet : même
//  clé + même contenu → l'avis d'origine AVEC SA DATE DE NAISSANCE ; même
//  clé + contenu neuf → la ligne est REMPLACÉE. L'homme ne porte donc
//  jamais les deux avis contradictoires en même temps, et une Prüfung
//  rejouée ne fait pas sonner une seconde cloche.
