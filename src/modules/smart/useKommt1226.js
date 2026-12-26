// K7 · 26.12.2026 — die Vorschau der Lage : ihre Rechnung an die Schale gehängt, und wohin eine Zeile führt (smart:vorschau_1226).
import { useEffect, useMemo } from "react";
import { hin } from "../zwillingNeu/kern/Karten.jsx";
import { sucheVon, zeigen } from "../zwillingNeu/kern/zeigen.js";
import { berlinJetzt } from "../zwillingNeu/kern/zeit.js";
import { kommtNoch, vorschauPlanMerken } from "./vorschau1226.js";

/** Die Karte, die auf derselben Seite steht, wird gezeigt ; alles andere öffnet seinen Schirm. */
export const vorschauOeffnen = (oeffnen, e) => (e.kommt && e.ziel.view === "lage" ? zeigen([], { stelle: e.ziel.anker }) : hin(oeffnen, e, sucheVon(e)));

/** Was noch kommt, aus dem, was die Schale diesem Profil schon gibt ; neu gerechnet nur, wenn sich davon etwas ändert. */
export function useKommt({ an, liste, plan, jetzt }) {
  let P = null; if (an) try { P = (plan && plan()) || {}; } catch { P = {}; }
  const v = P && P.vw, tag = berlinJetzt(+jetzt).tag, da = !!(liste && liste.gelesen), profil = liste ? liste.profil : null;
  useEffect(() => { if (an && P && profil) vorschauPlanMerken(profil, P); });
  return useMemo(() => (an && da ? kommtNoch({ profil: liste.profil, plan: P, liste, jetzt: Date.parse(`${tag}T10:00:00Z`) }) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [an, da, liste, tag, P && P.weeks, P && P.sd, P && P.antraege, v && v.maDokumente, v && v.dokumentTypen, v && v.laedt, v && v.lesefehler]);
}
