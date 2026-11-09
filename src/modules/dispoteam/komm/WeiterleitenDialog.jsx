// ============================================================
//  09.11.2026 · KOMM-12 · lot ④ — la fenêtre « Weiterleiten an … » : jusqu'à 5 fils cochés, « Senden ».
//  Gabarit de la maison (.modal-bg > .modal), rendue hors du cadre KOMM (createPortal dans KommTeam).
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { WEITER_MAX } from "./weiterleiten.js";

export default function WeiterleitenDialog({ ziele, text, onSenden, onZu }) {
  const [wahl, setWahl] = useState(() => new Set());
  const [q, setQ] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const f = q.trim().toLowerCase();
  const liste = ziele.filter((z) => !f || String(z.titel || "").toLowerCase().includes(f));
  const umschalten = (id) => setWahl((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else if (n.size < WEITER_MAX) n.add(id); return n; });
  const senden = async () => { setLaeuft(true); try { await onSenden([...wahl]); onZu(); } finally { setLaeuft(false); } };
  return (
    <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && onZu()}>
      <div className="modal tg-fenster tg-form km-weiter-fenster" role="dialog" aria-modal="true" aria-label={tt("Weiterleiten an …")} data-anker="team.weiterleiten.fenster">
        <div className="modal-h"><b className="tg-fenster-t">{tt("Weiterleiten an …")}</b>
          <button type="button" className="m-x" aria-label={tt("Schließen")} onClick={onZu}>×</button></div>
        <blockquote className="km-weiter-vorschau">{text}</blockquote>
        <input className="inp" placeholder={tt("Suchen")} aria-label={tt("Chat suchen")} value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="km-weiter-liste" role="group" aria-label={tt("Chats")}>
          {liste.map((z) => (
            <label key={z.id} className="km-weiter-ziel" data-anker={"team.weiterleiten.ziel." + z.id}>
              <input type="checkbox" checked={wahl.has(z.id)} disabled={!wahl.has(z.id) && wahl.size >= WEITER_MAX} onChange={() => umschalten(z.id)} />
              <span>{tt(z.titel)}</span>
            </label>))}
          {!liste.length && <div className="empty-l">{tt("Keine Chats")}</div>}
        </div>
        <div className="m-actions">
          <span className="km-weiter-zahl">{wahl.size + " / " + WEITER_MAX}</span>
          <button type="button" className="btn-ghost" onClick={onZu}>{tt("Abbrechen")}</button>
          <button type="button" className="btn-prim" disabled={!wahl.size || laeuft} title={!wahl.size ? tt("Mindestens einen Chat wählen") : undefined}
            onClick={senden} data-anker="team.weiterleiten.senden">{tt("Senden")}</button>
        </div>
      </div>
    </div>);
}
