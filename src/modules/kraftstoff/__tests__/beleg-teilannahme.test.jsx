// ============================================================
//  M3 · 28.11.2026 — Banc du « non-couvert » (clé kraftstoff:beleg_teilannahme_1128, AUS).
//  Le chemin entier par les portes réelles du magasin en mémoire : dépôt du MA → « ersetzen » stellvertretend
//  (porte serveur simulée ; son banc : beleg-teilannahme-pglite.test.js) → compte, cloche, écran du MA.
//  AUS : l'ersetzen d'aujourd'hui (le montant du MA reste) et l'écran d'aujourd'hui. Données fictives.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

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
const { kraftstoffRepository, FUELREQ_KEY } = await import("../repository.js");
const { notificationsRepository, _resetDemo } = await import("../../notifications/repository.js");
const { saldoAus } = await import("../logic.js");
const { belegStellvertretend } = await import("../belegStellvertretend.js");
const T = await import("../belegTeilannahme.js");
const { default: OffenOhneBeleg } = await import("../components/OffenOhneBeleg.jsx");
const { default: TankBelegAkte } = await import("../../maB3/TankBelegAkte.jsx");

const MA = { id: "ma-teil", name: "Probe Fahrer" };
const AN = () => { karte["kraftstoff:beleg_stellvertretend"] = "an"; karte[T.BELEG_TEILANNAHME_SCHALTER] = "an"; };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  for (const k of Object.keys(karte)) delete karte[k];
  setDemo(true); _resetDemo();
  setVerlaufAkteur({ name: "Banc", rolle: "Administrator" });
  rpc.mockReset();
  rpc.mockImplementation(async () => ({ data: { id: "00000000-0000-4000-8000-0000000ce001", am: "2026-11-28T10:00:00.000Z", mitarbeiterId: MA.id,
    abweichung: false, abweichungen: [], rolle: "kraftstoff", ersetzt: ["d-alt"] }, error: null }));
});

const S = () => MEM[FUELREQ_KEY];
async function eingereicht(betrag = 30) {
  const a = await kraftstoffRepository.einreichen({ maId: MA.id, name: MA.name, maName: MA.name, besonderheit: true, besonderheitGrund: "Sonderfahrt Probe",
    startAdresse: "Bahnhofstr. 5, 67346 Speyer", zielAdresse: "Hauptstr. 12, 68159 Mannheim", kmBerechnet: 30, betragVorschlag: 40 });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40, notiz: "ok", bearbeiter: "Kraftstoff-Manager" });
  const tx = S().transaktionen.find((t) => t.anfrageId === a.id);
  await kraftstoffRepository.belegEinreichen({ maId: MA.id, transaktionId: tx.id, dateiId: "d-alt", belegBetrag: betrag });
  return { a, tx };
}
const ersetzen = (tx, belegBetrag) => belegStellvertretend({ repo: kraftstoffRepository, aktion: "ersetzen", file: {}, transaktion: tx, maId: MA.id,
  eingang: "email", begruendung: "Lesbare Kopie per E-Mail erhalten", belegBetrag, akteurName: "Probe KM" });
const saldo = () => saldoAus(S().bewegungen.filter((b) => b.maId === MA.id));
const beimMa = async () => notificationsRepository.list({ art: "ma", id: MA.id });
const maSicht = (tx) => { const a = S().anfragen.find((x) => x.id === tx.anfrageId); return { ...a, transaktion: tx, beleg: S().belege.find((b) => b.transaktionId === tx.id) }; };

describe("AUS (teilannahme absente) — l'ersetzen d'aujourd'hui", () => {
  it("le montant du MA reste (30), la dette d'avant reste (−10), aucune cloche de compte", async () => {
    karte["kraftstoff:beleg_stellvertretend"] = "an";
    const { tx } = await eingereicht(30);
    await ersetzen(tx, 38);
    const b = S().belege.find((x) => x.transaktionId === tx.id);
    expect(b).toMatchObject({ belegBetrag: 30, verbuchtDifferenz: -10 });
    expect(b.dateien).toEqual([expect.stringMatching(/^ksv-/)]);   // la pièce, elle, est remplacée (comme aujourd'hui)
    expect(saldo()).toBe(-10);
    expect((await beimMa()).filter((n) => n.typ === "tankbeleg_korrektur")).toEqual([]);
  });
  it("écran du MA : aucune ligne « Noch ohne Tankbeleg », TankBelegAkte inchangé", async () => {
    const { tx } = await eingereicht(30);
    expect(renderToStaticMarkup(<OffenOhneBeleg anfrage={maSicht(tx)} />)).toBe("");
    expect(renderToStaticMarkup(<TankBelegAkte anfrage={maSicht(tx)} />)).not.toContain("Noch ohne Tankbeleg");
    expect(renderToStaticMarkup(<TankBelegAkte anfrage={{ ...maSicht(tx), beleg: { ...maSicht(tx).beleg, status: "fehlt" } }} />)).toBe("");
  });
});

describe("AN — le montant qui compte est celui du non-couvert", () => {
  it("38 € sur 40 € libérés (MA : 30) → Beleg 38, écart −2, korrektur +8, le MA est prévenu", async () => {
    AN();
    const { tx } = await eingereicht(30);
    await ersetzen(tx, "38,00");
    const b = S().belege.find((x) => x.transaktionId === tx.id);
    expect(b).toMatchObject({ belegBetrag: 38, verbuchtDifferenz: -2, dateien: [expect.stringMatching(/^ksv-/)], status: "eingereicht" });
    expect(b.ersetzteDateien.map((x) => x.dateiId)).toEqual(["d-alt"]);
    expect(saldo()).toBe(-2);
    const k = S().bewegungen.filter((x) => x.grund === "korrektur");
    expect(k.map((x) => [x.betrag, x.refId])).toEqual([[8, b.id]]);
    expect(k[0].notiz).not.toMatch(/\d/);   // aucun montant dans la note (notiz n'est pas masquée à l'Einsatzleitung)
    expect((await beimMa()).map((n) => n.typ)).toContain("tankbeleg_korrektur");
  });
  it("le même montant que le non-couvert : écart 0 ; plus bas : seule la nouvelle dette", async () => {
    AN();
    const { tx } = await eingereicht(30);
    await ersetzen(tx, 40);
    expect(saldo()).toBe(0);
    await ersetzen(tx, 20);
    expect(saldo()).toBe(-20);
  });
  it("écran du MA : le reste non couvert se lit (Beleg 25 → 15 € à nachreichen ; case fehlt → 40 €)", async () => {
    AN();
    const { tx } = await eingereicht(30);
    await ersetzen(tx, 25);
    const html = renderToStaticMarkup(<OffenOhneBeleg anfrage={maSicht(tx)} />);
    expect(html).toContain("Noch ohne Tankbeleg");
    expect(html).toContain('data-offen="15"');
    expect(html).toContain("weiteren Beleg nachreichen");
    expect(renderToStaticMarkup(<TankBelegAkte anfrage={maSicht(tx)} />)).toContain("Noch ohne Tankbeleg");
    const fehlt = { ...maSicht(tx), beleg: { ...maSicht(tx).beleg, status: "fehlt", belegBetrag: null } };
    expect(renderToStaticMarkup(<OffenOhneBeleg anfrage={fehlt} />)).toContain('data-offen="40"');
    const geprueft = { ...maSicht(tx), beleg: { ...maSicht(tx).beleg, status: "geprueft" } };
    expect(renderToStaticMarkup(<OffenOhneBeleg anfrage={geprueft} />)).toBe("");   // après la Prüfung : la règle de la dette, inchangée
  });
  it("garde de paie : la dette est déjà dans un Lohnabzug → refus AVANT fichier et protocole, rien ne change", async () => {
    AN();
    const { tx } = await eingereicht(30);
    MEM[FUELREQ_KEY] = { ...S(), lohnabzuege: [{ id: "lz-1", maId: MA.id, status: "vorgeschlagen", betrag: 10, vorgeschlagenAm: new Date(Date.now() + 1000).toISOString() }] };
    const vor = JSON.stringify(S());
    await expect(ersetzen(tx, 38)).rejects.toThrow(/Lohnabzug/);
    expect(rpc).not.toHaveBeenCalled();
    expect(JSON.stringify(S())).toBe(vor);
  });
});

describe("nichtGedeckt — pure", () => {
  it("hors le Beleg remplacé, les Belege d'autres transactions de la même Anfrage couvrent", () => {
    const S0 = { anfragen: [{ id: "a", betragFreigegeben: 50 }], transaktionen: [{ id: "t1", anfrageId: "a" }, { id: "t2", anfrageId: "a" }],
      belege: [{ id: "b1", transaktionId: "t1", status: "geprueft", belegBetrag: 20, betragAusgezahlt: 50 }, { id: "b2", transaktionId: "t2", status: "eingereicht", belegBetrag: 10 }] };
    expect(T.nichtGedeckt(S0, S0.transaktionen[1], { ohneBelegId: "b2" })).toBe(30);
    expect(T.nichtGedeckt(S0, S0.transaktionen[0], { ohneBelegId: "b1" })).toBe(40);
  });
});
