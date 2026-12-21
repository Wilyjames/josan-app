// ============================================================
//  HF P12 · ZÄHLER (M6.diag, demande M6 après M3 okl1) — le titre « Abgelegte Abrechnungen (n) ».
//  Constat (capture ei5c) : sous la clé `lohn:abrechnungen_gruppen` AN, une entrée vide (null) dans
//  state:lohn est sautée par le fabricant (lohnabrechnungen.js, `if (!l) continue`), mais le titre
//  comptait `lohn.length` : « (6) » pour 5 lignes.
//  MÊME clé, rien de neuf :
//   AN  : le titre compte les éléments non vides — le même filtre que le fabricant ;
//   AUS : l'expression de la prod, `lohn.length`, et le groupement d'avant (qui tombe sur le trou,
//         comme aujourd'hui).
//  Les VRAIES lignes d'App.jsx sont exécutées (socle lot-c). Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { zeile, ausfuehren } from "../lot-c-app-1111/_app.js";
import { lohnabrechnungenGruppen } from "../../modules/lohn/lohnabrechnungen.js";
import { abrechnungenGruppenAn, abrechnungenGruppenSetzen, ABRECHNUNGEN_GRUPPEN } from "../../modules/lohn/abrechnungenGruppenSchalter.js";

const B = (id, maId, name, monat) => ({ id, maId, name, monat, fileId: "f-" + id, fname: `Lohn_${monat}_${id}.pdf` });
const LOHN = [B("t1", "t-ma-1", "Testperson Alpha", "2026-10"), B("t2", "t-ma-1", "Testperson Alpha", "2026-09"), null,
  B("t3", "t-ma-2", "Testperson Beta", "2026-10"), B("t4", "t-ma-3", "Testperson Gamma", "2026-10"), B("t5", "", "Testperson Gamma", "2026-08")];
const SAUBER = LOHN.filter(Boolean);
const MAS = [];
const kopfName = (k, list) => (MAS.find((m) => m.id === k) || {}).name || (list[0] && list[0].name) || k;

//  La ligne du titre, exécutée telle quelle : on en sort le gabarit `t={`…`}`.
const TITEL_ZEILE = zeile("Abgelegte Abrechnungen (");
const gabarit = TITEL_ZEILE.slice(TITEL_ZEILE.indexOf("t={`") + 3, TITEL_ZEILE.lastIndexOf("`}") + 1);
const titel = (lohn, an) => ausfuehren(`return ${gabarit};`, { lohn, abrechnungenGruppenAn: () => an });
//  La ligne du groupement, exécutée telle quelle.
const gruppen = (lohn, an) => ausfuehren(`${zeile("const passt=(n)=>")}\nreturn abrGruppen;`,
  { q: "", lohn, mas: MAS, kopfName, lohnabrechnungenGruppen, abrechnungenGruppenAn: () => an });
const zeilen = (g) => g.reduce((n, [, l]) => n + l.length, 0);

afterEach(() => abrechnungenGruppenSetzen(null));

describe("HF P12 · le compteur du titre suit la clé P12", () => {
  it("la clé est celle de P12, AUS par défaut", () => {
    expect(ABRECHNUNGEN_GRUPPEN).toBe("lohn:abrechnungen_gruppen");
    expect(abrechnungenGruppenAn()).toBe(false);
  });

  it("AN, une entrée vide : titre (5) et 5 lignes — le titre et la liste disent le même nombre", () => {
    expect(titel(LOHN, true)).toBe("Abgelegte Abrechnungen (5)");
    const g = gruppen(LOHN, true);
    expect(zeilen(g)).toBe(5);
    expect(g.map(([k]) => k)).toEqual(["t-ma-1", "t-ma-2", "t-ma-3", "Testperson Gamma"]);
  });

  it("AN, liste saine : le compte est celui d'aujourd'hui", () => {
    expect(titel(SAUBER, true)).toBe(`Abgelegte Abrechnungen (${SAUBER.length})`);
    expect(titel([], true)).toBe("Abgelegte Abrechnungen (0)");
  });

  it("AUS : comme aujourd'hui — le titre compte lohn.length, et le groupement d'avant tombe sur le trou", () => {
    expect(titel(LOHN, false)).toBe("Abgelegte Abrechnungen (6)");
    expect(titel(SAUBER, false)).toBe("Abgelegte Abrechnungen (5)");
    expect(() => gruppen(LOHN, false)).toThrow(TypeError);
    expect(zeilen(gruppen(SAUBER, false))).toBe(5);
  });

  it("le source : la branche AUS est l'expression de la prod, mot pour mot ; une seule ligne de titre", () => {
    expect(TITEL_ZEILE).toContain("<Sec n=\"≡\" t={`Abgelegte Abrechnungen (${abrechnungenGruppenAn()?lohn.filter(Boolean).length:lohn.length})`}>");
    expect(gabarit.endsWith(":lohn.length})`")).toBe(true);
  });
});
