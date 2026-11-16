// M2.a2-durch (13.11) — FAUTE-A2-partiels-13 (OUI M1 …zgkh) : un oui donné pour le
// remplaçant A valait pour B choisi ensuite, tant qu'aucune étape n'était partie.
// Sous read_from["ketten.ja_an_ersatz"]. AUS : le dossier d'avant. Monde inventé.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { kettenRepository as K, KETTEN_KEY, ketteId, JA_AN_ERSATZ_SCHALTER } from "../../lib/ketten/repository.js";
import { KETTE_ABWESENHEIT } from "../../lib/ketten/abwesenheit.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

const KONTEXT = { block: 0, tag: 4, pi: 0, weekTag: "KW40-26", sid: "sid-test-1", baustelle: "Teststadt",
  abwesender: "MA X", ersatz: "MA A", ersatzMaId: "ma-a", funktion: "150 SA", datum: "2026-10-02" };
const ID = ketteId(KETTE_ABWESENHEIT, KONTEXT);
const dossier = async () => (await sGet(KETTEN_KEY, [])).find((k) => k && k.kette === KETTE_ABWESENHEIT);
const jas = async () => ((await dossier()).schritte || []).filter((s) => s.freigabe).map((s) => s.code);

async function jaFuerA() {
  await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
  const r = await K.freigeben({ ketteId: ID, schritte: ["plan_ersetzen"], von: "Test Dispo", drole: "master" });
  expect(r.gegeben, "le oui pour A est donné").toEqual(["plan_ersetzen"]);
}
const aufB = () => K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: { ...KONTEXT, ersatz: "MA B", ersatzMaId: "ma-b" } });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Test Dispo", drole: "master" }); });
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); setVerlaufAkteur(null); setDemo(false); });

describe("FAUTE-A2-partiels-13 · le oui suit le remplaçant", () => {
  it("le nom de l'interrupteur", () => expect(JA_AN_ERSATZ_SCHALTER).toBe("ketten.ja_an_ersatz"));

  it("AUS : comme avant — le oui donné pour A reste après le choix de B", async () => {
    _readFromFuerBank({});
    await jaFuerA();
    await aufB();
    expect(await jas()).toEqual(["plan_ersetzen"]);
  });

  it("EIN : le oui retombe quand le remplaçant change, et c'est nommé au Verlauf", async () => {
    _readFromFuerBank({ [JA_AN_ERSATZ_SCHALTER]: "an" });
    await jaFuerA();
    await aufB();
    expect(await jas()).toEqual([]);
    expect((await dossier()).kontext.ersatz).toBe("MA B");
    const spur = (await sGet("state:eventlog", [])).filter((e) => e && e.aktion === "kette_kontext_geaendert");
    expect(spur.some((e) => e.details && Array.isArray(e.details.jaZurueckgesetzt) && e.details.jaZurueckgesetzt.includes("plan_ersetzen"))).toBe(true);
  });

  it("EIN, même remplaçant (rejeu) : rien ne retombe", async () => {
    _readFromFuerBank({ [JA_AN_ERSATZ_SCHALTER]: "an" });
    await jaFuerA();
    await K.vorbereiten({ kette: KETTE_ABWESENHEIT, kontext: KONTEXT });
    expect(await jas()).toEqual(["plan_ersetzen"]);
  });

  // NON s-lib37 …7clk : l'appel de la cloche était en commentaire (l.728). Ce banc le voit.
  const glocken = (spy) => spy.mock.calls.flatMap(([l]) => l || []).filter((n) => n && n.typ === "kette_freigabe_noetig" && String(n.id).startsWith(`kette:${ID}:ja-noetig:`));

  it("EIN : quand le oui retombe, la cloche « Freigabe nötig » part", async () => {
    _readFromFuerBank({ [JA_AN_ERSATZ_SCHALTER]: "an" });
    await jaFuerA();
    const spy = vi.spyOn(notificationsRepository, "sendeAlle");
    await aufB();
    expect(glocken(spy).length, "au moins une cloche pour le oui retombé").toBeGreaterThan(0);
  });

  it("AUS : pas de cloche au changement de remplaçant (comme avant)", async () => {
    _readFromFuerBank({});
    await jaFuerA();
    const spy = vi.spyOn(notificationsRepository, "sendeAlle");
    await aufB();
    expect(glocken(spy)).toEqual([]);
  });
});
