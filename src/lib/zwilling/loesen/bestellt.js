// ============================================================
//  DER ZWILLING LÖST · SCHON BESTELLT ? (A4, 25.12.2026). PUR. Chef, Disposition und Material merken dieselbe Bestellung vor, jeder an seiner Stelle (u-planbedarf-tueren.js, u-ressourcen-tueren.js) : eine offene Aufgabe zählt für alle.
//  Verglichen wird die Zeile der Aufgabe : « 2 × Prüflampe für Musterstadt, bis 27.12.2026 ». Fehlt inzwischen mehr als vorgemerkt, ist es eine neue Bestellung.
// ============================================================
const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), klein = (v) => String(v ?? "").trim().normalize("NFC").toLowerCase().replace(/\s+/gu, " "), ZU = new Set(["erledigt", "geprueft", "storniert", "verworfen"]);
const ZEILE = /^(?:(?:nach)?bestellen: )?(\d+(?:,\d+)?) × (.+? für .+?)(?:, bis \d\d\.\d\d\.\d{4})?$/u;
const lesen = (z) => { const m = ZEILE.exec(klein(z)); return m ? { menge: Number(m[1].replace(",", ".")), was: m[2] } : null; };
export const SCHON_BESTELLT = "Die Bestellung steht schon bei den Aufgaben der Materialwirtschaft.";
/** → (Zeile) => true, wenn diese Menge für diese Baustelle schon vorgemerkt ist */
export function bestelltAus(todos) {
  const je = new Map(); for (const t of L(todos)) if (t.besitzerRolle === "material" && !ZU.has(t.status) && !t.deletedAt && !t.geloescht) for (const z of [t.titel, ...String(t.beschreibung || "").split("\n")]) { const x = lesen(z); if (x) je.set(x.was, (je.get(x.was) || 0) + x.menge); }
  return (zeile) => { const x = lesen(zeile); return !!x && (je.get(x.was) || 0) >= x.menge; };
}
/** Nicht gelesen : dann weiß es niemand, und die Bestellung geht wie sonst. */
export async function bestelltLesen(koordination) { try { const k = await koordination(), u = typeof k.uebersicht === "function" ? await k.uebersicht() : null; return bestelltAus(u && !u.leseFehler ? u.todos : []); } catch { return () => false; } }
