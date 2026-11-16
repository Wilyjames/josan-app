// 14.11.2026 · P3 P51 (train 41, couloir C-PLAN-a) — IMPORT D'UNE SEMAINE DISPO
// SANS CRÉER DE FICHE.
//
// Ordre du propriétaire (24.10.2026, KW 44) : « N'ajoute pas de nouveaux
// mitarbeiter dans la liste… ça doit rester à 86… la liste des mitarbeiter
// c'est manuellement qu'on ajoute… si les infos manquent tu laisses mais
// n'invente rien. »
//
// `alleNamenAufloesen(..., { anlegen: false })` coupe donc la SEULE branche qui
// crée une fiche : un nom que rien ne rattache reste écrit tel que le classeur
// le porte et part en `offen`, à trancher par un humain. Le rattachement à une
// fiche EXISTANTE (nom incomplet, une seule fiche proche) ne change PAS : c'est
// le « tu zuordnen au nom à quoi ça fait allusion dans l'app » du même ordre.
//
// Ce banc est ROUGE sans la garde `&& anlegen` (la fiche « neu1 » est inventée)
// et VERT avec elle.
import { describe, it, expect } from "vitest";
import { alleNamenAufloesen } from "../../lib/dispo/wocheErsetzenPlan.js";

const woche = (namen) => ({ blocks: [{ pers: namen.map((n) => ({ perDay: [{ gemeldet: n, abgerechnet: n }] })) }] });
const FICHES = [{ id: "b1", name: "Behzad Rahimi" }, { id: "k1", name: "Kamal Soulimani" }];

describe("P51 · anlegen:false — l'import n'invente aucune fiche", () => {
  it("un nom sans aucune fiche proche : RIEN n'est créé, le nom reste tel quel et part en offen", () => {
    let n = 0; const idGeber = () => `neu${++n}`;
    const w = woche(["Unbekannter Gast"]);
    const r = alleNamenAufloesen(w, FICHES, idGeber, { anlegen: false });
    expect(r.neueFiches, "aucune fiche inventée").toEqual([]);
    expect(n, "le donneur d'id n'a pas servi").toBe(0);
    expect(r.offen.map((o) => o.roh)).toContain("Unbekannter Gast");
    expect(w.blocks[0].pers[0].perDay[0].gemeldet, "le nom reste écrit tel que le classeur le porte").toBe("Unbekannter Gast");
    expect(w.blocks[0].pers[0].perDay[0].maId, "aucune fiche accrochée").toBeFalsy();
  });

  it("par défaut (anlegen non dit) la fiche est créée, comme avant — rien d'autre ne change", () => {
    let n = 0; const idGeber = () => `neu${++n}`;
    const r = alleNamenAufloesen(woche(["Unbekannter Gast"]), FICHES, idGeber);
    expect(r.neueFiches.length).toBe(1);
    expect(r.neueFiches[0].name).toBe("Unbekannter Gast");
  });

  it("anlegen:false NE touche PAS au rattachement à une fiche existante (nom incomplet)", () => {
    let n = 0; const idGeber = () => `neu${++n}`;
    const w = woche(["Behzad"]);
    const r = alleNamenAufloesen(w, FICHES, idGeber, { anlegen: false });
    expect(r.neueFiches).toEqual([]);
    expect(r.verknuepft).toEqual([{ roh: "Behzad", nach: "Behzad Rahimi", maId: "b1", zellen: 2 }]);
    expect(w.blocks[0].pers[0].perDay[0]).toMatchObject({ gemeldet: "Behzad Rahimi", maId: "b1" });
  });
});
