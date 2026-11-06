/* eslint-disable react-refresh/only-export-components -- l'invite partage ses décisions pures avec son banc (comme QrCode.jsx) */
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
//
//  06.11.2026 · rappels-push (P2 et relance, RAPPELS-PUSH/PLAN.md §4 quater) :
//  le rythme vit dans einladungRhythmus.js — « Später » dégressif (lendemain,
//  puis 7 jours, puis 30), une invite par jour tous endroits confondus, remise
//  à zéro une fois abonné ; P2 : navigateur bloqué → une ligne qui explique,
//  tous les 14 jours ; sur PC sans téléphone, la carte QR (PushAufsHandy) a la
//  priorité et l'invite se retire.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { getPushStatus, subscribeToPush } from "../push.js";
import { iosOhneInstallation, installHinweisZeigen } from "../iosInstallation.js";   // E5 : iPhone ohne Installation
import { SPAETER_KEY, einladungRuht as rhythmusRuht, einladungMerken, spaeterMerken, zuruecksetzen, tagFrei, tagBelegen, verweigertRuht, verweigertMerken } from "../einladungRhythmus.js";
import { istMobil, pushAbdeckungLesen } from "../pushAbdeckung.js";

export const EINLADUNG_RUHE_KEY = SPAETER_KEY;

/** true, wenn « Später » auf diesem Gerät noch gilt (Rhythmus : morgen, 7 Tage, 30 Tage). Nie ein Fehler. */
export function einladungRuht(jetzt = Date.now()) { return rhythmusRuht(jetzt); }
export { einladungMerken };   // D5 (ma-erreichbarkeit) : montrée = tue le reste du jour

/** Die Einladung erscheint NUR für ein bereites Gerät ohne Abo, das nicht « Später » gesagt hat. */
export const einladungZeigen = (status, ruht) => !ruht && status === "inaktiv";

/** Sur PC (pas un téléphone) dont le compte n'a aucun téléphone abonné : la carte QR passe d'abord. */
export const qrHatVorrang = (mobil, abdeckung) =>
  !mobil && !!abdeckung && !!abdeckung.eigen && abdeckung.eigen.handy === false;

/** Ce que montre l'invite : "einladung" | "verweigert" | null. Une seule par jour (frei), jamais avant la carte QR. */
export function einladungArt({ status, ruht, verweigertRuht: vRuht, frei, qrHatVorrang: qr }) {
  if (!frei || qr) return null;
  if (status === "verweigert") return vRuht ? null : "verweigert";
  return einladungZeigen(status, ruht) ? "einladung" : null;
}

/** P2 : le navigateur a bloqué. Une ligne qui explique, sans bouton qui insiste. */
export function VerweigertZeile({ onOk }) {
  return (
    <aside className="push-einladung" data-anker="start.push-blockiert" aria-label={tt("Benachrichtigungen")}>
      <span className="push-einladung-zeichen" aria-hidden="true">🔕</span>
      <div className="push-einladung-text">
        <b>{tt("Benachrichtigungen sind im Browser blockiert")}</b>
        <span>{tt("Schloss-Symbol neben der Adresse → „Benachrichtigungen“ → „Erlauben“, dann die Seite neu laden.")}</span>
      </div>
      <div className="push-einladung-knoepfe">
        <a className="push-einladung-ja" href="/download/" data-anker="start.push-blockiert.ja">{tt("So erlaubst du sie")}</a>
        <button type="button" className="push-einladung-spaeter" onClick={onOk}>{tt("Ok")}</button>
      </div>
    </aside>
  );
}

export default function PushEinladung({ toast = null }) {
  const [mobil] = useState(() => istMobil());
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hinweis, setHinweis] = useState("");
  const [weg, setWeg] = useState(() => einladungRuht());
  const [vRuht, setVRuht] = useState(() => verweigertRuht());
  // Sur PC, on attend la réponse du serveur avant de décider (sinon l'invite clignote puis cède à la carte QR).
  const [abdeckung, setAbdeckung] = useState(undefined);

  useEffect(() => {
    let lebt = true;
    getPushStatus().then((s) => { if (lebt) setStatus(s); }, () => {});
    if (!mobil) pushAbdeckungLesen().then((a) => { if (lebt) setAbdeckung(a); }, () => { if (lebt) setAbdeckung(null); });
    return () => { lebt = false; };
  }, [mobil]);
  useEffect(() => { if (status === "aktiv") zuruecksetzen(); }, [status]);

  const bereit = mobil || abdeckung !== undefined;
  const wer = "einladung";   // l'endroit qui prend le jour (plafond) ; la fenêtre Team (dispoteam) dira "team" à l'union
  const frei = tagFrei(wer);
  const qr = qrHatVorrang(mobil, abdeckung);
  const ios = bereit && frei && !qr && installHinweisZeigen(status, weg, iosOhneInstallation());
  const art = bereit ? einladungArt({ status, ruht: weg, verweigertRuht: vRuht, frei, qrHatVorrang: qr }) : null;
  const sichtbar = ios || !!art;
  //  D5 : le jour se note dès que l'invite (activer, ou iPhone : installer) se montre ; et elle prend le jour (plafond).
  useEffect(() => { if (sichtbar) einladungMerken(); }, [sichtbar]);
  useEffect(() => { if (sichtbar) tagBelegen(wer); }, [sichtbar, wer]);
  useEffect(() => { if (art === "verweigert") verweigertMerken(); }, [art]);
  const spaeterGeste = () => { spaeterMerken(); setWeg(true); };

  if (ios) return (
    <aside className="push-einladung" data-anker="start.push-installieren" aria-label={tt("Benachrichtigungen")}>
      <span className="push-einladung-zeichen" aria-hidden="true">📲</span>
      <div className="push-einladung-text">
        <b>{tt("Benachrichtigungen aufs iPhone")}</b>
        <span>{tt("Auf dem iPhone kommen Benachrichtigungen nur in der installierten App: Teilen-Symbol → „Zum Home-Bildschirm“, dann die App vom Home-Bildschirm öffnen.")}</span>
      </div>
      <div className="push-einladung-knoepfe">
        <a className="push-einladung-ja" href="/download/" data-anker="start.push-installieren.ja">{tt("So geht’s")}</a>
        <button type="button" className="push-einladung-spaeter" onClick={spaeterGeste}>{tt("Später")}</button>
      </div>
    </aside>
  );
  if (art === "verweigert") return <VerweigertZeile onOk={() => setVRuht(true)} />;
  if (art !== "einladung") return null;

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
        <button type="button" className="push-einladung-spaeter" onClick={spaeterGeste} disabled={busy}>{tt("Später")}</button>
      </div>
    </aside>
  );
}
