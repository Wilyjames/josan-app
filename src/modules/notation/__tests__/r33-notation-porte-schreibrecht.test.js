// ============================================================
//  R33 · Etappe 2 — NOTATION: das Schreibrecht an der PORTE, nicht nur am Schirm.
//
//  Seit dem 24.10.2026 schreiben nur master, chefin und einsatzleiter im
//  Bereich `notation`. Der Schirm (StellungnahmeBereich) zeigt dem Teamleiter
//  nur noch "Nur Lesen" — aber die Porte muss dasselbe sagen. Und das
//  Mitarbeiterkonto (drole "mitarbeiter", kein Profil der Matrix, also von
//  `torWache` nicht beurteilt) darf hier NUR seine eigene Antwort schreiben
//  und die Kaskaden auslösen (Check-in → Pünktlichkeits-Vorschlag).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { notationRepository, NOTATION_KEY } from "../repository.js";

const ALS = {
  einsatzleiter: { name: "Elena", rolle: "Einsatzleiter", drole: "einsatzleiter" },
  teamleiter: { name: "Tim", rolle: "Teamleiter", drole: "teamleiter" },
  mitarbeiter: { name: "Tomasz Nowak", rolle: "mitarbeiter", drole: "mitarbeiter" },
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur(null);
});
afterEach(() => setVerlaufAkteur(null));

// Eine offene Stellungnahme mit Verursacher ma-1, gelegt vom Einsatzleiter.
async function legeStellungnahme() {
  setVerlaufAkteur(ALS.einsatzleiter);
  const st = await notationRepository.stellungnahmeSpeichern({
    betreff: "Verspätung", baustelle: "BS-1", verursacher: ["ma-1"], beschreibung: "zu spät" });
  setVerlaufAkteur(null);
  return st;
}
const zahl = async () => {
  const S = (await sGet(NOTATION_KEY, null)) || {};
  return { ev: (S.bewertungEreignisse || []).length, st: (S.stellungnahmen || []).length };
};

const SCHREIBEN = [
  ["bewertungHinzufuegen", () => notationRepository.bewertungHinzufuegen({ mitarbeiterId: "ma-1", quelle: "manuell", delta: -10 })],
  ["stellungnahmeSpeichern", () => notationRepository.stellungnahmeSpeichern({ betreff: "X", baustelle: "BS-2", verursacher: ["ma-1"] })],
  ["regelnSpeichern", () => notationRepository.regelnSpeichern({ regeln: {}, grund: "test" })],
];

describe("R33 · Notation-Porte — wer schreibt", () => {
  for (const rolle of ["teamleiter", "mitarbeiter"]) {
    for (const [porte, ruf] of SCHREIBEN) {
      it(`${rolle} → ${porte} wird verweigert, nichts geschrieben`, async () => {
        const vor = await zahl();
        setVerlaufAkteur(ALS[rolle]);
        await expect(ruf()).rejects.toThrow(/Keine Berechtigung/);
        setVerlaufAkteur(null);
        expect(await zahl()).toEqual(vor);
      });
    }
  }

  it("mitarbeiter → schuldEntscheiden / stellungnahmeStatus / stellungnahmeLoeschen verweigert", async () => {
    const st = await legeStellungnahme();
    setVerlaufAkteur(ALS.mitarbeiter);
    await expect(notationRepository.schuldEntscheiden({ id: st.id, mitarbeiterId: "ma-1",
      entscheidung: "kein_verschulden", begruendung: "war nicht ich" })).rejects.toThrow(/Keine Berechtigung/);
    await expect(notationRepository.stellungnahmeStatus({ id: st.id, status: "erledigt" }))
      .rejects.toThrow(/Keine Berechtigung/);
    await expect(notationRepository.stellungnahmeLoeschen(st.id, "weg damit"))
      .rejects.toThrow(/Keine Berechtigung/);
    setVerlaufAkteur(null);
    const S = await sGet(NOTATION_KEY, null);
    expect(S.stellungnahmen.find((x) => x.id === st.id).status).toBe("offen");
  });

  it("einsatzleiter darf schreiben", async () => {
    setVerlaufAkteur(ALS.einsatzleiter);
    await notationRepository.bewertungHinzufuegen({ mitarbeiterId: "ma-1", quelle: "manuell", delta: -10 });
    expect((await zahl()).ev).toBe(1);
  });

  it("mitarbeiter darf seine eigene Antwort schreiben (legitimer Weg bleibt offen)", async () => {
    const st = await legeStellungnahme();
    setVerlaufAkteur(ALS.mitarbeiter);
    await notationRepository.stellungnahmeAntworten({ id: st.id, mitarbeiterId: "ma-1",
      text: "Der Bus kam nicht.", wer: "Tomasz Nowak" });
    setVerlaufAkteur(null);
    const S = await sGet(NOTATION_KEY, null);
    expect(S.stellungnahmen.find((x) => x.id === st.id).antworten["ma-1"].text).toBe("Der Bus kam nicht.");
  });

  it("mitarbeiter: Check-in-Kaskade (puenktlichkeitBuchen) bleibt offen", async () => {
    setVerlaufAkteur(ALS.mitarbeiter);
    const v = await notationRepository.puenktlichkeitBuchen({ mitarbeiterId: "ma-1", minutenVerspaetung: 20, refId: "z1" });
    expect(v.status).toBe("vorgeschlagen");
  });
});
