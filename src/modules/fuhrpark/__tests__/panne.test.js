// ============================================================
//  LE CYCLE D'UNE PANNE — jusqu'au bout, pas jusqu'au milieu
//
//  Constat du 25.07 : la chaîne prévenait à l'ESTIMATION (au Mitarbeiter) et
//  à la REMONTÉE (à la direction) — puis plus rien. Celui qui avait signalé la
//  panne n'apprenait jamais que son véhicule était réparé. Il continuait à
//  prendre le bus, ou rappelait le Fuhrpark pour demander.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
const txt = (n) => (n.titel || "") + " " + (n.text || "");

async function panneAnlegen() {
  const f = await fuhrparkRepository.speichern({ kennzeichen: "KL-JS 100", name: "Sprinter", typ: "bus" });
  const fz = (await fuhrparkRepository.liste()).find((x) => x.kennzeichen === "KL-JS 100");
  const p = await fuhrparkRepository.panneMelden({
    fahrzeugId: fz.id, maId: ANNA.id, maName: ANNA.name, beschreibung: "Kupplung rutscht" });
  return { fz, p, f };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

describe("La panne va jusqu'au bout", () => {
  it("réparée, le Mitarbeiter qui l'a signalée l'apprend", async () => {
    const { p } = await panneAnlegen();
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "geschaetzt", kosten: 1200 });
    _resetDemo();
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "erledigt" });

    const nMa = await notificationsRepository.list({ art: "ma", id: ANNA.id });
    expect(nMa.some((n) => /einsatzbereit/i.test(txt(n))),
      "il apprend que son véhicule roule à nouveau").toBe(true);
  });

  it("la planification l'apprend aussi — sinon le véhicule reste « en panne » dans les têtes", async () => {
    const { p } = await panneAnlegen();
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "geschaetzt", kosten: 1200 });
    _resetDemo();
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "erledigt" });

    for (const drole of ["einsatzleiter", "kraftstoff"]) {
      const n = await notificationsRepository.list({ art: "dispo", drole });
      expect(n.some((x) => /verfügbar/i.test(txt(x))), `${drole} est prévenu`).toBe(true);
    }
  });

  it("tant que ce n'est pas réparé, personne n'annonce une disponibilité", async () => {
    const { p } = await panneAnlegen();
    _resetDemo();
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "geschaetzt", kosten: 1200 });
    const n = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
    expect(n.some((x) => /verfügbar/i.test(txt(x))),
      "une estimation n'est pas une réparation").toBe(false);
  });

  it("une panne sans chiffrage ne remonte pas à la direction", async () => {
    // `+null` vaut 0 : sans garde, une panne non estimée passait pour « 0 € ».
    const { p } = await panneAnlegen();
    await expect(fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "an_leitung" }))
      .rejects.toThrow(/Kosten/);
  });
});
