// ============================================================
//  L05 → L08 — LA PASTILLE DE « heruntergeladen ».
//
//  Demande du lot L05 : il fait de `heruntergeladen` une situation a part
//  entiere de la dimension CIRCULATION (`DIMENSION_LAGEN.umlauf`,
//  lib/dokument/vertrauen.js). Jusque-la, un PDF descendu sur un appareil
//  etait rendu comme `app_gesendet`, avec `weg: HERUNTERLADEN` dans ses
//  details (vertrauen.js l.973-974) : la situation `heruntergeladen`
//  n'atteignait jamais la table des couleurs de l'ecran.
//
//  CE QUE CE BANC TIENT, et pourquoi il vaut mieux qu'une assertion sur une
//  seule clef : l'INVARIANT. Aucune situation du vocabulaire FERME de
//  `vertrauen.js` ne doit tomber dans le repli `|| "slate"` de l'ecran, parce
//  que slate n'y est pas une absence de couleur — il VEUT DIRE « pas mesure »
//  (le bloc de commentaire de DokumentAnsicht.jsx le dit en toutes lettres).
//  Le banc lit le catalogue A L'EXECUTION : le jour ou L05 pose
//  `heruntergeladen` dans `DIMENSION_LAGEN.umlauf`, il verifie tout seul que
//  la couleur est la — et il rougira a la prochaine situation ajoutee sans la
//  sienne, par n'importe quel lot.
// ============================================================
import { describe, it, expect } from "vitest";
import { DIMENSIONEN, DIMENSION_LAGEN, DIMENSION_SATZ, naechsteAktion, NAECHSTE_AKTION, NAECHSTE_AKTION_SATZ, dokumentDimensionen, UMLAUF_ART } from "../../../lib/dokument/vertrauen.js";
import { DIM_FARBE } from "../../../modules/dateien/components/DokumentAnsicht.jsx";

const KLASSEN = ["slate", "amber", "green", "blue", "red"];

//  LA RESERVE, mot pour mot : la seconde moitie de la phrase que L05 donne a
//  `heruntergeladen`, et deja celle de `teilen_angefragt`. C'est par elle que
//  la couleur se decide — pas par une analogie.
const RESERVE = "eine Zustellung ist damit nicht belegt";
const GRUEN_ABOUTI = ["freigegeben", "papier_geprueft", "vollstaendig_erhalten", "angenommen"];

/** Les situations dont la PHRASE porte la reserve, lues au catalogue. */
const mitReserve = () => Object.entries(DIMENSION_SATZ)
  .filter(([, satz]) => String(satz).includes(RESERVE))
  .map(([k]) => k.split(".")[1]);

describe("la table des couleurs couvre le vocabulaire ferme des dimensions", () => {
  it("chaque situation de chaque dimension a sa couleur", () => {
    const ohne = [];
    for (const dim of DIMENSIONEN) {
      for (const lage of DIMENSION_LAGEN[dim] || []) {
        if (!DIM_FARBE[lage]) ohne.push(`${dim}.${lage}`);
      }
    }
    // Un repli sur slate dirait « nicht gemessen » d'un fait mesure.
    expect(ohne).toEqual([]);
  });

  it("aucune couleur n'est inventee hors des cinq classes", () => {
    for (const [lage, farbe] of Object.entries(DIM_FARBE)) {
      expect(KLASSEN, `${lage} → ${farbe}`).toContain(farbe);
    }
  });

  it("« nicht gemessen » est slate, et slate n'est porte que par l'inconnu ou l'inerte", () => {
    expect(DIM_FARBE.nicht_gemessen).toBe("slate");
    // Les deux seules autres situations en slate sont des etats sans action
    // due ni verdict : un brouillon et une piece remplacee.
    const slate = Object.entries(DIM_FARBE).filter(([, f]) => f === "slate").map(([l]) => l).sort();
    expect(slate).toEqual(["entwurf", "ersetzt", "nicht_gemessen"]);
  });
});

describe("« heruntergeladen » — sa couleur, et la raison de ce choix", () => {
  it("elle existe, donc la pastille ne retombe pas sur slate", () => {
    expect(DIM_FARBE.heruntergeladen).toBeTruthy();
    expect(DIM_FARBE.heruntergeladen).not.toBe("slate");
  });

  it("elle est AMBER, par decision de charte — et sa jumelle de clause avec elle", () => {
    // DECISION DE CHARTE : amber = non prouve. La couleur ne dit pas QUEL pas
    // a eu lieu (la phrase de DIMENSION_SATZ le dit), elle dit la CLASSE — et
    // un pas de distribution dont la remise n'est PAS prouvee n'est pas de la
    // meme classe qu'un envoi que l'app a reellement porte.
    expect(DIM_FARBE.heruntergeladen).toBe("amber");
    expect(DIM_FARBE.teilen_angefragt).toBe("amber");
    // Les deux pas PROUVES de la dimension restent blue, et c'est ce qui donne
    // son sens au changement : sans eux, amber ne distinguerait plus rien.
    expect(DIM_FARBE.app_gesendet).toBe("blue");
    expect(DIM_FARBE.app_geoeffnet).toBe("blue");
  });

  it("LES DEUX ENSEMBLE, JAMAIS UN SEUL — c'est le coeur de la decision", () => {
    // Deux reserves identiques dans deux couleurs seraient l'ecran se
    // contredisant lui-meme. Ce banc rougit si un lot n'en repeint qu'une.
    expect(DIM_FARBE.heruntergeladen).toBe(DIM_FARBE.teilen_angefragt);
  });

  it("amber couvre desormais deux choses, et la dimension le montre", () => {
    // `zu_senden` — rien n'est parti, c'est DU — et les deux etats a reserve
    // — ce n'est pas PROUVE. La charte range les deux sous amber ; green,
    // red et slate gardent chacun leur sens exclusif.
    expect(DIM_FARBE.zu_senden).toBe("amber");
    const amber = Object.entries(DIM_FARBE).filter(([, f]) => f === "amber").map(([l]) => l);
    for (const l of ["zu_senden", "teilen_angefragt", "heruntergeladen"]) expect(amber).toContain(l);
  });

  it("elle n'ajoute AUCUNE sixieme teinte a l'ecran", () => {
    expect(new Set(Object.values(DIM_FARBE)).size).toBeLessThanOrEqual(KLASSEN.length);
  });

  it("le choix NE suit PLUS `app_gesendet` — et c'est precisement la decision", () => {
    // Avant L05, vertrauen.js rendait un telechargement comme `app_gesendet` :
    // l'ecran disait « In der App versendet » d'une piece que l'app n'avait
    // jamais envoyee. C'etait le defaut S058-8, pas une reference. La charte
    // separe donc les deux classes, et ce banc tient cette separation.
    const src = String(DIMENSION_SATZ && DIMENSION_SATZ["umlauf.app_gesendet"] || "");
    expect(src.length).toBeGreaterThan(0);
    expect(DIM_FARBE.heruntergeladen).not.toBe(DIM_FARBE.app_gesendet);
  });
});

// ------------------------------------------------------------
//  CE QUI TRANCHE : LA RESERVE DE LA PHRASE, PAS UNE ANALOGIE
// ------------------------------------------------------------
describe("l'ecran ne contredit pas le texte qu'il affiche", () => {
  it("la reserve existe deja dans le catalogue, portee par `teilen_angefragt`", () => {
    // La phrase de L05 reprend cette seconde moitie MOT POUR MOT. Si ce banc
    // rougit, c'est la clause de reference qui a bouge : il faut alors relire
    // le choix de couleur, pas rafistoler l'assertion.
    expect(DIMENSION_SATZ["umlauf.teilen_angefragt"]).toContain(RESERVE);
  });

  it("toutes les situations qui portent la reserve partagent UNE classe", () => {
    // Aujourd'hui : `teilen_angefragt` seule. Quand L05 posera la phrase de
    // `heruntergeladen`, elles seront deux — et ce banc exigera qu'elles
    // s'accordent. Deux reserves identiques dans deux couleurs seraient
    // l'ecran se contredisant LUI-MEME.
    const lagen = mitReserve();
    expect(lagen.length).toBeGreaterThan(0);
    const farben = new Set(lagen.map((l) => DIM_FARBE[l]));
    expect([...farben], `situations a reserve : ${lagen.join(", ")}`).toHaveLength(1);
    // DECISION DE CHARTE : amber = non prouve.
    expect([...farben][0]).toBe("amber");
  });

  it("aucune situation a reserve ne porte le vert de l'abouti", () => {
    // C'est LA couleur qui ferait mentir la pastille la ou la phrase est
    // honnete — et c'est justement celle qu'on ne prend pas.
    for (const l of mitReserve()) expect(DIM_FARBE[l]).not.toBe("green");
    expect(DIM_FARBE.heruntergeladen).not.toBe("green");
    // Temoin : le vert est bien reserve aux quatre situations abouties.
    const gruen = Object.entries(DIM_FARBE).filter(([, f]) => f === "green").map(([l]) => l).sort();
    expect(gruen).toEqual([...GRUEN_ABOUTI].sort());
  });
});

// ------------------------------------------------------------
//  ET L'OBLIGATION N'EST PAS PERDUE : ELLE VIT AILLEURS
// ------------------------------------------------------------
describe("la reserve reste dite — par la ligne de la prochaine action", () => {
  const dimensionen = ({ verteilt = null } = {}) => ({
    inhalt: { lage: "freigegeben" },
    unterschriften: { lage: "papier_geprueft" },
    umlauf: { lage: "heruntergeladen" },
    rueckgabe: { lage: "erwartet" },
    kontrolle: { lage: "nicht_gemessen" },
    verteilt,
  });

  it("un telechargement seul laisse « senden » comme prochaine action", () => {
    // `naechsteAktion` decide l'envoi sur la MARQUE de distribution
    // (`D.verteilt`), jamais sur le journal de circulation : un
    // telechargement n'ecrit qu'au journal. L'obligation est donc a l'ecran,
    // en toutes lettres — ce n'est pas a la couleur de la porter.
    expect(naechsteAktion(dimensionen())).toBe(NAECHSTE_AKTION.SENDEN);
    expect(NAECHSTE_AKTION_SATZ[NAECHSTE_AKTION.SENDEN]).toBe("An die zuständige Person senden");
  });

  it("une fois la piece vraiment distribuee, l'action change", () => {
    const d = dimensionen({ verteilt: { am: "2026-10-16T08:00:00.000Z", weg: "app" } });
    expect(naechsteAktion(d)).not.toBe(NAECHSTE_AKTION.SENDEN);
  });
});

// ------------------------------------------------------------
//  CE QUI RESTE DE MA MESURE DE `zu_senden`, ET CE QUI EN TOMBE.
//
//  RECTIFICATION — ce bloc mesurait l'arbre de BASE, et L05 a raison de le
//  dire. La ligne « un telechargement rend `app_gesendet` » y est vraie, mais
//  elle EST le defaut S058-8 : l'ecran disait « In der App versendet » d'une
//  piece que l'app n'avait jamais envoyee. Ce qui tient : la premisse « avant
//  la correction l'etat tombait sur `zu_senden` » etait bien fausse, et ce
//  banc le mesure encore. Ce qui tombe : « donc la continuite plaide pour
//  blue » — une continuite avec un defaut ne plaide pour rien, et la couleur
//  est tranchee par la charte (amber = non prouve), pas par cette mesure.
//  Une mesure qui ne nomme pas l'arbre sur lequel elle a ete prise n'est pas
//  une mesure.
//
//  Le lot L05 a propose `amber` « par continuite avec `zu_senden`, qui portait
//  l'etat avant ». CETTE premisse est inversee, et ce banc la mesure sur le
//  vrai moteur plutot que de la lire : dans la chaine de `dokumentDimensionen`,
//  la branche du telechargement passe AVANT le repli `zu_senden`, qui est donc
//  precisement l'etat ou l'on est TANT QU'IL N'Y A PAS eu de telechargement.
//  L05 arrive a `amber` par un chemin faux ; la charte y arrive par un chemin
//  vrai — la reserve de la phrase. La conclusion etait la sienne, la raison
//  n'etait pas la bonne, et c'est la raison qui est inscrite ici.
//
//  Les assertions tiennent des DEUX cotes de la livraison L05 : avant, la
//  situation lue est `app_gesendet` ; apres, `heruntergeladen`. Jamais
//  `zu_senden`, et jamais slate.
// ------------------------------------------------------------
describe("un telechargement ne lit jamais « zu_senden »", () => {
  const gabarit = { zonen: [], felder: [] };
  const dok = (umlauf) => ({ id: "d1", wurzel: "d1", version: 1, art: "fwd", felder: {}, umlauf });
  const lageVon = (umlauf) => {
    const D = dokumentDimensionen(dok(umlauf), gabarit, []);
    return D && D.umlauf && D.umlauf.lage;
  };
  const TELECHARGE = [{ art: UMLAUF_ART.HERUNTERGELADEN, am: "2026-10-16T08:00:00.000Z", von: "Tester", version: 1 }];

  it("un telechargement seul ne rend pas `zu_senden`, et sa pastille n'est ni slate ni verte", () => {
    const lage = lageVon(TELECHARGE);
    expect(lage).not.toBe("zu_senden");
    expect(lage).not.toBe("nicht_gemessen");
    // Avant la livraison L05 : `app_gesendet` — et c'etait le defaut S058-8
    // lui-meme. Apres : `heruntergeladen`. Ce banc tourne sur les deux arbres,
    // donc il n'affirme ici que ce qui vaut des deux cotes : la situation est
    // MESUREE (jamais slate) et elle n'est pas ABOUTIE (jamais green).
    expect(["app_gesendet", "heruntergeladen"]).toContain(lage);
    expect(DIM_FARBE[lage]).toBeTruthy();
    expect(DIM_FARBE[lage]).not.toBe("slate");
    expect(DIM_FARBE[lage]).not.toBe("green");
    // Et la couleur de CHAQUE situation est celle que la charte lui donne.
    expect(DIM_FARBE[lage]).toBe(lage === "heruntergeladen" ? "amber" : "blue");
  });

  it("`zu_senden` est l'etat SANS telechargement — c'est lui qui est amber", () => {
    expect(lageVon([])).toBe("zu_senden");
    expect(DIM_FARBE.zu_senden).toBe("amber");
  });

  it("sans journal du tout, c'est `nicht_gemessen` — et la, slate est juste", () => {
    expect(lageVon(null)).toBe("nicht_gemessen");
    expect(DIM_FARBE.nicht_gemessen).toBe("slate");
  });
});
