// ============================================================
//  11.11.2026 · FAUTE TROUVÉE À LA REVUE DU MODULE (M1.c-material) —
//  LA RELECTURE C1 A OUBLIÉ LES DEUX PORTES DU RETOUR.
//
//  C1 (10.11) a posé la règle : « tout mois dont la part de coût change doit
//  être ouvert », et l'a câblée dans `mieteSpeichern`, `mieteArchivieren` et
//  `mieteWiederherstellen` (`mieteMonateOffen`). `mieteRueckgabeBestaetigen`
//  et `mieteRueckgabeZuruecknehmen` sont restées au verrou ÉTROIT : elles ne
//  demandent le mois que du JOUR DU RETOUR — alors qu'elles changent le coût
//  de CHAQUE mois que la location couvre.
//
//  LE CHIFFRE. Minibagger à 45 €/jour depuis le 15.09, encore en cours, nous
//  sommes le 10.11 ; OCTOBRE EST CLOS, septembre est ouvert.
//   · confirmer le retour au 30.09 : octobre passait de 31 × 45 = 1 395 € à 0 €,
//     sans un mot, parce que le verrou ne regardait que septembre ;
//   · et dans l'autre sens, retirer un retour du 30.09 remettait 1 395 € dans
//     octobre clos.
//  Un mois clos ne bouge jamais (décision n°33) : les deux sont refusés, de la
//  même phrase que les autres portes du module. Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { kostenImMonat } from "../miete.js";

const RECHT = { rolle: "material", schreibRechte: null };
const HEUTE = "2026-11-10";
const daten = (x = {}) => ({ bezeichnung: "Minibagger", menge: "1", vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord",
  beginn: "2026-09-15", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: "45", nebenkosten: [], ...x });

let zu;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${HEUTE}T10:00:00Z`));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material", drole: "material" });
  zu = new Set();
  vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => zu.has(m));
});
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

const lesen = async (id) => ((await materialRepository.uebersicht()).miete || []).find((x) => x.id === id);
const anlegen = (x) => materialRepository.mieteSpeichern({ daten: daten(x), wer: "Nadja Lager", ...RECHT });
const bestaetigen = (id, datum) => materialRepository.mieteRueckgabeBestaetigen({ id, datum, wer: "Nadja Lager", ...RECHT });
const zuruecknehmen = (id, grund) => materialRepository.mieteRueckgabeZuruecknehmen({ id, grund, wer: "Nadja Lager", ...RECHT });

describe("mieteRueckgabeBestaetigen demande le verrou de CHAQUE mois dont le coût change", () => {
  it("retour au 30.09 alors qu'OCTOBRE est clos : refusé, et octobre garde ses 1 395 €", async () => {
    const a = await anlegen();
    expect(kostenImMonat(await lesen(a.id), "2026-10", HEUTE)).toBe(31 * 45);
    zu.add("2026-10");
    await expect(bestaetigen(a.id, "2026-09-30")).rejects.toThrow(/Monat 2026-10 ist geschlossen/);
    const l = await lesen(a.id);
    expect(l.rueckgabeIst || null).toBe(null);
    expect(l.status).not.toBe("zurueckgegeben");
    expect(kostenImMonat(l, "2026-10", HEUTE)).toBe(31 * 45);
  });

  it("le mois du JOUR du retour reste refusé lui aussi (ce que faisait déjà la porte)", async () => {
    const a = await anlegen();
    zu.add("2026-09");
    await expect(bestaetigen(a.id, "2026-09-30")).rejects.toThrow(/Monat 2026-09 ist geschlossen/);
    expect((await lesen(a.id)).rueckgabeIst || null).toBe(null);
  });

  it("aucun mois couvert n'est clos : le retour se confirme comme avant", async () => {
    const a = await anlegen();
    await bestaetigen(a.id, "2026-09-30");
    const l = await lesen(a.id);
    expect(l).toMatchObject({ status: "zurueckgegeben", rueckgabeIst: "2026-09-30" });
    expect(kostenImMonat(l, "2026-10", HEUTE)).toBe(0);
    expect(l.endkosten).toBeGreaterThan(0);
  });

  it("un mois NON couvert et clos ne gêne pas", async () => {
    const a = await anlegen();
    zu.add("2026-07");
    await expect(bestaetigen(a.id, "2026-09-30")).resolves.toMatchObject({ rueckgabeIst: "2026-09-30" });
  });
});

describe("mieteRueckgabeZuruecknehmen aussi : remettre du coût dans un mois clos est refusé", () => {
  it("retirer un retour du 30.09 alors qu'OCTOBRE est clos : refusé, le retour reste", async () => {
    const a = await anlegen();
    await bestaetigen(a.id, "2026-09-30");
    expect(kostenImMonat(await lesen(a.id), "2026-10", HEUTE)).toBe(0);
    zu.add("2026-10");
    await expect(zuruecknehmen(a.id, "Rückgabe war verfrüht")).rejects.toThrow(/Monat 2026-10 ist geschlossen/);
    const l = await lesen(a.id);
    expect(l).toMatchObject({ status: "zurueckgegeben", rueckgabeIst: "2026-09-30" });
    expect(kostenImMonat(l, "2026-10", HEUTE)).toBe(0);
  });

  it("le mois du retour reste refusé lui aussi, et le motif reste obligatoire", async () => {
    const a = await anlegen();
    await bestaetigen(a.id, "2026-09-30");
    await expect(zuruecknehmen(a.id, "")).rejects.toThrow();
    zu.add("2026-09");
    await expect(zuruecknehmen(a.id, "Rückgabe war verfrüht")).rejects.toThrow(/Monat 2026-09 ist geschlossen/);
  });

  it("aucun mois couvert n'est clos : le retour se retire comme avant, et le coût reprend", async () => {
    const a = await anlegen();
    await bestaetigen(a.id, "2026-09-30");
    await zuruecknehmen(a.id, "Rückgabe war verfrüht");
    const l = await lesen(a.id);
    expect(l).toMatchObject({ status: "im_einsatz", rueckgabeIst: null, endkosten: null });
    expect(kostenImMonat(l, "2026-10", HEUTE)).toBe(31 * 45);
  });
});
