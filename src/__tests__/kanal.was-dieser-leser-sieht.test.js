// ============================================================
//  LE CANAL SAKRA NE MONTRE PLUS TOUT À TOUT LE MONDE.
//
//  CONSTAT (inventaire des fonctions jamais appelées, 08.08).
//  `nachrichtenFuerLeser` existait, était testée, et n'était appelée par
//  PERSONNE. Le hook `useSakraKanal` rendait `kanalNachrichten(store)` — la
//  liste ENTIÈRE — et l'écran l'affichait telle quelle. Un message adressé
//  nommément à UN Sakra était donc lisible par tous les membres du canal.
//
//  Le module savait répondre « ceci ne te regarde pas ». Personne ne lui
//  posait la question.
//
//  La règle, telle qu'elle est écrite dans kanal.js :
//   · aucun destinataire  → message de groupe, visible de tous
//   · destinataires nommés → visible d'eux seuls
//   · l'auteur voit toujours ce qu'il a écrit
// ============================================================
import { describe, it, expect } from "vitest";
import { nachrichtenFuerLeser } from "../modules/ln/kanal.js";

const store = { messages: [
  { id: "m1", text: "Für alle: LN bis Freitag 12 Uhr",
    vonId: "lnm", vonName: "LN-Management", ts: "2026-08-08T08:00:00Z" },
  { id: "m2", text: "Anna, dein LN von Wörth fehlt noch",
    vonId: "lnm", vonName: "LN-Management", anListe: [{ id: "m-anna", name: "Anna" }],
    ts: "2026-08-08T09:00:00Z" },
  { id: "m3", text: "Bertan, bitte den Tankbeleg nachreichen",
    vonId: "lnm", vonName: "LN-Management", anListe: [{ id: "m-bertan", name: "Bertan" }],
    ts: "2026-08-08T09:30:00Z" },
  { id: "m4", text: "Mache ich heute Abend",
    vonId: "m-anna", vonName: "Anna", anListe: [{ id: "lnm", name: "LN-Management" }],
    ts: "2026-08-08T10:00:00Z" },
] };

const vus = (who) => nachrichtenFuerLeser(store, who).map((m) => m.id).sort();

describe("ce que chacun voit dans le canal", () => {
  it("Anna voit le message du groupe, le sien, et celui qui LA vise", () => {
    expect(vus({ michId: "m-anna", michName: "Anna" })).toEqual(["m1", "m2", "m4"]);
  });

  it("elle ne voit PAS celui adressé à Bertan", () => {
    expect(vus({ michId: "m-anna", michName: "Anna" })).not.toContain("m3");
  });

  it("Bertan voit le groupe et le sien — jamais celui d'Anna", () => {
    const b = vus({ michId: "m-bertan", michName: "Bertan" });
    expect(b).toEqual(["m1", "m3"]);
    expect(b).not.toContain("m2");
    expect(b, "ni la réponse d'Anna au LN-Manager").not.toContain("m4");
  });

  it("le LN-Manager voit tout ce qu'il a écrit, et ce qui le vise", () => {
    expect(vus({ michId: "lnm", michName: "LN-Management" }))
      .toEqual(["m1", "m2", "m3", "m4"]);
  });

  it("un membre du canal qui n'est visé nulle part ne voit que le groupe", () => {
    expect(vus({ michId: "m-carlos", michName: "Carlos" })).toEqual(["m1"]);
  });

  it("un lecteur inconnu ne voit que ce qui est adressé à personne", () => {
    expect(vus({})).toEqual(["m1"]);
    expect(vus({ michId: null, michName: "" })).toEqual(["m1"]);
  });

  it("le message de groupe reste visible de TOUS — on n'a rien sur-filtré", () => {
    for (const who of [{ michId: "m-anna", michName: "Anna" },
      { michId: "m-bertan", michName: "Bertan" },
      { michId: "m-carlos", michName: "Carlos" },
      { michId: "lnm", michName: "LN-Management" }])
      expect(vus(who), JSON.stringify(who)).toContain("m1");
  });

  it("le nom seul suffit quand l'identifiant manque", () => {
    expect(vus({ michName: "Anna" })).toContain("m2");
    expect(vus({ michName: "Anna" })).not.toContain("m3");
  });

  it("un magasin vide ou absent ne casse rien", () => {
    expect(nachrichtenFuerLeser(null, { michName: "Anna" })).toEqual([]);
    expect(nachrichtenFuerLeser({ messages: [] }, { michName: "Anna" })).toEqual([]);
  });
});
