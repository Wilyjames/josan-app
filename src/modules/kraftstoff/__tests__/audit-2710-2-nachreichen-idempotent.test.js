// ============================================================
//  27.10.2026 · AUDIT KRAFTSTOFF, DÉFAUT 2 — LE TICKET NACHGEREICHT DEUX
//  FOIS COMPTAIT DEUX FOIS.
//
//  Le scénario : 50 € versés, Beleg de 30 € déposé (−20 € au compte). Le
//  Mitarbeiter retrouve un second ticket de 20 € et le nachreicht ; la
//  réponse se perd (réseau), il reclique. L'écran garde les MÊMES ids de
//  fichiers d'un essai à l'autre (S148-5) — mais `belegErgaenzen` ajoutait
//  encore 20 € : Beleg 70 €, et l'écart repartait au compte. Un complément
//  dont tous les fichiers sont déjà sur le Beleg, ou dont la clef d'envoi
//  (`clientRequestId`) est déjà passée, rend le Beleg tel quel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { saldoAus } from "../logic.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

async function mitBeleg() {
  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a1", maId: "m1", name: "Lili", status: "eingereicht", betragVorschlag: 50 }],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
  const r = await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 50, notiz: "ok", bearbeiter: "KM" });
  await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: r.transaktionId, dateiId: "d1", belegBetrag: 30 });
  return r.transaktionId;
}
const lage = async () => {
  const S = await sGet(FUELREQ_KEY, {});
  return { beleg: S.belege[0], saldo: saldoAus(S.bewegungen.filter((b) => b.maId === "m1")) };
};

describe("Défaut 2 · belegErgaenzen rejoué", () => {
  it("le même fichier rejoué après une erreur réseau ne compte qu'une fois", async () => {
    const txId = await mitBeleg();
    const arg = { transaktionId: txId, dateiId: "d2", belegBetrag: 20 };
    await kraftstoffRepository.belegErgaenzen(arg, "Lili");
    expect((await lage()).beleg.belegBetrag).toBe(50);
    expect((await lage()).saldo).toBe(0);
    const r2 = await kraftstoffRepository.belegErgaenzen(arg, "Lili");
    expect(r2.korrektur).toBe(0);
    const l = await lage();
    expect(l.beleg.belegBetrag, "le rejeu ne fait pas grandir le Beleg").toBe(50);
    expect(l.saldo, "ni ne crédite le compte une seconde fois").toBe(0);
    expect(l.beleg.dateien).toEqual(["d1", "d2"]);
  });

  it("la même clef d'envoi (clientRequestId) rejouée rend le Beleg inchangé", async () => {
    const txId = await mitBeleg();
    await kraftstoffRepository.belegErgaenzen({ transaktionId: txId, dateiId: "d2", belegBetrag: 5, clientRequestId: "k-1" }, "Lili");
    const vorher = await lage();
    await kraftstoffRepository.belegErgaenzen({ transaktionId: txId, dateiId: "d3", belegBetrag: 5, clientRequestId: "k-1" }, "Lili");
    expect(await lage()).toEqual(vorher);
  });

  it("un VRAI second complément (autre fichier, autre clef) s'ajoute toujours", async () => {
    const txId = await mitBeleg();
    await kraftstoffRepository.belegErgaenzen({ transaktionId: txId, dateiId: "d2", belegBetrag: 5, clientRequestId: "k-1" }, "Lili");
    await kraftstoffRepository.belegErgaenzen({ transaktionId: txId, dateiId: "d3", belegBetrag: 5, clientRequestId: "k-2" }, "Lili");
    expect((await lage()).beleg.belegBetrag).toBe(40);
  });

  it("l'écran du nachreichen fournit sa clef d'envoi", () => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "components", "MeineAnfragen.jsx"), "utf8");
    const i = src.indexOf("const r = await onErgaenzen({");
    expect(i).toBeGreaterThan(0);
    expect(src.slice(i, src.indexOf("});", i))).toContain("clientRequestId:");
  });
});
