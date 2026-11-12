// ============================================================
//  03.09.2026 — REJEU DES REFUTES (ordre de le propriétaire : « tout ce qui a ete
//  mis en faux positif doit etre REJOUE et RE-EVALUE »).
//
//  CAS REJOUE — R16 : « Supprimer un Aushang efface les signatures que le
//  dossier R16 A10 dit de GARDER, et n'ecrit rien au Verlauf ».
//  Verdict du 02.09 : REFUTE « pour le defaut tel qu'il est formule », rendu
//  en LISANT le code. le propriétaire ne l'accepte plus : on tente de PRODUIRE l'etat
//  denonce par les portes reelles du module, sur le magasin en memoire.
//
//  PORTES ESSAYEES (les vraies, aucune donnee fabriquee a la main dans le
//  magasin) :
//    · anschlaegeRepository.erstellen  — publier l'Aushang ;
//    · anschlaegeRepository.alsGelesen — les deux signatures « gelesen und
//      verstanden » de Dorian et de Sakra ;
//    · anschlaegeRepository.loeschen   — le retrait, la porte accusee ;
//    · anschlaegeRepository.lesungen / list — ce que l'ecran relit apres ;
//    · verlaufListe("anschlaege")      — le journal universel (n°158).
//
//  RESULTAT MESURE : l'etat denonce ne se produit plus. Les deux signatures
//  survivent au retrait et le retrait ecrit sa ligne au Verlauf, avec le
//  nombre de signatures qu'il laisse debout. Le banc reste comme GARDE-FOU :
//  le jour ou `loeschen` reprendra le `delete rest[id]` d'avant, ou perdra
//  son `logEreignis`, ces trois mesures rougissent.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setDemo, MEM } from "../../../lib/storage.js";
import { anschlaegeRepository } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

function frischerLaden() {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
}

describe("R16 rejoue · retirer un Aushang : ses signatures et sa trace", () => {
  beforeEach(frischerLaden);
  afterEach(() => { setDemo(false); });

  it("SAIN — les deux signatures survivent au retrait (scenario tente par les portes reelles)", async () => {
    const { anschlag } = await anschlaegeRepository.erstellen({
      titel: "PSA-Pflicht", text: "Helm und Warnweste ab sofort Pflicht.",
      zielgruppe: "alle", von: "Disposition", vonRolle: "einsatzleiter",
    });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "m-dorian", wann: "2026-09-01T07:00:00.000Z" });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "m-sakra", wann: "2026-09-01T07:12:00.000Z" });

    const vorher = await anschlaegeRepository.lesungen();
    expect(Object.keys(vorher[anschlag.id] || {})).toHaveLength(2);

    const r = await anschlaegeRepository.loeschen({ id: anschlag.id, von: "Vera Klein", vonRolle: "chefin", grund: "Aushang ist veraltet" });

    // L'annonce est partie du Brett…
    const { items } = await anschlaegeRepository.list();
    expect(items.find((a) => a.id === anschlag.id)).toBeUndefined();
    // …et les deux actes dates, eux, sont toujours la.
    const nachher = await anschlaegeRepository.lesungen();
    expect(Object.keys(nachher[anschlag.id] || {}),
      "une signature date un FAIT : elle ne meurt pas avec l'annonce").toHaveLength(2);
    expect(nachher[anschlag.id]["m-dorian"]).toBe("2026-09-01T07:00:00.000Z");
    expect(r.unterschriften).toBe(2);
  });

  it("SAIN — le retrait n'est pas muet : le Verlauf dit qui, quoi, et combien de signatures restent", async () => {
    const { anschlag } = await anschlaegeRepository.erstellen({
      titel: "Betriebsversammlung", text: "Freitag 15:00", von: "Disposition",
    });
    await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "m-dorian" });
    await anschlaegeRepository.loeschen({ id: anschlag.id, von: "Vera Klein", vonRolle: "chefin", grund: "Aushang ist veraltet" });

    const spuren = (await verlaufListe("anschlaege")).filter(
      (e) => e.aktion === "geloescht" && e.ref === anschlag.id);
    expect(spuren, "un retrait sans proces-verbal est une ecriture muette (n°158)").toHaveLength(1);
    expect(spuren[0].akteur, "n°159 : le journal nomme une PERSONNE").toBe("Vera Klein");
    expect(spuren[0].details.titel).toBe("Betriebsversammlung");
    expect(spuren[0].details.unterschriften).toBe(1);
    expect(spuren[0].details.signaturenBehalten).toBe(true);
  });

  it("SAIN — retirer l'annonce A ne touche pas les signatures de l'annonce B", async () => {
    const a = (await anschlaegeRepository.erstellen({ titel: "A", text: "a" })).anschlag;
    const b = (await anschlaegeRepository.erstellen({ titel: "B", text: "b" })).anschlag;
    await anschlaegeRepository.alsGelesen({ id: a.id, leserId: "m1" });
    await anschlaegeRepository.alsGelesen({ id: b.id, leserId: "m1" });
    await anschlaegeRepository.loeschen({ id: a.id, von: "Vera Klein", grund: "Aushang ist veraltet" });
    const les = await anschlaegeRepository.lesungen();
    expect(Object.keys(les[b.id] || {})).toHaveLength(1);
    expect(Object.keys(les[a.id] || {})).toHaveLength(1);
  });
});
