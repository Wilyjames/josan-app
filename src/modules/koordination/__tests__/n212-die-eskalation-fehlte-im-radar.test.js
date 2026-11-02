// ============================================================
//  n°212 — LA CLOCHE SONNAIT, LE RADAR DES ESCALADES DISAIT « RIEN ».
//
//  RÉFÉRENCE 1 — Wortlaut 18.07, cité par `koordination/logic.js:477` :
//    « s'assure que tous les Anfragen sont répondus, que tout läuft
//      reibungslos » — escalades LN (2× rejeté) & Bestätigungen en retard.
//
//  RÉFÉRENCE 2 — LE CODE SE CONFESSE DANS SON PROPRE NOM DE PARAMÈTRE :
//    `eskalationen({ lnAbgelehnt2x })` attend les Nachweise refusés DEUX FOIS.
//    Le seul appelant lui passait `lnListe.filter(e => e.lnStatus ===
//    "abgelehnt")` — tous les refusés, et de LA SEULE SEMAINE AFFICHÉE.
//
//  MESURÉ EN PRODUCTION le 17.08.2026, profil Teamleiter, aux deux bouts :
//    · magasin `state:ln`  : `28.12-03.01.27|0|2` → st `abgelehnt`,
//                            `anzahlAblehnungen: 2`
//    · cloche du Teamleiter: « LN 2× abgelehnt — Eskalation », kritisch,
//                            `an: dispo:teamleiter` — ELLE ARRIVE
//    · son cockpit         : « ESKALATIONEN & RADAR (1) » →
//                            « 🧾 1 Tankbeleg(e) fehlen ». RIEN sur le LN.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT. `anzahlAblehnungen` est
//  écrit (n°211), affiché par `LnManagementView` (badge « 2× — Eskalation »),
//  exposé par `lnManagementListe`… et ignoré par le SEUL écran dont le métier
//  est de porter les escalades. Avec un second déguisement, la PORTÉE : même
//  un refus compté serait resté invisible, parce que le radar ne regardait
//  qu'une semaine et que l'escalade vivait dans une autre.
//
//  LE CORRECTIF LIT LE MAGASIN ENTIER ET APPLIQUE LE SEUIL DÉJÀ ACTÉ —
//  `LN_ESKALATION_SCHWELLE`, le même que celui de la notification. Les deux
//  canaux (cloche et radar) disent enfin la même chose du même fait.
// ============================================================
import { describe, it, expect } from "vitest";
import { eskalierteLn, lnManagementListe } from "../../ln/management.js";
import { LN_ESKALATION_SCHWELLE } from "../../ln/managementRepository.js";
import { lnKey } from "../../ln/logic.js";
import { eskalationen } from "../logic.js";

// --- Le magasin `state:ln` tel qu'il est en production : TOUTES les semaines
//     dans une seule map, clés `<semaine>|<box>|<jour>`. -----------------------
const KW53 = "28.12-03.01.27";     // la semaine où vit l'escalade
const KW34 = "17.08-23.08.26";     // la semaine affichée à l'écran

const refus = (n, motiv = "unleserlich") => ({
  st: "abgelehnt", quelle: "sakra", wer: "T4-MA-STORNO",
  motiv, anzahlAblehnungen: n, pruefTs: "2026-08-17T02:30:00.000Z",
});

// ---------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la règle d'escalade, seule.
// ---------------------------------------------------------------
describe("n212 · UNIT — une escalade se compte, et se moque de la semaine affichée", () => {

  it("le seuil de la maison est bien celui que la notification applique", () => {
    expect(Number.isInteger(LN_ESKALATION_SCHWELLE)).toBe(true);
    expect(LN_ESKALATION_SCHWELLE).toBeGreaterThanOrEqual(2);
  });

  it("un refus SEUL n'est pas une escalade — c'est une affaire entre deux personnes", () => {
    const etat = { [lnKey(KW53, 0, 2)]: refus(1) };
    expect(eskalierteLn(etat, LN_ESKALATION_SCHWELLE)).toEqual([]);
  });

  it("le SECOND refus fait monter l'affaire", () => {
    const etat = { [lnKey(KW53, 0, 2)]: refus(2) };
    const e = eskalierteLn(etat, LN_ESKALATION_SCHWELLE);
    expect(e.length, "c est tout le defaut : le radar ne voyait rien").toBe(1);
    expect(e[0].key).toBe(lnKey(KW53, 0, 2));
    expect(e[0].anzahl).toBe(2);
    expect(e[0].tag, "la semaine doit rester lisible pour un futur deep-link").toBe(KW53);
    expect(e[0].bi).toBe(0);
    expect(e[0].d).toBe(2);
    expect(e[0].motiv).toBe("unleserlich");
    expect(e[0].wer).toBe("T4-MA-STORNO");
  });

  it("un compteur SANS refus courant ne compte pas — un redépôt éteint l'escalade", () => {
    const etat = { [lnKey(KW53, 0, 2)]: { ...refus(2), st: "hochgeladen" } };
    expect(eskalierteLn(etat, LN_ESKALATION_SCHWELLE)).toEqual([]);
  });

  it("un refus SANS compteur ne compte pas — c'est l'état d'avant le n°211", () => {
    const etat = { [lnKey(KW53, 0, 2)]: { st: "abgelehnt", motiv: "x" } };
    expect(eskalierteLn(etat, LN_ESKALATION_SCHWELLE)).toEqual([]);
  });

  it("PLUSIEURS semaines : le radar les voit TOUTES, pas seulement celle de l'écran", () => {
    const etat = {
      [lnKey(KW53, 0, 2)]: refus(2),
      [lnKey(KW34, 1, 4)]: refus(3),
      [lnKey(KW34, 0, 0)]: refus(1),          // sous le seuil
      [lnKey(KW34, 2, 3)]: { st: "geprueft" },  // pas un refus
    };
    const e = eskalierteLn(etat, LN_ESKALATION_SCHWELLE);
    expect(e.length).toBe(2);
    expect(e.map((x) => x.tag).sort()).toEqual([KW34, KW53]);
    // le plus chaud d'abord : trois refus passent devant deux
    expect(e[0].anzahl).toBe(3);
  });

  it("la ligne `|box` de la Disposition reste lisible et n'est pas prise pour un jour", () => {
    const etat = { [`${KW53}|0|box`]: refus(2) };
    const e = eskalierteLn(etat, LN_ESKALATION_SCHWELLE);
    expect(e.length).toBe(1);
    expect(e[0].d).toBe("box");
    expect(e[0].tag).toBe(KW53);
  });

  it("un magasin vide, ou absent, ne fabrique pas d'escalade", () => {
    expect(eskalierteLn({}, LN_ESKALATION_SCHWELLE)).toEqual([]);
    expect(eskalierteLn(undefined, LN_ESKALATION_SCHWELLE)).toEqual([]);
    expect(eskalierteLn(null, LN_ESKALATION_SCHWELLE)).toEqual([]);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le magasin LN traverse jusqu'à la ligne rouge du
//  cockpit de Koordination.
//    ln/management  ->  koordination/logic  (eskalierteLn -> eskalationen)
//    et, en sens inverse, la lecture QUE FAISAIT le cockpit
//    (`lnManagementListe` sur la semaine affichée) est gelée ici : c'est
//    elle qui manquait l'escalade.
//  Aucun mock : ce sont les vrais voisins.
// ---------------------------------------------------------------
const TRAVAILLE = [2, 4];
const semaineAffichee = () => ({
  tag: KW34, monday: new Date(2026, 7, 17),
  blocks: [{
    titles: Array(7).fill("P-TEST34-AKTUELLE-WOCHE"),
    days: Array.from({ length: 7 }, (_, d) => ({
      status: "", ln: "", re: "", kunde: "", anr: "",
      uhrzeit: TRAVAILLE.includes(d) ? "07:00-15:00" : "",
    })),
    pers: [{
      perDay: Array.from({ length: 7 }, (_, d) => (TRAVAILLE.includes(d)
        ? { gemeldet: "MA-1", funktion: "325 BUEP" } : {})),
    }],
  }],
});

describe("n212 · KETTE — du magasin LN jusqu'à la ligne rouge du cockpit", () => {

  // L'ÉTAT EXACT MESURÉ EN PRODUCTION : l'escalade est en KW 53, l'écran
  // affiche la KW 34. Une seule variable, deux lectures (P5).
  const etatProd = { [lnKey(KW53, 0, 2)]: refus(2, "P-TEST34 B : zweite Ablehnung — Eskalation erwartet") };

  it("LA LECTURE D'AVANT ne trouvait rien — le défaut, gelé ici", () => {
    const liste = lnManagementListe(semaineAffichee(), etatProd);
    expect(liste.length, "sans entree ce test ne mesurerait rien").toBeGreaterThan(0);
    const ancien = liste.filter((e) => e.lnStatus === "abgelehnt");
    expect(ancien, "le cockpit ne regardait que la semaine a l ecran").toEqual([]);
    // et le radar restait donc muet
    expect(eskalationen({ lnAbgelehnt2x: ancien })
      .some((x) => /Eskalation/.test(x.text))).toBe(false);
  });

  it("LA LECTURE D'APRÈS porte l'escalade jusqu'au radar, en rouge", () => {
    const esk = eskalierteLn(etatProd, LN_ESKALATION_SCHWELLE);
    expect(esk.length).toBe(1);
    const lignes = eskalationen({ lnAbgelehnt2x: esk });
    const ln = lignes.find((x) => /Eskalation/.test(x.text));
    expect(ln, "la ligne LN doit exister").toBeTruthy();
    expect(ln.schwere, "une escalade est rouge, pas orange").toBe("rot");
    expect(ln.text).toContain("1 LN");
    expect(ln.ziel, "elle doit renvoyer vers l ecran des LN").toBe("ln");
  });

  it("le radar ne fabrique pas d'escalade quand il n'y en a pas", () => {
    const sans = { [lnKey(KW53, 0, 2)]: refus(1) };
    const lignes = eskalationen({ lnAbgelehnt2x: eskalierteLn(sans, LN_ESKALATION_SCHWELLE) });
    expect(lignes.some((x) => /Eskalation/.test(x.text))).toBe(false);
  });

  // LE CŒUR : les deux canaux qui parlent au MÊME Teamleiter doivent porter
  // le MÊME seuil. La cloche part à `anzahl >= LN_ESKALATION_SCHWELLE`
  // (managementRepository / App.jsx) ; le radar doit basculer au même refus,
  // ni avant ni après — sinon l'un des deux ment.
  it("cloche et radar basculent au MÊME refus", () => {
    const clocheSonne = (n) => n >= LN_ESKALATION_SCHWELLE;
    for (let n = 0; n <= 4; n++) {
      const radar = eskalierteLn({ [lnKey(KW53, 0, 2)]: refus(n) }, LN_ESKALATION_SCHWELLE).length > 0;
      expect(radar, `au ${n}e refus les deux canaux doivent s accorder`).toBe(clocheSonne(n));
    }
  });

  it("le cockpit garde ses AUTRES escalades — le LN s'ajoute, il ne remplace rien", () => {
    const lignes = eskalationen({
      lnAbgelehnt2x: eskalierteLn(etatProd, LN_ESKALATION_SCHWELLE),
      belegeFehlen: 1,
    });
    expect(lignes.some((x) => /Tankbeleg/.test(x.text)), "le Tankbeleg mesure a l ecran").toBe(true);
    expect(lignes.some((x) => /Eskalation/.test(x.text))).toBe(true);
    expect(lignes.length, "le radar affichait (1), il doit afficher (2)").toBe(2);
  });
});
