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
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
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

// ============================================================
//  SEPTIÈME FAÇON : UNE TABLE GELÉE **RENDUE** (14.10.2026, K7, push 29).
//
//  LA FAUTE, et elle est écrite en toutes lettres au bas de code-anker.mjs :
//  « soit l'ancre vient d'une table gelée dans un autre fichier que son rendu,
//  ce que ce relevé ne lit pas ». Au push 18 cette ignorance était une mesure
//  de prudence : suivre les imports aurait admis `REF_TABELLEN`, dont les
//  `anker` nomment des FICHES et que personne ne rend — onze faux positifs
//  pour une vraie ancre.
//
//  CE QUI A CHANGÉ : la règle du prop (push 26) donne la frontière qui
//  manquait. Un prop ne compte que si LE COMPOSANT AUQUEL IL EST PASSÉ le
//  rend ; une table ne comptera que si UN RENDU DE L'ARBRE la consomme dans
//  un `data-anker=`/`data-testid=`/`data-geste=`. Ce n'est pas l'import qui
//  fait l'ancre, c'est le rendu. `REF_TABELLEN` reste dehors — elle n'est
//  lue que par `refTabelleInfo`, jamais par une balise — et c'est le banc
//  ⑮ qui le tient, avec `teamleiter-ln-anfordern` et
//  `verwaltung-kosten-erfassen`, ses deux ancres qu'aucune balise ne porte.
//
//  CE QUE ÇA RÉPARE : `D4_ANKER` (src/modules/koordination/sichten.js:70-75,
//  rendue par `data-anker={D4_ANKER.digest}` dans GfCockpit.jsx:494 et
//  TeamleiterBereich.jsx:443) et `BEFEHLE` (src/modules/todo/aufgabe.js:391-396,
//  rendue par `data-anker={b.anker}` dans AufgabePanel.jsx:255) sont de VRAIES
//  ancres du DOM que ce relevé déclarait « vocabulaire des fiches ». Un geste
//  qui les cite était poussé sous `rezept.ankerVorschlag` : jouable, déclaré
//  injouable — le sens dangereux, le même qu'aux six façons précédentes.
// ============================================================
describe("LAUF 4 · une table gelée que l'arbre REND est une ancre", () => {
  it("⑬ `BEFEHLE`, itérée par AufgabePanel, pose ses six ancres", () => {
    const C = codeAnker();
    for (const n of ["aufgabe-panel-zuweisen", "aufgabe-panel-starten", "aufgabe-panel-blockieren",
      "aufgabe-panel-erledigen", "aufgabe-panel-zurueckgeben", "aufgabe-panel-pruefen"]) {
      expect(C.has(n), `« ${n} » est posé par BEFEHLE et rendu par AufgabePanel.jsx:255`).toBe(true);
      expect(ankerPruefen(n).wie).toBe("tabelle");
    }
    // la source citée est la LIGNE DE LA TABLE : c'est là que la chaîne est
    // écrite, et c'est elle qu'un lecteur grep.
    expect(ankerPruefen("aufgabe-panel-pruefen").quelle).toMatch(/^src\/modules\/todo\/aufgabe\.js:\d+$/);
  });

  it("⑭ `D4_ANKER`, lue membre à membre, pose ses cinq ancres", () => {
    const C = codeAnker();
    for (const n of ["teamleiter-koord-cockpit", "chefin-digest", "chefin-kacheln",
      "teamleiter-ueberwachung-abteilungen", "teamleiter-ueberwachung-zugewiesen"]) {
      expect(C.has(n), `« ${n} » est posé par D4_ANKER et rendu par GfCockpit/TeamleiterBereich`).toBe(true);
    }
    expect(ankerPruefen("chefin-digest").quelle).toMatch(/^src\/modules\/koordination\/sichten\.js:\d+$/);
  });

  it("⑮ la frontière tient : une table gelée que PERSONNE ne rend reste dehors", () => {
    // `REF_TABELLEN` (aufgabe.js:102-120) n'est lue que par `refTabelleInfo` ;
    // aucune balise ne la consomme. Sur ses 9 ancres, 8 sont désormais posées
    // par ailleurs (ANC, 15.10) — `verwaltung-kosten-erfassen` compte, trouvé
    // par ANC3 (`data-anker="verwaltung-kosten-erfassen"`). Seule
    // `teamleiter-ln-anfordern` reste un témoin valide : rien ne la rend
    // encore nulle part.
    const C = codeAnker();
    expect(C.has("teamleiter-ln-anfordern"), "« teamleiter-ln-anfordern » ne vient que de REF_TABELLEN, que rien ne rend").toBe(false);
  });

  it("⑯ sur un arbre fabriqué : la table seule ne suffit pas, le rendu décide", () => {
    const tmp = mkdtempSync(join(tmpdir(), "lauf4-tabelle-"));
    try {
      writeFileSync(join(tmp, "table.js"), [
        'export const GERENDERT = Object.freeze({ eins: "banc-tabelle-gerendert" });',
        'export const STUMM = Object.freeze({ eins: "banc-tabelle-stumm" });',
        "",
      ].join("\n"));
      // aucun rendu : ni l'une ni l'autre n'entre
      let C = codeAnker(tmp);
      expect(C.has("banc-tabelle-gerendert")).toBe(false);
      expect(C.has("banc-tabelle-stumm")).toBe(false);
      // on ajoute le rendu de la SEULE première : elle entre, l'autre non
      writeFileSync(join(tmp, "Vue.jsx"), [
        'import { GERENDERT, STUMM } from "./table.js";',
        "export function Vue() {",
        "  return <div data-anker={GERENDERT.eins}>{STUMM.eins}</div>;",
        "}",
        "",
      ].join("\n"));
      C = codeAnker(tmp);
      expect(C.has("banc-tabelle-gerendert"), "consommée par un data-anker").toBe(true);
      expect(C.has("banc-tabelle-stumm"), "importée, lue, JAMAIS rendue en ancre").toBe(false);
    } finally { rmSync(tmp, { recursive: true, force: true }); }
  });

  it("⑰ un gabarit dont CHAQUE trou se résout rend une ancre connue au caractère près", () => {
    // `data-anker={`${D4_ANKER.digest}-zuerst`}` (GfCockpit.jsx:506) : la
    // chaîne n'existe littéralement nulle part, et le DOM la porte entière.
    // La source citée est alors le LIEU DU RENDU — il n'y a rien d'autre à
    // montrer à qui la cherche.
    const C = codeAnker();
    for (const [n, datei] of [
      ["chefin-digest-zuerst", "src/modules/koordination/components/GfCockpit.jsx"],
      ["chefin-digest-ausserhalb", "src/modules/koordination/components/GfCockpit.jsx"],
      ["teamleiter-koord-cockpit-alle", "src/modules/koordination/components/TeamleiterBereich.jsx"],
    ]) {
      expect(C.has(n), n).toBe(true);
      expect(C.get(n).split(":")[0]).toBe(datei);
      const [d, z] = C.get(n).split(":");
      expect(readFileSync(join(RACINE, d), "utf8").split("\n")[Number(z) - 1]).toMatch(/data-anker=\{`/);
    }
    // et un trou qui NE se résout pas ne rend rien : `${i}`, `${anker}`,
    // `${v.schluessel}` sont partout, et aucune moitié de nom n'entre.
    for (const faux of ["plan-praesenz-", "w4-filter-", "nwahl-"]) expect(C.has(faux), faux).toBe(false);
  });

  it("⑱ les six façons précédentes sont intactes", () => {
    expect(ankerPruefen("akte.schirm").wie).toBeUndefined();          // attribut littéral
    expect(ankerPruefen("tutorial.kapitel-hier").wie).toBe("ausdruck");
    expect(ankerPruefen("nk.geste.schliessen").wie).toBe("prop");     // prop, preuve dans le même fichier
    expect(ankerPruefen("kasten-adresse").wie).toBe("prop");          // prop rendu par le composant reçu
    expect(ankerPruefen("durchgefuehrt").wie).toBe("geste");
    expect(ankerPruefen("foto-verschieben-").vorschlag).toBeUndefined(); // data-testid interpolé
    expect(ankerPruefen("lohn-monat").wie).toBe("klasse");            // cible signée du LAUF 3
  });

  it("⑲ un composant PARTAGÉ qui rend `data-anker={anker}` est vu depuis un AUTRE fichier (trouvé par ANC1, 15.10)", () => {
    // LA FAUTE : `rendertPropLokal` (voie ③) ne couvre QUE le fichier qui
    //  définit le rendu — exactement le fichier d'un composant partagé, dont
    //  les APPELANTS (ailleurs) ne rendent rien eux-mêmes. Voie ② existe pour
    //  ce cas précis, et une exclusion sur `prop === "anker"` la désarmait
    //  pour le seul nom de prop que la forme K16 recommande. Reproduit sur
    //  l'arbre réel avant le correctif : `C.has("verwaltung-psa-artikel")`
    //  rendait `false` tant que `RueckwegKnopf.jsx` ne rendait que
    //  `data-testid={testId}` et qu'un `anker=` littéral était passé ailleurs.
    const tmp = mkdtempSync(join(tmpdir(), "lauf4-prop-anker-partage-"));
    try {
      writeFileSync(join(tmp, "Partage.jsx"), [
        "export function Partage({ anker }) {",
        "  return <button data-anker={anker}>x</button>;",
        "}",
        "",
      ].join("\n"));
      // `Appelant.jsx` ne rend RIEN lui-même en `data-anker={anker}` :
      //  `rendertPropLokal` y est faux, et seule la voie ② (par le nom de la
      //  balise) peut faire entrer la valeur passée ici.
      writeFileSync(join(tmp, "Appelant.jsx"), [
        'import { Partage } from "./Partage.jsx";',
        "export function Appelant() {",
        '  return <Partage anker="banc-prop-anker-partage" />;',
        "}",
        "",
      ].join("\n"));
      const C = codeAnker(tmp);
      expect(C.has("banc-prop-anker-partage"), "le prop littéral « anker » d'un composant partagé doit entrer").toBe(true);
    } finally { rmSync(tmp, { recursive: true, force: true }); }
  });
});
