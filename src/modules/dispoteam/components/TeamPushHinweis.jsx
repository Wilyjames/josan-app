// ============================================================
//  07.11.2026 · TEAM — le bandeau des notifications (règle de le propriétaire) :
//  visible seulement tant qu'elles sont désactivées sur CET appareil.
//  Ce n'est PAS l'invite de l'accueil MA : pas de rythme, pas de « Später » enregistré,
//  aucune clé écrite (banc push-einladung-team-m1). « × » le cache pour la
//  séance seulement. Activer passe par le même chemin que partout (subscribeToPush).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { getPushStatus, subscribeToPush, pushProbeSenden } from "../../notifications/push.js";
import { teamPushHinweisSichtbar } from "../modern.js";
import DtIcon from "./DtIcon.jsx";

export default function TeamPushHinweis({ toast = null, statusVorgabe = null }) {
  const [status, setStatus] = useState(statusVorgabe);
  const [zu, setZu] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (statusVorgabe) return undefined;
    let lebt = true;
    getPushStatus().then((s) => { if (lebt) setStatus(s); }, () => {});
    return () => { lebt = false; };
  }, [statusVorgabe]);
  if (zu || !teamPushHinweisSichtbar(status)) return null;
  const aktivieren = async () => {
    setBusy(true);
    try {
      const r = await subscribeToPush();
      if (r && r.ok) { setStatus("aktiv"); if (toast) toast(tt("Benachrichtigungen aktiviert ✓ — eine Testnachricht kommt gleich.")); pushProbeSenden({ titel: "Josan", text: tt("Benachrichtigungen sind aktiv ✓") }).catch(() => {}); return; }   // 09.11 : la preuve tout de suite
      if (r && r.grund === "verweigert") setStatus("verweigert");
      if (toast) toast(tt(r && r.grund === "verweigert"
        ? "Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben."
        : "Aktivierung fehlgeschlagen — im Profil unter « Benachrichtigungen » erneut versuchen."), "warn");
    } catch (err) {
      if (toast) toast(String((err && err.message) || err), "err");
    } finally { setBusy(false); }
  };
  const blockiert = status === "verweigert";
  return (
    <div className="dt-push-hinweis" role="region" aria-label={tt("Benachrichtigungen")} data-anker="team.push">
      <span className="dt-push-hinweis-ic" aria-hidden="true"><DtIcon name="glocke" groesse={20} /></span>
      <span className="dt-push-hinweis-t">
        <b className="dt-push-lang">{tt("Benachrichtigungen über neue Nachrichten erhalten")}</b>
        {blockiert
          ? <span>{tt("Im Browser blockiert — in den Browser-Einstellungen erlauben.")}</span>
          : <button type="button" className="dt-push-hinweis-ja" onClick={aktivieren} disabled={busy} data-anker="team.push.ja">{busy ? "…" : <><span className="dt-push-lang">{tt("Benachrichtigungen aktivieren")}</span><span className="dt-push-kurz">{tt("Auf diesem Gerät aktivieren ›")}</span></>}</button>}
      </span>
      <button type="button" className="dt-push-hinweis-x" aria-label={tt("Ausblenden")} onClick={() => setZu(true)} data-anker="team.push.zu">×</button>
    </div>
  );
}
