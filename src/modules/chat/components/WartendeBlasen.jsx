// MA-TELEFON 23.12.2026 — les messages encore sur le téléphone (kanalWarten.js), en bas du fil, avec « wartet auf Netz ».
import { klartextBreit } from "../../../lib/klartextBreit.js";
import { kanalWarten } from "../kanalWarten.js";
export default function WartendeBlasen({ zeilen = [], tt = (s) => s, liste = kanalWarten }) {
  return zeilen.map((e) => (
    <div key={e.id} className="mx-bm me" data-anker="kanal-wartet" data-id={e.id}>
      <div className="mx-bb"><span className="mx-txt">{e.text}</span>
        <span className="mx-tm2" role="status">{e.fehler ? "⚠ " + tt("Nicht gesendet") + ": " + klartextBreit(tt(e.fehler)) : "⏳ " + tt("wartet auf Netz")}
          {e.fehler && <button type="button" className="mx-mini" onClick={() => liste.verwerfen(e.id)}>{tt("Entfernen")}</button>}</span></div>
    </div>));
}
