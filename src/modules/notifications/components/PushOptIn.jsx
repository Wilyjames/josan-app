// ============================================================
//  PushOptIn — carte opt-in Web Push du profil Mitarbeiter
//  (PLAN-V2 §4.5/§5, phase P2). L'hôte l'enveloppe dans sa
//  section (« BENACHRICHTIGUNGEN ») ; ici : état + action.
//
//  États affichés : aktiv (chip verte + désactiver) · inaktiv
//  (bouton activer) · verweigert (bloqué navigateur) ·
//  unsupported · kein_schluessel / kein_sw (serveur pas prêt).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { getPushStatus, subscribeToPush, unsubscribeFromPush } from "../push.js";

const HINWEIS = {
  verweigert: "Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben.",
  unsupported: "Dieser Browser unterstützt keine Push-Benachrichtigungen. Auf dem iPhone zuerst die App zum Startbildschirm hinzufügen.",
  kein_schluessel: "Push ist auf diesem Server noch nicht eingerichtet — kommt mit dem neuen Server.",
  kein_sw: "Push ist auf diesem Server noch nicht eingerichtet — kommt mit dem neuen Server.",
};

export default function PushOptIn({ toast }) {
  const [status, setStatus] = useState("laedt");
  const [busy, setBusy] = useState(false);

  const lade = () => { getPushStatus().then(setStatus).catch(() => setStatus("unsupported")); };
  useEffect(lade, []);

  const aktivieren = async () => {
    setBusy(true);
    try {
      const r = await subscribeToPush();
      if (r.ok) { if (toast) toast(tt("Benachrichtigungen aktiviert ✓")); }
      else if (r.grund === "verweigert") { if (toast) toast(tt("Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben."), "warn"); }
      else if (toast) toast(tt(HINWEIS[r.grund] || "Aktivierung fehlgeschlagen"), "warn");
    } catch (err) { if (toast) toast(String(err && err.message || err), "err"); }
    setBusy(false); lade();
  };

  const deaktivieren = async () => {
    setBusy(true);
    try {
      await unsubscribeFromPush();
      if (toast) toast(tt("Benachrichtigungen ausgeschaltet"));
    } catch (err) { if (toast) toast(String(err && err.message || err), "err"); }
    setBusy(false); lade();
  };

  if (status === "laedt") return <div className="hint">…</div>;

  if (status === "aktiv") {
    return (
      <div>
        <div className="drow">
          <span className="st-chip genehmigt">{tt("aktiv")}</span>
          <span className="grow">{tt("Push-Benachrichtigungen sind aktiv — du wirst sofort informiert, wenn sich dein Plan ändert.")}</span>
        </div>
        <button className="btn-ghost" style={{ marginTop: "var(--sp-2)" }} disabled={busy} onClick={deaktivieren}>
          {busy ? "…" : tt("Benachrichtigungen deaktivieren")}
        </button>
      </div>
    );
  }

  if (status !== "inaktiv") {
    return <div className="hint">{tt(HINWEIS[status] || HINWEIS.unsupported)}</div>;
  }

  return (
    <div>
      <div className="hint" style={{ marginBottom: 10 }}>
        {tt("Erhalte eine Nachricht auf dein Handy, sobald sich dein Plan ändert — auch wenn die App geschlossen ist.")}
      </div>
      <button className="btn-prim" style={{ width: "auto" }} disabled={busy} onClick={aktivieren}>
        {busy ? "…" : "🔔 " + tt("Benachrichtigungen aktivieren")}
      </button>
    </div>
  );
}
