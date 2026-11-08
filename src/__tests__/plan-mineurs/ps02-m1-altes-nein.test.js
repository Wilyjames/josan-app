// ============================================================
//  07.11.2026 · PLAN-MINEURS — m1 de PS-02 (C.aud-plan, verdict df9d19278) :
//  un refus ANCIEN, écrit sans empreinte (avant 6c2173313), restait un refus
//  même quand la Dispo changeait la Schicht : la nouvelle proposition ne
//  partait jamais. Le juge est par personne (copie envoyée), et sans copie la
//  date du planificateur (piste de C). ROUGE sur le hotfix ; DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { packWeek, unpackWeek } from "../../lib/woche.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { wochenStatus, wKey } from "../../modules/bestaetigung/logic.js";

const MA1 = "MA-1 Test";
const KOLL = "Kollege Test";
const TAG = "09.11-15.11.26";
const AM = "2026-11-06T16:30:00.000Z";
const NEIN = "2026-11-06T16:40:00.000Z";
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const z = (name) => ({ perDay: Array(7).fill(null).map((_, d) => (d === 1 ? { funktion: "SAS", gemeldet: name, abgerechnet: "", auto: "" } : leer())) });
const woche = () => unpackWeek(packWeek({ tag: TAG, monday: "2026-11-08T23:00:00.000Z", blocks: [{
  addr: "Musterweg 1", rechnr: "", titles: Array(7).fill("Baustelle Muster"),
  days: Array(7).fill(null).map((_, d) => ({ sid: `s${d}`, uhrzeit: d === 1 ? "06:00-14:00" : "", stand: { am: "2026-11-05T09:00:00.000Z", von: "EL" } })),
  pers: [z(KOLL), z(MA1)], mat: [] }] }));
//  le refus ancien : ni `v` ni `snap`
const conf2 = { [wKey(TAG, MA1)]: { ts: NEIN, schichten: { "b0:t1:p1": { st: "abgelehnt", ts: NEIN, grund: "zu früh" } } } };
const st = (w) => (wochenStatus(w, {}, conf2).get(`${TAG}_0_1_1`) || {}).st;
const mitKopie = () => kopieStempeln(woche(), [MA1, KOLL], AM);

describe("m1 PS-02 : un refus ancien sans empreinte cède à une nouvelle proposition", () => {
  it("rien n'a changé pour lui (même si le collègue change) : il reste « abgelehnt »", () => {
    const w = mitKopie(); w.blocks[0].pers[0].perDay[1].funktion = "BÜP";
    w.blocks[0].days[1].stand = { am: "2026-11-06T17:00:00.000Z", von: "EL" };
    expect(st(w)).toBe("abgelehnt");
  });
  it("la Dispo déplace SA Schicht (09:00-17:00) : « offen », pour que Plan senden la lui repropose", () => {
    const w = mitKopie(); w.blocks[0].days[1].uhrzeit = "09:00-17:00";
    expect(st(w)).toBe("offen");
  });
  it("une copie lui a été renvoyée APRÈS son refus : « offen » (de son côté aussi)", () => {
    const w = kopieStempeln(woche(), [MA1], "2026-11-06T17:10:00.000Z");
    expect(st(w)).toBe("offen");
  });
  it("transition (aucune copie) : la date du planificateur postérieure au refus → « offen » ; antérieure → refus", () => {
    const w = woche(); w.blocks[0].days[1].stand = { am: "2026-11-06T17:00:00.000Z", von: "EL" };
    expect(st(w)).toBe("offen");
    expect(st(woche())).toBe("abgelehnt");
  });
});
