// ZWILLING-LOHN 1223 (Z4) — ce que le Zwilling a préparé dans la paie et qui attend un Ja, rangé par étape du mois. Le serveur ne met jamais un ordre de paie dans
//  « Vorschläge des Zwillings » (zwilling_schirm_lohn) : sa place est ici, chez qui a l'écran Lohn. Clé vernetzung:wirkung_lohn_1217 ; AUS : rien n'est lu.
import { useCallback, useEffect, useState } from "react";
import { AUFTRAG_PORTEN, jaSagen, neinSagen } from "../../../lib/vernetzung/ausfuehren.js";
import { gesteVon } from "../../../lib/vernetzung/gesten.js";
import { wirkungAn, wirkungLaden } from "../../../lib/vernetzung/lauf.js";
import { darfLohn, LOHN_FAELLE, lohnFehlerNehmen, lohnMonatVergessen } from "../../../lib/vernetzung/wirkung/paieMonat1223.js";

const SCHRITT = Object.freeze({ kraftstoff: "abzuege", fuhrpark: "abzuege", vorschuss: "vorschuss", klaerung: "pruefung", freigabe: "freigabe" });
const WAS = Object.freeze(Object.fromEntries(Object.entries(LOHN_FAELLE).filter(([was]) => SCHRITT[was]).map(([was, geste]) => [geste, was])));

// pourquoi la porte de la paie a refusé, dit à la personne qui a dit Ja ; en mémoire seulement (la phrase peut nommer quelqu'un : elle ne va ni sur l'ordre, ni sur l'appareil)
const GRUND = new Map();
const abgelehntText = (a) => (a.ergebnis && a.ergebnis.fehler === "unklar" ? "Es ist nicht klar, ob es schon ausgeführt ist. Bitte im Lohn-Bereich nachsehen." : GRUND.get(a.id) || "Der Lohn-Bereich hat es abgelehnt. Bitte dort entscheiden.");
/** Un ordre refusé reste à son étape tant que le fait est là (`abgelehnt`) : la personne lit pourquoi et ouvre l'écran Lohn. → [{ auftrag, schritt, was (la phrase du geste), worauf, abgelehnt? }] ; null = nicht gelesen. Un ordre dont le fait a disparu n'est pas montré. */
export async function lohnAuftraegeLesen(monat, porten = AUFTRAG_PORTEN) {
  if (!wirkungAn("lohn") || !darfLohn()) return [];
  await wirkungLaden();
  const l = await porten.lesen({ p_status: ["wartet_ja", "fehler"] }); if (!Array.isArray(l)) return null;
  const aus = [];
  for (const a of l) {
    const was = WAS[a.geste], g = was && gesteVon(a.geste); if (!g || !g.worauf || !a.entwurf || a.entwurf.monat !== monat) continue;
    const worauf = await g.worauf(a.entwurf); if (worauf) aus.push({ auftrag: a, schritt: SCHRITT[was], was: g.text, worauf, ...(a.status === "fehler" ? { abgelehnt: abgelehntText(a) } : {}) });
  }
  return aus;
}
/** @returns { liste, laeuft, meldung: { schritt, text, fehler }, antworten(ja, eintrag) } ; `neu` : relire la chaîne après une réponse ; `am` : elle vient d'être relue */
export function useLohnAuftraege(monat, { am = null, neu = null, porten = AUFTRAG_PORTEN } = {}) {
  const [liste, setListe] = useState([]), [laeuft, setLaeuft] = useState(null), [meldung, setMeldung] = useState(null);
  const lesen = useCallback(async () => { try { return await lohnAuftraegeLesen(monat, porten); } catch (e) { console.warn("[lohn-auftraege]", String((e && e.message) || e).slice(0, 160)); return null; } }, [monat, porten]);
  useEffect(() => { let da = true; if (monat) lesen().then((l) => { if (da) setListe(l); }); return () => { da = false; }; }, [lesen, monat, am]);
  const antworten = async (ja, x) => {
    if (laeuft) return; setLaeuft(x.auftrag.id); setMeldung(null);
    let r; try { r = await (ja ? jaSagen(x.auftrag, {}, porten) : neinSagen(x.auftrag, "", porten)); } catch { r = null; }
    const warum = r && r.grund === "fehler" ? lohnFehlerNehmen() : ""; if (warum) GRUND.set(x.auftrag.id, warum);
    lohnMonatVergessen(); setMeldung(r && r.grund === "fehler" ? null : { schritt: x.schritt, fehler: !(r && r.lief), text: r && r.lief ? (ja ? "Ausgeführt." : "Verworfen.") : (r && r.text) || (r && r.grund === "server" ? "Nicht ausgeführt: Das ist schon beantwortet, oder der Server war nicht erreichbar." : "Nicht ausgeführt. Bitte noch einmal ansehen.") });
    const l = await lesen(); setListe(l); setLaeuft(null);
    // refusé et plus à son étape (le fait a disparu, ou la liste n'est pas relue) : la raison se dit quand même
    if (r && r.grund === "fehler" && !(l || []).some((y) => y.auftrag.id === x.auftrag.id)) setMeldung({ schritt: x.schritt, fehler: true, text: `Nicht ausgeführt. ${warum || "Bitte im Lohn-Bereich nachsehen."}` }); if (neu) neu();
  };
  return { liste, laeuft, meldung, antworten };
}
