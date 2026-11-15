// Wortlaut 527 : la KW 42 remplacée par l'onglet du classeur, selon les
// exigences de l'application (noms rattachés aux fiches, noms tranchés,
// sid gardés). Le banc lit la partie pure, sans base.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock, packWeek, unpackWeek } from "../../woche.js";
import { NAMEN_ENTSCHIEDEN, namenAnwenden, namenZuordnen, sidsUebernehmen, wocheZaehlen, schichtenVergleich, fichenPlanen } from "../wocheErsetzenPlan.js";

const zelle = (gemeldet, abgerechnet = gemeldet) => ({ funktion: "150 SA", gemeldet, abgerechnet, auto: "" });
function woche(kaesten) {
  return { tag: "12.10-18.10.26", monday: "12.10.2026", blocks: kaesten.map(({ titel, tage, personen = [] }) => {
    const b = emptyBlock();
    for (const [d, uhrzeit, anr, sid] of tage) { b.titles[d] = titel; Object.assign(b.days[d], { uhrzeit, kunde: "Infrago", anr }); if (sid) b.days[d].sid = sid; }
    b.pers = personen.map((p) => ({ perDay: Array(7).fill(null).map((_, d) => (p[d] ? zelle(p[d]) : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }));
    return b;
  }) };
}
const MA = [
  { id: "m1", name: "Mitarbeiter X" }, { id: "m2", name: "Ansari Reza" },
  { id: "m3", name: "Arvid Brachfeld" }, { id: "m4", name: "Honoré Nzoupet" },
  { id: "m5", name: "Max Weber" }, { id: "m6", name: "Max Weber" },
];

describe("Wortlaut 527 · les noms selon la règle de l'application", () => {
  it("un nom égal à une seule fiche prend le nom de la fiche et son identifiant", () => {
    const w = woche([{ titel: "Lohr", tage: [[2, "21:00-07:45", "A1"]], personen: [{ 2: "mitarbeiter  x" }] }]);
    const r = namenZuordnen(w, MA);
    expect(w.blocks[0].pers[0].perDay[2]).toMatchObject({ gemeldet: "Mitarbeiter X", maId: "m1", abgerechnet: "Mitarbeiter X", abMaId: "m1" });
    expect(r.every((n) => n.art === "gleich")).toBe(true);
  });
  it("les mêmes mots dans un autre ordre, virgule comprise, désignent la fiche", () => {
    const w = woche([{ titel: "Main", tage: [[4, "18:00-06:00", ""]], personen: [{ 4: "Reza, Ansari" }] }]);
    const r = namenZuordnen(w, MA);
    expect(w.blocks[0].pers[0].perDay[4]).toMatchObject({ gemeldet: "Ansari Reza", maId: "m2" });
    expect(r[0].art).toBe("umgestellt");
  });
  it("une faute de frappe n'est JAMAIS devinée : le nom reste, sans identifiant, avec ses fiches proches", () => {
    const w = woche([{ titel: "Lohr", tage: [[2, "x", "A1"]], personen: [{ 2: "Hononore Nzoupet" }] }]);
    const r = namenZuordnen(w, MA);
    expect(w.blocks[0].pers[0].perDay[2]).toMatchObject({ gemeldet: "Hononore Nzoupet" });
    expect(w.blocks[0].pers[0].perDay[2].maId || "").toBe("");
    expect(r[0]).toMatchObject({ art: "unbekannt", kandidaten: ["Honoré Nzoupet (m4)"] });
  });
  it("un homonyme n'est pas choisi", () => {
    const w = woche([{ titel: "Lohr", tage: [[2, "x", "A1"]], personen: [{ 2: "Max Weber" }] }]);
    const r = namenZuordnen(w, MA);
    expect(w.blocks[0].pers[0].perDay[2].maId || "").toBe("");
    expect(r[0].art).toBe("mehrdeutig");
  });
  it("le nom tranché par Proprietaire (clause 432) est appliqué et gardé par le rattachement", () => {
    //  06.11.2026 (okt-entscheidungen) : la clause 432 vise désormais « Prado Koungoue » (uv0sq6l) ; 0pufre4 n'existe plus.
    expect(NAMEN_ENTSCHIEDEN[0]).toMatchObject({ von: "Demeuni Prado Dimitri", nach: "Prado Koungoue", maId: "uv0sq6l", klausel: 432 });
    const w = woche([{ titel: "Kirch Göns", tage: [[2, "22:00-05:00", "A791657"]], personen: [{ 2: "Demeuni Prado Dimitri" }] }]);
    expect(namenAnwenden(w)).toHaveLength(2);
    const r = namenZuordnen(w, MA);
    expect(w.blocks[0].pers[0].perDay[2]).toMatchObject({ gemeldet: "Prado Koungoue", maId: "uv0sq6l", abMaId: "uv0sq6l" });
    expect(r[0].art).toBe("schon-entschieden");
  });
  it("l'identifiant survit à l'aller-retour de la forme de la base", () => {
    const w = woche([{ titel: "Lohr", tage: [[2, "x", "A1"]], personen: [{ 2: "Arvid Brachfeld" }] }]);
    namenZuordnen(w, MA);
    const u = unpackWeek(packWeek(w));
    expect(u.blocks[0].pers[0].perDay[2]).toMatchObject({ gemeldet: "Arvid Brachfeld", maId: "m3" });
  });
});

describe("Wortlaut 527 · le sid d'une Schicht identique est gardé", () => {
  it("même jour, Baustelle, A-Nummer et heure : l'ancien sid ; sinon un neuf", () => {
    const alt = woche([{ titel: "Lohr", tage: [[2, "21:00-07:45", "A1", "alt-1"], [3, "21:00-07:45", "A1", "alt-2"]] }]);
    const neu = woche([{ titel: "Lohr", tage: [[2, "21:00 - 07:45", "A1"], [3, "22:00-06:00", "A1"]] }]);
    const r = sidsUebernehmen(alt, neu);
    expect(neu.blocks[0].days[2].sid).toBe("alt-1");
    expect(neu.blocks[0].days[3].sid).not.toBe("alt-2");
    expect(r.behalten).toHaveLength(1);
  });
  it("deux candidats identiques : rien n'est gardé, la correspondance est dite ambiguë", () => {
    const alt = woche([{ titel: "Main", tage: [[0, "06:00-18:00", "", "a"]] }, { titel: "Main", tage: [[0, "06:00-18:00", "", "b"]] }]);
    const neu = woche([{ titel: "Main", tage: [[0, "06:00-18:00", ""]] }]);
    const r = sidsUebernehmen(alt, neu);
    expect(["a", "b"]).not.toContain(neu.blocks[0].days[0].sid);
    expect(r.mehrdeutig).toHaveLength(1);
  });
});

describe("Wortlaut 527 · compter et comparer", () => {
  it("compte Kästen, Schichten, affectations, et dit ce qui part et ce qui arrive", () => {
    const alt = woche([{ titel: "Lohr", tage: [[2, "x", "A1"]], personen: [{ 2: "Arvid Brachfeld" }] }]);
    const neu = woche([{ titel: "Pforzheim", tage: [[3, "y", "A2"]] }]);
    expect(wocheZaehlen(packWeek(alt))).toMatchObject({ kaesten: 1, schichten: 1, personen: 1, baustellen: ["Lohr"] });
    const v = schichtenVergleich(alt, neu);
    expect(v.weg).toHaveLength(1); expect(v.neu).toHaveLength(1);
  });
});

describe("Wortlaut 527 · l'outil", () => {
  const src = readFileSync(new URL("../../../../scripts/dispo/woche-ersetzen.mjs", import.meta.url), "utf8");
  it("deux temps, monde obligatoire, photo relue, compare-and-swap, retour", () => {
    expect(src).toMatch(/if \(!hatFlag\("anwenden"\)\)/);
    expect(src).toMatch(/\["prod", "staging"\]\.includes\(weltKurz\)/);
    expect(src).toMatch(/ne se relit pas\. AUCUNE écriture/);
    expect(src).toMatch(/and version = \$\{Number\(version\)\}/);
    expect(src).toMatch(/--wiederherstellen=/);
  });
  it("lit les fiches du MÊME monde et refuse sans elles", () => {
    expect(src).toMatch(/lesen\(welt, "app:stammdaten"\)/);
    expect(src).toMatch(/Sans fiches, aucun nom ne peut être rattaché/);
  });
});

describe("Wortlaut 528 · les six noms tranchés et la fiche « Frau von Juri »", () => {
  it("les six noms incomplets reçoivent la fiche que Proprietaire a acceptée", () => {
    const attendu = { "Rodrigue Marc Wandji": "wandji-nkami-marc", "Hononore Nzoupet": "honnore-nzoupet-kaptuemen", "Evrey Vaneck Nya": "nvpvdq7",
      "Tchouami Brice": "eci14so", "Mbatchou Boris": "e1ht2ha", "Keitchoum Lutrin": "ijjn63x" };
    for (const [von, id] of Object.entries(attendu)) expect(NAMEN_ENTSCHIEDEN.find((n) => n.von === von)).toMatchObject({ maId: id, klausel: 528 });
    const w = woche([{ titel: "Main", tage: [[0, "06:00-18:00", ""]], personen: [{ 0: "Keitchoum Lutrin" }] }]);
    namenAnwenden(w);
    expect(w.blocks[0].pers[0].perDay[0]).toMatchObject({ gemeldet: "Lutrin Keitchoum Nzouabet", maId: "ijjn63x", abMaId: "ijjn63x" });
  });
  it("la fiche naît comme à l'écran, une seule fois, et la case qui la nomme la désigne", () => {
    //  06.11.2026 (okt-entscheidungen) : deux fiches de plus après « Frau von Juri ».
    expect(fichenPlanen([], () => "neu1234")[0]).toEqual({ id: "neu1234", name: "Frau von Juri", start: "", tel: "", email: "", funktionen: ["200 HELFER"] });   // Meldung 10 (30.10) : comme à l écran, Helfer par défaut
    expect(fichenPlanen([{ id: "a", name: "frau von juri" }], () => "x").map((f) => f.name)).not.toContain("Frau von Juri");
    const w = woche([{ titel: "Pforzheim Bf", tage: [[3, "22:00-06:00", "A645599"]], personen: [] }]);
    w.blocks[0].pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 3 ? { funktion: "100 SI", gemeldet: "Annie Begue", abgerechnet: "Frau von Juri", auto: "" } : null)) }];
    const fiches = fichenPlanen(MA, () => "fvj0001");
    namenZuordnen(w, [...MA, { id: "annie-begue", name: "Annie Begue" }, ...fiches]);
    expect(w.blocks[0].pers[0].perDay[3]).toMatchObject({ gemeldet: "Annie Begue", maId: "annie-begue", abgerechnet: "Frau von Juri", abMaId: "fvj0001" });
  });
  it("l'outil écrit la fiche AVANT la semaine, et la photo porte les deux clés", () => {
    const src = readFileSync(new URL("../../../../scripts/dispo/woche-ersetzen.mjs", import.meta.url), "utf8");
    expect(src.indexOf('schreiben(welt, "app:stammdaten"')).toBeGreaterThan(0);
    expect(src.indexOf('schreiben(welt, "app:stammdaten"')).toBeLessThan(src.indexOf("schreiben(welt, key, JSON.stringify(kompakt)"));
    expect(src).toMatch(/"app:stammdaten": \{ value: sdRoh\.value, version: sdRoh\.version \}/);
    expect(src).toMatch(/aktion: "mitarbeiter_angelegt"/);
  });
});
