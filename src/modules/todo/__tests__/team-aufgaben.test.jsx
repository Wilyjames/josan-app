// 08.11.2026 · KOMM-2 (a) tête 2 — « Aufgaben » dans Team (côté Dispo).
// Banc : la liste est celle du module (useMeineTodos), filtrée Für mich · Von mir vergeben ·
// An Abteilungen · Alle ; statut et retard lus dans le module ; « Für meine Abteilung
// übernehmen » passe par fuerAbteilungUebernehmen → todoSpeichern ; le rail de Team
// porte Aufgaben ; la liste des états ouverts suit celle du module.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { teamAufgabenAnsicht, teamAufgabeZeile, teamAufgabenPastille } from "../teamAufgabenAnsicht.js";
import TeamAufgaben from "../components/TeamAufgaben.jsx";
import { TEAM_RAIL } from "../../dispoteam/teamRail.js";

const ICH = { kontoId: "lea@josan.de", drole: "lohn" };
const NOW = new Date("2026-11-08T10:00:00Z");
const T = [
  { id: "A-1", titel: "Lohnzettel", status: "zugewiesen", besitzerId: "lea@josan.de", besitzerName: "Lea", besitzerRolle: "lohn", prioritaet: "wichtig", deadline: "2026-11-07T10:00:00Z" },
  { id: "A-2", titel: "Tankkarten", status: "offen", besitzerRolle: "lohn", prioritaet: "normal" },
  { id: "A-3", titel: "Material", status: "offen", besitzerRolle: "material", zugewiesenVon: "lohn", prioritaet: "normal", refTabelle: "team_nachrichten" },
  { id: "A-4", titel: "Alt", status: "geprueft", besitzerId: "lea@josan.de", besitzerRolle: "lohn" },
  { id: "A-5", titel: "Fertig gemeldet", status: "erledigt", besitzerId: "max@josan.de", besitzerRolle: "einsatzleiter", zugewiesenVon: "lohn" },
];

describe("KOMM-2 · Aufgaben — la liste du module, quatre filtres", () => {
  it("Für mich : les miennes et celles de mon Abteilung non prises ; jamais les closes", () => {
    expect(teamAufgabenAnsicht(T, "mir", ICH, NOW).zeilen.map((z) => z.id)).toEqual(["A-1", "A-2"]);
  });
  it("Von mir vergeben, An Abteilungen, Alle", () => {
    expect(teamAufgabenAnsicht(T, "vergeben", ICH, NOW).zeilen.map((z) => z.id).sort()).toEqual(["A-3", "A-5"]);
    expect(teamAufgabenAnsicht(T, "abt", ICH, NOW).zeilen.map((z) => z.id).sort()).toEqual(["A-2", "A-3"]);
    expect(teamAufgabenAnsicht(T, "alle", ICH, NOW).zeilen).toHaveLength(5);
    expect(teamAufgabenAnsicht(T, "alle", ICH, NOW).zaehler).toEqual({ mir: 2, vergeben: 1, abt: 2, alle: 3 });
  });
  it("une ligne : statut du module, retard par Frist opposable, geste « übernehmen » seulement pour mon Abteilung", () => {
    const z1 = teamAufgabeZeile(T[0], ICH, NOW);
    expect(z1).toMatchObject({ statusLabel: "zugewiesen", ueberfaellig: true, uebernehmbar: false, traeger: "Lea" });
    expect(teamAufgabeZeile(T[1], ICH, NOW)).toMatchObject({ uebernehmbar: true, abteilung: true, traeger: "lohn" });
    expect(teamAufgabeZeile(T[2], ICH, NOW)).toMatchObject({ uebernehmbar: false, ausTeam: true });
  });
  it("pastille : à faire pour moi + rendues « erledigt » à vérifier", () => {
    expect(teamAufgabenPastille(T, ICH)).toBe(2);
    expect(teamAufgabenPastille(null, ICH)).toBe(0);
  });
  it("les états ouverts suivent ceux du module (koordination/logic.js istOffen)", () => {
    const k = readFileSync("src/modules/koordination/logic.js", "utf8").match(/const istOffen = \(t\) => t && (\[[^\]]+\])/)[1];
    const hier = readFileSync("src/modules/todo/teamAufgabenAnsicht.js", "utf8").match(/const istOffen = \(t\) => !!t && (\[[^\]]+\])/)[1];
    expect(hier).toBe(k);
  });
});

describe("KOMM-2 · Aufgaben — le panneau", () => {
  const faux = (o = {}) => () => ({ laedt: false, alleTodos: T, todoSpeichern: async () => {}, ...o });
  it("se peint avec la liste ; « übernehmen » seulement sur A-2 ; rien en lecture seule", () => {
    const html = renderToStaticMarkup(<TeamAufgaben ich={{ ...ICH, name: "Lea" }} useTodos={faux()} />);
    expect(html).toContain("team.aufgabe.A-1");
    expect(html).toContain("team.aufgabe.uebernehmen.A-2");
    expect(html).not.toContain("team.aufgabe.uebernehmen.A-1");
    expect(renderToStaticMarkup(<TeamAufgaben ich={ICH} useTodos={faux()} nurLesen />)).not.toContain("team.aufgabe.uebernehmen");
  });
  it("le lien vers le module seulement si le profil a `todos`", () => {
    expect(renderToStaticMarkup(<TeamAufgaben ich={ICH} useTodos={faux()} go={() => {}} darfModul />)).toContain("team.aufgaben.modul");
    expect(renderToStaticMarkup(<TeamAufgaben ich={ICH} useTodos={faux()} go={() => {}} />)).not.toContain("team.aufgaben.modul");
  });
  it("la porte : todoSpeichern après fuerAbteilungUebernehmen ; aucun accès direct", () => {
    const src = readFileSync("src/modules/todo/components/TeamAufgaben.jsx", "utf8");
    // 11.11.2026 · MOD-TODO 10 — le geste vit dans `abteilungsUebernahme` (teamAufgabe.js), qui RELIT le magasin, juge par
    // `fuerAbteilungUebernehmen` puis écrit par la porte reçue : la même chaîne, aussi stricte, et mesurée par ce qu'elle fait.
    expect(src).toContain("abteilungsUebernahme({");
    expect(src).toContain("speichern: t.todoSpeichern");
    const geste = readFileSync("src/modules/todo/teamAufgabe.js", "utf8").split("export async function abteilungsUebernahme")[1];
    expect(geste.indexOf("fuerAbteilungUebernehmen(")).toBeGreaterThan(-1);
    expect(geste.indexOf("speichern(")).toBeGreaterThan(geste.indexOf("fuerAbteilungUebernehmen("));
    expect(src).not.toMatch(/supabase/);
  });
  it("le rail de Team : Chats · Aufgaben · Anforderungen, jamais Anträge", () => {
    expect(TEAM_RAIL.map((r) => r.k)).toEqual(["chats", "aufgaben", "anforderungen"]);
    const chat = readFileSync("src/modules/dispoteam/components/TeamChat.jsx", "utf8");
    // le porteur est l'adresse en minuscules, comme la vue `todos` d'App.jsx (kontoId = emLow(email))
    expect(chat).toContain("({ kontoId: email, drole: drole || \"\", name: ichName })");
    expect(readFileSync("src/legacy/App.jsx", "utf8")).toMatch(/view==="todos"&&<AufgabeSchirm drole=\{drole\} kontoId=\{emLow\(props\.account\?\.email\)/);
    // KOMM-DESIGN : le panneau « Aufgaben » du rail de la maquette (aufg) lit la liste du module avec ce porteur.
    // KOMM-DESIGN-6 : aufgPanel de la palette (AufgabenPanel, KommRubriken.jsx) sur useMeineTodos + teamAufgabenAnsicht + todoSpeichern.
    expect(readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8")).toMatch(/panel === "aufg"\) links = <AufgabenPanel todos=\{todos\} ich=\{\{ \.\.\.\(aufgabenIch/);
    const rub = readFileSync("src/modules/dispoteam/komm/KommRubriken.jsx", "utf8");
    for (const s of ["teamAufgabenAnsicht(", "fuerAbteilungUebernehmen(", "todos.todoSpeichern("]) expect(rub).toContain(s);
  });
});
