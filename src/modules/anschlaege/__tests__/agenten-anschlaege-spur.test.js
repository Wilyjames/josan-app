// ============================================================
//  SPUR · ANSCHLAEGE — la dette des ecritures muettes, cote Schwarzes Brett.
//
//  CE QUI A FAIT NAITRE CE BANC. Le banc n°158 nommait TROIS methodes de ce
//  module dans sa liste BEKANNT : `loeschen`, `alsGelesen`,
//  `migriereVomLegacy`. Une liste de dette n'est pas une preuve : elle dit
//  seulement « on sait ». Ce banc-ci mesure ce que les trois FONT vraiment,
//  en les executant en memoire (mode demo) et en relisant le journal
//  universel par son VRAI lecteur (`verlaufListe`), jamais le KV a la main.
//
//  CE QU'IL ETABLIT, 03.09.2026 :
//   · `loeschen` etait deja repare (les 245, 02.09) — la garde ici empeche
//     qu'il redevienne muet, ce que la liste BEKANNT, elle, autorisait
//     encore tant qu'elle gardait son nom.
//   · `migriereVomLegacy` etait VRAIMENT muet : il fait naitre des Aushaenge
//     que personne n'a publies et reprend des quittances de lecture sous de
//     nouveaux ids. Il se dit desormais au Verlauf.
//   · `alsGelesen` ne se trace PAS, et ce n'est pas un oubli : Q8, tranchee
//     par le propriétaire — une LECTURE ne va pas au journal universel. Le banc le
//     PROUVE (aucune entree apres un accuse) au lieu de le declarer.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM, sSet } from "../../../lib/storage.js";
import { anschlaegeRepository } from "../repository.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);                    // KV en memoire — I/O seulement
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

/** Le legacy Schwarzes Brett tel que la v1 l'ecrivait, avec ses accuses. */
async function legacyGesetzt() {
  await sSet("state:brett", [
    { id: "b-1", text: "Helmpflicht ab Montag", von: "Disposition", ts: "2026-08-01T07:00:00.000Z", wichtig: true },
    { id: "b-2", text: "Neue Zufahrt Ostseite", von: "Disposition", ts: "2026-08-02T07:00:00.000Z" },
  ]);
  await sSet("state:brettack", { "b-1": { "ma-dorian": "2026-08-01T08:00:00.000Z" } });
}

// ------------------------------------------------------------
//  LA MIGRATION SE DIT — avec son avant, son apres et ce qu'elle a repris.
// ------------------------------------------------------------
describe("SPUR anschlaege · migriereVomLegacy laisse une trace", () => {
  it("la bascule du legacy s'inscrit au Verlauf, avec son avant/apres et son compte", async () => {
    await legacyGesetzt();
    const r = await anschlaegeRepository.migriereVomLegacy();
    expect(r.migriert, "la migration n'a rien repris — le banc ne mesure rien").toBe(2);

    const log = await verlaufListe("anschlaege");
    const e = log.find((x) => x.aktion === "legacy_migriert");
    expect(e, "la migration est passee en silence").toBeTruthy();
    // La forme du cahier §1 : quand, qui, quel role, quel objet.
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.akteur, "sans auteur").toBe("le propriétaire");
    expect(e.rolle, "le cahier exige utilisateur ET role").toBe("Administrator");
    expect(e.ref, "sans reference de source").toBe("state:brett");
    // ancien → nouveau, en chiffres (le journal ne fige aucune langue).
    expect(e.vorher).toBe("0");
    expect(e.nachher).toBe("2");
    expect(e.details.migriert).toBe(2);
    expect(e.details.quelle).toBe("state:brett");
    expect(e.details.legacyEintraege).toBe(2);
    // La quittance du legacy suit l'Aushang sous son NOUVEL id : la trace le dit.
    expect(e.details.lesungenUebernommen).toBe(1);
  });

  it("idempotente : une seconde bascule ne reprend rien et n'ecrit pas une seconde entree", async () => {
    await legacyGesetzt();
    await anschlaegeRepository.migriereVomLegacy();
    const r2 = await anschlaegeRepository.migriereVomLegacy();
    expect(r2.migriert).toBe(0);
    const treffer = (await verlaufListe("anschlaege")).filter((x) => x.aktion === "legacy_migriert");
    expect(treffer, "la migration s'est racontee deux fois").toHaveLength(1);
  });

  it("un legacy VIDE n'ecrit rien : pas d'acte, pas de ligne", async () => {
    await sSet("state:brett", []);
    const r = await anschlaegeRepository.migriereVomLegacy();
    expect(r.migriert).toBe(0);
    expect(await verlaufListe("anschlaege")).toEqual([]);
  });
});

// ------------------------------------------------------------
//  LE RETRAIT — deja repare le 02.09 ; la garde interdit la rechute.
// ------------------------------------------------------------
describe("SPUR anschlaege · loeschen ne peut pas redevenir muet", () => {
  it("retirer un Aushang s'inscrit, avec le nombre de signatures qu'il laisse debout", async () => {
    const { anschlag } = await anschlaegeRepository.erstellen({
      titel: "PSA-Pflicht", text: "Helm und Weste auf allen Baustellen.",
      von: "le propriétaire", vonRolle: "master", zielgruppe: "alle" });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "ma-dorian" });

    await anschlaegeRepository.loeschen({ id: anschlag.id, von: "le propriétaire", vonRolle: "master", grund: "Aushang ist veraltet" });
    const e = (await verlaufListe("anschlaege")).find((x) => x.aktion === "geloescht");
    expect(e, "le retrait d'un Aushang est passe en silence").toBeTruthy();
    expect(e.ref).toBe(anschlag.id);
    expect(e.details.unterschriften, "le retrait ne dit pas ce qu'il laisse debout").toBe(1);
    expect(e.details.signaturenBehalten).toBe(true);
  });
});

// ------------------------------------------------------------
//  Q8 · L'ACCUSE DE LECTURE NE VA PAS AU JOURNAL — et on le PROUVE.
// ------------------------------------------------------------
describe("SPUR anschlaege · Q8 — la lecture ne se trace pas", () => {
  it("alsGelesen ecrit la quittance dans son propre magasin, PAS au Verlauf", async () => {
    const { anschlag } = await anschlaegeRepository.erstellen({
      titel: "Betriebsversammlung", text: "Freitag 15:00 im Lager.", von: "le propriétaire" });
    const vorher = (await verlaufListe("anschlaege")).length;

    const r = await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "ma-dorian" });
    // la quittance EXISTE — c'est bien une ecriture, simplement pas une trace
    expect(r.store[anschlag.id]["ma-dorian"]).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    // …et le journal universel n'a pas bouge d'une ligne (Q8).
    expect((await verlaufListe("anschlaege")).length,
      "une lecture a ecrit au Verlauf — Q8 dit le contraire").toBe(vorher);
  });

  it("dix lecteurs = dix quittances et ZERO ligne de journal (le journal resterait illisible)", async () => {
    const { anschlag } = await anschlaegeRepository.erstellen({
      titel: "Winterdienst", text: "Streugut ab Lager 2.", von: "le propriétaire" });
    const vorher = (await verlaufListe("anschlaege")).length;
    for (let i = 0; i < 10; i++)
      await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "ma-" + i });
    const les = await anschlaegeRepository.lesungen();
    expect(Object.keys(les[anschlag.id])).toHaveLength(10);
    expect((await verlaufListe("anschlaege")).length).toBe(vorher);
  });
});
