// ============================================================
//  NotificationBell — cloche unifiée (PLAN-V2 §5) : badge non-lu +
//  panneau déroulant NotificationCenter. Un seul composant pour le
//  header du Cockpit (Dispo) et la barre du profil Mitarbeiter.
//
//  `onOpen(n)` reçoit la notification cliquée : l'hôte navigue vers
//  l'élément concerné (n.ziel = { view, wi } côté Dispo legacy,
//  { tab } côté MA, { route } quand le module v2 existera).
// ============================================================
import React, { useState } from "react";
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

export default function NotificationBell({ who, userId, onOpen }) {
  const [open, setOpen] = useState(false);
  const { list, laedt, markGelesen, markAlleGelesen, bestaetigen } = useNotifications(who, { userId });
  const anzahl = zaehleUngelesen(list);

  const oeffne = (n) => {
    if (!n.gelesen_am) markGelesen(n.id);
    setOpen(false);
    if (onOpen) onOpen(n);
  };

  return (
    <div className="nbell-wrap">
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
              onBestaetigen={bestaetigen}
              onAlleGelesen={markAlleGelesen} />
          </div>
        </>
      )}
    </div>
  );
}
