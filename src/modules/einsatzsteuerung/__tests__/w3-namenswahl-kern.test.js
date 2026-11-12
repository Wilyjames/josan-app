// ============================================================
//  BANC W3 · UNIT — LE NOYAU DE LA LISTE DES NOMS (clause 241 ③)
//
//  CE QUE CE BANC MESURE, ET POURQUOI IL EXISTE.
//
//  le propriétaire, clause 241 : « Quand on choisit le nom dans la liste
//  deroulante en tapant le nom ca ne doit plus faire de fehler.. en
//  ecrivant ca doit proposer le nom correspondant dans la liste
//  deroulante. »
//
//  Trois faits mesurés sur la tête de v2-socle avant d'écrire le noyau :
//   ① la datalist native ne filtre que par préfixe de la chaîne ENTIÈRE,
//     donc « müller » ne propose jamais « Thomas Müller » ;
//   ② `setP` (App.jsx l.6341) retournait SEC sur un préfixe de nom connu ;
//   ③ `nameEntgangen` (l.6411) jetait un toast rouge au blur pour un nom
//     écrit dans l'autre ordre.
//  Chacun des trois a son cas ici, et chacun échouerait sur l'ancien
//  chemin — le banc de chaîne le montre en jouant les deux.
//
//  FIXTURES INVENTÉES, aucune donnée personnelle : des noms fabriqués pour
//  ce banc, et deux homonymes construits exprès.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ART, WAHL_LEER, WIRKUNG, aufloesenAus, falten, klemmt, lageArt, listenLage,
  rahmenBricht, sichtbareVorschlaege, treffer, vorschlaegeAus, wahlSchritt, worte, zusatzVon,
} from "../namenKern.js";

// Le format est celui que `namensListe` (logic.js l.148) rend déjà.
const E = (wert, name, maId, zusatz = "") => ({ wert, name, maId, zusatz, mehrfach: !!zusatz });
const LISTE = [
  E("Thomas Müller · Hansestadt", "Thomas Müller", "MA-1", "Hansestadt"),
  E("Thomas Müller · Seestadt", "Thomas Müller", "MA-2", "Seestadt"),
  E("Anna Schön", "Anna Schön", "MA-3"),
  E("Anna Müller-Schmidt", "Anna Müller-Schmidt", "MA-4"),
  E("Michał Kowalczyk", "Michał Kowalczyk", "MA-5"),
  E("Işıl Yıldız", "Işıl Yıldız", "MA-6"),
  E("Ionuț Popescu", "Ionuț Popescu", "MA-7"),
  E("Jean Pierre Dubois", "Jean Pierre Dubois", "MA-8"),
  E("Weiß Baubetreuung", "Weiß Baubetreuung", "MA-9"),
];
const namen = (v) => v.map((x) => x.wert);

// ------------------------------------------------------------
describe("① le pliage — cinq langues, et pas une lettre perdue", () => {
  it("la casse et les accents tombent", () => {
    expect(falten("Müller")).toBe("muller");
    expect(falten("MÜLLER")).toBe("muller");
    expect(falten("  Thomas   Müller ")).toBe("thomas muller");
  });

  it("les cinq lettres que NFD ne décompose pas sont nommées, une par une", () => {
    // Sans la table SONDER, chacune de ces cinq lignes rendrait un mot
    // introuvable : c'est la raison d'être de la table, pas un ornement.
    expect(falten("Weiß")).toBe("weiss");            // allemand
    expect(falten("Michał")).toBe("michal");         // polonais
    expect(falten("Işıl")).toBe("isil");             // turc, i sans point
    expect(falten("Ionuț")).toBe("ionut");           // roumain, virgule souscrite
    expect(falten("Søren")).toBe("soren");
  });

  it("la ponctuation devient une frontière de mot, jamais une lettre", () => {
    expect(falten("Müller-Schmidt")).toBe("muller schmidt");
    expect(worte("Anna Müller-Schmidt")).toEqual(["anna", "muller", "schmidt"]);
    expect(falten("Thomas Müller · Hansestadt")).toBe("thomas muller hansestadt");
  });

  it("un texte vide reste vide — il ne devient jamais un mot", () => {
    for (const x of ["", "   ", null, undefined, "···"]) expect(falten(x)).toBe("");
  });

  it("le discriminant se DÉDUIT de la valeur, il ne se recompose pas", () => {
    expect(zusatzVon(LISTE[0], " · ")).toBe("Hansestadt");
    expect(zusatzVon(LISTE[2], " · ")).toBe("");        // pas d'homonyme, pas de discriminant
    expect(zusatzVon({ wert: "X", name: "X" }, "")).toBe("");
  });
});

// ------------------------------------------------------------
describe("② les sept façons dont un texte désigne un nom", () => {
  const tm = LISTE[0];
  const art = (t, e = tm) => (treffer(e, t) || {}).art || null;

  it("exact, préfixe, ordre inversé, mot, initiales, contenu, discriminant", () => {
    expect(art("Thomas Müller")).toBe(ART.EXAKT);
    expect(art("thomas muller")).toBe(ART.EXAKT);         // ① la casse ne fait plus d'écart
    expect(art("thomas mü")).toBe(ART.PRAEFIX);
    expect(art("Müller Thomas")).toBe(ART.UMGESTELLT);    // ③ l'ordre inversé n'est plus une erreur
    expect(art("mül")).toBe(ART.WORT);                    // ① ce que la datalist ne trouvait pas
    expect(art("tm")).toBe(ART.INITIALEN);
    expect(art("ülle")).toBe(ART.ENTHALTEN);
    expect(art("hansestadt")).toBe(ART.ZUSATZ);
  });

  it("un texte qui ne désigne rien rend null — jamais un « peut-être »", () => {
    for (const t of ["zzz", "xq", "1234", "  "]) expect(treffer(tm, t)).toBe(null);
  });

  it("l'ordre inversé exige des mots DISTINCTS : « müller müller » ne passe pas", () => {
    expect(treffer(tm, "müller müller")).toBe(null);
    expect(art("muller thomas")).toBe(ART.UMGESTELLT);
  });

  it("les initiales demandent deux lettres et deux mots", () => {
    expect(art("t")).toBe(ART.PRAEFIX);                    // une lettre est un préfixe, pas une initiale
    expect(treffer(E("Zorn", "Zorn", "MA-Z"), "zn")).toBe(null);  // un seul mot : pas d'initiales
    expect(art("tm", LISTE[7])).toBe(null);                // « tm » n'est pas Jean Pierre Dubois
    expect(art("jp", LISTE[7])).toBe(ART.INITIALEN);       // un préfixe des initiales suffit
    expect(art("jpd", LISTE[7])).toBe(ART.INITIALEN);
  });

  it("une entrée sans nom ni valeur ne désigne rien (aucun garde-fou muet)", () => {
    expect(treffer(null, "x")).toBe(null);
    expect(treffer({}, "x")).toBe(null);
  });
});

// ------------------------------------------------------------
describe("③ les propositions, et leur ordre", () => {
  it("préfixe exact avant préfixe de mot avant contenu", () => {
    const v = vorschlaegeAus(LISTE, "mül", { max: 9 });
    // « Müller-Schmidt » et les deux « Müller » répondent tous par un MOT ;
    // la classe est la même, l'ordre à l'intérieur est celui du nom plié.
    expect(namen(v)).toEqual([
      "Anna Müller-Schmidt", "Thomas Müller · Hansestadt", "Thomas Müller · Seestadt",
    ]);
    expect(v.every((x) => x.art === ART.WORT)).toBe(true);
  });

  it("l'exact passe devant tout le reste", () => {
    const v = vorschlaegeAus(LISTE, "Anna Schön", { max: 9 });
    expect(v[0].wert).toBe("Anna Schön");
    expect(v[0].art).toBe(ART.EXAKT);
  });

  it("`max` coupe la liste, et une valeur non finie ne coupe pas", () => {
    expect(vorschlaegeAus(LISTE, "mül", { max: 2 })).toHaveLength(2);
    expect(vorschlaegeAus(LISTE, "mül", { max: Infinity })).toHaveLength(3);
    expect(vorschlaegeAus(LISTE, "mül")).toHaveLength(3);   // défaut 8, trois répondent
  });

  it("un texte vide ne propose RIEN — une liste entière n'est pas une proposition", () => {
    expect(vorschlaegeAus(LISTE, "")).toEqual([]);
    expect(vorschlaegeAus(null, "mül")).toEqual([]);
  });

  it("le tri est stable et sans locale : deux appels rendent le même ordre", () => {
    const a = namen(vorschlaegeAus(LISTE, "a", { max: 9 }));
    const b = namen(vorschlaegeAus([...LISTE].reverse(), "a", { max: 9 }));
    expect(a).toEqual(b);
  });
});

// ------------------------------------------------------------
describe("④ la résolution — quatre réponses, et pas une de plus", () => {
  it("rien d'écrit : `leer`, et surtout PAS `niemand`", () => {
    // Vider une cellule est un geste réel du plan. Le confondre avec
    // « personne ne répond » le transformerait en refus.
    expect(aufloesenAus(LISTE, "")).toEqual({ leer: true });
    expect(aufloesenAus(LISTE, "   ")).toEqual({ leer: true });
  });

  it("une seule personne répond : elle est posée, avec son identifiant", () => {
    expect(aufloesenAus(LISTE, "Anna Schön").eindeutig).toEqual({
      wert: "Anna Schön", name: "Anna Schön", maId: "MA-3",
    });
    // ② le cas qui faisait un RETOUR SEC : « schö » est un préfixe.
    expect(aufloesenAus(LISTE, "schö").eindeutig.maId).toBe("MA-3");
    // ③ le cas qui faisait un TOAST ROUGE : l'ordre inversé.
    expect(aufloesenAus(LISTE, "Schön Anna").eindeutig.maId).toBe("MA-3");
    expect(aufloesenAus(LISTE, "kowalczyk").eindeutig.maId).toBe("MA-5");
    expect(aufloesenAus(LISTE, "michal").eindeutig.maId).toBe("MA-5");
  });

  it("deux homonymes : `mehrdeutig`, jamais le premier des deux", () => {
    const r = aufloesenAus(LISTE, "Thomas Müller");
    expect(r.eindeutig).toBeUndefined();
    expect(r.mehrdeutig.map((x) => x.maId)).toEqual(["MA-1", "MA-2"]);
  });

  it("la valeur DÉCORÉE tranche l'homonymie — c'est ce que la liste pose", () => {
    expect(aufloesenAus(LISTE, "Thomas Müller · Seestadt").eindeutig.maId).toBe("MA-2");
  });

  it("le nom NU d'un homonyme ne se laisse pas départager par le confort", () => {
    // « mül » rend trois candidats : la question reste posée.
    expect(aufloesenAus(LISTE, "mül").mehrdeutig).toHaveLength(3);
  });

  it("personne : `niemand`, et le texte voyage avec, pour être corrigé", () => {
    expect(aufloesenAus(LISTE, "Zzz Qqq")).toEqual({ niemand: true, text: "Zzz Qqq" });
  });
});

// ------------------------------------------------------------
describe("⑤ le geste — une touche, un état, un effet", () => {
  const ctx = { eintraege: LISTE, max: 8 };
  const tippen = (text, c = ctx) => wahlSchritt(WAHL_LEER, { art: "tippen", text }, c);

  it("LA FRAPPE N'ÉCRIT RIEN — c'est le remède de ② sans son retour sec", () => {
    for (const t of ["m", "mü", "mül", "müll"]) {
      const r = tippen(t);
      expect(r.wirkung.art, `« ${t} » ne doit rien poser`).toBe(WIRKUNG.KEINE);
      expect(r.zustand.text).toBe(t);
      expect(r.zustand.offen).toBe(true);
    }
  });

  it("la liste s'ouvre dès la première lettre, et se ferme quand on efface", () => {
    expect(tippen("m").zustand.offen).toBe(true);
    expect(tippen("").zustand.offen).toBe(false);
  });

  it("prendre le focus n'ouvre pas une cellule remplie ; une liste courte, si", () => {
    const z = { ...WAHL_LEER, text: "Anna Schön" };
    expect(wahlSchritt(z, { art: "oeffnen" }, ctx).zustand.offen).toBe(false);
    expect(wahlSchritt(z, { art: "oeffnen" }, { ...ctx, allesZeigen: true }).zustand.offen).toBe(true);
  });

  it("`allesZeigen` montre le catalogue sur un champ vide — et seulement alors", () => {
    const c = { eintraege: LISTE, max: 3, allesZeigen: true };
    const z = wahlSchritt(WAHL_LEER, { art: "oeffnen" }, c).zustand;
    expect(sichtbareVorschlaege(z, c)).toHaveLength(3);
    expect(sichtbareVorschlaege({ ...z, offen: false }, c)).toHaveLength(0);
    expect(sichtbareVorschlaege(z, { ...c, allesZeigen: false })).toHaveLength(0);
  });

  it("les flèches tournent en boucle, et la marque suit ce que l'œil voit", () => {
    let z = tippen("mül").zustand;                       // trois candidats
    const pas = (t) => { z = wahlSchritt(z, { art: "taste", taste: t }, ctx).zustand; return z.markiert; };
    expect(pas("ArrowDown")).toBe(0);
    expect(pas("ArrowDown")).toBe(1);
    expect(pas("ArrowDown")).toBe(2);
    expect(pas("ArrowDown")).toBe(0);                    // la boucle
    expect(pas("ArrowUp")).toBe(2);
  });

  it("la flèche du bas OUVRE une liste fermée au lieu de ne rien faire", () => {
    const z = { ...WAHL_LEER, text: "mül", offen: false };
    const r = wahlSchritt(z, { art: "taste", taste: "ArrowDown" }, ctx);
    expect(r.zustand.offen).toBe(true);
    expect(r.zustand.markiert).toBe(0);
    expect(wahlSchritt(z, { art: "taste", taste: "ArrowUp" }, ctx).zustand.markiert).toBe(2);
  });

  it("Entrée pose le candidat marqué, avec son identifiant", () => {
    let z = tippen("mül").zustand;
    z = wahlSchritt(z, { art: "taste", taste: "ArrowDown" }, ctx).zustand;
    z = wahlSchritt(z, { art: "taste", taste: "ArrowDown" }, ctx).zustand;   // le premier Thomas
    const r = wahlSchritt(z, { art: "taste", taste: "Enter" }, ctx);
    expect(r.wirkung).toEqual({
      art: WIRKUNG.SETZEN, wert: "Thomas Müller · Hansestadt", name: "Thomas Müller", maId: "MA-1",
    });
    expect(r.zustand.offen).toBe(false);
  });

  it("Entrée sans marque résout le texte — c'est le même chemin que le blur", () => {
    const z = tippen("schö").zustand;
    expect(wahlSchritt(z, { art: "taste", taste: "Enter" }, ctx).wirkung)
      .toEqual({ art: WIRKUNG.SETZEN, wert: "Anna Schön", name: "Anna Schön", maId: "MA-3" });
  });

  it("Tab résout comme Entrée : quitter la cellule ne perd pas la frappe", () => {
    const z = tippen("kowal").zustand;
    expect(wahlSchritt(z, { art: "taste", taste: "Tab" }, ctx).wirkung.maId).toBe("MA-5");
  });

  it("Échap ferme la liste, efface le motif, et NE remet pas l'ancienne valeur", () => {
    const z = { ...WAHL_LEER, text: "mül", offen: true, markiert: 1, refus: WIRKUNG.UNBEKANNT };
    const r = wahlSchritt(z, { art: "taste", taste: "Escape" }, ctx);
    expect(r.zustand).toMatchObject({ text: "mül", offen: false, markiert: -1, refus: "" });
    expect(r.wirkung.art).toBe(WIRKUNG.KEINE);
  });

  it("un clic sur une ligne pose cette ligne-là, et un index hors liste ne pose rien", () => {
    const z = tippen("mül").zustand;
    expect(wahlSchritt(z, { art: "waehlen", index: 0 }, ctx).wirkung.maId).toBe("MA-4");
    expect(wahlSchritt(z, { art: "waehlen", index: 9 }, ctx).wirkung.art).toBe(WIRKUNG.KEINE);
  });

  it("BLUR AMBIGU : aucune erreur, la liste reste ouverte, le premier est marqué", () => {
    // ③ exactement : c'était le toast rouge. Ce n'est plus une faute, c'est
    // une question — et elle reste posée à l'écran.
    const z = tippen("Thomas Müller").zustand;
    const r = wahlSchritt(z, { art: "blur" }, ctx);
    expect(r.wirkung.art).toBe(WIRKUNG.KEINE);
    expect(r.zustand).toMatchObject({ text: "Thomas Müller", offen: true, markiert: 0, refus: "" });
  });

  it("BLUR INCONNU : le refus se nomme, et le texte reste pour être corrigé", () => {
    const r = wahlSchritt(tippen("Zzz Qqq").zustand, { art: "blur" }, ctx);
    expect(r.wirkung).toEqual({ art: WIRKUNG.UNBEKANNT, text: "Zzz Qqq" });
    expect(r.zustand).toMatchObject({ text: "Zzz Qqq", offen: false, refus: WIRKUNG.UNBEKANNT });
  });

  it("BLUR VIDE : vider une cellule occupée est un geste ; vider du vide n'en est pas un", () => {
    const vide = { ...WAHL_LEER, text: "" };
    expect(wahlSchritt(vide, { art: "blur" }, { ...ctx, aktuell: "Anna Schön" }).wirkung)
      .toEqual({ art: WIRKUNG.LEEREN });
    expect(wahlSchritt(vide, { art: "blur" }, { ...ctx, aktuell: "" }).wirkung.art)
      .toBe(WIRKUNG.KEINE);
  });

  it("LA PORTE REFUSE : le motif remonte, la valeur n'est pas posée", () => {
    const pruefe = (wert) => (wert === "Anna Schön"
      ? { erlaubt: false, grund: "⛔ Anna Schön — Urlaub genehmigt" } : { erlaubt: true });
    const r = wahlSchritt(tippen("schö").zustand, { art: "blur" }, { ...ctx, pruefe });
    expect(r.wirkung).toEqual({
      art: WIRKUNG.VERWEIGERT, grund: "⛔ Anna Schön — Urlaub genehmigt",
      wert: "Anna Schön", maId: "MA-3",
    });
    expect(r.zustand.refusGrund).toBe("⛔ Anna Schön — Urlaub genehmigt");
    expect(r.zustand.text).toBe("Anna Schön");
  });

  it("sans `pruefe`, le champ ne s'arroge aucun droit : la pose passe", () => {
    expect(wahlSchritt(tippen("schö").zustand, { art: "blur" }, ctx).wirkung.art).toBe(WIRKUNG.SETZEN);
  });

  it("`freieEingabe` : un Kunde inconnu est un client neuf, pas une faute", () => {
    const c = { eintraege: LISTE, max: 8, freieEingabe: true };
    const r = wahlSchritt(tippen("Neue Firma", c).zustand, { art: "blur" }, c);
    expect(r.wirkung).toEqual({ art: WIRKUNG.SETZEN, wert: "Neue Firma", name: "Neue Firma", maId: "" });
    // et sans le drapeau, le MÊME texte reste un inconnu qui se nomme.
    expect(wahlSchritt(tippen("Neue Firma").zustand, { art: "blur" }, ctx).wirkung.art)
      .toBe(WIRKUNG.UNBEKANNT);
  });

  it("une porte qui refuse un texte libre le dit aussi", () => {
    const c = { eintraege: LISTE, max: 8, freieEingabe: true,
      pruefe: () => ({ erlaubt: false, grund: "Monat abgeschlossen" }) };
    expect(wahlSchritt(tippen("Neue Firma", c).zustand, { art: "blur" }, c).wirkung)
      .toMatchObject({ art: WIRKUNG.VERWEIGERT, grund: "Monat abgeschlossen" });
  });

  it("un geste inconnu ne change rien et n'écrit rien", () => {
    const z = tippen("mül").zustand;
    const r = wahlSchritt(z, { art: "quelque-chose" }, ctx);
    expect(r.zustand).toEqual(z);
    expect(r.wirkung.art).toBe(WIRKUNG.KEINE);
    expect(wahlSchritt(null, null, null).wirkung.art).toBe(WIRKUNG.KEINE);
  });
});

// ------------------------------------------------------------
describe("⑥ où la liste se pose — le piège n°301 / n°438, jugé sur des valeurs", () => {
  it("un transform, un filter, un backdrop-filter recadrent un `fixed`", () => {
    expect(rahmenBricht({ transform: "translateX(-50%)" })).toBe(true);
    expect(rahmenBricht({ filter: "blur(6px)" })).toBe(true);
    expect(rahmenBricht({ backdropFilter: "blur(8px)" })).toBe(true);
    expect(rahmenBricht({ willChange: "transform" })).toBe(true);
    expect(rahmenBricht({ contain: "paint" })).toBe(true);
  });

  it("« none » et « normal » ne recadrent rien — ce sont les valeurs au repos", () => {
    expect(rahmenBricht({ transform: "none", filter: "none", willChange: "auto", contain: "none" })).toBe(false);
    expect(rahmenBricht({})).toBe(false);
    expect(rahmenBricht(null)).toBe(false);
  });

  it("tout overflow qui n'est pas `visible` coupe un `absolute`", () => {
    expect(klemmt({ overflowX: "auto", overflowY: "visible" })).toBe(true);  // .k2-teamwrap
    expect(klemmt({ overflow: "hidden" })).toBe(true);
    expect(klemmt({ overflow: "clip" })).toBe(true);
    expect(klemmt({ overflow: "visible" })).toBe(false);
    expect(klemmt({})).toBe(false);
  });

  it("`fest` seulement quand c'est NÉCESSAIRE et SÛR — sinon le défaut sûr", () => {
    expect(lageArt([])).toBe("absolut");                                   // rien ne coupe
    expect(lageArt([{ overflowX: "auto" }])).toBe("fest");                 // le Kasten
    expect(lageArt([{ overflowX: "auto" }, { transform: "scale(1)" }])).toBe("absolut");
    expect(lageArt(null)).toBe("absolut");
  });
});

// ------------------------------------------------------------
describe("⑦ la géométrie de la liste, mesurée sans navigateur", () => {
  const fenster = { breite: 1280, hoehe: 800 };

  it("de la place en dessous : la liste descend", () => {
    const l = listenLage({ feld: { oben: 100, unten: 130, links: 300, breite: 180 }, fenster });
    expect(l.richtung).toBe("unten");
    expect(l.oben).toBe(130);
    expect(l.breite).toBe(220);              // un nom et son discriminant tiennent
  });

  it("pas de place en dessous : la liste bascule vers le haut", () => {
    const l = listenLage({ feld: { oben: 700, unten: 740, links: 300, breite: 180 }, fenster });
    expect(l.richtung).toBe("oben");
    expect(l.oben).toBeLessThan(700);
    expect(l.maxHoehe).toBeGreaterThan(0);
  });

  it("la liste ne sort JAMAIS par la droite — aucun défilement horizontal", () => {
    const l = listenLage({ feld: { oben: 100, unten: 130, links: 1240, breite: 30 }, fenster });
    expect(l.links + l.breite).toBeLessThanOrEqual(fenster.breite);
  });

  it("sous 430 px, la liste prend la largeur de l'écran, marges comprises", () => {
    const tel = { breite: 375, hoehe: 812 };
    const l = listenLage({ feld: { oben: 300, unten: 344, links: 260, breite: 96 }, fenster: tel });
    expect(l.schmal).toBe(true);
    expect(l.links).toBe(8);
    expect(l.breite).toBe(375 - 16);
    expect(l.links + l.breite).toBeLessThanOrEqual(tel.breite);
  });

  it("à 430 px exactement, on n'est plus au téléphone (la borne est nommée)", () => {
    expect(listenLage({ feld: { oben: 10, unten: 40, links: 10, breite: 100 }, fenster: { breite: 430, hoehe: 900 } }).schmal).toBe(false);
    expect(listenLage({ feld: { oben: 10, unten: 40, links: 10, breite: 100 }, fenster: { breite: 429, hoehe: 900 } }).schmal).toBe(true);
  });

  it("sans fenêtre mesurable, elle rend des nombres, jamais NaN", () => {
    const l = listenLage({});
    for (const k of ["oben", "links", "breite", "maxHoehe"]) {
      expect(Number.isFinite(l[k]), `${k} doit être un nombre`).toBe(true);
    }
  });
});
