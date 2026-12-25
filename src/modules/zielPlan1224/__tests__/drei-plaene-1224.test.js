// ZWILLING-SMART-4 · 24.12 — T4, clé zwilling:ziel_drei_plaene_1224 : un but (chantier, personnes, KW) → trois plans complets, sur les
// moteurs existants (realZustand, rbPruefer, la recherche de la maison, gesamtRechnen). DONNÉES INVENTÉES (welt4Wochen). Aucune paie.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";
import { realZustand } from "../../v2/ziel/lesen/realZustand.js";
import { terminEcht } from "../../v2/ansicht/inverse/neueBaustelleTermin1224.js";
import { dreiPlaene, dreiPlaeneSchritte, dreiPlaeneAn, DREI_PLAENE_SCHALTER, kwAb, montagDerKw, teamVerteilen, mittelDesPlans, mittelZeilen } from "../dreiPlaene.js";

afterEach(() => schalterLeserSetzen(null));
const W = welt4Wochen({ wochen: 2 });
const STAND = { weeks: W.wochen, sd: W.stammdaten, verf: null };
const MONTAG = "2026-11-30";
const ZIEL = { baustelle: "Baustelle X", anzahl: 3, montag: MONTAG };
let GEMERKT = null;
const drei = () => (GEMERKT || (GEMERKT = dreiPlaene(STAND, { heute: W.von, ziel: ZIEL, rolle: "chefin" })));

describe("clé", () => {
  it("absente, « aus », lecteur qui lève : éteinte", () => {
    expect(dreiPlaeneAn()).toBe(false);
    schalterLeserSetzen(() => ({ [DREI_PLAENE_SCHALTER]: "aus" })); expect(dreiPlaeneAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); expect(dreiPlaeneAn()).toBe(false);
    schalterLeserSetzen(() => ({ [DREI_PLAENE_SCHALTER]: "an" })); expect(dreiPlaeneAn()).toBe(true);
  });
});

describe("lire le but", () => {
  it("rien ne se planifie dans le passé : jours d'hier et Schicht d'aujourd'hui déjà commencée sortent, et cela se dit", () => {
    //  seuls les jours et les phrases sont lus ici : la recherche et les moyens (véhicules, lits ; ~3 s par cas) n'y changent rien et
    //  approchaient la limite de 20 s sous charge ; seul le cas « semaine suivante » garde la vraie recherche, il exige de vrais plans.
    const erster = (st, o) => dreiPlaeneSchritte(st, { suche: () => null, mittelAn: () => false, ...o }).next().value;
    const tage = (o, z = ZIEL) => { const r = erster(STAND, { ziel: z, rolle: "chefin", ...o }); return [r.ziel.tage.map((t) => t.index), (r.ziel.annahmen.find((a) => a.feld === "vorbei") || {}).text, r]; };
    expect(tage({ heute: MONTAG }).slice(0, 2)).toEqual([[0, 1, 2, 3, 4], undefined]);
    expect(tage({ heute: "2026-12-03", uhrJetzt: "05:00" }).slice(0, 2)).toEqual([[3, 4], "Schon vorbei, nicht mehr geplant: Montag, Dienstag, Mittwoch."]);
    expect(tage({ heute: "2026-12-03", uhrJetzt: "21:00" })[0]).toEqual([4]);
    const [leer, , r] = tage({ heute: "2026-12-03", uhrJetzt: "05:00" }, { ...ZIEL, tage: [0, 1] });
    expect(leer).toEqual([]); expect(r.plaene).toEqual([]); expect(r.satz).toBe("Die gewählten Tage dieser Woche sind schon vorbei: wähle eine spätere Woche.");
    //  aucune semaine dite et rien à planifier dans celle-ci : la suivante, dit tel quel (25.12.)
    const f = erster(STAND, { suche: undefined, heute: "2026-11-27", uhrJetzt: "23:30", rolle: "chefin", ziel: { baustelle: "Baustelle X", anzahl: 3 } }); expect(f.ziel.woche.montag).toBe("2026-11-30"); expect(f.plaene.length).toBeGreaterThan(0); expect(f.ziel.annahmen[0].text).toMatch(/^Annahme: KW 49 .*denn in dieser Woche ist es dafür schon zu spät\.$/);
    expect(erster(STAND, { heute: "2026-11-26", uhrJetzt: "05:00", ziel: { baustelle: "Baustelle X", anzahl: 3, tage: [0] } }).ziel.woche.montag).toBe("2026-11-30");
    expect(erster(STAND, { heute: "2026-12-05", ziel: { baustelle: "Baustelle X" } }).fehlt).toEqual(["2026-12-07"]);
  });
  it("la KW sans année est la prochaine : KW 2 dite le 24.12.2026 est celle du 11.01.2027", () => {
    expect(kwAb(2, "2026-12-24")).toEqual({ montag: "2027-01-11", jahr: 2027 });
    expect(kwAb(52, "2026-12-24")).toEqual({ montag: "2026-12-21", jahr: 2026 });
    expect(montagDerKw(53, 2026)).toBe("2026-12-28");
    expect(montagDerKw(1, 2027)).toBe("2027-01-04");
  });
  it("« 12 Leute » se partage comme l'équipe la plus fréquente, au plus fort reste ; la somme est exacte", () => {
    const m = [{ funktion: "100", anzahl: 1 }, { funktion: "150", anzahl: 1 }, { funktion: "300", anzahl: 1 }];
    expect(teamVerteilen(12, m)).toEqual([{ funktion: "100", anzahl: 4 }, { funktion: "150", anzahl: 4 }, { funktion: "300", anzahl: 4 }]);
    expect(teamVerteilen(5, [{ funktion: "100", anzahl: 2 }, { funktion: "150", anzahl: 1 }])).toEqual([{ funktion: "100", anzahl: 3 }, { funktion: "150", anzahl: 2 }]);
    expect(teamVerteilen(1, m)).toEqual([{ funktion: "100", anzahl: 1 }]);
    expect(teamVerteilen(4, [])).toEqual([]);
    for (const n of [1, 2, 7, 12, 25]) expect(teamVerteilen(n, m).reduce((s, p) => s + p.anzahl, 0)).toBe(n);
  });
});

describe("le plan non chargé", () => {
  it("aucun plan, ou la semaine du but absente : « nicht gelesen », la semaine manquante est nommée, rien de calculé", () => {
    expect(dreiPlaene(null, { heute: W.von, ziel: ZIEL })).toMatchObject({ gelesen: false, schreibt: false });
    const r = dreiPlaene(STAND, { heute: W.von, ziel: { ...ZIEL, montag: "2027-01-11" } });
    expect(r).toMatchObject({ gelesen: false, fehlt: ["2027-01-11"], woche: { kw: 2, jahr: 2027 } });
    expect(r.plaene).toBeUndefined();
  });
});

describe("un but, trois plans", () => {
  it("le but est rendu avec ses hypothèses : heures, jours et équipe pris du plan lu", () => {
    const r = drei();
    expect(r).toMatchObject({ gelesen: true, schreibt: false, kopie: true, planUnveraendert: true });
    expect(r.ziel).toMatchObject({ baustelle: "Baustelle X", woche: { montag: MONTAG, kw: 49, jahr: 2026 }, schicht: { von: "06:00", bis: "14:00" }, personenJeSchicht: 3 });
    expect(r.ziel.tage.map((t) => t.tag)).toEqual(["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04"]);
    expect(r.ziel.team).toEqual([{ funktion: "100", anzahl: 1 }, { funktion: "150", anzahl: 1 }, { funktion: "300", anzahl: 1 }]);
    expect(r.ziel.annahmen.map((a) => a.feld)).toEqual(["zeit", "tage", "team"]);
    expect(r.gefragtMinuten).toBe(5 * 3 * 480);
  });
  it("trois plans A, B, C, tous différents par leur équipe", () => {
    const r = drei();
    expect(r.plaene.map((p) => p.buchstabe)).toEqual(["A", "B", "C"]);
    expect(r.plaene[0].art).toBe("sparsam");
    const sig = r.plaene.map((p) => p.zuteilungen.map((z) => `${z.ressourceId}|${z.engagementId}|${z.rolle}`).sort().join(";"));
    expect(new Set(sig).size).toBe(3);
    expect(r.satz).toBe("Drei Pläne für Baustelle X, KW 49: 3 Personen je Schicht, 5 Schichten.");
  });
  it("chaque plan est complet : chaque jour tenu porte l'équipe entière, chaque personne son titre et son repos", () => {
    for (const p of drei().plaene) {
      expect(p.tage).toHaveLength(5);
      for (const t of p.tage.filter((x) => x.besetzt)) {
        expect(t.personen.map((x) => x.rolle)).toEqual(["100", "150", "300"]);
        for (const x of t.personen) { expect(["gueltig", "offen", "extern"]).toContain(x.nachweis); expect(x.extern ? x.id : typeof x.id).toBe(x.extern ? null : "string"); }
      }
      expect(p.minuten).toBe(p.schichten * 3 * 480);
      expect(p.zuteilungen.every((z) => z.engagementId.startsWith("neu:"))).toBe(true);
      expect(p.mittel.map((m) => m.text)).toEqual(["Fahrzeug: nicht gelesen", "Unterkunft: nicht gelesen", "Material: nicht gelesen"]);
    }
  });
  it("le plan tenu reste en place : personne n'est prise sur une Schicht qu'elle tient déjà, et le repos de 11 Std. tient", () => {
    const rz = realZustand({ wochen: STAND.weeks, stammdaten: STAND.sd, verf: null, von: "2026-11-29", bis: "2026-12-08", mitRichter: false });
    for (const p of drei().plaene) {
      for (const z of p.zuteilungen.filter((x) => !x.ressourceId.startsWith("extern:"))) {
        const andere = rz.zustand.bestehend.filter((b) => b.ressourceId === z.ressourceId);
        expect(andere.some((b) => b.segment.von < z.segment.bis && b.segment.bis > z.segment.von)).toBe(false);
      }
      for (const t of p.tage) for (const x of t.personen) { if (x.ruheDavor != null) expect(x.ruheDavor).toBeGreaterThanOrEqual(660); if (x.ruheDanach != null) expect(x.ruheDanach).toBeGreaterThanOrEqual(660); }
      const jeTag = new Map();
      for (const z of p.zuteilungen) { const k = `${z.ressourceId}|${z.engagementId}`; expect(jeTag.has(k)).toBe(false); jeTag.set(k, 1); }
    }
  });
  it("le même jugement que « Neue Baustelle: ab wann geht ein ganzes Team? » : un jour possible là-bas est tenu ici par les propres personnes", () => {
    const t = terminEcht(STAND, { heute: MONTAG, tage: 5 });
    const moeglich = new Set(t.zeilen.filter((z) => z.team).map((z) => z.tag));
    expect(moeglich.size).toBeGreaterThan(0);
    const a = drei().plaene[0];
    for (const tag of a.tage) if (moeglich.has(tag.tag)) { expect(tag.besetzt).toBe(true); expect(tag.personen.some((x) => x.extern)).toBe(false); }
  });
  it("« Festes Team » ne prend pas plus de personnes que « Sparsam »", () => {
    const r = drei(), fest = r.plaene.find((p) => p.art === "fest");
    expect(fest).toBeTruthy();
    expect(fest.personen).toBeLessThanOrEqual(r.plaene[0].personen);
  });
  it("aucun nom ne sort du calcul ; les montants seulement pour qui les voit", () => {
    expect(JSON.stringify(drei())).not.toMatch(/Testperson/);
    const r = dreiPlaene(STAND, { heute: W.von, ziel: { ...ZIEL, anzahl: 6 }, rolle: "einsatzleiter" });
    expect(r.plaene.length).toBeGreaterThan(0);
    for (const p of r.plaene) { expect(p.betraegeVerborgen).toBe(true); expect(String(p.kosten)).toMatch(/^Betrag verborgen/); expect(String(p.kosten)).not.toMatch(/€/); }
    const gf = dreiPlaene(STAND, { heute: W.von, ziel: { ...ZIEL, anzahl: 6 }, rolle: "chefin" });
    expect(gf.plaene[0].betraegeVerborgen).toBe(false);
    expect(gf.plaene[0].externPosten).toBeGreaterThan(0);
    expect(gf.plaene[0].kosten).toMatch(/nicht gemessen/);
  });
  it("pas à pas : un plan de plus à chaque pas, le dernier pas est le résultat entier", () => {
    const pas = [...dreiPlaeneSchritte(STAND, { heute: W.von, ziel: ZIEL, rolle: "chefin" })];
    expect(pas.map((x) => x.plaene.length)).toEqual([1, 2, 3]);
    expect(pas.map((x) => x.fertig)).toEqual([false, false, true]);
    expect(pas[0].satz).toBe("Ein Plan für Baustelle X, KW 49: 3 Personen je Schicht, 5 Schichten.");
    expect(JSON.stringify(pas[2])).toBe(JSON.stringify(drei()));
    expect([...dreiPlaeneSchritte(null, { heute: W.von, ziel: ZIEL })]).toEqual([{ gelesen: false, grund: "nicht gelesen: der Wochenplan dieser Woche ist noch nicht geladen.", schreibt: false, fertig: true }]);
  });
  it("un but dit en entier ne porte aucune hypothèse ; aucune personne demandée : dit tel quel", () => {
    const r = dreiPlaene(STAND, { heute: W.von, ziel: { baustelle: "Baustelle X", montag: MONTAG, tage: [0, 1], von: "06:00", bis: "14:00", posten: [{ funktion: "150", anzahl: 2 }] }, rolle: "chefin" });
    expect(r.ziel.annahmen).toEqual([]);
    expect(r.ziel.tage.map((t) => t.name)).toEqual(["Montag", "Dienstag"]);
    expect(r.plaene[0].schichtenGefragt).toBe(2);
    expect(dreiPlaene(STAND, { heute: W.von, ziel: { baustelle: "Baustelle X", montag: MONTAG, anzahl: 0 } }).satz).toBe("Kein Posten gewählt: sag, wie viele Personen gebraucht werden.");
  });
});

describe("véhicule, lit, matériel avec l'équipe du plan", () => {
  const seg = { von: 100, bis: 580 };
  const neu = [{ engagementId: "neu:2026-11-30", baustelle: "X", segment: seg, posten: [{ funktion: "100", anzahl: 1 }] }, { engagementId: "neu:2026-12-01", baustelle: "X", segment: seg, posten: [{ funktion: "100", anzahl: 1 }] }];
  const variante = { abgedeckt: neu.map((e) => e.engagementId), zuteilungen: [{ ressourceId: "p1", engagementId: "neu:2026-11-30", segment: seg, rolle: "100" }, { ressourceId: "extern:neu:2026-12-01:100:0", engagementId: "neu:2026-12-01", segment: seg, rolle: "100" }] };
  const mittel = { lesung: { eingabe: { bedarfe: [{ engagementId: "alt" }], zuteilungen: [], ressourcen: [{ id: "p1" }] } }, stand: {}, opt: {}, quellen: { Fahrzeuge: "gelesen", Unterkunft: "gelesen", Material: "nicht gelesen" } };
  it("le moteur reçoit les Schichten du but et l'équipe du plan (sans la personne externe, qu'il ne connaît pas)", () => {
    let gesehen = null;
    const rechnen = (a) => { gesehen = a; return { g: { jeEngagement: [
      { engagementId: "alt", domaene: { fahrzeug: { zustand: "nicht_moeglich" } } },
      { engagementId: "neu:2026-11-30", domaene: { fahrzeug: { zustand: "bereit" }, bett: { zustand: "zu_bestaetigen" } } },
      { engagementId: "neu:2026-12-01", domaene: { fahrzeug: { zustand: "nicht_moeglich" } } }] } }; };
    const je = mittelDesPlans(mittel, neu, variante, rechnen);
    expect(gesehen.eingabe.bedarfe.map((b) => b.engagementId)).toEqual(["alt", "neu:2026-11-30", "neu:2026-12-01"]);
    expect(gesehen.eingabe.zuteilungen.map((z) => z.ressourceId)).toEqual(["p1"]);
    expect([...je.keys()]).toEqual(["neu:2026-11-30", "neu:2026-12-01"]);
    const z = mittelZeilen(je, mittel.quellen, 2);
    expect(z.map((x) => x.text)).toEqual(["Fahrzeug: 1 bereit, 1 nicht möglich (2 von 2 Schichten)", "Unterkunft: 1 zu bestätigen (1 von 2 Schichten)", "Material: nicht gelesen"]);
    expect(z[0].zustand).toBe("nicht_moeglich");
  });
  it("sources non lues, ou moteur qui lève : « nicht gelesen », jamais un faux « bereit » ; rien à juger : « nichts eingetragen »", () => {
    expect(mittelDesPlans(null, neu, variante, () => ({}))).toBeNull();
    expect(mittelDesPlans(mittel, neu, variante, () => { throw new Error("x"); })).toBeNull();
    expect(mittelZeilen(null, null, 2).every((x) => x.gelesen === false)).toBe(true);
    expect(mittelZeilen(new Map([["neu:2026-11-30", { fahrzeug: null, bett: null, material: null }]]), mittel.quellen, 1)[0].text).toBe("Fahrzeug: für diese Baustelle nichts eingetragen");
  });
});
