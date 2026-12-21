// AUDIT A2-partiels (13.11) — FAUTE-A2-partiels-09 (anforderungen).
// « Schicht bestätigen » : seule team_anforderung_antworten passe l'Anforderung à
// « erledigt » (migration 20261108203000 l.332-377, aucun trigger). La carte du chat
// (todoKarten.js:66) répond sur place (Bestätigen / Ablehnen). La carte « Für dich »
// de Heute (fuerDichAnsicht.js:43, MaFuerDich.jsx:230) mène seulement au Plan, d'où
// rien ne répond : l'Anforderung reste offen, puis überfällig, et la relance part.
// Monde inventé.
import { describe, it, expect } from "vitest";
import { fuerDichKarte } from "../../modules/anforderungen/fuerDichAnsicht.js";
import { anforderungKarte } from "../../modules/chat/maKanaele/todoKarten.js";
import { readFileSync } from "node:fs";

const A = { id: "a1", typ: "schicht_bestaetigen", von_name: "", details: {}, faelligkeit: { gruppe: "dringend", etikett: "in 4 Std." } };

describe("FAUTE-A2-partiels-09 · « Für dich » : Schicht bestätigen sans réponse possible", () => {
  it("témoin : la carte du chat répond (ja/nein)", () => {
    expect(anforderungKarte(A).knoepfe.some((k) => k && k.antwort)).toBe(true);
  });
  it("la carte de Heute porte aussi une réponse (pas seulement un saut vers le Plan)", () => {
    const k = fuerDichKarte(A);
    const antwortet = !!(k.jaNein || k.gesehen || k.antwort || (Array.isArray(k.knoepfe) && k.knoepfe.some((x) => x && x.antwort)));
    expect(antwortet, `aujourd'hui : ziel « ${k.ziel} », aucune réponse`).toBe(true);
  });
  it("l'écran envoie la réponse { ja } par repo.antworten (Bestätigen / Ablehnen)", () => {
    const src = readFileSync(new URL("../../modules/anforderungen/components/MaFuerDich.jsx", import.meta.url), "utf8");
    expect(src).toContain("k.jaNein &&");
    expect(src).toContain("gesehen(k, { ja }");
    expect(src).toContain("await repo.antworten(k.id, antwort)");
  });
  it("les autres types ne gagnent pas de ja/nein", () => {
    expect(fuerDichKarte({ ...A, typ: "checkliste", details: { punkte: ["a"] } }).jaNein).toBe(false);
    expect(fuerDichKarte({ ...A, typ: "erinnerung" }).jaNein).toBe(false);
  });
});
