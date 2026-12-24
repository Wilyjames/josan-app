// ============================================================
//  LAUF 4 · rappels-push · P3 (06.11.2026, Proprietaire : « ok fait p3 et p4 »)
//  « AUFS HANDY HOLEN ». Am PC kommt der Push nur bei offenem Browser an,
//  und ein geteilter PC trägt den Push eines einzigen Kontos. Das Ziel ist
//  das HANDY : am PC, solange das Konto kein Handy mit Push hat, ein QR-Code
//  zur App — auf dem Handy öffnen, dort « Benachrichtigungen aktivieren ».
//  Nie auf dem Handy selbst, nie ohne Antwort des Servers, « Später » = 7 Tage.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { QrCode } from "../../../components/QrCode.jsx";
import { pushAbdeckungLesen, istMobil, handyRuht, handyRuheMerken, handyKarteZeigen, handyAdresse } from "../pushAbdeckung.js";
import { tagFrei, tagBelegen } from "../einladungRhythmus.js";   // une invite par jour, tous endroits confondus

//  `vorab` / `adresseVorab` : für den Banc und die Aufnahmen (kein DOM im Depot) ; ohne `vorab` fragt die Karte den Server.
//  24.12.2026 (FONCTIONS-2) — seit dem Hotfix vom 06.11. (Startseite ohne Erinnerung) öffnete KEIN Schirm diese Karte mehr.
//  `fest` : ihr Platz in den Einstellungen (Konto › Benachrichtigungen, Profil des Mitarbeiters), unter PushOptIn, das
//  die Antwort des Servers als `vorab` mitgibt. Dort ist sie keine Erinnerung : kein Tagesrhythmus, kein « Später ».
export default function PushAufsHandy({ vorab = null, adresseVorab = "", fest = false }) {
  const [mobil] = useState(() => istMobil());
  const [ruht, setRuht] = useState(() => handyRuht());
  const [abdeckung, setAbdeckung] = useState(vorab);

  useEffect(() => {
    if (vorab || mobil || ruht) return undefined;
    let lebt = true;
    pushAbdeckungLesen().then((a) => { if (lebt) setAbdeckung(a); }, () => {});
    return () => { lebt = false; };
  }, [vorab, mobil, ruht]);

  const adresse = adresseVorab || handyAdresse();
  const sichtbar = !!adresse && (fest ? handyKarteZeigen({ mobil, ruht: false, abdeckung }) : tagFrei("qr") && handyKarteZeigen({ mobil, ruht, abdeckung }));
  useEffect(() => { if (sichtbar && !fest) tagBelegen("qr"); }, [sichtbar, fest]);
  if (!sichtbar) return null;

  return (
    <aside className={"push-einladung push-handy" + (fest ? " push-handy-fest" : "")} data-anker={fest ? "push.aufs-handy" : "start.push-handy"} aria-label={tt("Benachrichtigungen aufs Handy")}>
      <span className="push-einladung-zeichen" aria-hidden="true">📱</span>
      <div className="push-einladung-text">
        <b>{tt("Benachrichtigungen aufs Handy holen")}</b>
        <span>{tt("Am PC kommen sie nur, solange der Browser offen ist. Code mit dem Handy scannen, App öffnen und dort „Benachrichtigungen aktivieren“ tippen. iPhone: vorher „Zum Home-Bildschirm“.")}</span>
        <span style={{ marginTop: "var(--sp-2)" }}><QrCode value={adresse} size={132} label={adresse.replace(/^https?:\/\//, "").replace(/\/$/, "")} /></span>
      </div>
      {fest ? null : <div className="push-einladung-knoepfe">
        <button type="button" className="push-einladung-spaeter" data-anker="start.push-handy.spaeter"
          onClick={() => { handyRuheMerken(); setRuht(true); }}>{tt("Später")}</button>
      </div>}
    </aside>
  );
}
