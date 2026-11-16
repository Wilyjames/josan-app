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
//  Relecture P2 (n5-n8) : la décision est une fonction pure (einladungEntscheid :
//  attente du serveur, plafond du jour, iPhone, ligne « bloqué ») ; seule
//  l'invite (activer, ou iPhone) compte un pas du rythme, la ligne « bloqué »
//  garde son propre rythme ; la ligne dit comment débloquer SELON l'endroit
//  (navigateur, app installée sur Android, app installée sur iPhone).
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { getPushStatus, subscribeToPush } from "../push.js";
import { iosOhneInstallation, installHinweisZeigen } from "../iosInstallation.js";   // E5 : iPhone ohne Installation
import { SPAETER_KEY, einladungRuht as rhythmusRuht, einladungMerken, spaeterMerken, zuruecksetzen, tagFrei, tagBelegen, verweigertRuht, verweigertMerken } from "../einladungRhythmus.js";
import { istMobil, pushAbdeckungLesen } from "../pushAbdeckung.js";

export const EINLADUNG_RUHE_KEY = SPAETER_KEY;

// UNION (train, rappels-p2 × dispoteam-modern) : ruheTage = 0 (défaut) → le rythme
// (lendemain, 7 j, 30 j ; D5) ; ruheTage > 0 → durée fixe sur SA clé (fenêtre Team : 7 jours).
export const EINLADUNG_RUHE_TAGE = 0;
/** true, wenn die Einladung auf diesem Gerät noch ruht. Nie ein Fehler (privates Fenster). */
export function einladungRuht(jetzt = Date.now(), ruheKey = EINLADUNG_RUHE_KEY, ruheTage = EINLADUNG_RUHE_TAGE) {
  if (!(ruheTage > 0)) return rhythmusRuht(jetzt);
  try {
    const t = Number(window.localStorage.getItem(ruheKey) || 0);
    return t > 0 && jetzt - t < ruheTage * 864e5;
  } catch { return false; }
}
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

/** Tout ce que l'invite décide, sans DOM ni stockage. `abdeckung === undefined` = le serveur n'a pas encore répondu (PC). */
export function einladungEntscheid({ mobil, abdeckung, status, ruht, verweigertRuht: vRuht, frei, iosOhne }) {
  const bereit = mobil || abdeckung !== undefined;   // sur PC, on attend le serveur : pas de clignotement avant la carte QR
  if (!bereit || !frei) return { ios: false, art: null };
  const qr = qrHatVorrang(mobil, abdeckung);
  if (!qr && installHinweisZeigen(status, ruht, iosOhne)) return { ios: true, art: null };
  return { ios: false, art: einladungArt({ status, ruht, verweigertRuht: vRuht, frei, qrHatVorrang: qr }) };
}

/** Où tourne l'app : navigateur, ou app installée (Android, iPhone). Ne jette jamais. */
export function umgebungLesen(nav = typeof navigator === "undefined" ? null : navigator,
  w = typeof window === "undefined" ? null : window) {
  const ua = String((nav && nav.userAgent) || "");
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && Number(nav && nav.maxTouchPoints) > 1);
  let installiert = !!nav && nav.standalone === true;
  try { if (!installiert && w && w.matchMedia) installiert = !!w.matchMedia("(display-mode: standalone)").matches; } catch { /* alt */ }
  return { installiert, ios, android: /Android/.test(ua) };
}

/** Relecture P2 n8 : comment débloquer, selon l'endroit. */
export function blockiertHilfe({ installiert, ios, android } = {}) {
  if (installiert && ios) return { titel: "Benachrichtigungen sind blockiert",
    satz: "iPhone-Einstellungen → „Mitteilungen“ → „Josan Cockpit“ → „Mitteilungen erlauben“ einschalten, dann die App neu öffnen." };
  if (installiert && android) return { titel: "Benachrichtigungen sind blockiert",
    satz: "App-Symbol lange drücken → „App-Info“ → „Benachrichtigungen“ einschalten, dann die App neu öffnen." };
  return { titel: "Benachrichtigungen sind im Browser blockiert",
    satz: "Symbol links neben der Adresse antippen (Schloss oder Regler) → „Benachrichtigungen“ → „Erlauben“, dann die Seite neu laden." };
}

/** P2 : les notifications sont bloquées. Une ligne qui explique comment les débloquer ICI, sans bouton qui insiste. */
export function VerweigertZeile({ onOk, umgebung = umgebungLesen() }) {
  const hilfe = blockiertHilfe(umgebung);
  return (
    <aside className="push-einladung" data-anker="start.push-blockiert" aria-label={tt("Benachrichtigungen")}>
      <span className="push-einladung-zeichen" aria-hidden="true">🔕</span>
      <div className="push-einladung-text">
        <b>{tt(hilfe.titel)}</b>
        <span>{tt(hilfe.satz)}</span>
      </div>
      <div className="push-einladung-knoepfe">
        <button type="button" className="push-einladung-spaeter" data-anker="start.push-blockiert.ok" onClick={onOk}>{tt("Ok")}</button>
      </div>
    </aside>
  );
}

// 06.11.2026 · Dispo-Team (Koordination) : dieselbe Einladung im Fenster
// « Team & Nachrichten », mit eigener Ruhe (7 Tage), eigenem Anker und
// eigenem Satz. Ohne diese Props bleibt alles wie auf der Startseite.
export default function PushEinladung({ toast = null, ruheKey = EINLADUNG_RUHE_KEY, ruheTage = EINLADUNG_RUHE_TAGE,
  anker = "start.push-einladung", titel = "Nichts mehr verpassen",
  satz = "Neue Schichten, Änderungen und Aufgaben direkt aufs Handy — auch wenn die App geschlossen ist.", klasse = "" }) {
  const [mobil] = useState(() => istMobil());
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const [hinweis, setHinweis] = useState("");
  const [weg, setWeg] = useState(() => einladungRuht(Date.now(), ruheKey, ruheTage));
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

  const wer = ruheTage > 0 ? "team" : "einladung";   // l'endroit qui prend le jour (plafond) : la fenêtre Team, ou l'accueil
  const frei = tagFrei(wer);
  const { ios, art } = einladungEntscheid({ mobil, abdeckung, status, ruht: weg, verweigertRuht: vRuht, frei, iosOhne: iosOhneInstallation() });
  //  D5 : le jour se note (un pas du rythme) quand l'INVITE se montre (activer, ou iPhone : installer) — pas la ligne « bloqué » (n5).
  //  Relecture P2 M1 : la fenêtre Team (ruheTage > 0) a SA clé ; elle ne note jamais le jour de l'accueil.
  const sichtbar = !(ruheTage > 0) && (ios || art === "einladung");
  useEffect(() => { if (sichtbar) einladungMerken(); }, [sichtbar]);
  //  Plafond : tout affichage prend le jour (invite, iPhone, ligne « bloqué »).
  useEffect(() => { if (ios || art) tagBelegen(wer); }, [ios, art, wer]);
  useEffect(() => { if (art === "verweigert") verweigertMerken(); }, [art]);
  const spaeterGeste = () => {
    if (ruheTage > 0) { try { window.localStorage.setItem(ruheKey, String(Date.now())); } catch { /* privates Fenster */ } }
    else spaeterMerken();
    setWeg(true);
  };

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
        <button type="button" className="push-einladung-spaeter" onClick={spaeterGeste} disabled={busy}>{tt("Später")}</button>
      </div>
    </aside>
  );
}
