// ============================================================
//  10.11.2026 · KOMM-12 · lot ⑦ — « c'est les noms et prénoms qui doivent être dans les chats, pas les coupures d'e-mail »
//  (le propriétaire, capture du fil Alle : « Roidedieu »). Côté écran :
//   ① namenAus ne garde que des noms (jamais une adresse, jamais du vide) ; nameFuer retombe sur le nom d'avant ;
//   ② Alle et les groupes affichent le nom complet du serveur ; dans un groupe, plus seulement le prénom ;
//   ③ sans migration ou en démo : null — l'écran garde les noms d'avant.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { namenAus, nameFuer, volleNamenFuerInfo, nameGueltig, gruppeMitNamen, nameJeAdresse } from "../komm/teamNamen.js";

const K = readFileSync(new URL("../komm/KommTeam.jsx", import.meta.url), "utf8");
const N = readFileSync(new URL("../komm/teamNamen.js", import.meta.url), "utf8");
const R = readFileSync(new URL("../komm/KommRubriken.jsx", import.meta.url), "utf8");

describe("KOMM-12 ⑦ · noms complets dans Team", () => {
  it("① namenAus / nameFuer", () => {
    expect(namenAus({ nachrichten: { a: " Roland Dieudonné ", b: "x@y.de", c: "", d: 3 }, mitglieder: { u1: "Anna Arndt" } }))
      .toEqual({ nachrichten: { a: "Roland Dieudonné" }, mitglieder: { u1: "Anna Arndt" } });
    expect(namenAus(null)).toEqual({ nachrichten: {}, mitglieder: {} });
    expect(nameFuer({ a: "Roland Dieudonné" }, "a", "Roidedieu")).toBe("Roland Dieudonné");
    expect(nameFuer({}, "a", "Roidedieu")).toBe("Roidedieu");
    expect(nameFuer(null, "a", "Roidedieu")).toBe("Roidedieu");
  });
  it("② câblage : Alle et groupes, nom complet ; les membres d'un groupe aussi", () => {
    expect(K).toContain('const n = { ...n0, wer: nameFuer(nN, n0.id, n0.wer) };');
    expect(K).toContain('map((n0) => ({ ...n0, wer: nameFuer(nN, n0.id, n0.wer) }))');
    expect(K).toContain('name: String(n.wer || ""), rolle: "",');
    expect(K).not.toContain('name: String(n.wer || "").split(" ")[0]');
    expect(K).toContain('nameFuer(namen.quelle === namenQuelle ? namen.mitglieder : null, String(x.id), x.name)');
    expect(K).toContain('teamNamen.lesen(namenQuelle === "alle" ? "alle" : "gruppe", namenQuelle === "alle" ? null : gId)');
  });
  it("③ démo et refus : null, jamais une erreur à l'écran", () => {
    expect(N).toContain('if (lokal()) return quelle === "dispo_gruppe" ? namenAus({ nachrichten: {}, mitglieder: demoNamen() }) : null;');
    expect(N).toContain("const lokal = () => DEMO || kommWeltAktiv();");
    expect(N).toMatch(/catch \(e\) \{ console\.warn\("\[komm\] Namen", e && e\.code\); return null; \}/);
    expect(N).toContain('rpc("team_namen_lesen", { p_quelle: quelle, p_gruppe: gruppe })');
  });
  it("④ Nachrichteninfo d'un groupe : ancien nom → membre → nom complet ; un nom en double reste tel quel", () => {
    const mg = [{ id: "u1", name: "Roidedieu" }, { id: "u2", name: "Anna" }, { id: "u3", name: "Anna" }];
    const volle = { u1: "Roland Dieudonné", u2: "Anna Arndt", u3: "Anna Weber" };
    expect(volleNamenFuerInfo([{ name: "Roidedieu" }, { name: "Anna" }, { name: "Gast" }], mg, volle).map((x) => x.name)).toEqual(["Roland Dieudonné", "Anna", "Gast"]);
    expect(volleNamenFuerInfo([{ name: "Roidedieu" }], mg, null)).toEqual([{ name: "Roidedieu" }]);
    expect(K).toContain("gelesen: volleNamenFuerInfo((r && r.gelesen) || [], mg, vn)");
  });
  it("⑤ ⑦c (112500) : le nom saisi — même juge que le serveur ; Ganzes Team et lignes de personnes ; Profil", () => {
    for (const x of ["Eva Einsatz", "Jean-Luc O'Neill", "Çağla Şahin", "  Anna   Arndt "]) expect(nameGueltig(x)).toBe(true);
    for (const x of ["Eva", "eva@x.de", "Eva 2", "", null, "Eva " + "a".repeat(80), "Eva <b>"]) expect(nameGueltig(x)).toBe(false);
    const g = { bereit: true, mitglieder: [{ id: "p1", email: "t.yaffo@x.de", name: "T. Yaffo" }, { id: "p2", email: "y.foko@x.de", name: "Y. Foko" }],
      nachrichten: [{ id: "n1", fromId: "p1", fromName: "T. Yaffo" }, { id: "n2", fromId: "p2", fromName: "Y. Foko" }] };
    const v = { nachrichten: {}, mitglieder: { p1: "Thomas Yaffo" } };
    const n = gruppeMitNamen(g, v);
    expect(n.mitglieder.map((x) => x.name)).toEqual(["Thomas Yaffo", "Y. Foko"]);
    expect(n.nachrichten.map((x) => x.fromName)).toEqual(["Thomas Yaffo", "Y. Foko"]);
    expect(n.bereit).toBe(true);
    expect(gruppeMitNamen(g, null)).toBe(g);
    expect(nameJeAdresse(g.mitglieder, v).get("t.yaffo@x.de")).toBe("Thomas Yaffo");
    expect(N).toContain('rpc("team_name_setzen", { p_profil: selbst ? null : profil || null, p_name: n })');
    expect(K).toContain('teamNamen.lesen("dispo_gruppe")');
    expect(K).toContain("const gruppe = useMemo(() => gruppeMitNamen(gruppe0, dgNamen), [gruppe0, dgNamen]);");
    expect(R).toContain('rechtOderStandard("sonder.vollzugriff", drole, ["master", "chefin"])');
    expect(R).toContain('anker="team.me.name"');
    expect(R).not.toMatch(/window\.(confirm|alert|prompt)/);
  });
});
