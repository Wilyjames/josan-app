// ============================================================
//  QCM F9 (Inhaber-Entscheid 30.10.2026) — « Mode démo global en
//  production : bloquer son activation tant qu'un module lit le nouveau
//  stockage, puis le limiter à l'ancien stockage. »
//
//  WARUM DAS EIN ECHTES RISIKO IST, und nicht Vorsicht auf Verdacht.
//  Die globale Demo arbeitet mit einem PRÄFIX: `globalDemoAktivieren`
//  fotografiert die reale Welt in den Raum `demo:` (lib/storage.js, DEMO),
//  und ab dem Augenblick, in dem die Fahne steht, liest und schreibt jeder
//  Browser unter `demo:<schlüssel>`. Das Präfix lebt im KV — im ALTEN
//  Speicher. Eine Lesung, die am KV vorbeigeht (`read_from` auf `tables`,
//  `dual` oder `storage`), kennt dieses Präfix NICHT: sie liest die
//  Tabellen bzw. den Objektspeicher, also die ECHTEN Daten.
//
//  Die beiden Folgen, beide schlimm, und beide in Produktion:
//   · wer in der Demo etwas ändert, ändert es in Wahrheit, weil der
//     Schreibweg derselben Tabelle gilt — die Demo ist dann keine Demo;
//   · wer in der Demo etwas liest, sieht echte Namen und echte Beträge in
//     einem Schirm, den alle Beteiligten für eine Vorführung halten.
//  Darum wird die Aktivierung GESPERRT, solange ein Schalter nicht `kv`
//  sagt — nicht gewarnt, nicht nachgefragt: gesperrt.
//
//  VOLLSTÄNDIG VON BAUART. Dieses Modul kennt keine Liste von Domänen.
//  Es nimmt die Karte `read_from` und nennt JEDEN Eintrag, dessen Wert auf
//  den neuen Speicher zeigt. Ein Schalter, den es morgen gibt und den
//  heute niemand kennt, wird damit ebenfalls gefunden — eine gepflegte
//  Liste wäre genau die Stelle, an der später einer fehlt.
//
//  Modul FEUILLE: kein Import. Die Werte stehen in `data/backendFlag.js`
//  (`modusFuer`: kv | dual | tables, `dateienModus`: kv | dual | storage).
// ============================================================

/** Der alte Speicher — der KV, in dem das Demo-Präfix lebt. */
export const ALTER_SPEICHER = "kv";

/** Die Werte, mit denen ein Schalter am KV vorbei liest.
 *  `tables` = die Formtabellen, `storage` = der Objektspeicher,
 *  `dual` = beide zugleich (auch das liest schon die neue Seite). */
export const NEUE_SPEICHER_WERTE = Object.freeze(["dual", "tables", "storage"]);

/*  Schalter, die NICHT vom Speicher sprechen, obwohl sie in derselben Karte
 *  wohnen: `<domaene>:kv` = "aus" (die Kopie ins KV), `chat:bilanz` =
 *  "server" (eine Rechnung, kein Speicher), `<domaene>:cas` = "eintrag"
 *  (die Form des Schreibens). Keiner von ihnen trägt je einen der drei
 *  Werte oben — sie stehen hier nur, damit der nächste Leser nicht nach
 *  ihnen sucht.
 *
 *  SIE STANDEN BIS HIERHER ALS `export const KEINE_SPEICHER_SCHALTER`. Den
 *  Export hat niemand gelesen (eine Nennung im ganzen Depot: er selbst), und
 *  er trug nichts, was dieser Absatz nicht schon sagt — die drei Schalter
 *  sind oben beim Namen genannt. Als Liste im Code sah er aus wie eine Regel,
 *  die irgendwo geprüft wird; das war er nie. Das Wissen bleibt, die falsche
 *  Zusage geht. */

/** Der Name eines Schalters, wie ein Mensch ihn liest: `kvs:dokumente` →
 *  `dokumente`, `dateien_foto` → `dateien_foto`. Das Präfix `kvs:` trägt
 *  keine Auskunft (kvLeseQuellen.js, LESE_PRAEFIX). */
export function schalterName(schluessel) {
  const s = String(schluessel || "");
  return s.startsWith("kvs:") ? s.slice(4) : s;
}

/** Jeder Schalter der Karte, der auf den neuen Speicher zeigt — sortiert,
 *  damit die Meldung und das Band sich nicht von der Reihenfolge eines
 *  Objekts abhängig machen. `[]` heißt: alles liest noch das KV. */
export function neueSpeicherLeser(readFrom) {
  if (!readFrom || typeof readFrom !== "object") return [];
  const raus = [];
  for (const [schluessel, wert] of Object.entries(readFrom)) {
    if (typeof wert !== "string") continue;
    if (!NEUE_SPEICHER_WERTE.includes(wert)) continue;
    raus.push({ schalter: String(schluessel), name: schalterName(schluessel), wert });
  }
  raus.sort((a, b) => (a.schalter < b.schalter ? -1 : a.schalter > b.schalter ? 1 : 0));
  return raus;
}

/** Liest überhaupt noch alles das KV? */
export function nurAlterSpeicher(readFrom) {
  return neueSpeicherLeser(readFrom).length === 0;
}

/** Der Satz, den der Master am Schirm liest. Er nennt JEDEN Schalter mit
 *  seinem Wert: wer die Demo braucht, muss wissen, was er dafür
 *  zurückstellen müsste, und zwar ohne nachzufragen. */
export function neueSpeicherSatz(leser) {
  const l = Array.isArray(leser) ? leser : [];
  if (!l.length) return "";
  const liste = l.map((x) => `${x.name} = ${x.wert}`).join(", ");
  return "Die globale Demo bleibt aus, solange ein Modul den neuen Speicher liest: "
    + liste
    + ". Die Demo arbeitet im Präfix demo: des alten Speichers (KV); eine Lesung aus Tabellen "
    + "oder aus dem Objektspeicher kennt dieses Präfix nicht und würde die echten Daten zeigen "
    + "und verändern. Erst alle Schalter auf kv, dann die Demo.";
}
