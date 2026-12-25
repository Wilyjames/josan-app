// S1 25.12.2026 (josan:wily_denkt_weiter_1225) — unter einer ausgeführten Karte : was als Nächstes kommt. Eine Zeile je Schritt : was, die Wirkung, ein Knopf ; dazu « Alles machen ».
import { tt } from "../../../i18n.js"; import "./wilyWeiter.css";
export default function WilyWeiter({ schritte = [], busy = false, onMachen }) {
  const alle = schritte.filter((s) => s.alle); if (!schritte.length) return null;
  return (
    <section className="wily-weiter" data-anker="assistent.weiter" aria-label={tt("Das kommt als Nächstes")}>
      <h3>{tt("Das kommt als Nächstes")}</h3>
      <ul>{schritte.map((s) => (
        <li key={s.satz}>
          <span><b>{s.text}</b>{s.wirkung ? <small>{s.wirkung}</small> : null}</span>
          <button type="button" className="ja-btn" data-anker="assistent.weiter.schritt" disabled={busy} aria-label={`${tt(s.alle ? "Machen" : "Ansehen")}: ${s.text}`} onClick={() => onMachen([s])}>{tt(s.alle ? "Machen" : "Ansehen")}</button>
        </li>
      ))}</ul>
      {alle.length > 1 ? <button type="button" className="ja-btn ja-btn-stark" data-anker="assistent.weiter.alle" disabled={busy} onClick={() => onMachen(alle)}>{tt(alle.length === schritte.length ? "Alles machen" : `Diese ${alle.length} machen`)}</button> : null}
    </section>
  );
}
