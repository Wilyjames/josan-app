// ============================================================
//  M9 (30.11.2026) · C24 — LE MITARBEITER VOIT SON GESPRÄCHSTERMIN, sous sa demande (Anträge, MaAntragAktionen).
//  Sous antraege:gespraech_termin_ma_1130 seulement (AUS : rien n'est rendu, rien n'est lu). Un Gespräch
//  « genehmigt » : la ligne lit public.gespraech_termine_lesen (20261130170300 : les Termine de la session, MA
//  demandeur ou décideur, personne d'autre) et montre le sien — « 📅 Gesprächstermin: 15.12.2026, 23:30 · Büro ·
//  mit Tom Leiter ». En vue empruntée (nurLesen, viewAs) : AUCUN appel (la porte lit auth.uid(), pas la vue).
// ============================================================
import { useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { berlinZeit } from "../../../lib/dates.js";
import { gespraechTerminMaZeigen, gespraechTermineLesen, gespraechTerminText, istUnlesbar, GESPRAECH_UNLESBAR_TEXT } from "../gespraechTermin.js";   // ma-audit-fix-1208 G5 : « illisible » se dit
const Unlesbar = () => <div className="hint" data-anker="ma-gespraech-termin-unlesbar">📅 {tt(GESPRAECH_UNLESBAR_TEXT)}</div>;

function Zeile({ antrag }) {
  const [t, setT] = useState(null); const [unlesbar, setUnlesbar] = useState(false);
  const tabRunde = useTabellenRunde(/^team_anforderung$/); useEffect(() => {
    let lebt = true;
    gespraechTermineLesen().then((l) => { if (lebt) { setUnlesbar(istUnlesbar(l)); setT((l || []).find((x) => x && x.antrag_id === String(antrag.id).trim()) || null); } });
    return () => { lebt = false; };
  }, [antrag.id, tabRunde]);
  const text = gespraechTerminText(t, berlinZeit);
  if (!text) return unlesbar ? <Unlesbar /> : null;
  return <div className="hint" data-anker="ma-gespraech-termin"><b>📅 {tt("Gesprächstermin")}:</b> {text}{t.abgesagt ? " · " + tt("abgesagt") : ""}</div>;
}

export default function GespraechTerminMaZeile({ antrag, nurLesen = false }) {
  return gespraechTerminMaZeigen(antrag, nurLesen) ? (gespraechTermin2An() ? <Zeile2 antrag={antrag} /> : <Zeile antrag={antrag} />) : null;   // M9 C24-2 (hier : sous antraege:gespraech_termin_2_1201, la ligne dit l'état et le MA confirme ; AUS : la ligne d'hier)
}

// ============================================================
//  M9 (30.11.2026) · C24-2 — LA LIGNE AVEC SON ÉTAT, et l'accusé du MA (sous antraege:gespraech_termin_2_1201).
//  Lit gespraech_termine_lesen_2 (les siens seulement) : « 📅 Gesprächstermin: 15.12.2026, 23:30 · Büro · mit Tom
//  Leiter · verschoben · noch nicht bestätigt » ; bouton « Termin bestätigen » (gespraech_termin_bestaetigen, la
//  version lue — un Termin déplacé entre-temps : PT409, la ligne se relit). Abgesagt : la ligne le dit, pas de bouton.
// ============================================================
import { useCallback } from "react";
import { gespraechTermin2An, gespraechTermine2Lesen, gespraechTerminZustand, gespraechTerminBestaetigen, gespraechZustandText } from "../gespraechTermin.js";

function Zeile2({ antrag }) {
  const [t, setT] = useState(null);
  const [runde, setRunde] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState(""); const [unlesbar, setUnlesbar] = useState(false);
  const tabRunde = useTabellenRunde(/^team_anforderung$/); useEffect(() => {
    let lebt = true;
    gespraechTermine2Lesen().then((l) => { if (lebt) { setUnlesbar(istUnlesbar(l)); if (!istUnlesbar(l) || !t) setT((l || []).find((x) => x && x.antrag_id === String(antrag.id).trim()) || null); } });   // G5 : une relecture tombée ne fait pas disparaître le Termin déjà lu
    return () => { lebt = false; };
  }, [antrag.id, runde, tabRunde]);
  const bestaetigen = useCallback(async () => {
    setLaeuft(true); setFehler("");
    const r = await gespraechTerminBestaetigen(t);
    setLaeuft(false);
    if (!r.ok) setFehler(tt(r.fehler));
    setRunde((n) => n + 1);
  }, [t]);
  const text = gespraechTerminText(t, berlinZeit);
  if (!text) return unlesbar ? <Unlesbar /> : null;
  const z = gespraechTerminZustand(t);
  return (<div className="hint" data-anker="ma-gespraech-termin" data-zustand={z.abgesagt ? "abgesagt" : z.bestaetigt ? "bestaetigt" : "offen"}>
    <b>📅 {tt("Gesprächstermin")}:</b> {text} · {gespraechZustandText(t)}
    {!z.abgesagt && !z.bestaetigt && <> <button type="button" className="btn-ghost sm" data-anker="ma-gespraech-termin-bestaetigen" disabled={laeuft}
      onClick={bestaetigen}>✓ {tt("Termin bestätigen")}</button></>}
    {fehler && <span role="alert" data-anker="ma-gespraech-termin-fehler"> {fehler}</span>}
  </div>);
}
