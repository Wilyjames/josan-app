// P4-LN-AUTO (23.12.2026) — « Rechnung … übernehmen » à côté d'un LN sans facture (lib/lv/lnRechnungVorschlag1223.js).
// Vivant seulement sous la clé projekte:abruf_rechnung_vorschlag_1223 : AUS, rien n'est lu ni rendu. Lecture tombée : pas de proposition, le champ reste.
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { sGet } from "../../../lib/storage.js";
import { RECHNUNG_QK, rechnungRepository } from "../../ln/rechnungRepository.js";
import { abrufRechnungVorschlagAn, rechnungFuerAbruf, rechnungUebernehmen } from "../../../lib/lv/lnRechnungVorschlag1223.js";

export default function AbrufRechnungVorschlag({ a, projektId, onLos }) {
  return abrufRechnungVorschlagAn() && a && a.ln && projektId ? <Vorschlag a={a} projektId={projektId} onLos={onLos} /> : null;
}

function Vorschlag({ a, projektId, onLos }) {
  const doks = useQuery({ queryKey: ["projekte", "abruf-rechnung-dokumente"], queryFn: () => sGet("state:dokumente", []) });
  const zu = useQuery({ queryKey: RECHNUNG_QK, queryFn: () => rechnungRepository.list() });
  const [laeuft, setLaeuft] = useState(false);
  const nr = rechnungFuerAbruf(a, { dokumente: doks.data, zuordnung: zu.data, projektId });
  if (!nr) return null;
  return (
    <button type="button" className="btn-ghost sm" data-testid={`lv-rechnung-uebernehmen-${a.ln}`} style={{ minHeight: 44 }} disabled={laeuft}
      title={tt("Vom LN-Management für diese Baustelle bestätigt")}
      onClick={async () => { setLaeuft(true); try { await onLos(rechnungUebernehmen(a.ln, nr)); } finally { setLaeuft(false); } }}>
      {tt("Rechnung")} {nr} {tt("übernehmen")}</button>
  );
}
