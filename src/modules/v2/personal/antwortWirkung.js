// ============================================================
//  V2 · C2-AUDIT-07 (compte 2, 19.12.2026) — UNE PERSONNE SANS RÉPONSE : L'EFFET DE SON ACCEPTATION ET DE SON REFUS.
//  Concept 7.4, 5e point : « Ne pas considérer une personne sans réponse comme disponible avec certitude. Afficher l'effet
//  de son acceptation et celui de son refus. » ; concept 7.6 : « Conserver les candidats incertains pour une seconde
//  simulation explicitement conditionnelle. »
//  L'audit du §07 (docs/plan-1217/audit/AUDIT-07.md) n'a trouvé aucun code qui rende ces deux effets : le moteur
//  (motor.js, aktiviert) classe bien la personne « zu bestätigen », mais personne ne dit ce que change son oui ou son non.
//  AJOUT SEULEMENT : `personalPruefen` n'est ni modifié ni appelé autrement ; ce fichier le rappelle sur deux COPIES par
//  personne sans réponse :
//    · Zusage : ses jours « Verfügbarkeit nicht erklärt » deviennent déclarés (un renfort fictif devient confirmé) ;
//    · Absage : ces mêmes jours deviennent « nein » (un renfort fictif disparaît) ;
//  et compare chaque copie à l'état lu : Std. prêtes, postes manquants, engagements dont le verdict change.
//  Qui est « sans réponse » : un candidat ADMISSIBLE mais non sûr pour un poste, dont la réserve est
//  VERFUEGBARKEIT_OFFEN (Verfügbarkeit non déclarée) ou VERSTAERKUNG_FIKTIV (renfort simulé, pas encore confirmé).
//  Un titre « offen » n'est pas une réponse de la personne : il n'est pas traité ici.
//  Valeur par défaut (fiche docs/schalter/concept-v2-antwort-1219.md) : au plus MAX_PERSONEN = 6 personnes calculées
//  (12 calculs), les autres sont nommées « nicht gerechnet », jamais devinées.
//  Absences : aucun motif n'est lu ni écrit. Aucun nom inventé : le libellé `anzeige` ou l'identifiant.
//  PUR : importe seulement motor.js et le kern ; rien n'est écrit, envoyé ni réservé (kopie: true, schreibt: false).
// ============================================================
import { personalPruefen, GRUND } from "./motor.js";
import { stundenText as std, ZUSTAND_TEXT } from "../kern/index.js";

export const MAX_PERSONEN = 6;
const OFFEN = new Set([GRUND.VERFUEGBARKEIT_OFFEN, GRUND.VERSTAERKUNG_FIKTIV]);
const liste = (x) => (Array.isArray(x) ? x : []);
const kopie = (x) => JSON.parse(JSON.stringify(x == null ? null : x));
const vergleiche = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Les personnes sans réponse du résultat : { ressourceId → nombre de postes où elles sont candidates sans réponse }. */
function ohneAntwort(r) {
  const n = new Map();
  for (const v of liste(r.verdikte)) for (const t of liste(v.detail && v.detail.teams)) for (const p of liste(t.posten)) {
    for (const k of liste(p.kandidaten)) {
      if (k.zulaessig && !k.sicher && liste(k.gruende).some((g) => OFFEN.has(g))) n.set(k.ressourceId, (n.get(k.ressourceId) || 0) + 1);
    }
  }
  return [...n.entries()].sort((a, b) => b[1] - a[1] || vergleiche(a[0], b[0])).map(([ressourceId, posten]) => ({ ressourceId, posten }));
}

/** La copie de l'entrée où la personne `rid` a répondu (`ja` : Zusage ; sinon Absage). */
function mitAntwort(eingabe, rid, ja) {
  const e = kopie(eingabe);
  const ressourcen = [];
  for (const res of liste(e.ressourcen)) {
    if (!res || res.id !== rid) { ressourcen.push(res); continue; }
    const ei = res.eigenschaften || {};
    if (ei.fiktiv && !ja) continue;   // un renfort simulé qui refuse n'existe pas
    const unsicher = liste(ei.unsicher);
    ressourcen.push({ ...res, eigenschaften: { ...ei, fiktiv: false, unsicher: [], nein: ja ? liste(ei.nein) : [...liste(ei.nein), ...unsicher] } });
  }
  return { ...e, ressourcen };
}

const bild = (r) => ({
  minutenBereit: r.summe.minutenBereit, minutenGefordert: r.summe.minutenGefordert, postenFehlend: r.summe.postenFehlend,
  zustand: Object.fromEntries(liste(r.verdikte).map((v) => [v.engagementId, v.zustand])),
});

function wirkung(basis, fall, wort) {
  const wechsel = Object.keys(fall.zustand).sort().filter((id) => fall.zustand[id] !== basis.zustand[id])
    .map((id) => ({ engagementId: id, vorher: basis.zustand[id] || null, nachher: fall.zustand[id] }));
  const satz = wechsel.length
    ? wechsel.map((w) => `${w.engagementId} wird ${ZUSTAND_TEXT[w.nachher] || w.nachher}`).join(", ")
    : "kein Engagement ändert sein Ergebnis";
  return { ...fall, wechsel,
    text: `Bei ${wort}: ${std(fall.minutenBereit)} von ${std(fall.minutenGefordert)} bereit (jetzt ${std(basis.minutenBereit)}), `
      + `${fall.postenFehlend} ${fall.postenFehlend === 1 ? "Posten fehlt" : "Posten fehlen"}; ${satz}.` };
}

/**
 * @param {object} eingabe  l'entrée de `personalPruefen` (inchangée)
 * @param {object} o        { ressourceId?: string — une seule personne ; maxPersonen?: number (défaut MAX_PERSONEN) }
 * @returns { kopie, schreibt, basis, personen: [{ ressourceId, anzeige, posten, zusage, absage, text }], nichtGerechnet: [id], text }
 */
export function antwortWirkung(eingabe = {}, { ressourceId = null, maxPersonen = MAX_PERSONEN } = {}) {
  const r = personalPruefen(eingabe);
  const basis = bild(r);
  const anzeige = new Map(liste(eingabe.ressourcen).filter((x) => x && x.id).map((x) => [x.id, (x.eigenschaften && x.eigenschaften.anzeige) || x.id]));
  const alle = ohneAntwort(r).filter((p) => !ressourceId || p.ressourceId === ressourceId);
  const grenze = Number.isInteger(maxPersonen) && maxPersonen >= 0 ? maxPersonen : MAX_PERSONEN;
  const gerechnet = alle.slice(0, grenze);
  const personen = gerechnet.map(({ ressourceId: rid, posten }) => {
    const zusage = wirkung(basis, bild(personalPruefen(mitAntwort(eingabe, rid, true))), "Zusage");
    const absage = wirkung(basis, bild(personalPruefen(mitAntwort(eingabe, rid, false))), "Absage");
    const wer = anzeige.get(rid) || rid;
    return { ressourceId: rid, anzeige: wer, posten, zusage, absage,
      text: `${wer} · Antwort offen (nicht als sicher verfügbar gezählt). ${zusage.text} ${absage.text}` };
  });
  const nichtGerechnet = alle.slice(grenze).map((p) => p.ressourceId);
  const text = personen.length
    ? `${personen.map((p) => p.text).join(" ")}${nichtGerechnet.length ? ` Nicht gerechnet (Grenze ${grenze} Personen): ${nichtGerechnet.map((id) => anzeige.get(id) || id).join(", ")}.` : ""}`
    : "Keine Person mit offener Antwort unter den zulässigen Kandidaten.";
  return { kopie: true, schreibt: false, basis, personen, nichtGerechnet, text };
}
