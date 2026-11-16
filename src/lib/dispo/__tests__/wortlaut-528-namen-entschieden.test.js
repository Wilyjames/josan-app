// Wortlaut 528 (sorti de wortlaut-527-woche-ersetzen.test.js, NOMS-2a, M4 15.11/16.11) : le bloc lit
// NAMEN_ENTSCHIEDEN / FICHES_ANLEGEN du code (src/lib/dispo/wocheErsetzenPlan.js), qui portent encore les noms
// tranchés par le propriétaire. Il garde ces noms tels quels jusqu'à l'allumage de NOMS-A (dispo:import_namen an:true).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock } from "../../woche.js";
import { NAMEN_ENTSCHIEDEN, namenAnwenden, namenZuordnen, fichenPlanen } from "../wocheErsetzenPlan.js";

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
  { id: "m1", name: "Mitarbeiter X" }, { id: "m2", name: "Dunetu Tuzuro" },
  { id: "m3", name: "Arvid Brachfeld" }, { id: "m4", name: "Honoré Nzoupet" },
  { id: "m5", name: "Max Weber" }, { id: "m6", name: "Max Weber" },
];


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
