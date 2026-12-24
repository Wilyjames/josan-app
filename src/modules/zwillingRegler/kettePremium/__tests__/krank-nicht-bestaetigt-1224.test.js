// DECISIONS-1223 : une personne krank ne compte plus « bestätigt » (Leitstand et Kette der Stunde, la même règle). Données inventées ; aucune raison ne sort.
import { afterAll, beforeAll, describe, it, expect } from "vitest";
import { istKrank, krankTage, tagVon } from "../krankTage.js";
import { ketteWahrMessen, schichtWeg } from "../wahrheit.js";
import { wocheMessenVoll } from "../../leitstand/kette.js";
import * as W from "../../__tests__/hotfix-kette-1213.welt.js";
import { setBestaetigungsTor, setDurchfuehrung, weekEinsaetze, geplanteSchicht } from "../../../../lib/woche.js";
import { dayDate, isoDay, weekTagFor } from "../../../../lib/dates.js";

const antrag = (o) => ({ id: "a", typ: "krank", status: "genehmigt", name: "Probe Eins", von: "2026-12-15", bis: "2026-12-16", ...o });
const MONTAG = "2026-12-14", TAG = weekTagFor(MONTAG);

describe("krankTage", () => {
  it("seulement une Krankmeldung accordée, jour par jour ; un Urlaub, une demande ouverte ou effacée : rien ; pas lu : null", () => {
    expect(krankTage([antrag({})])).toEqual({ "probe eins|2026-12-15": 1, "probe eins|2026-12-16": 1 });
    expect(krankTage([antrag({ typ: "abwesend", bis: null })])).toEqual({ "probe eins|2026-12-15": 1 });
    expect(krankTage([antrag({ typ: "urlaub" }), antrag({ status: "offen" }), antrag({ deletedAt: "x" }), null])).toEqual({});
    expect(krankTage(null)).toBe(null); expect(krankTage({})).toBe(null);
  });
  it("le jour d'une Schicht vient de l'étiquette de la semaine, aussi au Nouvel An", () => {
    expect(tagVon(TAG, 1)).toBe("2026-12-15"); expect(tagVon(weekTagFor("2026-12-28"), 4)).toBe("2027-01-01"); expect(tagVon("KW 51", 1)).toBe(null);
    expect(istKrank(krankTage([antrag({})]), { name: " Probe  Eins ", tag: 1 }, TAG)).toBe(true); expect(istKrank(null, { name: "Probe Eins", tag: 1 }, TAG)).toBe(false);
  });
});
describe("le maillon « Bestätigt »", () => {
  beforeAll(() => { setBestaetigungsTor(W.bestaetigungsTor()); setDurchfuehrung({}); }); afterAll(() => { setBestaetigungsTor(null); setDurchfuehrung(null); });
  const e = { name: "Probe Eins", tag: 1, block: 0, id: "x", wirk: { zaehlt: true }, unbestaetigt: false }, krank = krankTage([antrag({})]);
  it("krank : la réponse d'avant ne vaut plus ; une preuve de travail l'emporte ; un autre jour ou une autre personne : comme avant", () => {
    expect(schichtWeg(e, TAG, { krank })).toMatchObject({ 2: "ja", 3: "nein", 4: null });
    expect(schichtWeg(e, TAG, { krank, ist: { x: { von: "07:00", bis: "15:00" } } })).toMatchObject({ 3: "ja", 4: "ja" });
    expect(schichtWeg({ ...e, tag: 3 }, TAG, { krank })[3]).toBe("ja"); expect(schichtWeg({ ...e, name: "Probe Zwei" }, TAG, { krank })[3]).toBe("ja");
    expect(schichtWeg(e, TAG, {})[3]).toBe("ja");
  });
  it("les deux écrans enlèvent les mêmes heures, et aussi dans la semaine à venir", () => {
    const w = W.wochen()[0], alle = weekEinsaetze(w).filter((x) => geplanteSchicht(x) && !x.unbestaetigt && x.net > 0), x = alle[0], tag = isoDay(dayDate(w.monday, x.tag)), k = krankTage([antrag({ name: x.name, von: tag, bis: tag })]);
    const h3 = (m) => Object.values(m.jeProjekt).reduce((n, p) => n + p.glieder[3].stunden, 0), voll = (o) => wocheMessenVoll(w, { bis: "2099-01-01", ...o }), leer = { durch: null, ist: null, anwesen: null };
    const weg = alle.filter((y) => y.name === x.name && y.tag === x.tag).reduce((n, y) => n + y.net / 60, 0), a = ketteWahrMessen([w], {}).summe[3], b = ketteWahrMessen([w], { krank: k }).summe[3];
    expect(weg).toBeGreaterThan(0); expect(a.ja - b.ja).toBeCloseTo(weg, 5); expect(b.nein - a.nein).toBeCloseTo(weg, 5);
    expect(h3(voll({ wahr: leer })) - h3(voll({ wahr: { ...leer, krank: k } }))).toBeCloseTo(weg, 5);
    expect(h3(voll({ vorschau: true })) - h3(voll({ vorschau: true, wahr: { ...leer, krank: k } }))).toBeCloseTo(weg, 5);
  });
});
