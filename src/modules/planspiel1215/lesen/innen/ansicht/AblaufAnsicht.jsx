// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — LA VUE DE L'INTÉRIEUR D'UN ABLAUF (clé planspiel:ablauf_innen_1218, AUS).
//  Rend la sortie de lesen/innen/ablauf.js#lesenInnenAblauf avec InnenAnsicht, plus deux bandes propres à l'Ablauf :
//   · le curseur de la semaine (KW précédente / suivante / cette semaine) au-dessus des objets ;
//   · les Abläufe suivants (« weiter »), chacun ouvrable (onAblauf), sous les objets.
//  Paie : InnenAnsicht montre le titre et « Lohn: manuell » ; aucune bande, aucun pas.
//  Aucun hook, aucun état, aucune écriture : l'hôte (PLANSPIEL, host/**) tient le curseur et lit la clé.
//  PROPS : innen, onKw(kw), onAblauf(id), + celles d'InnenAnsicht (pfad, onZiel, onZurueck, thema, nacht, aktionen, anker, filter).
// ============================================================
import { faul } from "../../../../../components/FaulerBildschirm.jsx"; import { planKonzeptAn } from "../../../host/plan1222/tor.js";   /* PLAN 22.12 (planspiel:plan_konzept_1222 ; AUS : à l'octet) */
import InnenAnsicht, { kwText } from "./InnenAnsicht.jsx";
import { form1220 } from "./innenForm1220.js";   import { knopfGrund } from "../../../../../lib/fixKnopfGrund1220.js";   /* fix:knopf_grund_1220 (AUS : à l'octet) */

export { ABLAUF_INNEN_SCHALTER } from "../ablauf.js";
const ImHaus = faul(() => import("../../../host/plan1222/ablaeufe/ansicht/ImHaus.jsx"), { still: true });   // la porte commune : un morceau introuvable ne fait pas tomber l'écran

function Woche({ woche, onKw }) {
  if (!woche || typeof woche.kw !== "string") return null;
  const geh = (kw) => (typeof onKw === "function" && kw ? () => onKw(kw) : undefined);
  return (
    <nav className="pi-leiste" aria-label="Woche">
      <button type="button" className="pi-knopf" disabled={!geh(woche.vor)} title={knopfGrund(!geh(woche.vor), "Keine frühere Woche verfügbar")} onClick={geh(woche.vor)}>
        <span aria-hidden="true">←</span> {kwText(woche.vor)}
      </button>
      <span className="pi-kw" aria-current="date">{kwText(woche.kw)}</span>
      <button type="button" className="pi-knopf" disabled={!geh(woche.nach)} title={knopfGrund(!geh(woche.nach), "Keine spätere Woche verfügbar")} onClick={geh(woche.nach)}>
        {kwText(woche.nach)} <span aria-hidden="true">→</span>
      </button>
      {woche.heute && woche.heute !== woche.kw && (
        <button type="button" className="pi-knopf" onClick={geh(woche.heute)}>Diese Woche</button>
      )}
    </nav>
  );
}

function Weiter({ innen, onAblauf }) {
  const ziele = (Array.isArray(innen.weiter) ? innen.weiter : []).filter((w) => w && typeof w.id === "string");
  if (!ziele.length) return null;
  return (
    <section aria-label="Nächste Abläufe">
      <h2 className="pi-k">Danach</h2>
      <ul className="pi-liste">
        {ziele.map((w) => (
          <li key={w.id} className="pi-zeile">
            {typeof onAblauf === "function"
              ? <button type="button" className="pi-knopf" onClick={() => onAblauf(w.id)}>{form1220(w.titel || w.id)} <span aria-hidden="true">→</span></button>
              : <span className="pi-t">{form1220(w.titel || w.id)}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AblaufAnsicht({ innen, onKw, onAblauf, ...rest }) {
  const I = innen && typeof innen === "object" ? innen : { verweigert: true };
  if (I.unbekannt) return <InnenAnsicht {...rest} innen={{ domaene: "ablauf", titel: "Ablauf", objekte: [], links: [], ablaeufe: [], signale: [], gesten: [], nichtGelesen: [{ id: "ablauf", text: "Ablauf nicht im Katalog." }] }} />;
  const band = !I.verweigert && !I.paie;
  return (
    <InnenAnsicht {...rest} innen={I}
      vorObjekten={band ? (planKonzeptAn() ? <><Woche woche={I.woche} onKw={onKw} /><ImHaus ablaufId={I.ablaufId} /></> : <Woche woche={I.woche} onKw={onKw} />) : null}
      nachObjekten={band ? <Weiter innen={I} onAblauf={onAblauf} /> : null} />
  );
}
