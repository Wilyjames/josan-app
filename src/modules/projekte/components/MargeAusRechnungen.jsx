// P1 · 24.12.2026 — la marge d'un projet sans Auftragssumme : sur ses Rechnungen, dit comme tel (../auftragssumme1224.js).
// Trois états distincts : pas encore lu / lecture tombée ou refusée / aucune Rechnung.
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { DEMO, istTeamModus, sGet } from "../../../lib/storage.js";
import { leseFehlerFuer } from "../../../lib/leseFehler.js";
import { useAbgelehnt } from "../../../lib/leseAbgelehnt.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../../ln/rechnungRepository.js";
import { NACHTRAG_KEY } from "../logic.js";
import { LV_QK } from "../projektPremium.js";
import { margeZeile, rechnungenDesProjekts } from "../auftragssumme1224.js";

export default function MargeAusRechnungen({ projekt, kostenCt = 0 }) {
  const q = useQuery({ queryKey: LV_QK, queryFn: async () => {   // la même requête que le LV (même clé, même forme) : un seul chargement
    const [reg, zuordnung, nachtraege] = await Promise.all([sGet("state:rechnreg", { rows: [] }), sGet(RECHNUNG_ZUORDNUNG_KEY, {}), sGet(NACHTRAG_KEY, [])]);
    return { reg: (reg && reg.rows) || [], zuordnung: zuordnung || {}, nachtraege: Array.isArray(nachtraege) ? nachtraege : [] };
  } });
  const r = q.data ? rechnungenDesProjekts(projekt, q.data.reg) : null;
  const recht = useAbgelehnt("state:rechnreg", q.isSuccess && !q.data.reg.length && !DEMO && istTeamModus());   // vide : le serveur dit si c'est « rien » ou « pas le droit »
  const f = leseFehlerFuer("state:rechnreg");
  const z = margeZeile(r, kostenCt, recht === "nein" || (f && f.abgelehnt) ? "verboten" : q.isError || f ? "fehlt" : q.isSuccess && !recht ? "da" : "laedt");
  const rest = r && [...r.ohneBetrag.map((n) => `${n}: ${tt("ohne Betrag")}`), ...r.geteilt.map((n) => `${n}: ${tt("auch für ein anderes Projekt")}`)];
  return (<>
    {z.messbar ? <>
      <span className={"kf-chip " + (z.margeCt < 0 ? "rot" : "gruen")} data-testid="pj-marge-rechnungen">{tt("Marge nach Rechnungen")}: {euro(z.margeCt / 100)}</span>
      <span className="pa2-hinweis">{tt("Keine Auftragssumme eingetragen: gerechnet mit den gestellten Rechnungen")} ({z.anzahl} · {euro(z.nettoCt / 100)} {tt("netto")}).</span>
    </> : tt(z.text)}
    {rest && rest.length > 0 && <span className="pa2-hinweis">{tt("Nicht mitgezählt")}: {rest.join(", ")}</span>}
  </>);
}
