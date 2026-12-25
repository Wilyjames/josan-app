// ZWILLING-LOHN 1223 (Z4) — ce que le Zwilling a préparé dans la paie et qui attend un Ja, rangé par étape du mois. Le serveur ne met jamais un ordre de paie dans
//  « Vorschläge des Zwillings » (zwilling_schirm_lohn) : sa place est ici, chez qui a l'écran Lohn. Clé vernetzung:wirkung_lohn_1217 ; AUS : rien n'est lu.
import { useCallback, useEffect, useState } from "react";
import { AUFTRAG_PORTEN, jaSagen, neinSagen, rueckgaengigMachen } from "../../../lib/vernetzung/ausfuehren.js";
import { gesteVon, rueckMoeglich } from "../../../lib/vernetzung/gesten.js"; import { ablaufStufen } from "../../../lib/vernetzung/leser.js";
import { wirkungAn, wirkungLaden } from "../../../lib/vernetzung/lauf.js";
import { darfLohn, LOHN_FAELLE, lohnFehlerNehmen, lohnMonatVergessen } from "../../../lib/vernetzung/wirkung/paieMonat1223.js";

const SCHRITT = Object.freeze({ kraftstoff: "abzuege", fuhrpark: "abzuege", vorschuss: "vorschuss", klaerung: "pruefung", freigabe: "freigabe", abschluss: "abschluss" });
const WAS = Object.freeze(Object.fromEntries(Object.entries(LOHN_FAELLE).filter(([was]) => SCHRITT[was]).map(([was, geste]) => [geste, was])));

// pourquoi la porte de la paie a refusé, dit à la personne qui a dit Ja ; en mémoire seulement (la phrase peut nommer quelqu'un : elle ne va ni sur l'ordre, ni sur l'appareil)
const GRUND = new Map();
const abgelehntText = (a) => (a.ergebnis && a.ergebnis.fehler === "unklar" ? "Es ist nicht klar, ob es schon ausgeführt ist. Bitte im Lohn-Bereich nachsehen." : GRUND.get(a.id) || "Der Lohn-Bereich hat es abgelehnt. Bitte dort entscheiden.");
/** Un ordre refusé reste à son étape tant que le fait est là (`abgelehnt`) : la personne lit pourquoi et ouvre l'écran Lohn. → [{ auftrag, schritt, was (la phrase du geste), worauf, abgelehnt? }] ; null = nicht gelesen. Un ordre dont le fait a disparu n'est pas montré.
 *  25.12. : un Ablauf réglé exprès à 4 s'annonce (`angekuendigt` : l'heure, avec Einspruch) ; ce que le Zwilling a fait seul reste montré avec son « Rückgängig » (`getan`). */
const alleinGestellt = () => Object.values(ablaufStufen() || {}).some((x) => x && x.stufe >= 4);
const zeit = (t) => { const n = Date.parse(t || ""); return Number.isFinite(n) ? n : null; };
export async function lohnAuftraegeLesen(monat, porten = AUFTRAG_PORTEN) {
  if (!wirkungAn("lohn") || !darfLohn()) return [];
  await wirkungLaden();
  const l = await porten.lesen({ p_status: ["wartet_ja", "fehler", "einspruch_frist", ...(alleinGestellt() ? ["faellig", "ausgefuehrt"] : [])] }); if (!Array.isArray(l)) return null;
  const aus = [];
  for (const a of l) {
    const was = WAS[a.geste], g = was && gesteVon(a.geste); if (!g || !g.worauf || !a.entwurf || a.entwurf.monat !== monat) continue;
    if (a.status === "ausgefuehrt") { if (a.stufe >= 4) aus.push({ auftrag: a, schritt: SCHRITT[was], was: g.text, worauf: "", getan: zeit(a.ausgefuehrt_am) || true, zurueck: rueckMoeglich(g, a) }); continue; }
    if (a.status === "faellig" && !(a.stufe >= 4)) continue;
    const worauf = await g.worauf(a.entwurf); if (worauf && (a.status === "einspruch_frist" || a.status === "faellig")) { aus.push({ auftrag: a, schritt: SCHRITT[was], was: g.text, worauf, angekuendigt: a.status === "faellig" ? true : zeit(a.einspruch_bis) || true }); continue; }
    if (worauf) aus.push({ auftrag: a, schritt: SCHRITT[was], was: g.text, worauf, ...(a.status === "fehler" ? { abgelehnt: abgelehntText(a) } : {}) });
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
    let r; try { r = await (x.getan ? rueckgaengigMachen(x.auftrag, {}, porten) : ja ? jaSagen(x.auftrag, {}, porten) : neinSagen(x.auftrag, "", porten)); } catch { r = null; }
    const warum = r && r.grund === "fehler" ? lohnFehlerNehmen() : ""; if (warum) GRUND.set(x.auftrag.id, warum);
    lohnMonatVergessen(); setMeldung(r && r.grund === "fehler" ? null : { schritt: x.schritt, fehler: !(r && r.lief), text: r && r.lief ? (x.getan ? "Zurückgenommen." : x.angekuendigt ? "Gestoppt. Der Zwilling macht es nicht." : ja ? "Ausgeführt." : "Verworfen.") : (r && r.text) || (r && r.grund === "server" ? "Nicht ausgeführt: Das ist schon beantwortet, oder der Server war nicht erreichbar." : "Nicht ausgeführt. Bitte noch einmal ansehen.") });
    const l = await lesen(); setListe(l); setLaeuft(null);
    // refusé et plus à son étape (le fait a disparu, ou la liste n'est pas relue) : la raison se dit quand même
    if (r && r.grund === "fehler" && !(l || []).some((y) => y.auftrag.id === x.auftrag.id)) setMeldung({ schritt: x.schritt, fehler: true, text: `Nicht ausgeführt. ${warum || "Bitte im Lohn-Bereich nachsehen."}` }); if (neu) neu();
  };
  return { liste, laeuft, meldung, antworten };
}
