// ============================================================
//  PLANSPIEL-FASSUNG · GESTE — LE RÉSULTAT DIT À LA PAGE ET LE RETOUR DEPUIS LA PAGE (JUMEAU-1, 25.12.2026 ; « Vom Ziel zum Plan »).
//  La feuille « Übernehmen » fermée, la ville montre encore chaque pas avec son « Rückgängig ». Le retour est celui de la feuille (hand/index.js#handZurueck), le droit relu juste avant.
// ============================================================
import { handZurueck, kannZurueck } from "../../planspiel1215/host/plan1222/hand/index.js";
import { ART } from "../../planspiel1215/host/plan1222/hand/_vertrag.js";
import { tagebuchNeu } from "../../planspiel1215/host/plan1222/hand/tagebuchNeu.js";
import { antwort } from "./vertrag.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";
import { darfPlanen, darfPlanspiel, rechtJetzt, NUR_ANSEHEN, PLANT_NUR } from "../rechte/planspielRechte.js";

/** Le résultat, pas après pas, comme l'app l'a relu : la page « Vom Ziel zum Plan » le montre avec le même « Rückgängig ». */
export const schritteFuer = (erg, selbst = []) => (erg && Array.isArray(erg.schritte) ? [...erg.schritte.map((s) => ({ id: s.id, text: s.satz || s.titel || "", stand: s.stand, grund: ["erledigt", "zurueckgenommen"].includes(s.stand) ? "" : s.grund || "", zurueck: kannZurueck(s), ...(s.art === ART.planSenden ? { woche: ((s.aktion || {}).werte || {}).weekTag || "" } : null) })), ...selbst.map((s, i) => ({ id: `hand${i}`, text: s.text, stand: "von_hand", grund: s.grund, zurueck: false }))] : []);
/** Les derniers résultats, pour un retour demandé depuis la page après la fermeture de la feuille. */
const LETZTE = new Map();
export const merkeErgebnis = (ruf, x) => { LETZTE.delete(ruf); LETZTE.set(ruf, x); if (LETZTE.size > 20) LETZTE.delete(LETZTE.keys().next().value); };
export async function zurueckVonDerSeite(d, sag, { recht = rechtJetzt, darf = darfPlanspiel, plant = darfPlanen, letzte = LETZTE } = {}) {
  const ruf = typeof d.ruf === "string" ? d.ruf : "", x = letzte.get(ruf), nein = (satz) => sag(antwort(ruf, "zurueckfehlt", satz));
  if (!x) return nein("Das lässt sich von hier nicht mehr zurücknehmen."); if (!darf("simulieren")) return nein(NUR_ANSEHEN); if (!plant() && x.erg.schritte.some((s) => s.art !== ART.aufgabe)) return nein(PLANT_NUR); if (x.laeuft) return undefined;
  x.laeuft = true;
  try {
    const n = await recht("simulieren"); if (n) return nein(n);
    const nur = Array.isArray(d.nur) ? d.nur.filter((i) => typeof i === "string") : null, e = await handZurueck(x.erg, { nur, porten: x.porten }); x.erg = e; tagebuchNeu(e.schritte.map((s) => s.art));
    return sag(antwort(ruf, e.stand === "zurueck" || !e.schritte.some((s) => s.stand === "erledigt") ? "zurueck" : "teilweise", e.satz || "", schritteFuer(e, x.selbst)));
  } catch (e) { console.warn("[geste] Rückgängig", e && e.message); return nein("Das hat nicht geklappt. Bitte noch einmal versuchen."); } finally { x.laeuft = false; }
}
/** Qui ne planifie pas donne le même Vorschlag à l'Einsatzleitung, en UNE Aufgabe : qui, où, quand (Chef, 25.12. 13:18). Le plan ne bouge pas ; un choix sans Schicht reste tel quel. */
export function alsAuftrag(wahl, jetzt = Date.now()) {
  if (!wahl || !(wahl.schichten.length || (wahl.nurSenden || []).length)) return wahl;
  const wann = (s) => (Number.isFinite(s.von) ? `${new Date(s.von * 60000).toLocaleString("de-DE", { timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })} Uhr` : ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"][s.tag]);
  const zeilen = wahl.schichten.map((s) => `${s.personen.map((p) => p.name).join(" und ") || (s.fahrzeug ? `Fahrzeug ${s.fahrzeug.name}` : "Schicht")}: ${s.bau || "Baustelle"}, ${wann(s)}${s.personen.length && s.fahrzeug ? `, mit Fahrzeug ${s.fahrzeug.name}` : ""}`), t = [];
  for (const z of zeilen) { if ([...t, z].join(" · ").length > 400) break; t.push(z); }
  const rest = zeilen.length - t.length, mehr = zeilen.length - 1, erst = Math.min(...wahl.schichten.map((s) => s.von).filter(Number.isFinite)), morgen = Date.parse(`${berlinTagPlus(berlinTag(new Date(jetzt)), 1)}T10:00:00Z`) / 60000;
  return { ruf: wahl.ruf, titel: "Aufgabe an Einsatzleitung", grund: PLANT_NUR, stand: wahl.stand, kurz: true, frist: erst * 60000 > jetzt && Number.isFinite(erst) ? erst : morgen, nurSenden: [], schichten: [], faelltAus: [], offen: [{ profil: "einsatzleiter", name: "Planung", z: "f", hand: false, vorSenden: false, ids: wahl.schichten.map((s) => s.id),
    titel: zeilen.length ? `Bitte planen: ${wahl.schichten[0].bau || "Schicht"}${mehr ? ` und ${mehr} weitere ${mehr === 1 ? "Schicht" : "Schichten"}` : ""}` : "Bitte den Plan senden", text: `Vorschlag des Zwillings. ${t.join(" · ")}${rest ? ` · und ${rest} weitere` : ""}`.trim() }] };
}
/** EIN Ja (Chef, 25.12.2026) : die Liste nennt schon, wer den Plan bekommt ; « Plan senden » fragt darum nicht noch einmal. Alle Prüfungen des Sendens bleiben. */
export const mitEinemJa = (porten) => ({ ...porten, einJa: true, senden: async () => { const s = await porten.senden(); return { ...s, senden: (a) => s.senden({ ...a, bestaetigen: async () => true }) }; } });
