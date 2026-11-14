// ============================================================
//  TRAIN 41 · MT-05 / P064-02 — UN BROUILLON OUVERT AVANT LA MODIFICATION
//  D'UN AUTRE ONGLET NE L'ÉCRASE PLUS (magasin DÉMO, sans réseau).
//  Deux personnes ouvrent « ✎ Bearbeiten » sur la même location. La première
//  enregistre. La seconde enregistre ensuite SON brouillon, ouvert avant :
//  tout ce que la première avait écrit disparaissait sans un mot.
//  Désormais le brouillon porte l'état qu'il a lu (`stand`), et la porte
//  refuse quand cet état n'est plus celui du magasin : « Der Mietvorgang
//  wurde inzwischen geändert — bitte neu öffnen ». Rien n'est écrit.
//  Un brouillon SANS `stand` (création, ancien onglet) n'est pas jugé.
//  Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { MIETE_FEHLER } from "../miete.js";
import { entwurfAus } from "../mieteGesten.js";

const RECHT = { rolle: "material", schreibRechte: null };
const daten = (x = {}) => ({ bezeichnung: "Rüttelplatte", menge: "1", vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord",
  beginn: "2026-11-01", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: "37,77", nebenkosten: [{ art: "lieferung", betrag: "15" }], ...x });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T10:00:00Z"));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material", drole: "material" });
});
afterEach(() => { vi.useRealTimers(); });

const lesen = async (id) => ((await materialRepository.uebersicht()).miete || []).find((x) => x.id === id);
const anlegen = (x) => materialRepository.mieteSpeichern({ daten: daten(x), wer: "Nadja Lager", ...RECHT });
const speichern = (d) => materialRepository.mieteSpeichern({ daten: d, wer: "Nadja Lager", ...RECHT });

describe("MT-05 · P064-02 : le brouillon périmé est refusé, pas appliqué", () => {
  it("le brouillon porte l'état qu'il a lu", async () => {
    const a = await anlegen();
    const e = entwurfAus(await lesen(a.id));
    expect(e.stand).toBe(a.geaendertAm || a.createdAt);
    expect(e.stand).toBeTruthy();
  });

  it("deux onglets : le second brouillon n'écrase plus le premier enregistrement", async () => {
    const a = await anlegen();
    const onglet1 = entwurfAus(await lesen(a.id));
    const onglet2 = entwurfAus(await lesen(a.id));

    vi.setSystemTime(new Date("2026-11-10T10:05:00Z"));
    await speichern({ ...onglet1, notiz: "Schlauch fehlt" });
    expect(await lesen(a.id)).toMatchObject({ notiz: "Schlauch fehlt" });

    vi.setSystemTime(new Date("2026-11-10T10:09:00Z"));
    await expect(speichern({ ...onglet2, vertragNr: "V-9" })).rejects.toThrow(MIETE_FEHLER.veraltet);
    const apres = await lesen(a.id);
    expect(apres).toMatchObject({ notiz: "Schlauch fehlt" });
    expect(apres.vertragNr).not.toBe("V-9");
  });

  it("le motif dit quoi faire, et le brouillon rouvert passe", async () => {
    const a = await anlegen();
    const vieux = entwurfAus(await lesen(a.id));
    vi.setSystemTime(new Date("2026-11-10T10:05:00Z"));
    await speichern({ ...vieux, notiz: "erste" });

    expect(MIETE_FEHLER.veraltet).toMatch(/neu öffnen/);
    vi.setSystemTime(new Date("2026-11-10T10:07:00Z"));
    await expect(speichern({ ...vieux, notiz: "zweite" })).rejects.toThrow(MIETE_FEHLER.veraltet);

    const frais = entwurfAus(await lesen(a.id));
    vi.setSystemTime(new Date("2026-11-10T10:08:00Z"));
    await speichern({ ...frais, notiz: "zweite" });
    expect(await lesen(a.id)).toMatchObject({ notiz: "zweite" });
  });

  it("une création et un brouillon sans `stand` ne sont pas jugés", async () => {
    const a = await anlegen({ bezeichnung: "Stromerzeuger" });
    expect(a.id).toBeTruthy();
    const e = entwurfAus(await lesen(a.id));
    delete e.stand;
    vi.setSystemTime(new Date("2026-11-10T10:06:00Z"));
    await speichern({ ...e, notiz: "ohne stand" });
    expect(await lesen(a.id)).toMatchObject({ notiz: "ohne stand" });
  });
});
