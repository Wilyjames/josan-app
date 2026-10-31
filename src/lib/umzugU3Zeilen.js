// ============================================================
//  K1-UMZUG-U3 (31.10.2026, Koordinator #43 6541726201) — DIE ANMELDUNG
//  DER U3-DOMÄNEN (lohnsaetze, kaskade_journal, praesenz, notifv2) AM KERN
//  (K1-UMZUG-U1, lib/schreibZeile.js, KERN v2 #43 6542276989).
//
//  Wie `zeilenDomaeneAnmelden`, dazu nur die WACHE der Teilsicht (D5/D6,
//  Koordinator 31.10.) : ein Browser, der den Schlüssel « en part » liest
//  (window.storage.alsTeilGelesen — Mitarbeiter, app_state_eigen_schreiben),
//  bleibt beim heutigen Weg (ZEILE_BLOB). Die Tür des KERNS schreibt mit der
//  RLS des Aufrufers den ganzen Wert, und die Part ist nicht die ganze Zeile.
//  Gleiches Muster wie modules/kraftstoff/schreibZeile.js (U5).
//  Schalter je Domäne `read_from["schreib_zeile.<d>"] = "ein"`, STANDARD AUS.
// ============================================================
import { zeilenTuerSetzen, ZEILE_BLOB } from "./storage.js";
import { zeileSchreibenAn, zeileSchreiben, ZEILEN_DOMAENEN } from "./schreibZeile.js";

/** Liest DIESER Browser den Schlüssel « en part » ? Im Zweifel ja (= heutiger Weg). */
export function alsTeilGelesen(key) {
  try {
    const s = typeof window !== "undefined" ? window.storage : null;
    return !!(s && typeof s.alsTeilGelesen === "function" && s.alsTeilGelesen(key));
  } catch { return true; }
}

export function u3ZeilenAnmelden({ domaene, re, teile }) {
  const spec = { domaene, teile };
  ZEILEN_DOMAENEN.set(domaene, { domaene, re, teile });
  zeilenTuerSetzen({
    domaene,
    passt: (key) => !String(key || "").startsWith("demo:") && re.test(String(key || "")),
    an: () => zeileSchreibenAn(domaene),
    schreiben: (key, wert, basis, ent) => (alsTeilGelesen(key) ? ZEILE_BLOB : zeileSchreiben(key, wert, basis, spec, ent)),
    nachsenden: (key, json, eintrag) => {
      if (!eintrag || typeof eintrag.zeileBasis !== "string" || alsTeilGelesen(key)) return ZEILE_BLOB;
      let wert, basis;
      try { wert = JSON.parse(json); basis = JSON.parse(eintrag.zeileBasis); } catch { return ZEILE_BLOB; }
      return zeileSchreiben(key, wert, basis, spec, null);
    },
  });
}
