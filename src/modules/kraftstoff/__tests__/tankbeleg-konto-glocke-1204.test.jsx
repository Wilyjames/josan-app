// ============================================================
//  M13 (04.12.2026, décision M3) · Wortlaut 477 ③ — « Tankbeleg-Konto angepasst » PORTE SA CLÉ.
//  Les deux émissions (ersetzenMitBetrag, 2a78fcd809 ; kontoGlocke des Teile, 735d143b35) partaient sans id : chaque
//  réémission (rejeu, double geste) posait une cloche de plus. Clé stable SANS condition : tankbeleg-konto:<belegId>:<cents>
//  (le montant ANNONCÉ par la cloche). Même Beleg, même montant → une cloche ; autre montant → une cloche nouvelle.
//  Aucun texte ne change. Mondes inventés.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const karte = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => karte[d] === "an" }));
const rpc = vi.fn();
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...x) => rpc(...x) } }));
vi.mock("../../../lib/files.js", async (orig) => ({ ...(await orig()),
  prepFile: async () => ({ name: "neu.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQgYmFuYw==" }),
  saveFile: async () => true }));
vi.mock("../../../lib/dokument/empreinte.js", async (orig) => ({ ...(await orig()), sha256VonDatenUrl: async () => "a".repeat(64) }));

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { kraftstoffRepository, FUELREQ_KEY, kontoGlockeId } = await import("../repository.js");
const { notificationsRepository, _resetDemo } = await import("../../notifications/repository.js");
const { belegStellvertretend } = await import("../belegStellvertretend.js");
const T = await import("../belegTeilannahme.js");

const MA = { id: "ma-konto", name: "Probe Fahrer" };
const S = () => MEM[FUELREQ_KEY];
const kontoGlocken = async () => (await notificationsRepository.list({ art: "ma", id: MA.id })).filter((n) => n.typ === "tankbeleg_korrektur");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(karte)) delete karte[k];
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "Banc", rolle: "Administrator" });
  rpc.mockReset();
  rpc.mockImplementation(async () => ({ data: { id: "00000000-0000-4000-8000-0000000ce001", am: "2026-11-28T10:00:00.000Z", mitarbeiterId: MA.id,
    abweichung: false, abweichungen: [], rolle: "kraftstoff", ersetzt: ["d-alt"] }, error: null }));
});

async function eingereicht(betrag = 30) {
  const a = await kraftstoffRepository.einreichen({ maId: MA.id, name: MA.name, maName: MA.name, besonderheit: true, besonderheitGrund: "Sonderfahrt Probe",
    startAdresse: "Bahnhofstr. 5, 67346 Speyer", zielAdresse: "Hauptstr. 12, 68159 Mannheim", kmBerechnet: 30, betragVorschlag: 40 });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "Kraftstoff-Manager" });
  const tx = S().transaktionen.find((t) => t.anfrageId === a.id);
  await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "d-alt", belegBetrag: betrag });
  return tx;
}
const ersetzen = (tx, belegBetrag) => belegStellvertretend({ repo: kraftstoffRepository, aktion: "ersetzen", file: {}, transaktion: tx, maId: MA.id,
  eingang: "email", begruendung: "Lesbare Kopie per E-Mail erhalten", belegBetrag, akteurName: "Probe KM" });

describe("la clé : Beleg + montant annoncé, en cents", () => {
  it("tankbeleg-konto:<belegId>:<cents> ; sans Beleg, pas de clé inventée", () => {
    expect(kontoGlockeId("b-1", 38)).toBe("tankbeleg-konto:b-1:3800");
    expect(kontoGlockeId("b-1", 38.005)).toBe("tankbeleg-konto:b-1:3801");
    expect(kontoGlockeId("b-1", "12.5")).toBe("tankbeleg-konto:b-1:1250");
    expect(kontoGlockeId(null, 38)).toBeUndefined();
    expect(kontoGlockeId("b-1", "x")).toBeUndefined();
  });
});

describe("ersetzen (stellvertretend + Teilannahme) : la cloche du compte", () => {
  beforeEach(() => { karte["kraftstoff:beleg_stellvertretend"] = "an"; karte[T.BELEG_TEILANNAHME_SCHALTER] = "an"; });

  it("porte la clé, garde son texte ; la même cloche réémise reste UNE ; un autre montant en fait DEUX", async () => {
    const tx = await eingereicht(30);
    await ersetzen(tx, 38);
    const b = S().belege.find((x) => x.transaktionId === tx.id);
    let g = await kontoGlocken();
    expect(g).toHaveLength(1);
    expect(g[0].id).toBe(`tankbeleg-konto:${b.id}:3800`);
    expect(g[0].titel).toBe("Tankbeleg-Konto angepasst");
    expect(g[0].text).toMatch(/^Tankbeleg im Auftrag ersetzt: 38,00\s€ — Konto um -?\d+,\d{2}\s€ angepasst\.$/);
    // même ajustement émis deux fois (rejeu de la file, double geste) : une seule cloche
    const { id, an, typ, prioritaet, titel, text, ziel } = g[0];
    await notificationsRepository.sende({ id, an, typ, prioritaet, titel, text, ziel });
    expect(await kontoGlocken()).toHaveLength(1);
    // un autre montant : une cloche nouvelle
    await ersetzen(tx, 40);
    g = await kontoGlocken();
    expect(g.map((n) => n.id).sort()).toEqual([`tankbeleg-konto:${b.id}:3800`, `tankbeleg-konto:${b.id}:4000`]);
  });
});

describe("Teile (mehrere Belege) : kontoGlocke", () => {
  beforeEach(() => { karte["kraftstoff:mehrere_belege_1201"] = "an"; });

  it("chaque Teil qui bouge le compte sonne sous sa clé (Beleg + total), texte inchangé ; réémise = une", async () => {
    const tx = await eingereicht(20);
    await kraftstoffRepository.belegTeilHinzufuegen({ maId: MA.id, transaktionId: tx.id, dateiId: "d-2", betrag: 15, clientRequestId: "k-d-2" });
    const b = S().belege.find((x) => x.transaktionId === tx.id);
    let g = await kontoGlocken();
    expect(g).toHaveLength(1);
    expect(g[0].id).toBe(`tankbeleg-konto:${b.id}:3500`);
    expect(g[0].text).toMatch(/^Tankbelege jetzt 35,00\s€ — Konto um 15,00\s€ angepasst\.$/);
    const { id, an, typ, prioritaet, titel, text, ziel } = g[0];
    await notificationsRepository.sende({ id, an, typ, prioritaet, titel, text, ziel });
    expect(await kontoGlocken()).toHaveLength(1);
    await kraftstoffRepository.belegTeilHinzufuegen({ maId: MA.id, transaktionId: tx.id, dateiId: "d-3", betrag: 5, clientRequestId: "k-d-3" });
    g = await kontoGlocken();
    expect(g.map((n) => n.id).sort()).toEqual([`tankbeleg-konto:${b.id}:3500`, `tankbeleg-konto:${b.id}:4000`]);
  });
});
