// concept 15.2 · concept:v2_nachtabfahrt_echt_1222 — la leçon des départs de nuit sur les trajets réels (données inventées).
import { describe, it, expect } from "vitest";
import { abfahrtMinute, abfahrtenAusFahrten, nachtAbfahrtEcht, UMPLANUNG } from "../nachtAbfahrtEcht1222.js";
import { berlinMinuten } from "../../kern/zeit.js";

const JETZT = berlinMinuten("2026-12-22", "09:00");
const iso = (tag, uhr) => new Date(berlinMinuten(tag, uhr) * 60000).toISOString();
const fahrt = (id, x = {}) => ({ id, datum: "2026-12-10", abfahrtZeit: "20:30", abfahrtEmpfohlen: "", abfahrtTageVorher: 0, ts: iso("2026-12-08", "10:00"), status: "Bestätigt", fahrzeugArt: "dienst", startQuelle: "unterkunft", ...x });
const best = (ref, tag, uhr) => ({ ref, aktion: "bestaetigt", ts: iso(tag, uhr), nachher: "" });

describe("l'instant du départ", () => {
  it("heure confirmée, sinon recommandée ; la veille ; jamais l'heure de la Schicht", () => {
    expect(abfahrtMinute(fahrt("a"))).toBe(berlinMinuten("2026-12-10", "20:30"));
    expect(abfahrtMinute(fahrt("a", { abfahrtZeit: "", abfahrtEmpfohlen: "22:39", abfahrtTageVorher: 1 }))).toBe(berlinMinuten("2026-12-09", "22:39"));
    expect(abfahrtMinute(fahrt("a", { abfahrtZeit: "", uhrzeit: "22:00-06:00" }))).toBeNull();
    expect(abfahrtMinute(fahrt("a", { datum: "x" }))).toBeNull();
  });
});

describe("trajets → cas de la leçon", () => {
  const eine = (f, e) => abfahrtenAusFahrten([f], e, JETZT).abfahrten[0];
  it("changement après la confirmation, dans les 24 dernières heures → umgeplant", () => {
    for (const aktion of UMPLANUNG) expect(eine(fahrt("a"), [best("a", "2026-12-08", "10:00"), { ref: "a", aktion, ts: iso("2026-12-10", "18:00"), nachher: "" }]).umgeplant).toBe(true);
    expect(eine(fahrt("a"), [best("a", "2026-12-08", "10:00"), { ref: "a", aktion: "status_gesetzt", ts: iso("2026-12-10", "18:00"), nachher: "Problem" }]).umgeplant).toBe(true);
  });
  it("changement plus tôt, après le départ, ou d'un AUTRE trajet → pas une réorganisation de dernière minute", () => {
    for (const x of [["a", "2026-12-09", "09:00"], ["a", "2026-12-10", "21:00"], ["b", "2026-12-10", "18:00"]])
      expect(eine(fahrt("a"), [best("a", "2026-12-08", "10:00"), { ref: x[0], aktion: "geaendert", ts: iso(x[1], x[2]), nachher: "" }]).umgeplant).toBe(false);
  });
  it("Verlauf non lu, ou qui ne couvre pas ce trajet → « ohne Daten », jamais un succès", () => {
    expect(eine(fahrt("a"), null).umgeplant).toBeNull();
    expect(eine(fahrt("a"), []).umgeplant).toBeNull();
    expect(eine(fahrt("a"), [best("b", "2026-12-08", "10:00")]).umgeplant).toBeNull();
  });
  it("Abgelehnt, sans heure de départ, à venir : exclus ou non clôturés", () => {
    const r = abfahrtenAusFahrten([fahrt("a", { status: "Abgelehnt" }), fahrt("b", { abfahrtZeit: "" }), fahrt("c", { datum: "2026-12-23" })], [], JETZT);
    expect(r.ohneZeit).toBe(1);
    expect(r.abfahrten.map((x) => [x.id, x.abgeschlossen])).toEqual([["c", false]]);
  });
  it("plages, lieu de départ et véhicule séparent les groupes ; inconnu = « nicht gelesen »", () => {
    const f = (o) => eine(fahrt("a", o), []);
    expect(f({}).ortTyp).toBe("Abfahrt 18–22 Uhr · ab Unterkunft");
    expect(f({ abfahrtZeit: "23:15" }).ortTyp).toMatch(/^Abfahrt 22–2 Uhr/);
    expect(f({ abfahrtZeit: "01:15" }).ortTyp).toMatch(/^Abfahrt 22–2 Uhr/);
    expect(f({ abfahrtZeit: "04:00", startQuelle: "" }).ortTyp).toBe("Abfahrt 2–6 Uhr · Startort nicht gelesen");
    expect(f({ fahrzeugArt: "" }).transport).toBe("Fahrzeugart nicht gelesen");
  });
});

describe("la fiche complète", () => {
  const fahrten = [], ereignisse = [];
  for (let i = 0; i < 4; i += 1) {
    const tag = `2026-12-${String(1 + i).padStart(2, "0")}`;
    fahrten.push(fahrt(`f${i}`, { datum: tag, ts: iso("2026-11-20", "10:00") })); ereignisse.push(best(`f${i}`, "2026-11-20", "10:00"));
    const s = `2026-12-${String(8 + i).padStart(2, "0")}`;
    fahrten.push(fahrt(`s${i}`, { datum: s, ts: iso(s, "10:00") })); ereignisse.push(best(`s${i}`, s, "10:00"), ...(i < 3 ? [{ ref: `s${i}`, aktion: "geaendert", ts: iso(s, "17:00"), nachher: "" }] : []));
  }
  it("compare tôt et tard, dit un lien et jamais un effet, contrôle la charge", () => {
    const { lektion, last } = nachtAbfahrtEcht({ fahrten, ereignisse }, JETZT);
    expect(lektion.gruppen).toHaveLength(1);
    const g = lektion.gruppen[0];
    expect([g.frueh.guenstig, g.frueh.auswertbar, g.spaet.guenstig, g.spaet.auswertbar]).toEqual([4, 4, 1, 4]);
    expect(g.text).toContain("Zusammenhang, kein Beleg für eine Wirkung");
    expect(last.zustand).toBe("vergleichbar");
    expect(lektion.zusatz.join(" ")).toContain("Baustellentyp in der App nicht erfasst");
  });
  it("semaines plus calmes du côté « tôt » → le gain peut venir de là, et c'est dit", () => {
    const voll = [...fahrten, ...Array.from({ length: 6 }, (_, i) => fahrt(`x${i}`, { datum: "2026-12-09", abfahrtZeit: "08:00" }))];
    expect(nachtAbfahrtEcht({ fahrten: voll, ereignisse }, JETZT).last).toMatchObject({ zustand: "ruhiger", text: expect.stringContaining("ruhigeren Wochen") });
  });
  it("rien lu → « nicht gelesen », aucun chiffre ; ne dépend pas de l'ordre", () => {
    const l = nachtAbfahrtEcht({}, JETZT);
    expect(l.lektion.gelesen).toBe(false); expect(l.lektion.text).toContain("nicht gelesen"); expect(l.last.zustand).toBe("nicht_gemessen");
    const a = nachtAbfahrtEcht({ fahrten, ereignisse }, JETZT), b = nachtAbfahrtEcht({ fahrten: [...fahrten].reverse(), ereignisse: [...ereignisse].reverse() }, JETZT);
    expect(b.lektion.gruppen[0].text).toBe(a.lektion.gruppen[0].text);
  });
});

describe("les valeurs sont celles de la maison", () => {
  it("24 heures, 5 %, douze semaines = VOREINSTELLUNG", async () => {
    const { VOREINSTELLUNG: V, nachtAbfahrtLektionEingestellt } = await import("../voreinstellung.js");
    const m = await import("../nachtAbfahrtEcht1222.js");
    expect([m.LETZTE_MINUTE_MIN, m.LAST_TOLERANZ, m.REVISION_WOCHEN]).toEqual([V.fruehMin.wert, V.lastToleranz.wert, V.revisionWochen.wert]);
    const jetzt = 29700000, fahrten = [{ id: "a", datum: "2026-06-01", abfahrtZeit: "20:30", abfahrtTageVorher: 0, ts: "2026-05-20T09:00:00Z", status: "Bestätigt", fahrzeugArt: "dienst", startQuelle: "unterkunft" }];
    const alt = nachtAbfahrtLektionEingestellt(m.abfahrtenAusFahrten(fahrten, [], jetzt).abfahrten, { jetzt });
    expect(m.nachtAbfahrtEcht({ fahrten, ereignisse: [] }, jetzt).lektion.gruppen).toEqual(alt.gruppen);
  });
});
