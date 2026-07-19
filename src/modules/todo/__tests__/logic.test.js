// Tests de la logique pure Todo (P5, Wortlaut 18.07) : « meine » Aufgaben,
// vue calendrier (grille mensuelle, placement par deadline, ohne Termin),
// auto-recensement des anomalies (LN/Beleg/Dokument/Bestätigung), dédup des
// Vorschläge, filtrage par Abteilung, préparation d'une tâche selbst.
import { describe, it, expect } from "vitest";
import {
  TODO_STATUS, TODO_QUELLE, statusInfo,
  meineTodos, deadlineTag, todosOhneTermin, monatsGitter, monatLabel,
  todosKalender, monatVerschieben,
  VORSCHLAG_ROLLE, autoTodos, neueVorschlaege, vorschlaegeFuer, selbstTodo,
} from "../logic.js";

const NOW = new Date("2026-07-18T10:00:00");
const iso = (t) => new Date(NOW.getTime() + t * 86400000).toISOString();

describe("ré-export du socle koordination", () => {
  it("expose les enums partagés", () => {
    expect(TODO_STATUS).toContain("in_arbeit");
    expect(TODO_QUELLE).toEqual(["auto_vorschlag", "zugewiesen", "selbst"]);
    expect(statusInfo("erledigt").farbe).toBe("gruen");
  });
});

describe("meineTodos — coin d'un profil", () => {
  const todos = [
    { id: "a", besitzerRolle: "lnb" },
    { id: "b", besitzerRolle: "kraftstoff" },
    { id: "c", besitzerId: "u1", besitzerRolle: null },
  ];
  it("filtre par rôle", () => {
    expect(meineTodos(todos, { rolle: "lnb" }).map((t) => t.id)).toEqual(["a"]);
  });
  it("filtre par compte (besitzerId)", () => {
    expect(meineTodos(todos, { id: "u1" }).map((t) => t.id)).toEqual(["c"]);
  });
  it("rôle + id combinés", () => {
    expect(meineTodos(todos, { rolle: "kraftstoff", id: "u1" }).map((t) => t.id).sort()).toEqual(["b", "c"]);
  });
  it("aucun critère → vide", () => {
    expect(meineTodos(todos, {})).toEqual([]);
  });
});

describe("deadlineTag & ohne Termin", () => {
  it("mappe une deadline sur son jour ISO", () => {
    expect(deadlineTag({ deadline: "2026-07-20T09:00:00Z" })).toBe("2026-07-20");
  });
  it("null sans deadline", () => {
    expect(deadlineTag({})).toBeNull();
    expect(deadlineTag(null)).toBeNull();
  });
  it("todosOhneTermin ne garde que les sans-deadline", () => {
    const r = todosOhneTermin([{ id: "x", deadline: iso(1) }, { id: "y" }]);
    expect(r.map((t) => t.id)).toEqual(["y"]);
  });
});

describe("monatsGitter — grille mensuelle", () => {
  it("6 semaines de 7 jours, démarre un lundi", () => {
    const g = monatsGitter(2026, 6); // juillet 2026
    expect(g).toHaveLength(6);
    expect(g[0]).toHaveLength(7);
    // 1er juillet 2026 = mercredi → la grille commence le lundi 29 juin.
    expect(g[0][0].iso).toBe("2026-06-29");
    expect(g[0][0].imMonat).toBe(false);
    expect(g[0][2].iso).toBe("2026-07-01");
    expect(g[0][2].imMonat).toBe(true);
  });
  it("monatLabel en allemand", () => {
    expect(monatLabel(2026, 6)).toBe("Juli 2026");
  });
});

describe("todosKalender — placement + compteurs", () => {
  const todos = [
    { id: "t1", deadline: iso(0), status: "offen", prioritaet: "wichtig" },   // aujourd'hui 18.07
    { id: "t2", deadline: iso(-1), status: "offen", prioritaet: "kritisch" }, // hier → überfällig
    { id: "t3", status: "offen" },                                            // ohne Termin
  ];
  it("place les tâches sur le bon jour et compte offen/überfällig", () => {
    const k = todosKalender(todos, { jahr: 2026, monat: 6, now: NOW });
    const flat = k.wochen.flat();
    const heute = flat.find((z) => z.iso === "2026-07-18");
    expect(heute.todos.map((t) => t.id)).toEqual(["t1"]);
    expect(heute.heute).toBe(true);
    const gestern = flat.find((z) => z.iso === "2026-07-17");
    expect(gestern.ueberfaellig).toBe(1);
  });
  it("range les sans-terme dans ohneTermin", () => {
    const k = todosKalender(todos, { jahr: 2026, monat: 6, now: NOW });
    expect(k.ohneTermin.map((t) => t.id)).toEqual(["t3"]);
    expect(k.label).toBe("Juli 2026");
  });
});

describe("monatVerschieben", () => {
  it("passe décembre → janvier suivant", () => {
    expect(monatVerschieben(2026, 11, 1)).toEqual({ jahr: 2027, monat: 0 });
  });
  it("recule janvier → décembre précédent", () => {
    expect(monatVerschieben(2026, 0, -1)).toEqual({ jahr: 2025, monat: 11 });
  });
});

describe("autoTodos — recensement des anomalies", () => {
  it("mappe chaque anomalie sur la bonne Abteilung", () => {
    const v = autoTodos({
      lnOffen: [{ baustelle: "BÜP Mainz", key: "k1" }],
      belegeFehlen: [{ id: "a1", mitarbeiter: "Teddy" }],
      dokAblauf: [{ maName: "Mesut", typ: "Sehtest", refId: "d1", tage: -2, abgelaufen: true }],
      schichtUnbestaetigt: 3,
    }, NOW);
    const byRolle = Object.fromEntries(v.map((x) => [x.besitzerRolle, x]));
    expect(byRolle[VORSCHLAG_ROLLE.ln].refTabelle).toBe("leistungsnachweise");
    expect(byRolle[VORSCHLAG_ROLLE.beleg].besitzerRolle).toBe("kraftstoff");
    expect(byRolle[VORSCHLAG_ROLLE.dok].prioritaet).toBe("kritisch");     // abgelaufen
    expect(byRolle[VORSCHLAG_ROLLE.unbest].titel).toMatch(/3 Schicht/);
    expect(v.every((x) => x.quelle === "auto_vorschlag" && x.vorschlagKey)).toBe(true);
  });
  it("dokument qui n'est pas encore expiré → wichtig", () => {
    const [d] = autoTodos({ dokAblauf: [{ maName: "A", typ: "ATWS", refId: "d9", tage: 15 }] }, NOW);
    expect(d.prioritaet).toBe("wichtig");
    expect(d.titel).toMatch(/läuft ab/);
  });
  it("pas de Schicht-Vorschlag si 0", () => {
    expect(autoTodos({ schichtUnbestaetigt: 0 }, NOW)).toEqual([]);
  });
  it("Rechnung / Anfrage / Kosten-Anomalie → drafts vers lnb / kraftstoff / statistiker", () => {
    const v = autoTodos({
      rechnungOffen: [{ baustelle: "KL Hbf", key: "w|0" }],
      anfrageOffen: [{ id: "a7", mitarbeiter: "Daniel" }],
      kostenAnomalie: [{ id: "b3", titel: "Diff auffällig" }],
    }, NOW);
    expect(v.find((x) => x.vorschlagKey === "auto:re:w|0").besitzerRolle).toBe("lnb");
    expect(v.find((x) => x.vorschlagKey === "auto:anfrage:a7").besitzerRolle).toBe("kraftstoff");
    expect(v.find((x) => x.vorschlagKey === "auto:kosten:b3").besitzerRolle).toBe("statistiker");
  });
});

describe("neueVorschlaege — dédup", () => {
  it("écarte un Vorschlag déjà repris (vorschlagKey)", () => {
    const drafts = autoTodos({ schichtUnbestaetigt: 2 }, NOW);
    const dejaLa = [{ id: "x", vorschlagKey: "auto:unbest" }];
    expect(neueVorschlaege(drafts, dejaLa)).toEqual([]);
  });
  it("écarte via refTabelle+refId d'une auto seedée sans clé", () => {
    const drafts = autoTodos({ belegeFehlen: [{ id: "a1" }] }, NOW);
    const seed = [{ id: "y", quelle: "auto_vorschlag", refTabelle: "kraftstoff_anfragen", refId: "a1" }];
    expect(neueVorschlaege(drafts, seed)).toEqual([]);
  });
  it("garde les nouveaux", () => {
    const drafts = autoTodos({ schichtUnbestaetigt: 1 }, NOW);
    expect(neueVorschlaege(drafts, [])).toHaveLength(1);
  });
});

describe("vorschlaegeFuer — visibilité par profil", () => {
  const drafts = autoTodos({
    lnOffen: [{ key: "k" }], belegeFehlen: [{ id: "a" }], schichtUnbestaetigt: 1,
  }, NOW);
  it("un profil ne voit que les siens", () => {
    expect(vorschlaegeFuer(drafts, "kraftstoff").every((d) => d.besitzerRolle === "kraftstoff")).toBe(true);
  });
  it("la coordination voit tout", () => {
    expect(vorschlaegeFuer(drafts, "teamleiter")).toHaveLength(drafts.length);
    expect(vorschlaegeFuer(drafts, "chefin")).toHaveLength(drafts.length);
  });
});

describe("selbstTodo — préparation", () => {
  it("normalise en tâche selbst du profil", () => {
    const t = selbstTodo({ titel: "  Bestand prüfen ", beschreibung: " x ", prioritaet: "info", deadline: "2026-07-25" }, { rolle: "material", id: "u1" });
    expect(t).toMatchObject({ besitzerRolle: "material", besitzerId: "u1", titel: "Bestand prüfen", quelle: "selbst", prioritaet: "info" });
    expect(t.deadline).toMatch(/^2026-07-25/);
  });
  it("deadline vide → null", () => {
    expect(selbstTodo({ titel: "X" }, { rolle: "lohn" }).deadline).toBeNull();
  });
});
