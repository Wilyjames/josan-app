// ============================================================
//  Z4 (24.12.2026) — AB WIE VIELEN FÄLLEN DER ZWILLING MEHR ALLEIN TUN DARF : la clé, les portes et les mots.
//  Clé zwilling:schwellen_admin_1224 (serveur : 20261224003800). AUS : rien n'est lu, rien n'est rendu, 10, 30 et 5 comme hier.
//  Le serveur juge (l'Administrator seul, 1 à 500, Stufe 4 jamais sous Stufe 3) ; ici, seulement les mots.
// ============================================================
import { einstellungGeaendert } from "../leitstand/einstellungSofort1225.js";
import { schalterAn } from "../../../data/backendFlag.js"; import { nurAnsehen } from "../../../lib/planspielRecht1223.js";

export const SCHWELLEN_ADMIN_SCHALTER = "zwilling:schwellen_admin_1224";
export function schwellenAdminAn() { try { return schalterAn(SCHWELLEN_ADMIN_SCHALTER) === true; } catch { return false; } }

export const ZAHL_MAX = 500;
export const ZAHL_TEXT = Object.freeze({
  stufe3_faelle: { name: "Stufe 3 · macht es nach deinem Ja", was: "Ausführungen in 4 Wochen, höchstens 1 von 10 korrigiert oder fehlerhaft", eins: "Ausführung", viele: "Ausführungen" },
  stufe4_faelle: { name: "Stufe 4 · macht es selbst", was: "Ausführungen in 4 Wochen, höchstens 1 von 20 korrigiert, kein Fehler", eins: "Ausführung", viele: "Ausführungen" },
  stufe5_faelle: { name: "Stufe 5 · passt eigene Schwellen an", was: "abgeschlossene Fälle in 4 Wochen, immer nur in deinen Grenzen", eins: "Fall", viele: "Fälle" },
});
export const zahlText = (schluessel, n) => `${n} ${n === 1 ? ZAHL_TEXT[schluessel].eins : ZAHL_TEXT[schluessel].viele}`;

const REFUS = Object.freeze({ "55000": "Diese Einstellung ist gerade ausgeschaltet.", "42501": "Das stellt nur der Administrator ein.", "22023": "Bitte eine ganze Zahl von 1 bis 500.",
  "23514": "Stufe 4 braucht mindestens so viele Ausführungen wie Stufe 3." });
export const refusZahl = (r) => { const c = String((r && r.code) || ""), t = REFUS[c] || "Nicht gespeichert. Bitte erneut versuchen."; return c === "42501" ? nurAnsehen(t) : t; };

/** Les bornes d'une ligne, d'après les autres : → [min, max]. */
export function grenzenVon(schluessel, zahlen) {
  const w = (k) => { const z = (zahlen || []).find((x) => x.schluessel === k); return z ? z.wert : null; };
  return [schluessel === "stufe4_faelle" ? w("stufe3_faelle") || 1 : 1, schluessel === "stufe3_faelle" ? w("stufe4_faelle") || ZAHL_MAX : ZAHL_MAX];
}

async function echtesRpc(name, args) { const { supabase } = await import("../../../supabase.js"); const { data, error } = await supabase.rpc(name, args); if (error) throw error; return data; }
async function tor(name, args, rpc) { try { const d = await rpc(name, args); return d == null ? { fehler: true, code: "" } : d; } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; } }

/** Les portes. `rpc` : bancs ; sinon le vrai serveur. */
export function zahlenPorten(rpc = echtesRpc) {
  return {
    lesen: () => tor("zwilling_schwellen_lesen", {}, rpc),
    setzen: ({ schluessel, wert, grund = "" }) => tor("zwilling_schwelle_setzen", { p_schluessel: schluessel, p_wert: wert, p_grund: grund || null }, rpc).then((r) => { if (!r.fehler) einstellungGeaendert(); return r; }),
  };
}
