// ============================================================
//  AGENT PLAN (R8) — LA PORTE : CE QU'ELLE LAISSE ENCORE PASSER.
//
//  CE QUI A FAIT NAITRE CE BANC. Le dossier R8 fait de la porte le coeur du
//  territoire : « une seule fonction decide pour l'ecran ET pour l'ecriture,
//  et chaque refus porte son motif ». Le module se donne meme la garde
//  explicite (logic.js, planungsKontext) : « l'index ne remplace pas la
//  regle, il remplace le balayage. Le banc F3 verifie que les deux disent la
//  meme chose — un index qui peut repondre autrement que le balayage est une
//  deuxieme regle qui s'ignore. » CE BANC F3 N'EXISTAIT PAS dans __tests__ :
//  aucun fichier n'exercait `__index` ni `abwName`. On l'a donc ecrit, et il
//  a rougi sur les quatre points ci-dessous.
//
//  03.09.2026 — LES QUATRE SONT REPARES, et ce banc est desormais la garde
//  F3 que le module se declarait a lui-meme :
//   ① l'index unit la liste par identifiant ET la liste par nom
//     (logic.js, `abwesenheitAm` : le `||` court-circuitait sur une LISTE) ;
//   ② consequence fermee : la porte refuse l'homme en arret maladie ;
//   ③ une date illisible ne fait plus dire OUI en silence — sixieme verrou
//     `SPERRE.KEIN_DATUM`, motif « Bitte Datum wählen. » (chaine deja
//     traduite dans les cinq langues, aucun libelle neuf) ;
//   ④ un nom COMPLET enregistre n'est plus pris pour une frappe en cours
//     (`istNamensPraefix`), meme quand il est le prefixe strict d'un autre.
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

  // ---- LE DEFAUT, ET SA REPARATION ------------------------------------
  // CE QU'IL Y AVAIT (`abwesenheitAm`, logic.js) :
  //     quelle.__index.abw.get(ma.id) || quelle.__index.abwName.get(...)
  // Le `||` court-circuite sur une LISTE NON VIDE, pas sur une reponse.
  // Des que la personne portait UN SEUL Antrag avec identifiant, la liste par
  // nom n'etait PLUS JAMAIS consultee — quelle que soit la date demandee.
  // Le balayage, lui, examine les deux (`aid ? aid === ma.id : norm(a.name)`).
  // 03.09.2026 : l'index UNIT desormais les deux listes et departage par
  // l'ordre de `antraege`, exactement comme le `.find` du balayage.
  it("REPARE — l'index et le balayage disent la meme chose : l'arret maladie tient", () => {
    const ktx = planungsKontext(ROH);
    const parIndex = abwesenheitAm(ktx, MA, JOUR_MALADE);
    const parBalayage = abwesenheitAm(ROH, MA, JOUR_MALADE);
    // La garde declaree du module : les deux chemins disent la MEME chose.
    expect(parIndex && parIndex.typ).toBe(parBalayage && parBalayage.typ);
    expect(parIndex && parIndex.typ).toBe("krank");
  });

  it("REPARE — consequence : la porte du plan refuse un homme en arret maladie", () => {
    const ktx = planungsKontext(ROH);
    const u = darfEingeplantWerden(MA, { datum: JOUR_MALADE, name: "Anna Müller" }, ktx);
    expect(u.erlaubt).toBe(false);
    expect(u.gruende.map((g) => g.code)).toContain(SPERRE.ABWESEND);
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

  // `isoVon` rend "" pour toute chaine qui n'est pas ISO — et pour `null`,
  // que `dayDate(week.monday, d)` rend des que le lundi de la semaine ne se
  // lit pas (lib/dates.js:36), l'alimentation reelle de la porte
  // (App.jsx:3326). La porte continuait alors : `abwesenheitAm(k, ma, "")`
  // rend null, `schulungAm` rend null, la disponibilite lit la clef "" — et
  // le verdict sortait `erlaubt: true` SANS AUCUN MOTIF. C'etait la lecon du
  // n°343 a l'envers : la porte savait qu'elle ne savait pas, et elle
  // laissait passer.
  // 03.09.2026 : sixieme verrou, `SPERRE.KEIN_DATUM`. Elle refuse ET se
  // nomme.
  it("REPARE — une date illisible ne fait plus dire OUI : la porte dit qu'elle ne peut pas juger", () => {
    const ktx = planungsKontext(ROH);
    // Le meme jour d'arret maladie, ecrit a l'allemande.
    const u = darfEingeplantWerden(MA, { datum: "02.03.2026", name: "Anna Müller" }, ktx);
    // Soit elle refuse, soit elle dit qu'elle ne peut pas juger. Jamais un
    // OUI muet.
    expect(u.erlaubt === false || (u.gruende || []).length > 0).toBe(true);
    expect(u.gruende.map((g) => g.code)).toContain(SPERRE.KEIN_DATUM);
  });

  // Et le chemin qui l'a fait naitre : `dayDate` rend NULL, pas une chaine.
  it("REPARE — une date ABSENTE (dayDate a rendu null) se refuse aussi, et se nomme", () => {
    const ktx = planungsKontext(ROH);
    const u = darfEingeplantWerden(MA, { datum: null, name: "Anna Müller" }, ktx);
    expect(u.erlaubt).toBe(false);
    expect(u.gruende.map((g) => g.code)).toContain(SPERRE.KEIN_DATUM);
    // Le motif porte un libelle deja traduit — pas un code nu a l'ecran.
    expect(sperrText(u.gruende)).toContain("Datum");
  });
});

describe("PLAN · le nom qui est le debut d'un autre nom", () => {
  // n°423 a ferme un vrai defaut : un nom TAPE lettre par lettre etait
  // refuse a chaque touche. Le remede (`istNamensPraefix`) est branche dans
  // `setP` en RETOUR SEC — App.jsx:3324 :
  //     if(f==="gemeldet"&&clean(v)&&istNamensPraefix(data.stammdaten,v))return;
  // Sans toast, sans trace. Le remede supposait qu'un nom COMPLET n'est
  // jamais le prefixe strict d'un autre nom. Deux fiches « Müller » et
  // « Müller-Schmidt » suffisaient a le prendre en defaut : la cellule ne
  // recevait jamais « Anna Müller ».
  // 03.09.2026 : un texte qui DESIGNE deja quelqu'un n'est plus une frappe
  // en cours — le prefixe ne vaut que pour ce qui ne designe encore personne.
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

  it("REPARE — « Anna Müller » est un salarie enregistre : la porte la juge, elle n'attend plus", () => {
    expect(istNamensPraefix(SD2, "Anna Müller")).toBe(false);
    // Et la frappe qui continue vers l'autre nom reste bien une frappe.
    expect(istNamensPraefix(SD2, "Anna Müller-")).toBe(true);
    // n°423 tient toujours : ce qui ne designe personne attend.
    expect(istNamensPraefix(SD2, "Anna Mül")).toBe(true);
    expect(istNamensPraefix(SD2, "Zoe")).toBe(false);
  });
});
