// ============================================================
//  08.12.2026 · AUDIT PLANUNG (m3/planung-audit-fix-1208) — OÙ UNE PROPOSITION
//  DU PLANUNGSASSISTENT SE POSE, LIGNE PAR LIGNE.
//
//  `vorschlagAnwenden` (App.jsx) résolvait les lignes neuves d'une proposition
//  sur le Kasten DU RENDU (`b`, figé) :
//   ① une ligne ouverte déjà visée par une autre écriture de la MÊME proposition
//     (« Stammteam übernehmen » : A sur la ligne ouverte 3, B sur une ligne
//     neuve) restait « ouverte » aux yeux de `b` : B y était posé PAR-DESSUS A.
//     A disparaissait du plan sans un mot ;
//   ② l'index d'une ligne neuve se comptait `b.pers.length + zeilen.size`, où
//     `zeilen` compte AUSSI les lignes existantes reprises : la ligne visée
//     n'existait pas, et l'écriture tombait dans le vide (TypeError dans la
//     mise à jour de la semaine).
//  Ici, pur : une ligne ne sert qu'une fois par proposition, et seules les
//  lignes réellement créées décalent l'index. Rend aussi le nombre de lignes à
//  créer (l'appelant les pousse en une écriture, et refuse en Zwilling).
// ============================================================
import { clean } from "../../lib/format.js";

const offen = (pp, d) => {
  const pd = pp && pp.perDay && pp.perDay[d];
  return !!pd && !!clean(pd.funktion) && !clean(pd.gemeldet) && !clean(pd.abgerechnet);
};

/** `pers` : les lignes du Kasten ; `d` : le jour ; `aenderungen` : celles de la proposition.
 *  Rend `{ schritte: [{ pi, feld, wert }], neueZeilen }` — `schritte` dans l'ordre reçu. */
export function vorschlagZeilen(pers, d, aenderungen) {
  const P = Array.isArray(pers) ? pers : [];
  const liste = (Array.isArray(aenderungen) ? aenderungen : []).filter(Boolean);
  const fest = new Set(liste.filter((a) => !(a.neueZeile || a.pi == null)).map((a) => a.pi));
  const zeilen = new Map(), vergeben = new Set(), schritte = [];
  let neueZeilen = 0;
  for (const a of liste) {
    let pi = a.pi;
    if (a.neueZeile || pi == null) {
      const ref = a.zeileRef || `${a.bi}_${a.d}_${a.feld}`;
      if (zeilen.has(ref)) pi = zeilen.get(ref);
      else {
        // La ligne ouverte du jour d'abord — comme « 1-Klick einplanen » —, jamais celle
        // qu'une autre écriture de cette proposition vise déjà.
        let frei = P.findIndex((pp, j) => !fest.has(j) && !vergeben.has(j) && offen(pp, d));
        if (frei < 0) { frei = P.length + neueZeilen; neueZeilen++; }
        zeilen.set(ref, frei); vergeben.add(frei); pi = frei;
      }
    }
    schritte.push({ pi, feld: a.feld, wert: a.wert });
  }
  return { schritte, neueZeilen, gelungen: (v, ok) => vorschlagGelungen(v, schritte, ok) };
}

/** A1-WOCHENPLAN 23.12 — CE QUI A VRAIMENT ÉTÉ POSÉ, pour le journal. `setP` peut refuser (Doppelbelegung, repos,
 *  absence) : le journal écrivait quand même « übernommen », avec tous les noms. `ok[i]` : l'écriture i a passé.
 *  Rend la proposition avec les seuls noms posés, ou null si rien n'est à retenir. */
export function vorschlagGelungen(v, schritte, ok) {
  const posee = (_, i) => ok[i] === true;
  const personen = schritte.filter((s) => s.feld === "gemeldet" && clean(s.wert));
  if (!personen.length) return schritte.some(posee) ? v : null;
  const namen = schritte.filter(posee).filter((s) => personen.includes(s)).map((s) => clean(s.wert));
  if (!namen.length) return null;
  return namen.length === personen.length ? v : { ...v, daten: { ...(v.daten || {}), namen } };
}
