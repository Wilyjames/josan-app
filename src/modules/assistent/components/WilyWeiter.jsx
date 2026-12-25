// S1 25.12.2026 (josan:wily_denkt_weiter_1225) — unter einer ausgeführten Karte : was als Nächstes kommt, jeder Schritt mit seiner Wirkung und seinem Knopf, dazu « Alles machen ».
import { tt } from "../../../i18n.js";
export default function WilyWeiter({ schritte = [], busy = false, onMachen }) {
  const alle = schritte.filter((s) => s.alle); if (!schritte.length) return null;
  return (
    <div className="ja-rueck" data-anker="assistent.weiter">
      <p className="ja-quelle">{tt("Das kommt als Nächstes")}</p>
      {schritte.map((s) => (
        <div key={s.satz} className="jab-zurueck">
          <button type="button" className="ja-chip" data-anker="assistent.weiter.schritt" disabled={busy} onClick={() => onMachen([s])}>{s.text}</button>
          {s.wirkung ? <p className="jab-sub">{s.wirkung}</p> : null}
        </div>
      ))}
      {alle.length > 1 ? <button type="button" className="ja-btn ja-btn-stark" data-anker="assistent.weiter.alle" disabled={busy} onClick={() => onMachen(alle)}>{tt("Alles machen")}</button> : null}
    </div>
  );
}
