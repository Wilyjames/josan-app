// ============================================================
//  R3.5.1 · 28.10.2026 — L-B1 (Retest LN, Staging) : UN LN NE TOMBE
//  PLUS EN SILENCE DANS UN MOIS CLOS.
//
//  MESURÉ (retest 3.5, m01, KW 40, 01.10.26) : octobre est clos ; le
//  Mitarbeiter téléverse quand même (« LN hochgeladen — Danke! », pas un
//  mot), puis le LN-Management ne peut pas l'accepter (« Der Monat 2026-10
//  ist geschlossen. ») : la remise reste pendue. « hochladen » et `upLn`
//  ne demandaient pas la clôture ; « digital erfasst » et « entfernen »,
//  leurs voisins de la même carte, la demandaient déjà
//  (`abschlussRepository.istGeschlossen`). Même autorité ici : `upLn` passe
//  par `ersterGesperrterMonat` (lib/bugs947/monatsgarde.js), l'écran lit
//  l'état une fois par semaine affichée (`useGeschlosseneMonate`).
//
//  R3.5.1 · 28.10.2026 — INHABER-ENTSCHEID 28.10 11:40Z (Wortlaut) :
//  « on doit toujours pouvoir envoyer les Leistungsnachweise à tout moment …
//  mais un Lohn fermé est fermé ». La sperre au bouton (f79a0d50f) est
//  RETIRÉE : déposer et accepter un LN passe toujours, même dans un mois clos.
//  Le LN ne touche pas le Lohn (aucun lecteur du Lohn ne lit `state:ln` ni le
//  haken `ln`) ; la clôture du Lohn (`monatsabschluss`) reste intacte. Ce qui
//  change : le LN DIT qu'il tombe dans un Lohnmonat clos — « Lohnmonat
//  MM/JJJJ geschlossen — keine Lohnwirkung » — au lieu d'un refus ou d'un
//  « Danke! » muet. Même règle que EXT-05b pour la facture (erlauben, aber
//  verfolgen) : la porte écrit et le Verlauf note le mois.
//
//  Une remise déposée dans un mois clos reste visible et porte la même phrase,
//  chez le Mitarbeiter comme sur la tafel. Rien n'est effacé.
// ============================================================
import { useEffect, useState } from "react"; import { istUngelesen, UNGELESEN_TITEL } from "../../lib/monatUngelesen1224.js";
import { abschlussRepository } from "../abschluss/repository.js"; import { useMonatRunde } from "../../lib/monatRunde1224.js";

/** La phrase du LN dans un Lohnmonat clos (`AAAA-MM` → « MM/JJJJ »). "" sans mois. */
export function lnLohnWirkungText(monat) {
  const m = /^(\d{4})-(\d{1,2})$/.exec(String(monat == null ? "" : monat).trim());
  if (m && istUngelesen(`${m[1]}-${m[2].padStart(2, "0")}`)) return `${UNGELESEN_TITEL} — Lohnwirkung nicht bekannt`; return m ? `Lohnmonat ${m[2].padStart(2, "0")}/${m[1]} geschlossen — keine Lohnwirkung` : "";
}

/** Le premier mois clos parmi `monate`, demandé à la même autorité que la
 *  clôture (`abschlussRepository.istGeschlossen`). Le doute ne marque rien :
 *  une lecture qui jette rend "". */
export async function lnLohnMonatZu(monate) {
  for (const m of [...new Set((Array.isArray(monate) ? monate : []).filter(Boolean))]) {
    try { if (await abschlussRepository.istGeschlossen(m)) return m; }
    catch (e) { console.warn("[ln] Abschluss-Stand", e); }
  }
  return "";
}

/** Le premier mois clos d'après une lecture déjà faite (`zu` : { mois: bool }).
 *  Tant qu'un mois n'est pas lu, il n'est pas clos : on ne refuse jamais sur
 *  une ignorance (la porte reste derrière). "" quand aucun ne l'est. */
export function ersterZuMonat(monate, zu) {
  for (const m of Array.isArray(monate) ? monate : []) if (m && zu && zu[m] === true) return m;
  return "";
}

/** Lit une fois, par ensemble de mois, lesquels sont clos. `{}` tant que la
 *  réponse n'est pas revenue ; une lecture qui jette ne ferme rien. */
export function useGeschlosseneMonate(monate, neu = null) {   // neu (MA-1, 23.12) : la lecture de la clôture est revenue → demander encore
  const schluessel = [...new Set((Array.isArray(monate) ? monate : []).filter(Boolean))].sort().join(",");
  const [zu, setZu] = useState({}); const runde = useMonatRunde();   // 24.12 : relu dès que le Monatsabschluss est de nouveau lu
  useEffect(() => {
    let ab = false;
    (async () => {
      // HOTFIX 18.11 (lenteur MA-Ansicht) : les mois sont demandés EN PARALLÈLE, plus un par un
      // (chaque question relit la même clé ; en série, N mois = N allers-retours). Même réponse.
      const monate = schluessel ? schluessel.split(",") : [];
      const werte = await Promise.all(monate.map(async (m) => {
        try { return !!(await abschlussRepository.istGeschlossen(m)); }
        catch (e) { console.warn("[ln] Abschluss-Stand", e); return false; }
      }));
      const stand = {}; monate.forEach((m, i) => { stand[m] = werte[i]; });
      if (!ab) setZu(stand);
    })();
    return () => { ab = true; };
  }, [schluessel, neu, runde]);
  return zu;
}

/** La même phrase pour une REPRISE faite après la clôture (Inhaber-Entscheid
 *  28.10 14:5xZ : Rücknahmen erlaubt, ohne Lohnwirkung, Vermerk « nach Abschluss »). */
export function lnNachAbschlussText(monat) {
  const t = lnLohnWirkungText(monat);
  return t ? (t.startsWith(UNGELESEN_TITEL) ? t : `nach Abschluss — ${t}`) : "";
}
