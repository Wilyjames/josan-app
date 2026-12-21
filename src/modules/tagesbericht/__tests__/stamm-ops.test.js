// ============================================================
//  TAGESBERICHT · A8 — les ops du référentiel (stammOps.js), sans réseau.
//  Données inventées (Person A = « Anna Arndt », Person B = « Ben Bauer »), aucune donnée réelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  aenderungenText, datumText, einstellungOp, eindeutigerSlug, funktionOp, funktionSlug, funktionUebergeben,
  funktionenReihenfolge, istDatum, neueFunktionOp, opPruefen, opsPruefen, personOp, StammFehler, themaBeenden,
  themaOp, themaUmbenennen, themenReihenfolge, verschieben, vortag, zeitListe, zuordnungBeenden, zuordnungOp,
} from "../stammOps.js";

const A = "00000000-0000-4000-8000-0000000000a1";
const B = "00000000-0000-4000-8000-0000000000b2";
const C = "00000000-0000-4000-8000-0000000000c3";
const T1 = "10000000-0000-4000-8000-000000000001";
const T2 = "10000000-0000-4000-8000-000000000002";
const T3 = "10000000-0000-4000-8000-000000000003";
const Z1 = "20000000-0000-4000-8000-000000000001";
const Z2 = "20000000-0000-4000-8000-000000000002";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const STAMM = Object.freeze({
  einstellungen: { standardzeit: { von: "09:00", bis: "17:30" } },
  funktionen: [
    { id: "tank", name: "Tank", position: 0, archiviert: false },
    { id: "verwaltung", name: "Verwaltung", position: 1, archiviert: false },
  ],
  themen: [
    { id: T1, funktion_id: "tank", titel: "Bestellungen", position: 0, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: T2, funktion_id: "tank", titel: "Abrechnung", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: T3, funktion_id: "tank", titel: "Lieferscheine", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
  ],
  zuordnungen: [
    { id: Z1, profil_id: A, email: "anna.arndt@demo.invalid", funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: Z2, profil_id: B, email: "ben.bauer@demo.invalid", funktion_id: "tank", art: "vertretung", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
  ],
  personen: [{ profil_id: A, std_von: "08:00", std_bis: "16:00", farbe: "rubin" }],
  signale: [],
});
const LOESCHEN = /delete|loesch|lösch|entfern/i;
const keineLoeschung = (ops) => {
  for (const op of ops) {
    expect(["funktion", "thema", "zuordnung", "person", "einstellung"]).toContain(op.art);
    expect(JSON.stringify(op)).not.toMatch(LOESCHEN);
  }
};

describe("outils de date et de kennung", () => {
  it("vortag : veille calendrier, à travers mois, année, bissextile et heure d'été", () => {
    expect(vortag("2026-12-01")).toBe("2026-11-30");
    expect(vortag("2027-01-01")).toBe("2026-12-31");
    expect(vortag("2028-03-01")).toBe("2028-02-29");
    expect(vortag("2026-03-30")).toBe("2026-03-29");
    expect(vortag("2026-10-26")).toBe("2026-10-25");
    expect(() => vortag("2026-02-30")).toThrow(StammFehler);
  });
  it("istDatum, datumText, zeitListe", () => {
    expect(istDatum("2026-11-24")).toBe(true);
    expect(istDatum("2026-02-29")).toBe(false);
    expect(istDatum("24.11.2026")).toBe(false);
    expect(datumText("2026-11-24")).toBe("24.11.2026");
    const z = zeitListe();
    expect(z[0]).toBe("05:00");
    expect(z.at(-1)).toBe("23:00");
    expect(z).toContain("17:30");
    expect(z.length).toBe(18 * 4 + 1);
  });
  it("funktionSlug : a-z0-9_, 2 à 40 ; eindeutigerSlug évite les kennungen prises", () => {
    expect(funktionSlug("Tank & LN")).toBe("tank_ln");
    expect(funktionSlug("Büro-Organisation")).toBe("buero_organisation");
    expect(funktionSlug("Straße")).toBe("strasse");
    expect(funktionSlug("x")).toMatch(/^[a-z0-9_]{2,40}$/);
    expect(funktionSlug("A".repeat(80))).toHaveLength(40);
    expect(eindeutigerSlug("Tank", ["tank"])).toBe("tank_2");
    expect(eindeutigerSlug("Tank", ["tank", "tank_2"])).toBe("tank_3");
  });
});

describe("constructeurs (contrat §2)", () => {
  it("funktionOp / neueFunktionOp", () => {
    expect(funktionOp({ id: "tank", name: " Tank ", position: 2 })).toEqual({ art: "funktion", id: "tank", name: "Tank", position: 2, archiviert: false });
    expect(neueFunktionOp({ name: "Verwaltung", position: 3, vorhandene: ["verwaltung"] }))
      .toEqual({ art: "funktion", id: "verwaltung_2", name: "Verwaltung", position: 3, archiviert: false });
  });
  it("themaOp : id uuid neuf, gueltig_bis vide = null", () => {
    const op = themaOp({ funktion_id: "tank", titel: "Neu", gueltig_ab: "2026-11-24", gueltig_bis: "" });
    expect(op.id).toMatch(UUID);
    expect(op).toMatchObject({ art: "thema", funktion_id: "tank", titel: "Neu", position: 0, gueltig_ab: "2026-11-24", gueltig_bis: null, archiviert: false });
    expect(themaOp({ funktion_id: "tank", titel: "x", gueltig_ab: "2026-01-01" }).id).not.toBe(op.id);
  });
  it("zuordnungOp : rolle (op) ou art (ligne du Stamm) ; l'e-mail du Stamm ne part pas", () => {
    const op = zuordnungOp({ ...STAMM.zuordnungen[0], gueltig_bis: "2026-11-30" });
    expect(op).toEqual({ art: "zuordnung", id: Z1, profil_id: A, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: "2026-11-30", archiviert: false });
    expect(zuordnungOp({ profil_id: B, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-11-24" }).id).toMatch(UUID);
  });
  it("personOp / einstellungOp", () => {
    expect(personOp({ profil_id: A, std_von: "", std_bis: "", farbe: "smaragd" })).toEqual({ art: "person", profil_id: A, std_von: null, std_bis: null, farbe: "smaragd" });
    expect(einstellungOp({ von: "08:00", bis: "16:30" })).toEqual({ art: "einstellung", schluessel: "standardzeit", wert: { von: "08:00", bis: "16:30" } });
  });
});

describe("themaUmbenennen : le passé garde l'ancien titre", () => {
  it("clôt l'ancienne tâche la veille de `ab`, en ouvre une neuve à `ab` (même fonction, même position)", () => {
    const ops = themaUmbenennen({ thema: STAMM.themen[1], neuerTitel: "Abrechnung & Kontrolle", ab: "2026-12-01" });
    expect(ops).toHaveLength(2);
    expect(ops[0]).toEqual({ art: "thema", id: T2, funktion_id: "tank", titel: "Abrechnung", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: "2026-11-30", archiviert: false });
    expect(ops[1]).toMatchObject({ art: "thema", funktion_id: "tank", titel: "Abrechnung & Kontrolle", position: 1, gueltig_ab: "2026-12-01", gueltig_bis: null, archiviert: false });
    expect(ops[1].id).toMatch(UUID);
    expect(ops[1].id).not.toBe(T2);
    keineLoeschung(ops);
    expect(opsPruefen(ops, STAMM)).toBeNull();
  });
  it("une fin prévue passe à la tâche neuve", () => {
    const t = { ...STAMM.themen[0], gueltig_bis: "2026-12-31" };
    const ops = themaUmbenennen({ thema: t, neuerTitel: "Bestellwesen", ab: "2026-12-01" });
    expect(ops[0].gueltig_bis).toBe("2026-11-30");
    expect(ops[1]).toMatchObject({ gueltig_ab: "2026-12-01", gueltig_bis: "2026-12-31" });
  });
  it("une tâche qui commence seulement à `ab` est renommée sur place (un seul op, même id)", () => {
    const t = { ...STAMM.themen[0], gueltig_ab: "2026-12-01" };
    const ops = themaUmbenennen({ thema: t, neuerTitel: "Bestellwesen", ab: "2026-12-01" });
    expect(ops).toEqual([{ ...themaOp(t), titel: "Bestellwesen" }]);
  });
  it("refuse : titre vide, date invalide, titre inchangé, tâche finie avant `ab`", () => {
    expect(() => themaUmbenennen({ thema: STAMM.themen[0], neuerTitel: "  ", ab: "2026-12-01" })).toThrow("Aufgabe: Id, Funktion, Titel und gültig ab nötig");
    expect(() => themaUmbenennen({ thema: STAMM.themen[0], neuerTitel: "X", ab: "01.12.2026" })).toThrow(StammFehler);
    expect(() => themaUmbenennen({ thema: STAMM.themen[0], neuerTitel: "Bestellungen", ab: "2026-12-01" })).toThrow(/unverändert/);
    expect(() => themaUmbenennen({ thema: { ...STAMM.themen[0], gueltig_bis: "2026-06-30" }, neuerTitel: "X", ab: "2026-12-01" })).toThrow(/endet schon/);
  });
});

describe("themaBeenden / zuordnungBeenden : retirer à une date, jamais effacer", () => {
  it("dernier jour = la veille ; la ligne reste", () => {
    expect(themaBeenden({ thema: STAMM.themen[2], ab: "2027-01-01" })).toEqual([{ ...themaOp(STAMM.themen[2]), gueltig_bis: "2026-12-31" }]);
    expect(zuordnungBeenden({ zuordnung: STAMM.zuordnungen[1], ab: "2026-12-01" }))
      .toEqual([zuordnungOp({ ...STAMM.zuordnungen[1], gueltig_bis: "2026-11-30" })]);
  });
  it("une ligne qui n'a jamais valu avant `ab` est archivée (pas effacée)", () => {
    const t = { ...STAMM.themen[0], gueltig_ab: "2026-12-05" };
    expect(themaBeenden({ thema: t, ab: "2026-12-01" })).toEqual([{ ...themaOp(t), archiviert: true }]);
  });
});

describe("funktionUebergeben : Tank passe de Person A à Person C", () => {
  it("sans vertretung : haupt A clos la veille, haupt C ouvert à `ab` ; rien d'autre", () => {
    const ops = funktionUebergeben({ stamm: STAMM, funktion_id: "tank", von_profil: A, an_profil: C, ab: "2026-12-01", vonWirdVertretung: false });
    expect(ops).toHaveLength(2);
    expect(ops[0]).toEqual({ art: "zuordnung", id: Z1, profil_id: A, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: "2026-11-30", archiviert: false });
    expect(ops[1]).toMatchObject({ art: "zuordnung", profil_id: C, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-12-01", gueltig_bis: null, archiviert: false });
    expect(ops[1].id).toMatch(UUID);
    keineLoeschung(ops);
    expect(opsPruefen(ops, STAMM)).toBeNull();
  });
  it("avec vertretung : l'ancien titulaire devient remplaçant à `ab`", () => {
    const ops = funktionUebergeben({ stamm: STAMM, funktion_id: "tank", von_profil: A, an_profil: C, ab: "2026-12-01", vonWirdVertretung: true });
    expect(ops.map((o) => [o.profil_id, o.rolle, o.gueltig_ab, o.gueltig_bis])).toEqual([
      [A, "haupt", "2026-01-01", "2026-11-30"],
      [C, "haupt", "2026-12-01", null],
      [A, "vertretung", "2026-12-01", null],
    ]);
    expect(new Set(ops.map((o) => o.id)).size).toBe(3);
    keineLoeschung(ops);
  });
  it("le remplaçant reprend la fonction : son remplacement finit la veille, les rôles s'échangent", () => {
    const ops = funktionUebergeben({ stamm: STAMM, funktion_id: "tank", von_profil: A, an_profil: B, ab: "2026-12-01", vonWirdVertretung: true });
    expect(ops.map((o) => [o.id === Z1 || o.id === Z2 ? o.id : "neu", o.profil_id, o.rolle, o.gueltig_ab, o.gueltig_bis])).toEqual([
      [Z1, A, "haupt", "2026-01-01", "2026-11-30"],
      [Z2, B, "vertretung", "2026-01-01", "2026-11-30"],
      ["neu", B, "haupt", "2026-12-01", null],
      ["neu", A, "vertretung", "2026-12-01", null],
    ]);
  });
  it("une fin prévue de l'affectation passe au nouveau titulaire", () => {
    const stamm = { ...STAMM, zuordnungen: [{ ...STAMM.zuordnungen[0], gueltig_bis: "2027-06-30" }] };
    const ops = funktionUebergeben({ stamm, funktion_id: "tank", von_profil: A, an_profil: C, ab: "2026-12-01" });
    expect(ops[1]).toMatchObject({ profil_id: C, gueltig_ab: "2026-12-01", gueltig_bis: "2027-06-30" });
  });
  it("refuse : von ne tient pas la fonction à `ab`, an la tient déjà, même personne, date invalide", () => {
    expect(() => funktionUebergeben({ stamm: STAMM, funktion_id: "tank", von_profil: B, an_profil: C, ab: "2026-12-01" })).toThrow(/nicht als Haupt/);
    expect(() => funktionUebergeben({ stamm: STAMM, funktion_id: "tank", von_profil: C, an_profil: A, ab: "2026-12-01" })).toThrow(/nicht als Haupt/);
    const zwei = { ...STAMM, zuordnungen: [...STAMM.zuordnungen, { ...STAMM.zuordnungen[0], id: neuId(), profil_id: C }] };
    expect(() => funktionUebergeben({ stamm: zwei, funktion_id: "tank", von_profil: A, an_profil: C, ab: "2026-12-01" })).toThrow(/schon/);
    expect(() => funktionUebergeben({ stamm: STAMM, funktion_id: "tank", von_profil: A, an_profil: A, ab: "2026-12-01" })).toThrow(/dieselbe/);
    expect(() => funktionUebergeben({ stamm: STAMM, funktion_id: "tank", von_profil: A, an_profil: C, ab: "2026-13-01" })).toThrow(StammFehler);
    expect(() => funktionUebergeben({ stamm: STAMM, funktion_id: "gibtsnicht", von_profil: A, an_profil: C, ab: "2026-12-01" })).toThrow(/Funktion/);
  });
});
function neuId() { return "30000000-0000-4000-8000-000000000009"; }

describe("ordre", () => {
  it("themenReihenfolge : une op de position par tâche qui bouge, tous les champs gardés", () => {
    const neu = verschieben(STAMM.themen, 2, -1);
    expect(neu.map((t) => t.id)).toEqual([T1, T3, T2]);
    expect(STAMM.themen.map((t) => t.id)).toEqual([T1, T2, T3]);
    expect(themenReihenfolge(neu)).toEqual([{ ...themaOp(STAMM.themen[2]), position: 1 }, { ...themaOp(STAMM.themen[1]), position: 2 }]);
    expect(themenReihenfolge(STAMM.themen)).toEqual([]);
    expect(verschieben(STAMM.themen, 0, -1).map((t) => t.id)).toEqual([T1, T2, T3]);
  });
  it("funktionenReihenfolge", () => {
    expect(funktionenReihenfolge(verschieben(STAMM.funktionen, 1, -1))).toEqual([
      { art: "funktion", id: "verwaltung", name: "Verwaltung", position: 0, archiviert: false },
      { art: "funktion", id: "tank", name: "Tank", position: 1, archiviert: false },
    ]);
  });
});

describe("validation identique au serveur (messages allemands)", () => {
  const ids = { funktionIds: new Set(["tank"]) };
  it("funktion", () => {
    expect(opPruefen(funktionOp({ id: "Tank!", name: "Tank" }), ids)).toBe("Funktion: Kennung (a-z, 0-9, _) und Name nötig");
    expect(opPruefen(funktionOp({ id: "tank", name: " " }), ids)).toBe("Funktion: Kennung (a-z, 0-9, _) und Name nötig");
    expect(opPruefen(funktionOp({ id: "tank", name: "x".repeat(81) }), ids)).toBe("Funktion: Kennung (a-z, 0-9, _) und Name nötig");
    expect(opPruefen(funktionOp({ id: "tank", name: "Tank", position: 1000 }), ids)).toMatch(/Position/);
    expect(opPruefen(funktionOp({ id: "tank", name: "Tank" }), ids)).toBeNull();
  });
  it("thema", () => {
    const ok = themaOp({ funktion_id: "tank", titel: "T", gueltig_ab: "2026-11-24" });
    expect(opPruefen(ok, ids)).toBeNull();
    expect(opPruefen({ ...ok, funktion_id: "fremd" }, ids)).toBe("Aufgabe: Id, Funktion, Titel und gültig ab nötig");
    expect(opPruefen({ ...ok, id: "x" }, ids)).toBe("Aufgabe: Id, Funktion, Titel und gültig ab nötig");
    expect(opPruefen({ ...ok, gueltig_ab: null }, ids)).toBe("Aufgabe: Id, Funktion, Titel und gültig ab nötig");
    expect(opPruefen({ ...ok, titel: "x".repeat(121) }, ids)).toBe("Aufgabe: Id, Funktion, Titel und gültig ab nötig");
    expect(opPruefen({ ...ok, gueltig_bis: "2026-11-23" }, ids)).toMatch(/gültig bis/);
  });
  it("zuordnung", () => {
    const ok = zuordnungOp({ profil_id: A, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-11-24" });
    expect(opPruefen(ok, ids)).toBeNull();
    expect(opPruefen({ ...ok, rolle: "chef" }, ids)).toBe("Zuordnung: Id, Funktion, Rolle (haupt/vertretung) und gültig ab nötig");
    expect(opPruefen({ ...ok, funktion_id: "fremd" }, ids)).toBe("Zuordnung: Id, Funktion, Rolle (haupt/vertretung) und gültig ab nötig");
    expect(opPruefen({ ...ok, profil_id: "" }, ids)).toBe("Zuordnung: nur ein Büro-Konto");
  });
  it("person", () => {
    expect(opPruefen(personOp({ profil_id: A, std_von: "08:00", std_bis: "16:00", farbe: "rubin" }))).toBeNull();
    expect(opPruefen(personOp({ profil_id: A }))).toBeNull();
    expect(opPruefen(personOp({ profil_id: "x" }))).toBe("Person: nur ein Büro-Konto");
    expect(opPruefen(personOp({ profil_id: A, std_von: "8:00", std_bis: "16:00" }))).toBe("Standard von: Uhrzeit als HH:MM");
    expect(opPruefen(personOp({ profil_id: A, std_von: "08:00" }))).toBe("Person: Standardzeit von/bis ungültig");
    expect(opPruefen(personOp({ profil_id: A, std_von: "16:00", std_bis: "08:00" }))).toBe("Person: Standardzeit von/bis ungültig");
    expect(opPruefen(personOp({ profil_id: A, farbe: "Rot!" }))).toBe("Person: Farbe ungültig");
  });
  it("einstellung et inconnu", () => {
    expect(opPruefen(einstellungOp({ von: "08:00", bis: "16:30" }))).toBeNull();
    expect(opPruefen(einstellungOp({ von: "16:30", bis: "08:00" }))).toBe("Standardzeit: von und bis nötig, bis nach von");
    expect(opPruefen(einstellungOp({ von: "08:00", bis: "" }))).toBe("Standardzeit: von und bis nötig, bis nach von");
    expect(opPruefen({ art: "einstellung", schluessel: "farbe", wert: {} })).toBe("Einstellung unbekannt");
    expect(opPruefen({ art: "loeschen" })).toBe("Änderung unbekannt: loeschen");
    expect(opPruefen(null)).toBe("Änderung ungültig");
  });
  it("opsPruefen : 1 à 500 ; une fonction neuve du même bloc compte pour les ops suivantes", () => {
    expect(opsPruefen([], STAMM)).toEqual({ index: -1, meldung: "Eingabe ungültig — 1 bis 500 Änderungen" });
    expect(opsPruefen(Array.from({ length: 501 }, () => einstellungOp({ von: "08:00", bis: "16:00" })), STAMM).meldung).toMatch(/1 bis 500/);
    const neu = neueFunktionOp({ name: "Lager", position: 2, vorhandene: ["tank", "verwaltung"] });
    const t = themaOp({ funktion_id: neu.id, titel: "Inventur", gueltig_ab: "2026-11-24" });
    expect(opsPruefen([neu, t], STAMM)).toBeNull();
    expect(opsPruefen([t, neu], STAMM)).toEqual({ index: 0, meldung: "Aufgabe: Id, Funktion, Titel und gültig ab nötig" });
  });
});

describe("aenderungenText : l'aperçu « Was sich ändert »", () => {
  const name = (id) => ({ [A]: "Anna Arndt", [B]: "Ben Bauer", [C]: "Cem Cakir" }[id] || id);
  it("übergabe avec vertretung : trois lignes lisibles", () => {
    const ops = funktionUebergeben({ stamm: STAMM, funktion_id: "tank", von_profil: A, an_profil: C, ab: "2026-12-01", vonWirdVertretung: true });
    expect(aenderungenText(ops, STAMM, { name })).toEqual([
      "Anna Arndt: „Tank“ als Haupt endet am 30.11.2026",
      "Cem Cakir: „Tank“ als Haupt, ab 01.12.2026",
      "Anna Arndt: „Tank“ als Vertretung, ab 01.12.2026",
    ]);
  });
  it("renommer, fonction neuve, personne, réglage", () => {
    const ops = [
      ...themaUmbenennen({ thema: STAMM.themen[1], neuerTitel: "Rechnungen", ab: "2026-12-01" }),
      neueFunktionOp({ name: "Lager", position: 2 }),
      personOp({ profil_id: A, std_von: "07:30", std_bis: "15:30", farbe: "rubin" }),
      einstellungOp({ von: "08:00", bis: "16:30" }),
    ];
    expect(aenderungenText(ops, STAMM, { name })).toEqual([
      "Aufgabe „Abrechnung“ (Tank) gilt bis 30.11.2026",
      "Neue Aufgabe „Rechnungen“ in „Tank“, ab 01.12.2026",
      "Neue Funktion „Lager“ (Kennung lager)",
      "Anna Arndt: Standardzeit 08:00–16:00 → 07:30–15:30",
      "Standardzeit des Büros: 09:00–17:30 → 08:00–16:30",
    ]);
  });
});
