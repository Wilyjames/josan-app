// ============================================================
//  Bloc 7 (mission 48) — le cycle de contrôle de la présence réelle :
//  les six statuts suggérés, la décision de l'Einsatzleiter (tracée),
//  et la survie aux cascades de suppression.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { kontrolleRepository, kontrollStatus, kontrollKey, KONTROLLE_KEY, KONTROLL_STATUS } from "../kontrolle.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../../../lib/baustelleCascade.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur(null); });

const person = (extra = {}) => ({
  id: "T_0_2_0", pi: 0, name: "Anna", funktion: "100 SI",
  geplant: { von: "07:00", bis: "15:00" }, ersatz: false,
  gemeldet: "Anna", abgerechnet: null, anwesend: null, real: null,
  nichtDurchgefuehrt: false, ...extra,
});
const gruppe = (personen) => ({ bi: 0, tag: 2, baustelle: "Speyer Bf", personen });

describe("kontrollStatus — les six états suggérés, dérivés des faits", () => {
  it("rien signalé → noch nicht gemeldet", () => {
    expect(kontrollStatus(gruppe([person()]))).toBe("noch nicht gemeldet");
  });
  it("présence signalée sans écart → vom SAKRA gemeldet", () => {
    expect(kontrollStatus(gruppe([person({ anwesend: "anwesend" })]))).toBe("vom SAKRA gemeldet");
  });
  it("absence / Ersatz / horaires réels divergents → Abweichung gemeldet", () => {
    expect(kontrollStatus(gruppe([person({ anwesend: "abwesend" })]))).toBe("Abweichung gemeldet");
    expect(kontrollStatus(gruppe([person({ anwesend: "anwesend", ersatz: true, abgerechnet: "Ben" })]))).toBe("Abweichung gemeldet");
    expect(kontrollStatus(gruppe([person({ real: { von: "07:30", bis: "15:00", st: "ok" } })]))).toBe("Abweichung gemeldet");
  });
  it("une Klärung ouverte prime → in Klärung", () => {
    expect(kontrollStatus(gruppe([person({ anwesend: "abwesend" })]),
      { klaerungen: [{ status: "offen" }] })).toBe("in Klärung");
  });
  it("la décision de l'Einsatzleiter prime sur tout", () => {
    const g = gruppe([person({ anwesend: "abwesend" })]);
    expect(kontrollStatus(g, { klaerungen: [{ status: "offen" }], elk: { status: "bestaetigt" } }))
      .toBe("vom Einsatzleiter bestätigt");
    expect(kontrollStatus(g, { elk: { status: "abgeschlossen" } })).toBe("abgeschlossen");
  });
  it("les six états existent, dans l'ordre du cycle", () => {
    expect(KONTROLL_STATUS).toEqual(["noch nicht gemeldet", "vom SAKRA gemeldet",
      "Abweichung gemeldet", "in Klärung", "vom Einsatzleiter bestätigt", "abgeschlossen"]);
  });
});

describe("kontrolleRepository — la décision, horodatée et tracée", () => {
  it("bestätigen puis abschließen : entrée écrite + Verlauf ancien→nouveau, acteur, rôle, motif", async () => {
    setVerlaufAkteur({ name: "le propriétaire", rolle: "einsatzleiter" });
    await kontrolleRepository.setzen({ tag: "T", bi: 0, d: 2, status: "bestaetigt",
      wer: "le propriétaire", baustelle: "Speyer Bf" });
    await kontrolleRepository.setzen({ tag: "T", bi: 0, d: 2, status: "abgeschlossen",
      wer: "le propriétaire", bemerkung: "Alles geklärt", baustelle: "Speyer Bf" });
    const S = await sGet(KONTROLLE_KEY, {});
    expect(S[kontrollKey("T", 0, 2)].status).toBe("abgeschlossen");
    expect(S[kontrollKey("T", 0, 2)].ts, "date+heure complètes").toMatch(/^\d{4}-\d{2}-\d{2}T/);
    const v = await verlaufListe("durchfuehrung");
    const ab = v.find((x) => x.aktion === "kontrolle_abgeschlossen");
    expect([ab.vorher, ab.nachher]).toEqual(["bestaetigt", "abgeschlossen"]);
    expect(ab.akteur).toBe("le propriétaire");
    expect(ab.rolle, "le rôle vient de la session").toBe("einsatzleiter");
    expect(ab.grund).toBe("Alles geklärt");
  });

  it("« offen » retire la décision (contrôle rouvert) — tracé aussi", async () => {
    await kontrolleRepository.setzen({ tag: "T", bi: 0, d: 2, status: "bestaetigt", wer: "EL" });
    await kontrolleRepository.setzen({ tag: "T", bi: 0, d: 2, status: "offen", wer: "EL" });
    const S = await sGet(KONTROLLE_KEY, {});
    expect(S[kontrollKey("T", 0, 2)]).toBeUndefined();
    const v = await verlaufListe("durchfuehrung");
    expect(v.find((x) => x.aktion === "kontrolle_offen")).toBeTruthy();
  });
});

describe("cascade Baustelle — la décision de contrôle suit la réindexation", () => {
  const bloc = (titel) => ({ titles: [titel, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
  it("l'entrée du Kasten supprimé part ; celle du bloc suivant est réindexée", async () => {
    const weeks = [{ tag: "KW1", blocks: [bloc("Ziel"), bloc("Nord")] }];
    await sSet(KONTROLLE_KEY, {
      [kontrollKey("KW1", 0, 2)]: { status: "abgeschlossen", wer: "EL", ts: "t" },
      [kontrollKey("KW1", 1, 3)]: { status: "bestaetigt", wer: "EL", ts: "t" },
    });
    await baustelleSidecarsLoeschen(
      baustellenLoeschplan(weeks, { weekTag: "KW1", bi: 0, baustelle: "Ziel" }),
      { wer: "Dispo", grund: "Storno" });
    const S = await sGet(KONTROLLE_KEY, {});
    expect(S[kontrollKey("KW1", 0, 2)], "l'entrée de Ziel est partie").toBeUndefined();
    expect(S[kontrollKey("KW1", 0, 3)], "Nord b1→b0 : la décision SUIT").toEqual({ status: "bestaetigt", wer: "EL", ts: "t" });
  });
});
