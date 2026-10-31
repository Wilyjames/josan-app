// ============================================================
//  K1-UMZUG-U4 · 31.10.2026 — state:material, JEDE EINHEIT IHRE ZEILE.
//  Koordinator #43 6541726201 (Umzug aller Domänen), #43 6541948404 (alle
//  Lose auf dem KERN von K1-UMZUG-U1, KERN @ 066f9191b, #43 6542012254).
//
//  KEINE eigene Tür : die Domäne meldet sich beim KERN an
//  (lib/schreibZeile.js#zeilenDomaeneAnmelden → rpc kv_zeilen_setzen).
//  Server-Seite : dieselbe Spezifikation in kv_zeilen_domaenen
//  (supabase/migrations/20261031180000_u4_material_schreib_zeile.sql).
//
//  Schalter read_from["schreib_zeile.material"] = "ein", STANDARD AUS : aus,
//  läuft hier nichts (storage.js fragt nur `an()`), jede Schreibung von
//  state:material geht den heutigen Weg, byte-gleich.
//  Ein : JEDE Schreibung von state:material — die Gesten des Repositorys, der
//  Baustellen-QR (baustellenQr.js), die Löschkaskade (baustelleCascade.js,
//  materialUmbau), Sicherung/Werksreset (backup.js), Mitarbeiter entfernt —
//  läuft durch storage.sSet und damit durch diese Anmeldung : es gehen nur
//  die geänderten Einheiten an den Server. Demo (`demo:` / DEMO) bleibt beim
//  heutigen Weg (KERN). Nicht als Einheiten ausdrückbar (doppelte ids, ein
//  ganzer Teil verschwindet, mehr als 200 Änderungen — Werksreset/Restore) :
//  der heutige Weg (ZEILE_BLOB), unverändert.
//
//  MA-Rückgabe : unverändert über die enge Tür von K1-MATERIAL-FIX-2
//  (rueckgabeTuer.js → material_rueckgabe_einreichen). Ein MA-Konto liest
//  state:material « en part » ; kv_zeilen_setzen schreibt mit den Rechten des
//  Aufrufers (INVOKER) — was der MA heute nicht schreiben darf, darf er auch
//  hier nicht. Rechte unverändert.
// ============================================================
import { zeilenDomaeneAnmelden, zeileSchreiben, zeileSchreibenAn } from "../../lib/schreibZeile.js";
import { zeilenTuerSetzen, ZEILE_BLOB } from "../../lib/storage.js";

export const MATERIAL_ZEILEN_TEILE = Object.freeze([
  { teil: "inventar", pfad: "inventar", form: "liste" },
  { teil: "bewegungen", pfad: "bewegungen", form: "liste" },
  { teil: "rueckgaben", pfad: "rueckgaben", form: "liste" },
  { teil: "verbrauch", pfad: "verbrauch", form: "liste" },
  { teil: "nichtErhalten", pfad: "nichtErhalten", form: "liste" },
  { teil: "audit", pfad: "audit", form: "liste" },
  { teil: "vorschlagEntscheidungen", pfad: "vorschlagEntscheidungen", form: "objekt" },
  { teil: "qrEinzelKategorien", pfad: "qrEinzelKategorien", form: "objekt" },
  { teil: "baustellenQr", pfad: "baustellenQr", form: "objekt" },
  { teil: "geloeschteStammdaten", pfad: "geloeschteStammdaten", form: "wert" },
]);

/** Der gelesene Stand ohne einen Listen-/Objekt-Teil (älterer Wert, nie
 *  geschrieben) : der Teil gilt als leer, wie `norm` (repository.js) ihn liest —
 *  sonst wäre jede Geste « nicht ausdrückbar » und ginge als Blob. Der Server
 *  liest den fehlenden Teil genauso (kv_zeilen_setzen : coalesce '[]' / '{}'). */
export function materialBasis(basis) {
  if (basis === null) basis = {};   // Schlüssel noch nie geschrieben : leer, wie der KERN ihn liest
  if (!basis || typeof basis !== "object" || Array.isArray(basis)) return basis;
  let aus = basis;
  for (const s of MATERIAL_ZEILEN_TEILE) {
    if (s.form === "wert" || Object.prototype.hasOwnProperty.call(aus, s.pfad)) continue;
    if (aus === basis) aus = { ...basis };
    aus[s.pfad] = s.form === "liste" ? [] : {};
  }
  return aus;
}

const SPEC = { domaene: "material", teile: MATERIAL_ZEILEN_TEILE };
const RE = /^state:material$/;
zeilenDomaeneAnmelden({ domaene: "material", re: RE, teile: MATERIAL_ZEILEN_TEILE });
// dieselbe Tür des KERNS (kv_zeilen_setzen), nur mit dem leeren Teil wie `norm` (siehe materialBasis)
/** KERN v2 (#43 6542276989, D9 b) : ein Konto mit Teilsicht (MA liest state:material « en part ») bleibt beim
 *  heutigen Eigen-Weg (app_state_eigen_schreiben) — die Tür würde eine unsichtbare Einheit als entfernt lesen. */
export const materialTeilsicht = () => {
  try { const s = typeof window !== "undefined" && window.storage; return !!(s && typeof s.alsTeilGelesen === "function" && s.alsTeilGelesen("state:material")); }
  catch { return true; }
};
zeilenTuerSetzen({
  domaene: "material",
  passt: (key) => !String(key || "").startsWith("demo:") && RE.test(String(key || "")),
  an: () => zeileSchreibenAn("material") && !materialTeilsicht(),
  schreiben: (key, wert, basis, ent) => zeileSchreiben(key, wert, materialBasis(basis), SPEC, ent),
  // KERN v2 (D5 e) : was offline wartet, geht als Zeilen ab der Basis von vor dem Funkloch ; ohne Basis : der heutige Weg
  nachsenden: (key, json, eintrag) => {
    if (!eintrag || typeof eintrag.zeileBasis !== "string") return ZEILE_BLOB;
    let wert, basis;
    try { wert = JSON.parse(json); basis = JSON.parse(eintrag.zeileBasis); } catch { return ZEILE_BLOB; }
    return zeileSchreiben(key, wert, materialBasis(basis), SPEC, null);
  },
});
