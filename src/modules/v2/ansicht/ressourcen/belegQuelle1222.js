// ============================================================
//  V2 · ÉCRANS · ressourcen/belegQuelle1222.js (K4, 22.12.2026) — LES VRAIES PIÈCES pour « Beleg · Stand » (concept 4.2, N28).
//  belegSicht.js attendait une liste que personne ne déposait. Clé planspiel:ville_uploads_1222 AN : elle vient des lectures des bâtiments
//  (planspiel1215/host/plan1222/ville-uploads/lesen.js, chargées à la demande, droits du profil). AUS : null, rien n'est chargé ni lu.
// ============================================================
import { useEffect, useState } from "react";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";

export const VILLE_UPLOADS_1222 = "planspiel:ville_uploads_1222";
export const belegQuelleAn = () => { try { return schalterAn(VILLE_UPLOADS_1222) === true; } catch { return false; } };
/** Autant de lignes à l'écran, ce qui attend d'abord ; le reste est compté. */
export const ZEILEN = 12;
const lesenEcht = (o) => import("../../../planspiel1215/host/plan1222/ville-uploads/lesen.js").then((m) => m.belegeFuerEinsatz(o));

/** Les textes sous la liste : ce qui n'y est pas, et pourquoi. */
export function belegRest(e) {
  if (!e) return [];
  const mehr = e.belege.length - ZEILEN;
  return [mehr > 0 && `und ${mehr.toLocaleString("de-DE")} weitere, sie stehen in den Gebäuden der Stadt.`,
    e.ohneEinsatz > 0 && `Bei ${e.ohneEinsatz.toLocaleString("de-DE")} ${e.ohneEinsatz === 1 ? "Beleg" : "Belegen"} ist der Einsatz hier nicht gelesen.`,
    e.nichtGelesen.length > 0 && `Nicht gelesen: ${e.nichtGelesen.join(", ")}.`,
    e.keinRecht.length > 0 && `Dein Profil öffnet diese Bildschirme nicht: ${e.keinRecht.join(", ")}.`].filter(Boolean);
}
/** { an, laedt, belege: [12 au plus] | null, rest: [texte] } */
export function useBelegQuelle(weeks, { lesen = lesenEcht, heute = null } = {}) {
  const an = belegQuelleAn(), profil = an ? (verlaufAkteur() || {}).drole || null : null, [x, setX] = useState(null);
  useEffect(() => {
    if (!an || !profil) return undefined;
    let da = true;
    lesen({ profil, heute: heute || new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }), weeks: weeks || null }).then((e) => { if (da) setX({ e }); }, () => { if (da) setX({ e: null }); });
    return () => { da = false; };
  }, [an, profil, weeks, lesen, heute]);
  const e = x && x.e;
  return { an, laedt: an && !!profil && !x, belege: e ? e.belege.slice(0, ZEILEN) : null, rest: belegRest(e) };
}
