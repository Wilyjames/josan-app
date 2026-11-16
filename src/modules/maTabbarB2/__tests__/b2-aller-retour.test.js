// ============================================================
//  08.11.2026 · LAUF 4 · B2 — BANC ALLER-RETOUR des lignes de la carte
//  (coord/uebergabe @ bd0a44f7cc, cmp/INTERACTIONS.md) déjà BRANCHÉES :
//   AU-02 « Gelesen & verstanden »   MA écrit  → Dispo lit (compteur +1)
//   AU-03 retrait de la confirmation  MA écrit  → Dispo lit (compteur −1, Grund obligatoire)
//   AU-04 Aushang modifié             Dispo écrit → MA lit (« erneut lesen »)
//   CH-05 Sakra-Kanal                 LN écrit  → Sakra lit, Sakra répond → LN lit
//   LN-08 LN papier                   MA écrit  → LN-Management lit (même dépôt que LN-02)
//   NO-04 pastilles de la barre      Dispo/Tank écrit → la pastille MA monte ; MA agit → elle redescend
//         (juges réels de TabBadges.jsx ; le compte « dispo » est encore calculé en ligne
//          dans App.jsx L19622 : il sortira avec le jeton, pas avant)
//  Aucune présentation ici : seulement les dépôts et les juges que l'écran
//  de la maquette lira. Une seule source par geste (DOUBLON AU-01 : state:anschlaege).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { anschlaegeRepository, LESUNGEN_KEY, ANSCHLAEGE_KEY } from "../../anschlaege/repository.js";
import { lesungenBilanz, ungeleseneAnzahl, alleAnschlaege } from "../../anschlaege/logic.js";
import { kanalRepository } from "../../ln/kanalRepository.js";
import { kanalSichtFuerLeser } from "../../ln/kanal.js";
import { lnRepository, LN_KEY } from "../../ln/repository.js";
import { teamUngelesenSumme } from "../../maHeute/logic.js";
import { tankUebersicht } from "../../kraftstoff/tankHeld.js";

const DISPO = { von: "Silke Arndt", vonRolle: "material" };
const MA = "p-ayse";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: DISPO.von, rolle: DISPO.vonRolle });
});

async function aushang() {
  const r = await anschlaegeRepository.erstellen({ titel: "Sicherheitsunterweisung Winterbetrieb",
    text: "Streugut vor Schichtbeginn prüfen.", zielgruppe: "alle", gueltigBis: "2099-12-31", ...DISPO });
  return r.anschlag;
}
const lesungen = () => sGet(LESUNGEN_KEY, {});
const aktuell = async (id) => alleAnschlaege(await sGet(ANSCHLAEGE_KEY, { items: [] })).find((a) => a.id === id);

describe("AU-02 · MA « Gelesen & verstanden » → compteur Dispo", () => {
  it("le compteur x / N de la Dispo monte de 1, et l'Aushang n'est plus à confirmer chez le MA", async () => {
    const a = await aushang();
    expect(lesungenBilanz(await lesungen(), a.id, 3, a).gelesen).toBe(0);
    expect(ungeleseneAnzahl([a], await lesungen(), MA)).toBe(1);

    await anschlaegeRepository.alsGelesen({ id: a.id, leserId: MA, wann: new Date(Date.now() + 1000).toISOString() });

    expect(lesungenBilanz(await lesungen(), a.id, 3, a)).toMatchObject({ gelesen: 1, gesamt: 3 });
    expect(ungeleseneAnzahl([a], await lesungen(), MA)).toBe(0);
  });
});

describe("AU-03 · MA retire sa confirmation (avec Grund) → compteur Dispo", () => {
  it("sans Grund : refusé, rien ne bouge", async () => {
    const a = await aushang();
    await anschlaegeRepository.alsGelesen({ id: a.id, leserId: MA, wann: new Date(Date.now() + 1000).toISOString() });
    await expect(anschlaegeRepository.lesungZuruecknehmen({ id: a.id, leserId: MA, grund: "  ", von: "Ayse", vonRolle: "ma" }))
      .rejects.toThrow(/Begründung/);
    expect(lesungenBilanz(await lesungen(), a.id, 3, a).gelesen).toBe(1);
  });

  it("avec Grund : compteur −1, l'Aushang redevient à confirmer chez lui", async () => {
    const a = await aushang();
    await anschlaegeRepository.alsGelesen({ id: a.id, leserId: MA, wann: new Date(Date.now() + 1000).toISOString() });
    await anschlaegeRepository.lesungZuruecknehmen({ id: a.id, leserId: MA, grund: "Versehentlich bestätigt", von: "Ayse", vonRolle: "ma" });
    expect(lesungenBilanz(await lesungen(), a.id, 3, a).gelesen).toBe(0);
    expect(ungeleseneAnzahl([a], await lesungen(), MA)).toBe(1);
  });
});

describe("AU-04 · Dispo modifie l'Aushang → MA « erneut lesen »", () => {
  it("la confirmation tombe (veraltet), le MA le revoit à confirmer, puis le reconfirme", async () => {
    const a = await aushang();
    // lu AVANT la modification (une signature datée après l'édition resterait valide)
    await anschlaegeRepository.alsGelesen({ id: a.id, leserId: MA, wann: new Date(Date.now() - 60000).toISOString() });
    await anschlaegeRepository.aendern({ id: a.id, text: "Streugut UND Schneeketten prüfen.", ...DISPO, grund: "Ergänzung" });
    const neu = await aktuell(a.id);

    expect(lesungenBilanz(await lesungen(), a.id, 3, neu)).toMatchObject({ gelesen: 0, veraltet: 1 });
    expect(ungeleseneAnzahl([neu], await lesungen(), MA)).toBe(1);

    await anschlaegeRepository.alsGelesen({ id: a.id, leserId: MA, wann: new Date(Date.now() + 60000).toISOString() });
    expect(ungeleseneAnzahl([neu], await lesungen(), MA)).toBe(0);
    expect(lesungenBilanz(await lesungen(), a.id, 3, neu).gelesen).toBe(1);
  });
});

describe("CH-05 · Sakra-Kanal : LN écrit → Sakra lit ; Sakra répond → LN lit", () => {
  const LN = { vonName: "Lena Brandt", vonRolle: "lnb", vonId: "d-lena" };
  const SAKRA = { michId: "p-ben", michName: "Ben Kraus" };

  it("aller : le message du LN-Management arrive chez le Sakra et compte comme non lu", async () => {
    await kanalRepository.senden({ text: "Bitte LN der KW 45 bis Freitag.", ...LN });
    const sicht = kanalSichtFuerLeser(await kanalRepository.list(), SAKRA);
    expect(sicht.nachrichten.map((m) => m.text)).toContain("Bitte LN der KW 45 bis Freitag.");
    expect(sicht.bilanz.ungelesen).toBeGreaterThanOrEqual(1);
  });

  it("retour : la réponse du Sakra est lue côté LN-Management", async () => {
    await kanalRepository.senden({ text: "Bitte LN der KW 45 bis Freitag.", ...LN });
    await kanalRepository.senden({ text: "Kommt morgen.", vonName: SAKRA.michName, vonRolle: "sakra", vonId: SAKRA.michId });
    const sichtLn = kanalSichtFuerLeser(await kanalRepository.list(), { michId: LN.vonId, michName: LN.vonName });
    expect(sichtLn.nachrichten.map((m) => m.text)).toEqual(expect.arrayContaining(["Bitte LN der KW 45 bis Freitag.", "Kommt morgen."]));
  });

  it("un message adressé à un autre Sakra ne lui parvient pas", async () => {
    await kanalRepository.senden({ text: "Nur für Mia.", ...LN, an: { id: "p-mia", name: "Mia Sommer" } });
    const sicht = kanalSichtFuerLeser(await kanalRepository.list(), SAKRA);
    expect(sicht.nachrichten.map((m) => m.text)).not.toContain("Nur für Mia.");
  });
});

describe("LN-08 · LN papier téléversé → même dépôt que LN-02", () => {
  it("le PDF signé sur papier arrive dans state:ln, lisible par le LN-Management", async () => {
    setDemo(true);
    const key = "13.07-19.07.26|0|0";
    await lnRepository.einreichen({ key, fileId: "f-papier", fname: "LN_unterschrieben.pdf", wer: "Ben Kraus", quelle: "b" });
    const ln = await sGet(LN_KEY, {});
    expect(ln[key]).toMatchObject({ st: "hochgeladen" });
    expect(JSON.stringify(ln[key])).toContain("f-papier");
    expect(await lnRepository.list()).toHaveProperty([key]);
  });
});

describe("NO-04 · pastilles de la barre du bas", () => {
  it("Team : un message Dispo non lu, un chat de Baustelle et un fil d'Abteilung s'additionnent ; tout lu → 0", () => {
    expect(teamUngelesenSumme({ dispo: 1, schichten: { "k-bs014": 2 }, abteilungen: [{ ungelesen: 4 }] })).toBe(7);
    expect(teamUngelesenSumme({ dispo: 0, schichten: { "k-bs014": 0 }, abteilungen: [{ ungelesen: 0 }] })).toBe(0);
    expect(teamUngelesenSumme({ dispo: "x", schichten: { a: null }, abteilungen: [null] })).toBe(0);
  });

  it("Tank : le Tank-Manager verse (Beleg « fehlt ») → pastille 1 ; le MA dépose le Beleg → 0", () => {
    const jetzt = new Date("2026-11-09T10:00:00Z");
    const anfrage = { id: "t1", status: "angenommen", datum: "2026-11-02",
      transaktion: { betrag: 40 }, beleg: { status: "fehlt" } };
    expect(tankUebersicht({ anfragen: [anfrage], jetzt }).fehlt).toHaveLength(1);
    const mitBeleg = { ...anfrage, beleg: { status: "eingereicht", fileId: "f-beleg" } };
    expect(tankUebersicht({ anfragen: [mitBeleg], jetzt }).fehlt).toHaveLength(0);
  });

  it("Tank : un versement à 0,00 € ne demande aucun Beleg (pas de pastille)", () => {
    const jetzt = new Date("2026-11-09T10:00:00Z");
    const null0 = { id: "t2", datum: "2026-11-02", transaktion: { betrag: 0 }, beleg: { status: "fehlt" } };
    expect(tankUebersicht({ anfragen: [null0], jetzt }).fehlt).toHaveLength(0);
  });
});
