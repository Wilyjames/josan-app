// revue 11.11 (revue ketten) : « vorbereiten » sur une chaîne INTERROMPUE dont aucune étape n'est partie
// réécrivait son contexte (écriture sur une chaîne morte) → refus « schon_abgebrochen », rien d'écrit.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { kettenRepository as K, KETTEN_KEY } from "../../lib/ketten/repository.js";
import { KETTE_ABWESENHEIT } from "../../lib/ketten/abwesenheit.js";

const KONTEXT = { block: 0, tag: 4, pi: 0, weekTag: "KW40-26", sid: "sid-bank-1", baustelle: "Musterstadt",
  abwesender: "Karim Muster", ersatz: "Adel Muster", ersatzMaId: "ma-adel", funktion: "150 SA", datum: "2026-10-02" };

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Bank Dispo", drole: "master" }); });
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("Kette interrompue", () => {
  it("relancer « vorbereiten » avec un autre remplaçant est refusé, le dossier reste tel quel", async () => {
    const a = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
    expect(a.neu).toBe(true);
    const b = await K.abbrechen({ ketteId: a.kette.id, grund: "Bank : plus nécessaire", drole: "master" });
    expect(b.art, JSON.stringify(b)).toBe("abgebrochen");
    const vorher = JSON.stringify(await sGet(KETTEN_KEY, null));
    const c = await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...KONTEXT, ersatz: "Nora Beispiel", ersatzMaId: "ma-nora" } });
    expect(c.refus && c.refus.code).toBe("schon_abgebrochen");
    expect(JSON.stringify(await sGet(KETTEN_KEY, null))).toBe(vorher);
  });
});
