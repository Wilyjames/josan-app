// A1 · 25.12.2026 — Le bureau a proposé d'autres jours pour l'Urlaub : la personne répond ici, par un bouton (datumVorschlag.js).
import { useState } from "react";
import { tt } from "../../../i18n.js"; import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";
import { abwesenheitAenderungTor, zeilenSchreiber } from "../repository.js";
import { vorschlagOffen, vorschlagStand, zeitraumWort } from "../datumVorschlag.js";

export default function MaDatumVorschlag({ antrag, name = "", maId = null, nurLesen = false }) {
  const [gesagt, setGesagt] = useState(""), [laeuft, setLaeuft] = useState(false), [fehler, setFehler] = useState("");
  const offen = vorschlagOffen(antrag), stand = gesagt || vorschlagStand(antrag);
  if (stand && !(offen && !gesagt)) return antrag.status === "rueckfrage" || antrag.status === "eingereicht" || antrag.status === "in_pruefung"
    ? <div className="hint" data-anker="ma-datum-gesagt">{tt(stand === "ja" ? "Du hast Ja gesagt. Das Büro entscheidet jetzt." : "Du hast Nein gesagt. Das Büro meldet sich.")}</div> : null;
  if (!offen) return null;
  const antworten = async (ja) => {
    setLaeuft(true); setFehler("");
    try { const r = await abwesenheitAenderungTor.datumAntworten({ id: antrag.id, wer: name || antrag.name, ja, maId, schreibe: zeilenSchreiber(antrag.id) }); if (r.ok) setGesagt(ja ? "ja" : "nein"); else setFehler(r.text); }
    catch (e) { setFehler(fehlerKlartext(e) || "Nicht gespeichert. Bitte noch einmal."); }
    setLaeuft(false);
  };
  const zu = laeuft || nurLesen, titel = nurLesen ? tt("In der Ansicht nur lesen") : undefined;
  return (<div data-anker="ma-datum-vorschlag" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", margin: "6px 0" }}>
    <b style={{ flex: "1 1 100%" }}>{tt("Neue Tage")}: {zeitraumWort(offen.von, offen.bis)}</b>
    <button type="button" className="btn-prim sm" data-anker="ma-datum-ja" disabled={zu} title={titel} onClick={() => antworten(true)}>{tt("Ja, passt")}</button>
    <button type="button" className="btn-ghost sm" data-anker="ma-datum-nein" disabled={zu} title={titel} onClick={() => antworten(false)}>{tt("Nein, passt nicht")}</button>
    {fehler && <span role="alert" className="hint">{tt(fehler)}</span>}
  </div>);
}
