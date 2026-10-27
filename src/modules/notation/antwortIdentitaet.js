// ============================================================
//  R33 · Etappe 3 — DER MITARBEITER ANTWORTET NUR FÜR SICH SELBST.
//
//  `stellungnahmeAntworten` prüfte nur, dass die übergebene `mitarbeiterId`
//  in der Stellungnahme GENANNT ist — nicht, dass sie dem Konto gehört, das
//  die Porte drückt. Bei einer Stellungnahme mit zwei Verursachern konnte das
//  Mitarbeiterkonto A also die Antwort von B schreiben (und überschreiben):
//  die Akte trug dann eine Aussage unter B's Namen, die B nie gemacht hat,
//  und die Bitte an B wurde zurückgezogen.
//
//  Die Sitzung kennt den NAMEN des Kontos (`verlaufAkteur().name`), die
//  Porte bekommt eine ID. Der Abgleich läuft über die Stammdaten — wie
//  `bestaetigung#antwortRechtFehler` mit `gleicherName` (namensSchluessel).
//  Wie dort: ohne Profil, ohne Namen oder ohne lesbare Stammdaten entscheidet
//  der Zweifel nicht gegen den Mann (Rejeu, Bänke, Maschine).
// ============================================================
import { sGet } from "../../lib/storage.js";
import { verlaufAkteur } from "../../lib/verlauf.js";
import { gleicherName, clean } from "../../lib/format.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";

/** Rend le motif de refus, ou null quand l'appelant peut répondre pour `mitarbeiterId`. */
export async function eigeneAntwortFehler(mitarbeiterId) {
  const a = verlaufAkteur();
  if (!a || String(a.drole || "").trim() !== "mitarbeiter") return null;
  const name = clean(a.name);
  const id = clean(mitarbeiterId);
  if (!name || !id) return null;
  let sd = null;
  try { sd = await sGet(STAMMDATEN_KEY, null); } catch { sd = null; }
  const liste = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter.filter((m) => m && typeof m === "object") : [];
  if (!liste.length) return null;
  const eigene = liste.filter((m) => gleicherName(m.name, name)).map((m) => clean(m.id));
  if (eigene.includes(id)) return null;
  return `Nur die eigene Antwort: ${name} kann nicht für einen anderen Mitarbeiter antworten`;
}

/** Wirft den Motif — der Aufruf steht in der Porte vor jedem Lesen/Schreiben. */
export async function eigeneAntwortPruefen(a) {
  const f = await eigeneAntwortFehler(a && a.mitarbeiterId);
  if (f) throw new Error(f);
}
