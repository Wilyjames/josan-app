// ANCIENS LOTS (23.12.2026) — le plan à venir d'un projet, et la trace d'un Nachtrag (règle et pourquoi : ../spur1223.js).
import { tt } from "../../../i18n.js";
import { euro, stunden } from "../../../lib/format.js";
import { berlinDatum } from "../../../lib/dates.js";
import { akteurPerson } from "../../../lib/verlauf.js";
import { planWochenFehlen } from "../../../lib/planUngelesen.js";
import { zahlDe } from "../logic.js";
import { planAbMorgen, planAbMorgenAn, nachtragSpur, nachtragSpurAn } from "../spur1223.js";

/** « Ab morgen geplant: 4 Schichten · 32,0 h · 1.600,00 € ». Un plan pas lu en entier se tait : la somme serait trop petite. */
export default function PlanAbMorgen({ ist, weeks = [] }) {
  if (!planAbMorgenAn() || planWochenFehlen(weeks)) return null;
  const v = planAbMorgen(ist);
  if (!v) return null;
  return (
    <div className="fns pj-erkl" data-anker="projekte.plan-ab-morgen">
      {tt("Ab morgen geplant")}: <b className="tnum">{v.schichten} {tt(v.schichten === 1 ? "Schicht" : "Schichten")} · {stunden(v.stunden)}{v.betrag != null ? ` · ${euro(v.betrag)}` : ""}</b>
      {" — "}{tt("noch nicht erbracht, zählt nicht als Ist.")}
    </div>);
}

const wert = (f, x) => (f === "betrag" ? euro(+x || 0) : f === "menge" ? zahlDe(+x || 0) : x == null || x === "" ? "–" : String(x));
const wer = (e) => [akteurPerson(e.akteur), e.ts ? berlinDatum(e.ts) : ""].filter(Boolean).map((x) => ` · ${x}`).join("");

/** Sous un Nachtrag : sa Stornierung avec son motif, et sa dernière correction, avant → après. */
export function NachtragSpur({ n }) {
  if (!nachtragSpurAn()) return null;
  const { geaendert, storniert } = nachtragSpur(n);
  if (!geaendert && !storniert) return null;
  return (<>
    {storniert && <div className="fns" data-anker="projekte.nachtrag-storniert">{tt("Storniert")}{wer(storniert)}{storniert.grund ? ` — ${storniert.grund}` : ""}</div>}
    {geaendert && <div className="fns" data-anker="projekte.nachtrag-geaendert">{tt("Geändert")}{geaendert.mal > 1 ? ` (${geaendert.mal}×)` : ""}{wer(geaendert)}
      {geaendert.felder.length ? " — " + geaendert.felder.map((f) => `${tt(f.wort)}: ${wert(f.feld, f.vorher)} → ${wert(f.feld, f.nachher)}`).join(" · ") : ""}</div>}
  </>);
}
