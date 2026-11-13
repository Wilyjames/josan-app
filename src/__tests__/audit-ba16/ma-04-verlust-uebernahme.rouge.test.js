// ============================================================
//  AUDIT MÉTIER ba-16 (12.11.2026) — FAUTE-MA-04, banc ROUGE, aucun correctif.
//  H-MAT volet MA, côté bureau : « Übernehmen » d'une déclaration du MA = DEUX
//  écritures séparées (VerlustMelden.jsx:67-71) : verlustFeststellen (le Bestand
//  baisse) PUIS onGebucht → verlustMaEntscheiden (la déclaration se ferme).
//  Si la 2e échoue (réseau, conflit), la déclaration reste « offen », l'écran montre
//  l'erreur, et le bureau qui refait « Übernehmen » fait baisser le Bestand UNE 2e FOIS
//  (verlustFeststellen n'a ni clientRequestId ni lien à la déclaration).
//  CORRIGÉ (m1/fix-ma04-1112), sans interrupteur (un chiffre faux) : la feuille passe meldungId,
//  verlustFeststellen rend la perte déjà écrite pour cette déclaration (wiederholt) sans rebaisser.
//  On rejoue ici la suite exacte des appels de la feuille. Magasin en mémoire, noms inventés.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { materialRepository } from "../../modules/material/repository.js";
import { offeneVerlustMaMeldungen } from "../../modules/material/verlustNachtraeglich.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

const RECHT = { rolle: "material" };
const BS = "AUDIT-BA16-VERLUST";
const MA = "P-Audit-Bea";
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo(); _readFromFuerBank(null);
  setVerlaufAkteur({ name: "P-Audit-Lager", rolle: "Material", drole: "material" });
});
const bestand = async (id) => (await materialRepository.uebersicht()).inventar.find((x) => x.id === id).bestand;

describe("FAUTE-MA-04 · une reprise interrompue ne doit pas faire baisser le Bestand deux fois", () => {
  for (const [weg, mitAusgabe] of [["nachtraeglich", false], ["ausgabe", true]]) it(`(${weg}) feststellen OK, entscheiden en échec, l'Übernehmen refait : Bestand baissé UNE fois`, async () => {
    const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-BA16-Gitter", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 40 });
    if (mitAusgabe) await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe", menge: 4, baustelle: BS, wer: "Lager", empfaenger: MA, empfaengerId: "p-bea" });
    setVerlaufAkteur({ name: MA, rolle: "Mitarbeiter", drole: "mitarbeiter" });
    const m = await materialRepository.verlustMaMelden({ artikelId: art.id, baustelle: BS, menge: 2, grund: "beim Abbau verloren", wer: MA, clientRequestId: "r-1" });
    setVerlaufAkteur({ name: "P-Audit-Lager", rolle: "Material", drole: "material" });
    const uebernehmen = async (entscheidFaellt) => {
      const r = await materialRepository.verlustFeststellen({ ...RECHT, artikelId: art.id, baustelle: BS, menge: m.menge, grund: m.grund, wer: "P-Audit-Lager", meldungId: m.id });
      expect(r.weg).toBe(weg);
      if (entscheidFaellt) throw new Error("Netzwerkfehler");   // onGebucht → verlustMaEntscheiden échoue
      await materialRepository.verlustMaEntscheiden(m.id, { entscheid: "uebernommen", verlustId: r.eintrag.id, wer: "P-Audit-Lager", ...RECHT });
    };
    await expect(uebernehmen(true)).rejects.toThrow();
    const u = await materialRepository.uebersicht();
    expect(offeneVerlustMaMeldungen(u.verlustMeldungenMa, u.verlustMeldungenMaEntscheid).map((x) => x.id)).toEqual([m.id]);   // l'écran la remontre
    const nachErstem = u.inventar.find((x) => x.id === art.id).bestand;
    if (!mitAusgabe) expect(nachErstem).toBe(8);
    await uebernehmen(false);
    const u2 = await materialRepository.uebersicht();
    expect(u2.inventar.find((x) => x.id === art.id).bestand).toBe(nachErstem);   // la reprise refaite ne rebaisse rien
    expect(u2.bewegungen.filter((b) => b.typ === "verlust").length + (u2.verlusteNachtraeglich || []).length).toBe(1);
    expect(u2.audit.filter((z) => z.meldungId === m.id).length).toBe(1);   // UNE perte pour la déclaration
    expect(offeneVerlustMaMeldungen(u2.verlustMeldungenMa, u2.verlustMeldungenMaEntscheid)).toEqual([]);
  });
  it("sans meldungId (la feuille de perte ordinaire du bureau) : chaque perte s'écrit, comme avant", async () => {
    const art = await materialRepository.inventarSpeichern({ ...RECHT, name: "AUDIT-BA16-Kegel", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 5 });
    for (let i = 0; i < 2; i++) await materialRepository.verlustFeststellen({ ...RECHT, artikelId: art.id, baustelle: BS, menge: 1, grund: "weg", wer: "P-Audit-Lager" });
    expect(await bestand(art.id)).toBe(8);
  });
  it("la feuille passe la clef : VerlustBlatt envoie meldungId (vorgabe.id)", () => {
    expect(readFileSync("src/modules/material/components/VerlustMelden.jsx", "utf8")).toMatch(/meldungId: vg\.id \|\| null \}\); if \(onGebucht\)/);
  });
});
