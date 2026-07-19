// Tests du module chat (P6, Wortlaut §4) : regroupement PAR SCHICHT (pas par
// Kalenderwoche), équipe d'un Schicht, identités de conversation symétriques,
// fabrique/tri des messages et bilan non-lus.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import {
  maSchichten, schichtTeam, schichtKonvId, direktKonvId,
  maBaustellen, baustelleKonvId, baustelleTeam,
  baueChatNachricht, sortNachrichten, chatBilanz,
} from "../logic.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Une semaine où « Anna Muster » est planifiée sur DEUX Schichten distincts :
 *  block0/jour0 (Bf Nord, avec Ben) et block1/jour2 (Bf Süd, avec Carl). */
function mkWeek() {
  const b0 = emptyBlock();
  b0.titles[0] = "Bf Nord";
  b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  b0.pers = [mkPers(), mkPers()];
  b0.pers[0].perDay[0] = { funktion: "100 SiPO", gemeldet: "Anna Muster", abgerechnet: "", auto: "" };
  b0.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Ben Klar", abgerechnet: "", auto: "X" };

  const b1 = emptyBlock();
  b1.titles[2] = "Bf Süd";
  b1.days[2] = { ...b1.days[2], uhrzeit: "06:00-14:00", kunde: "DB Netz" };
  b1.pers = [mkPers(), mkPers()];
  b1.pers[0].perDay[2] = { funktion: "100 SiPO", gemeldet: "Anna Muster", abgerechnet: "", auto: "" };
  b1.pers[1].perDay[2] = { funktion: "200 ARB", gemeldet: "Carl Weiss", abgerechnet: "", auto: "" };

  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b0, b1] };
}
const mkData = () => ({ weeks: [mkWeek()], stammdaten: { mitarbeiter: [
  { id: "anna", name: "Anna Muster" }, { id: "ben", name: "Ben Klar" }, { id: "carl", name: "Carl Weiss" },
] } });
const HEUTE = new Date(2026, 6, 10); // avant les deux Schichten → aktiv

describe("maSchichten — regroupement PAR SCHICHT (pas par Kalenderwoche)", () => {
  it("un MA sur 2 Schichten d'une même semaine → 2 conversations distinctes", () => {
    const s = maSchichten(mkData(), "Anna Muster", HEUTE);
    expect(s).toHaveLength(2); // par Kalenderwoche il n'y en aurait qu'UNE
    expect(new Set(s.map((x) => x.id)).size).toBe(2);
  });

  it("chaque Schicht porte l'équipe planifiée sur CE Schicht", () => {
    const s = maSchichten(mkData(), "Anna Muster", HEUTE);
    const nord = s.find((x) => x.baustelle === "Bf Nord");
    const sued = s.find((x) => x.baustelle === "Bf Süd");
    expect(nord.teamOhneMich.map((m) => m.name)).toEqual(["Ben Klar"]);
    expect(sued.teamOhneMich.map((m) => m.name)).toEqual(["Carl Weiss"]);
    expect(nord.team.map((m) => m.name)).toContain("Anna Muster");
  });

  it("Schicht à venir = aktiv ; Schicht passé = archiviert (lecture seule)", () => {
    const futur = maSchichten(mkData(), "Anna Muster", HEUTE);
    expect(futur.every((x) => x.archiviert === false)).toBe(true);
    const passe = maSchichten(mkData(), "Anna Muster", new Date(2026, 6, 25));
    expect(passe.every((x) => x.archiviert === true)).toBe(true);
  });

  it("un MA hors plan n'a aucune conversation", () => {
    expect(maSchichten(mkData(), "Niemand", HEUTE)).toHaveLength(0);
  });
});

describe("maBaustellen — UN fil par Baustelle (regroupe les journées)", () => {
  // Semaine où Anna est sur Bf Nord LU et MA (2 jours, même block) + Bf Süd ME.
  function mkWeek2() {
    const b0 = emptyBlock();
    b0.titles[0] = "Bf Nord"; b0.titles[1] = "Bf Nord";
    b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
    b0.days[1] = { ...b0.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
    b0.pers = [mkPers(), mkPers()];
    b0.pers[0].perDay[0] = { funktion: "100 SiPO", gemeldet: "Anna Muster", abgerechnet: "", auto: "" };
    b0.pers[0].perDay[1] = { funktion: "100 SiPO", gemeldet: "Anna Muster", abgerechnet: "", auto: "" };
    b0.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Ben Klar", abgerechnet: "", auto: "" };
    b0.pers[1].perDay[1] = { funktion: "150 SA", gemeldet: "Carl Weiss", abgerechnet: "", auto: "" }; // autre jour, autre collègue
    const b1 = emptyBlock();
    b1.titles[2] = "Bf Süd";
    b1.days[2] = { ...b1.days[2], uhrzeit: "06:00-14:00", kunde: "DB Netz" };
    b1.pers = [mkPers()];
    b1.pers[0].perDay[2] = { funktion: "100 SiPO", gemeldet: "Anna Muster", abgerechnet: "", auto: "" };
    return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b0, b1] };
  }
  const data2 = { weeks: [mkWeek2()], stammdaten: { mitarbeiter: [
    { id: "anna", name: "Anna Muster" }, { id: "ben", name: "Ben Klar" }, { id: "carl", name: "Carl Weiss" },
  ] } };

  it("2 jours sur la même Baustelle = 1 seul fil (pas 2)", () => {
    const b = maBaustellen(data2, "Anna Muster", HEUTE);
    expect(b).toHaveLength(2); // Bf Nord (2 jours fusionnés) + Bf Süd
    const nord = b.find((x) => x.baustelle === "Bf Nord");
    expect(nord.anzahlTage).toBe(2);
    expect(nord.id).toBe(baustelleKonvId("13.07-19.07.26", 0));
  });
  it("équipe = union de tous les jours de la Baustelle", () => {
    const nord = maBaustellen(data2, "Anna Muster", HEUTE).find((x) => x.baustelle === "Bf Nord");
    expect(nord.teamOhneMich.map((m) => m.name).sort()).toEqual(["Ben Klar", "Carl Weiss"]);
  });
  it("baustelleTeam regroupe toute la Baustelle", () => {
    const team = baustelleTeam(mkWeek2(), 0).map((m) => m.name).sort();
    expect(team).toEqual(["Anna Muster", "Ben Klar", "Carl Weiss"]);
  });
});

describe("schichtTeam", () => {
  it("retourne les membres du (block, tag) triés par nom", () => {
    const w = mkWeek();
    expect(schichtTeam(w, 0, 0).map((m) => m.name)).toEqual(["Anna Muster", "Ben Klar"]);
    expect(schichtTeam(w, 1, 2).map((m) => m.name)).toEqual(["Anna Muster", "Carl Weiss"]);
  });
});

describe("identités de conversation", () => {
  it("schichtKonvId est stable et sûr comme clé", () => {
    expect(schichtKonvId("13.07-19.07.26", 0, 0)).toBe("s_13-07-19-07-26_b0_t0");
  });
  it("direktKonvId est SYMÉTRIQUE (les 2 participants calculent le même id)", () => {
    const sid = schichtKonvId("13.07-19.07.26", 0, 0);
    expect(direktKonvId(sid, "Anna Muster", "Ben Klar")).toBe(direktKonvId(sid, "Ben Klar", "Anna Muster"));
  });
});

describe("messages", () => {
  it("baueChatNachricht normalise (id, ts, gelesenVon)", () => {
    const m = baueChatNachricht({ text: "  Hallo  ", vonName: "Anna", vonId: "anna" });
    expect(m.text).toBe("Hallo");
    expect(m.id).toBeTruthy();
    expect(m.ts).toBeTruthy();
    expect(m.gelesenVon).toEqual([]);
  });
  it("sortNachrichten trie du plus ancien au plus récent", () => {
    const store = { messages: [
      { id: "b", ts: "2026-07-13T10:00:00Z" },
      { id: "a", ts: "2026-07-13T08:00:00Z" },
    ] };
    expect(sortNachrichten(store).map((m) => m.id)).toEqual(["a", "b"]);
  });
  it("chatBilanz exclut mes propres messages et ceux déjà lus", () => {
    const store = { messages: [
      { id: "1", vonId: "anna", ts: "t1" },                      // à moi → pas non-lu
      { id: "2", vonId: "ben", ts: "t2", gelesenVon: ["anna"] }, // déjà lu
      { id: "3", vonId: "ben", ts: "t3", gelesenVon: [] },       // non-lu
    ] };
    expect(chatBilanz(store, "anna")).toEqual({ gesamt: 3, ungelesen: 1 });
  });
});
