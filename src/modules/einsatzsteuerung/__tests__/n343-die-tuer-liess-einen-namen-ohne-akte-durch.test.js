// ============================================================
//  27.08 · DÉFAUT n°343 — LA PORTE LAISSAIT PASSER UN NOM SANS DOSSIER.
//
//  WORTLAUT (171), verbatim — réponse de le propriétaire à Q17, branche (c) :
//
//      « un nom qui ne désigne aucun salarié enregistré NE PASSE PLUS la
//        porte du planning — la cellule refuse, avec son motif, comme elle
//        refuse déjà un document manquant. Le drapeau `unbekannt:true` que
//        personne ne lisait devient un REFUS. Motif de fond : le Lohn, les
//        Bestätigungen et les Nachweise travaillent tous par nom — un nom
//        sans dossier est une paie sans personne. »
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT. Le défaut n'était pas
//  l'ignorance : `darfEingeplantWerden` SAVAIT, et le disait. Elle rendait
//  `{erlaubt: true, gruende: [], unbekannt: true}` — le fait était nommé,
//  posé sur la table, et aucun des six écrans qui écrivent une cellule ne
//  regardait ce drapeau. Le `Befund` le comptait bien en niveau D (« Kein
//  Mitarbeiter mit diesem Namen »), mais un niveau D n'arrête rien : il
//  s'affiche APRÈS, dans un panneau « Aktualisiert beim Schließen ».
//
//  MESURÉ EN PRODUCTION LE 27.08, AVANT CORRECTION (chunk `index-D_D51S9V.js`,
//  profil Administrator) : dans la cellule `P-TEST13-BAU · KW 09 · lundi`, le
//  nom entièrement inventé `P-N343-ERFUNDEN` — qui ne désigne AUCUN des 69
//  salariés — a été accepté sans un mot. Zéro toast, et
//  `PATCH app_state?key=eq.plan%3Aweek%3A01.03-07.03.27&version=eq.10 => 200`.
//  L'écriture n'est pas restée dans React : elle est allée en base.
//
//  CE QUE LE BANC NE FAIT PAS. Il ne juge pas les HOMONYMES. Un nom porté par
//  deux personnes DÉSIGNE quelqu'un — mal, et le `Befund` le dit déjà à son
//  niveau D. La clause 171 vise le nom qui ne désigne PERSONNE. La casse
//  relève de Q15/Wortlaut 169 et de sa propre ligne de file.
//
//  DEUX ÉTAGES.
//
//  UNIT ①..⑥ — la règle par la surface exportée du module :
//   ① la porte refuse le nom sans dossier, et le NOMME ;
//   ② une cellule VIDE n'est pas un refus — il n'y a rien à juger ;
//   ③ un nom enregistré passe, comme avant ;
//   ④ `zellenEntscheidung` n'écrit RIEN et rend le motif de la porte ;
//   ⑤ le nom ÉCRIT est jugé, même quand la cellule porte déjà quelqu'un
//      d'effectif par ailleurs (`abgerechnet` prime pour les documents) ;
//   ⑥ effacer un nom reste possible — une cellule ne se verrouille pas.
//
//  KETTE ⑦..⑩ — les VRAIS modules voisins, dans les deux sens :
//   ⑦ amont  : `lib/vortag.js#teamVomVortagAnwenden` → la porte ;
//   ⑧ amont  : `lib/planungsAssistent.js#tuerLage`   → la porte ;
//   ⑨ aval   : la porte → `logic.js#sperrText` (la phrase des six écrans) ;
//   ⑩ aval   : la porte → `lib/woche.js#weekEinsaetze` — l'heure refusée
//              n'entre JAMAIS dans ce que le Lohn compte (invariant MONEY).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  darfEingeplantWerden, zellenEntscheidung, zellenRefusText, sperrText,
  personDerZelle, planungsKontext, SPERRE,
} from "../logic.js";
import { teamVomVortagAnwenden } from "../../../lib/vortag.js";
import { tuerLage } from "../../../lib/planungsAssistent.js";
import { weekEinsaetze } from "../../../lib/woche.js";

const ANNA = { id: "ma-anna", name: "Anna Weber" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };
const SD = { mitarbeiter: [ANNA, BERND] };
const DATUM = new Date(2026, 7, 19);              // mercredi 19.08.2026

/** Le contexte réel de la porte — construit par la fonction de production,
 *  jamais un objet littéral bricolé pour l'occasion. */
const KTX = planungsKontext({
  stammdaten: SD,
  maDokumente: [], dokumentTypen: [], maFunktionen: [],
  antraege: [], schulungen: [], verfuegbarkeit: {},
});

const LIBRE = "P-N343-ERFUNDEN";

// ------------------------------------------------------------
//  UNIT
// ------------------------------------------------------------
describe("n343 · UNIT — un nom sans dossier ne passe plus la porte", () => {
  it("① le nom que personne ne porte est REFUSÉ, et le refus se nomme", () => {
    const r = darfEingeplantWerden(null, { datum: DATUM, funktion: "150 SA", name: LIBRE }, KTX);
    expect(r.erlaubt, "Wortlaut 171 : il ne passe plus").toBe(false);
    // « un refus exige son motif » (décision du 09.08) : jamais un refus nu.
    expect(r.gruende.length).toBeGreaterThan(0);
    expect(r.gruende[0].code).toBe(SPERRE.UNBEKANNT);
    expect(r.gruende[0].text).toBe("Kein Mitarbeiter mit diesem Namen");
  });

  it("② une cellule VIDE n'est pas un refus — il n'y a rien à juger", () => {
    // Le plan est fait de 224 cellules dont l'immense majorité est vide.
    // Les refuser bloquerait l'app entière au premier rendu.
    const vide = darfEingeplantWerden(null, { datum: DATUM, funktion: "150 SA" }, KTX);
    expect(vide.erlaubt).toBe(true);
    expect(vide.gruende).toEqual([]);
    // ...et le drapeau historique reste dit, pour le Befund de E1.
    expect(vide.unbekannt).toBe(true);
    const chaineVide = darfEingeplantWerden(null, { datum: DATUM, name: "   " }, KTX);
    expect(chaineVide.erlaubt, "un nom fait d'espaces n'est pas un nom").toBe(true);
  });

  it("③ un nom enregistré passe — la porte ne s'est pas fermée sur tout le monde", () => {
    const r = darfEingeplantWerden(ANNA, { datum: DATUM, funktion: "150 SA", name: ANNA.name }, KTX);
    expect(r.erlaubt).toBe(true);
    expect(r.gruende).toEqual([]);
  });

  it("④ `zellenEntscheidung` n'écrit RIEN et rend le motif de la porte", () => {
    const zelle = { funktion: "150 SA" };
    const gele = JSON.stringify(zelle);
    const tuer = (ma, funktion, name) =>
      darfEingeplantWerden(ma, { datum: DATUM, funktion, name }, KTX);
    const e = zellenEntscheidung({ zelle, feld: "gemeldet", wert: LIBRE, stammdaten: SD, tuer });

    expect(e.erlaubt, "l'écriture est refusée").toBe(false);
    expect(e.patch, "rien à poser sur la cellule").toBe(null);
    expect(e.grund).toBe("tuer");
    expect(e.gruende[0].code).toBe(SPERRE.UNBEKANNT);
    expect(JSON.stringify(zelle), "l'entrée n'est pas mutée").toBe(gele);
    // personne n'est « déplacé », personne n'est « affecté » : aucune
    // notification ne part sur un refus.
    expect(e.entfernt).toBe("");
    expect(e.zugewiesen).toBe("");
  });

  it("⑤ le nom ÉCRIT est jugé, même quand la cellule porte déjà quelqu'un", () => {
    // `abgerechnet` prime sur `gemeldet` partout (`weekEinsaetze` : name =
    // ab || gm) — donc `personDerZelle` rend BERND alors que c'est le champ
    // `gemeldet` qu'on écrit. Juger la seule personne effective laisserait le
    // fantôme entrer par la porte de service.
    const zelle = { abgerechnet: BERND.name, abMaId: BERND.id, funktion: "150 SA" };
    expect(personDerZelle(SD, zelle).ma, "la personne effective EST Bernd").toEqual(BERND);
    const tuer = (ma, funktion, name) =>
      darfEingeplantWerden(ma, { datum: DATUM, funktion, name }, KTX);
    const e = zellenEntscheidung({ zelle, feld: "gemeldet", wert: LIBRE, stammdaten: SD, tuer });
    expect(e.erlaubt, "c'est le nom écrit qui se présente à la porte").toBe(false);
    expect(e.gruende.map((g) => g.code)).toContain(SPERRE.UNBEKANNT);
  });

  it("⑥ effacer un nom reste possible — une cellule ne se verrouille pas", () => {
    // Sans quoi les cellules historiques deviendraient indéracinables : on
    // aurait remplacé un trou par une prison. Clause 171 ⑤ : la cellule
    // s'affiche, elle ne se RE-écrit pas — effacer n'est pas ré-écrire.
    const zelle = { gemeldet: LIBRE, funktion: "150 SA" };
    const tuer = (ma, funktion, name) =>
      darfEingeplantWerden(ma, { datum: DATUM, funktion, name }, KTX);
    const e = zellenEntscheidung({ zelle, feld: "gemeldet", wert: "", stammdaten: SD, tuer });
    expect(e.erlaubt, "on peut toujours vider une cellule").toBe(true);
    // 09.10.2026 : « abgerechnet als » vide suit « gemeldet als » (vidée avec lui).
    expect(e.patch).toEqual({ gemeldet: "", maId: "", abgerechnet: "", abMaId: "" });
  });
});

// ------------------------------------------------------------
//  KETTE — les vrais modules voisins
// ------------------------------------------------------------
describe("n343 · KETTE — la même règle à toutes les portes du plan", () => {
  it("⑦ amont · lib/vortag#teamVomVortagAnwenden → la porte : l'écarté est NOMMÉ", () => {
    // « Team vom Vortag » écrit par `mut`, hors de `setP`. C'est une porte à
    // part entière, et elle recopiait le nom de la veille sans le juger.
    const block = {
      titles: ["Bau", "Bau", "", "", "", "", ""],
      days: Array(7).fill(null).map(() => ({ uhrzeit: "07:00-15:00", kunde: "", anr: "" })),
      pers: [
        { perDay: [{ funktion: "150 SA", gemeldet: LIBRE }, { funktion: "", gemeldet: "" },
          {}, {}, {}, {}, {}] },
        { perDay: [{ funktion: "150 SA", gemeldet: ANNA.name, maId: ANNA.id },
          { funktion: "", gemeldet: "" }, {}, {}, {}, {}, {}] },
      ],
    };
    const darfName = (n, fn) =>
      darfEingeplantWerden(personDerZelle(SD, { gemeldet: n }).ma,
        { datum: DATUM, funktion: fn, name: n }, KTX);

    const r = teamVomVortagAnwenden(block, 0, 1, { darfName });

    expect(r.namen, "seul le salarié enregistré est repris").toEqual([ANNA.name]);
    expect(r.abgelehnt.map((a) => a.name)).toEqual([LIBRE]);
    expect(r.abgelehnt[0].gruende[0].code).toBe(SPERRE.UNBEKANNT);
    // et surtout : le fantôme n'est PAS dans le plan du lendemain.
    expect(block.pers[0].perDay[1].gemeldet).toBe("");
    expect(block.pers[1].perDay[1].gemeldet).toBe(ANNA.name);
  });

  it("⑧ amont · lib/planungsAssistent#tuerLage → la porte : il n'est plus PROPOSÉ", () => {
    // L'assistant classe des noms. Un nom sans dossier y entrait par la liste
    // `namen` et se retrouvait proposé « 1-Klick einplanen » — l'écran
    // proposait alors ce que l'écriture allait refuser : la panne
    // JOSAN-P1-022, retournée.
    const week = { tag: "KW34", monday: new Date(2026, 7, 17).toISOString(),
      blocks: [{ addr: "", rechnr: "", titles: Array(7).fill(""),
        days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "" })),
        pers: [], mat: [] }] };

    const lage = tuerLage(week, 2, { sd: SD, namen: [ANNA.name, LIBRE], tuerKontext: KTX });

    expect(lage.frei).toEqual([ANNA.name]);
    expect(lage.abgewiesen.map((a) => a.name)).toEqual([LIBRE]);
    expect(lage.abgewiesen[0].gruende[0].code).toBe(SPERRE.UNBEKANNT);
  });

  it("⑨ aval · la porte → sperrText/zellenRefusText : la phrase des six écrans", () => {
    const r = darfEingeplantWerden(null, { datum: DATUM, name: LIBRE }, KTX);
    // Aucun libellé neuf : `sperrText` traduit le texte que la porte a donné.
    expect(sperrText(r.gruende)).toBe("Kein Mitarbeiter mit diesem Namen");
    const e = { erlaubt: false, grund: "tuer", gruende: r.gruende, name: LIBRE };
    expect(zellenRefusText(e))
      .toBe(`⛔ ${LIBRE} kann nicht eingeplant werden — Kein Mitarbeiter mit diesem Namen`);
    // Le passage par `tt` est le SEUL chemin de traduction : on le prouve avec
    // une fonction de traduction factice, pour que les cinq autres langues
    // n'aient rien de neuf à recevoir.
    const tt = (x) => ({ "Kein Mitarbeiter mit diesem Namen": "Aucun collaborateur de ce nom",
      "kann nicht eingeplant werden": "ne peut pas être planifié" })[x] || x;
    expect(zellenRefusText(e, tt))
      .toBe(`⛔ ${LIBRE} ne peut pas être planifié — Aucun collaborateur de ce nom`);
  });

  it("⑩ aval · la porte → lib/woche#weekEinsaetze : l'heure refusée n'existe pas", () => {
    // LE MOTIF DE FOND DE LA CLAUSE 171, prouvé bout à bout : « le Lohn, les
    // Bestätigungen et les Nachweise travaillent tous par nom ». Ce que la
    // porte refuse ne doit JAMAIS apparaître dans ce que le Lohn compte.
    const woche = () => ({ tag: "KW34", monday: new Date(2026, 7, 17).toISOString(),
      blocks: [{ addr: "", rechnr: "",
        titles: ["Bau", "", "", "", "", "", ""],
        days: [{ uhrzeit: "07:00-15:00", kunde: "", anr: "" },
          ...Array(6).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "" }))],
        pers: [{ perDay: [{ funktion: "150 SA", gemeldet: "" }, {}, {}, {}, {}, {}, {}] }],
        mat: [] }] });

    const tuer = (ma, funktion, name) =>
      darfEingeplantWerden(ma, { datum: new Date(2026, 7, 17), funktion, name }, KTX);

    // ⓐ le fantôme : refusé, donc la cellule reste vide, donc ZÉRO Einsatz.
    const wA = woche();
    const eA = zellenEntscheidung({ zelle: wA.blocks[0].pers[0].perDay[0],
      feld: "gemeldet", wert: LIBRE, stammdaten: SD, tuer });
    expect(eA.erlaubt).toBe(false);
    // l'appelant n'a rien à appliquer — on n'applique donc rien.
    expect(weekEinsaetze(wA), "aucune heure au nom de personne").toEqual([]);

    // ⓑ CONTRE-ÉPREUVE, même geste, même semaine : un salarié enregistré.
    const wB = woche();
    const eB = zellenEntscheidung({ zelle: wB.blocks[0].pers[0].perDay[0],
      feld: "gemeldet", wert: ANNA.name, stammdaten: SD, tuer });
    expect(eB.erlaubt).toBe(true);
    Object.assign(wB.blocks[0].pers[0].perDay[0], eB.patch);
    const E = weekEinsaetze(wB);
    expect(E.length).toBe(1);
    expect(E[0].name).toBe(ANNA.name);
    expect(E[0].net, "7:30 h nettes, comme à l'écran").toBe(450);
  });
});
