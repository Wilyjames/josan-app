// ============================================================
//  M3 · 28.11.2026 — CE QUI N'EST PAS COUVERT PAR UN TANKBELEG (décision de la propriétaire, 28.11).
//  Question : « Ersetzen d'un Tankbeleg : quel montant compte, celui saisi par le manager ou celui du
//  Mitarbeiter ? ». Réponse : « Le montant qui n'a pas encore de tankbeleg … c'est ce qui n'est pas
//  comblé qui doit être comblé ».
//  Le modèle réel (repository.js) : UNE Anfrage → UNE Transaktion (annehmen) → UN Beleg (belegEinreichen
//  remplace la case de la transaction), qui peut porter PLUSIEURS pièces (Multitank, Nachreichen : leurs
//  montants s'additionnent dans `belegBetrag`, aucun montant par pièce n'est gardé).
//  Ce que la clé fait (read_from["kraftstoff:beleg_teilannahme_1128"] = "an" ; absent/autre : AUS, l'app
//  d'aujourd'hui à l'octet) :
//   ① le NON-COUVERT d'une Anfrage = le montant libéré (belegBasis) moins les Belege des AUTRES
//     transactions de la même Anfrage (aucun aujourd'hui : une seule transaction) ;
//   ② « ersetzen » (dépôt stellvertretend) : le nouveau Beleg prend la place de TOUT l'ancien ; son montant
//     (celui saisi par le manager, obligatoire depuis 20261127150000) devient le montant du Beleg, et
//     l'écart (règle tankbeleg_differenz inchangée) se calcule sur le non-couvert ; seul le delta avec ce
//     qui est déjà au compte part, en UNE écriture « korrektur » (même mécanique que le Nachreichen) ;
//   ③ le Mitarbeiter voit le reste non couvert tant qu'il peut encore le couvrir (Beleg « fehlt » ou
//     « eingereicht » : nouveau Beleg ou Nachreichen).
//  « Tout refuser » = le refus existant (belegAblehnen.js : le Beleg entier, toutes ses pièces).
//  « Accepter une partie » d'un même Beleg n'est PAS codé : sans montant par pièce, le modèle ne dit pas
//  quelle part est acceptée (question posée à la propriétaire).
//  Fichier PUR.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { rund2, belegBasis, belegDifferenz } from "./logic.js";
import { verbuchtVon } from "./belegAblehnen.js";

export const BELEG_TEILANNAHME_SCHALTER = "kraftstoff:beleg_teilannahme_1128";
export function belegTeilannahmeAn() { try { return schalterAn(BELEG_TEILANNAHME_SCHALTER) === true; } catch { return false; } }

const DECKT = new Set(["eingereicht", "geprueft"]);
const zahl = (x) => (x == null || x === "" || !Number.isFinite(+x) ? null : +x);

/** ① Le montant libéré de la transaction : la base que porte la case du Beleg (belegBasis, la même que la Prüfung
 *  et que la garde 20261111429400), sinon celle de belegEinreichen (betragFreigegeben de l'Anfrage, sinon tx.betrag). */
export function freigabeBasis(anfrage, tx, beleg = null) {
  if (beleg && (beleg.betragAusgezahlt != null || beleg.betragGesendet != null)) return rund2(belegBasis(beleg));
  const f = zahl(anfrage && anfrage.betragFreigegeben);
  if (f != null) return rund2(f);
  return rund2(zahl(tx && tx.betrag) || 0);
}

/** ① Le NON-COUVERT : ce qui, de l'Anfrage de `tx`, n'a pas encore de Tankbeleg — hors le Beleg `ohneBelegId`
 *  (celui qu'on remplace). Les Belege des autres transactions de la même Anfrage comptent s'ils sont déposés
 *  ou geprüft. Jamais négatif. Pure. */
export function nichtGedeckt(S, tx, { ohneBelegId = null } = {}) {
  if (!tx) return 0;
  const a = ((S && S.anfragen) || []).find((x) => x && x.id === tx.anfrageId) || null;
  const eigen = ((S && S.belege) || []).find((b) => b && b.transaktionId === tx.id && !b.geloescht) || null;
  const basis = freigabeBasis(a, tx, eigen);
  const txIds = new Set(((S && S.transaktionen) || []).filter((t) => t && t.anfrageId === tx.anfrageId).map((t) => t.id));
  const gedeckt = ((S && S.belege) || [])
    .filter((b) => b && !b.geloescht && txIds.has(b.transaktionId) && b.id !== ohneBelegId && DECKT.has(b.status))
    .reduce((s, b) => s + (zahl(b.belegBetrag) || 0), 0);
  return Math.max(rund2(basis - gedeckt), 0);
}

/** ② L'état après un « ersetzen » sous la clé. `alt` = le Beleg remplacé (eingereicht), `betrag` = le montant saisi
 *  par le manager (> 0), `gesperrt` = l'avance déjà tranchée (vorschussAbgeschlossen : rien ne bouge au compte).
 *  `archivEintrag` = { am, grund, protokollId, aktion } de chaque pièce remplacée (`ersetzteDateien`, comme AUS).
 *  Rend { S, beleg, referenz, delta, maId }. Le Beleg garde son id et sa transaction ; le montant d'avant est dans
 *  le protocole serveur (colonne `vorher`), pas dans state:fuelreq. Pure. */
export function ersetzenAnwenden(S, { transaktionId, dateiId, sha256, marke, archivEintrag = {}, betrag, gesperrt = false, bewegungId, jetzt = new Date().toISOString() }) {
  const belege = (S && S.belege) || [];
  const alt = belege.find((b) => b && b.transaktionId === transaktionId);
  if (!alt) throw new Error("Kein Tankbeleg zu dieser Transaktion");
  const tx = ((S && S.transaktionen) || []).find((t) => t && t.id === transaktionId) || null;
  const a = tx ? ((S && S.anfragen) || []).find((x) => x && x.id === tx.anfrageId) || null : null;
  const maId = (tx && tx.maId) || (a && a.maId) || null;
  const referenz = nichtGedeckt(S, tx || { id: transaktionId, anfrageId: null }, { ohneBelegId: alt.id });
  const verbucht = rund2(verbuchtVon(alt));
  const neuDiff = gesperrt ? verbucht : Math.min(belegDifferenz(betrag, referenz), 0);
  const delta = rund2(neuDiff - verbucht);
  const archiv = (alt.dateien && alt.dateien.length ? alt.dateien : [alt.dateiId]).filter(Boolean).map((d) => ({ dateiId: d, ...archivEintrag }));   // comme l'ersetzen AUS (belegStellvertretend.js)
  const beleg = { ...alt, dateiId, dateien: [dateiId], dateienSha256: [sha256], stellvertretend: marke,
    ersetzteDateien: [...(alt.ersetzteDateien || []), ...archiv], belegBetrag: rund2(betrag), verbuchtDifferenz: neuDiff };
  const S2 = { ...S, belege: belege.map((b) => (b === alt ? beleg : b)),
    bewegungen: delta !== 0 && maId
      ? [...((S && S.bewegungen) || []), { id: bewegungId, maId, betrag: delta, grund: "korrektur", refId: alt.id,
          notiz: "Tankbeleg im Auftrag ersetzt: Differenz neu berechnet", createdAt: jetzt }]
      : ((S && S.bewegungen) || []) };
  return { S: S2, beleg, referenz, delta, maId };
}

/** ③ Ce que le Mitarbeiter voit : le reste de SON Anfrage sans Tankbeleg, tant qu'il peut encore le couvrir
 *  (case « fehlt » d'une Anfrage libérée, ou Beleg « eingereicht » plus bas que le libéré → Nachreichen).
 *  `a` = l'Anfrage de MeineAnfragen (a.beleg, a.transaktion, a.betragFreigegeben). null sinon. Pure. */
export function offenOhneBeleg(a) {
  const b = a && a.beleg;
  if (!b || !a.transaktion || b.geloescht || b.direkt) return null;
  const basis = freigabeBasis(a, a.transaktion, b);
  if (b.status === "fehlt") return basis > 0 ? basis : null;
  if (b.status !== "eingereicht") return null;
  const rest = rund2(basis - (zahl(b.belegBetrag) || 0));
  return rest > 0 ? rest : null;
}
