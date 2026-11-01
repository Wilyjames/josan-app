// ============================================================
//  r3638 · K1-BAU-TEMPO Folge (R73 A1/A2, 01.11.2026) — DIE MERKUNG IN
//  tankgeld.js UND IHRE GRENZEN, festgenagelt.
//   ① tankTagIso : neues schichtId / createdAt an Ort und Stelle → neu gerechnet ;
//     ein Wochen-Array, das an Ort und Stelle wächst (push) → neu gerechnet.
//   ② planTageAufBaustelle : push/splice an Ort und Stelle → neu gerechnet.
//   ③ GRENZE (dokumentiert) : eine Woche bzw. ein Block, der an Ort und Stelle
//     umgeschrieben wird, bleibt gemerkt ; ein neues Array rechnet neu.
//   ④ Index der Anfragen : eine Anfrage, die an Ort und Stelle angehängt wird, zählt.
//   ⑤ (A2) maId gesucht, Anfrage OHNE Id, gleicher Name → sie zählt (wie derselbe()) ;
//     Anfrage mit ANDERER Id und gleichem Name → zählt nicht.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { tankTagIso, planTageAufBaustelle, tankDerWoche, tankProTagAusVerlauf } from "../tankgeld.js";

const MO = "2026-10-26T00:00:00.000Z";
const woche = (tag, monday, titel = "Bank Baustelle", wer = "Bank Person") => ({ tag, monday, blocks: [{
  titles: [titel, titel, titel, "", "", "", ""], days: Array.from({ length: 7 }, () => ({ status: "", uhrzeit: "07:00-16:00" })),
  pers: [{ perDay: Array.from({ length: 7 }, () => ({ gemeldet: wer, abgerechnet: "" })) }] }] });

describe("r3638 TEMPO Folge · Merkung in tankgeld.js", () => {
  it("① tankTagIso : Änderungen an der Anfrage und ein wachsendes Wochen-Array rechnen neu", () => {
    const weeks = [woche("26.10", MO)];
    const a = { schichtId: "26.10_0_1_0", createdAt: "2026-10-20T10:00:00.000Z" };
    expect(tankTagIso(a, weeks)).toBe("2026-10-27");
    a.schichtId = "26.10_0_2_0";
    expect(tankTagIso(a, weeks), "schichtId an Ort und Stelle").toBe("2026-10-28");
    a.schichtId = "02.11_0_0_0";
    expect(tankTagIso(a, weeks), "Woche fehlt → createdAt").toBe("2026-10-20");
    weeks.push(woche("02.11", "2026-11-02T00:00:00.000Z"));
    expect(tankTagIso(a, weeks), "push an Ort und Stelle").toBe("2026-11-02");
    a.schichtId = null; a.createdAt = "2026-10-21T10:00:00.000Z";
    expect(tankTagIso(a, weeks), "createdAt an Ort und Stelle").toBe("2026-10-21");
  });

  it("② planTageAufBaustelle : push/splice an Ort und Stelle rechnen neu", () => {
    const weeks = [woche("26.10", MO)];
    const q = { weeks, maName: "Bank Person", baustelle: "Bank Baustelle" };
    expect(planTageAufBaustelle(q).tage).toEqual(["2026-10-26", "2026-10-27", "2026-10-28"]);
    weeks.push(woche("02.11", "2026-11-02T00:00:00.000Z"));
    expect(planTageAufBaustelle(q).tage).toHaveLength(6);
    weeks.splice(0, 1);
    expect(planTageAufBaustelle(q).tage).toEqual(["2026-11-02", "2026-11-03", "2026-11-04"]);
  });

  it("③ GRENZE : eine an Ort und Stelle umgeschriebene Woche bleibt gemerkt ; ein neues Array rechnet neu", () => {
    const weeks = [woche("26.10", MO)];
    const q = { weeks, maName: "Bank Person", baustelle: "Bank Baustelle" };
    expect(planTageAufBaustelle(q).tage).toHaveLength(3);
    weeks[0].blocks[0].titles[3] = "Bank Baustelle";      // an Ort und Stelle — die App tut das nicht
    expect(planTageAufBaustelle(q).tage, "gemerkt (dokumentierte Grenze)").toHaveLength(3);
    expect(planTageAufBaustelle({ ...q, weeks: [...weeks] }).tage, "neues Array").toHaveLength(4);
    const a = { schichtId: "26.10_0_1_0", createdAt: "2026-10-20T10:00:00.000Z" };
    expect(tankTagIso(a, weeks)).toBe("2026-10-27");
    weeks[0].monday = "2026-11-02T00:00:00.000Z";
    expect(tankTagIso(a, weeks), "gemerkt (dokumentierte Grenze)").toBe("2026-10-27");
    expect(tankTagIso(a, [...weeks]), "neues Array").toBe("2026-11-03");
  });

  const anfrage = (id, maId, name, tag) => ({ id, maId, name, status: "eingereicht", schichtInfo: { baustelle: "Bank Baustelle" },
    createdAt: `${tag}T10:00:00.000Z`, betragVorschlag: 30, km: 50 });

  it("④ Index : eine an Ort und Stelle angehängte Anfrage zählt", () => {
    const anfragen = [anfrage("a1", "ma-1", "Bank Person", "2026-10-27")];
    const q = { anfragen, weeks: [], maId: "ma-1", maName: "Bank Person", baustelle: "Bank Baustelle", tagIso: "2026-10-27" };
    expect(tankDerWoche(q).anzahl).toBe(1);
    anfragen.push(anfrage("a2", "ma-1", "Bank Person", "2026-10-28"));
    expect(tankDerWoche(q).anzahl, "push an Ort und Stelle").toBe(2);
  });

  it("⑤ (A2) maId gesucht, Anfrage ohne Id, gleicher Name : zählt ; andere Id, gleicher Name : zählt nicht", () => {
    const anfragen = [
      anfrage("mit", "ma-1", "Bank Person", "2026-10-27"),
      anfrage("ohne", "", "  bank   person ", "2026-10-28"),
      anfrage("fremd", "ma-2", "Bank Person", "2026-10-29"),
    ];
    const q = { anfragen, weeks: [], maId: "ma-1", maName: "Bank Person", baustelle: "Bank Baustelle" };
    const w = tankDerWoche({ ...q, tagIso: "2026-10-27" });
    expect(w.tageListe, "mit Id + ohne Id, nicht die fremde Id").toEqual(["2026-10-27", "2026-10-28"]);
    expect(w.anzahl).toBe(2);
    expect(tankProTagAusVerlauf(q)).toEqual({ proTag: 30, tage: 2 });
    // ohne gesuchte Id : jeder gleiche Name (auch die fremde Id).
    expect(tankDerWoche({ ...q, maId: "", tagIso: "2026-10-27" }).anzahl).toBe(3);
  });
});
