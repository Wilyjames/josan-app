// MA-TELEFON 23.12.2026 — la réponse à une Übergabe, encore sur le téléphone : ce qui a été répondu, et le retour en arrière.
import { tt } from "../../../i18n.js";
import { ANTWORT_WORT, uebergabeWarten } from "../uebergabeWarten.js";
export default function UebergabeWartet({ e, knopf = "btn-ghost sm" }) {
  if (!e || !e.id) return null;
  return <div role="status" data-anker="material-uebergabe-wartet" data-id={e.id}>
    <p className="mx-hint2">{e.fehler ? <>⚠ {tt("Nicht angenommen")}: {tt(e.fehler)}</> : <>⏳ <b>{tt(ANTWORT_WORT[e.details && e.details.annahme] || "Antwort")}</b> · {tt("wartet auf Netz und geht von allein raus")}</>}</p>
    <button type="button" className={knopf} data-a="uebNeu" onClick={() => { uebergabeWarten.verwerfen(e.id); }}>{e.fehler ? tt("Entfernen") : tt("Antwort ändern")}</button>
  </div>;
}
