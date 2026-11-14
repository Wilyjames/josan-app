// ============================================================
//  P3 P100 · part G4 · couloir RAPPELS, 14.11.2026 — LA PASTILLE D'UN BEREICH
//  OUVRE L'ONGLET QUI PORTE LE COMPTE.
//
//  LA DÉCISION, ET SA FORME. L'audit des notifications (l.348) portait « pas
//  de correctif » ; cette ligne vient d'un AUDIT, pas du propriétaire. M4 a
//  tranché deux fois : le PLAN prime (12:05Z), G4 au 42 derrière une clé AUS,
//  banc rouge d'abord ; puis la FORME (13:54Z, écrite dans
//  DECISIONS-PROPRIETAIRE) : c'est (b), une LISTE ORDONNÉE.
//      zahlReiter = { [bereichId]: [ { seg, n }, … ] }
//      · la pastille montre la SOMME des n ;
//      · le clic ouvre le PREMIER seg de la liste qui a n > 0 ;
//      · exemple Material : planung = [ {seg:"woche", n:knapp}, {seg:"ar", n:pruef} ].
//  Ce banc tient cette forme-là, pas celle que j'avais devinée au premier
//  jet (un objet { seg: n }) : l'ordre de la LISTE est une information que
//  l'appelant donne, et un objet ne l'aurait pas portée.
//
//  LE DÉFAUT, MESURÉ SUR LE CODE D'AVANT. Un clic sur la carte d'un Bereich
//  ouvrait `ersterReiterIn(bereiche, id, da)` : le PREMIER onglet disponible.
//  Mais la pastille montre un compte qui peut venir d'un AUTRE onglet du même
//  Bereich. Exemple du dépôt, Material-QR (MaterialVerfolgung.jsx:830) :
//      zahlen={{ pruefen: offenePruefungen.length + vorschlaege.length, … }}
//    et MATQR_BEREICHE.pruefen a DEUX onglets : ["pruefung", "vorschlaege"].
//  Zéro Rückgabe à prüfen et trois Vorschläge du radar : la pastille dit « 3 »
//  et le clic ouvrait « Prüfung », qui est VIDE. Le compte était vrai, l'onglet
//  était faux.
//
//  CE QUI RESTE AUX APPELANTS. Sans `zahlReiter`, l'information n'existe pas :
//  la règle retombe sur le premier onglet et RIEN ne change, même sous EIN.
//  C'est la clause ④, et c'est ce qui rend ce pas sans danger — allumer la clé
//  avant que les appelants donnent leurs listes est inoffensif, jamais
//  trompeur. Les appelants (Material, Fahrgemeinschaft) sont à M5, sous la
//  MÊME clé ; je ne tiens que la porte et la clé.
//
//  SOUS AUS : `ersterReiterIn`, exactement comme avant, et la pastille montre
//  le même nombre qu'avant. L'écran ne change pas d'un signe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ersterReiterIn, bereichZahl, bereichZiel, BEREICH_ZIEL_SCHALTER }
  from "../../modules/gemeinsam/modulBereiche.js";

/** La table du dépôt, celle de l'exemple : un Bereich à DEUX onglets. */
const BEREICHE = Object.freeze([
  { id: "ueberblick", icon: "cockpit", titel: "Überblick", unter: "…", segs: ["uebersicht", "bericht"] },
  { id: "pruefen", icon: "waage", titel: "Prüfen & Entscheiden", unter: "…", segs: ["pruefung", "vorschlaege"] },
  { id: "archiv", icon: "verlauf", titel: "Journal & Artikel", unter: "…", segs: ["journal", "artikel"] },
]);
const TOUS = () => true;
/** La forme (b) : une liste ORDONNÉE par Bereich. */
const liste = (...paare) => ({ pruefen: paare.map(([seg, n]) => ({ seg, n })) });

describe("P100 G4 ① sous AUS, le clic ouvre ce qu'il ouvrait avant", () => {
  it("le premier onglet disponible, même quand la liste porte le compte ailleurs", () => {
    const zr = liste(["pruefung", 0], ["vorschlaege", 3]);
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, zr, { an: false })).toBe("pruefung");
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, zr, { an: false }))
      .toBe(ersterReiterIn(BEREICHE, "pruefen", TOUS));
  });

  it("sans liste du tout, et sans interrupteur : la règle d'avant", () => {
    for (const id of ["ueberblick", "pruefen", "archiv"])
      expect(bereichZiel(BEREICHE, id, TOUS, null, { an: false }), id)
        .toBe(ersterReiterIn(BEREICHE, id, TOUS));
  });
});

describe("P100 G4 ② sous EIN, le clic ouvre le PREMIER seg de la liste qui a n > 0", () => {
  it("zéro Rückgabe, trois Vorschläge : la pastille ouvre « vorschlaege »", () => {
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, liste(["pruefung", 0], ["vorschlaege", 3]), { an: true }))
      .toBe("vorschlaege");
  });

  it("le compte sur le premier de la liste : il reste le premier, rien ne s'agite", () => {
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, liste(["pruefung", 2], ["vorschlaege", 0]), { an: true }))
      .toBe("pruefung");
  });

  it("L'ORDRE DE LA LISTE PRIME SUR L'ORDRE DES `segs` — c'est tout le sens de la forme (b)", () => {
    // `segs` dit ["pruefung", "vorschlaege"] ; la liste dit l'inverse. Les DEUX
    // portent un compte : c'est le premier de la LISTE qui s'ouvre, parce que
    // c'est l'appelant qui sait lequel presse. Un objet { seg: n } n'aurait pas
    // pu porter cette information : voilà pourquoi (b) est une liste.
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, liste(["vorschlaege", 9], ["pruefung", 1]), { an: true }))
      .toBe("vorschlaege");
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, liste(["pruefung", 1], ["vorschlaege", 9]), { an: true }))
      .toBe("pruefung");
  });

  it("l'exemple de Material, mot pour mot : planung = [ woche, ar ]", () => {
    const MAT = [{ id: "planung", icon: "kalender", titel: "Planung", unter: "…", segs: ["woche", "ar", "jahr"] }];
    const zr = (knapp, pruef) => ({ planung: [{ seg: "woche", n: knapp }, { seg: "ar", n: pruef }] });
    // rien d'urgent cette semaine, deux AR à vérifier : on ouvre « ar »
    expect(bereichZiel(MAT, "planung", TOUS, zr(0, 2), { an: true })).toBe("ar");
    expect(bereichZahl(MAT, "planung", {}, zr(0, 2))).toBe(2);
    // la semaine presse : on ouvre « woche », et la pastille dit 1 + 2
    expect(bereichZiel(MAT, "planung", TOUS, zr(1, 2), { an: true })).toBe("woche");
    expect(bereichZahl(MAT, "planung", {}, zr(1, 2))).toBe(3);
  });

  it("l'onglet qui porte le compte est CACHÉ (da) : on n'ouvre pas une porte fermée", () => {
    const zr = liste(["vorschlaege", 3], ["pruefung", 1]);
    const da = (s) => s !== "vorschlaege";
    // le premier porteur est caché : on prend le porteur SUIVANT
    expect(bereichZiel(BEREICHE, "pruefen", da, zr, { an: true })).toBe("pruefung");
    // et si AUCUN porteur n'est visible, le premier disponible, comme avant
    expect(bereichZiel(BEREICHE, "pruefen", da, liste(["vorschlaege", 3]), { an: true }))
      .toBe(ersterReiterIn(BEREICHE, "pruefen", da));
  });

  it("aucun n > 0 : le premier disponible, comme avant", () => {
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, liste(["pruefung", 0], ["vorschlaege", 0]), { an: true }))
      .toBe("pruefung");
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, { pruefen: [] }, { an: true })).toBe("pruefung");
  });

  it("un seg ÉTRANGER au Bereich ne s'ouvre jamais, même avec un gros compte", () => {
    // Une liste mal remplie ne doit pas faire sortir le clic de son Bereich.
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, { pruefen: [{ seg: "journal", n: 99 }] }, { an: true }))
      .toBe("pruefung");
  });

  it("une liste tordue ne devient pas un onglet", () => {
    for (const faux of [[null], [{}], [{ seg: "pruefung" }], [{ seg: "pruefung", n: "3" }],
                        [{ seg: "pruefung", n: -4 }], [{ seg: "pruefung", n: NaN }]])
      expect(bereichZiel(BEREICHE, "pruefen", TOUS, { pruefen: faux }, { an: true }), JSON.stringify(faux))
        .toBe("pruefung");
    // « vorschlaege » ne s'ouvre que par un VRAI nombre > 0
    expect(bereichZiel(BEREICHE, "pruefen", TOUS, { pruefen: [{ seg: "vorschlaege", n: "3" }] }, { an: true }))
      .toBe("pruefung");
  });

  it("un Bereich inconnu ne devient pas un onglet", () => {
    expect(bereichZiel(BEREICHE, "erfunden", TOUS, { erfunden: [{ seg: "x", n: 5 }] }, { an: true })).toBe("");
    expect(bereichZiel(null, "pruefen", TOUS, null, { an: true })).toBe("");
  });
});

describe("P100 G4 ③ la pastille montre la SOMME des n — et la forme d'avant reste lue", () => {
  it("un nombre par Bereich (la forme des appelants d'aujourd'hui) est rendu tel quel", () => {
    expect(bereichZahl(BEREICHE, "pruefen", { pruefen: 3 })).toBe(3);
    expect(bereichZahl(BEREICHE, "pruefen", { pruefen: 0 })).toBe(0);
    expect(bereichZahl(BEREICHE, "pruefen", {})).toBe(0);
  });

  it("la liste fait la somme des n, dans n'importe quel ordre", () => {
    expect(bereichZahl(BEREICHE, "pruefen", {}, liste(["pruefung", 0], ["vorschlaege", 3]))).toBe(3);
    expect(bereichZahl(BEREICHE, "pruefen", {}, liste(["vorschlaege", 1], ["pruefung", 2]))).toBe(3);
  });

  it("la liste PRIME sur le nombre par Bereich quand les deux sont donnés", () => {
    expect(bereichZahl(BEREICHE, "pruefen", { pruefen: 99 }, liste(["pruefung", 2]))).toBe(2);
  });

  it("un seg étranger au Bereich ne compte pas dans la pastille", () => {
    expect(bereichZahl(BEREICHE, "pruefen", {}, { pruefen: [{ seg: "pruefung", n: 2 }, { seg: "journal", n: 7 }] }))
      .toBe(2);
  });

  it("ce qui n'est pas un nombre positif ne devient pas un compte", () => {
    for (const faux of [null, undefined, "3", NaN, {}])
      expect(bereichZahl(BEREICHE, "pruefen", { pruefen: faux }), String(faux)).toBe(0);
    expect(bereichZahl(BEREICHE, "pruefen", {}, { pruefen: [{ seg: "pruefung", n: "3" }] })).toBe(0);
    expect(bereichZahl(BEREICHE, "pruefen", {}, { pruefen: [{ seg: "pruefung", n: -4 }] })).toBe(0);
    expect(bereichZahl(BEREICHE, "erfunden", { erfunden: 5 })).toBe(5);   // nombre : rendu tel quel
    expect(bereichZahl(null, "pruefen", {})).toBe(0);
  });
});

describe("P100 G4 ③b un onglet CACHÉ ne compte pas dans la pastille (M4, 14:20Z)", () => {
  // LA DÉCISION. Au premier jet de la forme (b) la somme ne filtrait PAS par
  // `da` : je tenais que la pastille montre ce que l'appelant a compté. M4 a
  // tranché l'inverse, et c'est plus juste : un chiffre qu'on ne peut pas
  // atteindre est un chiffre qui MENT. Si le seul porteur est caché, la
  // pastille ne paraît pas du tout (l'écran ne l'affiche qu'à n > 0) et le
  // clic ouvre le premier onglet disponible — les deux disent la même chose.
  const da = (s) => s !== "vorschlaege";

  it("le compte d'un onglet caché est retiré de la somme", () => {
    expect(bereichZahl(BEREICHE, "pruefen", {}, liste(["pruefung", 2], ["vorschlaege", 3]), da)).toBe(2);
  });

  it("tous les porteurs cachés : la pastille ne paraît pas, et le clic ne mène pas chez eux", () => {
    const zr = liste(["vorschlaege", 3]);
    expect(bereichZahl(BEREICHE, "pruefen", {}, zr, da)).toBe(0);
    expect(bereichZiel(BEREICHE, "pruefen", da, zr, { an: true }))
      .toBe(ersterReiterIn(BEREICHE, "pruefen", da));
  });

  it("sans `da`, rien n'est caché : la somme est entière, comme avant", () => {
    const zr = liste(["pruefung", 2], ["vorschlaege", 3]);
    expect(bereichZahl(BEREICHE, "pruefen", {}, zr)).toBe(5);
    expect(bereichZahl(BEREICHE, "pruefen", {}, zr, TOUS)).toBe(5);
  });

  it("la pastille et le clic ne se contredisent JAMAIS : zéro ⇔ aucun porteur visible", () => {
    // L'invariant, éprouvé sur les quatre combinaisons de visibilité.
    for (const cache of [[], ["pruefung"], ["vorschlaege"], ["pruefung", "vorschlaege"]]) {
      const d = (s) => !cache.includes(s);
      const zr = liste(["pruefung", 2], ["vorschlaege", 3]);
      const n = bereichZahl(BEREICHE, "pruefen", {}, zr, d);
      const ziel = bereichZiel(BEREICHE, "pruefen", d, zr, { an: true });
      const porteurVisible = ["pruefung", "vorschlaege"].some((s) => d(s));
      expect(n > 0, JSON.stringify(cache)).toBe(porteurVisible);
      if (n > 0) expect(d(ziel), JSON.stringify(cache)).toBe(true);
    }
  });

  it("un nombre par Bereich ne nomme aucun onglet : `da` ne peut rien y retirer", () => {
    // La forme d'aujourd'hui ne dit pas DE QUEL onglet vient son compte :
    // le filtre n'a pas de prise, et on ne devine pas. Rien ne change.
    expect(bereichZahl(BEREICHE, "pruefen", { pruefen: 3 }, null, da)).toBe(3);
  });
});

describe("P100 G4 ④ SANS DANGER : avec les appelants d'aujourd'hui, EIN ne change RIEN", () => {
  it("sans `zahlReiter`, aucun onglet n'est nommé : la règle retombe sur le premier", () => {
    // C'est exactement la forme de MaterialVerfolgung.jsx:830 et de
    // MaterialModulKopf.jsx:46 aujourd'hui : un nombre par Bereich, et pas de
    // liste. Allumer la clé avant que M5 ait adapté ses appelants est donc
    // inoffensif, pas trompeur.
    const dAujourdhui = { ueberblick: 4, pruefen: 3, archiv: 0 };
    for (const id of ["ueberblick", "pruefen", "archiv"]) {
      expect(bereichZiel(BEREICHE, id, TOUS, null, { an: true }), id)
        .toBe(ersterReiterIn(BEREICHE, id, TOUS));
      expect(bereichZahl(BEREICHE, id, dAujourdhui), id).toBe(dAujourdhui[id]);
    }
  });

  it("un Bereich à UN seul onglet : la question ne se pose pas, et la réponse est la même", () => {
    const un = [{ id: "probleme", icon: "alert", titel: "Probleme", unter: "…", segs: ["probleme"] }];
    const zr = { probleme: [{ seg: "probleme", n: 2 }] };
    expect(bereichZiel(un, "probleme", TOUS, zr, { an: true })).toBe("probleme");
    expect(bereichZiel(un, "probleme", TOUS, zr, { an: false })).toBe("probleme");
    expect(bereichZahl(un, "probleme", {}, zr)).toBe(2);
    expect(bereichZahl(un, "probleme", { probleme: 2 })).toBe(2);
  });
});

describe("P100 G4 ⑤ l'interrupteur : une clé, une fiche, et l'écran s'en sert", () => {
  const REGLE = readFileSync(new URL("../../modules/gemeinsam/modulBereiche.js", import.meta.url), "utf8");
  const ECRAN = readFileSync(new URL("../../modules/gemeinsam/ModulBereiche.jsx", import.meta.url), "utf8");
  const code = (s) => s.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");

  it("la clé est nommée une fois, dans la règle, et lue par schalterAn", () => {
    expect(BEREICH_ZIEL_SCHALTER).toBe("ui:bereich_pastille_ziel");
    expect((code(REGLE).match(/"ui:bereich_pastille_ziel"/g) || []).length).toBe(1);
    expect(code(REGLE)).toMatch(/schalterAn\(BEREICH_ZIEL_SCHALTER\)/);
  });

  it("l'écran n'a pas sa propre copie de la règle : il appelle les deux portes", () => {
    expect(code(ECRAN)).toMatch(/bereichZiel\(/);
    expect(code(ECRAN)).toMatch(/bereichZahl\(/);
    expect(code(ECRAN), "l'écran prend la liste de l'appelant").toMatch(/zahlReiter/);
    expect(code(ECRAN), "et il passe `da` à la pastille, pour qu'elle ne compte pas un onglet caché")
      .toMatch(/bereichZahl\(bereiche,\s*b\.id,\s*zahlen,\s*zahlReiter,\s*da\)/);
    expect(code(ECRAN), "l'écran ne lit pas l'interrupteur lui-même").not.toMatch(/schalterAn/);
    expect(code(ECRAN), "et il ne refait pas le choix de l'onglet à la main").not.toMatch(/ersterReiterIn\(/);
  });

  it("la fiche du docs/schalter existe, nomme la clé et la forme décidée", () => {
    const f = readFileSync(new URL("../../../docs/schalter/ui-bereich-pastille-ziel.md", import.meta.url), "utf8");
    expect(f).toMatch(/ui:bereich_pastille_ziel/);
    expect(f).toMatch(/ersterReiterIn/);
    expect(f).toMatch(/zahlReiter/);
    expect(f, "la fiche dit que la somme filtre par `da`").toMatch(/da\(seg\)/);
  });
});
