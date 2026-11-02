// ============================================================
//  KLÄRUNG & PRÉSENCE RÉELLE — cahier §3/§4 (Bloc 4.3)
//
//  « La réponse et la décision finale doivent rester rattachées à la
//    Schicht. » · « comparer ce qui était planifié et ce qui s'est
//    réellement passé »
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { klaerungRepository, klaerungenFuer, offeneKlaerungen, praesenzVergleich } from "../klaerung.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";
import { emptyBlock, setBestaetigungsTor } from "../../../lib/woche.js";

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  resetNotifications();
  setBestaetigungsTor(null);
});

const REF = { weekTag: "10.08-16.08", bi: 0, tag: 2 };

describe("le fil de clarification — question → réponse → décision, sur LA Schicht", () => {
  it("le cycle complet reste rattaché, tracé, notifié aux bons profils", async () => {
    const k = await klaerungRepository.fragen({ ref: REF, baustelle: "Speyer Bf",
      frage: "Laut LN waren 5 Mann da — geplant waren 4. Wer war der Fünfte?",
      dateien: ["f-ln-1"] }, "LN-Management");
    expect(k.status).toBe("offen");
    expect(k.ref).toEqual(REF);

    const beantwortet = await klaerungRepository.antworten(k.id,
      "Ersatzmann Bogdan kam für den erkrankten Emil — telefonisch angeordnet.", "Einsatzleitung");
    expect(beantwortet.status).toBe("beantwortet");
    expect(beantwortet.antwortVon).toBe("Einsatzleitung");

    const zu = await klaerungRepository.abschliessen(k.id,
      "LN korrigiert auf 5 Mann, Ersatz dokumentiert.", "LN-Management");
    expect(zu.status).toBe("abgeschlossen");

    // Rattaché à la Schicht : le fil se retrouve par sa référence.
    const liste = await klaerungRepository.liste();
    expect(klaerungenFuer(liste, REF)).toHaveLength(1);
    expect(klaerungenFuer(liste, { ...REF, tag: 3 }), "une autre Schicht ne voit rien").toHaveLength(0);
    expect(offeneKlaerungen(liste), "clos = plus offen").toHaveLength(0);

    // La trace universelle raconte les trois actes, ancien → nouveau.
    const v = await verlaufListe("ln");
    expect(v.slice(0, 3).map((x) => x.aktion))
      .toEqual(["klaerung_abgeschlossen", "klaerung_beantwortet", "klaerung_gefragt"]);
    expect(v[1].vorher).toBe("offen");
    expect(v[1].nachher).toBe("beantwortet");
  });

  it("les garde-fous : sans question, sans réponse, sans décision — refusé", async () => {
    await expect(klaerungRepository.fragen({ ref: REF }, "LN")).rejects.toThrow(/Frage/);
    await expect(klaerungRepository.fragen({ frage: "x" }, "LN")).rejects.toThrow(/Bezug/);
    const k = await klaerungRepository.fragen({ ref: REF, frage: "?" }, "LN");
    await expect(klaerungRepository.antworten(k.id, "", "E")).rejects.toThrow(/Antwort/);
    await expect(klaerungRepository.abschliessen(k.id, "", "L")).rejects.toThrow(/Entscheidung/);
  });
});

describe("la présence réelle — planifié contre passé", () => {
  function mkWeek() {
    const b = emptyBlock();
    b.titles[0] = "Speyer Bf";
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "DB", anr: "A-1" };
    const pd = () => Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
    b.pers = [{ perDay: pd() }, { perDay: pd() }];
    b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
    // Bernd était prévu — Carl a réellement travaillé (remplacement).
    b.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Bernd", abgerechnet: "Carl", auto: "" };
    return { tag: "10.08-16.08", monday: new Date("2026-08-10T00:00:00.000Z").toISOString(), blocks: [b] };
  }

  it("présents, remplacements, horaires réels — consolidés par Schicht", () => {
    const w = mkWeek();
    const v = praesenzVergleich(w, {
      ist: { [`${w.tag}_0_0_0`]: { von: "07:15", bis: "15:30", st: "ok" } },
      anwesen: { [`${w.tag}_0_0_0`]: "vorort" },
    });
    expect(v).toHaveLength(1);
    const g = v[0];
    expect(g.baustelle).toBe("Speyer Bf");
    expect(g.bilanz.geplant).toBe(2);
    expect(g.bilanz.ersatz, "① Carl a pris la place de Bernd — vu").toBe(1);
    const anna = g.personen.find((p) => p.name === "Anna");
    expect(anna.anwesend, "② le constat sur place").toBe("vorort");
    expect(anna.real, "③ les horaires réels remplacent le plan dans le regard").toMatchObject({ von: "07:15", bis: "15:30" });
    const carl = g.personen.find((p) => p.ersatz);
    expect([carl.gemeldet, carl.abgerechnet], "④ qui était prévu, qui a travaillé").toEqual(["Bernd", "Carl"]);
  });

  it("semaine vide : rien — pas de fantômes", () => {
    expect(praesenzVergleich(null, {})).toEqual([]);
  });
});
