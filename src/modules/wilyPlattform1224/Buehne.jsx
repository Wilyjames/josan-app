// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LA SCÈNE DE NUIT (onglet « Start ») : la ville, les fils d'or, la sphère, le salut.
//   · « Stand hh:mm Uhr » : l'heure de la dernière lecture réelle ; pas lue → rien (sa place est gardée) ;
//   · « Zwilling öffnen » et « Simulation » ouvrent la ville (« Simulation » : son mode, son mot) ; sans le droit de simuler, « Simulation » n'existe pas ; droit pas encore lu (null) : sa place
//     est gardée, muette ;
//   · au téléphone : deux étiquettes au plus, dans une rangée à elles au-dessus de la sphère (`.wpl-orte`) ; ailleurs, chacune à sa place ;
//   · les épingles (quatre au plus) : une maison, le nombre de choses qui y attendent la personne ; un clic l'ouvre dans la ville.
//     La maison où cela presse le plus est en or. Rien de lu : aucune épingle.
//  Toujours sombre, dans les deux thèmes, comme la ville. Le champ de Wily chevauche son bord bas (stil/feld.css).
//  Les trois images (ville, fils, sphère) sont un décor : elles vivent dans la feuille (stil/buehne.css), pas dans le document ; la nuit et le
//  salut se voient d'abord, le décor s'allume quand il est prêt (teile/licht.js).
// ============================================================
import Zeichen from "./teile/Zeichen.jsx";
import { useLicht } from "./teile/licht.js";

const ORTE_MAX = 4;

function Ort({ ort, platz, tt }) {
  const { name, zahl, aktiv, dringend, onClick } = ort, mitZahl = Number.isFinite(zahl);
  return (
    <button type="button" className="wpl-ort" data-platz={platz} data-aktiv={aktiv ? "" : undefined} data-dringend={dringend ? "" : undefined}
      aria-label={mitZahl ? `${name}: ${zahl} ${tt(zahl === 1 ? "Sache" : "Sachen")}` : name} onClick={() => onClick && onClick()}>
      <span>{name}{mitZahl ? <b>{zahl}</b> : null}</span>
    </button>
  );
}

export default function Buehne({ tt, gruss, name = "", stand = null, orte = [], darfPlanspiel = false, stadtOeffnen, planspielOeffnen }) {
  const pins = orte.slice(0, ORTE_MAX), licht = useLicht();
  return (
    <section className="wpl-buehne" data-anker="wily.buehne" {...licht} aria-label={tt("Mein digitaler Zwilling")}>
      <div className="wpl-buehne-stadt" aria-hidden="true" />
      <div className="wpl-buehne-oben">
        <p className="wpl-buehne-ueber"><span>{tt("Mein digitaler Zwilling")}</span>{stand ? <small>{tt("Stand")} {stand} {tt("Uhr")}</small> : <small data-leer="" aria-hidden="true" />}</p>
        <div className="wpl-buehne-tueren">
          <button type="button" className="wpl-glas" data-anker="wily.stadt" onClick={() => stadtOeffnen()}><Zeichen name="fokus" /><span>{tt("Zwilling öffnen")}</span></button>
          {darfPlanspiel ? <button type="button" className="wpl-glas" data-anker="wily.planspiel" onClick={() => planspielOeffnen()}><Zeichen name="box" /><span>{tt("Simulation")}</span></button>
            : darfPlanspiel === null ? <span className="wpl-glas" data-leer="" aria-hidden="true"><Zeichen name="box" /><span>{tt("Simulation")}</span></span> : null}
        </div>
      </div>
      <div className="wpl-buehne-mitte">
        <div className="wpl-kugel" aria-hidden="true"><div className="wpl-kugel-glas"><i /><i /><i /></div></div>
        <h2 className="wpl-gruss">{gruss}{name ? <>, <span><em>{name}</em>.</span></> : "."}</h2>
        <p className="wpl-einladung">{tt("Wie kann ich dir heute helfen?")}</p>
      </div>
      <div className="wpl-orte">{pins.map((o, i) => <Ort key={o.id} ort={o} platz={i + 1} tt={tt} />)}</div>
    </section>
  );
}
