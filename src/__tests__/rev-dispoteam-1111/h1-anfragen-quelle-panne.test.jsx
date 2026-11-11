// ============================================================
//  REVUE dispoteam (11.11.2026) · H1 (audit mitteilungen @4be2808, revue @42b90a0) — Team › Anfragen.
//  Une source de la file en panne (ex. Kraftstoff) et rien d'autre à montrer : l'écran disait « Wird geladen … »
//  sans fin. Attendu : il nomme la source non lue et propose « Erneut versuchen » ; jamais « Alles beantwortet ».
//  Dépendance : `fehler` est rendu par useAnfragen sur a/rev-mitteilungen-1111 ; sans lui (q.fehler absent),
//  l'écran reste exactement comme avant (témoin ③). Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AnfragenListe } from "../../modules/dispoteam/komm/AnfragenTeam.jsx";

const text = (q) => renderToStaticMarkup(<AnfragenListe q={{ zeilen: [], arten: [], zahlen: { gesamt: 0, jeArt: {} }, auffrischen: () => {}, ...q }} suche="" setSuche={() => {}} art="alle" setArt={() => {}} onWahl={() => {}} />)
  .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("rev dispoteam H1 · Anfragen : une source en panne est dite, pas « Wird geladen » sans fin", () => {
  it("① file vide, Kraftstoff en panne (laedt reste vrai) → « Nicht gelesen: Kraftstoff — Erneut versuchen »", () => {
    const t = text({ laedt: true, ungelesen: ["kraftstoff"], fehler: ["kraftstoff"] });
    expect(t).toContain("Nicht gelesen: Kraftstoff");
    expect(t).toContain("Erneut versuchen");
    expect(t).not.toContain("Wird geladen");
    expect(t).not.toContain("Alles beantwortet");
  });
  it("② des lignes ET une source en panne → la panne est dite au-dessus des lignes", () => {
    const zeilen = [{ id: "a1", art: "kraftstoff", maName: "Ada Beispiel", titel: "Tankkarte", seit: "2026-11-11T08:00:00Z", prioritaet: 2 }];
    const t = text({ laedt: false, fehler: ["material", "stellungnahmen"], zeilen });
    expect(t).toContain("Nicht gelesen: Material, Stellungnahmen");
  });
  it("③ témoin (useAnfragen sans `fehler`, avant la branche mitteilungen) : chargement et vide comme avant", () => {
    expect(text({ laedt: true })).toContain("Wird geladen");
    expect(text({ laedt: false })).toContain("Alles beantwortet");
    expect(text({ laedt: false, fehler: [] })).not.toContain("Nicht gelesen");
  });
});
