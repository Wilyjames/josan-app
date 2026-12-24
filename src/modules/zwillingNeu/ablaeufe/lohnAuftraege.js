// ZWILLING-LOHN 1223 (Z4) — ce que le Zwilling a préparé dans la paie et qui attend un Ja, rangé par étape du mois. Le serveur ne met jamais un ordre de paie dans
//  « Vorschläge des Zwillings » (zwilling_schirm_lohn) : sa place est ici, chez qui a l'écran Lohn. Clé vernetzung:wirkung_lohn_1217 ; AUS : rien n'est lu.
import { useCallback, useEffect, useState } from "react";
import { AUFTRAG_PORTEN, jaSagen, neinSagen } from "../../../lib/vernetzung/ausfuehren.js";
import { gesteVon } from "../../../lib/vernetzung/gesten.js";
import { wirkungAn, wirkungLaden } from "../../../lib/vernetzung/lauf.js";
import { darfLohn, LOHN_FAELLE, lohnFehlerNehmen, lohnMonatVergessen } from "../../../lib/vernetzung/wirkung/paieMonat1223.js";

const SCHRITT = Object.freeze({ kraftstoff: "abzuege", fuhrpark: "abzuege", vorschuss: "vorschuss", klaerung: "pruefung", freigabe: "freigabe" });
const WAS = Object.freeze(Object.fromEntries(Object.entries(LOHN_FAELLE).filter(([was]) => SCHRITT[was]).map(([was, geste]) => [geste, was])));

/** → [{ auftrag, schritt, was (la phrase du geste), worauf }] ; null = nicht gelesen. Un ordre dont le fait a disparu n'est pas montré. */
export async function lohnAuftraegeLesen(monat, porten = AUFTRAG_PORTEN) {
  if (!wirkungAn("lohn") || !darfLohn()) return [];
  await wirkungLaden();
  const l = await porten.lesen({ p_status: ["wartet_ja"] }); if (!Array.isArray(l)) return null;
  const aus = [];
  for (const a of l) {
    const was = WAS[a.geste], g = was && gesteVon(a.geste); if (!g || !g.worauf || !a.entwurf || a.entwurf.monat !== monat) continue;
    const worauf = await g.worauf(a.entwurf); if (worauf) aus.push({ auftrag: a, schritt: SCHRITT[was], was: g.text, worauf });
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
    lohnMonatVergessen(); setMeldung({ schritt: x.schritt, fehler: !(r && r.lief), text: r && r.lief ? (ja ? "Ausgeführt." : "Verworfen.") : (r && r.text) || (r && r.grund === "fehler" ? `Nicht ausgeführt. ${lohnFehlerNehmen() || "Bitte im Lohn-Bereich nachsehen."}` : r && r.grund === "server" ? "Nicht ausgeführt: Das ist schon beantwortet, oder der Server war nicht erreichbar." : "Nicht ausgeführt. Bitte noch einmal ansehen.") });
    setListe(await lesen()); setLaeuft(null); if (neu) neu();
  };
  return { liste, laeuft, meldung, antworten };
}
