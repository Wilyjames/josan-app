// ============================================================
//  D5 (clause 219, section 4A) — ÉTAGE UNIT : LES SEPT RÈGLES DU MENU.
//
//  CE QU'IL MESURE. `lib/menue.js`, en logique pure : le compteur et ses trois
//  cas, la pastille qui dit « — » et jamais « 0 », le repli par appareil,
//  l'ordre par l'usage mesuré au Verlauf, la barre de quatre entrées, et le
//  libellé dont la parenthèse s'en va dans l'infobulle. Plus le réglage de
//  l'appareil, écrit et relu par le SEUL propriétaire de `josan:anzeige`
//  (`lib/ui-schrift.js`), avec la garde qui manquait : écrire le thème ne doit
//  plus effacer le menu.
//
//  LE MONDE EST INVENTÉ. Les groupes, les vues, les profils et les lignes de
//  journal de ce banc n'existent nulle part ailleurs ; aucun nom, aucune date
//  et aucun identifiant ne vient de l'entreprise.
//
//  CE QU'IL NE PROUVE PAS, ET IL LE DIT. Un banc n'est pas un navigateur : il
//  ne rend aucun pixel. Le rendu du menu est mesuré à l'étage CHAÎNE, sur la
//  feuille construite. La preuve d'écran reste due au sweep premium.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import {
  MENUE_STANDARD, ZAEHLER_UNBEKANNT_ZEICHEN,
  menueAnsichtNorm, istGruppeZu, menueZuSchalten,
  menueZaehler, zaehlerAnzeige, gruppenZaehler,
  ohneKlammer, DOMAENE_ANSICHT, nutzungJeAnsicht, gruppenOrdnen, mobbarAnsichten,
} from "../menue.js";
import {
  UI_LOKAL_KEY, UI_MENUE_FELD, lokalesMenue, lokalesMenueSchreiben,
  lokaleAnzeige, lokaleAnzeigeSchreiben,
} from "../ui-schrift.js";

// Un menu inventé : trois groupes, six vues, rien de la maison.
const NAV_ERFUNDEN = [
  ["ERSTE", [["aa", "Alpha", null], ["bb", "Bravo (schnell)", null]]],
  ["ZWEITE", [["cc", "Charlie", null], ["dd", "Delta", null]]],
  ["DRITTE", [["ee", "Echo", null], ["ff", "Foxtrot", null]]],
];

describe("D5 ① — le compteur vient de la file, et il dit ce qu'il n'a pas mesuré", () => {
  it("la file a un chiffre : c'est LE chiffre, et l'ancien badge se tait", () => {
    const z = menueZaehler("aa", { aa: 3 }, { aa: 99 });
    expect(z.zahl).toBe(3);
    expect(z.quelle).toBe("file");
    expect(z.vollstaendig).toBe(true);
  });

  it("la file dit `null` et l'ancien badge a VRAIMENT compté : on garde le chiffre, et on dit qu'il est partiel", () => {
    const z = menueZaehler("aa", { aa: null }, { aa: 4 });
    expect(z.zahl, "une mesure réelle a été jetée").toBe(4);
    expect(z.quelle).toBe("alt");
    expect(z.vollstaendig, "un chiffre partiel se donne pour complet").toBe(false);
  });

  it("la file dit `null` et personne d'autre n'a compté : `null`, JAMAIS zéro", () => {
    const z = menueZaehler("aa", { aa: null }, {});
    expect(z.zahl).toBeNull();
    expect(z.quelle).toBe("keine");
    // Le piège exact du n°450 : un zéro qui signifie « pas compté ».
    expect(z.zahl).not.toBe(0);
  });

  it("une vue que la file ne connaît pas garde son badge d'avant, inchangé", () => {
    const z = menueZaehler("antr", {}, { antr: 7 });
    expect(z.zahl).toBe(7);
    expect(z.vollstaendig, "« rien à compter » n'est pas « non mesuré »").toBe(true);
  });

  it("une vue que personne ne connaît ne compte rien — et ce zéro-là est vrai", () => {
    const z = menueZaehler("zz", {}, {});
    expect(z.zahl).toBe(0);
    expect(z.vollstaendig).toBe(true);
  });

  // 01.10.2026 · le propriétaire, en production : le « — » restait allumé en permanence
  // sur huit menus que la barre ne mesure pas, et noyait les vrais chiffres.
  // L'inconnu n'a plus de pastille ; il n'écrit JAMAIS « 0 » pour autant, et
  // son infobulle (`zaehlerWort`, App.jsx) garde « Nicht gemessen ».
  it("la pastille : rien pour l'inconnu (jamais « 0 », jamais « — »), rien pour un zéro mesuré, le nombre sinon", () => {
    expect(zaehlerAnzeige({ zahl: null })).toBeNull();
    expect(zaehlerAnzeige({ zahl: null })).not.toBe("0");
    expect(zaehlerAnzeige({ zahl: null })).not.toBe(ZAEHLER_UNBEKANNT_ZEICHEN);
    expect(zaehlerAnzeige({ zahl: 0 }), "un zéro mesuré n'a pas de pastille").toBeNull();
    expect(zaehlerAnzeige({ zahl: 12 })).toBe("12");
    expect(zaehlerAnzeige(null)).toBeNull();
  });

  it("le compteur d'un groupe : la somme de ce qui est compté, `null` quand rien ne l'est", () => {
    const file = { aa: 2, bb: null };
    expect(gruppenZaehler(["aa", "bb"], file, {})).toEqual({ zahl: 2, quelle: "file", vollstaendig: false });
    expect(gruppenZaehler(["bb"], file, {})).toEqual({ zahl: null, quelle: "keine", vollstaendig: false });
    expect(gruppenZaehler(["aa"], { aa: 5 }, {})).toEqual({ zahl: 5, quelle: "file", vollstaendig: true });
  });
});

describe("D5 ② — le repli vit sur l'appareil, et rien d'autre ne l'écrit", () => {
  beforeEach(() => { try { globalThis.localStorage.clear(); } catch { /* sans magasin : le banc mesure la forme */ } });

  it("un appareil qui n'a rien décidé suit la règle : rien de replié, ordre par usage", () => {
    expect(menueAnsichtNorm(null)).toEqual({ zu: [], nachNutzung: true });
    expect(MENUE_STANDARD.nachNutzung, "le défaut n'est pas la règle du concept").toBe(true);
  });

  it("seul un `false` EXPLICITE éteint l'ordre par usage — pas une absence", () => {
    expect(menueAnsichtNorm({}).nachNutzung).toBe(true);
    expect(menueAnsichtNorm({ nachNutzung: false }).nachNutzung).toBe(false);
    expect(menueAnsichtNorm({ nachNutzung: 0 }).nachNutzung,
      "un zéro n'est pas une décision").toBe(true);
  });

  it("un champ inventé ne devient pas une décision", () => {
    expect(menueAnsichtNorm({ zu: ["ERSTE"], farbe: "rot" })).toEqual({ zu: ["ERSTE"], nachNutzung: true });
  });

  it("replier puis déplier ramène exactement l'état d'avant", () => {
    const a = menueAnsichtNorm(null);
    const b = menueZuSchalten(a, "ZWEITE");
    expect(istGruppeZu(b, "ZWEITE")).toBe(true);
    expect(istGruppeZu(b, "ERSTE")).toBe(false);
    expect(menueZuSchalten(b, "ZWEITE")).toEqual(a);
  });

  it("un nom de groupe vide ne replie rien", () => {
    const a = menueAnsichtNorm(null);
    expect(menueZuSchalten(a, "")).toEqual(a);
    expect(menueZuSchalten(a, null)).toEqual(a);
  });

  it("le réglage survit à l'écriture du THÈME — le défaut que ce banc existe pour empêcher", () => {
    if (!globalThis.localStorage) return; // sans magasin, il n'y a rien à perdre
    lokalesMenueSchreiben({ zu: ["FUHRPARK"], nachNutzung: false });
    // Quelqu'un bascule clair/sombre : `lokaleAnzeigeSchreiben` repartait d'un
    // objet VIDE et emportait tout ce qu'elle ne nommait pas.
    lokaleAnzeigeSchreiben({ theme: "dunkel", fsProzent: 100, schrift: "standard", lang: "de" });
    expect(lokalesMenue(), "une bascule de thème a déplié tous les groupes")
      .toEqual({ zu: ["FUHRPARK"], nachNutzung: false });
    expect(lokaleAnzeige().theme, "et le thème, lui, doit bien être écrit").toBe("dunkel");
  });

  it("le menu ne part PAS dans le magasin partagé : il n'est pas un champ de `ui`", () => {
    if (!globalThis.localStorage) return;
    lokalesMenueSchreiben({ zu: ["ERSTE"], nachNutzung: true });
    // `lokaleAnzeige` ne rend que les cinq champs d'affichage : le menu n'y
    // entre jamais, donc `ohneAnzeige` n'a rien à en retirer et `normUi` ne
    // peut pas le perdre en chemin.
    expect(Object.keys(lokaleAnzeige())).not.toContain(UI_MENUE_FELD);
    const roh = JSON.parse(globalThis.localStorage.getItem(UI_LOKAL_KEY));
    expect(roh[UI_MENUE_FELD], "le réglage n'est pas rangé sous son nom").toBeTruthy();
  });

  it("une clé illisible ne coûte pas le geste en cours — et rend `null`, jamais `{}`", () => {
    if (!globalThis.localStorage) return;
    globalThis.localStorage.setItem(UI_LOKAL_KEY, "{ ceci n est pas du JSON");
    expect(lokalesMenue(), "une clé cassée est lue comme un choix").toBeNull();
    expect(lokalesMenueSchreiben({ zu: ["ERSTE"], nachNutzung: true })).toBe(true);
    expect(lokalesMenue().zu).toEqual(["ERSTE"]);
  });
});

describe("D5 ③ — l'ordre suit l'usage mesuré, et sans mesure il ne bouge pas", () => {
  const eintrag = (domaene, rolle) => ({ domaene, rolle, aktion: "erfunden" });

  it("le domaine se traduit en écran, et un domaine inconnu ne pèse sur personne", () => {
    const { gemessen, jeAnsicht } = nutzungJeAnsicht([
      eintrag("plan", "teamleiter"), eintrag("plan", "teamleiter"),
      eintrag("erfundenes-gebiet", "teamleiter"),
    ], "teamleiter");
    expect(gemessen).toBe(true);
    expect(jeAnsicht).toEqual({ plan: 2 });
  });

  it("un domaine SANS écran est nommé dans la table, et il ne compte pour personne", () => {
    expect(Object.prototype.hasOwnProperty.call(DOMAENE_ANSICHT, "system")).toBe(true);
    expect(DOMAENE_ANSICHT.system, "un domaine sans écran doit valoir null").toBeNull();
    const { gemessen } = nutzungJeAnsicht([eintrag("system", "lohn")], "lohn");
    expect(gemessen).toBe(false);
  });

  it("l'usage d'UN profil ne devient pas celui d'un autre", () => {
    const log = [eintrag("plan", "teamleiter"), eintrag("lohn", "lohn")];
    expect(nutzungJeAnsicht(log, "lohn").jeAnsicht).toEqual({ lohnauto: 1 });
    expect(nutzungJeAnsicht(log, "teamleiter").jeAnsicht).toEqual({ plan: 1 });
  });

  it("une ligne sans `rolle` ne compte pour PERSONNE plutôt que pour tout le monde", () => {
    const { gemessen } = nutzungJeAnsicht([{ domaene: "plan", aktion: "erfunden" }], "teamleiter");
    expect(gemessen).toBe(false);
  });

  it("sans mesure, l'ordre du code tient — et rien ne prétend l'avoir mesuré", () => {
    const aus = gruppenOrdnen(NAV_ERFUNDEN, { gemessen: false, jeAnsicht: { ff: 99 } }, { an: true });
    expect(aus.map((g) => g[0])).toEqual(["ERSTE", "ZWEITE", "DRITTE"]);
  });

  it("avec mesure, le groupe le plus travaillé passe devant — et AUCUN groupe ne se perd", () => {
    const nutzung = { gemessen: true, jeAnsicht: { ee: 10, cc: 4 } };
    const aus = gruppenOrdnen(NAV_ERFUNDEN, nutzung, { an: true });
    expect(aus.map((g) => g[0])).toEqual(["DRITTE", "ZWEITE", "ERSTE"]);
    expect(aus.length).toBe(NAV_ERFUNDEN.length);
    // Les entrées ne bougent pas À L'INTÉRIEUR d'un groupe : l'ordre du code
    // y reste la seule autorité (menus sacrés).
    expect(aus.find((g) => g[0] === "DRITTE")[1].map((it) => it[0])).toEqual(["ee", "ff"]);
  });

  it("le tri est STABLE : à poids égal, l'ordre du code décide — le menu ne danse pas", () => {
    const nutzung = { gemessen: true, jeAnsicht: { aa: 5, cc: 5, ee: 5 } };
    const un = gruppenOrdnen(NAV_ERFUNDEN, nutzung, { an: true }).map((g) => g[0]);
    const deux = gruppenOrdnen(NAV_ERFUNDEN, nutzung, { an: true }).map((g) => g[0]);
    expect(un).toEqual(["ERSTE", "ZWEITE", "DRITTE"]);
    expect(deux).toEqual(un);
  });

  it("la surcharge locale éteint l'ordre par usage, et rien d'autre", () => {
    const nutzung = { gemessen: true, jeAnsicht: { ee: 10 } };
    expect(gruppenOrdnen(NAV_ERFUNDEN, nutzung, { an: false }).map((g) => g[0]))
      .toEqual(["ERSTE", "ZWEITE", "DRITTE"]);
  });
});

describe("D5 ⑤ — la barre du téléphone : quatre entrées, et celle qui est ouverte", () => {
  it("sans mesure : les quatre premières du menu, dans l'ordre du code", () => {
    const b = mobbarAnsichten(NAV_ERFUNDEN, { gemessen: false, jeAnsicht: {} }, { anzahl: 4 });
    expect(b.map((it) => it[0])).toEqual(["aa", "bb", "cc", "dd"]);
  });

  it("avec mesure : les quatre les plus travaillées", () => {
    const nutzung = { gemessen: true, jeAnsicht: { ff: 9, dd: 8, bb: 7, ee: 6, aa: 1 } };
    const b = mobbarAnsichten(NAV_ERFUNDEN, nutzung, { anzahl: 4 });
    expect(b.map((it) => it[0])).toEqual(["ff", "dd", "bb", "ee"]);
  });

  it("LA VUE OUVERTE EN FAIT TOUJOURS PARTIE — sinon la barre s'annonce sur « Mehr »", () => {
    const nutzung = { gemessen: true, jeAnsicht: { ff: 9, dd: 8, bb: 7, ee: 6 } };
    const b = mobbarAnsichten(NAV_ERFUNDEN, nutzung, { anzahl: 4, aktuell: "aa" });
    expect(b.map((it) => it[0])[0], "la vue ouverte n'est pas la première").toBe("aa");
    expect(b.map((it) => it[0])).toContain("aa");
    expect(b.length).toBe(4);
  });

  it("une vue ouverte que le profil n'a pas n'entre pas de force dans la barre", () => {
    const b = mobbarAnsichten(NAV_ERFUNDEN, { gemessen: false, jeAnsicht: {} },
      { anzahl: 4, aktuell: "gibtsnicht" });
    expect(b.map((it) => it[0])).toEqual(["aa", "bb", "cc", "dd"]);
  });

  it("un menu vide ne rend pas une barre vide : il ne rend RIEN", () => {
    expect(mobbarAnsichten([], { gemessen: false, jeAnsicht: {} }, {})).toEqual([]);
    expect(mobbarAnsichten(null, null, null)).toEqual([]);
  });

  it("un menu plus court que quatre rend ce qu'il a, sans le compléter", () => {
    const b = mobbarAnsichten([["ERSTE", [["aa", "Alpha", null]]]], { gemessen: false, jeAnsicht: {} }, {});
    expect(b.map((it) => it[0])).toEqual(["aa"]);
  });
});

describe("D5 ⑥ — le libellé nomme un objet, la parenthèse devient l'infobulle", () => {
  it("la parenthèse sort du nom et rien ne se perd", () => {
    expect(ohneKlammer("Lohn (automatisch)")).toEqual({ name: "Lohn", klammer: "automatisch" });
    expect(ohneKlammer("Verlauf (wer hat was getan)"))
      .toEqual({ name: "Verlauf", klammer: "wer hat was getan" });
  });

  it("un libellé sans parenthèse ne bouge pas d'un caractère", () => {
    expect(ohneKlammer("Auto ↔ Mitarbeiter")).toEqual({ name: "Auto ↔ Mitarbeiter", klammer: "" });
    expect(ohneKlammer("Material-QR")).toEqual({ name: "Material-QR", klammer: "" });
    expect(ohneKlammer("Monat & Statistik")).toEqual({ name: "Monat & Statistik", klammer: "" });
  });

  it("un nom qui serait VIDE sans sa parenthèse la garde — un bouton sans nom est pire", () => {
    expect(ohneKlammer("(Demo)")).toEqual({ name: "(Demo)", klammer: "" });
  });

  it("une parenthèse au MILIEU n'est pas une explication de fin : on n'y touche pas", () => {
    expect(ohneKlammer("Kosten (netto) je Monat").name).toBe("Kosten (netto) je Monat");
  });
});
