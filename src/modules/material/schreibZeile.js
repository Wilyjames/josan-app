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
/** WRITE-SKEW (Deploy-Review KERN v2, 31.10. 11:07Z ; Koordinator : « BLOB-Teil mit Schlüssel-CAS wie heute, bis
 *  U1 `pruefen` liefert ») — diese Teile tragen Regeln über MEHRERE Einträge : Bestand im Lager (artikelStand über
 *  bewegungen/verbrauch), Obergrenze der Rückgabe (rueckgabeFehler, offeneRueckgabeMenge), Einheit nur an einem Ort
 *  (einheitFehler), « schon erfasst » (Scan-/Ereignis-Abdruck in bewegungen/verbrauch), unterwegs/Übergabe
 *  (uebergabeUnterwegsMenge), Storno/Transfer (stornoStand, transferQuelle), Code je Artikel eindeutig
 *  (matCodeVergebenFehler), Baustellen-QR-Jeton eindeutig (bsQrNeu), offene Nicht-erhalten-Meldung je Schicht.
 *  Je Zeile kollidieren nur gemeinsame Zeilen : zwei Geräte könnten die letzte Einheit zweimal ausgeben. Ändert eine
 *  Geste einen dieser Teile, geht sie den HEUTIGEN Weg (ganzer Wert, CAS des Schlüssels : die zweite kollidiert, wird
 *  auf dem frischen Stand neu geprüft, genau eine gewinnt). Nur Gesten, die allein audit / vorschlagEntscheidungen /
 *  qrEinzelKategorien / geloeschteStammdaten ändern, gehen als Zeile. Jede Zeilen-Schreibung hebt die Version des
 *  Schlüssels : eine Blob-Geste dahinter kollidiert und prüft ihre Regeln neu. */
export const MATERIAL_REGEL_TEILE = Object.freeze(["inventar", "bewegungen", "rueckgaben", "verbrauch", "nichtErhalten", "baustellenQr"]);
const LEER_TEIL = (pfad) => (MATERIAL_ZEILEN_TEILE.find((x) => x.pfad === pfad) || {}).form === "liste" ? [] : {};
export function regelTeilGeaendert(basis, wert) {
  if (!basis || !wert || typeof basis !== "object" || typeof wert !== "object") return true;
  const t = (o, k) => JSON.stringify(Object.prototype.hasOwnProperty.call(o, k) ? o[k] : LEER_TEIL(k));
  return MATERIAL_REGEL_TEILE.some((k) => t(basis, k) !== t(wert, k));
}
/** Die Tür für material : Regel-Teil geändert → der heutige Weg ; sonst die Zeilen. */
function materialSchreiben(key, wert, basis, ent) {
  const b = materialBasis(basis);
  if (b === undefined || regelTeilGeaendert(b, wert)) return ZEILE_BLOB;
  return mieteZeilenAn() ? mieteZeilenSchreiben(key, wert, b, ent) : zeileSchreiben(key, wert, b, SPEC, ent);   // LOT A (11.11.) : eine Zeile je Mietvorgang, nur bei Schalter material:miete_zeilen (Ende der Datei)
}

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
  schreiben: (key, wert, basis, ent) => materialSchreiben(key, wert, basis, ent),
  // KERN v2 (D5 e) : was offline wartet, geht als Zeilen ab der Basis von vor dem Funkloch ; ohne Basis : der heutige Weg
  nachsenden: (key, json, eintrag) => {
    if (!eintrag || typeof eintrag.zeileBasis !== "string") return ZEILE_BLOB;
    let wert, basis;
    try { wert = JSON.parse(json); basis = JSON.parse(eintrag.zeileBasis); } catch { return ZEILE_BLOB; }
    return materialSchreiben(key, wert, basis, null);
  },
});

// ============================================================
//  LOT A · 11.11.2026 — MIETMATERIAL : EINE ZEILE JE MIETVORGANG.
//  Inhaber : « Tout doit être ligne par ligne […]. Il ne doit plus y avoir
//  de collision dans le serveur. »
//
//  AM ENDE DER DATEI (der `import` auch : das Sprachmittel hebt ihn an) —
//  nichts darüber verschiebt sich.
//
//  BEFUND. Der Teil `miete` von state:material stand in keiner Spezifikation :
//  « außerhalb der Teile » → jede Miet-Geste ging als GANZER Wert mit dem CAS
//  des Schlüssels. Zwei Personen an zwei verschiedenen Mietvorgängen
//  kollidierten ; jede andere Schreibung von state:material warf sie zurück.
//
//  SCHALTER read_from["material:miete_zeilen"] = "an", STANDARD AUS (der Wert
//  fehlt) : `materialSchreiben` läuft Zeichen für Zeichen wie vorher. Umgelegt
//  wird er NUR über public.material_miete_zeilen_schalten(true|false)
//  (Migration 20261111101000) — die Funktion setzt Schalter, Tür-Anmeldung und
//  Spiegel in einer Transaktion ; Runbook docs/schalter/material-miete-zeilen.md.
//
//  AN : eine Geste, die `miete` ändert, schickt NUR den geänderten Mietvorgang
//  (und ihre Journal-Zeile `audit`) an kv_zeilen_setzen, CAS je Zeile (`alt`).
//   · zwei Personen, zwei Mietvorgänge : beide bleiben, keine Kollision ;
//   · DERSELBE Mietvorgang : benannte Kollision, nichts wird überschrieben ;
//   · der Server kennt den Teil (noch) nicht — Schalter im Cache noch « an »
//     nach einem Rückweg, oder Client vor der Migration : 22023 « Teil miete
//     unbekannt » → der heutige Weg (ganzer Wert, CAS des Schlüssels) ;
//   · der Teil verschwindet aus dem Wert, doppelte ids, mehr als 200
//     Änderungen : der heutige Weg, unverändert.
//  KEINE REGEL ÜBER MEHRERE MIETVORGÄNGE : jede Prüfung der Tür (mieteFehler,
//  mieteAenderungFehler, rueckgabeFehlerMiete, Monat geschlossen) liest EINEN
//  Mietvorgang ; die id ist frisch (uid) ; der Doppelklick (clientRequestId)
//  läuft im selben Browser durch die serielle Schlange. Deshalb braucht `miete`
//  keine Wächter-Zeile und steht NICHT in MATERIAL_REGEL_TEILE.
//  MATERIAL_ZEILEN_TEILE bleibt, wie es ist (die Bank r3637-u4 rechnet die
//  Server-Anmeldung bei Schalter AUS daraus nach).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const MIETE_ZEILEN_SCHALTER = "material:miete_zeilen";
export const MATERIAL_MIETE_TEIL = Object.freeze({ teil: "miete", pfad: "miete", form: "liste" });
const SPEC_MIT_MIETE = { domaene: "material", teile: [...MATERIAL_ZEILEN_TEILE, MATERIAL_MIETE_TEIL] };

/** Der Schalter, für DIESEN Browser. Genau "an" ; alles andere ist AUS. */
export function mieteZeilenAn() {
  try { return schalterAn(MIETE_ZEILEN_SCHALTER); } catch { return false; }
}

const hatTeil = (o, k) => !!o && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k);
/** Ändert die Geste den Teil `miete` ? (fehlt er auf beiden Seiten : nein) */
export function mieteTeilGeaendert(basis, wert) {
  const b = hatTeil(basis, "miete"), w = hatTeil(wert, "miete");
  if (!b && !w) return false;
  return b !== w || JSON.stringify(basis.miete) !== JSON.stringify(wert.miete);
}
/** Der Server kennt den Teil nicht (Anmeldung ohne `miete`) : kv_zeilen_setzen wirft 22023 « Teil miete unbekannt ». */
export function mieteTeilUnbekannt(e) {
  const c = String((e && e.code) || (e && e.cause && e.cause.code) || "");
  return c === "22023" && /Teil miete unbekannt/.test(String((e && e.message) || ""));
}
/** Die benannte Kollision : welcher Mietvorgang, und dass nichts überschrieben wurde. */
function mieteKollisionBenennen(k, wert, basis) {
  const id = k.zeilenKonflikt && k.zeilenKonflikt.id;
  const finde = (o) => (Array.isArray(o && o.miete) ? o.miete : []).find((m) => m && m.id === id);
  const m = finde(wert) || finde(basis);
  const name = m && typeof m.bezeichnung === "string" && m.bezeichnung.trim() ? `„${m.bezeichnung.trim()}“` : id || "?";
  k.message = `Kollision: Mietvorgang ${name} wurde inzwischen von jemand anderem geändert — nichts wurde überschrieben. Bitte den aktuellen Stand ansehen und die Änderung wiederholen.`;
  return k;
}

/** Die Tür bei Schalter AN. `b` = die Basis nach materialBasis ; kein Regel-Teil ist geändert (materialSchreiben). */
function mieteZeilenSchreiben(key, wert, b, ent) {
  if (!mieteTeilGeaendert(b, wert)) return zeileSchreiben(key, wert, b, SPEC, ent);   // keine Miet-Geste : genau wie bisher
  if (!hatTeil(wert, "miete")) return ZEILE_BLOB;                                        // der Teil verschwindet : der heutige Weg
  const basis = hatTeil(b, "miete") ? b : { ...b, miete: [] };                           // erster Mietvorgang : der Teil gilt als leer (wie der Server ihn liest)
  // zeileSchreiben liest Geste und Basis-Version VOR jedem await : hier synchron gerufen
  return zeileSchreiben(key, wert, basis, SPEC_MIT_MIETE, ent).catch((e) => {
    if (mieteTeilUnbekannt(e)) { console.warn("[material] Teil miete am Server nicht angemeldet — der heutige Weg", key); return ZEILE_BLOB; }
    if (e && e.kollision && e.zeilenKonflikt && e.zeilenKonflikt.teil === "miete") throw mieteKollisionBenennen(e, wert, basis);
    throw e;
  });
}
