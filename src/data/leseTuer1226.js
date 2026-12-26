// ============================================================
//  K7 · 26.12.2026 — DIE GEMEINSAME TÜR DER ABFRAGEN : NICHT GELESEN IST NICHT LEER.
//
//  `sGet` wirft nie : fällt eine Lesung und kennt dieses Gerät keine Kopie, kommt der Ersatzwert zurück (`[]`, `{}`,
//  Standardregeln). Die Abfrage galt dann als gelungen ; `q.isError` wurde nie wahr, und der Schirm schrieb
//  « Keine … », obwohl er den Satz « konnte nicht geladen werden » schon hat (gemessen : 216 von 551 Abfragen).
//  Hier, an EINER Stelle : jede Abfrage der Liste unten läuft durch diese Tür. Ist ihr Schlüssel gerade gefallen und
//  keine Kopie da, wirft sie, und der Schirm sagt, dass nicht gelesen wurde.
//  Unberührt : eine Lesung mit Kopie (offline zeigt die App weiter, was das Telefon kennt), eine leere Antwort des
//  Servers, ein Rechte-Nein (`abgelehnt`, lib/leseAbgelehnt.js) und jede Abfrage, die nicht in der Liste steht.
//  Ins Band « Quelle fehlt » geht nichts doppelt : der Schlüssel steht dort schon (`schonGemeldet`).
//  Kommt der Schlüssel zurück, werden die hier gefallenen Abfragen von selbst neu gelesen.
//
//  Schalter `read_from["fehler:lese_tuer_1226"] = "an"`, STANDARD AUS : AUS läuft jede Abfrage wie vorher.
//  Neue Abfrage auf einen Schlüssel : eine Zeile in ABFRAGEN. Bank : src/__tests__/lese-tuer-1226.test.js
// ============================================================
import { schalterAn } from "../lib/schalterKarte.js";
import { leseFehlerFuer, aufLeseFehler } from "../lib/leseFehler.js";

export const LESE_TUER = "fehler:lese_tuer_1226";
export function leseTuerAn() { try { return schalterAn(LESE_TUER) === true; } catch { return false; } }

/** queryKey (genau) → Schlüssel. Ein « * » am Ende : auch jede längere queryKey, die so beginnt. */
export const ABFRAGEN = Object.freeze({
  // Einsatz, Baustelle, Projekte
  "projekte": "state:projekte", "projekte/wochenplan": "state:projekte", "projekte/mehrleistungen": "state:mehrleistungen",
  "durchfuehrung": "state:durchfuehrung", "zeitbefund": "state:zeitbefunde", "ketten": "state:ketten", "lehren*": "state:lehren",
  "einsatzsteuerung/distanzmatrix": "state:distanzmatrix", "qm-freigaben": "state:qm_freigaben", "auditmappen": "state:auditmappen",
  "anschlaege/state": "state:anschlaege", "anschlaege/lesungen": "state:anschlag_lesungen", "notation/uebersicht": "state:notation",
  "dateien/status": "state:dateien_status",
  // Unterkunft, Fahrt, Fuhrpark, Material, Kraftstoff
  "unterkunft": "state:unterkunft", "unterkunft/liste": "state:unterkunft", "unterkunft/vertraege": "state:unterkunft_vertraege",
  "unterkunft/zuordnungen": "state:unterkunft_zuordnungen", "unterkunft/zahlungen": "state:unterkunft_zahlungen",
  "unterkunft/entscheidungen": "state:unterkunft_entscheidungen", "unterkunft/entscheidung-roh": "state:unterkunft_entscheidungen",
  "unterkunft/el-marke": "state:unterkunft:elmarke",
  "fahrgemeinschaft": "state:fahrgemeinschaft", "fahrgemeinschaft/bestaetigt": "state:fahrgemeinschaften",
  "fahrgemeinschaft/vorschlaege": "state:fahrgemeinschaft_vorschlaege", "fahrgemeinschaft/probleme": "state:fahrgemeinschaft_probleme",
  "fuhrpark/uebersicht": "state:fuhrpark", "material/inventar": "state:material",
  "kraftstoff/leitstand": "state:fuelreq", "kraftstoff/uebersicht*": "state:fuelreq",
  // Leistungsnachweise und Rechnung
  "ln/state": "state:ln", "ln/zwilling-verhalten": "state:ln", "ln/klaerung": "state:lnklaerung", "ln/rechnungzuordnung": "state:rechnungzuordnung",
  "ln/tankbelegzuordnung": "state:tankbelegzuordnung", "ln/sakrakanal": "state:sakrakanal", "erloeszuordnung": "state:erloeszuordnung",
  // Lohn, Anträge, Verwaltung
  "abschluss*": "state:monatsabschluss", "antraege/lohn": "state:antraege", "antraege/zwilling-verhalten": "state:antraege", "zwilling-ma/antraege": "state:antraege",
  "zwilling-ma/ist": "state:ist", "lohn/pfaendung": "state:lohnpfaendung", "lohn/klaerung": "state:lohnklaerung", "lohnkosten": "state:lohnkosten",
  "lohn/freigabe": "state:lohnfreigabe", "lohn/konditionen": "state:lohnkonditionen", "lohn/fuhrpark_abzug/bestaetigt": "state:lohnabzug_fuhrpark",
  "sonstige_antraege/uebersicht": "state:sonstige_antraege", "sonstige_antraege/lohn": "state:sonstige_antraege",
  "verwaltung/uebersicht": "state:verwaltung", "verwaltung/einsatzfreigaben": "state:verwaltung",
  // Controlling
  "statistik/befunde": "state:statistik_befunde", "statistik/entscheidungen": "state:statistik_entscheidungen",
});
const STERNE = Object.keys(ABFRAGEN).filter((k) => k.endsWith("*")).map((k) => [k.slice(0, -1), ABFRAGEN[k]]);

/** Der Schlüssel, aus dem diese Abfrage liest, oder null : sie geht nicht durch die Tür. */
export function schluesselDerAbfrage(queryKey) {
  if (!Array.isArray(queryKey) || typeof queryKey[0] !== "string") return null;
  const name = queryKey.map((t) => (typeof t === "string" ? t : "·")).join("/");
  if (Object.prototype.hasOwnProperty.call(ABFRAGEN, name)) return ABFRAGEN[name];
  const s = STERNE.find(([p]) => name === p || name.startsWith(p + "/")); return s ? s[1] : null;
}

/** Ist dieser Schlüssel gefallen, ohne dass das Gerät eine Kopie kennt ? Dann ist der gelesene Wert nur ein Ersatz. */
export function nurErsatz(key) { const f = leseFehlerFuer(key); return !!f && !f.kopie && !f.abgelehnt; }

export class NichtGelesen extends Error {
  constructor(key) { super("Konnte nicht geladen werden."); this.name = "NichtGelesen"; this.schluessel = key; this.schonGemeldet = true; }
}

/** Setzt die Tür in einen QueryClient ein ; gibt die Abmeldung zurück. */
export function leseTuerEinsetzen(client) {
  if (!client || typeof client.defaultQueryOptions !== "function") return () => {};
  const vorher = client.defaultQueryOptions.bind(client);
  client.defaultQueryOptions = (options) => {
    const o = vorher(options), key = options && !options._defaulted && typeof o.queryFn === "function" ? schluesselDerAbfrage(o.queryKey) : null;
    if (!key) return o;
    const lesen = o.queryFn;
    const nochmal = o.retry;   // `sGet` hat schon gewartet, und das Band liest von selbst nach : der Schirm sagt es gleich, statt sekundenlang « wird geladen »
    o.retry = (n, e) => (e && e.schonGemeldet === true ? false : typeof nochmal === "function" ? nochmal(n, e) : nochmal === true ? true : nochmal === false ? false : n < (nochmal === undefined ? 3 : nochmal));
    o.queryFn = async (ctx) => { const wert = await lesen(ctx); if (leseTuerAn() && nurErsatz(key)) throw new NichtGelesen(key); return wert; };
    return o;
  };
  const wieder = () => { client.refetchQueries({ type: "active", predicate: (q) => { const e = q.state.error; return !!e && e.schonGemeldet === true && q.state.fetchStatus === "idle" && !nurErsatz(e.schluessel); } }).catch(() => { /* der Stand entscheidet */ }); };
  const ab = aufLeseFehler(wieder);
  return () => { client.defaultQueryOptions = vorher; ab(); };
}
