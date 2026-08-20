// ============================================================
//  NotificationBell — cloche unifiée (PLAN-V2 §5) : badge non-lu +
//  panneau déroulant NotificationCenter. Un seul composant pour le
//  header du Cockpit (Dispo) et la barre du profil Mitarbeiter.
//
//  `onOpen(n)` reçoit la notification cliquée : l'hôte navigue vers
//  l'élément concerné (n.ziel = { view, wi } côté Dispo legacy,
//  { tab } côté MA, { route } quand le module v2 existera).
// ============================================================
import { useState, useRef, useEffect } from "react";
import { tt } from "../../../i18n.js";
import { useNotifications } from "../hooks.js";
import { zaehleUngelesen } from "../logic.js";
import NotificationCenter from "./NotificationCenter.jsx";

const GLOCKE = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.7 21a2 2 0 0 1-3.4 0" />
  </svg>
);

//  `quittiert` (n°302) — une notification « lue » est un FAIT sur la
//  personne. La vue empruntée (Master/GF qui regarde par les yeux d'un
//  Mitarbeiter) le passe à `false` : on navigue, on n'accuse rien.
//  Défaut = `true` : le montage Dispo et la vraie session du salarié ne
//  changent pas d'un iota.
export default function NotificationBell({ who, userId, onOpen, onEntscheidung, toast, quittiert = true }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const { list, laedt, markGelesen, markAlleGelesen, bestaetigen, ablehnen, erinnern, refresh } =
    useNotifications(who, { userId });
  const anzahl = zaehleUngelesen(list);

  // Fermeture fiable : l'overlay CSS peut être confiné par un contexte
  // d'empilement du header (backdrop-filter) — on écoute donc au niveau
  // document : clic/touche hors du panneau ou Échap → fermé.
  useEffect(() => {
    if (!open) return;
    const aufKlick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const aufTaste = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", aufKlick, true);
    document.addEventListener("keydown", aufTaste);
    return () => {
      document.removeEventListener("pointerdown", aufKlick, true);
      document.removeEventListener("keydown", aufTaste);
    };
  }, [open]);

  const oeffne = (n) => {
    if (quittiert && !n.gelesen_am) markGelesen(n.id);
    setOpen(false);
    if (onOpen) onOpen(n);
  };

  // REFINEMENT #11 — exécute une Handlung du registre :
  //  - nav        → ferme la cloche et ouvre l'écran pré-positionné (ziel de
  //                 l'action, sinon celui de la notif) ;
  //  - bestaetigen/ablehnen/snooze → s'exécutent INLINE, la cloche reste ouverte
  //    et la liste se rafraîchit (la notif passe erledigt ou est repoussée).
  const handleAktion = async (n, aktion) => {
    if (!aktion) return;
    if (aktion.kind === "nav") {
      if (quittiert && !n.gelesen_am) markGelesen(n.id);
      setOpen(false);
      if (onOpen) onOpen(aktion.ziel ? { ...n, ziel: aktion.ziel } : n);
      return;
    }
    // Audit 23.07 : Bestätigen/Ablehnen d'une notif de SCHICHT doit écrire la
    // VRAIE Bestätigung (tri-état) — pas seulement l'accusé de la notification.
    // L'hôte (profil MA) fournit onEntscheidung(n, kind) ; s'il renvoie false
    // (Einsatz introuvable…), on n'accuse PAS la notif — le MA voit l'échec.
    if ((aktion.kind === "bestaetigen" || aktion.kind === "ablehnen") && onEntscheidung
        && (n.typ === "schicht_zuweisung" || n.typ === "schicht_aenderung")) {
      const ok = await onEntscheidung(n, aktion.kind);
      if (!ok) return;
    }
    if (aktion.kind === "bestaetigen") { if (!n.bestaetigt_am) bestaetigen(n.id); return; }
    if (aktion.kind === "ablehnen") { ablehnen(n.id); return; }
    if (aktion.kind === "snooze") { erinnern(n.id); return; }
  };

  return (
    <div className="nbell-wrap" ref={wrapRef}>
      <button
        className={"nbell" + (anzahl > 0 ? " has" : "")}
        title={tt("Benachrichtigungen")}
        aria-label={tt("Benachrichtigungen") + (anzahl ? ` (${anzahl})` : "")}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}>
        {GLOCKE}
        {anzahl > 0 && <i className="nbell-badge">{anzahl > 99 ? "99+" : anzahl}</i>}
      </button>
      {open && (
        <>
          <div className="nbell-ov" onClick={() => setOpen(false)} />
          <div className="nbell-panel">
            <NotificationCenter
              list={list} laedt={laedt}
              onOeffnen={oeffne}
              onAktion={handleAktion}
              onAlleGelesen={quittiert ? markAlleGelesen : null}
              onAufgeraeumt={refresh} toast={toast}
              onClose={() => setOpen(false)} />
          </div>
        </>
      )}
    </div>
  );
}
