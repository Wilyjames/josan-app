// ============================================================
//  08.10.2026 · WORTLAUT 474 — LA RANGÉE DES DÉPLIANTS DE LA DISPO.
//
//  Au téléphone en portrait, les panneaux de la Dispo (Planungsqualität,
//  Entfernungs-Matrix, Planungsassistent, Optimierbar, Plan / Ist…) passent
//  APRÈS la grille, repliés : une ligne chacun, le titre en petite capitale,
//  le compte à droite, un chevron. Ouvert, un panneau est borné en hauteur et
//  défile à l'intérieur (Wortlaut 442 et 457).
//
//  Au bureau, rien ne change : <DispoFalten> et <DispoFalte> rendent leurs
//  enfants tels quels, sans un seul nœud de plus.
//
//  L'ordre de la rangée vient de `DISPO_FALTEN` (lib/planung/dispoReihenfolge.js),
//  la seule source ; un enfant qui n'est pas un dépliant (une modale, une
//  saisie groupée) garde sa place, devant la rangée.
// ============================================================
import { Children, isValidElement } from "react";
import { DISPO_FALTEN } from "../../../lib/planung/dispoReihenfolge.js"; import { entlastenAn } from "../../../lib/hotfixEntlasten1215.js"; import EntlastenFalte, { EntlastenGruppe } from "../../../components/EntlastenFalte.jsx"; import { tt } from "../../../i18n.js"; import { InsBlock } from "../../gemeinsam/ImBlock.jsx";   // hotfix:entlasten_1215 (AUS : rien appelé)

/** seite:ein_block_1224, au bureau : ces panneaux vont dans le bloc unique du bas. Pas « Plan senden », ni un mode en cours (`offen`). */
const INS_BLOCK = new Set(["kosten", "frage", "qualitaet", "matrix", "saat", "reihenfolge", "fahrten", "optimierbar", "unterkunft", "planist", "zwilling"]);

/** Un panneau de la Dispo. Au bureau : ses enfants, tels quels. Au téléphone :
 *  un dépliant d'une ligne, fermé ; son corps borné défile à l'intérieur. Un
 *  panneau qui ne rend rien ne laisse pas de ligne vide (la feuille cache le
 *  dépliant dont le corps est vide). `offen` : un mode actif (le Zwilling
 *  allumé) se montre ouvert, il ne se cache pas derrière une ligne. */
export function DispoFalte({ k, titel, zahl = null, telefon = false, offen = false, children = null }) {
  if (!telefon && !offen && INS_BLOCK.has(k)) return <InsBlock id={`plan.${k}.${titel}`} titel={titel} zahl={k === "kosten" ? null : zahl} rang={DISPO_FALTEN.indexOf(k)}>{falte({ k, titel, zahl, telefon, offen, children })}</InsBlock>;
  return falte({ k, titel, zahl, telefon, offen, children });
}
function falte({ k, titel, zahl, telefon, offen, children }) {
  if (entlastenAn()) return <EntlastenFalte id={"plan." + k + "." + String(titel || "").replace(/[^a-zA-Z0-9äöüÄÖÜß]+/g, "-").toLowerCase()} titel={titel} standardOffen={offen} ohneKurz={k === "kosten"}>{children}</EntlastenFalte>;   /* hotfix:entlasten_1215 : au bureau aussi, une ligne repliée (Kosten : le titre seul, aucun chiffre de paie relu) */ if (!telefon) return <>{children}</>;
  if (children == null || children === false) return null;
  return (
    <details className="dispo-falte" data-anker="dispo.falte" data-falte={k} open={offen || undefined}>
      <summary className="dispo-falte-kopf" data-anker="dispo.falte.kopf">
        <span className="dispo-falte-titel">{titel}</span>
        {zahl != null && zahl !== "" ? <span className="dispo-falte-zahl" data-anker="dispo.falte.zahl">{zahl}</span> : null}
        <span className="dispo-falte-pfeil" aria-hidden="true">›</span>
      </summary>
      <div className="dispo-falte-koerper" data-anker="dispo.falte.koerper">{children}</div>
    </details>
  );
}

const FALTE_TITEL = { assistent: "Planungsassistent" }; const rang = (el) => {
  if (!isValidElement(el)) return -1;
  const k = el.props && (el.props.k || el.props.falteK);
  const i = k ? DISPO_FALTEN.indexOf(k) : -1;
  return i;
};

/** La rangée. Au bureau : les enfants dans l'ordre de la source, sans nœud.
 *  Au téléphone : ce qui n'est pas un dépliant d'abord (les modales gardent
 *  leur hôte), puis les dépliants dans l'ordre de `DISPO_FALTEN`. */
export function DispoFalten({ telefon = false, children = null }) {
  if (entlastenAn()) { const alle = Children.toArray(children); const frei = telefon ? alle.filter((c) => rang(c) < 0) : []; const falten = telefon ? alle.filter((c) => rang(c) >= 0).sort((a, b) => rang(a) - rang(b)) : alle; return <>{frei}<EntlastenGruppe>{falten.map((c) => (!telefon && isValidElement(c) && c.type !== DispoFalte && c.props && c.props.falteK ? <EntlastenFalte key={c.key || c.props.falteK} id={"plan." + c.props.falteK} titel={tt(FALTE_TITEL[c.props.falteK] || c.props.falteK)}>{c}</EntlastenFalte> : c))}</EntlastenGruppe></>; } if (!telefon) return <>{children}</>;   // hotfix:entlasten_1215 : les dépliants côte à côte (une colonne au téléphone) ; le Planungsassistent replié au bureau
  const alle = Children.toArray(children);
  const frei = alle.filter((c) => rang(c) < 0);
  const falten = alle.filter((c) => rang(c) >= 0).sort((a, b) => rang(a) - rang(b));
  return (
    <>
      {frei}
      <div className="dispo-falten no-print" data-anker="dispo.falten">
        {falten}
      </div>
    </>
  );
}

// Le composant de la rangée, par défaut (le banc de rendu hors ligne monte
// chaque fichier de composant par son export par défaut).
export default DispoFalten;
