// ============================================================
//  LN · LA TÊTE ET LES SOUS-ONGLETS DE LA NOUVELLE STRUCTURE (M9, 03.12, lot LN-STRUKTUR C ; clé ln:struktur_1203, AUS).
//  Montés par LnManagementView SEULEMENT sous AN, à la place de LnKopf, des quatre tuiles et du bandeau d'onglets.
//   · LnStrukturKopf : la ligne de tête — quatre chiffres cliquables (au téléphone, la maison efface les tuiles — décision
//     du 09.11 — et les mêmes compteurs sont sur les pilules des zones) (Zu prüfen · Fehlend · Abrechnung · Woche x/y), chacun
//     ouvre sa zone, et « Fehlende anmahnen » (le même geste que LnKopf et la barre d'hier : mgmt.anmahnen) ; rien d'autre.
//     Les chiffres viennent de kopfZahlen (lnStruktur.js) : des COMPTEURS de LN, aucun montant, aucune Zeiterfassung.
//   · LnStrukturReiter : les sous-onglets de la zone ouverte (seule la zone ouverte est rendue). Chaque bouton garde
//     l'ancre et le badge qu'il portait dans le bandeau d'hier (ln-volet-praesenz, ln-volet-postfach, …) : aucune ancre
//     n'est renommée.
//  Les zones elles-mêmes (cinq cartes) : LnBereiche, avec gruppen = LN_ZONEN — le composant d'hier, inchangé.
// ============================================================
import { tt } from "../../../i18n.js";
import KpiKachel from "../../../components/KpiKachel.jsx";
import { C } from "../../../styles.js";
import { LN_NEU_LABEL, LN_STRUKTUR_ANKER, kopfSchritt, zoneSegs, zoneVonSeg } from "../lnStruktur.js";
import { LN_REITER_LABEL } from "../lnBereiche.js";

export default function LnStrukturKopf({ wocheTag = "", zahlen, laedt = false, onZone, onAnmahnen }) {
  const z = zahlen || { pruefen: 0, fehlend: 0, abrechnung: 0, woche: { komplett: 0, gesamt: 0 } };
  const v = (n) => (laedt ? "…" : n);
  const schritt = kopfSchritt(z, laedt);
  const anker = (id) => (schritt === id ? "ln.kopf-schritt" : `ln.kopf-${id}`);
  const oeffne = (id) => () => onZone && onZone(id);
  return (<>
    <header className="ln-kopf" data-anker="ln.kopf" data-ln-struktur="an">
      <div className="ln-kopf-text">
        <span className="ln-kopf-ueber">{tt("Leistungsnachweise")}{wocheTag ? ` · ${wocheTag}` : ""}</span>
        <h2 className="ln-kopf-titel">{tt("Leistungsnachweise")}</h2>
      </div>
    </header>
    <div className="kpis" data-anker="ln.kopf-zahlen">
      <KpiKachel l="Zu prüfen" v={laedt ? "…" : z.pruefenMindestens ? `≥ ${z.pruefen}` : z.pruefen} c={z.pruefen ? C.blue : C.slate} titel="Zu prüfen öffnen" onOpen={oeffne("pruefen")} anker={anker("pruefen")} />
      <KpiKachel l="Fehlend" v={v(z.fehlend)} c={z.fehlend ? C.red : C.green} titel="Fehlende Leistungsnachweise öffnen" onOpen={oeffne("fehlend")} anker={anker("fehlend")} />
      <KpiKachel l="Abrechnung" v={v(z.abrechnung)} c={z.abrechnung ? C.amber : C.green} titel="Abrechnung öffnen" onOpen={oeffne("abrechnung")} anker="ln.kopf-abrechnung" />
      <KpiKachel l="Tage komplett" v={laedt ? "…" : `${z.woche.komplett}/${z.woche.gesamt}`} c={C.prim} titel="Woche öffnen" onOpen={oeffne("woche")} anker="ln.kopf-woche" />
    </div>
    {/* le geste, hors de l'en-tête (que la feuille de la maison efface, szene.js) et hors des tuiles (effacées au téléphone,
        décision du 09.11) : toujours visible, au bureau comme au téléphone */}
    {typeof onAnmahnen === "function" &&
      <div className="ln-struktur-aktionen no-print">
        <button type="button" className="btn-dark" data-anker="ln.kopf-anmahnen" onClick={onAnmahnen}>⏰ {tt("Fehlende anmahnen")}</button>
      </div>}
  </>);
}

/** Les sous-onglets de la zone ouverte. `badge` : { seg: nombre } ; `extra` : { seg: nœud } (ex. « +n in anderen Wochen »). */
export function LnStrukturReiter({ seg, setSeg, da = () => true, badge = {}, extra = {}, reiterRef }) {
  const zone = zoneVonSeg(seg);
  const segs = zoneSegs(zone, da);
  if (segs.length < 2) return null;
  return (
    <div className="plan-toolbar no-print" data-ln-zone={zone}>
      <div className="seg2 wrap ln-reiter" ref={reiterRef}>
        {segs.map((s) => {
          const n = badge[s] || 0;
          return (
            <button key={s} type="button" className={seg === s ? "on" : ""} data-anker={LN_STRUKTUR_ANKER[s]} data-ln-seg={s} onClick={() => setSeg(s)}>
              {tt(LN_NEU_LABEL[s] || LN_REITER_LABEL[s] || s)}
              {n > 0 && <span className="seg-badge" aria-label={`${n} ${tt("offen")}`} title={`${n} ${tt("offen")}`}>{n}</span>}
              {extra[s] || null}
            </button>);
        })}
      </div>
    </div>);
}
