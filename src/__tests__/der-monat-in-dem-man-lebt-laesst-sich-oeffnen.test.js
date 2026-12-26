// ============================================================
//  LE MOIS DANS LEQUEL ON VIT S'OUVRE — K-1417, décision de Proprietaire du
//  02.09.2026.
//
//  CE QUI L'A FAIT NAÎTRE : Proprietaire, à l'écran, en production : « dans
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
import { koerperAb } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { join } from "node:path";
// « process » n'est pas un global du navigateur : ce banc lit des FICHIERS,
// il tourne sous Node et le dit — sans cet import la Porte est ROUGE dès P1.
import process from "node:process";
import { monateVerfuegbar } from "../modules/lohn/logic.js";
import { ft3Monat } from "../lib/fixTranche3_1208.js";
import { heuteMonat, monthKey } from "../lib/dates.js";

const lies = (...p) => readFileSync(join(process.cwd(), ...p), "utf8");
const APP = lies("src", "legacy", "App.jsx");
const LOHN = lies("src", "modules", "lohn", "components", "LohnBereich.jsx");

/** Le bloc de la fonction nommée, jusqu'à la fonction suivante. */
function block(quelle, anfang) {
  const i = quelle.indexOf(anfang);
  expect(i, `bloc introuvable : ${anfang}`).toBeGreaterThan(-1);
  //  Les tetes portent des parametres destructures, parfois `}) {` avec
  //  espace : la premiere paire d accolades est la destructuration (tete),
  //  la suivante est le corps — la fenetre rend les deux.
  const kopf = koerperAb(quelle, i);
  return kopf + koerperAb(quelle, i + kopf.length);
}

describe("le mois dans lequel on vit s'ouvre (K-1417)", () => {
  it("① Monat & Statistik : la barre ajoute le mois courant à ceux qui portent des données", () => {
    const b = block(APP, "function MonatView(");
    expect(b).toMatch(/const monateMitDaten\s*=\s*useMemo/);
    // 10.12 — bd391de374 (n°29, app:fix_tranche3_1208) : l'horloge passe par ft3Monat — AUS = monthKey(new Date())
    // comme hier, AN = le mois de Berlin. Les deux rendent LE MOIS COURANT : c'est ce qui est vérifié ici.
    expect(b).toMatch(/const monatJetzt\s*=\s*ft3Monat\(ft3\(\)\)/);
    expect(ft3Monat(false)).toBe(monthKey(new Date()));
    expect(ft3Monat(true)).toBe(heuteMonat());
    expect(b).toMatch(/monateMitDaten\.includes\(monatJetzt\)\s*\?\s*monateMitDaten\s*:\s*\[\.\.\.monateMitDaten,\s*monatJetzt\]\.sort\(\)/);
  });

  it("② Monat & Statistik : on atterrit là où l'on atterrissait — jamais sur un mois vide", () => {
    const b = block(APP, "function MonatView(");
    // 26.12 — un mois demandé par Wily (wilyMonat) passe d'abord, mais seulement s'il porte des données : jamais un mois vide.
    expect(b).toMatch(/useState\(\(\)\s*=>\s*monateMitDaten\.includes\(wilyMonat\("monat"\)\)\s*\?\s*wilyMonat\("monat"\)\s*:\s*monateMitDaten\.includes\(monatJetzt\)\s*\?\s*monatJetzt\s*:\s*\(monateMitDaten\[0\]/);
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
    // La règle écrite ne comble aucun trou : le mois COURANT s'ajoute une fois,
    // et rien ne va chercher les mois vides d'avant.
    for (const [nom, b] of [["MonatView", block(APP, "function MonatView(")], ["MonatTab", block(LOHN, "function MonatTab(")]]) {
      // 18.11.2026 · DÉCISION DU PROPRIÉTAIRE (QCM, « Mois vide » : « Combler entre deux mois ») — K-1417 est desserré sur
      // UN point, dans le Lohn-Monat seul et sous la clé lohn:monat_liste_lueckenlos_1118 (AUS par défaut) : un mois vide
      // ENTRE deux mois de la barre devient ouvrable, par UN appel à `monateLueckenlos` (modules/lohn/monatListe.js, banc
      // lohn-1117/monat-liste-lueckenlos). Rien avant le premier mois, rien après le dernier ; clé éteinte, la barre
      // est celle de K-1417. « Monat & Statistik » (MonatView) n'est pas touché. Tout AUTRE comblement reste interdit.
      const ohneEntscheid1118 = nom === "MonatTab" ? b.replace(/monateLueckenlos\(/, "").replace(/\/\/ 18\.11\.2026 \(Inhaber\)[^\n]*/, "") : b;
      if (nom === "MonatTab") expect((b.match(/monateLueckenlos\(/g) || []).length, "MonatTab : un seul appel, celui de la décision du 18.11").toBe(1);
      expect(ohneEntscheid1118, nom).not.toMatch(/while\s*\(|fuellen|combler|luecke/i);
      const zusaetze = [...b.matchAll(/\[\.\.\.monateMitDaten,\s*monatJetzt\]/g)];
      expect(zusaetze.length, `${nom} : le mois courant ajouté une seule fois`).toBe(1);
    }
  });

  // ============================================================
  //  ⑥ RESSERRÉ LE 06.09.2026 — DÉCISION 43.
  //
  //  « Barre des mois du Lohn (S20) : le mois suivant est toujours offert, vide
  //  s'il n'a pas d'Einsatz — lecture seule tant qu'il est vide. »
  //  (ENTSCHEIDUNGEN-26-2026-09-05.md, décision 43.)
  //
  //  ⑤ tenait « un seul mois ajouté, le courant » : c'était la mesure du 02.09,
  //  quand la barre s'arrêtait au dernier mois qui portait une Schicht. La
  //  décision 43 en offre UN de plus, et un seul — le suivant. K-1417 n'est pas
  //  desserré pour autant : ⑤ garde son compte, l'ajout du mois courant reste
  //  unique, et la barre ne comble toujours aucun trou du passé.
  // ============================================================
  it("⑥ Lohn-Monat : le mois SUIVANT est toujours offert, et un seul (décision 43)", () => {
    const b = block(LOHN, "function MonatTab(");
    expect(b, "la barre part de la liste K-1417, puis ajoute le pas suivant")
      .toMatch(/const folge = folgeMonat\(letzter\)/);
    expect(b).toMatch(/monateMitJetzt\.includes\(folge\) \? monateMitJetzt : \[\.\.\.monateMitJetzt, folge\]/);
    const folgen = [...b.matchAll(/\[\.\.\.monateMitJetzt,\s*folge\]/g)];
    expect(folgen.length, "un seul mois de plus — la barre reste finie").toBe(1);
    // …et il est en LECTURE SEULE tant qu'il n'a pas d'Einsatz : un mois du
    // futur vide ne se photographie pas et n'exporte pas.
    // 01.10.2026 : cette ligne se cherche dans TOUT le fichier et non dans la
    // fenêtre de quatre mille signes de `block()`. La fenêtre était un raccourci,
    // pas une règle : l'update 10 a ajouté en tête de MonatTab l'appel à
    // l'agrégateur unique et son commentaire, et la ligne du mois en lecture
    // seule est sortie de la fenêtre sans avoir bougé d'un caractère. Elle est
    // unique dans le fichier, donc la chercher partout dit la même chose sans
    // dépendre de la longueur d'un commentaire.
    expect(LOHN).toMatch(/const nurLesen = !monateMitDaten\.includes\(mk\) && mk > monatJetzt/);
    expect([...LOHN.matchAll(/const nurLesen = /g)].length,
      "une seule définition du mois en lecture seule").toBe(1);
  });

  it("⑦ `folgeMonat` construit le mois d'après en heure LOCALE (n°252)", () => {
    const i = LOHN.indexOf("const folgeMonat = (mk)");
    expect(i, "la règle vit à un seul endroit, au module").toBeGreaterThan(-1);
    const corps = LOHN.slice(i, LOHN.indexOf("\n};", i));
    // `new Date(+m[1], +m[2], 1)` — jamais `new Date("2026-13-01")` ni une
    // arithmétique sur la chaîne : minuit UTC rendrait le mois d'AVANT à
    // l'ouest de Greenwich, et une frontière de mois ne se franchit pas à
    // cause d'un fuseau.
    expect(corps).toMatch(/new Date\(\+m\[1\], \+m\[2\], 1\)/);
    expect(corps, "une clé illisible ne fabrique aucun mois").toMatch(/:\s*null/);
  });
});
