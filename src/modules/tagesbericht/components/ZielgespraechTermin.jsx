// ============================================================
//  TAGESBERICHT · « Termin vorschlagen » dans la carte d'un Zielgespräch de la GF (26.11.2026), SOUS la clé propre
//  tagesbericht:zielgespraech_termin (et la chaîne du Zielgespräch). Monté seulement pour la GF qui a ouvert l'entretien
//  (`eigen_gf`) tant qu'il est « geplant ». Trois champs : date (DatumFeld de la maison, préremplie avec la date de
//  l'entretien), heure (ZeitWahl du module), lieu (60 signes). « Termin senden » pose le Termin dans le fil à deux du
//  Dispo-Team, titre neutre « Gespräch » (zielgespraechTermin.js). Rien n'est écrit dans le Zielgespräch.
// ============================================================
import DatumFeld from "../../../components/DatumFeld.jsx";
import { useId, useState } from "react";
import { tt } from "../../../i18n.js";
import ZeitWahl from "./ZeitWahl.jsx";
import { terminId, terminVorschlagen, TERMIN_ORT_MAX } from "../zielgespraechTermin.js";
import { planGrenzen } from "../zielgespraech.js";
import { zielgespraechRepository } from "../zielgespraechRepository.js";
import { zielgespraechNeuLaden } from "../zielgespraechHooks.js";

export default function ZielgespraechTermin({ g, heute }) {
  const basis = "tb-zgtermin-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const [offen, setOffen] = useState(false);
  const [datum, setDatum] = useState(g && g.datum ? g.datum : "");
  const [zeit, setZeit] = useState(null);
  const [ort, setOrt] = useState("");
  const [id, setId] = useState(() => terminId());
  const [m, setM] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const pg = planGrenzen(heute);
  if (!offen) {
    return (
      <div className="tb-zg-aktionen">
        <button type="button" className="tb-knopf" aria-expanded="false" aria-controls={basis} onClick={() => setOffen(true)}>{tt("Termin vorschlagen")}</button>
        {m ? <span className={m.fehler ? "tb-fehler" : "tb-gespeichert"} role={m.fehler ? "alert" : "status"}>{m.text}</span> : null}
      </div>
    );
  }
  const senden = async () => {
    if (laeuft) return;
    setLaeuft(true);
    // M3 audit-fix 08.12 (22) : une exception (réseau) ne reste plus muette, le bouton se rend toujours, et l'inscription
    // du Termin au Gespräch (terminRefSchreiben) se vérifie avant de dire « vorgeschlagen ».
    try {
      const r = await terminVorschlagen({ personId: g.profil_id, datum, zeit: zeit || "", ort, id });
      if (r && r.ok) {
        let ref = null;
        try { ref = await zielgespraechRepository.terminRefSchreiben(g, r.id); } catch { ref = { fehler: true }; }
        zielgespraechNeuLaden(); setOffen(false); setId(terminId());
        setM(ref && ref.fehler ? { text: tt("Termin im Chat vorgeschlagen — am Gespräch aber nicht vermerkt. Bitte neu laden und prüfen."), fehler: true }
          : { text: tt("Termin im Chat vorgeschlagen"), fehler: false });
      } else setM({ text: (r && r.fehler) || tt("Termin nicht gesendet"), fehler: true });
    } catch { setM({ text: tt("Termin nicht gesendet"), fehler: true }); } finally { setLaeuft(false); }
  };
  return (
    <div className="tb-zg-teil" id={basis} role="group" aria-labelledby={basis + "-t"}>
      <h5 id={basis + "-t"}>{tt("Termin vorschlagen")}</h5>
      <p className="tb-zg-meta">{tt("Der Termin erscheint im Chat zu zweit im Team, mit dem Titel „Gespräch“.")}</p>
      <label className="tb-feld-label" htmlFor={basis + "-d"}>{tt("Datum")}</label>
      <DatumFeld id={basis + "-d"} className="tb-ziel-eingabe" min={heute || undefined} max={pg.max || undefined} value={datum} onChange={(e) => setDatum(e.target.value)} />
      <ZeitWahl id={basis + "-z"} label={tt("Uhrzeit")} wert={zeit} onChange={(v) => setZeit(v)} />
      <label className="tb-feld-label" htmlFor={basis + "-o"}>{tt("Ort")}</label>
      <input id={basis + "-o"} className="tb-ziel-eingabe" type="text" maxLength={TERMIN_ORT_MAX} value={ort} onChange={(e) => setOrt(e.target.value)} />
      <div className="tb-zg-aktionen">
        <button type="button" className="tb-knopf tb-knopf-prim" disabled={laeuft} onClick={senden}>{tt("Termin senden")}</button>
        <button type="button" className="tb-knopf" onClick={() => setOffen(false)}>{tt("Abbrechen")}</button>
      </div>
      {m ? <span className={m.fehler ? "tb-fehler" : "tb-gespeichert"} role={m.fehler ? "alert" : "status"}>{m.text}</span> : null}
    </div>
  );
}
