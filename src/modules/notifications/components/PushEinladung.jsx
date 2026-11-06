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

export const EINLADUNG_RUHE_KEY = "josan.push.einladung.spaeter";
export const EINLADUNG_RUHE_TAGE = 14;

/** true, wenn « Später » auf diesem Gerät noch gilt. Nie ein Fehler (privates Fenster).
 *  06.11.2026 · Dispo-Team : eigene Ruhe (Schlüssel, Tage) — derselbe Weg. */
export function einladungRuht(jetzt = Date.now(), ruheKey = EINLADUNG_RUHE_KEY, ruheTage = EINLADUNG_RUHE_TAGE) {
  try {
    const t = Number(window.localStorage.getItem(ruheKey) || 0);
    return t > 0 && jetzt - t < ruheTage * 864e5;
  } catch { return false; }
}

/** Die Einladung erscheint NUR für ein bereites Gerät ohne Abo, das nicht « Später » gesagt hat. */
export const einladungZeigen = (status, ruht) => !ruht && status === "inaktiv";


// 06.11.2026 · Dispo-Team (Koordination) : dieselbe Einladung im Fenster
// « Team & Nachrichten », mit eigener Ruhe (7 Tage), eigenem Anker und
// eigenem Satz. Ohne diese Props bleibt alles wie auf der Startseite.
export default function PushEinladung({ toast = null, ruheKey = EINLADUNG_RUHE_KEY, ruheTage = EINLADUNG_RUHE_TAGE,
  anker = "start.push-einladung", titel = "Nichts mehr verpassen",
  satz = "Neue Schichten, Änderungen und Aufgaben direkt aufs Handy — auch wenn die App geschlossen ist.", klasse = "" }) {
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hinweis, setHinweis] = useState("");
  const [weg, setWeg] = useState(() => einladungRuht(Date.now(), ruheKey, ruheTage));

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
        <button type="button" className="push-einladung-spaeter" onClick={() => {
          try { window.localStorage.setItem(ruheKey, String(Date.now())); } catch { /* privates Fenster */ }
          setWeg(true); }}>{tt("Später")}</button>
      </div>
    </aside>
  );
  if (!einladungZeigen(status, weg)) return null;

  const spaeter = () => {
    try { window.localStorage.setItem(ruheKey, String(Date.now())); } catch { /* privates Fenster : nur für jetzt */ }
    setWeg(true);
  };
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
    <aside className={"push-einladung" + (klasse ? " " + klasse : "")} data-anker={anker} aria-label={tt("Benachrichtigungen")}>
      <span className="push-einladung-zeichen" aria-hidden="true">🔔</span>
      <div className="push-einladung-text">
        <b>{tt(titel)}</b>
        {satz ? <span>{tt(satz)}</span> : null}
        {hinweis ? <span className="push-einladung-hinweis" role="status">{hinweis}</span> : null}
      </div>
      <div className="push-einladung-knoepfe">
        <button type="button" className="push-einladung-ja" onClick={aktivieren} disabled={busy} data-anker={anker + ".ja"}>
          {busy ? "…" : tt("Benachrichtigungen aktivieren")}</button>
        <button type="button" className="push-einladung-spaeter" onClick={spaeter} disabled={busy}>{tt("Später")}</button>
      </div>
    </aside>
  );
}
