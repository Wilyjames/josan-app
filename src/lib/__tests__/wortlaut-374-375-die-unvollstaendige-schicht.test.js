// ============================================================
//  07.10.2026 · Wortlaut 374 et 375 — la Schicht incomplète se voit en rouge
//  foncé, et « toutes les infos » sont obligatoires.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock } from "../woche.js";
import { markeSetzen } from "../tagMarken.js";
import { schichtLuecken, wocheLuecken, lueckeKurz, LUECKE } from "../schichtVollstaendig.js";

const zeile = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function vollstaendig() {
  const b = emptyBlock();
  b.titles[0] = "Ludwigshafen";
  Object.assign(b.days[0], { uhrzeit: "06:00-14:00", kunde: "DB InfraGO", anr: "A-4711", ap: "Herr Kern", tp: "Bf Ludwigshafen" });
  b.pers.push(zeile());
  b.pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "Anna Test", abgerechnet: "", auto: "x" };
  b.mat = [{ tag: 0, name: "Warnweste", menge: "4" }];
  return b;
}
const codes = (b, d = 0) => schichtLuecken(b, d).map((l) => l.code);

describe("la règle de complétude (Wortlaut 375 : « toutes les infos »)", () => {
  it("une Schicht qui porte tout n'a aucun manque", () => {
    expect(schichtLuecken(vollstaendig(), 0)).toEqual([]);
  });

  it("un jour non planifié n'a rien à compléter", () => {
    expect(schichtLuecken(vollstaendig(), 3)).toEqual([]);
  });

  it("un Kasten créé sans heure est incomplet : l'heure, et tout le reste, manquent", () => {
    const b = emptyBlock();
    markeSetzen(b.days[2], "geplant", true);
    expect(codes(b, 2)).toEqual(["name", "uhrzeit", "kunde", "anr", "ap", "tp", "personal", "material", "fahrzeug"]);
  });

  it("une heure mal écrite est un manque à part", () => {
    const b = vollstaendig(); b.days[0].uhrzeit = "6 bis 14";
    expect(codes(b)).toEqual(["uhrzeit_format"]);
  });

  it("« une fonction sans nom » est nommée avec sa fonction, et l'inverse aussi", () => {
    const b = vollstaendig();
    b.pers.push(zeile()); b.pers[1].perDay[0] = { funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "" };
    b.pers.push(zeile()); b.pers[2].perDay[0] = { funktion: "", gemeldet: "Bert Test", abgerechnet: "", auto: "" };
    const l = schichtLuecken(b, 0);
    expect(l.map((x) => x.code)).toEqual(["name_zur_funktion", "funktion_zum_namen"]);
    expect(lueckeKurz(l[0])).toBe("100 SI · Name fehlt");
    expect(lueckeKurz(l[1])).toBe("Bert Test · Funktion fehlt");
  });

  it("le nom qui compte est l'homme qui part : « abgerechnet als » suffit (Wortlaut 376)", () => {
    const b = vollstaendig();
    b.pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "", abgerechnet: "Carl Test", auto: "x" };
    expect(schichtLuecken(b, 0)).toEqual([]);
  });

  it("le matériel et l'Anfahrt : cocher la marque EST l'information, le vide ne l'est pas", () => {
    const b = vollstaendig(); b.mat = []; b.pers[0].perDay[0].auto = "";
    expect(codes(b)).toEqual(["material", "fahrzeug"]);
    markeSetzen(b.days[0], "ohneMaterial", true);
    markeSetzen(b.days[0], "ohneFahrzeug", true);
    expect(codes(b)).toEqual([]);
  });

  it("la semaine liste ses Schichten incomplètes, ligne par ligne puis jour par jour", () => {
    const b1 = vollstaendig();
    const b2 = emptyBlock(); markeSetzen(b2.days[4], "geplant", true);
    const r = wocheLuecken({ blocks: [b1, b2] });
    expect(r.map((x) => [x.bi, x.d])).toEqual([[1, 4]]);
  });

  it("chaque libellé de manque a ses cinq traductions", async () => {
    const auto = (await import("../../i18n.auto.js")).default;
    const extra = ["Name fehlt", "Funktion fehlt", "UNVOLLSTÄNDIG", "Kein Material nötig", "Ohne Fahrzeug"];
    for (const l of [...Object.values(LUECKE).map((x) => x.text), ...extra])
      for (const lang of ["fr", "en", "tr", "pl", "ro"])
        expect(auto[lang][l], `${lang} : ${l}`).toBeTruthy();
  });
});

describe("l'écran : la grille et le Kasten montrent le manque", () => {
  const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
  const CSS = readFileSync(path.join(process.cwd(), "src", "styles.js"), "utf8");

  it("la carte incomplète porte sa classe, son bandeau et la liste de ce qui manque", () => {
    expect(APP).toContain('(c.luecken.length?" wm-unvollstaendig":"")');
    expect(APP).toContain('data-anker="wochenplan.luecken"');
    expect(APP).toContain('data-anker="wochenplan.unvollstaendig"');
    // Le bordeaux est un jeton de la palette (plafond des couleurs en dur).
    expect(CSS).toContain(".wm-card.wm-unvollstaendig{border:2px solid ${C.bordeaux}");
    expect(CSS).toContain('bordeaux:"#7F1D1D"');
  });

  it("les états du compteur vivent avant le retour anticipé de la grille", () => {
    const a = APP.indexOf("function WochenboardGrid(");
    const kopf = APP.slice(a, APP.indexOf("if(!week)return null;", a));
    expect(kopf).toContain("const [nurLuecken,setNurLuecken]=useState(false);");
  });

  it("le Kasten nomme le manque de chaque jour et offre les deux marques", () => {
    expect(APP).toContain('data-anker="kasten.luecken"');
    expect(APP).toContain('setMarke(bi,d,"ohneMaterial",e.target.checked)');
    expect(APP).toContain('setMarke(bi,d,"ohneFahrzeug",e.target.checked)');
  });
});
