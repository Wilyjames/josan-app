// ============================================================
//  SMART · LOT J — L'ERFAHRUNG DANS LA LAGE ET DANS LA BANDE.
//  (Concept version 2, §3 ligne Erfahrung, §5 et §9.1.)
//
//  CE QUE CE BANC DÉFEND.
//  La promesse du §3 est que « ce qui a mal tourné la dernière fois remonte au
//  moment de la planification ». Trois choses doivent tenir ensemble pour que
//  cette phrase soit vraie, et chacune peut casser toute seule :
//
//   ① LA LAGE ET LA BANDE LISENT LA MÊME LISTE. Deux lectures séparées
//     donneraient deux comptes pour la même question, et l'un des deux
//     mentirait. Le compte de la Lage est donc la LONGUEUR de la liste que la
//     bande découpe.
//
//   ② LES TROIS ÉTATS VOYAGENT INTACTS DU MAGASIN À L'ÉCRAN. `undefined`
//     (personne n'a demandé), `null` (le magasin s'est tu) et `[]` (lu, rien
//     ici) disent trois choses différentes. Un `|| []` posé quelque part sur
//     le trajet les écraserait en un seul zéro, et la Lage montrerait « 0 »
//     là où elle doit dire « nicht gemessen ».
//
//   ③ LE FILTRE FILTRE VRAIMENT. C'est le cas qui a coûté : la première
//     version ajoutait un contexte VIDE « pour les leçons de métier ». Aucun
//     champ n'y étant connu, toute leçon y tombait dans « unklar », y compris
//     celle qui dit le contraire du chantier regardé. Le témoin ⑦ rougit si
//     ce contexte revient.
//
//  LE MONDE EST INVENTÉ : clients « Musterbahn » et « Beispielbahn »,
//  chantiers « Musterstadt Nord » et « Beispielstadt », pension « Pension
//  Beispiel ». Aucune donnée réelle, aucune personne nommée.
// ============================================================
import { describe, it, expect } from "vitest";
import { lektionenFuerLage, baustellenDerWoche, LEHRE_ZIEL } from "../../../modules/erfahrung/lageQuellen.js";
import { erfahrungSaetze, lektionKurz, ERFAHRUNG_MAX, ERFAHRUNG_VIEWS } from "../erfahrungSaetze.js";
import { lageFuer } from "../lage.js";
import { DIMENSION } from "../dimensionen.js";
import { lehreId } from "../../erfahrung/lehren.js";
import auto from "../../../i18n.auto.js";

// ------------------------------------------------------------
//  LES LEÇONS DU MONDE INVENTÉ.
//  `quelle` n'est jamais vide : une leçon sans source est refusée à
//  l'écriture (`lehrePruefen`), et un fixture qui n'en porterait pas
//  mesurerait un objet que la maison ne produit pas.
// ------------------------------------------------------------
const lehre = ({ bereich, geltung, text, am, zu = false }) => ({
  id: lehreId({ bereich, geltung, text }),
  bereich, geltung, text, am,
  quelle: { verlaufIds: ["v-erfunden-1"], dokumente: [{ id: "d-erfunden", version: 1 }] },
  autor: "QM (erfunden)", autorRolle: "chefin",
  ereignisse: zu
    ? [{ art: "geschlossen", am: "2026-09-01T00:00:00.000Z", grund: "erledigt (erfunden)", rang: 1 }]
    : [],
});

const L_TRIFFT = lehre({
  bereich: "ln", geltung: { kunde: "Musterbahn" }, am: "2026-09-10T00:00:00.000Z",
  text: "Bei diesem Kunden muss der Nachweis vor Freitag eingereicht werden, sonst zahlt er den Monat nicht aus.",
});
const L_UNKLAR = lehre({
  bereich: "unterkunft", geltung: { unterkunft: "Pension Beispiel" }, am: "2026-09-09T00:00:00.000Z",
  text: "Diese Pension rechnet das Fruehstueck getrennt ab.",
});
const L_ANDERER_KUNDE = lehre({
  bereich: "material", geltung: { kunde: "Beispielbahn" }, am: "2026-09-08T00:00:00.000Z",
  text: "Hier fehlen regelmaessig die Warnwesten im Container.",
});
const L_GESCHLOSSEN = lehre({
  bereich: "ln", geltung: { kunde: "Musterbahn" }, am: "2026-09-07T00:00:00.000Z", zu: true,
  text: "Alter Hinweis, seit dem Wechsel der Dispo erledigt.",
});
const ALLE = [L_TRIFFT, L_UNKLAR, L_ANDERER_KUNDE, L_GESCHLOSSEN];

const ORTE = [{ name: "Musterstadt Nord", kunde: "Musterbahn" }];
const liste = (lehren = ALLE, baustellen = ORTE) => lektionenFuerLage(lehren, { baustellen });

// ============================================================
describe("SMART · J ① — les trois états survivent au trajet", () => {
  it("①  `undefined` reste `undefined` : personne n'a demandé la liste", () => {
    expect(lektionenFuerLage(undefined, { baustellen: ORTE })).toBeUndefined();
  });

  it("②  `null` reste `null` : le magasin s'est tu, ce n'est pas « aucune leçon »", () => {
    expect(lektionenFuerLage(null, { baustellen: ORTE })).toBeNull();
    // Et la Lage le dit autrement qu'un zéro.
    const stumm = lageFuer("master", {}, { quellen: { lektionen: null } });
    const keine = lageFuer("master", {}, { quellen: {} });
    const dim = (l) => l.dimensionen.find((d) => d.id === DIMENSION.ERFAHRUNG);
    expect(dim(stumm).zahl).toBeNull();
    expect(dim(keine).zahl).toBeNull();
    expect(dim(stumm).grund, "un magasin muet et une source absente ne se disent pas pareil")
      .not.toBe(dim(keine).grund);
  });

  it("③  une liste VIDE est un zéro honnête, et la Lage le compte comme tel", () => {
    expect(lektionenFuerLage([], { baustellen: ORTE })).toEqual([]);
    const dim = lageFuer("master", {}, { quellen: { lektionen: [] } })
      .dimensionen.find((d) => d.id === DIMENSION.ERFAHRUNG);
    expect(dim.zahl).toBe(0);
    expect(dim.grund).toBeNull();
  });

  it("④  la Lage compte la LONGUEUR de la liste que la bande découpe", () => {
    const l = liste();
    expect(l.length).toBeGreaterThan(0);
    const dim = lageFuer("master", {}, { quellen: { lektionen: l } })
      .dimensionen.find((d) => d.id === DIMENSION.ERFAHRUNG);
    expect(dim.zahl, "le compte de la Lage n'est pas celui de la liste").toBe(l.length);
  });
});

// ============================================================
describe("SMART · J ② — ce qui entre dans la liste, et ce qui n'entre pas", () => {
  it("⑤  la leçon du client regardé entre, marquée « treffen »", () => {
    const l = liste();
    const t = l.find((x) => x.id === L_TRIFFT.id);
    expect(t, "la leçon du client Musterbahn manque").toBeTruthy();
    expect(t.stand).toBe("treffen");
    expect(t.fehlt).toEqual([]);
    expect(t.baustelle).toBe("Musterstadt Nord");
    expect(t.kunde).toBe("Musterbahn");
    expect(t.ziel).toEqual({ view: LEHRE_ZIEL.ln, anker: "erfahrung.lehren" });
  });

  it("⑥  une leçon dont un champ de portée est INCONNU entre, marquée « unklar » et avec le champ qui manque", () => {
    const u = liste().find((x) => x.id === L_UNKLAR.id);
    expect(u, "la leçon de la pension manque — la cacher serait le garde-fou qui cache le manque").toBeTruthy();
    expect(u.stand).toBe("unklar");
    expect(u.fehlt).toContain("unterkunft");
  });

  it("⑦  TÉMOIN DU CONTEXTE VIDE : une leçon qui dit un AUTRE client n'entre pas", () => {
    // C'est le cas qui a coûté. Avec un contexte vide ajouté « pour les
    // leçons de métier », celle-ci serait entrée en « unklar », parce qu'un
    // contexte sans aucun champ ne contredit jamais rien.
    expect(liste().some((x) => x.id === L_ANDERER_KUNDE.id)).toBe(false);
    // Et elle entre bien dès que SON chantier est à l'écran : sinon ce témoin
    // mesurerait seulement qu'on jette tout.
    const mit = liste(ALLE, [...ORTE, { name: "Beispielstadt", kunde: "Beispielbahn" }]);
    const a = mit.find((x) => x.id === L_ANDERER_KUNDE.id);
    expect(a, "avec son propre chantier, elle doit entrer").toBeTruthy();
    expect(a.stand).toBe("treffen");
    expect(a.baustelle).toBe("Beispielstadt");
  });

  it("⑧  une leçon CLOSE ne réapparaît jamais, dans aucun état", () => {
    for (const orte of [ORTE, [{ name: "X (erfunden)", kunde: "" }]]) {
      expect(lektionenFuerLage(ALLE, { baustellen: orte })
        .some((x) => x.id === L_GESCHLOSSEN.id), JSON.stringify(orte)).toBe(false);
    }
  });

  it("⑨  un chantier dont le client est INCONNU rend « unklar », pas « treffen »", () => {
    const l = lektionenFuerLage(ALLE, { baustellen: [{ name: "Musterstadt Nord", kunde: "" }] });
    const t = l.find((x) => x.id === L_TRIFFT.id);
    expect(t, "elle doit quand même se montrer").toBeTruthy();
    expect(t.stand, "un inconnu ne se montre pas comme un fait").toBe("unklar");
    expect(t.fehlt).toContain("kunde");
  });

  it("⑩  deux chantiers du même client ne donnent pas deux fois la même leçon", () => {
    const l = lektionenFuerLage(ALLE, { baustellen: [
      { name: "Musterstadt Nord", kunde: "Musterbahn" },
      { name: "Musterstadt Sued", kunde: "Musterbahn" }] });
    const ids = l.map((x) => x.id);
    expect(new Set(ids).size, "une leçon vue deux fois reste une leçon").toBe(ids.length);
  });

  it("⑪  sans chantier nommé, la liste est vide — et elle est LUE", () => {
    expect(lektionenFuerLage(ALLE, { baustellen: [] })).toEqual([]);
    expect(lektionenFuerLage(ALLE, {})).toEqual([]);
  });

  it("⑫  les chantiers de la semaine se lisent avec leur client, sans doublon", () => {
    const week = { tag: "KW40-26", monday: "2026-09-28", blocks: [
      { titles: ["Musterstadt Nord", "Musterstadt Nord", "", "", "", "", ""],
        days: [{ kunde: "Musterbahn" }, { kunde: "Musterbahn" }, {}, {}, {}, {}, {}] },
      { titles: ["Musterstadt Nord", "", "", "", "", "", ""],
        days: [{ kunde: "Musterbahn" }, {}, {}, {}, {}, {}, {}] },
      { titles: ["Beispielstadt", "", "", "", "", "", ""], days: [{}, {}, {}, {}, {}, {}, {}] },
      { titles: ["", "", "", "", "", "", ""], days: [{}] },
    ] };
    expect(baustellenDerWoche(week)).toEqual([
      { name: "Musterstadt Nord", kunde: "Musterbahn" },
      { name: "Beispielstadt", kunde: "" },
    ]);
    expect(baustellenDerWoche(null)).toEqual([]);
    expect(baustellenDerWoche({})).toEqual([]);
  });
});

// ============================================================
describe("SMART · J ③ — les phrases de la bande", () => {
  const SAETZE = () => erfahrungSaetze(liste(), { view: "plan", baustellen: ["Musterstadt Nord"] });

  it("⑬  les trois états se transmettent à la bande", () => {
    expect(erfahrungSaetze(undefined, { view: "plan" }))
      .toEqual({ gelesen: false, grund: "keine_quelle", saetze: [] });
    expect(erfahrungSaetze(null, { view: "plan" }))
      .toEqual({ gelesen: false, grund: "speicher_stumm", saetze: [] });
    expect(erfahrungSaetze([], { view: "plan" }))
      .toEqual({ gelesen: true, grund: null, saetze: [] });
    // Un objet qui n'est pas une liste n'est pas une liste vide.
    expect(erfahrungSaetze({}, { view: "plan" }).gelesen).toBe(false);
  });

  it("⑭  hors des écrans de planification, la bande est LUE et muette", () => {
    const r = erfahrungSaetze(liste(), { view: "lohn", baustellen: ["Musterstadt Nord"] });
    expect(r.gelesen, "la source est lue ; il n'y a simplement rien à dire ici").toBe(true);
    expect(r.grund).toBeNull();
    expect(r.saetze).toEqual([]);
    for (const v of ERFAHRUNG_VIEWS) {
      expect(erfahrungSaetze(liste(), { view: v, baustellen: ["Musterstadt Nord"] }).gelesen).toBe(true);
    }
  });

  it("⑮  au plus deux phrases, les certaines d'abord", () => {
    const viele = [];
    for (let i = 0; i < 5; i += 1) {
      viele.push({ id: `u${i}`, bereich: "ln", text: `Unklar ${i}`, stand: "unklar",
        baustelle: "Musterstadt Nord", kunde: "Musterbahn", fehlt: ["kunde"], ziel: { view: "ln", anker: "a" } });
    }
    viele.push({ id: "t1", bereich: "ln", text: "Sicher einschlaegig", stand: "treffen",
      baustelle: "Musterstadt Nord", kunde: "Musterbahn", fehlt: [], ziel: { view: "ln", anker: "a" } });
    const r = erfahrungSaetze(viele, { view: "plan", baustellen: ["Musterstadt Nord"] });
    expect(r.saetze.length).toBe(ERFAHRUNG_MAX);
    expect(r.saetze[0].id, "une certaine passe avant une incertaine").toBe("t1");
    expect(r.saetze[1].lektion.stand).toBe("unklar");
  });

  it("⑯  une phrase ne porte AUCUN nombre et AUCUN nom dans son texte", () => {
    for (const s of SAETZE().saetze) {
      expect(s.text, `« ${s.text} » porte un chiffre`).not.toMatch(/[0-9]/);
      expect(s.text).not.toContain("Musterbahn");
      expect(s.text).not.toContain("Musterstadt");
      // Le texte écrit par l'humain voyage à côté, jamais dans la clé.
      expect(s.namen.join(" ")).toContain("Musterstadt Nord");
    }
  });

  it("⑰  la phrase porte sa dimension, son renvoi et ce qui lui manque", () => {
    const s = SAETZE().saetze.find((x) => x.lektion.stand === "treffen");
    expect(s).toBeTruthy();
    expect(s.dimension).toBe(DIMENSION.ERFAHRUNG);
    expect(s.dimensionBekannt).toBe(true);
    expect(s.schwere, "une leçon rappelle, elle n'alerte pas").toBe("info");
    expect(s.regel, "une leçon ne vient d'aucune règle de la file").toBeNull();
    expect(s.aktion).toEqual({ view: "ln", anker: "erfahrung.lehren" });
    expect(s.lektion.fehlt).toEqual([]);
    expect(s.lektion.belege, "une leçon sans pièce ne peut pas exister").toBeGreaterThan(0);
  });

  it("⑱  sans chantier à l'écran, une leçon rattachée à un chantier n'entre pas", () => {
    const r = erfahrungSaetze(liste(), { view: "plan", baustellen: [] });
    expect(r.gelesen).toBe(true);
    expect(r.saetze, "elle arriverait hors de sa situation").toEqual([]);
  });

  it("⑲  le texte de la leçon est coupé sur un espace, et l'ellipse dit qu'il continue", () => {
    expect(lektionKurz("kurz")).toBe("kurz");
    const lang = lektionKurz(L_TRIFFT.text);
    expect(lang.length).toBeLessThanOrEqual(61);
    expect(lang.endsWith("…")).toBe(true);
    const behalten = lang.slice(0, -1);
    expect(L_TRIFFT.text.startsWith(behalten)).toBe(true);
    // LA COUPE TOMBE SUR UNE FRONTIÈRE DE MOT : le caractère suivant dans le
    // texte d'origine est un espace. L'ellipse, elle, colle au dernier mot.
    expect(L_TRIFFT.text[behalten.length], "coupé au milieu d'un mot").toBe(" ");
    // Un mot unique plus long que la coupe ne peut pas être coupé sur un
    // espace : il est tronqué, et l'ellipse le dit quand même.
    expect(lektionKurz("Donaudampfschifffahrtsgesellschaftskapitaensmuetze", 10)).toBe("Donaudampf…");
    expect(lektionKurz(null)).toBe("");
  });

  it("⑳  rien ne lève sur des entrées malformées", () => {
    for (const bad of [[null], [{}], [{ stand: "treffen" }], [{ stand: "treffen", baustelle: 7 }]]) {
      expect(() => erfahrungSaetze(bad, { view: "plan", baustellen: ["Musterstadt Nord"] }),
        JSON.stringify(bad)).not.toThrow();
    }
    expect(() => lektionenFuerLage(ALLE, { baustellen: ["Musterstadt Nord"] })).not.toThrow();
    expect(() => lektionenFuerLage([null, 7, "x"], { baustellen: ORTE })).not.toThrow();
  });
});

// ============================================================
describe("SMART · J ④ — les mots de la bande se lisent dans les six langues", () => {
  it("㉑  les deux clés de la leçon sont celles du volet « Verbunden », traduites partout", () => {
    // Le même fait dit dans deux mots différents se lirait comme deux faits :
    // la bande reprend MOT POUR MOT les clés du lot E.
    const alle = erfahrungSaetze([
      { id: "t", stand: "treffen", text: "a", baustelle: "Musterstadt Nord", fehlt: [] },
      { id: "u", stand: "unklar", text: "b", baustelle: "Musterstadt Nord", fehlt: ["kunde"] },
    ], { view: "plan", baustellen: ["Musterstadt Nord"] }).saetze.map((x) => x.text);
    expect(alle).toEqual(["Lektion gilt hier", "Lektion vielleicht einschlägig"]);
    for (const sprache of Object.keys(auto)) {
      for (const k of alle) {
        expect(auto[sprache][k], sprache + " : « " + k + " »").toBeTruthy();
      }
    }
    // Témoin : les cinq langues sont bien là, et le banc ne boucle pas à vide.
    expect(Object.keys(auto).length).toBeGreaterThanOrEqual(5);
  });
});
