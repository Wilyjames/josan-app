// ============================================================
//  LAUF 4 · LOT K7 · LE RELEVÉ DOIT HONORER SA PROPRE SIGNATURE (14.10.2026).
//
//  LA FAUTE, trouvée en lisant les 159 noms de lecteur du mandat de reprise.
//  `ankerPruefen` consulte le registre signé du LAUF 3
//  (docs/AUTOPILOT/VT2609/ANKER-RESOLUTION-LAUF3.json) puis FILTRE ses cibles
//  sur le relevé du code : `(R[n] || []).filter((x) => C.has(x))`. Le relevé
//  ne porte que des valeurs de `data-anker`/`data-testid`. Or le LAUF 3 a
//  signé une résolution d'une AUTRE forme : `"lohn-monat": ["classe .lm-det"]`.
//  Une classe n'est jamais dans le relevé, donc le filtre la jette, et le
//  module déclare « n'est dans aucun des trois relevés … ni tranché par
//  ANKER-RESOLUTION-LAUF3.json » — alors qu'il VIENT de le lire et que la
//  ligne y est. Une décision signée, annulée en silence par l'instrument qui
//  la cite.
//
//  CE QUE LE FILTRE PROTÈGE, et qui reste debout : une entrée signée dont la
//  cible a DISPARU du code doit tomber. On ne retire donc pas la vérification,
//  on la fait DANS LA NOTATION DE LA CIBLE : `classe .X` se vérifie sur les
//  `className` de `src`, `attribut [data-x]` sur les attributs. Ce qui ne se
//  vérifie pas tombe comme avant. On ne devine toujours rien ; on lit l'endroit
//  que la cible nomme elle-même.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { ankerPruefen, ankerRegister, codeAnker } from "../../../scripts/v10/lauf4/code-anker.mjs";

describe("LAUF 4 · le relevé des ancres honore le registre signé du LAUF 3", () => {
  it("① aucune entrée signée du registre n'est jetée en silence", () => {
    const jetees = [];
    for (const nom of Object.keys(ankerRegister())) {
      const r = ankerPruefen(nom);
      if (r.vorschlag) jetees.push(`${nom} -> ${JSON.stringify(ankerRegister()[nom])}`);
    }
    expect(jetees, `entrées signées que l'instrument annule : ${jetees.join(" ; ")}`).toEqual([]);
  });

  it("② « lohn-monat » rend la classe signée, avec le fichier:ligne qui la porte", () => {
    const r = ankerPruefen("lohn-monat");
    expect(r.vorschlag).toBeUndefined();
    expect(r.anker).toEqual(["classe .lm-det"]);
    expect(r.aus).toBe("lohn-monat");
    expect(r.wie).toBe("klasse");
    // la preuve est locale : le fichier cité porte bien la classe
    expect(r.quelle).toMatch(/^src\/.+:\d+$/);
    const [datei, zeile] = r.quelle.split(":");
    const ligne = readFileSync(join(RACINE, datei), "utf8").split("\n")[Number(zeile) - 1];
    expect(ligne).toMatch(/\blm-det\b/);
  });

  it("③ la garde de régression tient : une cible absente du code tombe encore", () => {
    const faux = { "nom-invente": ["ancre-qui-nexiste-pas"], "classe-morte": ["classe .nexiste-pas-du-tout"] };
    for (const nom of Object.keys(faux)) {
      const r = ankerPruefen(nom, { register: faux });
      expect(r.vorschlag, `${nom} aurait dû rester une proposition`).toEqual([nom]);
    }
  });

  it("④ les trois façons du push 18 sont intactes", () => {
    const C = codeAnker();
    expect(C.size).toBeGreaterThanOrEqual(2286);
    expect(ankerPruefen("tutorial.kapitel-hier").wie).toBe("ausdruck");
    expect(ankerPruefen("nk.geste.schliessen").wie).toBe("prop");
    expect(ankerPruefen("akte.schirm").vorschlag).toBeUndefined();
  });
});

// ============================================================
//  LE RELEVÉ DOIT VOIR CE QUE LE JOUEUR RÉSOUT (14.10.2026, cinquième faute).
//
//  Mesure de la fenêtre « Ancres d'app » (docs/AUTOPILOT/VT2609/LAUF-4/
//  ANCRES-APP/00-LE-RELEVE-EST-PLUS-AVEUGLE-QUE-LE-JOUEUR.md), recomptée ici
//  avant d'y croire, et exacte : le joueur et le juge cherchent une ancre sous
//  QUATRE écritures — `data-anker`, `data-testid`, `#id` et `data-geste`
//  (scripts/v10/lauf4/ecran/seite.mjs:5 et :52, cette dernière ajoutée sur
//  décision de la coordination du 13.10 avec ce motif : « une ancre que l'APP
//  POSE elle-même et que l'exécuteur ignore fabrique des “sans ancre” FAUX »).
//  Le relevé en lit trois, ET PAS LES MÊMES : il voit `data-anker={…}` mais pas
//  `data-testid={…}` (52 dans src/), et il ignore `data-geste` (9 + 1).
//  62 attributs sur 17 fichiers sont jouables et invisibles.
//
//  C'EST LE MÊME SENS DANGEREUX QUE MES TROIS SOUS-COUVERTURES : un objet que
//  le joueur sait atteindre est déclaré sans ancre, et on pose une SECONDE
//  ancre à côté de celle qui marchait déjà.
// ============================================================
describe("LAUF 4 · le relevé lit les quatre écritures du joueur", () => {
  it("⑤ un `data-testid={…}` interpolé est au relevé comme un `data-anker={…}`", () => {
    for (const [nom, datei] of [["foto-verschieben-", "src/modules/dateien/components/BaustellenPostfach.jsx"],
      ["pruefen-", "src/modules/datencenter/components/DatencenterView.jsx"],
      ["stand-weg-", "src/modules/datencenter/components/DatencenterView.jsx"]]) {
      const r = ankerPruefen(nom);
      expect(r.vorschlag, `« ${nom} » doit être au relevé`).toBeUndefined();
      expect(r.quelle.split(":")[0]).toBe(datei);
    }
  });

  it("⑥ `data-geste` est une ancre : l'app la pose, le joueur la résout", () => {
    for (const nom of ["durchgefuehrt", "treffpunkt-aendern", "problem-melden",
      "bestaetigung-zuruecknehmen", "fahrer-wechseln"]) {
      const r = ankerPruefen(nom);
      expect(r.vorschlag, `« ${nom} » est posé par l'app en data-geste`).toBeUndefined();
      expect(r.wie).toBe("geste");
    }
  });

  it("⑦ la façon est DITE, parce qu'elle décide ce qu'un lecteur doit chercher", () => {
    expect(ankerPruefen("durchgefuehrt").wie).toBe("geste");
    expect(ankerPruefen("tutorial.kapitel-hier").wie).toBe("ausdruck");
    expect(ankerPruefen("nk.geste.schliessen").wie).toBe("prop");
    expect(ankerPruefen("akte.schirm").wie).toBeUndefined(); // attribut littéral : le cas sûr, muet
  });

  it("⑧ le motif d'un refus ne porte PAS la taille du relevé", () => {
    // Ce texte est recopié tel quel dans les fichiers posés du lot `kontrolle`
    // (kontrollen.mjs:343) — 445 fois dans le seul fichier du 26.11. Tant qu'il
    // portait `${C.size}`, le lot se périmait dès que l'app gagnait UNE ancre,
    // sans qu'aucun geste ni aucune règle n'ait bougé. La taille du relevé est
    // une mesure de l'instrument, pas un fait sur le nom refusé.
    const taille = String(codeAnker().size);
    const g = ankerPruefen("nom-que-personne-ne-porte").grund;
    expect(g).toBeTruthy();
    expect(g, `le motif porte encore « ${taille} »`).not.toContain(taille);
    // et il dit toujours ce qu'il doit dire
    for (const mot of ["data-anker", "data-testid", "data-geste", "ANKER-RESOLUTION-LAUF3.json", "table gelée"])
      expect(g, `le motif doit nommer « ${mot} »`).toContain(mot);
  });

  it("⑨ l'attribut littéral garde la priorité sur les écritures plus faibles", () => {
    // Une ancre posée des deux façons nomme la plus sûre : un attribut se grep,
    // un `data-geste` ne se trouve qu'en sachant que l'app le pose.
    const C = codeAnker();
    expect(C.size).toBeGreaterThan(2286);
    expect(ankerPruefen("akte.schirm").quelle).toMatch(/AkteAnsicht\.jsx:\d+$/);
  });
});

// ============================================================
//  SIXIÈME ÉCRITURE : UN PROP QUE LE COMPOSANT RENDU TRANSFORME EN ANCRE
//  (14.10.2026, mesure de la fenêtre des ancres, recomptée ici).
//
//  `<GeduldigesFeld ankerName="kasten-adresse" …>` : le composant rend
//  `"data-anker": ankerName || undefined` (GeduldigesFeld.jsx:114). 34 usages.
//  Ma regex de prop est `\banker=` — dans `ankerName=` le caractère suivant est
//  « N », donc elle ne mord pas, et ces 34 ancres sont jouables et invisibles.
//
//  LA RÈGLE QUI LES ADMET EST CELLE DU PUSH 18, ÉTENDUE D'UN SEUL CRAN, et elle
//  ne devine toujours rien : un prop ne compte que si LE COMPOSANT AUQUEL IL EST
//  PASSÉ le rend en `data-anker`. Au push 18 la preuve était dans le même
//  fichier ; ici elle est dans le fichier du composant, retrouvé par son nom de
//  balise. Ce que cela n'admet toujours PAS : `REF_TABELLEN` et les autres
//  tables gelées, qui ne sont pas des props de composant — la frontière du
//  push 18 tient.
// ============================================================
describe("LAUF 4 · un prop rendu en ancre par le composant qui le reçoit", () => {
  it("⑩ `ankerName` passé à GeduldigesFeld est une ancre", () => {
    const r = ankerPruefen("kasten-adresse");
    expect(r.vorschlag, "« kasten-adresse » est posé par App.jsx:9884 et rendu par GeduldigesFeld.jsx:114").toBeUndefined();
    expect(r.wie).toBe("prop");
    expect(r.quelle).toMatch(/^src\/legacy\/App\.jsx:\d+$/);
  });

  it("⑪ la frontière tient : un prop qu'aucun composant ne rend n'entre pas", () => {
    // `titel`, `label`, `name` sont passés partout et ne sont jamais rendus en
    // data-anker : aucun d'eux ne doit faire entrer sa valeur au relevé.
    const C = codeAnker();
    for (const faux of ["Prüfen", "Zuweisen", "Speichern"]) expect(C.has(faux), faux).toBe(false);
  });

  it("⑫ les cinq façons précédentes sont intactes", () => {
    expect(ankerPruefen("akte.schirm").wie).toBeUndefined();          // attribut littéral
    expect(ankerPruefen("tutorial.kapitel-hier").wie).toBe("ausdruck");
    expect(ankerPruefen("nk.geste.schliessen").wie).toBe("prop");     // prop, preuve dans le même fichier
    expect(ankerPruefen("durchgefuehrt").wie).toBe("geste");
    expect(ankerPruefen("foto-verschieben-").vorschlag).toBeUndefined(); // data-testid interpolé
  });
});
