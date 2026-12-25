// 25.12.2026 — DIE FOTOS EINER UNTERKUNFT AUF IHRER KARTE. Das Feld `dateien` stand seit dem ersten Tag am Haus und war nirgends zu sehen. Ein Tipp öffnet die Vorschau der App.
import { useState } from "react"; import { tt } from "../../../i18n.js"; import { getFileStand } from "../../../lib/files.js"; import DateiVorschau from "../../../components/DateiVorschau.jsx";

export default function HausFotos1225({ dateien }) {
  const [offen, setOffen] = useState(null), [fehlt, setFehlt] = useState(""), l = (dateien || []).filter((d) => d && d.dateiId);
  const zeig = async (d) => { setFehlt(""); const r = (await getFileStand(d.dateiId).catch(() => null)) || {}; if (r.datei) setOffen({ d, datei: r.datei }); else setFehlt(tt("Das Foto ist gerade nicht lesbar.")); };
  if (!l.length) return null;
  return (
    <div className="uk-fakten" data-anker="unterkunft.haeuser.karte.fotos">
      {l.map((d, i) => <button key={d.dateiId} className="linkbtn" style={{ minHeight: 44 }} onClick={() => zeig(d)}>{l.length === 1 ? tt("Foto ansehen") : `${tt("Foto")} ${i + 1}`}</button>)}
      {fehlt && <span role="status">{fehlt}</span>}
      {offen && <DateiVorschau file={offen.datei} name={offen.d.name || tt("Foto")} onClose={() => setOffen(null)} />}
    </div>);
}
