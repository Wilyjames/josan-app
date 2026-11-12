import "./_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  05.09.2026 · SZENARIO S20 — « DIE SCHICHT AUF DER MONATSGRENZE »
//  (30.09 21:00 -> 01.10 05:00). LE BANC DES DEUX ROUGES REPARES,
//  ET LE CHIFFRE QUE LE CORRECTEUR NE TRANCHE PAS.
//
//  D'OU VIENT LE SOLL. La remesure a l'ecran du 05.09
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/S20.json, verdict
//  ROUGE) porte trois rouges. Deux touchent l'ECRAN, et ils sont
//  reparables ; le troisieme est un semis manquant, pas un defaut.
//
//  ROUGE 1 — « aucun bouton de creation de Kasten dans le Wochenplan ».
//  Le mesureur a enumere les <button> de PLANUNG > Wochenplan sous
//  Einsatzleitung et n'a rien trouve : il n'a donc PAS pu creer
//  BS-KETTE-NACHT, et tout le scenario est reste sans son sol. L'ecran
//  ne mentait pas a moitie : le geste EXISTE (`addForDay` — bloc neuf,
//  07:00-15:00, ouverture du Kasten) mais il etait porte par un
//  `div role="button" tabIndex={0}` qui n'ecoutait QUE la touche
//  Entree. Trois consequences, toutes reelles : la barre d'espace — le
//  geste normal sur un bouton (WAI-ARIA button pattern) — ne creait
//  rien ; aucune enumeration de boutons (lecteur d'ecran, sonde) ne
//  voyait le chemin de creation ; et en lecture seule la tuile restait
//  cliquable-en-apparence sans rien faire. Reparation : un vrai
//  `<button type="button">`, `disabled` quand la maison ne laisse pas
//  ecrire. Ce banc tient la FORME de ce geste (App.jsx est un ecran
//  legacy de 12 000 lignes : on lit sa source, commentaires OTES —
//  jamais un commentaire ne doit pouvoir faire passer ce banc).
//
//  ROUGE 2 — « la barre des mois de Lohn-Monat ne rend aucun mois ».
//  FAUX ROUGE sur le fond : le mois choisi vit dans `span.mp-l`
//  (« September 2026 »), la sonde cherchait parmi `button/.tab/option`
//  et ne pouvait pas le voir. Mais l'ecran avait bien un manque a lui :
//  les deux fleches « ‹ » et « › » n'avaient AUCUN nom accessible.
//  Reparation : chaque fleche porte le mois OU ELLE MENE (une valeur,
//  pas une phrase : rien a traduire), et le libelle courant porte
//  `data-monat` — la CLE (2026-09), jamais la graphie de la langue
//  affichee. La sonde a ete corrigee du meme coup.
//
//  ROUGE 3 — les objets de troupe (TB-2026-0911-03, H-JS 412,
//  FG-2026-0907-NORD) absents des ecrans : rien n'y manque, ils
//  n'avaient jamais ete semes. Pas de banc : il n'y a pas de defaut.
//
//  ET LE CHIFFRE — TRANCHE LE 06.09.2026, DECISION 35. S20 demandait
//  que la nuit du 30.09 soit COUPEE en deux mois (57,75 EUR en
//  septembre, 92,81 EUR en octobre). La maison fait l'inverse, et elle
//  l'avait ECRIT : « une Schicht a cheval sur minuit appartient au mois
//  de sa DATE, entiere, jamais coupee » (dossier R01/A12, garde armee au
//  banc modules/lohn/__tests__/agenten-axe-r01-a2-a11-a12-kette-des-euros
//  ⑨ : « septembre n'en recoit pas la moitie »). Le bloc ③ MESURAIT donc
//  sans trancher, et le rendu S20.fix.json portait la question a le propriétaire.
//
//  « Nuit du 30.09 21 h → 01.10 05 h (S20) : LA MAISON — une Schicht
//  appartient entiere au mois de sa date, jamais coupee (R01/A12) ; le
//  cahier se corrige. » (ENTSCHEIDUNGEN-26-2026-09-05.md, decision 35.)
//
//  Le bloc ③ est donc RESSERRE : il n'observe plus, il EPINGLE. Aucune
//  de ses mesures ne change de valeur — meme code, memes portes, memes
//  centimes ; ce qui change est qu'un renversement futur devient une
//  rougeur au lieu d'une question ouverte. Le banc dedie de la decision
//  vit au module :
//  modules/lohn/__tests__/agenten-e35-die-nacht-gehoert-dem-monat-ihres-datums.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { berechneLohnMonat, monateVerfuegbar, rund2 } from "../modules/lohn/logic.js";
import { statusWirkung } from "../lib/lohn.js";

/** La source SANS ses commentaires : un banc de forme ne doit jamais
 *  pouvoir etre vert grace a une phrase de commentaire (piege connu). */
const ohneKommentar = (s) => s
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^[ \t]*\/\/.*$/gm, "");
const lire = (p) => ohneKommentar(readFileSync(new URL(p, import.meta.url), "utf8"));

const APP = lire("../legacy/App.jsx");
const LOHN = lire("../modules/lohn/components/LohnBereich.jsx");

describe("S20 · ① le geste qui cree une Schicht est un vrai bouton", () => {
  it("la tuile « ＋ Baustelle » du Wochenplan est un <button type=\"button\">", () => {
    expect(APP, "le chemin de creation d'un Kasten sur un jour doit etre un bouton")
      // Wortlaut 374 (07.10.2026) : la tuile vit dans la ligne « ＋ Neue
      // Baustelle » de la grille en lignes, une par jour ; toujours un bouton.
      .toContain('<button type="button" className="wm-slot" disabled={!onAddDay}');
    expect(APP.includes('className="wm-slot" role="button"'),
      "un div role=button ne rend ni la barre d'espace ni le nom accessible").toBe(false);
  });

  it("la touche Entree n'est plus rattrapee a la main — le navigateur la porte", () => {
    expect(APP.includes('if(e.key==="Enter"&&onAddDay)onAddDay(d)'),
      "un <button> ecoute Entree ET Espace : le rattrapage manuel disait le contraire").toBe(false);
  });

  it("en lecture seule le refus est porte par le navigateur, pas devine", () => {
    expect(APP, "sans droit d'ecrire (onAddDay nul) la tuile doit etre disabled")
      .toContain("disabled={!onAddDay}");
  });
});

describe("S20 · ② la barre des mois du Lohn-Monat se nomme elle-meme", () => {
  it("chaque fleche porte le mois OU ELLE MENE (title + aria-label)", () => {
    // 05.09.2026, CONFIRMATION KONF2 — CE BANC N'A PAS BOUGE, ET IL AVAIT
    // RAISON : la barre du MODULE etait deja nommee. Le ROUGE de la
    // confirmation venait de la barre JUMELLE (App.jsx#LohnMonatView,
    // l'entree de menu « Lohn-Monat »), qui ne l'etait pas. Le banc voisin
    // `agenten-konf2-S20-die-monatsleiste-die-niemand-nannte` tient les
    // trois barres du depot d'un seul tenant.
    expect(LOHN, "la fleche gauche doit nommer le mois precedent")
      .toContain("aria-label={mi > 0 ? monthLabel(monate[mi - 1]) : undefined}");
    expect(LOHN, "la fleche droite doit nommer le mois suivant")
      .toContain("aria-label={mi >= 0 && mi < monate.length - 1 ? monthLabel(monate[mi + 1]) : undefined}");
    expect(LOHN).toContain("title={mi > 0 ? monthLabel(monate[mi - 1]) : undefined}");
  });

  it("le mois choisi porte sa CLE, pas la seule graphie de la langue affichee", () => {
    // `title={mk}` rend « 2026-09 » — « September 2026 » change avec la langue.
    // Pas d'attribut `data-…` : le banc voisin
    // `agenten-r01-monatstab-freier-bezeichner` ② interdit le mot `data` nu
    // dans tout le corps de MonatTab, et un correcteur n'affaiblit pas un
    // banc voisin pour se faire de la place.
    expect(LOHN).toContain('<span className="mp-l" title={mk}>');
    expect(LOHN.includes('data-monat'), "aucun attribut data-… dans MonatTab").toBe(false);
  });
});

// ------------------------------------------------------------
//  ③ LA NUIT DU 30.09 -> 01.10, MESUREE PAR LES PORTES REELLES.
//  Aucune carte fabriquee a la main : une Schicht entre, la porte du
//  mois la range, la barre des mois la voit ou non.
// ------------------------------------------------------------
const NAME = "P-KETTE-MA1";
const SD = {
  mitarbeiter: [{ id: "p-kette-ma1", name: NAME, personalnr: "P-KETTE-01",
    steuerklasse: 1, vertrag: "vollzeit_168" }],
  loehne: { "p-kette-ma1": { std: 16.5 } },   // 16,50 EUR/h — le taux de S20
};

/** BS-KETTE-NACHT : Me 30.09 21:00 -> Je 01.10 05:00, Pause 01:00-01:30.
 *  8 h brutes, 7,50 h nettes (450 min) — telle que le plan la rend au Lohn. */
const NACHT = {
  id: "s20-nacht", date: new Date(2026, 8, 30), name: NAME, funktion: "100 SI",
  von: "21:00", bis: "05:00", net: 450, uhrzeit: "21:00-05:00", status: "",
  wirk: statusWirkung(""),
};

const moisDe = (mk) => berechneLohnMonat({ einsaetze: [NACHT], sd: SD, konfig: {}, monat: mk });

describe("S20 · ③ la nuit du bord de mois — DECISION 35, la regle epinglee", () => {
  it("la Schicht entiere tient dans septembre, octobre n'en recoit rien", () => {
    const sept = moisDe("2026-09");
    const okt = moisDe("2026-10");
    expect(sept.rows).toHaveLength(1);
    expect(sept.rows[0].count, "une seule Schicht, jamais deux").toBe(1);
    expect(sept.rows[0].netMin, "les 450 minutes tiennent dans septembre, entieres").toBe(450);
    expect(okt.rows, "octobre n'en recoit pas la part de 05:00 — regle R01/A12").toEqual([]);
    // JAMAIS EN DOUBLE : c'est la signature d'echec que S20 nomme en premier.
    expect(sept.summe.netMin + (okt.summe ? okt.summe.netMin : 0)).toBe(450);
  });

  it("le Grundlohn de la nuit : 7,50 h x 16,50 = 123,75 EUR", () => {
    expect(rund2(moisDe("2026-09").rows[0].grund)).toBe(123.75);
  });

  it("le Nachtzuschlag est PRO-RATA de la pause, pas soustrait de la fenetre", () => {
    // Fenetre 22:00-06:00 (regle de la maison) ∩ 21:00-05:00 = 420 min brutes.
    // La maison applique le ratio net/brut (450/480 = 0,9375) a ces minutes :
    // 420 x 0,9375 / 60 = 6,5625 h — S20, lui, attend 6,50 h (la demi-heure de
    // pause retiree de la fenetre de nuit elle-meme). L'ecart est de 0,0625 h,
    // soit 0,26 EUR sur cette seule nuit. C'est la DECISION 5 (« la duree
    // seule, prorata ; le cahier se corrige ») : la maison a raison, le cahier
    // de S20 porte encore l'autre lecture et se corrige avec elle.
    const z = moisDe("2026-09").rows[0].zuschlaege;
    const nacht = Object.entries(z).find(([n]) => /nacht/i.test(n));
    expect(nacht, "la nuit doit porter un Nachtzuschlag nomme").toBeTruthy();
    expect(rund2(nacht[1].h)).toBe(6.56);
    expect(rund2(nacht[1].eur)).toBe(27.07);
  });

  it("la barre des mois ne montre pas octobre : la nuit n'y a pas de date", () => {
    // Consequence directe de la meme regle — et la raison pour laquelle la
    // remesure ne POUVAIT pas ouvrir « Lohn-Monat 2026-10 » le 05.09.
    expect(monateVerfuegbar([NACHT])).toEqual(["2026-09"]);
  });
});
