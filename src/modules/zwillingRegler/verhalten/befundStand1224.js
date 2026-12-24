// 24.12.2026 (C4) — LA BANDE ET LA CARTE DISENT LA MÊME CHOSE.
//  Medizin. Unterlagen : la bande du haut disait « 0 Punkte warten · ruhig », la carte dessous « 40 Schichten gefährdet ». La bande ne
//  compte que la file des décisions, la carte lit l'écran. La carte dépose ici son premier chiffre ; quand la file de cet écran est
//  vide, la bande le reprend, avec les mêmes mots. Rien n'est recalculé, aucun nom, aucun montant : un nombre entier et son mot.
import { useEffect, useSyncExternalStore } from "react";

const SCHWER = { rot: 2, orange: 1 };
/** Le fait d'une carte : { n, text, ton } ; null quand elle est calme (ou que rien n'y est rouge ou orange). Pure. */
export function befundKurz(b) {
  if (!b || b.fehler || b.ruhig) return null;
  const wartet = (Array.isArray(b.zeilen) ? b.zeilen : []).filter((z) => z && SCHWER[z.ton || "orange"]);
  if (!wartet.length) return null;
  const ton = wartet.some((z) => z.ton === "rot") ? "rot" : "orange";
  const z = (Array.isArray(b.zahlen) ? b.zahlen : []).find((x) => x && Number.isInteger(x.n) && x.n > 0 && x.text && SCHWER[x.ton || "orange"]);
  return z ? { n: z.n, text: String(z.text), ton: z.ton || "orange" } : { n: wartet.length, text: wartet.length === 1 ? "Punkt wartet" : "Punkte warten", ton };
}

const karten = new Map(); let stand = null; const hoerer = new Set();
export function befundSetzen(anker, k) {
  const alt = karten.get(anker); if (!alt && !k) return;
  if (alt && k && alt.n === k.n && alt.text === k.text && alt.ton === k.ton) return;
  if (k) karten.set(anker, k); else karten.delete(anker);
  stand = [...karten.values()].sort((a, b) => SCHWER[b.ton] - SCHWER[a.ton])[0] || null;   // plusieurs cartes : la plus grave, puis la première
  for (const f of [...hoerer]) f();
}
/** Une carte dépose son fait tant qu'elle est à l'écran. */
export function useBefundMelden(anker, b) { useEffect(() => { befundSetzen(anker, befundKurz(b)); return () => befundSetzen(anker, null); }, [anker, b]); }
const abo = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; }, jetzt = () => stand;
export const useBefundStand = () => useSyncExternalStore(abo, jetzt, jetzt);
