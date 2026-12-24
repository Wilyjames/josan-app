// ============================================================
//  Z1 · HF1 · 13.12.2026 — TABLEAU C, LIGNE 13 : le Soll « fixé sur la page Regler, par boucle » — aussi pour les
//  objectifs de profil (ch. 11) et pour les huit conditions (bedingung:). Construit À CÔTÉ de « Profil einstellen »
//  (J2, eineSeite.js / EineSeite.jsx, inchangés), sous la même clé zwilling:regler_eine_seite_1213.
//
//  · Objectif de profil : Soll = nombre de cas encore ouverts admis (0 = Startwert Kap. 11). Portes neuves
//    zwilling_profilziel_soll_lesen / _setzen (migration 20261213736100 ; gardes du Regler, Leitung seule).
//  · Condition : Soll = heures bloquées admises par semaine (Fälle pour Kraftstoff, qui ne bloque pas d'heures),
//    0 = Startwert (« toutes les conditions en règle », Q1 #5). Porte d'hier zwilling_leitstand_soll_setzen
//    (ziel bedingung:<clé>, déjà acceptée par le serveur) ; lecture zwilling_soll_lesen.
//  Ici : seulement les règles pures et les portes ; rien n'est écrit sans geste.
// ============================================================
import { useEffect, useState } from "react";
import { tor, leitstandPorten } from "../leitstand/laden.js";
import { BEDINGUNGEN } from "../stundenKette.js";
import { profilSollKarte, profilzielWirktAn } from "./sollZieleRein.js";
export { PROFILZIEL_WIRKT, profilzielWirktAn, profilzielErlaubt, BEDINGUNG_OHNE_STUNDEN, sollHerkunftText, istStandard, profilSollKarte, bedingungSollKarte, profilZielStand, eineSeiteSollAn } from "./sollZieleRein.js";


/** Les portes. `rpc` : bancs ; sinon supabase.rpc. */
export function sollZielePorten(rpc) {
  const t = (n, a) => (rpc ? tor(n, a, rpc) : tor(n, a));
  const lp = rpc ? leitstandPorten(rpc) : leitstandPorten();
  return {
    profilLesen: () => t("zwilling_profilziel_soll_lesen", {}),
    profilSetzen: ({ profil, ziel, wert }) => t("zwilling_profilziel_soll_setzen", { p_profil: profil, p_ziel: ziel, p_wert: wert }),
    bedingungLesen: () => t("zwilling_soll_lesen", {}),
    bedingungSetzen: ({ key, wert }) => lp.sollSetzen(wert == null
      ? { ziel: `bedingung:${key}`, geste: "zuruecksetzen" }
      : { ziel: `bedingung:${key}`, geste: "ersetzen", wert, einheit: bedingungEinheit(key) }),
  };
}

/** Une saisie entière « 0 »…« 999 » → nombre, sinon null (rien n'est envoyé). */
export function faelleLesen(text) {
  const t = String(text == null ? "" : text).trim();
  if (!/^\d{1,3}$/.test(t)) return null;
  return Number(t);
}
/** Des heures « 0 »…« 999 », « 7,5 » → nombre, sinon null. */
export function stundenLesen(text) {
  const t = String(text == null ? "" : text).trim().replace(",", ".");
  if (!/^\d{1,3}(\.\d)?$/.test(t)) return null;
  return Number(t);
}

/** L'unité du Soll d'une condition : les heures qu'elle bloque ; Kraftstoff (ne bloque pas d'heures) : ses cas. */
export function bedingungEinheit(key) {
  const b = BEDINGUNGEN.find((x) => x.key === key);
  return b && b.stunden === false ? "faelle" : "stunden";
}

// ---- une lecture commune pour toutes les cartes de la matrice (15 profils, un seul appel) ----
// A4 · 24.12.2026 : la lecture vaut 5 minutes, plus toute la vie de la page (un Soll changé sur un autre poste n'arrivait qu'au rechargement).
// Une lecture tombée garde la dernière bonne et se redemande au bout de 30 s : avant, elle valait « rien de réglé » jusqu'au rechargement.
export const SOLL_FRISCH_MS = 300000, SOLL_NOCHMAL_MS = 30000;
let cache = null, gelesen = null, gilt = 0;
const hoerer = new Set();
export function profilSollNeu() { cache = null; for (const f of [...hoerer]) f(); }
export function profilSollHolen(porten = sollZielePorten()) {
  if (cache && Date.now() < gilt) return cache;
  gilt = Infinity;   // en cours : une seule demande à la fois
  const diese = porten.profilLesen().catch(() => null).then((l) => {
    const gut = !!l && !l.fehler;
    if (cache !== diese && cache) return cache;   // une demande plus récente est partie entre-temps
    if (gut) gelesen = profilSollKarte(l);
    gilt = Date.now() + (gut ? SOLL_FRISCH_MS : SOLL_NOCHMAL_MS);
    return gelesen || new Map();
  });
  cache = diese;
  return cache;
}
/** La dernière lecture, tout de suite (les calculs hors React) ; rien de lu : null, et la lecture part. Clé AUS : null, rien n'est lu. */
export function profilSollStand() { if (!profilzielWirktAn()) return null; profilSollHolen(); return gelesen; }
/** Le hook : Map « profil:ziel » → Soll ; `an` false : rien n'est lu (null). */
export function useProfilSoll(an) {
  const [karte, setKarte] = useState(null);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    const lies = () => { profilSollHolen().then((k) => { if (lebt) setKarte(k); }); };
    lies(); hoerer.add(lies);
    const uhr = setInterval(lies, SOLL_NOCHMAL_MS);   // ne lit au serveur que si la lecture a vieilli
    return () => { lebt = false; clearInterval(uhr); hoerer.delete(lies); };
  }, [an]);
  return an ? karte : null;
}
