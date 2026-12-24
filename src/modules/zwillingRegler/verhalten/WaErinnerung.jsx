// ============================================================
//  Z1 · HF3 annexe 5 (13.12.2026) — WHATSAPP : « Wann erinnern? » (clé zwilling:modul_verhalten_1213 ; AUS : rien, rien lu).
//  Pour l'écran WhatsApp (WhatsAppExport, src/legacy/App.jsx) : le montage passe par la couche App.jsx de F5b (garde de
//  modul-verhalten ① : aucun import de verhalten/ dans App.jsx hors couche arbitrée). Lit les réponses passées (state:conf2) seulement
//  sous la clé ; n'envoie rien : les boutons d'envoi de l'écran restent les seuls gestes.
// ============================================================
import { useMemo, useState } from "react"; import ZvhPlatz from "./ZvhPlatz.jsx";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { sGet } from "../../../lib/storage.js";
import { modulVerhaltenAn } from "./schalter.js";
import { erinnerungsPlan, ohnePlan, VORLAUF_H } from "./erinnerungZeitpunkt.js";
import { ZVH_CSS } from "./stil.js";
import { nichtAllesGeladen, LUECKE_TEXT } from "../../../lib/planUngelesen.js";

const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const MAX = 8;
const wann = (ms) => {
  const d = new Date(ms);
  return `${tt(TAGE[d.getDay()])} ${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}. ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
const WARUM = Object.freeze({
  langsam: "antwortet meist erst nach mehr als 24 Std.",
  vorlauf: `antwortet meist rasch — ${VORLAUF_H} Std. vor der ersten offenen Schicht`,
  standard: `keine Antwortgewohnheit bekannt — Standard: ${VORLAUF_H} Std. vor der ersten offenen Schicht`,
});

/** La liste « Wann erinnern? ». `an`, `conf2`, `jetzt` : bancs et scènes. */
export default function WaErinnerung({ week, eins, statusVon, waState, an = undefined, conf2 = undefined, jetzt = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const q = useQuery({ queryKey: ["bestaetigung", "zwilling-verhalten", "conf2"], queryFn: () => sGet("state:conf2", {}), enabled: ein && conf2 === undefined, staleTime: 60000 });
  const daten = conf2 !== undefined ? conf2 : q.data;
  const [alle, setAlle] = useState(false);
  const plan = useMemo(() => {
    if (!ein || !week || daten === undefined) return null;
    try { return erinnerungsPlan({ eins, statusVon, conf2: daten || {}, waState, monday: week.monday, jetzt: jetzt ? new Date(jetzt) : new Date() }); } catch { return null; }
  }, [ein, week, eins, statusVon, daten, waState, jetzt]);
  const ohne = useMemo(() => {
    if (!plan) return [];
    try { return ohnePlan({ eins, statusVon, waState, monday: week.monday, jetzt: jetzt ? new Date(jetzt) : new Date() }); } catch { return []; }
  }, [plan, week, eins, statusVon, waState, jetzt]);
  if (!plan) return ein && week && daten === undefined && !q.isError ? <ZvhPlatz name="wa" hoehe={187} /> : null;   // la lecture court : la place de la carte est gardée
  // l'heure d'envoi n'a pas pu être lue : ni « jetzt erinnern » ni « noch nicht bekommen », les deux seraient inventés
  if (nichtAllesGeladen("state:wa")) return <section className="zvh no-print" data-anker="zwilling.wa-erinnern" aria-label={tt("Zwilling · Wann erinnern?")}><style>{ZVH_CSS}</style><p className="zvh-sub">{tt(LUECKE_TEXT)}</p></section>;
  const sofort = plan.filter((p) => p.jetzt).length;
  const sicht = alle ? plan : plan.slice(0, MAX);
  return (
    <section className="zvh no-print" data-anker="zwilling.wa-erinnern" aria-label={tt("Zwilling · Wann erinnern?")}>
      <style>{ZVH_CSS}</style>
      <div className="zvh-kopf">
        <div className="zvh-kopf-t">
          <span className="zvh-ueber">{tt("Zwilling · Wann erinnern?")}</span>
          <h3 className="zvh-titel">{plan.length ? (sofort ? `${sofort} ${tt(sofort === 1 ? "Person jetzt erinnern" : "Personen jetzt erinnern")}` : tt("Heute muss niemand erinnert werden")) : tt(ohne.length ? "Noch niemand zu erinnern" : "Alle offenen Schichten sind beantwortet")}</h3>
          <p className="zvh-sub">{tt("Nach der Antwortgewohnheit der letzten 8 Wochen; ohne Gewohnheit gilt der Standard.")}</p>
          {ohne.length ? <p className="zvh-sub" data-anker="zwilling.wa-ohne-plan"><b>{`${ohne.length} ${tt(ohne.length === 1 ? "Person hat den Plan noch nicht bekommen" : "Personen haben den Plan noch nicht bekommen")}`}</b>{`: ${ohne.map((p) => p.name).join(", ")}. ${tt("Erst den Plan senden, dann erinnern.")}`}</p> : null}
        </div>
      </div>
      {plan.length ? (
        <ul className="zvh-liste" aria-label={tt("Wann erinnern?")}>
          {sicht.map((p) => (
            <li key={p.name} className="zvh-z" data-art={p.art} data-ton={p.jetzt ? "orange" : "ok"}>
              <span className="zvh-tag">{p.jetzt ? tt("jetzt") : wann(p.zeitpunktMs)}</span>
              <span className="zvh-was"><b>{p.name}</b>{` · ${p.offen} ${tt(p.offen === 1 ? "Schicht ohne Antwort" : "Schichten ohne Antwort")}`}</span>
              <span className="zvh-grund">{tt(WARUM[p.art])}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {plan.length > MAX ? <button type="button" className="zvh-k zvh-mehr" onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : "Alle zeigen")}{alle ? "" : ` (${plan.length})`}</button> : null}
    </section>
  );
}
