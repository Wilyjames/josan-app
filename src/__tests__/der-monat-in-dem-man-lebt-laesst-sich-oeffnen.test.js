// ============================================================
//  LE MOIS DANS LEQUEL ON VIT S'OUVRE — K-1417, décision de Wilfrid du
//  02.09.2026.
//
//  CE QUI L'A FAIT NAÎTRE : Wilfrid, à l'écran, en production : « dans
//  monat&statistique ca spingen d aout a decembre ce n est pas normal », puis,
//  de lui-même : « je ne sais pas si c est parcequ il ya que des datens pour
//  ces mois la..si c est le cas c est que c est normal ». Reproduit dans son
//  navigateur, sa session : août 2026 → › décembre 2026 → › janvier 2027.
//
//  Son hypothèse était JUSTE : la barre ne liste que les mois qui portent une
//  Schicht planifiée, et septembre, octobre, novembre 2026 n'en portent
//  aucune. Le saut dit la vérité des données.
//
//  CE QUI RESTAIT FAUX : le mois COURANT était donc inatteignable tant qu'il
//  était vide — on ne pouvait pas ouvrir le mois où l'on est, ni y lire le
//  zéro qui est la réponse juste. Deux sondes rouges de la ronde
//  (schirm|lohn-bord-mois-un-jour, schirm|lohn-bord-mois-vide-taux-null)
//  attendaient exactement cela depuis que le calendrier a basculé.
//
//  CE BANC LIT LE TEXTE DES DEUX SOURCES : la barre de « Monat & Statistik »
//  (src/legacy/App.jsx, MonatView) et celle du Lohn-Monat
//  (src/modules/lohn/components/LohnBereich.jsx, MonatTab). Il tient trois
//  choses à la fois : le mois courant entre toujours ; les mois vides du
//  PASSÉ n'entrent pas (la barre dit ce qui a eu lieu) ; et l'atterrissage ne
//  bouge pas, sinon l'écran s'ouvrirait sur un mois vide et l'on croirait
//  tout perdu.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
// « process » n'est pas un global du navigateur : ce banc lit des FICHIERS,
// il tourne sous Node et le dit — sans cet import la Porte est ROUGE dès P1.
import process from "node:process";
import { monateVerfuegbar } from "../modules/lohn/logic.js";

const lies = (...p) => readFileSync(join(process.cwd(), ...p), "utf8");
const APP = lies("src", "legacy", "App.jsx");
const LOHN = lies("src", "modules", "lohn", "components", "LohnBereich.jsx");

/** Le bloc de la fonction nommée, jusqu'à la fonction suivante. */
function block(quelle, anfang) {
  const i = quelle.indexOf(anfang);
  expect(i, `bloc introuvable : ${anfang}`).toBeGreaterThan(-1);
  return quelle.slice(i, i + 4000);
}

describe("le mois dans lequel on vit s'ouvre (K-1417)", () => {
  it("① Monat & Statistik : la barre ajoute le mois courant à ceux qui portent des données", () => {
    const b = block(APP, "function MonatView(");
    expect(b).toMatch(/const monateMitDaten\s*=\s*useMemo/);
    expect(b).toMatch(/const monatJetzt\s*=\s*monthKey\(new Date\(\)\)/);
    expect(b).toMatch(/monateMitDaten\.includes\(monatJetzt\)\s*\?\s*monateMitDaten\s*:\s*\[\.\.\.monateMitDaten,\s*monatJetzt\]\.sort\(\)/);
  });

  it("② Monat & Statistik : on atterrit là où l'on atterrissait — jamais sur un mois vide", () => {
    const b = block(APP, "function MonatView(");
    expect(b).toMatch(/useState\(\(\)\s*=>\s*monateMitDaten\.includes\(monatJetzt\)\s*\?\s*monatJetzt\s*:\s*\(monateMitDaten\[0\]/);
  });

  it("③ Lohn-Monat : même règle, même horloge, au même seul endroit", () => {
    const b = block(LOHN, "function MonatTab(");
    expect(b).toMatch(/const monateMitDaten = useMemo\(\(\) => monateVerfuegbar\(einsaetze\)/);
    expect(b).toMatch(/monateMitDaten\.includes\(monatJetzt\) \? monateMitDaten : \[\.\.\.monateMitDaten, monatJetzt\]\.sort\(\)/);
    expect(b).toMatch(/monateMitDaten\[monateMitDaten\.length - 1\]/);
  });

  it("④ monateVerfuegbar reste PURE : aucune horloge dedans, ses bancs ne dépendent pas du jour", () => {
    const logic = lies("src", "modules", "lohn", "logic.js");
    const i = logic.indexOf("export function monateVerfuegbar");
    const corps = logic.slice(i, logic.indexOf("\n}", i));
    expect(corps).not.toMatch(/new Date\(\)|Date\.now|heuteIso/);
    // monthKey lit un objet Date (jamais une chaîne) — comme l'écran le fait.
    expect(monateVerfuegbar([
      { date: new Date(2026, 7, 3), wirk: { zaehlt: true } },
      { date: new Date(2026, 11, 7), wirk: { zaehlt: true } },
      { date: new Date(2026, 7, 10), wirk: { zaehlt: true } },
    ])).toEqual(["2026-08", "2026-12"]);
  });

  it("⑤ les mois vides du PASSÉ n'entrent pas — la barre dit ce qui a eu lieu, plus aujourd'hui", () => {
    // La règle écrite ne comble aucun trou : elle n'ajoute qu'UN mois, le courant.
    for (const [nom, b] of [["MonatView", block(APP, "function MonatView(")], ["MonatTab", block(LOHN, "function MonatTab(")]]) {
      expect(b, nom).not.toMatch(/while\s*\(|fuellen|combler|luecke/i);
      const zusaetze = [...b.matchAll(/\[\.\.\.monateMitDaten,\s*monatJetzt\]/g)];
      expect(zusaetze.length, `${nom} : un seul mois ajouté, le courant`).toBe(1);
    }
  });
});
