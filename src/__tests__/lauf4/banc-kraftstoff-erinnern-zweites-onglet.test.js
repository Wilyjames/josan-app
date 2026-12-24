// ============================================================
//  LAUF 4 · banc · erinnern, STALE VERSION/CAS — 05.11.2026, revue du
//  coordinateur, réserve (4).
//
//  L'adaptateur frappe une clef d'envoi par geste (lauf4:<geste.id>). L'essai
//  STALE VERSION/CAS construisait sa seconde écriture avec la même saisie et
//  le même geste : même clef, donc un simple rejeu (« schon »), qui n'écrit
//  rien — la porte ne pouvait plus rougir. Le geste veraltet porte désormais
//  `kontrollParameter["STALE VERSION/CAS"].eingabe` avec une clef propre au
//  second onglet. Sonde 26.11 avec une porte qui perd la relance concurrente
//  (cran calculé sur la lecture périmée) : FAIL « erinnerungsStufe 4 → 3 »
//  avec ce paramètre, PASS sans lui.
// ============================================================
import { describe, it, expect, beforeAll, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { AUFRUFER } from "../../../scripts/v10/lauf4/banc/aufrufer.mjs";
import { erzeugeKontrollen } from "../../../scripts/v10/lauf4/kontrollen.mjs";

let V;
beforeAll(() => {
  const { tage } = erzeugeKontrollen();
  V = Object.values(tage).flat().find((g) => g.tor === "kraftstoffRepository.erinnern" && /\|veraltet\|/.test(g.id));
}, 60_000);   // 24.12. : 5 s seul, plus de 20 s sur une machine chargée
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true);
  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a1", maId: "m03", name: "Camille Perrin", status: "angenommen", betragFreigegeben: 300, nr: 1 }],
    transaktionen: [{ id: "t1", anfrageId: "a1", maId: "m03", betrag: 300, gesendetAm: "2026-11-26T08:00:00.000Z" }],
    belege: [{ id: "b1", transaktionId: "t1", status: "fehlt", betragGesendet: 300, verbuchtDifferenz: 0, createdAt: "2026-11-26T08:00:00.000Z" }],
    bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
});

describe("banc · kraftstoffRepository.erinnern · le second onglet a sa propre clef", () => {
  it("le geste veraltet porte la saisie du second onglet, clef comprise", () => {
    expect(V).toBeTruthy();
    const p = V.kontrollParameter && V.kontrollParameter["STALE VERSION/CAS"];
    expect(p && p.eingabe).toBeTruthy();
    expect(p.eingabe.belegId).toBe(V.eingabe.belegId);
    expect(typeof p.eingabe.clientRequestId).toBe("string");
    expect(V.eingabe.clientRequestId).toBeUndefined();
  });
  it("l'adaptateur construit deux écritures à clefs DISTINCTES sur le même Beleg", async () => {
    const ctx = { akteur: { name: "Bettina Rau", drole: "gf" }, geste: V };
    const erste = await AUFRUFER["kraftstoffRepository.erinnern"](V.eingabe, ctx);
    const zweite = await AUFRUFER["kraftstoffRepository.erinnern"](V.kontrollParameter["STALE VERSION/CAS"].eingabe, ctx);
    expect(erste.args[0].belegId).toBe("b1");
    expect(zweite.args[0].belegId).toBe("b1");
    expect(erste.args[0].clientRequestId).toBe(`lauf4:${V.id}`);
    expect(zweite.args[0].clientRequestId).not.toBe(erste.args[0].clientRequestId);
  });
});
