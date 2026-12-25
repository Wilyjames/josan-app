// ============================================================
//  LN · L'EN-TÊTE ET LES ONGLETS DE LA NOUVELLE STRUCTURE (M9, 03.12, lots LN-STRUKTUR C / C-3 ; clé ln:struktur_1203, AUS).
//  Montés par LnManagementView SEULEMENT sous AN, à la place de LnKopf et du bandeau d'onglets d'hier.
//  C-3 (refus de la propriétaire, 03.12 : « C'est quoi ça ? Où est la ligne des menus horizontale comme dans chaque module ? ») :
//  plus de tuiles chiffrées ni de grandes cartes de zone. LE COUPLE DE CHAQUE MODULE (Projekte, Material, Kraftstoff,
//  Fuhrpark, Mitteilungen) — les MÊMES composants, la MÊME feuille :
//   · gemeinsam/ModulKopf.jsx   : header.mod-kopf — Ressort · semaine, titre, la phrase du stand ; aucun geste flottant
//     (« Fehlende anmahnen » vit dans la section Fehlend) ;
//   · gemeinsam/ModulBereiche.jsx : nav.mod-bereiche — les cinq zones en pilules, le compteur « à faire » en pastille,
//     rien sous les noms (la feuille de la maison efface .mod-bereich-unter).
//  Sous ui:entete_alle (enteteVueAn « ln » → `band`), les zones passent dans la bande du Ressort (useModulBandMelden de la
//  vue) : ici, rien — exactement comme MaterialModulKopf.
//  Les chiffres viennent de kopfZahlen (lnStruktur.js) : des COMPTEURS de LN, aucun montant, aucune Zeiterfassung.
//   · LnStrukturReiter : la seconde ligne (plan-toolbar > .seg2, comme Material) — les sous-onglets de la zone ouverte ;
//     chaque bouton garde l'ancre et le badge d'hier. `hinweis` : une ligne discrète de la zone (Woche : « x/y Tage komplett »).
// ============================================================
import { tt } from "../../../i18n.js";
import ModulKopf from "../../gemeinsam/ModulKopf.jsx";
import ModulBereiche from "../../gemeinsam/ModulBereiche.jsx";
import { LN_NEU_LABEL, LN_STRUKTUR_ANKER, LN_ZONEN, zoneSegs, zoneVonSeg } from "../lnStruktur.js";
import { lnZahlenSatz } from "../lnZahlen1223.js";
import { LN_REITER_LABEL } from "../lnBereiche.js";

/** La phrase du stand, sous le titre (comme « 0 Projekte · 0 Nachträge offen ») : ce qui reste à faire, zone par zone. */
export function kopfSatz(z, laedt = false) {
  if (laedt || !z) return "";
  return [`${z.pruefenMindestens ? "≥ " : ""}${z.pruefen || 0} ${tt("zu prüfen")}`, z.fehlen == null ? `${z.fehlend || 0} ${tt("fehlend")}` : lnZahlenSatz({ ...z, pruefen: 0 }) || `0 ${tt("fehlen")}`,
    `${z.abrechnung || 0} ${tt("in der Abrechnung offen")}`].join(" · ");
}

export default function LnStrukturKopf({ wocheTag = "", zahlen, laedt = false, seg = "", onWahl, da = () => true, band = false }) {
  if (band) return null;
  const z = zahlen || { pruefen: 0, fehlend: 0, abrechnung: 0 };
  return (<>
    <ModulKopf anker="ln" ueber={`${tt("Leistungsnachweise")}${wocheTag ? ` · ${wocheTag}` : ""}`} titel="Leistungsnachweise" satz={kopfSatz(z, laedt)} />
    <ModulBereiche anker="ln" bereiche={LN_ZONEN} aktiv={zoneVonSeg(seg)} da={da} onWahl={onWahl}
      reiterLabel={{ ...LN_REITER_LABEL, ...LN_NEU_LABEL }}
      zahlen={laedt ? {} : { pruefen: z.pruefen || 0, ausgabe: z.ausgabe || 0, fehlend: z.fehlend || 0, abrechnung: z.abrechnung || 0 }} />
  </>);
}

/** Les sous-onglets de la zone ouverte. `badge` : { seg: nombre } ; `extra` : { seg: nœud } (ex. « +n in anderen Wochen »). */
export function LnStrukturReiter({ seg, setSeg, da = () => true, badge = {}, extra = {}, reiterRef, hinweis = {}, aktion = null }) {
  const zone = zoneVonSeg(seg);
  const segs = zoneSegs(zone, da);
  const zeile = hinweis[zone] ? <span className="fns ln-struktur-hinweis" data-anker={`ln.struktur.hinweis-${zone}`}>{hinweis[zone]}</span> : null;
  if (segs.length < 2) return zeile ? <div className="plan-toolbar no-print" data-ln-zone={zone}>{zeile}</div> : null;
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
      {zeile}
      {aktion}
    </div>);
}
