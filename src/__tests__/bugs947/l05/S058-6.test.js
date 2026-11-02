//  S058-6 (MEDIUM) — la meme personne « ouvrait » deux fois le meme document.
//
//  L'ouverture est idempotente par personne et par version, dit le §3.4 — et
//  le fichier le repete. Mais la comparaison ne retenait le nom que si le
//  NOUVEAU fait n'avait pas d'identifiant : `(e.maId && x.maId === e.maId) ||
//  (!e.maId && gleicherName(...))`. Une ouverture ancienne relevee au nom seul
//  (maId null, une trace d'avant ce champ) ne correspondait donc jamais a une
//  ouverture neuve qui porte un maId, et la meme personne sur la meme version
//  etait rangee deux fois.
import { describe, it, expect } from "vitest";
import { umlaufHinzufuegen, UMLAUF_ART } from "../../../lib/dokument/vertrauen.js";

const dok = (umlauf) => ({
  id: "d-1", wurzel: "d-1", version: 1, vorlage: "ln", vorlageVersion: "1", umlauf,
});
const offnen = (o) => ({ art: UMLAUF_ART.GEOEFFNET, am: "2026-10-07T09:00:00Z", version: 1, ...o });

describe("S058-6 — une ouverture deja relevee au nom seul n'en fait pas une seconde", () => {
  it("l'ancienne au nom seul, la neuve avec l'identifiant : une seule", () => {
    const alt = offnen({ von: "Alain Nguemnang", maId: null, am: "2026-10-07T08:00:00Z" });
    const r = umlaufHinzufuegen(dok([alt]), offnen({ von: "Alain Nguemnang", maId: "m1" }));
    expect(r.wiederholung).toBe(true);
    expect(r.dokument.umlauf.length).toBe(1);
  });

  it("et l'inverse : l'ancienne avec l'identifiant, la neuve au nom seul", () => {
    const alt = offnen({ von: "Alain Nguemnang", maId: "m1", am: "2026-10-07T08:00:00Z" });
    const r = umlaufHinzufuegen(dok([alt]), offnen({ von: "Alain Nguemnang", maId: null }));
    expect(r.wiederholung).toBe(true);
    expect(r.dokument.umlauf.length).toBe(1);
  });

  it("deux identifiants differents restent DEUX ouvertures", () => {
    const alt = offnen({ von: "Alain Nguemnang", maId: "m1", am: "2026-10-07T08:00:00Z" });
    const r = umlaufHinzufuegen(dok([alt]), offnen({ von: "Malik Sow", maId: "m2" }));
    expect(r.wiederholung).toBe(false);
    expect(r.dokument.umlauf.length).toBe(2);
  });

  it("le meme identifiant deux fois reste UNE ouverture", () => {
    const alt = offnen({ von: "Alain Nguemnang", maId: "m1", am: "2026-10-07T08:00:00Z" });
    const r = umlaufHinzufuegen(dok([alt]), offnen({ von: "Alain N.", maId: "m1" }));
    expect(r.wiederholung).toBe(true);
  });

  it("une autre version est un autre fait", () => {
    const alt = offnen({ von: "Alain Nguemnang", maId: null, am: "2026-10-07T08:00:00Z", version: 2 });
    const r = umlaufHinzufuegen(dok([alt]), offnen({ von: "Alain Nguemnang", maId: "m1" }));
    expect(r.wiederholung).toBe(false);
  });

  it("et un envoi s'empile toujours : deux envois sont deux envois", () => {
    const alt = { art: UMLAUF_ART.GESENDET, am: "2026-10-07T08:00:00Z", von: "m-chef", version: 1 };
    const r = umlaufHinzufuegen(dok([alt]), { art: UMLAUF_ART.GESENDET, am: "2026-10-07T09:00:00Z", von: "m-chef", version: 1 });
    expect(r.wiederholung).toBe(false);
    expect(r.dokument.umlauf.length).toBe(2);
  });
});
