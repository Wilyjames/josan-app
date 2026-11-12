// Tests de la logique pure Koordination (P5, décision 18.07) : todos
// (statuts/sources/priorité, tri, filtres, überwachung), ziele (fortschritt,
// période), berichte, Zahlen-Cockpit GF (kennzahlen, Kacheln, MA-Dashboard)
// et escalades du Teamleiter.
import { describe, it, expect } from "vitest";
import {
  KOORD_ROLLEN, TODO_STATUS, TODO_QUELLE, TODO_PRIO,
  statusInfo, quelleInfo, prioInfo, todoFehler, istUeberfaellig,
  todosSortiert, todosFiltern, todosNachRolle, todoZusammenfassung, ueberwachung,
  ZIEL_STATUS, zielStatusInfo, zielFehler, zieleDerPeriode, zielFortschritt,
  berichtFehler, berichteVon, letzteBerichte,
  gfKennzahlen, abteilungIc, abteilungsKacheln, mitarbeiterDashboard, eskalationen,
} from "../logic.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";

const NOW = new Date("2026-07-18T10:00:00");
const inTagen = (t) => new Date(NOW.getTime() + t * 86400000).toISOString();

describe("statuts / sources / priorité", () => {
  // 04.09.2026 (20 h 00), LE PROPRIÉTAIRE : « ça doit être pareil quand une Aufgabe est
  // donnée : le même cycle de suivi » — `unzureichend` rejoint le catalogue,
  // entre « erledigt » (la Rückmeldung du porteur) et « geprueft » (la clôture
  // par celui qui a donné la tâche). C'est le seul état neuf, et il se place
  // là où il se vit.
  it("couvre les enums — Bloc 26 + cycle de suivi (04.09) : les neuf statuts", () => {
    expect(TODO_STATUS).toEqual(["offen", "zugewiesen", "in_arbeit", "blockiert", "erledigt", "unzureichend", "geprueft", "storniert", "verworfen"]);
    expect(TODO_QUELLE).toEqual(["auto_vorschlag", "zugewiesen", "selbst"]);
    expect(TODO_PRIO).toEqual(["info", "wichtig", "kritisch"]);
  });
  it("Bloc 26 : chips des nouveaux statuts", () => {
    expect(statusInfo("zugewiesen")).toEqual({ farbe: "orange", label: "zugewiesen" });
    expect(statusInfo("in_arbeit").label).toBe("in Bearbeitung");
    expect(statusInfo("blockiert")).toEqual({ farbe: "rot", label: "blockiert" });
    expect(statusInfo("geprueft")).toEqual({ farbe: "gruen", label: "geprüft" });
    expect(statusInfo("storniert")).toEqual({ farbe: "grau", label: "storniert" });
  });
  it("statusInfo → chip couleur", () => {
    expect(statusInfo("offen").farbe).toBe("orange");
    expect(statusInfo("in_arbeit").farbe).toBe("blau");
    expect(statusInfo("erledigt").farbe).toBe("gruen");
    expect(statusInfo("verworfen").farbe).toBe("grau");
    expect(statusInfo(undefined).farbe).toBe("orange");
  });
  it("quelleInfo icône par source", () => {
    expect(quelleInfo("auto_vorschlag").ic).toBe("🤖");
    expect(quelleInfo("zugewiesen").ic).toBe("📌");
    expect(quelleInfo("selbst").ic).toBe("✍️");
  });
  it("prioInfo rang croissant", () => {
    expect(prioInfo("info").rang).toBe(1);
    expect(prioInfo("wichtig").rang).toBe(2);
    expect(prioInfo("kritisch").rang).toBe(3);
  });
});

describe("todoFehler — validation", () => {
  it("titre obligatoire", () => {
    expect(todoFehler({ besitzerRolle: "lohn", titel: "" })).toBe("Titel ist Pflicht");
  });
  it("empfänger obligatoire", () => {
    expect(todoFehler({ titel: "X" })).toBe("Empfänger (Rolle) wählen");
  });
  it("rôle inconnu rejeté", () => {
    expect(todoFehler({ titel: "X", besitzerRolle: "unbekannt" })).toBe("Unbekannte Rolle");
  });
  it("valide → null", () => {
    expect(todoFehler({ titel: "X", besitzerRolle: "lohn", prioritaet: "wichtig" })).toBeNull();
  });
  it("besitzerId seul suffit (todo perso)", () => {
    expect(todoFehler({ titel: "X", besitzerId: "a@b.c" })).toBeNull();
  });
});

describe("istUeberfaellig", () => {
  it("deadline dépassée + ouverte → true", () => {
    expect(istUeberfaellig({ status: "offen", deadline: inTagen(-1) }, NOW)).toBe(true);
  });
  it("erledigt → jamais überfällig", () => {
    expect(istUeberfaellig({ status: "erledigt", deadline: inTagen(-1) }, NOW)).toBe(false);
  });
  it("sans deadline → false", () => {
    expect(istUeberfaellig({ status: "offen" }, NOW)).toBe(false);
  });
});

describe("todosSortiert / filtern / nachRolle", () => {
  const todos = [
    { id: "a", besitzerRolle: "lohn", status: "erledigt", prioritaet: "info", quelle: "selbst", createdAt: inTagen(-5) },
    { id: "b", besitzerRolle: "lohn", status: "offen", prioritaet: "kritisch", deadline: inTagen(2), quelle: "auto_vorschlag", createdAt: inTagen(-1) },
    { id: "c", besitzerRolle: "material", status: "offen", prioritaet: "wichtig", deadline: inTagen(1), quelle: "zugewiesen", createdAt: inTagen(-2) },
  ];
  it("ouvertes d'abord, kritisch avant wichtig", () => {
    const s = todosSortiert(todos);
    expect(s[0].id).toBe("b"); // offen + kritisch
    expect(s[2].id).toBe("a"); // erledigt en dernier
  });
  it("filtre par rôle/statut/source", () => {
    expect(todosFiltern(todos, { rolle: "lohn" })).toHaveLength(2);
    expect(todosFiltern(todos, { status: "offen" })).toHaveLength(2);
    expect(todosFiltern(todos, { quelle: "zugewiesen" })).toHaveLength(1);
  });
  it("Bloc 26 : filtre par priorité, Mitarbeiter, échéance et date de création", () => {
    const liste = [
      { id: "p1", status: "offen", prioritaet: "kritisch", besitzerName: "Anna Meier",
        deadline: "2026-08-10T00:00:00Z", createdAt: "2026-08-01T08:00:00Z" },
      { id: "p2", status: "offen", prioritaet: "info", mitwirkende: [{ name: "Bogdan" }],
        deadline: "2026-08-20T00:00:00Z", createdAt: "2026-08-03T08:00:00Z" },
      { id: "p3", status: "offen", prioritaet: "wichtig", besitzerId: "m-7", createdAt: "2026-07-20T08:00:00Z" },
    ];
    expect(todosFiltern(liste, { prioritaet: "kritisch" }).map((t) => t.id)).toEqual(["p1"]);
    expect(todosFiltern(liste, { person: "anna" }).map((t) => t.id)).toEqual(["p1"]);
    expect(todosFiltern(liste, { person: "bogdan" }).map((t) => t.id)).toEqual(["p2"]);   // collaborateur compte aussi
    expect(todosFiltern(liste, { person: "m-7" }).map((t) => t.id)).toEqual(["p3"]);      // par id exact
    expect(todosFiltern(liste, { fristVon: "2026-08-15" }).map((t) => t.id)).toEqual(["p2"]); // sans deadline → exclu
    expect(todosFiltern(liste, { fristBis: "2026-08-15" }).map((t) => t.id)).toEqual(["p1"]);
    expect(todosFiltern(liste, { vonDatum: "2026-08-01" }).map((t) => t.id)).toEqual(["p1", "p2"]);
    expect(todosFiltern(liste, { bisDatum: "2026-07-31" }).map((t) => t.id)).toEqual(["p3"]);
    expect(todosFiltern(liste, { prioritaet: "kritisch", person: "bogdan" })).toHaveLength(0); // combinables
  });
  it("Bloc 26 : zugewiesen et blockiert sont ouverts — überfällig et triés en tête", () => {
    expect(istUeberfaellig({ status: "zugewiesen", deadline: inTagen(-1) }, NOW)).toBe(true);
    expect(istUeberfaellig({ status: "blockiert", deadline: inTagen(-1) }, NOW)).toBe(true);
    expect(istUeberfaellig({ status: "storniert", deadline: inTagen(-1) }, NOW)).toBe(false);
    expect(istUeberfaellig({ status: "geprueft", deadline: inTagen(-1) }, NOW)).toBe(false);
    const s = todosSortiert([
      { id: "fertig", status: "geprueft", prioritaet: "kritisch", createdAt: inTagen(-1) },
      { id: "wartet", status: "blockiert", prioritaet: "info", createdAt: inTagen(-1) },
    ]);
    expect(s[0].id).toBe("wartet"); // ouvert avant clôturé
  });
  it("regroupe par Abteilung, garde seulement les non-vides", () => {
    const g = todosNachRolle(todos);
    const lohn = g.find((x) => x.rolle === "lohn");
    expect(lohn.liste).toHaveLength(2);
    expect(lohn.offen).toBe(1);
    expect(g.every((x) => x.liste.length > 0)).toBe(true);
  });
  it("zusammenfassung compte offen/erledigt/kritisch/überfällig", () => {
    const z = todoZusammenfassung(todos, NOW);
    expect(z.gesamt).toBe(3);
    expect(z.offen).toBe(2);
    expect(z.erledigt).toBe(1);
    expect(z.kritisch).toBe(1);
  });
});

describe("ueberwachung — tâches assignées", () => {
  const todos = [
    { id: "x", quelle: "zugewiesen", status: "offen", zugewiesenVon: "teamleiter", organisationStatus: null, createdAt: inTagen(-1) },
    { id: "y", quelle: "zugewiesen", status: "in_arbeit", zugewiesenVon: "chefin", organisationStatus: "vorgeschlagen", createdAt: inTagen(-2) },
    { id: "z", quelle: "selbst", status: "offen", createdAt: inTagen(-1) },
  ];
  it("ne garde que les zugewiesen et signale l'organisation manquante", () => {
    const u = ueberwachung(todos, NOW);
    expect(u).toHaveLength(2);
    const x = u.find((t) => t.id === "x");
    expect(x.organisationOffen).toBe(true);
    const y = u.find((t) => t.id === "y");
    expect(y.organisationOffen).toBe(false);
  });
});

describe("ziele", () => {
  // 04.09.2026 (19 h 55), LE PROPRIÉTAIRE : « celui chez qui c'est fixé doit pouvoir
  // faire une Rückmeldung … ensuite celui qui a fixé le Ziel doit pouvoir
  // prüfen et complètement abschließen, ou dire que c'est insuffisant ». Deux
  // états neufs entre l'ouverture et le verdict, dans l'ordre où ils se vivent.
  it("enums & chip — les cinq états du cycle", () => {
    expect(ZIEL_STATUS).toEqual(["offen", "gemeldet", "unzureichend", "erreicht", "verfehlt"]);
    expect(zielStatusInfo("erreicht").farbe).toBe("gruen");
    expect(zielStatusInfo("verfehlt").farbe).toBe("rot");
    expect(zielStatusInfo("gemeldet").farbe).toBe("blau");
    expect(zielStatusInfo("unzureichend").farbe).toBe("orange");
  });
  it("zielFehler", () => {
    expect(zielFehler({ titel: "", periode: "tag", datum: "2026-07-18" })).toBe("Titel ist Pflicht");
    expect(zielFehler({ titel: "X", periode: "monat", datum: "2026-07-18" })).toBe("Periode wählen (Tag/Woche)");
    expect(zielFehler({ titel: "X", periode: "tag", datum: "2026-07-18" })).toBeNull();
  });
  it("zieleDerPeriode filtre par période & ancre", () => {
    const ziele = [
      { id: "1", periode: "tag", datum: "2026-07-18", status: "offen" },
      { id: "2", periode: "tag", datum: "2026-07-10", status: "offen" },
      { id: "3", periode: "woche", datum: "2026-07-18", status: "offen" },
    ];
    expect(zieleDerPeriode(ziele, "tag", "2026-07-18T00:00:00").map((z) => z.id)).toEqual(["1"]);
    expect(zieleDerPeriode(ziele, "woche", null)).toHaveLength(1);
  });
  it("zielFortschritt calcule la quote sur les évalués", () => {
    const p = zielFortschritt([
      { status: "erreicht" }, { status: "erreicht" }, { status: "verfehlt" }, { status: "offen" },
    ]);
    expect(p.erreicht).toBe(2);
    expect(p.verfehlt).toBe(1);
    expect(p.offen).toBe(1);
    expect(p.quote).toBe(67); // 2/3
  });
  it("zielFortschritt sans évalué → quote null", () => {
    expect(zielFortschritt([{ status: "offen" }]).quote).toBeNull();
  });
});

describe("berichte", () => {
  const berichte = [
    { id: "a", abteilung: "kraftstoff", titel: "K1", datum: "2026-07-16" },
    { id: "b", abteilung: "kraftstoff", titel: "K2", datum: "2026-07-17" },
    { id: "c", abteilung: "fuhrpark", titel: "F1", datum: "2026-07-15" },
  ];
  it("berichtFehler", () => {
    expect(berichtFehler({ abteilung: "x", titel: "T" })).toBe("Abteilung wählen");
    expect(berichtFehler({ abteilung: "lohn", titel: "" })).toBe("Titel ist Pflicht");
    expect(berichtFehler({ abteilung: "lohn", titel: "T" })).toBeNull();
  });
  it("berichteVon trie plus récents d'abord + filtre", () => {
    expect(berichteVon(berichte).map((b) => b.id)).toEqual(["b", "a", "c"]);
    expect(berichteVon(berichte, "kraftstoff")).toHaveLength(2);
  });
  it("letzteBerichte = dernier par Abteilung", () => {
    const m = letzteBerichte(berichte);
    expect(m.get("kraftstoff").id).toBe("b");
    expect(m.get("fuhrpark").id).toBe("c");
  });
});

describe("gfKennzahlen — Gewinn entreprise", () => {
  it("Gewinn = Erlöse − coûts + marge", () => {
    const k = gfKennzahlen({ erloese: 10000, lohn: 4000, kraftstoff: 1000, kfzKosten: 500, verwaltungKosten: 500 });
    expect(k.kostenGesamt).toBe(6000);
    expect(k.gewinn).toBe(4000);
    expect(k.marge).toBe(40);
    expect(k.posten).toHaveLength(4);
  });
  it("robuste au vide", () => {
    const k = gfKennzahlen({});
    expect(k.gewinn).toBe(0);
    expect(k.marge).toBeNull();
    expect(k.posten).toHaveLength(0);
  });
});

describe("abteilungsKacheln", () => {
  it("une Kachel par Abteilung, alarme → rouge", () => {
    const K = abteilungsKacheln({
      einsatz: { schichten: 12, unbestaetigt: 2 },
      kraftstoff: { betrag: 800, offen: 0, belegeFehlen: 0 },
      material: { positionen: 10, radar: 3, nachbestellen: 1 },
    });
    const ez = K.find((x) => x.rolle === "einsatzleiter");
    expect(ez.farbe).toBe("rot"); // 2 unbestätigt
    const kf = K.find((x) => x.rolle === "kraftstoff");
    expect(kf.farbe).toBe("gruen");
    const mt = K.find((x) => x.rolle === "material");
    expect(mt.farbe).toBe("rot");
    expect(K.length).toBeGreaterThanOrEqual(8);
  });
  it("abteilungIc connaît les rôles", () => {
    expect(abteilungIc("fuhrpark")).toBe("🚐");
    expect(abteilungIc("material")).toBe("📦");
    expect(abteilungIc("xxx")).toBe("•");
  });
});

describe("mitarbeiterDashboard", () => {
  it("enrichit heures + note, tri par minutes décroissantes", () => {
    const d = mitarbeiterDashboard({
      mitarbeiter: [{ id: "m1", name: "Anna", note: 4 }, { id: "m2", name: "Ben" }],
      stundenJeName: new Map([["Anna", 600], ["Ben", 1200]]),
      noten: new Map([["m2", 3]]),
    });
    expect(d[0].name).toBe("Ben");
    expect(d[0].stunden).toBe(20);
    expect(d[0].note).toBe(3);
    expect(d[1].note).toBe(4); // hérite de m.note
  });
});

describe("eskalationen", () => {
  it("agrège & trie par sévérité (rot avant orange)", () => {
    const E = eskalationen({
      lnAbgelehnt2x: [{ id: 1 }], bestaetigungOffen: 3, belegeFehlen: 2,
      // n°334 : la clé porte le nom du fait — des MITARBEITER non planifiables,
      // pas des documents périmés.
      maNichtPlanbar: 1, kraftstoffOffen: 4, todosUeberfaellig: 2,
    });
    expect(E.length).toBe(6);
    expect(E[0].schwere).toBe("rot");
    expect(E[E.length - 1].schwere).toBe("orange");
  });
  it("rien à signaler → liste vide", () => {
    expect(eskalationen({})).toEqual([]);
  });
  it("chaque escalade porte une cible ouvrable", () => {
    const E = eskalationen({ bestaetigungOffen: 1 });
    expect(E[0].ziel).toBe("unbest");
  });
});

describe("KOORD_ROLLEN", () => {
  it("contient les Abteilungs-cibles ET GF/Admin comme porteurs (audit 23.07 : « Meine Aufgaben » du GF, assignation Teamleiter → GF)", () => {
    expect(KOORD_ROLLEN).toContain("material");
    expect(KOORD_ROLLEN).toContain("teamleiter");
    expect(KOORD_ROLLEN).toContain("chefin");
    expect(KOORD_ROLLEN).toContain("master");
  });
});

// ============================================================
//  Test final 09.08 — UNE LISTE DE RÔLES ÉCRITE À LA MAIN DIVERGE TOUJOURS.
//  Signalé à l'écran : « Unbekannte Rolle » sur Unterkunft et
//  Fahrgemeinschaft. KOORD_ROLLEN datait d'avant le 08.08, jour où ces deux
//  domaines sont devenus des profils ; le Projektmanager n'y avait jamais
//  figuré. Ce banc ne teste pas trois noms : il teste que la liste SUIT la
//  matrice, quoi qu'on y ajoute demain.
// ============================================================
describe("les rôles de la coordination suivent la matrice des profils", () => {
  it("chaque profil de DISPO_ALLOW peut porter une tâche", () => {
    const manquants = Object.keys(DISPO_ALLOW).filter((r) => !KOORD_ROLLEN.includes(r));
    expect(manquants, `profils sans droit de porter une tâche : ${manquants.join(", ")}`)
      .toEqual([]);
  });
  it("et l'inverse : aucun rôle fantôme dans la liste", () => {
    const inconnus = KOORD_ROLLEN.filter((r) => !DISPO_ALLOW[r]);
    expect(inconnus, `rôles cités par la coordination mais absents de la matrice : ${inconnus.join(", ")}`)
      .toEqual([]);
  });
});
