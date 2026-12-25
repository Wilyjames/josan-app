// 25.12.2026 (ordre du Chef) — la ligne « KW 50: 3 von 12 · Alle Wochen zeigen » quand une autre semaine est choisie en haut. Règle : ../kopfWoche1225.js.
import { tt } from "../../../i18n.js"; import "../../gemeinsam/wocheOben1225.css";
export default function KopfWocheZeile({ filter, n, von, Knopf = "button" }) {   // Knopf : unter dem Nur-Lesen-Schutz ein Knopf, der nur liest (Fuhrpark, LeseKnopf)
  if (!von || !filter || !filter.kopf || !filter.kopf.andere) return null; const kw = filter.kopf.titel || `KW ${Number(filter.kopf.key.split("W")[1])}`, alles = filter.kopf.alle || "Alle Wochen";
  return (<p className="hint no-print" role="status" data-anker="kraftstoff.kopf-woche">
    {filter.an ? `${kw}: ${n} ${tt("von")} ${von}` : tt(alles)}{" · "}
    <Knopf {...(Knopf === "button" ? { type: "button" } : {})} className="linkbtn" onClick={() => filter.setAlle(!filter.alle)}>{filter.an ? tt(`${alles} zeigen`) : `${tt("Nur")} ${kw} ${tt("zeigen")}`}</Knopf></p>);
}
