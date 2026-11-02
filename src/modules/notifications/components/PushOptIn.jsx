// ============================================================
//  PushOptIn — carte opt-in Web Push du profil Mitarbeiter
//  (PLAN-V2 §4.5/§5, phase P2). L'hôte l'enveloppe dans sa
//  section (« BENACHRICHTIGUNGEN ») ; ici : état + action.
//
//  États affichés : aktiv (chip verte + test + désactiver) · inaktiv
//  (bouton activer) · verweigert (bloqué navigateur) ·
//  unsupported · kein_schluessel / kein_sw / nicht_bereit (serveur pas prêt).
//
//  24.09.2026 (chaine push, decision de Wilfrid) : « aktiv » ne se dit plus
//  sur la seule foi du navigateur. getPushStatus relit le serveur (cet
//  appareil, ce compte) et la chaine de CE monde (horloge, secret, dernier
//  tour reussi) ; tant que la chaine ne peut rien livrer, la carte le dit
//  (« nicht_bereit ») et n offre aucun geste. Le bouton de test envoie une
//  notification a CET appareil seul : la preuve que la personne peut se
//  donner elle-meme.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { getPushStatus, subscribeToPush, unsubscribeFromPush, pushProbeSenden } from "../push.js";

const HINWEIS = {
  verweigert: "Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben.",
  unsupported: "Dieser Browser unterstützt keine Push-Benachrichtigungen. Auf dem iPhone zuerst die App zum Startbildschirm hinzufügen.",
  kein_schluessel: "Push ist auf diesem Server noch nicht eingerichtet — kommt mit dem neuen Server.",
  kein_sw: "Push ist auf diesem Server noch nicht eingerichtet — kommt mit dem neuen Server.",
  nicht_bereit: "Push-Benachrichtigungen sind auf diesem Server gerade nicht in Betrieb — die Glocke in der App zeigt weiterhin alles.",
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

  const testen = async () => {
    setBusy(true);
    try {
      //  Le titre reste celui de la marque (pose par la base) ; le texte vient
      //  de l ecran, deja dans la langue du lecteur.
      const r = await pushProbeSenden({ text: tt("Push funktioniert auf diesem Gerät.") });
      if (r && r.ok) { if (toast) toast(tt("Testbenachrichtigung angefordert — sie kommt in spätestens einer Minute.")); }
      else if (r && r.grund === "zu_oft") { if (toast) toast(tt("Zu viele Versuche — bitte einen Moment warten und erneut versuchen."), "warn"); }
      else { if (toast) toast(tt("Aktivierung fehlgeschlagen"), "warn"); lade(); }
    } catch (err) { if (toast) toast(String(err && err.message || err), "err"); }
    setBusy(false);
  };

  if (status === "laedt") return <div className="hint">…</div>;

  if (status === "aktiv") {
    return (
      <div>
        <div className="drow">
          <span className="st-chip genehmigt" data-anker="push.aktiv">{tt("aktiv")}</span>
          <span className="grow">{tt("Push-Benachrichtigungen sind aktiv — du wirst sofort informiert, wenn sich dein Plan ändert.")}</span>
        </div>
        <button className="btn-ghost" style={{ marginTop: "var(--sp-2)" }} disabled={busy} onClick={deaktivieren}>
          {busy ? "…" : tt("Benachrichtigungen deaktivieren")}
        </button>
        <button type="button" className="linkbtn" style={{ marginTop: "var(--sp-2)", display: "block" }} disabled={busy} onClick={testen}>
          {tt("Testbenachrichtigung senden")}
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
      <button className="btn-prim" data-anker="push.aktivieren" style={{ width: "auto" }} disabled={busy} onClick={aktivieren}>
        {busy ? "…" : "🔔 " + tt("Benachrichtigungen aktivieren")}
      </button>
    </div>
  );
}
