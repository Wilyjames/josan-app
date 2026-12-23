// ============================================================
//  07.11.2026 · TEAM-CHAT ÉTAPE 4 — réagir à un message (Team v37).
//  Appui long 420 ms ou clic droit → la barre 👍 ❤️ 😂 😮 😢 🙏 ; double-clic
//  → 👍 ; « ☺ » au survol (souris). Sous la bulle : les comptes, le nom de
//  qui a réagi en title. Le même emoji retire. Le serveur garde la porte du
//  fil (team_reaktion_setzen) ; un refus revient en toast, l'écran se recale.
// ============================================================
import { REAKTIONEN, meineReaktion } from "../reaktionen.js";

/** Sous la bulle : la barre (si ouverte), les comptes, « ☺ » au survol. */
export default function ReaktionenUnter({ rk, id, tt, gesperrt = false }) {
  if (!rk || rk.aus || !id) return null;
  const liste = rk.von(id);
  const zu = !!gesperrt;
  return (
    <>
      {rk.offen === id && !zu && (
        <div className="rk-leiste" role="toolbar" aria-label={tt("Reagieren")} data-anker="chat.reaktion.leiste"
          onKeyDown={(e) => { if (e.key === "Escape") rk.setOffen(null); }}>
          {REAKTIONEN.map((r) => (
            <button key={r} type="button" className={"rk-wahl" + (meineReaktion(liste) === r ? " an" : "")} aria-pressed={meineReaktion(liste) === r}
              onClick={() => rk.waehlen(id, r)} title={tt("Reagieren")}>{r}</button>
          ))}
          <button type="button" className="rk-zu" aria-label={tt("Schließen")} onClick={() => rk.setOffen(null)}>×</button>
        </div>
      )}
      {(liste.length > 0 || !zu) && (
        <div className="rk-zeile">
          {liste.map((r) => (
            <button key={r.emoji} type="button" className={"rk-chip" + (r.meine ? " an" : "")} disabled={zu} aria-pressed={r.meine}
              title={r.wartet ? tt(r.wartet === "fehler" ? "Nicht angenommen" : "wartet auf Netz") : r.namen.join(", ")} data-wartet={r.wartet} onClick={() => rk.waehlen(id, r.emoji)} data-anker="chat.reaktion.chip">
              <span aria-hidden="true">{r.emoji}</span> {r.anzahl}{r.wartet && <> <span aria-label={tt(r.wartet === "fehler" ? "Nicht angenommen" : "wartet auf Netz")}>{r.wartet === "fehler" ? "⚠" : "⏳"}</span></>}
            </button>
          ))}
          {!zu && <button type="button" className="rk-plus no-print" aria-label={tt("Reagieren")} title={tt("Reagieren")}
            onClick={() => rk.setOffen(rk.offen === id ? null : id)} data-anker="chat.reaktion.plus">☺</button>}
        </div>
      )}
    </>
  );
}
