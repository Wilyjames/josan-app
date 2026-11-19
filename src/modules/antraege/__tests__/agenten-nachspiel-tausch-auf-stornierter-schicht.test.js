// ============================================================
//  03.09.2026 — NACHSPIEL (rejeu) · « La porte de la Schicht n'est plus
//  consultée après le dépôt — un Tausch s'écrit sur une Schicht annulée »
//  (R18/A10, antraege/repository.js `tauschUmsetzen`).
//
//  POURQUOI CE BANC EXISTE. Le 02-03.09 le cas a été écarté à la LECTURE : « le
//  jour storniert est exclu partout, donc ni un euro ni un LN ne bougent ».
//  Proprietaire n'accepte plus un verdict rendu à la lecture. On ne relit donc pas
//  les exclusions : on DÉPOSE le Tausch, on l'approuve, on ANNULE la Schicht, et
//  on APPUIE sur « umsetzen » — puis on demande aux lecteurs d'aval (la paie, le
//  plan) ce qu'ils voient.
//
//  CE QUI EST MESURÉ :
//   ① le manque mécanique EST réel — `tauschUmsetzen` ne relit pas l'état de la
//     Schicht, et l'Antrag passe bien à « umgesetzt » sur une case annulée ;
//   ② et pourtant la sortie fausse annoncée ne se produit pas : `statusWirkung`
//     ferme les quatre robinets (compte, salaire, majorations, carburant) et
//     `geplanteSchicht` retire le jour du plan. Ce que l'écriture pose sur cette
//     case ne déplace ni un euro ni un Nachweis.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../repository.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { geplanteSchicht } from "../../../lib/woche.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

async function tauschBisGenehmigt() {
  const a = await sonstigeAntraegeRepository.antragStellen({
    typ: "tausch", name: "Enno Sandmark", mitarbeiterId: "enno-sandmark",
    kollege: "Arvid Brachfeld", zielMitarbeiterId: "arvid-brachfeld", grund: "Arzttermin",
    schichtRef: { weekTag: "2026-W36", block: 0, tag: 2, label: "Bf Bruchsal · Mi" },
  });
  // La Zusage du collègue est une PORTE : sans elle, l'accord est refusé.
  await sonstigeAntraegeRepository.antragBearbeiten({
    id: a.id, status: "kollege", bearbeitetVon: "Einsatzleitung",
  });
  await sonstigeAntraegeRepository.tauschKollegeAntwort({
    id: a.id, mitarbeiterId: "arvid-brachfeld", antwort: "ja",
  });
  await sonstigeAntraegeRepository.antragBearbeiten({
    id: a.id, status: "genehmigt", bearbeitetVon: "Einsatzleitung",
  });
  return a;
}

describe("NACHSPIEL antraege — on APPUIE sur « umsetzen » alors que la Schicht est annulée", () => {
  it("① le manque est RÉEL : la porte ne relit pas la Schicht, l'écriture passe", async () => {
    const a = await tauschBisGenehmigt();
    let geschrieben = null;
    // `anwenden` est fourni par l'appelant — c'est LUI qui tient la semaine.
    // On lui fait écrire la case exacte, comme le fait le Wochenplan.
    await sonstigeAntraegeRepository.tauschUmsetzen({
      id: a.id, umgesetztVon: "Einsatzleitung",
      anwenden: async (ant) => { geschrieben = ant.schichtRef; },
    });
    const nach = (await sonstigeAntraegeRepository.uebersicht()).antraege.find((x) => x.id === a.id);
    expect(nach.status, "l'Antrag est passé à « umgesetzt » sans qu'on relise la Schicht")
      .toBe("umgesetzt");
    expect(geschrieben, "et la case visée a bien été remise à l'appelant").toBeTruthy();
    expect(geschrieben.tag).toBe(2);
  });

  it("② et pourtant rien ne bouge : une Schicht STORNIERT ferme les quatre robinets", () => {
    const w = statusWirkung("Storniert");
    expect(w.zaehlt, "elle ne compte pas").toBe(false);
    expect(w.lohn, "aucun salaire").toBe(false);
    expect(w.zuschl, "aucune majoration").toBe(false);
    expect(w.fuel, "aucun carburant").toBe(false);
    // Et le plan la retire : la case écrite n'est plus une Schicht planifiée.
    expect(geplanteSchicht({ wirk: w }), "hors du plan").toBe(false);
    expect(geplanteSchicht({ wirk: w, unbestaetigt: false })).toBe(false);
  });

  it("la case ÉCRITE reste sans effet — même marquée `gemeldet`, même confirmée", () => {
    const storniert = statusWirkung("Storniert");
    // Ce que `anwenden` pose au mieux sur la case : un échange déclaré.
    const zelle = { wirk: storniert, gemeldet: true, bestaetigt: true,
                    ma: "Arvid Brachfeld", getauschtVon: "Enno Sandmark" };
    expect(geplanteSchicht(zelle),
      "le statut prime : ni le `gemeldet` ni le `bestaetigt` ne la ressuscitent")
      .toBe(false);
    expect(zelle.wirk.lohn, "et la paie ne la lit toujours pas").toBe(false);
  });

  it("le geste laisse sa trace (n°158) — l'échange écrit sur une case morte est relisible", async () => {
    const { verlaufListe } = await import("../../../lib/verlauf.js");
    const a = await tauschBisGenehmigt();
    await sonstigeAntraegeRepository.tauschUmsetzen({ id: a.id, umgesetztVon: "Einsatzleitung" });
    const spuren = (await verlaufListe()).filter((e) => e.aktion === "tausch_umgesetzt");
    expect(spuren.length, "une ligne au journal universel").toBe(1);
    expect(spuren[0].vorher).toBe("genehmigt");
    expect(spuren[0].nachher).toBe("umgesetzt");
  });
});
