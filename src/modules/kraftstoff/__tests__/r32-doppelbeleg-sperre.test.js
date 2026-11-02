// ============================================================
//  27.10.2026 — ORDRE DU INHABER (R3.2) : « Dans le Kraftstoff il doit y
//  avoir un contrôle de Doppel-Tankbeleg… on ne doit pas envoyer un même
//  Tankbeleg deux fois. »
//
//  Mesuré avant : le module CONSTATAIT les doublons (doppelbeleg.js,
//  règle 15 : alerte, jamais blocage) et laissait passer l'envoi. Le même
//  ticket, photographié deux fois sous deux transactions, se payait deux
//  fois. La porte refuse désormais à chaque chemin d'envoi — app du
//  salarié, Postfach (Dispo / LN), Nachreichen — et seul le Kraftstoff-
//  Manager libère, avec motif, un vrai second Beleg.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { saveFile } from "../../../lib/files.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { einreichDoppel, doppelSperrText } from "../doppelbeleg.js";
import { darfDoppelbelegFreigeben, DOPPELBELEG_RECHT, ocrFelderAusText } from "../logic.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BILD = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const ANDERS = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const KF = { rolle: "kraftstoff", bearbeiter: "Kraftstoff" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

const datei = async (id, data = BILD) => { await saveFile(id, { name: id + ".png", type: "image/png", data }); return id; };
const fuel = async () => (await sGet(FUELREQ_KEY, null)) || {};

async function transaktion() {
  const a = await kraftstoffRepository.einreichen({ maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", betragVorschlag: 50 });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
  return (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen.find((y) => y.id === a.id).transaktion;
}

const ticket = (x = {}) => ({ datum: "2026-10-20", station: "Shell Speyer", betrag: 62.4, menge: 35.2, ticketNr: "R-1", unsicher: [], ...x });

async function abgewiesen(p) {
  try { await p; } catch (e) { return e; }
  throw new Error("nicht abgewiesen");
}

describe("die Regel des « Gleichen » — nur das Sichere", () => {
  it("gleiche Datei, gleiche Ticketnummer, gleicher Einkauf (OCR-Rundung), gleicher Kilometerstand", () => {
    const alt = { id: "b1", dateienSha256: ["aa"], ocrTickets: [ticket()], kmStand: 12000, belegBetrag: 62.4 };
    expect(einreichDoppel({ id: "k", dateienSha256: ["AA"] }, [alt]).rang).toBe("datei");
    expect(einreichDoppel({ id: "k", ocrTickets: [ticket({ datum: "2026-10-21" })] }, [alt]).rang).toBe("ticket");
    expect(einreichDoppel({ id: "k", ocrTickets: [ticket({ ticketNr: null, betrag: 62.41, menge: 35.19 })] }, [alt]).rang).toBe("einkauf");
    expect(einreichDoppel({ id: "k", kmStand: "12000", belegBetrag: 62.4 }, [alt]).rang).toBe("kmstand");
  });

  it("was nur ähnlich ist, bleibt durchlässig", () => {
    const alt = { id: "b1", ocrTickets: [ticket({ ticketNr: null, uhrzeit: "08:12" })], belegBetrag: 62.4 };
    expect(einreichDoppel({ id: "k", ocrTickets: [ticket({ ticketNr: null, uhrzeit: "17:40" })] }, [alt]), "zwei Tankungen, zwei Uhrzeiten").toBeNull();
    expect(einreichDoppel({ id: "k", ocrTickets: [ticket({ ticketNr: null, betrag: 62.6 })] }, [alt]), "jenseits der Rundung").toBeNull();
    expect(einreichDoppel({ id: "k", ocrTickets: [ticket({ ticketNr: null, unsicher: ["station"] })] }, [alt]), "ungelesen zählt nicht").toBeNull();
    expect(einreichDoppel({ id: "k", dateienSha256: ["aa"] }, [{ id: "b1", dateienSha256: ["aa"], geloescht: true }]), "Papierkorb").toBeNull();
    expect(einreichDoppel({ id: "b1", dateienSha256: ["aa"] }, [{ id: "b1", dateienSha256: ["aa"] }]), "er selbst").toBeNull();
  });

  it("die OCR liest die Uhrzeit des Tickets", () => {
    expect(ocrFelderAusText("SHELL\n20.10.2026 08:12\nSumme 62,40 EUR").uhrzeit).toBe("08:12");
  });

  it("der Satz des Refus — wann, von wem, warum", () => {
    expect(doppelSperrText({ rang: "datei", grund: "gleiche Datei" }, { wer: "Anna Muster", am: "2026-11-04T09:00:00.000Z" }))
      .toBe("Dieser Tankbeleg wurde bereits am 04.11.2026 von Anna Muster eingereicht (gleiche Datei). Ist es ein zweiter, echter Beleg, gibt ihn der Kraftstoff-Manager mit Grund frei.");
  });

  it("das Recht hat einen Namen, und der Kraftstoff-Manager hält es", () => {
    expect(DOPPELBELEG_RECHT).toBe("kraftstoff.doppelbeleg_freigeben");
    expect(darfDoppelbelegFreigeben("kraftstoff")).toBe(true);
    expect(darfDoppelbelegFreigeben("disposition")).toBe(false);
    expect(darfDoppelbelegFreigeben("mitarbeiter")).toBe(false);
  });
});

describe("Weg ① — die App des Mitarbeiters (belegEinreichen)", () => {
  it("dieselbe Datei unter zweiter Transaktion : abgewiesen, gesagt, einmal gemerkt", async () => {
    const t1 = await transaktion(); const t2 = await transaktion();
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t1.id, dateiId: await datei("f-1"), belegBetrag: 50 });
    const f2 = await datei("f-2");
    const e = await abgewiesen(kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t2.id, dateiId: f2, belegBetrag: 50 }));
    expect(e.code).toBe("DOPPELBELEG");
    expect(e.message).toMatch(/^Dieser Tankbeleg wurde bereits am \d\d\.\d\d\.\d{4} von Anna Muster eingereicht \(gleiche Datei\)\./);
    await abgewiesen(kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t2.id, dateiId: f2, belegBetrag: 50 }));
    const S = await fuel();
    expect(S.belege.filter((b) => b.transaktionId === t2.id && b.status !== "fehlt"), "nur die leere Beleg-Kachel").toHaveLength(0);
    expect(S.doppelVersuche, "zwei Versuche, eine Spur").toHaveLength(1);
    expect(S.doppelVersuche[0]).toMatchObject({ status: "offen", weg: "app", rang: "datei", transaktionId: t2.id });
    const glocken = (await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" })).filter((n) => n.typ === "tankbeleg_doppelt");
    expect(glocken).toHaveLength(1);
    expect(S.belege.find((b) => b.transaktionId === t1.id).dateienSha256).toHaveLength(1);
  });

  it("gleiches Ticket (gleiche Nummer, gleiche Tankstelle) mit anderer Datei : abgewiesen", async () => {
    const t1 = await transaktion(); const t2 = await transaktion();
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t1.id, dateiId: await datei("f-1"), belegBetrag: 62.4, ocrTickets: [ticket()] });
    const e = await abgewiesen(kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t2.id,
      dateiId: await datei("f-2", ANDERS), belegBetrag: 62.4, ocrTickets: [ticket()] }));
    expect(e.code).toBe("DOPPELBELEG");
    expect(e.message).toContain("gleiche Ticketnummer an derselben Tankstelle");
  });

  it("ein anderer Beleg geht durch", async () => {
    const t1 = await transaktion(); const t2 = await transaktion();
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t1.id, dateiId: await datei("f-1"), belegBetrag: 50 });
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t2.id, dateiId: await datei("f-2", ANDERS), belegBetrag: 50 });
    expect((await fuel()).belege.filter((b) => !b.geloescht && b.status === "eingereicht")).toHaveLength(2);
  });

  it("Doppelklick / Offline-Warteschlange : dasselbe Senden ein zweites Mal gibt den Beleg zurück", async () => {
    const t1 = await transaktion();
    const f = await datei("f-1");
    const a = await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t1.id, dateiId: f, belegBetrag: 40, clientRequestId: "ruf-1" });
    const b = await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t1.id, dateiId: f, belegBetrag: 40, clientRequestId: "ruf-1" });
    expect(b.schon).toBe(true);
    expect(b.beleg.id).toBe(a.beleg.id);
    expect((await kraftstoffRepository.uebersicht(ANNA.id)).saldo, "die Differenz einmal").toBe(-10);
    await expect(kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t1.id, dateiId: f, belegBetrag: 40, clientRequestId: "ruf-2" }))
      .rejects.toThrow("Tankbeleg bereits eingereicht");
  });
});

describe("der Kraftstoff-Manager gibt einen echten zweiten Beleg frei", () => {
  async function abgewiesenerVersuch() {
    const t1 = await transaktion(); const t2 = await transaktion();
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t1.id, dateiId: await datei("f-1"), belegBetrag: 50 });
    const e = await abgewiesen(kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t2.id, dateiId: await datei("f-2"), belegBetrag: 50 }));
    return { t1, t2, e };
  }

  it("ohne Recht oder ohne Grund : nein", async () => {
    const { e } = await abgewiesenerVersuch();
    await expect(kraftstoffRepository.doppelbelegFreigeben({ versuchId: e.versuchId, grund: "x", rolle: "disposition" }))
      .rejects.toThrow("kraftstoff.doppelbeleg_freigeben");
    await expect(kraftstoffRepository.doppelbelegFreigeben({ versuchId: e.versuchId, grund: " ", ...KF }))
      .rejects.toThrow("Grund");
  });

  it("mit Grund : der nächste Versuch geht durch, einmal — die Freigabe ist verbraucht", async () => {
    const { t2, e } = await abgewiesenerVersuch();
    expect((await kraftstoffRepository.doppelVersuche()).map((v) => v.id)).toEqual([e.versuchId]);
    await kraftstoffRepository.doppelbelegFreigeben({ versuchId: e.versuchId, grund: "zwei Tankungen, gleicher Ausdruck", ...KF });
    expect((await kraftstoffRepository.doppelVersuche()).map((v) => [v.id, v.wartet]), "die Freigabe wartet sichtbar auf den zweiten Beleg").toEqual([[e.versuchId, true]]);
    const ma = (await notificationsRepository.list({ art: "ma", id: ANNA.id })).filter((n) => n.typ === "tankbeleg_doppelt_freigegeben");
    expect(ma).toHaveLength(1);
    const r = await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t2.id, dateiId: await datei("f-3"), belegBetrag: 50 });
    const S = await fuel();
    const f = S.doppelFreigaben.find((x) => x.versuchId === e.versuchId);
    expect(f, "die Transaktion nennt den Absender — die W4-Regel lässt ihn nur SEINE Freigabe verbrauchen").toMatchObject({ grund: "zwei Tankungen, gleicher Ausdruck", verbrauchtVon: r.beleg.id, transaktionId: t2.id });
    expect(r.beleg.doppelFreigabeId).toBe(f.id);
    expect(await kraftstoffRepository.doppelVersuche(), "verbraucht : nichts mehr zu entscheiden").toHaveLength(0);
    await expect(kraftstoffRepository.doppelVersuchVerwerfen({ versuchId: e.versuchId, grund: "zu spät", ...KF })).rejects.toThrow(/verbraucht/);
    expect(S.doppelVersuche[0].status).toBe("freigegeben");
  });

  it("Freigabe zurückgenommen, bevor der zweite Beleg kommt : die Sperre gilt wieder", async () => {
    const { t2, e } = await abgewiesenerVersuch();
    await kraftstoffRepository.doppelbelegFreigeben({ versuchId: e.versuchId, grund: "zwei Tankungen", ...KF });
    await kraftstoffRepository.doppelVersuchVerwerfen({ versuchId: e.versuchId, grund: "doch dasselbe Foto", ...KF });
    const S = await fuel();
    expect(S.doppelFreigaben.filter((f) => f.versuchId === e.versuchId), "die Freigabe ist weg").toEqual([]);
    expect(S.doppelVersuche.find((v) => v.id === e.versuchId)).toMatchObject({ status: "verworfen", grund: "doch dasselbe Foto" });
    expect(await kraftstoffRepository.doppelVersuche()).toHaveLength(0);
    const e2 = await abgewiesen(kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t2.id, dateiId: await datei("f-5"), belegBetrag: 50 }));
    expect(e2.code).toBe("DOPPELBELEG");
  });

  it("verworfen : der Versuch verschwindet aus der Liste, die Sperre bleibt", async () => {
    const { t2, e } = await abgewiesenerVersuch();
    await expect(kraftstoffRepository.doppelVersuchVerwerfen({ versuchId: e.versuchId, ...KF }), "ohne Grund kein Verwerfen").rejects.toThrow(/Grund/);
    await kraftstoffRepository.doppelVersuchVerwerfen({ versuchId: e.versuchId, grund: "gleiches Foto", ...KF });
    await expect(kraftstoffRepository.doppelVersuchVerwerfen({ versuchId: e.versuchId, grund: "zweiter Klick", ...KF }), "der zweite Klick").rejects.toThrow(/bereits entschieden/);
    expect(await kraftstoffRepository.doppelVersuche()).toHaveLength(0);
    const e2 = await abgewiesen(kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t2.id, dateiId: await datei("f-4"), belegBetrag: 50 }));
    expect(e2.code).toBe("DOPPELBELEG");
    expect(e2.versuchId, "ein neuer Versuch, nicht der verworfene").not.toBe(e.versuchId);
  });
});

describe("Weg ② — das Baustellen-Postfach (Dispo, LN)", () => {
  it("derselbe Beleg, schon von der App eingereicht : abgewiesen ; mit Recht und Grund sofort freigegeben", async () => {
    const t1 = await transaktion();
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t1.id, dateiId: await datei("f-1"), belegBetrag: 50 });
    const p = await datei("p-1");
    const e = await abgewiesen(kraftstoffRepository.tankbelegDirektAnlegen({ dateiId: p, belegBetrag: 50, akteur: "Dispo", von: "2026-10-20", bis: "2026-10-20" }));
    expect(e.code).toBe("DOPPELBELEG");
    expect(e.message).toContain("von Anna Muster");
    await expect(kraftstoffRepository.tankbelegDirektAnlegen({ dateiId: p, belegBetrag: 50, akteur: "Dispo", von: "2026-10-20", bis: "2026-10-20",
      doppelFreigabe: { grund: "x" }, rolle: "disposition" })).rejects.toThrow("kraftstoff.doppelbeleg_freigeben");
    const { beleg } = await kraftstoffRepository.tankbelegDirektAnlegen({ dateiId: p, belegBetrag: 50, akteur: "Kraftstoff", von: "2026-10-20", bis: "2026-10-20",
      doppelFreigabe: { grund: "Firmenkarte, eigener Beleg" }, rolle: "kraftstoff" });
    const f = (await fuel()).doppelFreigaben.find((x) => x.id === beleg.doppelFreigabeId);
    expect(f).toMatchObject({ grund: "Firmenkarte, eigener Beleg", verbrauchtVon: beleg.id, gegenBelegId: expect.any(String) });
    expect((await fuel()).doppelVersuche[0], "der Refus davor ist mit entschieden").toMatchObject({ status: "freigegeben", freigabeId: f.id });
    expect(await kraftstoffRepository.doppelVersuche()).toHaveLength(0);
  });

  it("zweimal dieselbe Datei aus dem Postfach, je ein neuer dateiId : der zweite wird abgewiesen", async () => {
    await kraftstoffRepository.tankbelegDirektAnlegen({ dateiId: await datei("p-1"), belegBetrag: 30, akteur: "LN Muster", von: "2026-10-20", bis: "2026-10-20", clientRequestId: "a" });
    const e = await abgewiesen(kraftstoffRepository.tankbelegDirektAnlegen({ dateiId: await datei("p-2"), belegBetrag: 30, akteur: "LN Muster", von: "2026-10-20", bis: "2026-10-20", clientRequestId: "b" }));
    expect(e.message).toContain("von LN Muster");
    expect((await fuel()).doppelVersuche[0]).toMatchObject({ weg: "postfach", schluessel: expect.stringMatching(/^sha:/) });
  });
});

describe("Weg ③ — Nachreichen (belegErgaenzen)", () => {
  it("eine Seite, die ein anderer Beleg schon trägt : abgewiesen", async () => {
    const t1 = await transaktion(); const t2 = await transaktion();
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t1.id, dateiId: await datei("f-1"), belegBetrag: 50 });
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t2.id, dateiId: await datei("f-2", ANDERS), belegBetrag: 20 });
    const e = await abgewiesen(kraftstoffRepository.belegErgaenzen({ transaktionId: t2.id, dateiId: await datei("f-3"), belegBetrag: 30 }, "Anna"));
    expect(e.code).toBe("DOPPELBELEG");
    expect((await fuel()).doppelVersuche[0].weg).toBe("nachreichen");
  });

  it("dieselbe Seite ein zweites Mal an denselben Beleg : abgewiesen ; eine neue Seite geht", async () => {
    const t1 = await transaktion();
    await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: t1.id, dateiId: await datei("f-1"), belegBetrag: 30 });
    const e = await abgewiesen(kraftstoffRepository.belegErgaenzen({ transaktionId: t1.id, dateiId: await datei("f-1b"), belegBetrag: 30 }, "Anna"));
    expect(e.code).toBe("DOPPELBELEG");
    const r = await kraftstoffRepository.belegErgaenzen({ transaktionId: t1.id, dateiId: await datei("f-2", ANDERS), belegBetrag: 20 }, "Anna");
    expect(r.beleg.dateienSha256).toHaveLength(2);
  });
});

describe("die Tabelle sieht keinen abgewiesenen Beleg", () => {
  it("die Fassade fragt erst die KV-Tür, dann (Doppelschreiben) die RPC — nie für ein Wiederholen", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/kraftstoff/repository.js"), "utf8");
    const i = src.indexOf("async belegEinreichen(args) { const r = await kv.belegEinreichen(args);");
    expect(i).toBeGreaterThan(0);
    expect(src.slice(i, i + 400)).toMatch(/if \(dualSchreiben\(\) && !\(r && r\.schon\)\)/);
  });
});
