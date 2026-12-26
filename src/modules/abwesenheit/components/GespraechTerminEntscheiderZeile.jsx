// ============================================================
//  M9 (30.11.2026) · C24-2 — LE DÉCIDEUR VOIT ET TIENT SON GESPRÄCHSTERMIN, sous la demande accordée (liste des Anträge).
//  Sous antraege:gespraech_termin_2_1201 ET antraege:gespraech_termin_ma_1130 seulement (AUS : rien n'est rendu, rien
//  n'est lu). Lit gespraech_termine_lesen_2 (tout décideur voit tous les Termine) : « 📅 Gesprächstermin: 15.12.2026, 23:30 · Büro ·
//  mit Anna Arndt · verschoben · bestätigt ». Deux gestes :
//   · « Verschieben » : la boîte (modus verschieben, pré-remplie en heure de Berlin) → gespraech_termin_verschieben avec
//     la version lue (un autre poste plus rapide : PT409, la ligne le dit et se relit) ;
//   · « Absagen » : en deux temps (« Wirklich absagen? ») → gespraech_termin_absagen (la ligne reste, abgesagt).
//  Le serveur juge tout (règle de décision c15_e21) ; en vue empruntée (nurLesen) : rien.
//  MONTAGE : la ligne de la demande dans la liste du décideur est écrite dans src/legacy/App.jsx (aucun point de
//  montage de module pour un Gespräch accordé) — couche GESPRAECH2 (docs/tagesbericht/GESPRAECH2-APP-PATCH.md, l.403 et l.13540, aucune ligne neuve), posée par la coordination.
// ============================================================
import { useCallback, useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { berlinZeit } from "../../../lib/dates.js";
import { gespraechTerminEntscheiderZeigen, gespraechTermine2Lesen, gespraechTerminText, gespraechTerminZustand,
  gespraechTerminVerschieben, gespraechTerminAbsagen, gespraechIsoNachLokal, gespraechZustandText } from "../gespraechTermin.js";
import { gespraechTermin2Fragen } from "../gespraechTerminFrage.js";

function Zeile({ antrag, fragen, vorgabe }) {
  const [t, setT] = useState(vorgabe);
  const [runde, setRunde] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  const [sicher, setSicher] = useState(false);
  const [fehler, setFehler] = useState("");
  const tabRunde = useTabellenRunde(/^team_anforderung$/); useEffect(() => {
    let lebt = true;
    gespraechTermine2Lesen().then((l) => { if (lebt) setT((l || []).find((x) => x && x.eigene && x.antrag_id === String(antrag.id).trim()) || null); });
    return () => { lebt = false; };
  }, [antrag.id, runde, tabRunde]);
  const nach = (r) => { setLaeuft(false); setSicher(false); setFehler(r && !r.ok ? tt(r.fehler) : ""); setRunde((n) => n + 1); };
  const verschieben = useCallback(async () => {
    const ende = t && t.ende ? gespraechIsoNachLokal(t.ende).slice(11) : "";
    const antwort = await (fragen || gespraechTermin2Fragen)({ modus: "verschieben", name: antrag.name,
      vorher: { lokal: gespraechIsoNachLokal(t && t.beginn), bis: ende, ort: (t && t.ort) || "" } });
    if (!antwort) return;
    setLaeuft(true);
    nach(await gespraechTerminVerschieben(t, antwort));
  }, [t, antrag.name, fragen]);
  const absagen = useCallback(async () => { setLaeuft(true); nach(await gespraechTerminAbsagen(t)); }, [t]);
  const text = gespraechTerminText(t, berlinZeit);
  if (!text) return null;
  const z = gespraechTerminZustand(t);
  return (<div className="hint" data-anker="gespraech-termin-entscheider" data-zustand={z.abgesagt ? "abgesagt" : z.bestaetigt ? "bestaetigt" : "offen"}
    onClick={(ev) => ev.stopPropagation()}>
    <b>📅 {tt("Gesprächstermin")}:</b> {text} · {gespraechZustandText(t)}
    {!z.abgesagt && <span className="no-print" style={{ display: "inline-flex", gap: 6, marginLeft: 6 }}>
      {sicher
        ? <><span>{tt("Wirklich absagen?")}</span>
          <button type="button" className="linkbtn" style={{ color: "var(--st-gefahr)" }} disabled={laeuft} onClick={absagen} data-anker="gespraech-termin-absagen-ja">{tt("Ja, absagen")}</button>
          <button type="button" className="linkbtn" disabled={laeuft} onClick={() => setSicher(false)}>{tt("Nein")}</button></>
        : <><button type="button" className="linkbtn" disabled={laeuft} onClick={verschieben} data-anker="gespraech-termin-verschieben">{tt("Verschieben")}</button>
          <button type="button" className="linkbtn" style={{ color: "var(--st-gefahr)" }} disabled={laeuft} onClick={() => setSicher(true)} data-anker="gespraech-termin-absagen">{tt("Absagen")}</button></>}
    </span>}
    {fehler && <span role="alert" data-anker="gespraech-termin-entscheider-fehler"> {fehler}</span>}
  </div>);
}

// `fragen`, `vorgabe` : banc seulement (la boîte simulée ; le Termin déjà lu, rendu sans attendre l'effet).
export default function GespraechTerminEntscheiderZeile({ antrag, nurLesen = false, fragen = null, vorgabe = null }) {
  return gespraechTerminEntscheiderZeigen(antrag, nurLesen) ? <Zeile antrag={antrag} fragen={fragen} vorgabe={vorgabe} /> : null;
}
