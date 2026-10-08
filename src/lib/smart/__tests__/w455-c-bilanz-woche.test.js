// ============================================================
//  Wortlaut 455, lot C — L'INSTANTANÉ HEBDOMADAIRE DE LA FILE, que personne
//  n'écrivait (dette de la clause 385), et la boucle fermée qui le lit.
//
//  CE BANC TIENT :
//   ① la semaine se lit au lundi local, l'année ISO au jeudi ;
//   ② la première photo de la semaine gagne, une seconde est refusée avec son
//     motif ; une file non lue ne se photographie pas ;
//   ③ le magasin est borné à douze semaines ;
//   ④ les périodes vont d'une photo à la suivante, la semaine qui court finit
//     sur la file vivante ;
//   ⑤ BOUT À BOUT : une photo de la VRAIE file, puis `bilanzFuer`, rend la
//     tâche disparue sous « verschwunden » sans geste, et « angenommen » avec
//     un geste tracé.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  wocheVon, montagVon, schnappschussAus, wochenbildEintragen, wochenbildFaellig,
  bilanzZeitraeume, wochenLesen, bilanzDerWoche, BILANZ_WOCHEN_MAX, BILANZ_WOCHE_REFUS,
} from "../bilanzWoche.js";
import { bilanzFuer, BILANZ_STAND } from "../bilanz.js";
import { entscheidungen } from "../../entscheidungen.js";

const MO = "2026-10-05T09:00:00";
const MI = "2026-10-07T15:00:00";
const NAECHSTE = "2026-10-13T08:00:00";
const file = (welt, jetzt = MO) => entscheidungen({ jetzt, ...welt });
const problem = (sid) => ({ sid, name: "Musterstadt", baustelle: "Musterstadt" });

describe("① la semaine", () => {
  it("le lundi local, et la semaine ISO de son jeudi", () => {
    expect(montagVon(MI)).toBe("2026-10-05");
    expect(wocheVon(MI)).toEqual({ woche: "2026-W41", montag: "2026-10-05", kw: 41 });
    // le 1er janvier 2027 est un vendredi : sa semaine est la 53 de 2026
    expect(wocheVon("2027-01-01T12:00:00").woche).toBe("2026-W53");
    expect(wocheVon("pas une date")).toBeNull();
  });
});

describe("② une photo par semaine, la première gagne", () => {
  it("photographie la file lue, garde ce que le bilan lit et rien d'autre", () => {
    const f = file({ problemSchichten: [problem("s1")] });
    const bild = schnappschussAus(f);
    expect(bild.length).toBe(f.length);
    expect(Object.keys(bild[0]).sort()).toEqual(["anzahl", "id", "regel", "schwere", "text"].concat(bild[0].nichtGemessen ? ["nichtGemessen"] : []).sort());
  });

  it("une seconde photo de la même semaine est refusée, la première reste", () => {
    const a = wochenbildEintragen([], { file: file({ problemSchichten: [problem("s1")] }), jetzt: MO, wer: "Ada" });
    expect(a.eintrag.woche).toBe("2026-W41");
    expect(a.eintrag.zeit).toBe(MO);
    const b = wochenbildEintragen(a.liste, { file: [], jetzt: MI });
    expect(b.refus).toEqual(BILANZ_WOCHE_REFUS.schon_da);
    expect(wochenbildFaellig(a.liste, { file: [], jetzt: MI })).toBe(false);
    expect(wochenbildFaellig(a.liste, { file: [], jetzt: NAECHSTE })).toBe(true);
  });

  it("une file non lue ne se photographie pas, un magasin non lu non plus", () => {
    expect(wochenbildEintragen([], { file: null, jetzt: MO }).refus).toEqual(BILANZ_WOCHE_REFUS.ohne_file);
    expect(wochenbildEintragen(null, { file: [], jetzt: MO }).refus).toEqual(BILANZ_WOCHE_REFUS.ohne_file);
    expect(wochenbildFaellig(null, { file: [], jetzt: MO })).toBe(false);
    expect(wochenbildFaellig([], { file: null, jetzt: MO })).toBe(false);
  });
});

describe("③ le magasin est borné", () => {
  it(`au-delà de ${BILANZ_WOCHEN_MAX} semaines, la plus ancienne sort`, () => {
    let liste = [];
    for (let i = 0; i < BILANZ_WOCHEN_MAX + 3; i++) {
      const d = new Date(2026, 0, 5 + i * 7, 9).toISOString();
      liste = wochenbildEintragen(liste, { file: [], jetzt: d }).liste;
    }
    expect(liste.length).toBe(BILANZ_WOCHEN_MAX);
    expect(liste[0].woche > liste[liste.length - 1].woche).toBe(true);
    expect(wochenLesen({ wochen: liste }).length).toBe(BILANZ_WOCHEN_MAX);
    expect(wochenLesen(null)).toBeNull();
    expect(wochenLesen(undefined)).toEqual([]);
  });
});

describe("④ les périodes", () => {
  it("d'une photo à la suivante, la semaine qui court finit sur la file vivante", () => {
    const a = wochenbildEintragen([], { file: [], jetzt: MO }).liste;
    const b = wochenbildEintragen(a, { file: [], jetzt: NAECHSTE }).liste;
    const z = bilanzZeitraeume(b, { jetzt: "2026-10-14T10:00:00" });
    expect(z.map((x) => x.woche)).toEqual(["2026-W42", "2026-W41"]);
    expect(z[0].nachher).toBe("jetzt");
    expect(z[0].bis).toBe("2026-10-14");
    expect(Array.isArray(z[1].nachher)).toBe(true);
    expect(z[1].von).toBe(MO.slice(0, 10));
    expect(bilanzZeitraeume(null)).toBeNull();
  });
});

describe("⑤ bout à bout avec la boucle fermée", () => {
  const vorher = schnappschussAus(file({ problemSchichten: [problem("s1"), problem("s2")] }));
  const nachher = file({ problemSchichten: [problem("s2")] }, MI);
  const weg = vorher.find((e) => !nachher.some((n) => n.id === e.id));
  const zr = { von: "2026-10-05", bis: "2026-10-11" };

  it("la tâche disparue sans geste se dit « verschwunden »", () => {
    const b = bilanzFuer({ entscheidungenVorher: vorher, entscheidungenNachher: nachher,
      verlauf: [], aufschuebe: [], akten: [], zeitraum: zr });
    expect(b.stand).toBe(BILANZ_STAND.OFFEN);
    expect(b.verschwunden.liste.map((e) => e.id)).toContain(weg.id);
    expect(b.angenommen.liste).toEqual([]);
  });

  it("avec un geste tracé qui la touche, elle est « angenommen »", () => {
    const b = bilanzFuer({ entscheidungenVorher: vorher, entscheidungenNachher: nachher,
      verlauf: [{ ref: weg.id, ts: MI, aktion: "schicht_geaendert", akteur: "Ada" }],
      aufschuebe: [], akten: [], zeitraum: zr });
    expect(b.angenommen.liste.map((e) => e.id)).toEqual([weg.id]);
  });

  it("sans photo, la liste qui en dépend dit « nicht gemessen », jamais zéro", () => {
    const b = bilanzFuer({ entscheidungenVorher: null, entscheidungenNachher: nachher,
      verlauf: [], aufschuebe: [], akten: [], zeitraum: zr });
    expect(b.verschwunden.gelesen).toBe(false);
    expect(b.angenommen.gelesen).toBe(false);
  });
});

describe("⑥ le bilan d'une période choisie", () => {
  it("la semaine qui court lit la file vivante ; sans période, « nicht gelesen »", () => {
    const a = wochenbildEintragen([], { file: file({ problemSchichten: [problem("s1")] }), jetzt: MO }).liste;
    const [z] = bilanzZeitraeume(a, { jetzt: MI });
    const b = bilanzDerWoche(z, { fileJetzt: file({}, MI), verlauf: [], aufschuebe: [], akten: [] });
    expect(b.verschwunden.gelesen).toBe(true);
    expect(b.verschwunden.liste.length).toBe(1);
    const ohneFile = bilanzDerWoche(z, { fileJetzt: null, verlauf: [], aufschuebe: [], akten: [] });
    expect(ohneFile.verschwunden.gelesen).toBe(false);
    expect(bilanzDerWoche(null).stand).toBe(BILANZ_STAND.NICHT_GELESEN);
  });
});
