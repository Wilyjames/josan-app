// ============================================================
//  SZENARIO S96 · 05.09.2026 — « WERKSAUSGANG: WAS SICH EINSTELLT BLEIBT,
//  WAS SICH EINTRÄGT GEHT ». LA CELLULE « ABSCHLUSS » DU TABLEAU D'IMPACT.
//
//  CE QUE LE SCÉNARIO EXIGE (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S96,
//  ligne « Abschluss ») :
//    | Abschluss | les mois clos partent (ce sont des saisies) |
//    | `MonatsAbschluss` | 0 Abschluss — ET LA RÈGLE EST DITE À L'ÉCRAN |
//
//  CE QUI A ÉTÉ MESURÉ (rendu du mesureur, 05.09, `s96-98-voie5-jouer`) : la
//  cellule est rendue « non lue » — « aucun Monatsabschluss localisé ni
//  re-testé ». Le correcteur a relu les deux moitiés :
//   · la moitié CODE ÉTAIT TENUE : `state:monatsabschluss` est dans
//     `KOMPLETT_LEEREN` (demo/global.js, bloc « les deux doctrines du
//     Monatsabschluss », 03.09) — la sortie d'usine emporte le verrou — et
//     dans `ZUSATZ_BACKUP_KEYS` (lib/backup.js) — le filet le rend ;
//   · la moitié ÉCRAN N'EXISTAIT PAS : aucune des deux vues concernées ne
//     disait un mot du sort du verrou. `MonatsAbschluss` parle de la photo, de
//     l'écart, de la réouverture — jamais du reset. La carte « Sortie d'usine »
//     de System-Health énumère ce qui RESTE (Stammdaten, Fuhrpark, Lager,
//     Unterkünfte, Konten) et sa boîte de confirmation aussi : un mois fermé,
//     verrouillé, signé, se rouvrait sans qu'une seule ligne l'ait annoncé.
//
//  LE DÉFAUT EST DONC UN DÉFAUT D'ÉCRAN, ET IL EST DE CONSÉQUENCE : le
//  lendemain d'une sortie d'usine, la Lohnbuchhaltung retrouve son mois OUVERT
//  alors qu'elle l'avait fermé. Sans phrase, elle lit une PERTE là où il y a
//  une RÈGLE — et le premier réflexe devant une perte de paie est de refermer
//  à la main un mois dont les heures ne sont plus là.
//
//  CE QUI EST CONSTRUIT, ET LES QUATRE PREUVES :
//    ① la règle est écrite en pied du panneau, MOIS OUVERT (c'est l'état
//       d'après le reset : une phrase réservée au mois fermé serait invisible
//       exactement au moment où on la cherche) ;
//    ② elle y est aussi MOIS FERMÉ (celui qui va fermer sait ce qu'il risque) ;
//    ③ la boîte du Werksreset la dit AVANT le geste, dans les mêmes mots ;
//    ④ la règle dite est bien celle que le code applique : la clé est dans les
//       deux listes, celle qui vide et celle qui rend.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { KOMPLETT_LEEREN } from "../../demo/global.js";
import { ZUSATZ_BACKUP_KEYS } from "../../../lib/backup.js";
import { ABSCHLUSS_KEY } from "../repository.js";
import MonatsAbschluss from "../components/MonatsAbschluss.jsx";

const ICI = dirname(fileURLToPath(import.meta.url));
const DIAGNOSE = readFileSync(
  join(ICI, "..", "..", "diagnose", "components", "DiagnoseView.jsx"), "utf8");

const MONAT = "2026-09";

// LE TÉLÉGRAMME, PAS UNE PHRASE NEUVE. La règle se dit avec des clés que les
// cinq dictionnaires connaissent déjà (n°232 : `tt()` rend sa clé en allemand
// quand la traduction manque, et le lecteur turc lit l'allemand). Ce qu'on
// mesure est donc l'ASSEMBLAGE : « Monat geschlossen → Monat wieder öffnen »
// sous le mot « Werksreset ». Chaque morceau seul existe ailleurs dans l'écran ;
// c'est leur suite qui porte la règle.
// 24.12 : dite comme une règle. « Werksreset ausgeführt: Monat geschlossen → offen » se lisait comme un fait, sous un mois simplement rouvert.
const REGEL = "Nach einem Werksreset ist jeder geschlossene Monat wieder offen.";
const REGEL_KOPF = "Gut zu wissen";
const REGEL_DIAGNOSE = "tt(\"Monat geschlossen\") + \" → \" + tt(\"offen\")";
// La porte de réouverture est un LIBELLÉ DE BOUTON, et trois bancs voisins
// mesurent son absence pour dire qu'un profil n'a pas le droit. La ligne
// d'explication ne doit jamais la recopier — sinon ces bancs deviennent
// aveugles et l'écran promet une porte qu'il n'ouvre pas.
const TUER = "wieder öffnen";

const OFFEN = { monat: MONAT, status: "offen", verlauf: [] };
const ZU = {
  monat: MONAT, status: "geschlossen", erzwungen: false, notiz: null,
  geschlossenVon: "Lohnbuchhaltung", geschlossenAm: "2026-10-01T06:00:00.000Z",
  schnappschuss: { lohn: { mitarbeiter: 6, netMin: 6520, brutto: 12480.5, auszahlung: 11840.2 },
    offenBeimSchliessen: 0 },
  verlauf: [{ id: "v1", aktion: "geschlossen", akteur: "Lohnbuchhaltung",
    ts: "2026-10-01T06:00:00.000Z" }],
};

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
  queryClient.clear();
});

const rendre = (ab, { drole = "lohn", nurZustand = true } = {}) => {
  queryClient.setQueryData(["abschluss", MONAT], ab);
  return renderToStaticMarkup(
    <QueryClientProvider client={queryClient}>
      <MonatsAbschluss monat={MONAT} monatLabel="September 2026" pruefung={null}
        lohnRes={null} drole={drole} toast={null} goto={null}
        schreibRechte={null} nurZustand={nurZustand} />
    </QueryClientProvider>);
};

describe("S96 · la règle du verrou de paie est DITE à l'écran", () => {
  it("① mois OUVERT — l'état d'après le reset porte la règle", () => {
    const html = rendre(OFFEN);
    expect(html, "c'est bien le panneau du mois").toContain("MONATSABSCHLUSS");
    expect(html, "et le geste dont la règle parle est nommé").toContain(REGEL_KOPF);
    expect(html, "aucun Werksreset n'a eu lieu : l'écran ne le dit pas").not.toContain("Werksreset ausgeführt");
    expect(html,
      "après une sortie d'usine il n'existe plus AUCUN mois fermé : si la règle "
      + "ne se lit que dans le bloc `geschlossen`, elle est invisible au seul "
      + "moment où quelqu'un la cherche").toContain(REGEL);
  });

  it("② mois FERMÉ — celui qui ferme sait ce que la sortie d'usine emporte", () => {
    const html = rendre(ZU);
    expect(html, "le mois est bien montré fermé").toContain("geschlossen");
    expect(html, "et la règle y est aussi").toContain(REGEL);
  });

  it("③ la règle n'emprunte PAS le libellé de la porte de réouverture", () => {
    // Un profil sans le droit `abschluss` lit la règle et ne voit AUCUNE porte.
    const html = rendre(ZU, { drole: "einsatzleiter" });
    expect(html, "la règle est un fait de bureau, elle se lit sans droit")
      .toContain(REGEL);
    expect(html, "…mais rouvrir un mois de paie n'est pas son droit")
      .not.toContain(TUER);
  });

  it("④ la règle ne dépend ni du profil ni du mode d'affichage du panneau", () => {
    // `nurZustand` (S79, vue « Monat & Statistik ») et le mode Lohn-Monat
    // rendent le même pied de panneau : un Teamleiter à qui la matrice donne
    // `abschluss` lit la même règle que la Lohnbuchhaltung.
    expect(rendre(OFFEN, { drole: "teamleiter", nurZustand: true })).toContain(REGEL);
    expect(rendre(ZU, { drole: "master", nurZustand: false })).toContain(REGEL);
  });

  it("⑤ la boîte du Werksreset l'annonce AVANT le geste", () => {
    // KETTE : la boîte est un `frage()` monté dans `resetStarten` — on lit la
    // source, c'est la seule façon d'atteindre ce texte sans piloter l'écran.
    expect(DIAGNOSE,
      "la boîte énumérait ce qui RESTE et taisait le sort des mois clos")
      .toContain(REGEL_DIAGNOSE);
    const i = DIAGNOSE.indexOf(REGEL_DIAGNOSE);
    const j = DIAGNOSE.indexOf("wort: tt(\"WERKSRESET\")");
    expect(i > 0 && j > i,
      "…et elle le dit dans la boîte qui exige le mot WERKSRESET, pas ailleurs")
      .toBe(true);
  });

  it("⑥ la carte « Sortie d'usine » ne montre plus le NOM DE LA CLÉ", () => {
    // Doctrine `lib/resetMeldung.js` (R26 ⒜⒢, 03.09) : « le toast nomme la
    // DATE de la photo qui fait foi, jamais la clé technique ». La carte
    // affichait encore `{WERKSRESET_BACKUP_KEY}` en clair.
    const debut = DIAGNOSE.indexOf("Vollbackup vorher:\")}");
    const ligne = DIAGNOSE.slice(debut, DIAGNOSE.indexOf("</span>", debut));
    expect(ligne.includes("{WERKSRESET_BACKUP_KEY}"),
      "la clé ne dit rien à personne et ne prouve rien — elle existe même vide")
      .toBe(false);
    expect(ligne, "c'est la DATE de la photo qui s'y trouve qui est nommée")
      .toContain("tsLabel(resetBackup.erstelltAm)");
  });

  it("⑦ la règle DITE est celle que le code APPLIQUE — les deux listes", () => {
    expect(KOMPLETT_LEEREN,
      "« der Werksreset nimmt ihn mit » : la clé est bien dans ce qui se vide")
      .toContain(ABSCHLUSS_KEY);
    expect(ZUSATZ_BACKUP_KEYS,
      "« das Vollbackup gibt ihn zurück » : et bien dans ce que la photo emporte")
      .toContain(ABSCHLUSS_KEY);
  });
});
