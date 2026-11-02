// ============================================================
//  Test final 10.08 · DÉFAUT n°52 — L'AVIS QUI NE PRÉVENAIT PERSONNE.
//
//  Mesuré à l'écran : un Anschlag publié vers « Disposition (alle Profile) »
//  n'émettait aucune notification. Le Statistiker ne l'a découvert qu'en
//  ouvrant l'écran par hasard — et l'annonce lui réclamait pourtant une
//  Lesebestätigung. Demander la preuve qu'on a lu une chose dont on n'a
//  jamais été averti, c'est le n°31 sous une autre forme.
//
//  Ces bancs tiennent la règle du « qui est visé ». Elle vit en logique pure :
//  l'écran fournit QUI existe, la règle décide QUI est prévenu.
// ============================================================
import { describe, it, expect } from "vitest";
import { anschlagEmpfaenger } from "../logic.js";

const MA = [
  { id: "m1", name: "Anna", funktion: "100 SI" },
  { id: "m2", name: "Bea", funktion: "300 SAS" },   // Sakra
  { id: "m3", name: "Carl", funktion: "200 ARB" },
];
const DROLES = ["master", "chefin", "einsatzleiter", "statistiker", "lohn"];
const Q = { mitarbeiter: MA, droles: DROLES, istSakra: (m) => /SAS/.test(m.funktion || "") };

describe("n°52 · qui doit être prévenu d'un Aushang", () => {
  it("① « Disposition (alle Profile) » vise TOUS les profils de bureau, et aucun Mitarbeiter", () => {
    const r = anschlagEmpfaenger({ zielgruppe: "dispo" }, Q);
    expect(r.sort()).toEqual(DROLES.map((d) => "dispo:" + d).sort());
    expect(r.some((x) => x.startsWith("ma:"))).toBe(false);
  });

  it("② le Statistiker en fait partie — c'est le cas mesuré à l'écran", () => {
    expect(anschlagEmpfaenger({ zielgruppe: "dispo" }, Q)).toContain("dispo:statistiker");
  });

  it("③ « Alle Mitarbeiter » vise les trois, et personne au bureau", () => {
    const r = anschlagEmpfaenger({ zielgruppe: "mitarbeiter" }, Q);
    expect(r.sort()).toEqual(["ma:m1", "ma:m2", "ma:m3"]);
  });

  it("④ « Sakras » ne vise QUE le Sakra — le voisin ne déborde pas", () => {
    expect(anschlagEmpfaenger({ zielgruppe: "sakra" }, Q)).toEqual(["ma:m2"]);
  });

  it("⑤ « Alle » vise toute la maison, des deux côtés", () => {
    const r = anschlagEmpfaenger({ zielgruppe: "alle" }, Q);
    expect(r.filter((x) => x.startsWith("ma:")).length).toBe(3);
    expect(r.filter((x) => x.startsWith("dispo:")).length).toBe(DROLES.length);
  });

  it("⑥ une Zielgruppe absente vaut « alle » — l'ancien comportement d'affichage", () => {
    expect(anschlagEmpfaenger({}, Q).length).toBe(3 + DROLES.length);
  });

  it("⑦ un rôle NOMMÉ ne vise que lui", () => {
    expect(anschlagEmpfaenger({ zielgruppe: ["lohn"] }, Q)).toEqual(["dispo:lohn"]);
  });

  it("⑧ plusieurs cibles se cumulent sans doublon", () => {
    const r = anschlagEmpfaenger({ zielgruppe: ["sakra", "lohn", "lohn"] }, Q);
    expect(r.sort()).toEqual(["dispo:lohn", "ma:m2"]);
    expect(new Set(r).size).toBe(r.length);
  });

  it("⑨ sans personne à prévenir, la liste est vide — on n'invente pas un destinataire", () => {
    expect(anschlagEmpfaenger({ zielgruppe: "dispo" }, { mitarbeiter: MA, droles: [] })).toEqual([]);
    expect(anschlagEmpfaenger({ zielgruppe: "mitarbeiter" }, { mitarbeiter: [], droles: DROLES })).toEqual([]);
    expect(anschlagEmpfaenger({ zielgruppe: "alle" }, {})).toEqual([]);
  });

  it("⑩ un Mitarbeiter sans id n'est jamais adressé", () => {
    const r = anschlagEmpfaenger({ zielgruppe: "mitarbeiter" },
      { mitarbeiter: [{ name: "sans id" }, { id: "m9", name: "ok" }], droles: [] });
    expect(r).toEqual(["ma:m9"]);
  });
});

// ============================================================
//  Et la cible de la cloche : elle doit MENER quelque part. Le Mitarbeiter
//  lit les Aushänge dans son onglet « Chat », la Disposition dans son écran
//  « Mitteilungen ». Une cloche qui ouvre un écran blanc ne vaut pas mieux
//  qu'une absence de cloche — le banc `interaktion.notif-ziele-existent` de
//  la maison l'a d'ailleurs attrapé sur ma première version.
// ============================================================
describe("n°52 · la notification mène à un écran qui existe", () => {
  it("⑪ un Mitarbeiter est envoyé vers son onglet Chat", async () => {
    const { anschlagNotif } = await import("../../notifications/ereignisse.js");
    const n = anschlagNotif("ma:m1", { id: "a1", titel: "Sicherheitsunterweisung" });
    expect(n.ziel).toEqual({ tab: "chat" });
    expect(n.an).toBe("ma:m1");
  });

  it("⑫ un profil de bureau vers son écran Mitteilungen", async () => {
    const { anschlagNotif } = await import("../../notifications/ereignisse.js");
    expect(anschlagNotif("dispo:statistiker", { id: "a1" }).ziel).toEqual({ view: "msgs" });
  });

  it("⑬ l'id est déterministe par annonce × destinataire — republier REMPLACE", async () => {
    const { anschlagNotif } = await import("../../notifications/ereignisse.js");
    const a = anschlagNotif("dispo:lohn", { id: "a7", titel: "X" });
    const b = anschlagNotif("dispo:lohn", { id: "a7", titel: "X" });
    expect(a.id).toBe(b.id);
    expect(a.id).toBe("anschlag:a7:dispo:lohn");
    expect(anschlagNotif("dispo:material", { id: "a7" }).id).not.toBe(a.id);
  });
});
