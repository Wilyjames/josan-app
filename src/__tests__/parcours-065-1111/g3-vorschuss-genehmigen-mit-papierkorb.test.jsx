// VERDI le 11.11.2026 par la fenêtre « Correctifs antraege » (branche a/corr-antraege-1111) ; banc repris de a/parcours-065-1111
// (….rouge.test), assertions inchangées. Les cas titrés « ROUGE — » étaient rouges avant la correction ; ils sont verts.
// En-tête d'origine : ROUGE VOULU : sur la carte Vorschuss / Tausch, « ✓ Genehmigen » ouvre la boîte « Diesen Antrag genehmigen? »
// avec la pastille CORBEILLE 🗑 et le bouton ROUGE d'un effacement — à verdir par la correction dans
// src/modules/antraege/components/SonstigeAntraegeBereich.jsx l. 80 : `gefahr: status === "abgelehnt",`
// (au lieu de `gefahr: true,` — même ligne, rien d'inséré).
//
// PARCOURS 065 (Geschäftsführung · Anträge), 11.11.2026, à l'écran (1366×768) : le Vorschuss 250,75 € de
// « Dorian … », « ✓ Genehmigen » → boîte « 🗑 Diesen Antrag genehmigen? » + bouton rouge « Genehmigen ».
// Le commentaire du fichier (l. 44-60) dit lui-même : « elles reçoivent la question, SANS le mot
// d'irréversibilité (elles restent révisables) ». `Bestaetigen.jsx` l. 80-81 peint 🗑 + rouge dès que
// `gefahr` est vrai. Même défaut que le parcours 095 F3, ici dans le module antraege (autre fichier).
//
// Ce banc EXÉCUTE la carte livrée (`AntragKarte`) : les hooks de React sont remplacés par des valeurs fixes,
// l'arbre rendu est parcouru, le vrai `onClick` du bouton est appelé, et la question posée est lue.
import { describe, it, expect, vi, beforeEach } from "vitest";

const fragen = [];
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (v) => [typeof v === "function" ? v() : v, () => {}];
  const useMemo = (f) => f();
  const useEffect = () => {};
  return { ...R, default: { ...R, useState, useMemo, useEffect }, useState, useMemo, useEffect };
});
vi.mock("../../lib/frage.js", () => ({ frage: async (o) => { fragen.push(o); return false; } }));

const { AntragKarte } = await import("../../modules/antraege/components/SonstigeAntraegeBereich.jsx");
const { setActiveLang } = await import("../../i18n.js");

const textVon = (el) => (el == null || typeof el === "boolean" ? "" : typeof el === "string" || typeof el === "number" ? String(el)
  : Array.isArray(el) ? el.map(textVon).join("") : el.props ? textVon(el.props.children) : "");
function knopf(el, wort) {
  if (el == null || typeof el !== "object") return null;
  if (Array.isArray(el)) { for (const k of el) { const r = knopf(k, wort); if (r) return r; } return null; }
  if (el.type === "button" && textVon(el).includes(wort)) return el;
  return el.props ? knopf(el.props.children, wort) : null;
}
const karte = (typ, betrag) => AntragKarte({
  a: { id: "v1", typ, status: "beantragt", mitarbeiterId: "m1", name: "Erfunden Eins", betrag, grund: "Kaution", createdAt: "2026-11-11T00:30:00Z" },
  sa: { antragBearbeiten: async () => {} }, drole: "chefin", toast: () => {}, mitarbeiter: [{ id: "m1", name: "Erfunden Eins" }] });

beforeEach(() => { fragen.length = 0; setActiveLang("de"); });

describe("PARCOURS 065 · G3 — accorder un Vorschuss n'est pas un effacement", () => {
  it("TÉMOIN (vert) — la GF voit « Genehmigen » et la question est bien posée", async () => {
    const b = knopf(karte("vorschuss", 250.75), "Genehmigen");
    expect(b, "le bouton existe pour la GF").toBeTruthy();
    await b.props.onClick();
    expect(fragen).toHaveLength(1);
    expect(fragen[0].titel).toBe("Diesen Antrag genehmigen?");
  });

  it("ROUGE — « Genehmigen » : la question n'a ni corbeille ni rouge (gefahr ≠ true)", async () => {
    await knopf(karte("vorschuss", 250.75), "Genehmigen").props.onClick();
    expect(fragen[0].gefahr).not.toBe(true);
  });
});
