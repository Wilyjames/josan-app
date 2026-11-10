// ============================================================
//  10.11.2026 · KOMM-12 · lot ⑦ — « c'est les noms et prénoms qui doivent être dans les chats, pas les coupures d'e-mail »
//  (Wilfrid, capture du fil Alle : « Roidedieu »). Côté écran :
//   ① namenAus ne garde que des noms (jamais une adresse, jamais du vide) ; nameFuer retombe sur le nom d'avant ;
//   ② Alle et les groupes affichent le nom complet du serveur ; dans un groupe, plus seulement le prénom ;
//   ③ sans migration ou en démo : null — l'écran garde les noms d'avant.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { namenAus, nameFuer, volleNamenFuerInfo } from "../komm/teamNamen.js";

const K = readFileSync(new URL("../komm/KommTeam.jsx", import.meta.url), "utf8");
const N = readFileSync(new URL("../komm/teamNamen.js", import.meta.url), "utf8");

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
    expect(N).toContain("if (DEMO) return null;");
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
});
