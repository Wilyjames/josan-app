//  S058-7 (MEDIUM) — une demande de correction sans version bloquait toutes
//  les versions.
//
//  Le filtre de `korrekturAnfragen` gardait `a.version === null` sur CHAQUE
//  version. Une demande qui ne dit pas de quelle fassung elle parle restait
//  donc ouverte sur la v2, la v3, et pour toujours : elle bloquait des
//  versions qui n'existaient pas quand elle a ete posee, et le document ne
//  pouvait plus jamais sortir de « Korrektur angefordert ».
//
//  L'ecrivain (ablage.korrekturAnfordern) timbre toujours la version de la
//  piece ; seules des donnees anterieures a ce champ peuvent en manquer.
import { describe, it, expect } from "vitest";
import { korrekturAnfragen, korrekturAnfragenOffen, KORREKTUR_ANFRAGE_ART } from "../../../lib/dokument/vertrauen.js";
import { D_KORREKTUR } from "../../../lib/dokument/objekt.js";

const anfrage = (version) => ({
  art: D_KORREKTUR, am: "2026-10-05T08:00:00Z", von: "m-chef", version,
  anfrageArt: KORREKTUR_ANFRAGE_ART.MANAGER, grund: "Stunden falsch",
});
const dok = (version, entscheidungen) => ({
  id: "d-1", wurzel: "d-1", version, vorlage: "ln", vorlageVersion: "1", entscheidungen,
});

describe("S058-7 — une demande ne vaut que pour la version qu'elle nomme", () => {
  it("une demande sans version ne bloque pas la v2", () => {
    expect(korrekturAnfragen(dok(2, [anfrage(null)]))).toEqual([]);
    expect(korrekturAnfragenOffen(dok(2, [anfrage(null)]))).toEqual([]);
  });

  it("une demande sans version ne bloque pas la v1 non plus : elle ne dit rien", () => {
    expect(korrekturAnfragen(dok(1, [anfrage(null)]))).toEqual([]);
  });

  it("une demande de la v1 vit sur la v1", () => {
    expect(korrekturAnfragen(dok(1, [anfrage(1)])).length).toBe(1);
  });

  it("et pas sur la v2", () => {
    expect(korrekturAnfragen(dok(2, [anfrage(1)]))).toEqual([]);
  });

  it("une demande de la v2 vit sur la v2", () => {
    expect(korrekturAnfragen(dok(2, [anfrage(2)])).length).toBe(1);
  });

  it("un document non lu reste null, et ce n'est pas « aucune demande »", () => {
    expect(korrekturAnfragen(null)).toBe(null);
    expect(korrekturAnfragenOffen(null)).toBe(null);
  });
});
