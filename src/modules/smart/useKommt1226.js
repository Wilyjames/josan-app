// K7 · 26.12.2026 — die Vorschau der Lage : ihre Rechnung an die Schale gehängt, und wohin eine Zeile führt (smart:vorschau_1226).
import { useEffect, useMemo } from "react";
import { hin } from "../zwillingNeu/kern/Karten.jsx";
import { sucheVon, zeigen } from "../zwillingNeu/kern/zeigen.js";
import { berlinJetzt } from "../zwillingNeu/kern/zeit.js";
import { kommtNoch, vorschauPlanMerken } from "./vorschau1226.js";
import { abschlussBedingung, OHNE_ABSCHLUSS } from "../../lib/kompass.js";
import { dimension, dimensionVonRegel } from "../../lib/smart/dimensionen.js";
import { spaeterFuer } from "./lageListe.js";

/** « Später » und « Dossier öffnen » : dieselben zwei Türen der Schale, die die ältere Vorschau (Lage.jsx, « Mehr ») auf derselben Seite schon bekommt. */
let TUEREN = {};
export const useVorschauTueren = (onSpaeter, onDossier) => useEffect(() => { TUEREN = { onSpaeter, onDossier }; });
/** Eine Zeile mit allem, was die ältere Vorschau zu ihr sagte und konnte : wozu sie gehört, wann sie fertig ist, Später, Dossier. Warum, Frist, wer dran ist und die Lösung trägt die Karte selbst. */
export function mitAllem(e, t = TUEREN) {
  const d = dimension(dimensionVonRegel(e.regel).id), fertig = e.art === "meldung" ? abschlussBedingung(e.regel) : null, id = (e.ids || []).at(-1);
  return { ...e, zusatz: [fertig && fertig !== OHNE_ABSCHLUSS ? { k: "fertig", frage: "Abgeschlossen, wenn", text: fertig, da: true } : null, d ? { k: "dimension", frage: d.wort, text: d.satz, da: true } : null].filter(Boolean),
    auch: [...(e.auch || []), ...(t.onSpaeter && spaeterFuer(e) ? [{ geste: "Später", tun: () => t.onSpaeter({ id: e.id, eintrag: e }) }] : []), ...(t.onDossier && id && e.art !== "fall" ? [{ geste: "Dossier öffnen", tun: () => t.onDossier({ id }) }] : [])] };
}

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
