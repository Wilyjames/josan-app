// ============================================================
//  17.11.2026 · T44 I2 (M6.DIAG) — DER FEHLERKANAL DER ABFRAGEN, BENANNT.
//
//  Eine gefallene sGet-Lesung geht schon ans Band « Quelle fehlt »
//  (lib/leseFehler.js). Eine gefallene useQuery-Abfrage NICHT : der Schirm
//  zeigt bestenfalls seinen eigenen Hinweis, das Band schweigt.
//  Unter `fehler:lesefehler_kanal` (STANDARD AUS) hört dieser Kanal auf den
//  Query-Cache : fällt eine Abfrage (nach ihren Wiederholungen), steht ihr
//  NAME im Band — `meta.lesefehler` der Abfrage, sonst der Name des Moduls
//  ihres queryKey. Gelingt eine Abfrage dieses Namens wieder und ist keine
//  andere desselben Namens mehr gefallen, verschwindet der Eintrag.
//  Kein Lesefehler : ein Rechte-Nein (401, 403, 42501), offline (das Band
//  « Offline » sagt es), eine Abfrage ohne Namen, eine Frist, deren Lesung noch
//  läuft (`laeuftNoch`, 23.12.).
//  23.12.2026 (Chef, Prod : « ce message d'erreur est toujours là à l'ouverture ») :
//  ein VORÜBERGEHENDER Ausfall (kein HTTP-Status, Abbruch, Client-Frist) wird unter
//  `lesen:fehler_gnade` zuerst nach GNADE_MS einmal neu gelesen, wie bei den
//  Schlüsseln (lib/leseFehler.js) ; fällt er wieder, steht er sofort im Band. Ein
//  echter Ausfall (5xx, 4xx) geht wie vorher sofort ans Band.
//  AUS : nichts geht ans Band (der Gel). Gelöscht wird immer nur, was dieser
//  Kanal selbst gemeldet hat.
//  Kein Modulzustand beim Anschließen, kein Import von backendFlag.js (es importiert
//  queryClient.js) : der Schalter kommt vom reinen Leser lib/schalterKarte.js.
//  Bank : src/__tests__/t44-i2/i2-lesefehler-kanal-benannt.test.js
// ============================================================
import { schalterAn } from "./schalterKarte.js";   // lecteur pur posé par backendFlag : aucun cycle queryClient ↔ backendFlag
import { quelleFehltMelden, quelleWiederDa, quelleFehltListe } from "./kvEigen.js"; import { leseFehlerVoruebergehend, netzGeradeZurueck, GNADE_SCHALTER, GNADE_MS, leseFehlerNetzMitmachen, leseFehlerNetzRundePlanen } from "./leseFehler.js";

export const LESEFEHLER_KANAL = "fehler:lesefehler_kanal";
export const BAND_PRAEFIX = "lesefehler:";

/** Der einzige Leser des Schalters (Standard AUS). */
export function lesefehlerKanalAn() {
  try { return schalterAn(LESEFEHLER_KANAL) === true; } catch { return false; }
}

/** Der Name, den das Band sagt, je Wurzel des queryKey (nur Fachdaten ; Zähler wie chat-unread fehlen absichtlich). */
export const MODUL_NAMEN = Object.freeze({
  verwaltung: "Verwaltung", notifications: "Mitteilungen", kraftstoff: "Kraftstoff", material: "Material",
  unterkunft: "Unterkunft", ln: "Leistungsnachweise", fahrgemeinschaft: "Fahrgemeinschaft", statistik: "Controlling",
  abschluss: "Abschluss", fuhrpark: "Fuhrpark", akten: "Akten", sonstige_antraege: "Anträge", antraege: "Anträge",
  eventlog: "Verlauf", projekte: "Projekte", notation: "Notation", bestaetigung: "Bestätigungen", nachweis: "Nachweise",
  lohn: "Lohn", "lohn-einstellungen": "Lohn", koordination: "Koordination", dokumentregister: "Dokumente",
  dokumente: "Dokumente", dokumentkatalog: "Dokumente", dateien: "Dateien", qualis: "Qualifikationen",
  einsatzsteuerung: "Einsatzsteuerung", durchfuehrung: "Durchführung", stammdaten: "Stammdaten", plan: "Wochenplan",
  lnDossier: "Leistungsnachweise", fuel: "Kraftstoff", audit: "Audit", ketten: "Ketten",
});

/** Name einer Abfrage : meta.lesefehler (Text), sonst das Modul ihres queryKey, sonst null. */
export function lesefehlerName(query) {
  const m = query && query.meta && query.meta.lesefehler;
  if (typeof m === "string" && m.trim()) return m.trim();
  const wurzel = query && Array.isArray(query.queryKey) ? query.queryKey[0] : null;
  return typeof wurzel === "string" && Object.prototype.hasOwnProperty.call(MODUL_NAMEN, wurzel) ? MODUL_NAMEN[wurzel] : null;
}

const RECHTE_NEIN = new Set([401, 403, "401", "403", "42501", "PGRST301"]);
const istRechteNein = (e) => !!e && (RECHTE_NEIN.has(e.status) || RECHTE_NEIN.has(e.code) || RECHTE_NEIN.has(e.statusCode));
const istAbbruch = (e) => !!e && (e.name === "CancelledError" || e.revert === true || e.silent === true);
const online = () => { try { return typeof navigator === "undefined" || navigator.onLine !== false; } catch { return true; } };

/** Schließt den Kanal an einen QueryClient an ; gibt die Abmeldung zurück. */
export function kanalAnschliessen(client) {
  const gefallen = new Map();   // Name → Set(queryHash)
  const loesen = (name, hash) => {
    const s = gefallen.get(name); if (!s || !s.delete(hash)) return;
    if (s.size === 0) { gefallen.delete(name); try { quelleWiederDa(BAND_PRAEFIX + name); } catch { /* Band fehlt */ } }
  };
  const gnade = new Map();      // queryHash → Uhr (null : die Neulesung läuft)
  const gnadeAn = () => { try { return schalterAn(GNADE_SCHALTER) === true && typeof client.refetchQueries === "function"; } catch { return false; } };
  const gnadeWeg = (hash) => { const u = gnade.get(hash); if (u != null) clearTimeout(u); gnade.delete(hash); };
  const insBand = (n, hash) => { const s = gefallen.get(n) || new Set(); s.add(hash); gefallen.set(n, s); try { quelleFehltMelden(BAND_PRAEFIX + n); } catch { /* Band fehlt */ } leseFehlerNetzRundePlanen(); };
  const cache = client && typeof client.getQueryCache === "function" ? client.getQueryCache() : null;
  if (!cache || typeof cache.subscribe !== "function") return () => {};   // un client de banc (mock) sans cache : rien à écouter
  const abNetz = typeof client.refetchQueries !== "function" ? () => {} : leseFehlerNetzMitmachen({   // 23.12 : Netz zurück → die gefallenen Abfragen dieses Bandes neu lesen
    offen: () => gefallen.size > 0,
    lesen: () => { const h = new Set([...gefallen.values()].flatMap((s) => [...s])); return client.refetchQueries({ predicate: (q) => h.has(q.queryHash) }); },
  });
  const ab = cache.subscribe((ev) => {
    const q = ev && ev.query; if (!q) return;
    if (ev.type === "removed") { gnadeWeg(q.queryHash); const n = lesefehlerName({ queryKey: q.queryKey, meta: q.meta }); if (n) loesen(n, q.queryHash); return; }
    if (ev.type !== "updated" || !ev.action) return;
    const n = lesefehlerName({ queryKey: q.queryKey, meta: q.meta }); if (!n) return;
    if (ev.action.type === "success") { gnadeWeg(q.queryHash); loesen(n, q.queryHash); return; }
    if (ev.action.type !== "error") return;
    const e = ev.action.error;
    if (istAbbruch(e) || istRechteNein(e) || (e && (e.laeuftNoch === true || e.schonGemeldet === true)) || !online() || !lesefehlerKanalAn()) return;
    if (gnadeAn() && leseFehlerVoruebergehend(e) && !(gefallen.get(n) || new Set()).has(q.queryHash) && (gnade.get(q.queryHash) !== null || netzGeradeZurueck())) {   // null : die Neulesung selbst ist gefallen
      if (gnade.get(q.queryHash) == null) gnade.set(q.queryHash, setTimeout(() => {
        gnade.set(q.queryHash, null);
        Promise.resolve().then(() => client.refetchQueries({ queryKey: q.queryKey, exact: true })).catch(() => { /* der Stand entscheidet */ }).then(() => { if (gnade.get(q.queryHash) === null) gnade.delete(q.queryHash); });
      }, GNADE_MS));
      return;
    }
    insBand(n, q.queryHash);
  });
  return () => { for (const h of [...gnade.keys()]) gnadeWeg(h); abNetz(); ab(); };
}

/** Für die Bänke : was der Kanal ins Band gab, wieder heraus. */
export function _kanalVergessen() {
  for (const k of quelleFehltListe()) if (k.startsWith(BAND_PRAEFIX)) quelleWiederDa(k);
}
