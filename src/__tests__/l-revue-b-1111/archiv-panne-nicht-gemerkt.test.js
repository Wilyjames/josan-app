// l-revue-b (11.11.2026) · revue de src/lib/dokument/useVersionenArchiv.js — UNE
// ARCHIVE ILLISIBLE ÉTAIT RETENUE COMME « PAS D'ARCHIVE » POUR TOUT L'ONGLET.
// « Versionen anzeigen » ouvert dans un trou de réseau : `archivKette` rend `[]`
// (jamais un jet), et `archivNachladen` mémorisait ce `[]`. Le réseau revenu, la
// chaîne restait réduite à la clé jusqu'au rechargement de la page.
import { describe, it, expect } from "vitest";
import { archivNachladen } from "../../lib/dokument/useVersionenArchiv.js";
import { archivKetteStand } from "../../lib/dokument/versionenArchiv.js";

const FICHE = (v) => ({ id: "dok-a-v" + v, wurzel: "wurzel-a", version: v, vorlage: "lnw", zustand: "archiviert", felder: {}, erstelltAm: "2026-11-01T08:00:00.000Z" });

describe("archive des versions · une panne ne se retient pas", () => {
  it("panne puis retour : la seconde ouverture relit et rend les fiches", async () => {
    let rufe = 0;
    const kaputt = async () => { rufe++; throw new Error("netz"); };
    const heil = async () => { rufe++; return { kette: [FICHE(1), FICHE(2)] }; };
    expect(await archivNachladen("wurzel-a", { rpc: kaputt })).toEqual([]);
    const zweite = await archivNachladen("wurzel-a", { rpc: heil });
    expect(rufe).toBe(2);
    expect(zweite).toHaveLength(2);
  });
  it("témoin : une archive LUE (même vide) est retenue, une seule lecture", async () => {
    let rufe = 0;
    const leer = async () => { rufe++; return { kette: [] }; };
    await archivNachladen("wurzel-b", { rpc: leer });
    await archivNachladen("wurzel-b", { rpc: leer });
    expect(rufe).toBe(1);
  });
  it("archivKetteStand dit si la porte a répondu", async () => {
    expect(await archivKetteStand("w", { rpc: async () => { throw new Error("x"); } })).toEqual({ kette: [], gelesen: false });
    expect((await archivKetteStand("w", { rpc: async () => ({ kette: [] }) })).gelesen).toBe(true);
    expect((await archivKetteStand("w", { rpc: async () => null })).gelesen).toBe(false);
  });
});
