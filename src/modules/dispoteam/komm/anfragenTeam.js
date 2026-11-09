// 09.11.2026 · KOMM-12 — Team › Anfragen (pur) : la couleur d'une sorte et le geste principal d'une ligne (AnfragenTeam.jsx).

/** La couleur d'une sorte d'Anfrage (jetons Team). */
export const ART_FARBE = Object.freeze({
  nachricht: "var(--tm-name-3)", abwesenheit: "var(--tm-name-7)", antrag: "var(--tm-name-5)", kraftstoff: "var(--tm-bordeaux)",
  material: "var(--tm-name-9)", ln: "var(--st-ok)", unterkunft: "var(--akzent)", stellungnahme: "var(--tm-name-0)",
});

/** Que fait le geste principal d'une ligne, dans Team ? → { art: "faden"|"ma"|"antr"|"go"|"keins", label, view? } */
export function hauptGeste(z) {
  if (!z) return { art: "keins", label: "" };
  if (z.art === "nachricht" && z.faden) return { art: "faden", label: "Antworten" };
  if (z.art === "nachricht" && z.maId) return { art: "ma", label: "Lesen" };
  const a = (z.aktionen || [])[0] || {};
  const view = a.ziel || (z.ziel && z.ziel.view) || "";
  if (view === "antr") return { art: "antr", label: a.label || "Entscheiden" };
  if (view && view !== "msgs") return { art: "go", label: a.label || "Öffnen", view };
  return { art: "keins", label: "" };
}

