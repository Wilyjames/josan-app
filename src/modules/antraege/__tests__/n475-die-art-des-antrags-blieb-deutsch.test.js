// ============================================================
//  n°475 — L'HOMME CHOISISSAIT SON TYPE DE CONGÉ DANS SA LANGUE ET LE
//  RELISAIT EN ALLEMAND.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°10 : « le type d'un Antrag reste en allemand »).
//
//  CE QUI SE PASSAIT. La liste du modal propose les quatre types TRADUITS
//  (`{["Urlaub","Unbezahlt frei","Fortbildung","Sonstiges"].map(a => <option
//  value={a}>{tt(a)}</option>)}`), mais la VALEUR est le mot allemand — et
//  c'est la bonne façon de GARDER : l'allemand est la langue du magasin, comme
//  pour les statuts et les cloches, et c'est l'écran qui traduit. Ce qui
//  manquait était la façon de MONTRER. Le modal colle le type en tête du
//  détail (`${art}${detail ? " – " + detail : ""}`) et les deux écrans
//  affichaient `a.detail` NU : un homme qui avait choisi « Concediu » relisait
//  « Urlaub – Familienfeier », sur sa propre demande.
//
//  LE CORRECTIF ne réécrit rien au magasin, donc les demandes déjà déposées se
//  montrent elles aussi dans la langue du lecteur, sans migration.
//  `antragDetailTeile` découpe ce qui se traduit (le type, une clef de
//  dictionnaire fermée) de ce qui ne se traduit jamais (le texte de l'homme),
//  et les deux écrans de l'hôte traduisent le premier comme ils traduisent
//  déjà `statusInfo().label`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { URLAUB_ARTEN, antragDetailTeile } from "../logic.js";
import { tt, setActiveLang } from "../../../i18n.js";

const RACINE = join(import.meta.dirname, "..", "..", "..", "..");
const lis = (p) => readFileSync(join(RACINE, p), "utf8");
const APP = "src/legacy/App.jsx";

describe("n°475 · le type d'un Urlaubsantrag se garde en allemand et se montre traduit", () => {
  it("① les quatre types sont ceux du modal, et pas une liste réécrite à côté", () => {
    const app = lis(APP);
    const m = /\{\["Urlaub","Unbezahlt frei","Fortbildung","Sonstiges"\]\.map/.exec(app);
    expect(m, "la liste du modal est bien celle-là").toBeTruthy();
    expect(URLAUB_ARTEN).toEqual(["Urlaub", "Unbezahlt frei", "Fortbildung", "Sonstiges"]);
  });

  it("② le découpage rend la clef à traduire et le texte de l'homme, séparés", () => {
    expect(antragDetailTeile({ art: "Fortbildung", detail: "Fortbildung – Schweißkurs" }))
      .toEqual({ art: "Fortbildung", text: " – Schweißkurs" });
    expect(antragDetailTeile({ art: "Urlaub", detail: "Urlaub" }))
      .toEqual({ art: "Urlaub", text: "" });
    // Une demande d'avant, dont le détail ne porte pas le type en tête.
    expect(antragDetailTeile({ art: "Sonstiges", detail: "Umzug" }))
      .toEqual({ art: "Sonstiges", text: " – Umzug" });
  });

  it("③ sans type connu, rien n'est deviné : le détail passe mot pour mot", () => {
    for (const a of [{ detail: "Krank 2026-12-01" }, { art: "", detail: "Tausch: 2026-12-02" },
      { art: "Ferien", detail: "Ferien – nein" }, {}, null]) {
      const d = antragDetailTeile(a);
      expect(d.art, JSON.stringify(a)).toBe(null);
      expect(d.text).toBe(String((a && a.detail) || ""));
    }
  });

  it("④ les quatre types ont leur mot dans les six langues — sinon traduire ne sert à rien", () => {
    for (const langue of ["de", "fr", "en", "tr", "pl", "ro"]) {
      setActiveLang(langue);
      for (const art of URLAUB_ARTEN) {
        const mot = tt(art);
        expect(mot, `${art} en ${langue}`).toBeTruthy();
        if (langue !== "de") expect(mot, `${art} n'est pas traduit en ${langue}`).not.toBe(art);
      }
    }
    setActiveLang("de");
  });

  it("⑤ les deux écrans de l'hôte montrent le type traduit, et le texte nu", () => {
    const app = lis(APP);
    expect(app, "le découpage vient du module, il n'est pas recopié dans l'hôte")
      .toContain("antragDetailTeile } from \"../modules/antraege/index.js\"");
    const spuren = [...app.matchAll(/const d=antragDetailTeile\(a\);\s*\n?\s*return <>\{d\.art\?tt\(d\.art\):""\}\{d\.text\}<\/>;/g)];
    expect(spuren.length, "l'écran de la Dispo et celui du Mitarbeiter").toBe(2);
    expect(app, "et plus personne n'affiche le détail nu")
      .not.toContain('<div className="antrag-d">{a.detail}</div>');
    expect(app).not.toContain('<span className="antr-detail">{a.detail}');
  });
});
