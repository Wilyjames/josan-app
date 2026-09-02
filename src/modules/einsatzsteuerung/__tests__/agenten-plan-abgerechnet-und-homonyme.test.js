// ============================================================
//  AGENT PLAN (R8) — CE QUE LA PORTE D'ECRITURE LAISSE PASSER SANS LE DIRE.
//
//  CE QUI A FAIT NAITRE CE BANC. Trois phrases du dossier R8, prises au mot :
//   · A11 « le plan ne paie pas, mais tout ce qu'il ecrit sera paye : la
//     cellule posee est la MERE de la paie » ;
//   · A13 « qui a pose, qui a retire ; le Verlauf du plan » ;
//   · le module lui-meme (logic.js, personDerZelle) : « `abgerechnet` prime
//     sur `gemeldet` — c'est la personne EFFECTIVE de la ligne ».
//  Or `zellenEntscheidung` — l'unique decision d'ecriture d'une cellule
//  depuis U6.5 — ne calcule QUI PART et QUI ARRIVE que pour un seul des deux
//  champs de nom : `if (!nurLesen && f === "gemeldet")` (logic.js:3141).
//  Le second champ de nom, celui que la paie lit EN PREMIER, sort de la
//  decision avec `entfernt:""` et `zugewiesen:""` — et App.jsx:3167-3176
//  n'ecrit au Verlauf et ne previent personne QUE si l'un des deux est plein.
//
//  CE QUI EST MESURE, jamais suppose. On appelle `zellenEntscheidung` avec
//  des Stammdaten construits ici, et on lit ce qu'elle rend. La personne
//  EFFECTIVE avant/apres n'est pas affirmee a la main : elle est relue par
//  `personDerZelle`, la meme autorite que le reste de la maison. Le
//  discriminant des homonymes n'est pas ecrit en dur non plus — il vient de
//  `namensListe`, exactement comme la liste `k2-manames` de l'ecran.
//
//  AUCUN de ces cas n'est couvert par les bancs existants du dossier :
//  `agenten-plan-tuer` juge la PORTE (les motifs de refus),
//  `agenten-plan-spur-und-wiederholung` juge `delP` et les registres de
//  notification. Ici, c'est la DECISION elle-meme qui est mesuree.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  zellenEntscheidung, personDerZelle, namensListe, leereZelle,
  sperrText, SPERRE, UNBEKANNT_TEXT,
} from "../logic.js";
import i18n from "../../../i18n.auto.js";

// 02.09.2026, agents — le Verlauf du plan s'ecrit dans une fermeture de
// composant React : elle ne s'importe pas. On lit donc le TEXTE de l'ecran,
// comme les autres bancs de chaine du dossier.
const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");

// Deux homonymes exacts (le cas du n°152, toujours vivant dans les
// Stammdaten) et un troisieme homme, distinct.
const SD = {
  mitarbeiter: [
    { id: "A1", name: "Anna Müller", start: "Hafenstr. 3, 20095 Hamburg" },
    { id: "A2", name: "Anna Müller", start: "Domsheide 1, 28195 Bremen" },
    { id: "B1", name: "Bernd Krause", start: "Hafenstr. 3, 20095 Hamburg" },
  ],
};

/** La porte, en position ouverte : ce banc ne mesure pas les refus (c'est le
 *  banc `agenten-plan-tuer`), il mesure ce que la decision RETIENT quand
 *  l'ecriture est autorisee. */
const PORTE_OUVERTE = () => ({ erlaubt: true, gruende: [] });

// Ce que le champ recoit quand on choisit le SECOND homonyme dans la liste
// deroulante — la seule facon, dit `namensPatch`, de nommer un homonyme sans
// ambiguite. On le lit de la liste, on ne l'invente pas.
const WERT_A2 = namensListe(SD).find((e) => e.maId === "A2").wert;

describe("PLAN · A11 — la colonne qui decide de la paie n'a pas de temoin", () => {
  // La cellule telle que le plan la porte : Anna (A1) est l'affectee, la
  // colonne « abgerechnet » est vide (« wie gemeldet », App.jsx:3773).
  const ZELLE = { ...leereZelle(), gemeldet: "Anna Müller", maId: "A1", funktion: "100 SI" };

  const ecrireAbgerechnet = () => zellenEntscheidung({
    zelle: ZELLE, feld: "abgerechnet", wert: "Bernd Krause",
    stammdaten: SD, tuer: PORTE_OUVERTE, funktion: "100 SI",
  });

  it("SAIN — la porte EST bien consultee pour ce champ aussi", () => {
    const refus = zellenEntscheidung({
      zelle: ZELLE, feld: "abgerechnet", wert: "Bernd Krause", stammdaten: SD,
      tuer: () => ({ erlaubt: false, gruende: [{ code: SPERRE.ABWESEND, text: "Krank" }] }),
    });
    expect(refus.erlaubt).toBe(false);
    expect(refus.grund).toBe("tuer");
  });

  it("SAIN — l'ecriture resout bien l'identifiant du nouveau nom", () => {
    const e = ecrireAbgerechnet();
    expect(e.erlaubt).toBe(true);
    expect(e.patch.abgerechnet).toBe("Bernd Krause");
    expect(e.patch.abMaId).toBe("B1");
  });

  it("SAIN — et la personne EFFECTIVE de la ligne a bel et bien change", () => {
    const avant = personDerZelle(SD, ZELLE);
    const apres = personDerZelle(SD, { ...ZELLE, ...ecrireAbgerechnet().patch });
    expect(avant.ma.id).toBe("A1");
    // `abgerechnet` prime : c'est desormais Bernd que la ligne designe, et
    // donc Bernd que la paie comptera.
    expect(apres.ma.id).toBe("B1");
  });

  // ---- LE DEFAUT ------------------------------------------------------
  // logic.js:3141 · `if (!nurLesen && f === "gemeldet") { ... }`
  // Le calcul de QUI PART / QUI ARRIVE est enferme dans ce `if`. Pour
  // `abgerechnet`, la decision sort avec deux chaines vides.
  //
  // SCENARIO. Lundi, Anna Müller (A1) est posee et CONFIRMEE sur la
  // Baustelle. Mercredi, l'Einsatzleiter tape « Bernd Krause » dans la
  // colonne « abgerechnet » de la meme cellule (App.jsx:3773). Sortie : la
  // ligne du plan designe maintenant Bernd — c'est lui que la Lohn lira —
  // et Anna reste affichee dans « gemeldet ». Personne n'est prevenu, et
  // App.jsx:3167-3176 n'ecrit aucune ligne au Verlauf, parce que ses deux
  // `if` lisent `e.entfernt` et `e.zugewiesen`, tous deux vides ici.
  it("DEFAUT — changer la personne PAYEE ne nomme personne a prevenir", () => {
    expect(ecrireAbgerechnet().zugewiesen).toBe("B1");
  });

  it("DEFAUT — et ne nomme personne comme retire, alors que la ligne a change de main", () => {
    expect(ecrireAbgerechnet().entfernt).toBe("Anna Müller");
  });
});

describe("PLAN · A13 — l'echange de deux homonymes est un geste muet", () => {
  // Anna Müller de Hambourg (A1) est posee, identifiant ecrit.
  const ZELLE = { ...leereZelle(), gemeldet: "Anna Müller", maId: "A1", funktion: "100 SI" };

  const echanger = () => zellenEntscheidung({
    zelle: ZELLE, feld: "gemeldet", wert: WERT_A2,
    stammdaten: SD, tuer: PORTE_OUVERTE, funktion: "100 SI",
  });

  it("SAIN — le choix dans la liste ecrit bien l'identifiant du SECOND homonyme", () => {
    const e = echanger();
    expect(e.patch.gemeldet).toBe("Anna Müller"); // la cellule garde le nom nu
    expect(e.patch.maId).toBe("A2");
    expect(e.zugewiesen).toBe("A2");
  });

  it("SAIN — la ligne a donc bien change de personne", () => {
    const apres = personDerZelle(SD, { ...ZELLE, ...echanger().patch });
    expect(personDerZelle(SD, ZELLE).ma.id).toBe("A1");
    expect(apres.ma.id).toBe("A2");
  });

  // ---- LE DEFAUT ------------------------------------------------------
  // logic.js:3143 · `if (alt && !gleicherName(alt, nameNu)) entfernt = alt;`
  // `gleicherName` (lib/format.js:71) compare deux NOMS normalises. Deux
  // homonymes portent le MEME nom : la condition est fausse, `entfernt`
  // reste vide.
  //
  // SCENARIO. Anna Müller (A1, Hambourg) est posee et CONFIRMEE sur la
  // Schicht de mardi. L'Einsatzleiter s'apercoit que c'est l'autre Anna
  // Müller (A2, Breme) qu'il voulait : il rouvre la liste et choisit
  // « Anna Müller · 28195 Bremen ». Sortie : la cellule porte maintenant
  // A2 ; A1 n'est plus sur la Schicht et ne recoit JAMAIS « Aus Schicht
  // entfernt » — App.jsx:3167 ne l'appelle que si `e.entfernt` est plein.
  // Elle se presente au chantier. C'est exactement la panne que le
  // commentaire de `meldeEntfernt` dit fermer (« sinon il se presente au
  // chantier »), rouverte par l'homonymie.
  it("DEFAUT — l'homonyme remplace n'est pas nomme, donc jamais prevenu", () => {
    expect(echanger().entfernt).toBe("Anna Müller");
  });
});

describe("PLAN · A13 — les deux moities du Verlauf ne parlent pas la meme langue", () => {
  // ---- LE DEFAUT ------------------------------------------------------
  // App.jsx:3168 (retrait)   : `vorher:e.entfernt`   → un NOM.
  // App.jsx:3172 (affectation): `nachher:e.zugewiesen` → un IDENTIFIANT.
  // `zellenEntscheidung` rend les deux dans deux monnaies differentes :
  // `entfernt` est un nom (`clean(zelle.gemeldet)`), `zugewiesen` est un id
  // (`clean(patch.maId) || idFuerName(...)`).
  //
  // SCENARIO. Une cellule vide recoit « Bernd Krause ». Le Verlauf du plan
  // ecrit `vorher: null, nachher: "B1"`. Le lendemain on le retire : il
  // ecrit `vorher: "Bernd Krause", nachher: null`. Deux lignes sur la meme
  // cellule, le meme homme, et rien ne les relie a l'oeil : l'une le nomme,
  // l'autre l'immatricule. La rubrique A13 demande « qui a pose, qui a
  // retire » — la moitie de la reponse est illisible sans les Stammdaten.
  // 02.09.2026, agents — ASSERTION AJUSTEE. L'ancienne demandait
  // `e.zugewiesen === e.name`, c'est-a-dire que la DECISION cesse de rendre
  // un identifiant. Elle contredisait le garde-fou vert juste dessous
  // (`e.zugewiesen` vaut « B1 », `e.name` vaut « Bernd Krause ») : aucune
  // reparation ne pouvait faire passer les deux. Et l'identifiant a une
  // raison d'etre — il leve l'homonymie a l'ecriture. Le defaut mesure n'est
  // pas dans la decision, il est dans son LECTEUR : App.jsx choisissait la
  // mauvaise moitie pour le Verlauf. C'est donc le lecteur qu'on mesure, sur
  // le meme fait : la ligne « pose » ecrit desormais le NOM, comme la ligne
  // « retire », et garde l'identifiant dans `details`, ou il ne trompe
  // personne.
  it("DEFAUT — la ligne « pose » immatricule la ou la ligne « retire » nomme", () => {
    const e = zellenEntscheidung({
      zelle: leereZelle(), feld: "gemeldet", wert: "Bernd Krause",
      stammdaten: SD, tuer: PORTE_OUVERTE,
    });
    // La decision SAIT le nom : les deux moities peuvent parler la meme langue.
    expect(e.name).toBe("Bernd Krause");
    // Et l'ecran l'ecrit : `nachher` est le NOM, `maId` garde l'identifiant.
    expect(APP).toContain("nachher:e.name||e.zugewiesen");
    expect(APP).toContain("maId:e.zugewiesen");
  });

  it("SAIN — la decision SAIT pourtant le nom : elle le rend dans `name`", () => {
    const e = zellenEntscheidung({
      zelle: leereZelle(), feld: "gemeldet", wert: "Bernd Krause",
      stammdaten: SD, tuer: PORTE_OUVERTE,
    });
    expect(e.name).toBe("Bernd Krause");
    expect(e.zugewiesen).toBe("B1");
  });
});

describe("PLAN · A8 — les motifs de refus de la porte, dans les six langues", () => {
  // R8/A8 : « les motifs de refus de la porte traduits (le sperrText existe
  // en six langues, le prouver) ». Les six : de (source) + fr/en/tr/pl/ro
  // (i18n.js:7). On ne recopie aucun libelle : on prend les textes que
  // `darfEingeplantWerden` pose reellement dans ses `gruende`, on les fait
  // passer par `sperrText`, et on demande a i18n.auto.js de les rendre.
  const MOTIFS = ["Krank", "Urlaub genehmigt", "in Schulung", "nicht verfügbar",
    UNBEKANNT_TEXT, "fehlt", "abgelaufen", "kann nicht eingeplant werden"];
  const LANGUES = ["fr", "en", "tr", "pl", "ro"];

  it("SAIN — chacun des huit motifs existe dans les cinq langues traduites", () => {
    const manquants = [];
    for (const lg of LANGUES) {
      for (const m of MOTIFS) {
        const t = i18n[lg] && i18n[lg][m];
        if (!t || !String(t).trim()) manquants.push(`${lg}:${m}`);
      }
    }
    expect(manquants).toEqual([]);
  });

  it("SAIN — et sperrText compose bien avec la fonction de traduction qu'on lui donne", () => {
    const tt = (x) => (i18n.fr && i18n.fr[x]) || x;
    const txt = sperrText([{ code: SPERRE.ABWESEND, text: "Krank", von: "2026-03-02", bis: "2026-03-03" }], tt);
    expect(txt).toBe(i18n.fr.Krank);
    expect(txt).not.toBe("Krank");
  });
});
