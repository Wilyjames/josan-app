// ============================================================
//  PREUVE DE RÉPARATION · 05.09.2026 · SCÉNARIO S51 « Ein Beleg, zweimal
//  eingereicht » (SZENARIEN-100-TERRAIN.md, l.1967).
//
//  LE TERRAIN : le 11.09 à 05:54 Kowalski photographie son ticket Aral
//  (87,43 €) dans la voiture et le dépose sur `KA-2026-0413`. À 06:03 il passe
//  le MÊME ticket papier au scanner du bureau de chantier. La maison doit
//  écrire UN Beleg, DEUX fichiers, UN SEUL montant — 87,43 €, jamais 174,86 —
//  et la dublette doit SE VOIR.
//
//  CE QUE LE SCÉNARIO LIT, ET CE QUI MANQUAIT :
//   · « Dateien/Postfach → Tankbelege : 2 fichiers, 1 Beleg référencé » —
//     `postfachKraftstoff` (dateien/logic.js) ne rendait que `dateiId`, LA
//     PREMIÈRE pièce. La seconde n'avait aucun chemin depuis le dossier de la
//     Baustelle : ni ouverture, ni preuve.
//   · « Datencenter/index : 1 doublon signalé, 0 second Beleg créé » —
//     `sammleDokumente` § (3) (datencenter/logic.js) n'indexait lui aussi que
//     `dateiId` : le second fichier n'était dans AUCUN index, et le
//     rapprochement K-1726 (niveau ③ : même partie, même montant, même jour)
//     n'avait qu'UNE pièce à comparer — la dublette économique du même ticket
//     restait invisible par construction.
//
//  CE BANC NE MOCKE RIEN : il dépose par les portes RÉELLES du magasin
//  (`belegEinreichen`, puis `belegErgaenzen` — la porte du n°249, celle du
//  ticket retrouvé), relit le sidecar `state:fuelreq` tel qu'il est écrit, et
//  le fait traverser les deux lecteurs réparés puis `dubletten`.
//  L'ARGENT est la mesure de contrôle : une pièce de plus n'ajoute pas un euro.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../kraftstoff/repository.js";
import { sammleDokumente } from "../../datencenter/logic.js";
import { postfachKraftstoff } from "../logic.js";
import { dubletten, DUBLETTE_WAHRSCHEINLICH } from "../qualitaet.js";

const TAG = "07.09-13.09.26";
const SCHICHT = `${TAG}_0_5`;                     // ${weekTag}_${bi}_${tag}
const KASTEN = { key: `${TAG}|0`, title: "P-S41-BAHNHOF-NORD", addr: "",
  anrs: [], weekTag: TAG, bi: 0 };
const ZUORDNUNG_KEY = "state:tankbelegzuordnung"; // clé du sidecar (repository.js l.60)

/** Même projection que l'écran §12.1 (DokumentPruefung.jsx l.54-59) — la porte
 *  RÉELLE entre `sammleDokumente` et `dubletten`. */
const wieDerBildschirm = (dokumente) => dokumente.map((d) => ({
  id: d.id, name: d.name, hash: d.dateiId || "",
  lieferant: d.lieferant || "",
  referenz: d.belegNr || (d.lieferant ? "" : d.bezug),
  betragCt: d.betragCt || 0, datum: d.datum,
}));

/** L'état du magasin au matin du 11.09 : la demande de Kowalski accordée, les
 *  100,00 € versés, aucun justificatif encore déposé. */
const grundzustand = () => sSet(FUELREQ_KEY, {
  anfragen: [{ id: "a-0413", status: "genehmigt", maId: "P-MA-KOWALSKI",
    name: "P-MA-KOWALSKI", schichtId: SCHICHT,
    schichtInfo: { baustelle: KASTEN.title }, betragFreigegeben: 100 }],
  transaktionen: [{ id: "tx-0413", anfrageId: "a-0413", maId: "P-MA-KOWALSKI", betrag: 100 }],
  belege: [], bewegungen: [], konten: {}, chats: [],
  rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
});

/** Les deux dépôts du MÊME ticket, par les deux portes réelles. */
const zweimalEingereicht = async () => {
  await kraftstoffRepository.belegEinreichen({
    maId: "P-MA-KOWALSKI", transaktionId: "tx-0413",
    dateiId: "f-foto-aral", belegBetrag: 87.43, ocrBetrag: 87.43,
    tankstelle: "Aral Hildesheim-Ost", kmStand: 84494,
    baustellen: [{ schichtId: SCHICHT, baustelle: KASTEN.title }],
  });
  // 06:03 — le même ticket, scanné au bureau : il se RATTACHE (n°249), il ne
  // fonde pas un second Beleg. 0 € de supplément : c'est la même dépense.
  await kraftstoffRepository.belegErgaenzen({
    transaktionId: "tx-0413", dateiId: "f-scan-aral", belegBetrag: 0,
  }, "P-MA-KOWALSKI");
  return sGet(FUELREQ_KEY, {});
};

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("S51 · un Beleg, deux fichiers, un seul montant", () => {
  it("① le magasin : UN Beleg, deux pièces, 87,43 € — jamais 174,86 €", async () => {
    await grundzustand();
    const fuelreq = await zweimalEingereicht();

    expect(fuelreq.belege, "0 second Beleg créé").toHaveLength(1);
    const beleg = fuelreq.belege[0];
    expect(beleg.dateien).toEqual(["f-foto-aral", "f-scan-aral"]);
    expect(beleg.belegBetrag, "le montant du Beleg ne double pas").toBe(87.43);
    expect(beleg.tankstelle).toBe("Aral Hildesheim-Ost");

    // Et la porte du dépôt refuse un SECOND Beleg sur la même transaction,
    // avec son motif — le doublon n'a pas d'autre chemin que le rattachement.
    await expect(kraftstoffRepository.belegEinreichen({
      maId: "P-MA-KOWALSKI", transaktionId: "tx-0413",
      dateiId: "f-scan-aral", belegBetrag: 87.43,
    })).rejects.toThrow(/bereits eingereicht/);
  });

  it("② Postfach de la Baustelle : 2 fichiers, 1 Beleg référencé, 1 montant", async () => {
    await grundzustand();
    const fuelreq = await zweimalEingereicht();
    const zuordnung = await sGet(ZUORDNUNG_KEY, {});

    const volet = postfachKraftstoff(fuelreq, KASTEN, zuordnung);
    expect(volet.belege, "un seul Beleg au dossier").toHaveLength(1);
    // LA RÉPARATION : la seconde pièce a enfin son chemin depuis le dossier.
    expect(volet.belege[0].dateien).toEqual(["f-foto-aral", "f-scan-aral"]);
    // …et l'ancien champ reste, pour tout ce qui le lisait avant.
    expect(volet.belege[0].dateiId).toBe("f-foto-aral");
    expect(volet.belege[0].belegBetrag).toBe(87.43);
  });

  it("③ Datencenter : les deux fichiers sont indexés, et la dublette SE VOIT", async () => {
    await grundzustand();
    const fuelreq = await zweimalEingereicht();

    const docs = sammleDokumente({ fuelreq }).filter((d) => d.kategorie === "tankbeleg");
    expect(docs, "un fichier sans ligne n'existe plus").toHaveLength(2);
    expect(docs.map((d) => d.dateiId)).toEqual(["f-foto-aral", "f-scan-aral"]);
    // Le premier garde son id historique — aucun lien ne se casse.
    expect(docs[0].id).toBe("tb:" + fuelreq.belege[0].id);
    expect(docs[1].id).toBe(`tb:${fuelreq.belege[0].id}#2`);
    // La même identité économique sur les deux : c'est elle qui rapproche.
    expect(docs.map((d) => d.lieferant)).toEqual(["Aral Hildesheim-Ost", "Aral Hildesheim-Ost"]);
    expect(docs.map((d) => d.betragCt), "87,43 € en centimes, deux fois la MÊME dépense")
      .toEqual([8743, 8743]);

    const gruppen = dubletten(wieDerBildschirm(docs));
    expect(gruppen, "1 doublon signalé").toHaveLength(1);
    expect(gruppen[0].art).toBe(DUBLETTE_WAHRSCHEINLICH);
    expect(gruppen[0].dateien).toHaveLength(2);
    expect(gruppen[0].betragCt).toBe(8743);
  });

  it("④ un Beleg à UNE seule pièce ne change pas de forme (ni id, ni nom, ni doublon)", () => {
    const fuelreq = { belege: [{ id: "tb-solo", dateiId: "f-solo", fname: "IMG_9001.jpg",
      belegBetrag: 62.40, tankstelle: "Shell R-1",
      createdAt: "2026-09-11T05:54:00.000Z", erfasstVon: "Anna" }] };
    const docs = sammleDokumente({ fuelreq }).filter((d) => d.kategorie === "tankbeleg");
    expect(docs).toHaveLength(1);
    expect(docs[0].id).toBe("tb:tb-solo");
    expect(docs[0].name, "aucun « (1/1) » sur une pièce unique").toBe("IMG_9001.jpg");
    expect(dubletten(wieDerBildschirm(docs)),
      "un fichier seul ne se rapproche de rien").toHaveLength(0);
  });
});
