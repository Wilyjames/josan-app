// ============================================================
//  23.12.2026 · A1 — UNE SAISIE REFUSÉE NE RESTE PAS À L'ÉCRAN ET NE PART PAS AVEC LA SUIVANTE.
//
//  Le serveur dit non (droit, colonne, mois clos, Plansperre) : rien n'est écrit. Mais l'écran gardait la valeur refusée,
//  et la saisie suivante de la même semaine la portait encore : refusée à son tour, elle aussi, alors qu'elle était permise.
//
//  Règle : ce que la saisie refusée avait changé revient à la valeur enregistrée. C'est la fusion à trois voies de la maison
//  (base = ce qui a été refusé, la mienne = l'enregistré, l'autre = ce que l'écran ou la file porte maintenant) : une saisie
//  faite depuis reste, y compris sur la même case. Une panne ou une collision n'est pas un refus : rien ne bouge ici.
// ============================================================
import { planZusammenfuehren } from "./planMerge.js";
import { funklochStellen } from "./planFunkloch.js";

const zurueck = (abgelehnt, gespeichert, jetzt) => planZusammenfuehren(abgelehnt, gespeichert, jetzt).ergebnis;

/** Remet la file (tout de suite : elle peut repartir dans la même tâche) puis l'écran. Rend la phrase à ajouter au refus, "" si rien n'est remis.
 *  `gespeichert` : la dernière semaine lue du serveur ; sans elle on ne sait pas à quoi revenir, rien ne bouge. */
export function abgelehntZurueck({ tag, abgelehnt, gespeichert, datei, setData }) {
  if (!abgelehnt || !gespeichert) return "";
  const offen = datei && datei.offenerWert ? datei.offenerWert(tag) : undefined, neu = offen ? zurueck(abgelehnt, gespeichert, offen) : null;
  if (neu) datei.plane(tag, neu);
  setData((d) => {
    const i = d && d.weeks ? d.weeks.findIndex((x) => x && x.tag === tag) : -1; if (i < 0) return d;
    const weeks = d.weeks.slice(); weeks[i] = neu && weeks[i] === offen ? neu : zurueck(abgelehnt, gespeichert, weeks[i]);
    return { ...d, weeks };
  });
  const was = funklochStellen(gespeichert, abgelehnt);
  return was ? `Wieder wie gespeichert: ${was}.` : "";
}
