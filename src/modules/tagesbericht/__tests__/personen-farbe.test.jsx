// ============================================================
//  TAGESBERICHT · LA COULEUR D'UNE PERSONNE SUR LES TROIS ÉCRANS (26.11.2026, lot « jeton + couleurs »).
//  Constat prod : `tagesbericht_personen` n'a aucune ligne, donc `person.farbe` n'est jamais posée ;
//  le Cockpit (PersonenKarten, farbeFuer) tourne sur REGISTERFARBEN, Teamkalender et Lesen ne donnaient
//  AUCUNE couleur. Sous la clé `tagesbericht:design` SEULEMENT, Kalender et Lesen lisent la même farbeFuer
//  (../farben.js) : la même personne a la même couleur sur les trois écrans.
//   ① clé AN : même `tb-farbe-<key>` pour un même profil_id dans Cockpit, Kalender et Lesen (sans farbe, et avec une farbe posée) ;
//   ② clé AUS (absente, « aus », autre valeur) : Kalender et Lesen n'ajoutent AUCUNE classe — les octets d'hier ;
//   ③ farbeFuer vient d'un module non-composant, PersonenKarten la réexporte (mêmes valeurs).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

vi.mock("../hooks.js", () => ({
  useTeam: () => ({ team: null, laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: () => Promise.resolve(null), laeuft: false, fehler: null }),
}));
vi.mock("../components/MeinTagesbericht.jsx", () => ({ default: function MeinTagesbericht() { return null; } }));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import PersonenKarten, { farbeFuer as farbeAusKarten } from "../components/PersonenKarten.jsx";
import TeamKalender from "../components/TeamKalender.jsx";
import PersonLeser from "../components/PersonLeser.jsx";
import { farbeFuer } from "../farben.js";
import { REGISTERFARBEN } from "../konstanten.js";

const MODUL = { "tagesbericht:modul": "an" };
const DESIGN = { ...MODUL, "tagesbericht:design": "an" };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
afterEach(() => karte(undefined));

const IDS = ["p-mia", "p-tom", "p-lena", "p-ben", "p-ida"];
const personVon = (id) => (id === "p-ida" ? { farbe: "rubin" } : null);   // une seule farbe posée ; les autres comme en prod
const TEAM = { standard: { von: "09:00", bis: "17:00" },
  personen: IDS.map((id) => ({ profil_id: id, email: `${id.slice(2)}@example.test`, person: personVon(id), funktionen: [], tage: [] })) };

const cockpit = () => renderToStaticMarkup(<PersonenKarten personen={IDS.map((id) => ({ profil_id: id, name: id.slice(2),
  farbe: (personVon(id) && personVon(id).farbe) || null, quoteText: "", letzterTagText: "", funktionen: [] }))} />);
const kalender = () => renderToStaticMarkup(<TeamKalender team={TEAM} von="2026-11-23" bis="2026-11-27" heute="2026-11-25" />);
const leser = () => renderToStaticMarkup(<PersonLeser profil={null} personen={TEAM.personen} />);

/** profil_id → classes tb-farbe-* de la balise qui porte l'attribut (carte / ligne) et de son monogramme. */
function farben(html, attr) {
  const out = {};
  for (const id of IDS) {
    const a = html.indexOf(`${attr}="${id}"`);
    expect(a, `${attr}="${id}"`).toBeGreaterThan(-1);
    const start = html.lastIndexOf("<", a);
    const mono = html.indexOf("tb-monogramm", a);
    const stueck = html.slice(start, html.indexOf(">", mono) + 1);
    out[id] = [...new Set(stueck.match(/tb-farbe-[a-z]+/g) || [])];
  }
  return out;
}

describe("① clé `tagesbericht:design` AN : la même couleur pour un même profil_id sur Cockpit, Kalender et Lesen", () => {
  it("chaque personne a UNE couleur du registre, la même sur les trois écrans (farbe posée ou rotation stable)", () => {
    karte(DESIGN);
    // M8 design3c : sous la clé, le monogramme du Kalender vit dans la colonne des noms (data-profil-name), à côté du
    //  cadre qui défile ; la rangée (data-profil) garde son nom pour le lecteur d'écran
    const c = farben(cockpit(), "data-person"), k = farben(kalender(), "data-profil-name"), l = farben(leser(), "data-profil");
    const keys = REGISTERFARBEN.map((f) => f.key);
    for (const id of IDS) {
      const erwartet = `tb-farbe-${farbeFuer(id, personVon(id) && personVon(id).farbe)}`;
      expect(c[id], `Cockpit ${id}`).toEqual([erwartet]);
      expect(k[id], `Kalender ${id}`).toEqual([erwartet]);
      expect(l[id], `Lesen ${id}`).toEqual([erwartet]);
      expect(keys).toContain(erwartet.slice("tb-farbe-".length));
    }
    expect(c["p-ida"]).toEqual(["tb-farbe-rubin"]);
    expect(new Set(IDS.map((id) => c[id][0])).size).toBeGreaterThan(1);   // la rotation se répartit
  });
});

describe("② clé AUS : Kalender et Lesen sans classe ajoutée (l'écran d'hier)", () => {
  it.each([
    ["absente", MODUL],
    ["« aus »", { ...MODUL, "tagesbericht:design": "aus" }],
    ["autre valeur", { ...MODUL, "tagesbericht:design": "AN" }],
    ["sans carte", undefined],
  ])("%s : seule la farbe posée colore, mêmes octets que sans la clé", (_n, k) => {
    karte(MODUL);
    const hier = [kalender(), leser()];
    karte(k);
    const jetzt = [kalender(), leser()];
    expect(jetzt).toEqual(hier);
    const kf = farben(jetzt[0], "data-profil"), lf = farben(jetzt[1], "data-profil");
    for (const id of IDS) {
      const soll = id === "p-ida" ? ["tb-farbe-rubin"] : [];
      expect(kf[id], `Kalender ${id}`).toEqual(soll);
      expect(lf[id], `Lesen ${id}`).toEqual(soll);
    }
  });
});

describe("③ farbeFuer : module non-composant, réexportée par PersonenKarten", () => {
  it("mêmes valeurs par les deux portes", () => {
    expect(farbeAusKarten).toBe(farbeFuer);
    expect(farbeFuer("p-ben", "kein-jeton")).toBe(farbeFuer("p-ben", null));
    expect(farbeFuer("p-ben", "rubin")).toBe("rubin");
  });
});
