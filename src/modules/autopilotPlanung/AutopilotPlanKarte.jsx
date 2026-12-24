// ============================================================
//  Z1 · AUTO-PLAN (14.12.2026) — LA CARTE DE L'AUTOPILOTE AU WOCHENPLAN : « Heute automatisch erledigt: n ».
//  AUS (autopilot:plan_1214 ou zwilling:autopilot_1214 ≠ « an » ; le niveau, le serveur le juge) : rien rendu, rien lu — la ligne d'hier, à l'octet.
//  AN : lit autopilot_planung_heute() (bureau de la Disposition actif ; 42501 sinon → rien affiché) et dit ce que le
//  serveur a fait SEUL aujourd'hui, avec la raison de chaque geste. Lecture refusée ou tombée : rien (aucune affirmation
//  sans donnée). Aucun nom, aucun montant. Habit premium de la maison (bleu nuit, doré, crème), jetons de l'app.
// ============================================================
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../i18n.js"; import { InsBlock } from "../gemeinsam/ImBlock.jsx";
import { autopilotPlanungSchalterAn } from "./schalter.js";

const sb = async () => (await import("../../supabase.js")).supabase;

/** La lecture du jour ; `null` si refusée, tombée ou clé AUS côté serveur. */
export async function autopilotHeuteLesen({ rpc = null } = {}) {
  try {
    const aufruf = rpc || (async () => (await sb()).rpc("autopilot_planung_heute"));
    const { data, error } = await aufruf();
    if (error || !data || data.an !== true) return null;
    return data;
  } catch { return null; }
}

const CSS = `
.apk{display:flex;flex-direction:column;gap:0.375rem;margin:0.5rem 0 0;padding:0.625rem 0.875rem;border:1px solid color-mix(in oklab,var(--nacht-gold) 45%,transparent);border-radius:0.75rem;background:linear-gradient(120deg,color-mix(in oklab,var(--navy) 92%,transparent),color-mix(in oklab,var(--navy) 78%,var(--nacht-gold)));color:var(--nacht-creme);min-width:0;box-sizing:border-box}
.apk-kopf{display:flex;flex-wrap:wrap;align-items:baseline;gap:0.25rem 0.625rem}
.apk-marke{font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--nacht-gold)}
.apk-zahl{font-size:var(--fs-md);font-weight:700;font-variant-numeric:tabular-nums}
.apk-l{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:0.1875rem}
.apk-l li{font-size:var(--fs-sm);line-height:1.45;overflow-wrap:anywhere;opacity:.92}
.apk-l b{font-variant-numeric:tabular-nums;color:var(--nacht-gold);font-weight:700}
`;

const uhr = (iso) => { try { return new Date(iso).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }); } catch { return ""; } };

/** Rendu pur (bancs et scènes). */
export function AutopilotPlanKarteAnsicht({ d }) {
  if (!d || d.an !== true) return null;
  const n = Number(d.heute_automatisch) || 0;
  const letzte = Array.isArray(d.letzte) ? d.letzte.slice(0, 5) : [];
  return (
    <section className="apk no-print" data-anker="autopilot.planung" aria-label={tt("Autopilot der Planung")}>
      <style>{CSS}</style>
      <div className="apk-kopf">
        <span className="apk-marke">{tt("Automatisch")}</span>
        <span className="apk-zahl">{tt("Heute automatisch erledigt")}: {n}</span>
      </div>
      {letzte.length ? (
        <ul className="apk-l">
          {letzte.map((e, k) => <li key={k}><b>{uhr(e.am)}</b> · {tt(e.grund)}{Number(e.anzahl) > 1 ? ` (${e.anzahl})` : ""}</li>)}
        </ul>
      ) : null}
    </section>
  );
}

function Gelesen() {
  const { data } = useQuery({ queryKey: ["autopilot-planung-heute"], queryFn: () => autopilotHeuteLesen(), staleTime: 60_000, refetchInterval: 300_000 });
  return data && data.an === true ? <InsBlock id="plan.autopilot" titel={tt("Heute automatisch erledigt")} zahl={Number(data.heute_automatisch) || 0}><AutopilotPlanKarteAnsicht d={data} /></InsBlock> : null;
}

/** AUS : aucun hook, aucun rendu (l'hôte d'hier, à l'octet, même sans QueryClient). */
export default function AutopilotPlanKarte({ an = undefined } = {}) {
  const ein = an === undefined ? autopilotPlanungSchalterAn() : !!an;
  return ein ? <Gelesen /> : null;
}
