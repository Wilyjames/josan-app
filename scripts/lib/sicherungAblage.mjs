// =============================================================================
// QCM F8 · 30.10.2026 — WO EINE PRODUKTIONS-SICHERUNG LIEGT, UND WO NICHT.
//
// Inhaber-Entscheid (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md, ID F8):
//   « Sauvegardes de production dans le dépôt de code →
//     a) Les retirer des fichiers actuels, avec une copie hors du dépôt. »
//
// DER BEFUND, gezählt, nicht vermutet. Die Datenläufe der Dispo schreiben ihre
// Sicherung und ihren Bericht mit
// `resolve(process.cwd(), "docs/AUTOPILOT/…-SAUVEGARDE-prod-….json")` — also
// MITTEN IN DEN QUELLBAUM. Auf `ad11ace5f` liegen so 32 Dateien im Depot, die
// Produktionsdaten tragen: Wochenpläne, Materiallisten, Fichen, und in
// `EMAIL-ENTFERNEN-*` sogar die Spalten, aus denen E-Mail-Adressen entfernt
// werden sollten. Jeder, der das Depot klont, hat sie. Ein Depot ist kein
// Sicherungsort: es wird geteilt, gespiegelt, auf Rechner gelegt, die mit der
// Produktion nichts zu tun haben.
//
// WAS DIESES MODUL TUT, und was es ausdrücklich NICHT tut:
//   · es gibt den Ordner AUSSERHALB des Depots (`sicherungsOrdner`) und
//     verweigert jeden Pfad, der im Depot läge (`sicherungZiel` wirft);
//   · es erkennt die Dateinamen der Produktions-Sicherungen
//     (`istProdSicherung`) — damit eine Wache sagen kann, dass wieder eine
//     im Depot liegt;
//   · es LÖSCHT NICHTS. Die 32 Dateien, die schon da sind, kann nur jemand
//     herausnehmen, der die Kopie außerhalb des Depots WIRKLICH hat — und
//     das ist die Deploy-Sitzung, nicht ein Bauzweig in einem Container, der
//     nach der Sitzung verschwindet. Eine Datei hier zu löschen, deren Kopie
//     außerhalb es noch nicht gibt, wäre genau die Bedingung des Entscheids
//     verletzt (« avec une copie hors du dépôt »).
//
// DER ORDNER. `JOSAN_SICHERUNG_DIR`, wenn gesetzt; sonst der Nachbar des
// Depots, `<depot>/../josan-sicherungen`. Nachbar und nicht `/tmp`: eine
// Sicherung, die beim nächsten Neustart fort ist, ist keine.
//
// Modul FEUILLE bis auf `node:path` — es rechnet mit Pfaden, es liest keine.
// =============================================================================
import path from "node:path";

/** Der Umgebungsname, mit dem der Deploy den Ordner setzt. */
export const ORDNER_ENV = "JOSAN_SICHERUNG_DIR";

/** Der Nachbar-Ordner, wenn niemand etwas anderes sagt. */
export const ORDNER_STANDARD = "josan-sicherungen";

/** Die Namen, die eine PRODUKTIONS-Sicherung oder ihren Bericht tragen.
 *  Gemessen an den 32 Dateien auf `ad11ace5f`: `CLAUSE-377-SAUVEGARDE-prod-…`,
 *  `CLAUSE-377-ERSETZT-prod-…`, `KW42-ERGAENZT-SAUVEGARDE-prod-…`,
 *  `KW43-MATERIAL-SAUVEGARDE-prod-…`, `EMAIL-ENTFERNEN-<tabelle>-prod-…`,
 *  `EINHEITEN-SAUVEGARDE-<tabelle>-prod-…`, `WORTLAUT-527-*-prod-…`.
 *  Das Entscheidende ist nicht das Vorwort, sondern die Mitte: ein Wort, das
 *  von einer Sicherung oder einem Ersetzen spricht, UND die Welt `prod`. So
 *  wird auch der Lauf von morgen erkannt, dessen Vorwort heute niemand kennt. */
//  06.11.2026 (relecture R6 tour 3, m-5) : + SECOURS — le fichier de secours du Verlauf (VERLAUF-SECOURS-prod-<ts>.json).
export const PROD_SICHERUNG = /(SAUVEGARDE|SICHERUNG|ERSETZT|ENTFERNEN|ERGAENZT|SPUR|SECOURS)[A-Za-z0-9_-]*-prod-.*\.json$/;

/** Trägt dieser Dateiname eine Produktions-Sicherung? */
export function istProdSicherung(datei) {
  return PROD_SICHERUNG.test(path.basename(String(datei || "")));
}

/** Aus einer Liste von Depot-Dateien die Produktions-Sicherungen, sortiert.
 *  Nimmt eine LISTE (z. B. die Ausgabe von `git ls-files`), liest selbst
 *  nichts: so ist sie in der Bank ohne Datenträger prüfbar. */
export function prodSicherungenIn(dateien) {
  return [...new Set((dateien || []).map((d) => String(d)).filter(istProdSicherung))].sort();
}

/** Liegt dieser Pfad im Depot? Vergleicht AUFGELÖST, damit `..` und ein
 *  Symlink-freier Umweg nicht daran vorbeikommen. */
export function imDepot(pfad, wurzel) {
  const w = path.resolve(String(wurzel || "."));
  const p = path.resolve(String(pfad || ""));
  if (p === w) return true;
  return p.startsWith(w + path.sep);
}

/** Der Ordner der Sicherungen — außerhalb des Depots.
 *  @param {object} [o]
 *  @param {object} [o.env] — die Umgebung (Bank: eine eigene).
 *  @param {string} [o.wurzel] — die Wurzel des Depots. */
export function sicherungsOrdner({ env = process.env, wurzel = process.cwd() } = {}) {
  const gesetzt = env && env[ORDNER_ENV];
  if (gesetzt && String(gesetzt).trim()) return path.resolve(String(gesetzt).trim());
  return path.resolve(path.dirname(path.resolve(String(wurzel))), ORDNER_STANDARD);
}

/** Das Ziel EINER Sicherung. Wirft, wenn es im Depot läge — mit dem Satz, den
 *  der Mensch am Schirm braucht, nicht nur mit einem Code.
 *  @returns {string} der absolute Pfad, in dem die Datei zu schreiben ist. */
export function sicherungZiel(name, { env = process.env, wurzel = process.cwd() } = {}) {
  const n = path.basename(String(name || ""));
  if (!n || n === "." || n === "..") {
    throw new Error("Sicherung ohne Namen: es wird nichts geschrieben.");
  }
  const ordner = sicherungsOrdner({ env, wurzel });
  const ziel = path.join(ordner, n);
  if (imDepot(ziel, wurzel)) {
    throw new Error(
      `Die Sicherung ${n} würde IM Depot landen (${ziel}). Das Depot ist kein Sicherungsort — `
      + `es wird geteilt und geklont. Entscheid des Inhabers vom 30.10.2026 (QCM F8): `
      + `Produktions-Sicherungen liegen außerhalb. Setze ${ORDNER_ENV} auf einen Ordner `
      + `außerhalb von ${path.resolve(String(wurzel))} und starte den Lauf neu. `
      + `Es wurde nichts geschrieben und nichts verändert.`);
  }
  return ziel;
}
