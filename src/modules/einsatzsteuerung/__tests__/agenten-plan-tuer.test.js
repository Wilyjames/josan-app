// ============================================================
//  AGENT PLAN (R8) — LA PORTE : CE QU'ELLE LAISSE ENCORE PASSER.
//
//  CE QUI A FAIT NAITRE CE BANC. Le dossier R8 fait de la porte le coeur du
//  territoire : « une seule fonction decide pour l'ecran ET pour l'ecriture,
//  et chaque refus porte son motif ». Le module se donne meme la garde
//  explicite (logic.js, planungsKontext) : « l'index ne remplace pas la
//  regle, il remplace le balayage. Le banc F3 verifie que les deux disent la
//  meme chose — un index qui peut repondre autrement que le balayage est une
//  deuxieme regle qui s'ignore. » CE BANC F3 N'EXISTE PAS dans __tests__ :
//  aucun fichier n'exerce `__index` ni `abwName`. On l'a donc ecrit, et il
//  rougit.
//
//  CE QUI EST MESURE, jamais suppose : on appelle `abwesenheitAm` et
//  `darfEingeplantWerden` DEUX fois avec les MEMES Antraege — une fois par
//  le contexte gele (`planungsKontext`, donc l'index), une fois par le
//  contexte brut (donc le balayage) — et on compare les deux reponses.
//  Aucune valeur n'est recopiee a la main : les deux sorties viennent du
//  code de production.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  abwesenheitAm, darfEingeplantWerden, planungsKontext,
  istNamensPraefix, sperrText, SPERRE,
} from "../logic.js";

const SD = { mitarbeiter: [{ id: "M1", name: "Anna Müller", start: "20095 Hamburg" }] };
const MA = SD.mitarbeiter[0];

// Deux Antraege APPROUVES pour la MEME personne :
//  · l'un porte son identifiant (fiche recente),
//  · l'autre ne porte que son nom (fiche ancienne / saisie par telephone —
//    le cas que `abwName` existe precisement pour couvrir).
const ANTRAEGE = [
  { mitarbeiterId: "M1", typ: "urlaub", status: "genehmigt", von: "2026-01-05", bis: "2026-01-06" },
  { name: "Anna Müller", typ: "krank", status: "genehmigt", von: "2026-03-02", bis: "2026-03-03" },
];

const ROH = { stammdaten: SD, antraege: ANTRAEGE };
const JOUR_MALADE = "2026-03-02";

describe("PLAN · la porte et son index", () => {
  it("SAIN — sans index, le balayage voit l'arret maladie ancien (sans identifiant)", () => {
    const trouve = abwesenheitAm(ROH, MA, JOUR_MALADE);
    expect(trouve).not.toBeNull();
    expect(trouve.typ).toBe("krank");
  });

  it("SAIN — sans index, la porte refuse ce jour-la, et elle se nomme", () => {
    const u = darfEingeplantWerden(MA, { datum: JOUR_MALADE, name: "Anna Müller" }, ROH);
    expect(u.erlaubt).toBe(false);
    expect(u.gruende.map((g) => g.code)).toContain(SPERRE.ABWESEND);
  });

  // ---- LE DEFAUT ------------------------------------------------------
  // `abwesenheitAm` (logic.js:302) lit l'index ainsi :
  //     quelle.__index.abw.get(ma.id) || quelle.__index.abwName.get(...)
  // Le `||` court-circuite sur une LISTE NON VIDE, pas sur une reponse.
  // Des que la personne porte UN SEUL Antrag avec identifiant, la liste par
  // nom n'est PLUS JAMAIS consultee — quelle que soit la date demandee.
  // Le balayage, lui, examine les deux (`aid ? aid === ma.id : norm(a.name)`).
  it.fails("DEFAUT — l'index et le balayage ne disent pas la meme chose : l'arret maladie disparait", () => {
    const ktx = planungsKontext(ROH);
    const parIndex = abwesenheitAm(ktx, MA, JOUR_MALADE);
    const parBalayage = abwesenheitAm(ROH, MA, JOUR_MALADE);
    // La garde declaree du module : les deux chemins disent la MEME chose.
    expect(parIndex && parIndex.typ).toBe(parBalayage && parBalayage.typ);
  });

  it.fails("DEFAUT — consequence : la porte du plan laisse planifier un homme en arret maladie", () => {
    const ktx = planungsKontext(ROH);
    const u = darfEingeplantWerden(MA, { datum: JOUR_MALADE, name: "Anna Müller" }, ktx);
    expect(u.erlaubt).toBe(false);
  });

  it("SAIN — l'index reste juste quand l'Antrag porte l'identifiant", () => {
    const ktx = planungsKontext(ROH);
    const u = darfEingeplantWerden(MA, { datum: "2026-01-05", name: "Anna Müller" }, ktx);
    expect(u.erlaubt).toBe(false);
    expect(sperrText(u.gruende)).toContain("Urlaub");
  });
});

describe("PLAN · la porte et la date de la Schicht", () => {
  it("SAIN — la porte juge a la date de la SCHICHT, pas a aujourd'hui (A12)", () => {
    const ktx = planungsKontext(ROH);
    const dedans = darfEingeplantWerden(MA, { datum: "2026-01-06", name: "Anna Müller" }, ktx);
    const dehors = darfEingeplantWerden(MA, { datum: "2026-01-07", name: "Anna Müller" }, ktx);
    expect(dedans.erlaubt).toBe(false);
    expect(dehors.erlaubt).toBe(true);
  });

  // `isoVon` (logic.js:267) rend "" pour toute chaine qui n'est pas ISO.
  // La porte continue alors : `abwesenheitAm(k, ma, "")` rend null,
  // `schulungAm` rend null, la disponibilite lit la clef "" — et le verdict
  // sort `erlaubt: true` SANS AUCUN MOTIF. C'est la lecon du n°343 a
  // l'envers : la porte sait qu'elle ne sait pas, et elle laisse passer.
  it.fails("DEFAUT — une date illisible fait dire OUI a la porte, en silence", () => {
    const ktx = planungsKontext(ROH);
    // Le meme jour d'arret maladie, ecrit a l'allemande.
    const u = darfEingeplantWerden(MA, { datum: "02.03.2026", name: "Anna Müller" }, ktx);
    // Soit elle refuse, soit elle dit qu'elle ne peut pas juger. Jamais un
    // OUI muet.
    expect(u.erlaubt === false || (u.gruende || []).length > 0).toBe(true);
  });
});

describe("PLAN · le nom qui est le debut d'un autre nom", () => {
  // n°423 a ferme un vrai defaut : un nom TAPE lettre par lettre etait
  // refuse a chaque touche. Le remede (`istNamensPraefix`) est branche dans
  // `setP` en RETOUR SEC — App.jsx:3125 :
  //     if(f==="gemeldet"&&clean(v)&&istNamensPraefix(data.stammdaten,v))return;
  // Sans toast, sans trace. Le remede suppose qu'un nom COMPLET n'est jamais
  // le prefixe strict d'un autre nom. Deux fiches « Müller » et
  // « Müller-Schmidt » suffisent a le prendre en defaut.
  const SD2 = {
    mitarbeiter: [
      { id: "A1", name: "Anna Müller" },
      { id: "A2", name: "Anna Müller-Schmidt" },
    ],
  };

  it("SAIN — un vrai prefixe est bien reconnu comme « en train d'ecrire »", () => {
    expect(istNamensPraefix(SD2, "Anna Mü")).toBe(true);
    expect(istNamensPraefix(SD2, "Anna Müller-Schmidt")).toBe(false);
  });

  it.fails("DEFAUT — « Anna Müller » est un salarie enregistre, et pourtant elle est traitee comme une frappe en cours", () => {
    expect(istNamensPraefix(SD2, "Anna Müller")).toBe(false);
  });
});
