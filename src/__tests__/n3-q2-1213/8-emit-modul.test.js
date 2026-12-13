// ============================================================
//  N3 A5 suite (13.12.2026) — LE MODULE DES ÉMETTEURS (src/modules/zwillingZustand/n3Emittenten1213.js). Données INVENTÉES.
//   ① AUS (clé N3 absente, ou zwilling:ein_zustand_1213 absente) : aucun appel ; ② les quatre bâtisseurs : art, objet,
//   référence hachée (16 hex), jamais un nom ; ③ une émission par objet (le poste ne réémet pas) ; ④ une panne ne lève pas.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { n3Emittieren, projektEreignis, baustelleEreignis, ficheEreignis, nachweisEreignisse, EMIT_TITEL } from "../../modules/zwillingZustand/n3Emittenten1213.js";
import { rpc, CLE, ZUSTAND, AN, karte, aus, gesendet, warten, HEX16 } from "./_8-emit-welt.js";

afterEach(() => { aus(); rpc.mockClear(); });
beforeEach(() => { aus(); rpc.mockClear(); });

describe("① AUS", () => {
  it("clé N3 absente ou « aus » : aucun appel", async () => {
    for (const k of [{}, { [CLE]: "aus", [ZUSTAND]: "an" }, { [ZUSTAND]: "an" }]) {
      karte(k);
      expect(n3Emittieren(projektEreignis({ id: "p1" }))).toBeNull();
    }
    await warten();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("clé N3 AN mais zwilling:ein_zustand_1213 éteinte : la porte du poste ne part pas", async () => {
    karte({ [CLE]: "an" });
    await n3Emittieren(projektEreignis({ id: "p1" }));
    expect(rpc).not.toHaveBeenCalled();   // ereignisMelden se tait sans sa clé : aucun RPC
  });
});

describe("② les bâtisseurs", () => {
  it("projet, Baustelle, fiche, Nachweis : la bonne sorte, une référence hachée, aucun nom", () => {
    const p = projektEreignis({ id: "p-77", titel: "Bahnhof Talheim (erfunden)", kunde: "Kunde X" });
    expect(p).toEqual({ art: "neuer_auftrag", objektArt: "projekt", objektRef: expect.stringMatching(HEX16), titel: EMIT_TITEL.neuer_auftrag });
    expect(projektEreignis({ id: "p-77", schonVorhanden: true })).toBeNull();
    const b = baustelleEreignis("  Bf  Talheim ");
    expect(b).toMatchObject({ art: "baustellenende", objektArt: "baustelle", objektRef: expect.stringMatching(HEX16) });
    expect(baustelleEreignis("bf talheim").objektRef).toBe(b.objektRef);   // même nom normalisé = même objet
    expect(ficheEreignis({ id: "ma-1", name: "Neuer Mitarbeiter" })).toMatchObject({ art: "aufnahme", objektArt: "person", objektRef: expect.stringMatching(HEX16) });
    for (const x of [projektEreignis({ id: "p-77", titel: "Bahnhof Talheim (erfunden)" }), b]) expect(JSON.stringify(x)).not.toMatch(/talheim|bahnhof|kunde/i);
  });
  it("Vorschau : une pièce par dossier d'une personne connue, l'échéance en frist, ni nom ni type", () => {
    const v = { dossiers: [
      { id: "ma:a1|dok:g25", person: { name: "Erik Probe (erfunden)", maId: "a1" }, stueck: { name: "G25 Untersuchung", gueltigBis: "2026-12-20T00:00:00Z" } },
      { id: "ma:a1|dok:g25", person: { name: "Erik Probe (erfunden)", maId: "a1" }, stueck: { name: "G25 Untersuchung", gueltigBis: "2026-12-20" } },
      { id: "quelle:dokument|x", person: { name: "", maId: "" }, stueck: { name: "?" } },
    ] };
    const l = nachweisEreignisse(v);
    expect(l).toEqual([{ art: "nachweis_ablauf", objektArt: "dokument", objektRef: expect.stringMatching(HEX16), titel: "Nachweis läuft ab", frist: "2026-12-20" }]);
    expect(JSON.stringify(l)).not.toMatch(/erik|g25|untersuchung/i);
    expect(nachweisEreignisse(null)).toBeNull();
    expect(nachweisEreignisse({ dossiers: null })).toBeNull();
  });
});

describe("③ une émission par objet, ④ une panne ne lève pas", () => {
  it("le même objet deux fois : un seul appel ; un autre objet : un second", async () => {
    karte(AN);
    await n3Emittieren(projektEreignis({ id: "p1" }));
    await n3Emittieren(projektEreignis({ id: "p1" }));
    await n3Emittieren(projektEreignis({ id: "p2" }));
    expect(gesendet(rpc).map((e) => e.objektRef)).toHaveLength(2);
  });
  it("la porte lève : rien ne remonte, et l'objet pourra repartir", async () => {
    karte(AN);
    rpc.mockImplementationOnce(async () => { throw Object.assign(new Error("weg"), { code: "08006" }); });
    await expect(n3Emittieren(ficheEreignis({ id: "m9" }))).resolves.toMatchObject({ fehler: true });   // rendu, jamais levé
    await n3Emittieren(ficheEreignis({ id: "m9" }));   // l'échec ne compte pas : le même objet repart
    expect(gesendet(rpc)).toHaveLength(2);
    expect(n3Emittieren(null)).toBeNull();
  });
});
