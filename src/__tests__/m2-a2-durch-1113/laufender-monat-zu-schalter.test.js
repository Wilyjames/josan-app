// M2.a2-durch (13.11) — FAUTE-A2-partiels-20 (OUI M1 …4q8n) : le mois courant
// se fermait par la porte du dépôt alors que l'écran le refuse, sous
// read_from["abschluss.laufender_monat_zu"]. AUS : la porte d'avant (Q15). Monde inventé.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { abschlussRepository, ABSCHLUSS_KEY, LAUFENDER_MONAT_ZU_SCHALTER } from "../../modules/abschluss/repository.js";

const zu = (monat) => abschlussRepository.schliessen({ monat, akteur: "Test", rolle: "master" });
const rec = async (monat) => ((await sGet(ABSCHLUSS_KEY, {})) || {})[monat];

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Test", drole: "master" }); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-13T10:00:00Z")); });
afterEach(() => { vi.useRealTimers(); _readFromFuerBank(null); setVerlaufAkteur(null); setDemo(false); });

describe("FAUTE-A2-partiels-20 · le mois courant ne se ferme pas par le dépôt", () => {
  it("le nom de l'interrupteur", () => expect(LAUFENDER_MONAT_ZU_SCHALTER).toBe("abschluss.laufender_monat_zu"));

  it("AUS (absent) : le mois courant se ferme, comme avant (Q15)", async () => {
    _readFromFuerBank({});
    await zu("2026-11");
    expect((await rec("2026-11")).status).toBe("geschlossen");
  });

  it("EIN : le mois courant est refusé avec le texte de l'écran, rien n'est fermé", async () => {
    _readFromFuerBank({ [LAUFENDER_MONAT_ZU_SCHALTER]: "an" });
    await expect(zu("2026-11")).rejects.toThrow("Monat schließen — erst nach dem Monatsende möglich");
    expect(await rec("2026-11")).toBeFalsy();
  });

  it("EIN : un mois passé se ferme toujours", async () => {
    _readFromFuerBank({ [LAUFENDER_MONAT_ZU_SCHALTER]: "an" });
    await zu("2026-10");
    expect((await rec("2026-10")).status).toBe("geschlossen");
  });

  it("EIN : un mois futur garde son refus d'avant", async () => {
    _readFromFuerBank({ [LAUFENDER_MONAT_ZU_SCHALTER]: "an" });
    await expect(zu("2026-12")).rejects.toThrow(/Zukunft/);
  });

  it("EIN : le mois courant se lit à Berlin (31.10 23:30Z = 1er novembre à Berlin)", async () => {
    vi.setSystemTime(new Date("2026-10-31T23:30:00Z"));
    _readFromFuerBank({ [LAUFENDER_MONAT_ZU_SCHALTER]: "an" });
    await expect(zu("2026-11")).rejects.toThrow(/Monatsende/);
    await zu("2026-10");
    expect((await rec("2026-10")).status).toBe("geschlossen");
  });
});
