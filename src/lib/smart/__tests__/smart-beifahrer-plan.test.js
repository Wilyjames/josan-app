// ============================================================
//  SMART v2 · §7.4.7 — LE BEIFAHRER DU WOCHENPLAN (07.10.2026).
//  Wortlaut 374 : la Schicht incomplète en rouge foncé.
//  Wortlaut 376 : le nom de « abgerechnet als » fait tout.
//  Wortlaut 378 : la Doppelschicht reste sur « gemeldet als ».
//  Wortlaut 381 : le SMART visible partout, les dimensions nommées.
//  Wortlaut 387 : la part confiée par la fenêtre coordinatrice.
//
//  Chaque règle a son témoin POSITIF (la phrase sort) et la semaine propre
//  a le sien (rien ne sort) : un banc qui ne voit jamais de phrase ne prouve
//  pas qu'une règle marche.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { beifahrerPlan, beifahrerPlanQuelle, PLAN_REGEL, PLAN_TEXT, PLAN_URSACHE, PLAN_DIMENSION, kastenAnker }
  from "../beifahrerPlan.js";
import { ARBZG_TEXT } from "../../arbzg.js";
import { DIMENSION_IDS } from "../dimensionen.js";
import { satzVon } from "../beifahrer.js";

const MONTAG = "2026-10-12";
const JETZT = "2026-10-12T06:00:00";

const tagVoll = (o = {}) => ({ uhrzeit: "07:00-15:00", kunde: "InfraGO", anr: "A-2334", ap: "Herr Brandt", tp: "Bf Germersheim", ...o });
const leerTag = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
/** Un Kasten : `tage` = { d: jour }, `leute` = [{ d: case }]. */
function kasten(titel, tage, leute = [], { mat = true } = {}) {
  const days = Array.from({ length: 7 }, (_, d) => tage[d] || {});
  const pers = leute.map((p) => ({ perDay: Array.from({ length: 7 }, (_, d) => ({ ...leerTag(), ...(p[d] || {}) })) }));
  const m = mat ? Object.keys(tage).map((d) => ({ tag: Number(d), name: "Sperrbake", menge: 1 })) : [];
  return { titles: Array(7).fill(titel), days, pers, mat: m };
}
const woche = (...blocks) => ({ tag: "KW 42", monday: MONTAG, blocks });
const sipo = (name, o = {}) => ({ funktion: "SiPo", gemeldet: name, abgerechnet: "", auto: "X", ...o });

// La semaine PROPRE : une Schicht complète, une personne en règle partout.
const welt = (week, o = {}) => ({
  week, jetzt: JETZT,
  maDokumente: [{ id: "d1", typId: "t1", maName: "Adel", ablaufAm: "2027-01-01", pruefung: { status: "geprueft" } }],
  dokumentTypen: [{ id: "t1", name: "Bahnarzt-Untersuchung", pflicht: true }],
  unterkunftFehlt: [],
  stammdaten: { mitarbeiter: [{ id: "m1", name: "Adel" }, { id: "m2", name: "Karim" }] },
  fzZuordnungen: [{ id: "z1", mitarbeiterId: "m1", fahrzeugId: "f1", von: "2026-10-01" }],
  fzProtokolle: [{ fahrzeugId: "f1", art: "uebernahme", maName: "Adel", km: 100 }],
  fahrzeuge: [{ id: "f1", kennzeichen: "GER-JS 42" }],
  ...o,
});
const nur = (r, regel) => r.saetze.filter((s) => s.regel === regel);

describe("① les trois états", () => {
  it("une semaine non lue ne rend aucune phrase et le dit", () => {
    expect(beifahrerPlan({})).toEqual({ gelesen: false, saetze: [], ungelesen: [] });
    expect(beifahrerPlan({ week: { tag: "KW 42" } }).gelesen).toBe(false);
    expect(beifahrerPlanQuelle({})).toBeUndefined();
  });

  it("TÉMOIN NÉGATIF : la semaine propre ne dit rien, et tout a été lu", () => {
    const w = woche(kasten("Germersheim Bf", { 0: tagVoll() }, [{ 0: sipo("Adel") }]));
    const r = beifahrerPlan(welt(w));
    expect(r.gelesen).toBe(true);
    expect(r.saetze).toEqual([]);
    expect(r.ungelesen).toEqual([]);
    expect(beifahrerPlanQuelle(welt(w))).toEqual([]);
  });

  it("une source absente ne fait pas de phrase et se nomme dans `ungelesen`", () => {
    const w = woche(kasten("Germersheim Bf", { 0: tagVoll() }, [{ 0: sipo("Adel") }]));
    const r = beifahrerPlan(welt(w, { maDokumente: undefined, unterkunftFehlt: null, fzZuordnungen: undefined }));
    expect(r.ungelesen).toEqual(expect.arrayContaining([PLAN_REGEL.NACHWEIS, PLAN_REGEL.UNTERKUNFT, PLAN_REGEL.FAHRZEUG]));
    expect(r.saetze).toEqual([]);
  });
});

describe("② le repos et le plafond : le juge ArbZG, sur le nom de « abgerechnet als »", () => {
  it("huit heures entre deux Schichten : la phrase du juge, sur la case du second service", () => {
    const w = woche(
      kasten("Kandel", { 0: tagVoll({ uhrzeit: "14:00-22:00" }) }, [{ 0: sipo("Adel") }]),
      kasten("Hanau", { 1: tagVoll({ uhrzeit: "06:00-14:00" }) }, [{ 1: sipo("Adel") }]),
    );
    const [s, ...rest] = nur(beifahrerPlan(welt(w)), PLAN_REGEL.RUHE);
    expect(rest).toEqual([]);
    expect(s.text).toBe(ARBZG_TEXT.ruhe);
    expect(s.schwere).toBe("rot");
    expect(s.dimension).toBe("kompass");
    expect(s.aktion).toEqual({ view: "plan", anker: kastenAnker(1, 1) });
    expect(s.namen).toEqual(["Hanau", "2026-10-13", "Adel"]);
    expect(s.wochentag).toBe("Dienstag");
    expect(s.gemessen).toBe(480);
  });

  it("Wortlaut 376 : le repos se juge sur celui qui va au chantier, pas sur le gemeldet", () => {
    const w = woche(
      kasten("Kandel", { 0: tagVoll({ uhrzeit: "14:00-22:00" }) }, [{ 0: sipo("Adel", { abgerechnet: "Karim" }) }]),
      kasten("Hanau", { 1: tagVoll({ uhrzeit: "06:00-14:00" }) }, [{ 1: sipo("Adel") }]),
    );
    expect(nur(beifahrerPlan(welt(w)), PLAN_REGEL.RUHE)).toEqual([]);
  });

  it("plus de dix heures sur un jour", () => {
    const w = woche(kasten("Kandel", { 2: tagVoll({ uhrzeit: "05:00-18:00" }) }, [{ 2: sipo("Adel") }]));
    const [s] = nur(beifahrerPlan(welt(w)), PLAN_REGEL.TAG_PLAFOND);
    expect(s.text).toBe(ARBZG_TEXT.tag_plafond);
    expect(s.aktion.anker).toBe(kastenAnker(0, 2));
  });
});

describe("③ la pièce qui ne vaut plus le jour de la Schicht (Vorschau)", () => {
  it("valable aujourd'hui, échue jeudi : une phrase par personne et par pièce, ses Schichten comptées", () => {
    const w = woche(kasten("Kandel", { 0: tagVoll(), 3: tagVoll(), 4: tagVoll() },
      [{ 0: sipo("Adel"), 3: sipo("Adel"), 4: sipo("Adel") }]));
    const r = beifahrerPlan(welt(w, { maDokumente: [{ id: "d1", typId: "t1", maName: "Adel", ablaufAm: "2026-10-14", pruefung: { status: "geprueft" } }] }));
    const [s, ...rest] = nur(r, PLAN_REGEL.NACHWEIS);
    expect(rest).toEqual([]);
    expect(s.text).toBe(PLAN_TEXT.nachweis);
    expect(s.dimension).toBe("vorschau");
    expect(s.anzahl).toBe(2);
    expect(s.namen).toContain("Bahnarzt-Untersuchung");
    expect(s.ablaufAm).toBe("2026-10-14");
    expect(s.aktion.anker).toBe(kastenAnker(0, 3));
  });
});

describe("④ la Doppelschicht, sur « gemeldet als » (Wortlaut 378)", () => {
  it("le même gemeldet deux fois le même jour, même quand un abgerechnet le remplace", () => {
    const w = woche(
      kasten("Kandel", { 0: tagVoll() }, [{ 0: sipo("Adel") }]),
      kasten("Hanau", { 0: tagVoll({ uhrzeit: "16:00-23:00" }) }, [{ 0: sipo("Adel", { abgerechnet: "Karim" }) }]),
    );
    const [s] = nur(beifahrerPlan(welt(w)), PLAN_REGEL.DOPPELSCHICHT);
    expect(s.text).toBe(PLAN_TEXT.doppelschicht);
    expect(s.person).toBe("Adel");
    expect(s.anzahl).toBe(2);
    expect(s.baustellen).toEqual(["Kandel", "Hanau"]);
    expect(s.aktion.anker).toBe(kastenAnker(1, 0));
  });
});

describe("⑤ la Schicht incomplète, le rouge foncé (Wortlaut 374)", () => {
  it("une phrase par Kasten, ses jours comptés, l'ancre sur le premier", () => {
    const w = woche(kasten("Ludwigshafen", { 1: { uhrzeit: "07:00-15:00" }, 2: { uhrzeit: "07:00-15:00" } }, [], { mat: false }));
    const [s, ...rest] = nur(beifahrerPlan(welt(w)), PLAN_REGEL.UNVOLLSTAENDIG);
    expect(rest).toEqual([]);
    expect(s.text).toBe("Schicht unvollständig");
    expect(s.anzahl).toBe(2);
    expect(s.tage).toEqual([1, 2]);
    expect(s.fehlt).toEqual(expect.arrayContaining(["kunde", "personal", "material"]));
    expect(s.aktion.anker).toBe(kastenAnker(0, 1));
  });

  it("ce qui est déjà passé se tait", () => {
    const w = woche(kasten("Ludwigshafen", { 0: { uhrzeit: "07:00-15:00" }, 1: { uhrzeit: "07:00-15:00" } }, [], { mat: false }));
    expect(nur(beifahrerPlan(welt(w, { jetzt: "2026-10-14T08:00:00" })), PLAN_REGEL.UNVOLLSTAENDIG)).toEqual([]);
  });
});

describe("⑥ le lit et le véhicule (Kette)", () => {
  it("le lit manquant de la liste que la file lit déjà, rattaché à sa case", () => {
    const w = woche(kasten("Hanau", { 2: tagVoll() }, [{ 2: sipo("Adel") }]));
    const r = beifahrerPlan(welt(w, { unterkunftFehlt: [
      { baustelle: "Hanau", tag: "2026-10-14", person: "Adel", grund: "Kein Bett für diese Baustelle" }] }));
    const [s] = nur(r, PLAN_REGEL.UNTERKUNFT);
    expect(s.text).toBe(PLAN_TEXT.kein_bett);
    expect(s.dimension).toBe("kette");
    expect(s.aktion.anker).toBe(kastenAnker(0, 2));
    const r2 = beifahrerPlan(welt(w, { unterkunftFehlt: [
      { baustelle: "Hanau", tag: "2026-10-14", person: "Adel", grund: "Bett auf einer anderen Baustelle (Kandel)" }] }));
    expect(nur(r2, PLAN_REGEL.UNTERKUNFT)[0].text).toBe(PLAN_TEXT.bett_anderswo);
  });

  it("mit Fahrzeug sans véhicule, puis avec un véhicule rendu (pas d'Übernahme)", () => {
    const w = woche(kasten("Hanau", { 2: tagVoll() }, [{ 2: sipo("Karim") }]));
    const [a] = nur(beifahrerPlan(welt(w)), PLAN_REGEL.FAHRZEUG);
    expect(a.text).toBe(PLAN_TEXT.kein_fahrzeug);
    const mitWagen = welt(w, {
      fzZuordnungen: [{ id: "z2", mitarbeiterId: "m2", fahrzeugId: "f1", von: "2026-10-01" }],
      fzProtokolle: [{ fahrzeugId: "f1", art: "rueckgabe", maName: "Karim", km: 120 }],
    });
    const [b] = nur(beifahrerPlan(mitWagen), PLAN_REGEL.FAHRZEUG);
    expect(b.text).toBe(PLAN_TEXT.ohne_protokoll);
    expect(b.namen).toContain("GER-JS 42");
    expect(b.dimension).toBe("kette");
  });
});

describe("⑦ la forme d'une phrase de la bande", () => {
  const w = woche(
    kasten("Kandel", { 0: tagVoll({ uhrzeit: "14:00-22:00" }) }, [{ 0: sipo("Adel") }]),
    kasten("Hanau", { 1: tagVoll({ uhrzeit: "06:00-14:00" }) }, [{ 1: sipo("Adel") }]),
    kasten("Ludwigshafen", { 1: { uhrzeit: "07:00-15:00" } }, [], { mat: false }),
  );
  const r = beifahrerPlan(welt(w));

  it("le plus grave d'abord", () => {
    expect(r.saetze.map((s) => s.schwere)).toEqual(["rot", "orange"]);
  });

  it("chaque phrase a les champs que la coordinatrice a demandés, et `satzVon` les garde", () => {
    for (const s of r.saetze) {
      expect(Object.keys(s)).toEqual(expect.arrayContaining(["regel", "dimension", "text", "namen", "schwere", "aktion"]));
      expect(["vorschau", "kompass", "kette"]).toContain(s.dimension);
      const v = satzVon(s);
      expect(v.aktion).toEqual(s.aktion);
      expect(v.text).toBe(s.text);
    }
  });

  it("chaque règle a sa dimension, son « Warum », et aucun texte ne porte de chiffre", () => {
    for (const regel of Object.values(PLAN_REGEL)) {
      expect(DIMENSION_IDS).toContain(PLAN_DIMENSION[regel]);
      expect(PLAN_URSACHE[regel]).toBeTruthy();
    }
    for (const t of [...Object.values(PLAN_TEXT), ...Object.values(PLAN_URSACHE)]) expect(t).not.toMatch(/\d/);
  });

  it("les textes parlent les six langues (allemand compris)", () => {
    const I18N = readFileSync(new URL("../../../i18n.auto.js", import.meta.url), "utf8");
    const bloc = (lang) => "\n" + I18N.split(`\n  "${lang}": {\n`)[1].split("\n  }")[0];
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      const b = bloc(lang);
      for (const t of new Set([...Object.values(PLAN_TEXT), ...Object.values(PLAN_URSACHE)]))
        expect(b.includes(`\n    ${JSON.stringify(t)}:`), `${lang} : ${t}`).toBe(true);
    }
  });

  it("l'ancre est celle que la grille pose sur la case, d'un seul fabricant", () => {
    const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).toContain("id={kastenAnker(z.bi,d)}");
    expect(kastenAnker(3, 6)).toBe("wp-k-3-6");
    expect(kastenAnker(3, 6)).not.toContain(".");
  });
});

// ============================================================
//  LE VOLET « VERBUNDEN » DANS LE DÉTAIL D'UNE SCHICHT (concept §2.4).
//  Le détail ouvre le volet avec le `sid` de la case ; `weekEinsaetze` ne
//  porte pas ce sid, et le lecteur ne trouvait alors personne : « Nichts
//  verbunden » sur une Schicht pleine. Le témoin positif l'interdit.
// ============================================================
import { verbundenFuer } from "../verbunden.js";

describe("⑧ « Verbunden » ouvert par le sid d'une vraie Schicht", () => {
  const w = woche(kasten("Kandel", { 0: { ...tagVoll(), sid: "s-kandel-mo" } }, [{ 0: sipo("Adel", { abgerechnet: "Karim" }) }]));
  const titel = (r) => Object.fromEntries(r.gruppen.map((g) => [g.titel, g]));

  it("les personnes de la Schicht sont trouvées, au nom de « abgerechnet als »", () => {
    const g = titel(verbundenFuer({ art: "schicht", sid: "s-kandel-mo" }, { weeks: [w] })).Personen;
    expect(g.gelesen).toBe(true);
    expect(g.eintraege.length).toBeGreaterThan(0);
    expect(JSON.stringify(g.eintraege)).toContain("Karim");
  });

  it("le repos et le matériel de la même Schicht se lisent par ce sid (mesuré au navigateur le 07.10)", () => {
    const w2 = woche(
      kasten("Kandel", { 0: { ...tagVoll({ uhrzeit: "14:00-22:00" }), sid: "s-k-mo" } }, [{ 0: sipo("Adel") }]),
      kasten("Hanau", { 1: { ...tagVoll({ uhrzeit: "06:00-14:00" }), sid: "s-h-di" } }, [{ 1: sipo("Adel") }]),
    );
    const r = titel(verbundenFuer({ art: "schicht", sid: "s-h-di" }, { weeks: [w2] }));
    expect(r.Ruhezeit.gelesen).toBe(true);
    expect(r.Ruhezeit.eintraege.length).toBe(1);
    expect(r.Material.eintraege.length).toBe(1);
  });

  it("un sid inconnu reste vide, mesuré et non inventé", () => {
    const g = titel(verbundenFuer({ art: "schicht", sid: "s-inconnu" }, { weeks: [w] })).Personen;
    expect(g.gelesen).toBe(true);
    expect(JSON.stringify(g.eintraege)).not.toContain("Karim");
  });

  it("le détail d'une Schicht porte le bouton, et ouvre le volet avec le sid de la case", () => {
    const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).toContain('data-anker="plan.schicht-verbunden"');
    expect(APP).toContain('verbundenFuer({art:"schicht",sid:D.sid}');
    // Les clés lues mais pas chargées passent `null` : « nicht gelesen », jamais « rien ».
    // Chaine 8 : le banc epinglait la FIN de la signature ; la clause 474 a
    // ajoute deux props apres zeitbefunde (josanBand, josanBandZahl), et le
    // banc rougissait sans que la regle ait bouge. La regle est que les deux
    // cles valent null par defaut, pas qu elles ferment la liste.
    expect(APP).toMatch(/conf2=null,zeitbefunde=null[,}]/);
  });
});
