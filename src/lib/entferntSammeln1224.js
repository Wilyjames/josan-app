// FONCTIONS-1, 24.12.2026 (gefunden von SMART-2) — eine Zeile mit fünf Tagen löschen zeigte fünf große Meldungen ; sie deckten « Wirkung dieser Änderung » und « Rückgängig » zu.
//  Was in EINEM Geste entfernt wird, sagt EINE Meldung mit der Zahl. Ein einziger Eintrag : Wort für Wort die Meldung von vorher. Die Nachrichten an die Personen bleiben unberührt.
import { clean } from "./format.js";

/** l = [{ name, imp }] (imp : impakt.js#schichtAenderungsImpakt) → der Text der einen Meldung. PUR. */
export function entferntText(l, t = (s) => s) {
  if (l.length === 1) return `${l[0].imp.titel} — ${l[0].imp.folgen.map((f) => t(f.text)).join(" · ")}`;
  const namen = [...new Set(l.map((x) => clean(x.name)).filter(Boolean))], wer = namen.length > 3 ? `${namen.length} Personen` : namen.join(", ");
  const mehr = [...new Map(l.flatMap((x) => x.imp.folgen).filter((f) => !["bestaetigung", "lohn"].includes(f.bereich)).map((f) => [f.bereich, f.bereich === "material" ? "Material-Bedarf prüfen" : f.text])).values()];
  return `${wer} aus ${l.length} Schichten entfernt. ${[t("Bestätigungen und Stunden dieser Schichten zählen nicht mehr"), ...mehr.map((x) => t(x))].join(" · ")}`;
}

/** Sammelt, was im selben Geste kommt, und zeigt es einmal, sobald der Geste fertig ist. `wartet()` : eine Meldung kommt noch, « Zeile gelöscht » ist dann überflüssig. */
export function entferntSammler() {
  let l = [];
  const melden = (name, imp, zeigen, t) => { l.push({ name, imp }); if (l.length === 1) queueMicrotask(() => { const x = l; l = []; zeigen(entferntText(x, t), "warn"); }); };
  melden.wartet = () => l.length > 0; return melden;
}
