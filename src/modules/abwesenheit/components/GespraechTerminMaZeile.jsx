// ============================================================
//  M9 (30.11.2026) · C24 — LE MITARBEITER VOIT SON GESPRÄCHSTERMIN, sous sa demande (Anträge, MaAntragAktionen).
//  Sous antraege:gespraech_termin_ma_1130 seulement (AUS : rien n'est rendu, rien n'est lu). Un Gespräch
//  « genehmigt » : la ligne lit public.gespraech_termine_lesen (20261130170300 : les Termine de la session, MA
//  demandeur ou décideur, personne d'autre) et montre le sien — « 📅 Gesprächstermin: 15.12.2026, 23:30 · Büro ·
//  mit Tom Leiter ». En vue empruntée (nurLesen, viewAs) : AUCUN appel (la porte lit auth.uid(), pas la vue).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinZeit } from "../../../lib/dates.js";
import { gespraechTerminMaZeigen, gespraechTermineLesen, gespraechTerminText } from "../gespraechTermin.js";

function Zeile({ antrag }) {
  const [t, setT] = useState(null);
  useEffect(() => {
    let lebt = true;
    gespraechTermineLesen().then((l) => { if (lebt) setT((l || []).find((x) => x && x.antrag_id === String(antrag.id).trim()) || null); });
    return () => { lebt = false; };
  }, [antrag.id]);
  const text = gespraechTerminText(t, berlinZeit);
  if (!text) return null;
  return <div className="hint" data-anker="ma-gespraech-termin"><b>📅 {tt("Gesprächstermin")}:</b> {text}{t.abgesagt ? " · " + tt("abgesagt") : ""}</div>;
}

export default function GespraechTerminMaZeile({ antrag, nurLesen = false }) {
  return gespraechTerminMaZeigen(antrag, nurLesen) ? <Zeile antrag={antrag} /> : null;
}
