// ============================================================
//  M3 vague 3 · F1 point 5 (30.11.2026) · L5 — la cloche « Neu: Stunden-Reklamation » posée chez la cible `ma:`
//  d'antragGlockeAuch (le Sakra qui a saisi l'Ist) se retire avec la demande : au retrait par le Mitarbeiter
//  (rueckzugGlocken) et à la décision (entscheidGlockenWeg). ROUGE sur la base : seul ALLE_PROFILE était retiré.
//  Ids INVENTÉS.
// ============================================================
import { describe, it, expect } from "vitest";
import { antragGlockenId, antragGlockenIds } from "../../modules/antraege/logic.js";
import { rueckzugGlocken, entscheidGlockenWeg, rueckzugMelden } from "../../modules/abwesenheit/rueckzugGlocke.js";

const REKL = { id: "a-rekl-1", typ: "reklamation", status: "eingereicht", name: "MA Test", von: "2026-11-20", bis: "2026-11-20",
  glockeAuch: ["ma:sakra-7", "dispo:einsatzleiter"] };
// l'id que App.jsx (submit, l.19759) pose chez chaque destinataire : antragGlockenId(antragId, an.split(":")[1])
const gepostet = (an) => antragGlockenId(REKL.id, an.split(":")[1]);

describe("F1 · 5 — la cible `ma:` de glockeAuch se retire avec la demande", () => {
  it("retrait par le Mitarbeiter : la cloche du Sakra est dans `weg` (ROUGE sur la base)", () => {
    const { weg } = rueckzugGlocken(REKL);
    expect(weg).toContain(gepostet("ma:sakra-7"));
    expect(weg).toContain(gepostet("dispo:einsatzleiter"));
    expect(weg).toEqual(expect.arrayContaining(antragGlockenIds(REKL.id)));
    expect(weg.filter((x) => x === gepostet("ma:sakra-7"))).toHaveLength(1);
  });

  it("décision (genehmigt, abgelehnt) : la cloche du Sakra se retire aussi (ROUGE sur la base)", () => {
    for (const s of ["genehmigt", "abgelehnt"]) expect(entscheidGlockenWeg(REKL, s, "2026-11-30")).toContain(gepostet("ma:sakra-7"));
    expect(entscheidGlockenWeg(REKL, "eingereicht", "2026-11-30")).toEqual([]);
  });

  it("le retrait réel passe l'id du Sakra à la porte (zurueckziehenAlle)", async () => {
    const weg = [];
    const repo = { zurueckziehenAlle: async (ids) => { weg.push(...ids); return { entfernt: ids.length }; }, sendeAlle: async () => ({}) };
    await rueckzugMelden(REKL, { repo, an: true });
    expect(weg).toContain(gepostet("ma:sakra-7"));
  });

  it("sans glockeAuch, ou une forme refusée : le retrait d'avant, octet pour octet", () => {
    const ohne = { ...REKL, glockeAuch: undefined };
    expect(rueckzugGlocken(ohne).weg).toEqual(antragGlockenIds(REKL.id));
    expect(entscheidGlockenWeg(ohne, "abgelehnt", "2026-11-30")).toEqual(antragGlockenIds(REKL.id));
    const fremd = { ...REKL, glockeAuch: ["konto:x", "ma:", "ma:a b", "dispo:lohn", 7] };
    expect(rueckzugGlocken(fremd).weg).toEqual(antragGlockenIds(REKL.id));
  });
});
