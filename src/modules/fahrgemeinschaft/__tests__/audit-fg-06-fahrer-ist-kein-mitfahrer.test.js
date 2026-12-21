// ============================================================
//  27.10.2026 · audit FG n°6 — LE CONDUCTEUR ASSIS SUR SA PROPRE BANQUETTE.
//
//  Scénario : Anton conduit Bruno et Carlo. On passe le volant à Bruno
//  (`fahrerWechseln`). Sur release/2, Bruno restait AUSSI dans `mitfahrer` :
//  une place mangée, deux cloches pour lui (« du fährst » ET passager), et
//  Anton — qui ne conduit plus — n'apprenait rien. La garde `fgFehler`
//  acceptait d'ailleurs un conducteur présent dans `mitfahrer` et un même
//  passager deux fois.
//
//  Attendu : `fgFehler` refuse ces deux cas ; `fahrerWechseln` retire le
//  nouveau conducteur des passagers, passe par `fgFehler`, et prévient
//  l'ancien conducteur.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository, _fgGlockenRuhe } from "../repository.js";
import { fgFehler } from "../logic.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const TAG = "2026-08-10";
const FG = () => ({
  datum: TAG, baustelle: "Frankfurt West", uhrzeit: "07:00", plaetze: 4,
  fahrer: { maId: "ma-a", name: "Anton" },
  mitfahrer: [{ maId: "ma-b", name: "Bruno" }, { maId: "ma-c", name: "Carlo" }],
});
// seulement les avis ADRESSÉS à cet homme (la démo pose aussi des avis « ma:* »)
const anMa = async (id) => (await notificationsRepository.list({ art: "ma", id })).filter((n) => n.an === "ma:" + id);

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

describe("27.10.2026 · n°6 — `fgFehler` : personne n'est deux fois dans la voiture", () => {
  it("refuse un conducteur aussi passager (par maId ou par nom)", () => {
    expect(fgFehler({ ...FG(), mitfahrer: [{ maId: "ma-a", name: "Anton" }] })).toMatch(/Fahrer/);
    expect(fgFehler({ ...FG(), fahrer: { maId: null, name: "Anton" },
      mitfahrer: [{ maId: null, name: " anton " }] })).toMatch(/Fahrer/);
  });
  it("refuse un passager en double", () => {
    expect(fgFehler({ ...FG(), mitfahrer: [{ maId: "ma-b", name: "Bruno" }, { maId: "ma-b", name: "Bruno" }] }))
      .toMatch(/doppelt/);
  });
  it("deux homonymes aux ids différents ne sont pas un doublon", () => {
    expect(fgFehler({ ...FG(), mitfahrer: [{ maId: "ma-b", name: "Bruno" }, { maId: "ma-b2", name: "Bruno" }] }))
      .toBe(null);
  });
});

describe("27.10.2026 · n°6 — `fahrerWechseln` vers un passager", () => {
  it("le nouveau conducteur quitte la banquette, l'ancien est prévenu", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen(FG(), "EL"); await _fgGlockenRuhe();
    _resetDemo();
    const neu = await fahrgemeinschaftenRepository.fahrerWechseln(fg.id,
      { fahrerId: "ma-b", fahrerName: "Bruno" }, "Anton muss früher weg", "EL"); await _fgGlockenRuhe();
    expect(neu.fahrer).toEqual({ maId: "ma-b", name: "Bruno" });
    expect(neu.mitfahrer.map((m) => m.maId)).toEqual(["ma-c"]);
    expect((await anMa("ma-b")).length, "une seule cloche pour Bruno").toBe(1);
    const anton = await anMa("ma-a");
    expect(anton.length, "Anton apprend qu'il ne conduit plus").toBe(1);
    expect(anton[0].text).toContain("Bruno");
  });

  it("passer le volant au SEUL passager laisse une voiture vide : refus nommé", async () => {
    const fg = await fahrgemeinschaftenRepository.bestaetigen({ ...FG(), mitfahrer: [{ maId: "ma-b", name: "Bruno" }] }, "EL");
    await expect(fahrgemeinschaftenRepository.fahrerWechseln(fg.id,
      { fahrerId: "ma-b", fahrerName: "Bruno" }, "Tausch", "EL")).rejects.toThrow(/Mitfahrer/);
  });
});
