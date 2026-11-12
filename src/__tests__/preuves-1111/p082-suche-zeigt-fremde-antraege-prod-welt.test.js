// RÉÉCRITURE DÉCLARÉE (12.11.2026, M2.fautes-app, OUI de M2 à la place d'A) : le MONDE du banc seulement.
// Le banc jouait l'interrupteur ABSENT (backendFlag `konfig` nul sous vitest → schalterAn = false), alors que la prod
// le porte à « an ». Valeur prise dans passation/A/prod/READ_FROM.md (coord/bus-1111, relevé A 2026-11-12T08:49Z, lecture
// seule) : suche:antraege_nur_antr=an. Les autres interrupteurs gardent leur lecture réelle.
// Aucune assertion retirée ni changée ; seul ce bloc (vi.hoisted + vi.mock) est ajouté. Ancien nom : *.rouge.test.js.
import { vi } from "vitest";
const PROD_READ_FROM = vi.hoisted(() => ({ "suche:antraege_nur_antr": "an" }));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k, ...r) => (Object.prototype.hasOwnProperty.call(PROD_READ_FROM, k) ? PROD_READ_FROM[k] === "an" : echt.schalterAn(k, ...r)) };
});
// ROUGE VOULU : la recherche globale montre à un profil SANS la vue Anträge (Materialwirtschaft) le nom, le type et le MOTIF des Anträge d'autrui (« … — urlaub · Familienfeier »), en entrée grisée — à verdir par la correction dans src/lib/globalSuche.js:209 (`for (const a of (antraege || []))` → `for (const a of (allow.includes("antr") ? antraege : []))`, une ligne pour une ligne).
// ============================================================
//  PARCOURS 082 · 11.11.2026 — vu en jouant Material / Lager au téléphone :
//  loupe › « Hellmann » → « Dorian Hellmann — urlaub · Antrag · Urlaub:
//  Familienfeier » (entrée non ouvrable). Le profil n'a ni `antr` ni aucune
//  vue des Anträge (src/lib/roles.js:355). L'en-tête du moteur le dit : une
//  recherche est une PORTE, « un écran hors du profil n'apparaît pas »
//  (globalSuche.js:139-142) ; pour les Anträge, le verrou ne fait que griser.
//  Le motif d'une absence est une donnée personnelle. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../../lib/globalSuche.js";

const ANTRAEGE = [{ id: "a1", name: "Erika Muster", typ: "urlaub", grund: "Familienfeier", status: "offen" }];
const sd = { mitarbeiter: [{ id: "erika", name: "Erika Muster" }] };
const MATERIAL_ALLOW = ["lage", "plan", "quartal", "bilanz", "monat", "postfach", "datencenter", "dokumentation",
  "abweichungen", "assistent", "material", "matverfolgung", "msgs", "todos", "konto", "showroom"];

describe("Parcours 082 · la loupe ne montre pas les Anträge à qui ne les voit pas", () => {
  it("ROUGE : Materialwirtschaft (sans « antr ») ne trouve aucun Antrag, ni son motif", () => {
    const r = sucheAlles("Muster", { sd, antraege: ANTRAEGE, allow: MATERIAL_ALLOW });
    expect(r.filter((x) => x.ic === "📩")).toEqual([]);
    expect(JSON.stringify(r)).not.toContain("Familienfeier");
  });
  it("ROUGE : chercher le motif ne le révèle pas", () => {
    expect(sucheAlles("Familienfeier", { sd, antraege: ANTRAEGE, allow: MATERIAL_ALLOW })).toEqual([]);
  });
  it("témoin : un profil avec la vue « antr » trouve l'Antrag et l'ouvre", () => {
    const r = sucheAlles("Familienfeier", { sd, antraege: ANTRAEGE, allow: [...MATERIAL_ALLOW, "antr"] });
    expect(r).toHaveLength(1);
    expect(r[0].view).toBe("antr");
    expect(r[0].sub).toBe("Familienfeier");
  });
  it("témoin : la personne elle-même reste trouvable par Materialwirtschaft", () => {
    const r = sucheAlles("Muster", { sd, antraege: ANTRAEGE, allow: MATERIAL_ALLOW });
    expect(r.some((x) => x.titel === "Erika Muster" && x.ic !== "📩")).toBe(true);
  });
});
