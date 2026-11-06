// ============================================================
//  PushEinladung — 03.11.2026 (Inhaber : « décide selon ton Vorschlag »).
//
//  BEFUND (Prod, 02.11., lesend) : die Kette läuft, aber nur 5 Geräte haben
//  ein Abo — die meisten Empfänger bekommen nichts aufs Handy, weil sie die
//  Benachrichtigungen nie eingeschaltet haben (die Karte dafür liegt tief im
//  Profil).
//  WAS : auf der Startseite (Disposition « Lage », Mitarbeiter « Heute ») eine
//  ruhige Einladung — NUR wenn dieses Gerät bereit wäre (getPushStatus ===
//  « inaktiv » : Browser kann, Server-Kette bereit, kein Abo, nicht blockiert).
//  Ein Knopf « Aktivieren » (derselbe Weg wie PushOptIn : subscribeToPush),
//  ein « Später » (14 Tage Ruhe auf DIESEM Gerät). Kein Zwang, kein Dialog
//  beim Laden : die Erlaubnis fragt der Browser erst nach dem Antippen.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { getPushStatus, subscribeToPush } from "../push.js";
import { iosOhneInstallation, installHinweisZeigen } from "../iosInstallation.js";   // E5 : iPhone ohne Installation
import { berlinTag } from "../../../lib/dates.js";

// ------------------------------------------------------------
//  LAUF 4 · ma-erreichbarkeit · D5 (06.11.2026, Wilfrid) — « à la connexion
//  d'une MA sans abonnement, une invite claire, une fois par jour au plus ».
//  Remplace la règle du 03.11 (« Später » = 14 jours de silence) : mesuré en
//  prod, 5 comptes MA sur 81 abonnés, et l'invite n'était montée que sur
//  « Heute » alors que l'app de la MA s'ouvre sur « Plan ». Désormais le JOUR
//  (Berlin) où l'invite s'est montrée — ou où l'on a dit « Später » — est noté,
//  et elle se tait jusqu'au lendemain. La clé reste la même : une ancienne
//  marque (un horodatage) se lit par son jour, donc ne tait plus 14 jours.
// ------------------------------------------------------------
export const EINLADUNG_RUHE_KEY = "josan.push.einladung.spaeter";

/** true, si l'invite s'est déjà montrée (ou « Später ») AUJOURD'HUI (Berlin) sur cet appareil. Nie ein Fehler. */
export function einladungRuht(jetzt = Date.now()) {
  try {
    const t = Number(window.localStorage.getItem(EINLADUNG_RUHE_KEY) || 0);
    return t > 0 && berlinTag(new Date(t)) === berlinTag(new Date(jetzt));
  } catch { return false; }
}
/** Note le jour : l'invite s'est montrée (ou « Später »). */
export function einladungMerken(jetzt = Date.now()) {
  try { window.localStorage.setItem(EINLADUNG_RUHE_KEY, String(jetzt)); } catch { /* privates Fenster : nur für jetzt */ }
}

/** Die Einladung erscheint NUR für ein bereites Gerät ohne Abo, das nicht « Später » gesagt hat. */
export const einladungZeigen = (status, ruht) => !ruht && status === "inaktiv";


export default function PushEinladung({ toast = null }) {
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hinweis, setHinweis] = useState("");
  const [weg, setWeg] = useState(() => einladungRuht());

  //  D5 : le jour se note dès que l'invite (activer, ou iPhone : installer) se montre.
  const sichtbar = !weg && (status === "inaktiv" || installHinweisZeigen(status, weg, iosOhneInstallation()));
  useEffect(() => { if (sichtbar) einladungMerken(); }, [sichtbar]);
  useEffect(() => {
    if (weg) return undefined;
    let lebt = true;
    getPushStatus().then((s) => { if (lebt) setStatus(s); }, () => {});
    return () => { lebt = false; };
  }, [weg]);

  if (installHinweisZeigen(status, weg, iosOhneInstallation())) return (
    <aside className="push-einladung" data-anker="start.push-installieren" aria-label={tt("Benachrichtigungen")}>
      <span className="push-einladung-zeichen" aria-hidden="true">📲</span>
      <div className="push-einladung-text">
        <b>{tt("Benachrichtigungen aufs iPhone")}</b>
        <span>{tt("Auf dem iPhone kommen Benachrichtigungen nur in der installierten App: Teilen-Symbol → „Zum Home-Bildschirm“, dann die App vom Home-Bildschirm öffnen.")}</span>
      </div>
      <div className="push-einladung-knoepfe">
        <a className="push-einladung-ja" href="/download/" data-anker="start.push-installieren.ja">{tt("So geht’s")}</a>
        <button type="button" className="push-einladung-spaeter" onClick={() => { einladungMerken(); setWeg(true); }}>{tt("Später")}</button>
      </div>
    </aside>
  );
  if (!einladungZeigen(status, weg)) return null;

  const spaeter = () => { einladungMerken(); setWeg(true); };
  const aktivieren = async () => {
    setBusy(true);
    try {
      const r = await subscribeToPush();
      if (r && r.ok) { if (toast) toast(tt("Benachrichtigungen aktiviert ✓")); setWeg(true); return; }
      const wort = tt(r && r.grund === "verweigert"
        ? "Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben."
        : "Aktivierung fehlgeschlagen — im Profil unter « Benachrichtigungen » erneut versuchen.");
      if (toast) toast(wort, "warn"); else setHinweis(wort);
    } catch (err) {
      const wort = String((err && err.message) || err);
      if (toast) toast(wort, "err"); else setHinweis(wort);
    } finally { setBusy(false); }
  };

  return (
    <aside className="push-einladung" data-anker="start.push-einladung" aria-label={tt("Benachrichtigungen")}>
      <span className="push-einladung-zeichen" aria-hidden="true">🔔</span>
      <div className="push-einladung-text">
        <b>{tt("Nichts mehr verpassen")}</b>
        <span>{tt("Neue Schichten, Änderungen und Aufgaben direkt aufs Handy — auch wenn die App geschlossen ist.")}</span>
        {hinweis ? <span className="push-einladung-hinweis" role="status">{hinweis}</span> : null}
      </div>
      <div className="push-einladung-knoepfe">
        <button type="button" className="push-einladung-ja" onClick={aktivieren} disabled={busy} data-anker="start.push-einladung.ja">
          {busy ? "…" : tt("Benachrichtigungen aktivieren")}</button>
        <button type="button" className="push-einladung-spaeter" onClick={spaeter} disabled={busy}>{tt("Später")}</button>
      </div>
    </aside>
  );
}
