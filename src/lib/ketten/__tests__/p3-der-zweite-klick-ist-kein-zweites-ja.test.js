// ============================================================
//  P3 · LE SECOND CLIC N'EST PAS UN SECOND OUI.
//
//  `freigeben` et `starten` inscrivaient, à chaque clic identique, une
//  nouvelle `freigabe` de rang supérieur sur une étape déjà approuvée par la
//  même personne, et une seconde ligne `kette_schritt_freigegeben` au
//  Verlauf. Un double clic fabriquait donc deux « oui » et faisait croire à
//  une seconde décision. Le second clic identique ne doit plus rien écrire :
//  il se NOMME (`unveraendert`) et rend le dossier tel qu'il est.
//
//  Monde inventé : « Karim Muster » absent, « Adel Muster » remplaçant.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { setSchreibRechteAktuell } from "../../roles.js";
import { kettenRepository as K, KETTEN_KEY, ketteId } from "../repository.js";
import { KETTE_ABWESENHEIT } from "../abwesenheit.js";

const KONTEXT = {
  block: 0, tag: 4, pi: 0, weekTag: "KW40-26", sid: "sid-musterstadt-p3",
  baustelle: "Musterstadt", abwesender: "Karim Muster", ersatz: "Adel Muster",
  ersatzMaId: "ma-adel", funktion: "150 SA", datum: "2026-10-02",
};
const ID = ketteId(KETTE_ABWESENHEIT, KONTEXT);
const VON = "Gerda Muster";
const DROLE = "einsatzleiter";
const log = async () => (await sGet("state:eventlog", []))
  .filter((e) => e.aktion === "kette_schritt_freigegeben");
const roh = async () => JSON.stringify(await sGet(KETTEN_KEY, null));

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: VON, drole: DROLE });
  await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT, von: VON, drole: DROLE });
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("P3 · freigeben — le second clic identique n'écrit rien", () => {
  it("un seul oui, un seul rang, une seule ligne de Verlauf", async () => {
    const erst = await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"], von: VON, drole: DROLE, jetzt: "2026-10-01T08:00:00.000Z" });
    expect(erst.gegeben).toEqual(["plan_ersetzen"]);
    const vorher = await roh();
    const nLog = (await log()).length;
    expect(nLog).toBe(1);
    const zweit = await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"], von: VON, drole: DROLE, jetzt: "2026-10-01T08:00:01.000Z" });
    expect(zweit.gegeben).toEqual([]);
    expect(zweit.unveraendert).toBe(true);
    expect(await roh(), "le magasin n'a pas bougé").toBe(vorher);
    expect((await log()).length).toBe(1);
    const s = zweit.kette.schritte.find((x) => x.code === "plan_ersetzen");
    expect(s.freigabe.rang).toBe(erst.kette.schritte.find((x) => x.code === "plan_ersetzen").freigabe.rang);
  });
});

describe("P3 · starten — le bouton unique, cliqué deux fois, n'écrit qu'une fois", () => {
  it("le second starten ne pose ni oui ni ligne de plus", async () => {
    const erst = await K.starten({ ketteId: ID, von: VON, drole: DROLE, jetzt: "2026-10-01T08:00:00.000Z" });
    expect(erst.gegeben.length).toBeGreaterThan(0);
    const vorher = await roh();
    const nLog = (await log()).length;
    const zweit = await K.starten({ ketteId: ID, von: VON, drole: DROLE, jetzt: "2026-10-01T08:00:01.000Z" });
    expect(zweit.gegeben).toEqual([]);
    expect(zweit.unveraendert).toBe(true);
    expect(zweit.label).toBe("kette.start.label");
    expect(await roh(), "le magasin n'a pas bougé").toBe(vorher);
    expect((await log()).length).toBe(nLog);
  });
});
