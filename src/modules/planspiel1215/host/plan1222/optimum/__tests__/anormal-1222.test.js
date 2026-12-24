// OPTIMUM P2 — un fait à vérifier, jamais une personne ; peu de fausses alertes, mesuré.
import { describe, it, expect } from "vitest";
import { auffaelligkeiten, SCHWELLEN } from "../anormal.js";
import { belegeAusAnfragen, istAusZeitbefunden, schichtenAusWelt, datenAusApp } from "../lesen.js";
import { PLAUSI_REGELN_STANDARD } from "../../../../../kraftstoff/plausibilitaet.js";
import { VERBRAUCH_SCHWELLE_STANDARD } from "../../../../../kraftstoff/verbrauchSchaetzung.js";
import { IST_PLAUSIBEL_MAX_MINUTEN } from "../../../../../zeitbefund/logic.js";
import { schichtSegment, plusTage } from "../../../../../v2/kern/zeit.js";
import { MO, person, schicht, welt, zufall } from "./_welt.js";

const S = (id, tag, von, bis, personIds) => ({ id, segment: schichtSegment(tag, von, bis), baustelle: "Bau", personIds });
const fenster = { von: "2026-12-14", bis: "2026-12-27" };
const plan = [S("a", MO, "06:00", "14:00", ["p1", "p2"]), S("n", "2026-12-23", "22:00", "06:00", ["p1"])];
const B = (id, extra) => ({ id, personId: "p1", fahrzeugId: null, tag: null, tagQuelle: "Datum auf dem Beleg", schichtTag: null, begruendet: false, ...extra });
const arten = (r) => r.signale.map((s) => s.art);
const I = (id, extra) => ({ id, schichtId: "a", personId: "p1", tag: MO, plan: schichtSegment(MO, "06:00", "14:00"), ist: schichtSegment(MO, "06:00", "14:00"), entschieden: false, ...extra });

describe("les seuils viennent de la maison", () => {
  it("2 jours, 20 %, 14 Std.", () => {
    expect(SCHWELLEN.belegTageMax.wert).toBe(PLAUSI_REGELN_STANDARD.belegTageMax);
    expect(SCHWELLEN.verbrauchProzent.wert).toBe(VERBRAUCH_SCHWELLE_STANDARD);
    expect(SCHWELLEN.istMaxMinuten.wert).toBe(IST_PLAUSIBEL_MAX_MINUTEN);
  });
});

describe("Tankbeleg hors trajet", () => {
  const f = (belege, extra = {}) => auffaelligkeiten({ schichten: plan, fenster, belege, ...extra });
  it("sort : un Beleg un jour sans Schicht, ni la veille ni le lendemain — avec raison, source, seuil et geste", () => {
    const r = f([B("b1", { tag: "2026-12-18" })]);
    expect(arten(r)).toEqual(["BELEG_OHNE_FAHRT"]);
    expect(r.signale[0]).toMatchObject({ objekt: { art: "beleg", id: "b1" }, rolle: "kraftstoff", quelle: ["Kraftstoff · Tankbelege", "Wochenplan"], schwelle: { wert: 1, text: "keine Schicht im Abstand von 1 Tag" }, geste: { code: "FAHRT_KLAEREN" } });
  });
  it("se tait : le soir d'avant, le lendemain, la fin d'une nuit, une demande justifiée", () => {
    const r = f([B("v", { tag: "2026-12-20" }), B("l", { tag: "2026-12-22" }), B("nuit", { tag: "2026-12-25" }), B("grund", { tag: "2026-12-18", begruendet: true })]);
    expect(r.signale).toEqual([]);
    expect(r.stumm).toEqual([{ art: "BELEG", grund: "schon begründet", anzahl: 1 }]);
  });
  it("se tait : le plan de ce jour-là n'est pas lu, la date est illisible — et le dit", () => {
    const r = f([B("alt", { tag: "2026-11-02" }), B("ohne")]);
    expect(r.signale).toEqual([]);
    expect(r.stumm.map((s) => s.grund).sort()).toEqual(["Plan für diesen Tag nicht gelesen", "ohne lesbares Datum"]);
    expect(auffaelligkeiten({ belege: [B("x", { tag: MO })] })).toMatchObject({ signale: [], nichtGelesen: ["Wochenplan", "Ist-Zeiten"] });
  });
  it("se tait : le véhicule roulait ce jour-là pour l'équipe d'un autre", () => {
    const zuordnungen = [{ fahrzeugId: "F1", personId: "p2", von: "2026-12-01", bis: null }];
    const b = B("b", { personId: "p9", tag: MO, fahrzeugId: "F1" });
    expect(arten(f([b], { zuordnungen }))).toEqual([]);
    expect(arten(f([b]))).toEqual(["BELEG_OHNE_FAHRT"]);
  });
  it("la moitié des Belege d'une semaine sans Schicht : UN signal sur le plan, aucun sur les personnes", () => {
    const r = f(["p5", "p6", "p7", "p8"].map((p, i) => B(`b${i}`, { personId: p, tag: "2026-12-16" })));
    expect(arten(r)).toEqual(["BELEG_WOCHE"]);
    expect(r.signale[0].personIds).toEqual([]);
    expect(r.signale[0].geste.code).toBe("PLAN_PRUEFEN");
  });
  it("Beleg et Schicht à plus de deux jours", () => {
    expect(arten(f([B("b", { tag: MO, schichtTag: "2026-12-17" })]))).toEqual(["BELEG_TAG"]);
    expect(arten(f([B("b", { tag: MO, schichtTag: "2026-12-19" })]))).toEqual([]);
  });
});

describe("heures contre plan", () => {
  const f = (ist) => auffaelligkeiten({ ist });
  it("seuil d'une heure : 60 Min. se tait, 61 sort", () => {
    expect(arten(f([I("x", { ist: schichtSegment(MO, "06:00", "15:00") })]))).toEqual([]);
    const r = f([I("x", { ist: schichtSegment(MO, "06:00", "15:30") })]);
    expect(arten(r)).toEqual(["IST_PLAN"]);
    expect(r.signale[0]).toMatchObject({ gemessen: { wert: 90, einheit: "Min." }, schwelle: { wert: 60 } });
    expect(r.signale[0].text).toContain("1,5 Std. mehr als geplant");
  });
  it("même durée, trois heures plus tard : sort aussi", () => {
    expect(f([I("x", { ist: schichtSegment(MO, "09:00", "17:00") })]).signale[0].text).toContain("gleich lang, aber um 3 Std. verschoben");
  });
  it("toute l'équipe a fini deux heures plus tard : un seul signal, sur la Schicht", () => {
    const ist = schichtSegment(MO, "06:00", "16:00");
    const r = f([I("x", { ist }), I("y", { personId: "p2", ist }), I("z", { personId: "p3", ist })]);
    expect(arten(r)).toEqual(["IST_SCHICHT"]);
    expect(r.signale[0].personIds).toEqual([]);
  });
  it("déjà décidé : silence ; 15 heures : signal ; deux temps qui se croisent : signal", () => {
    expect(f([I("x", { ist: schichtSegment(MO, "06:00", "18:00"), entschieden: true })]).signale).toEqual([]);
    expect(arten(f([I("x", { ist: schichtSegment(MO, "05:00", "20:00") })]))).toEqual(["IST_LANG"]);
    expect(arten(f([I("x"), I("y", { schichtId: "b", ist: schichtSegment(MO, "12:00", "20:00"), plan: schichtSegment(MO, "12:00", "20:00") })]))).toEqual(["IST_DOPPELT"]);
  });
  it("sans plan ou illisible : compté, pas signalé", () => {
    expect(f([I("x", { plan: null }), I("y", { ist: null })])).toMatchObject({ signale: [], stumm: [{ anzahl: 1 }, { anzahl: 1 }] });
  });
});

describe("hors de l'habitude", () => {
  const reihe = (werte, jetzt, extra = {}) => auffaelligkeiten({ reihen: [{ id: "r", titel: "Kraftstoff je Woche", einheit: "l", quelle: "Kraftstoff", vorher: werte.map((wert) => ({ wert })), jetzt: { wert: jetzt, titel: "KW 52" }, ...extra }] });
  const ruhig = [100, 104, 98, 101, 97, 103, 99, 102];
  it("le double sort, avec la valeur habituelle et le seuil", () => {
    const r = reihe(ruhig, 200);
    expect(arten(r)).toEqual(["GEWOHNHEIT"]);
    expect(r.signale[0].text).toContain("200 l, üblich sind 100,5 l");
    expect(r.signale[0].schwelle.text).toMatch(/^über 12\d,\d l$/);
  });
  it("10 % de plus, aucun historique, une valeur non lue : silence, avec la raison", () => {
    expect(reihe(ruhig, 110).stumm[0].grund).toBe("im üblichen Bereich");
    expect(reihe([], 300).stumm[0].grund).toBe("noch kein früherer Wert");
    expect(reihe(ruhig, null).stumm[0].grund).toBe("aktueller Wert nicht gelesen");
  });
  // Ordre du Chef du 24.12.2026 : aucun nombre minimal de cas ; le signal répond et dit sur combien il s'appuie.
  it("dès la première valeur : le signal répond et dit sur combien il s'appuie", () => {
    expect(reihe(ruhig.slice(0, 7), 300).signale[0].text).toContain("aus 7 früheren Werten");
    expect(reihe([100], 300).signale[0].text).toContain("300 l, davor waren es 100 l (bisher nur ein früherer Wert)");
    expect(reihe([100], 110).signale).toEqual([]);
    const v = auffaelligkeiten({ verbrauch: [{ fahrzeugId: "f", ist: 13, soll: 10, messungen: 1 }] });
    expect(v.signale[0].text).toContain("(1 Strecke)"); expect(v.signale[0].schwelle.text).toContain("ab 1 Strecke");
  });
  it("une série plate : un petit écart se tait, un vrai sort", () => {
    const flach = Array(8).fill(40);
    expect(reihe(flach, 45).signale).toEqual([]); expect(arten(reihe(flach, 60))).toEqual(["GEWOHNHEIT"]);
    expect(reihe(Array(8).fill(0), 1, { mindestAbstand: 3 }).signale).toEqual([]);
  });
  it("la grosse valeur du jour ne déplace pas sa propre règle", () => {
    expect(reihe(ruhig, 200).signale[0].schwelle).toEqual(reihe(ruhig, 2000).signale[0].schwelle);
  });
});

describe("peu de fausses alertes, mesuré sur 20 000 séries normales tirées au hasard", () => {
  const messen = (streuung, faktor) => {
    const z = zufall(Math.round(streuung * 1000 + faktor * 7)), g = () => Math.sqrt(-2 * Math.log(1 - z())) * Math.cos(2 * Math.PI * z());
    let n = 0; const N = 5000;
    for (let i = 0; i < N; i += 1) {
      const v = Array.from({ length: 9 }, () => Math.max(0, 100 * (1 + streuung * g())));
      n += auffaelligkeiten({ reihen: [{ id: "r", titel: "T", einheit: "l", vorher: v.slice(0, 8).map((wert) => ({ wert })), jetzt: { wert: v[8] * faktor } }] }).signale.length;
    }
    return n / N;
  };
  it("semaines normales (5 à 20 % de variation) : moins de 3 % d'alertes", () => { for (const s of [0.05, 0.1, 0.15, 0.2]) expect(messen(s, 1), `Streuung ${s}`).toBeLessThan(0.03); });
  it("le double, lui, est vu : plus de 95 % quand la variation est de 10 %", () => { expect(messen(0.1, 2)).toBeGreaterThan(0.95); });
});

describe("une grande entreprise ordinaire : 300 Schichten, 600 Ist-Zeiten, 200 Belege, aucun défaut", () => {
  const z = zufall(3), schichten = [], ist = [], belege = [];
  for (let i = 0; i < 300; i += 1) { const tag = plusTage("2026-12-14", i % 14), l = [`p${i % 80}`, `q${i % 80}`]; schichten.push(S(`s${i}`, tag, "06:00", "14:00", l));
    for (const p of l) { const seg = schichtSegment(tag, "06:00", "14:00"); ist.push({ id: `i${i}${p}`, schichtId: `s${i}`, personId: p, tag, plan: seg, ist: { von: seg.von + Math.round((z() - 0.5) * 50), bis: seg.bis + Math.round((z() - 0.5) * 50) }, entschieden: false }); }
    if (i < 200) belege.push(B(`b${i}`, { personId: l[0], tag: i % 14 && i % 14 !== 13 ? plusTage(tag, Math.floor(z() * 3) - 1) : tag, schichtTag: tag })); }
  it("aucune fausse alerte ; et chaque défaut glissé dedans est trouvé, lui seul", () => {
    const d = { schichten, fenster, ist, belege };
    const r = auffaelligkeiten(d);
    expect(r.signale).toEqual([]);
    expect(r.geprueft.ist).toBe(600); expect(r.geprueft.belege).toBeGreaterThan(150);
    const mit = auffaelligkeiten({ ...d, belege: [...belege, B("falsch", { personId: "niemand", tag: "2026-12-18" })], ist: ist.map((x, i) => (i === 77 ? { ...x, ist: { von: x.ist.von, bis: x.ist.bis + 150 } } : x)) });
    expect(arten(mit).sort()).toEqual(["BELEG_OHNE_FAHRT", "IST_PLAN"]);
  });
  it("rapide : moins d'une demi-seconde", () => { const t = performance.now(); auffaelligkeiten({ schichten, fenster, ist, belege }); expect(performance.now() - t).toBeLessThan(500); });
});

describe("les mots", () => {
  const alles = auffaelligkeiten({ schichten: plan, fenster, belege: [B("b1", { tag: "2026-12-18" }), B("b2", { tag: MO, schichtTag: "2026-12-17" }), ...["p5", "p6", "p7"].map((p, i) => B(`w${i}`, { personId: p, tag: "2026-12-26" }))],
    ist: [I("i1", { ist: schichtSegment(MO, "06:00", "16:00") }), I("i2", { schichtId: "c", personId: "p7", ist: schichtSegment(MO, "04:00", "20:00") })], verbrauch: [{ fahrzeugId: "F1", ist: 12, soll: 8, messungen: 3 }, { fahrzeugId: "F2", ist: 20, soll: 8, messungen: 1 }],
    reihen: [{ id: "r", titel: "Stunden", einheit: "Std.", vorher: Array(8).fill({ wert: 40 }), jetzt: { wert: 80 } }] });
  it("aucun mot ne juge, aucun id ni montant ; chaque signal a source, seuil avec origine, geste et rôle", () => {
    expect(new Set(arten(alles)).size).toBeGreaterThanOrEqual(6);
    for (const s of alles.signale) {
      const t = `${s.titel} ${s.text} ${s.geste.text} ${s.schwelle.text} ${s.schwelle.herkunft}`;
      expect(t).not.toMatch(/betrug|betrüg|verdacht|verdächtig|schuld|falsch|lüg|missbrauch|diebstahl|täusch|€|\bp\d|\bF\d|undefined|\d h(?![a-zäöüß])/i);
      expect(t).not.toMatch(/\bNaN\b/);
      expect(s.quelle.length).toBeGreaterThan(0); expect(s.schwelle.herkunft).toBeTruthy(); expect(s.geste.text).toBeTruthy(); expect(s.rolle).toBeTruthy(); expect(s.gemessen.einheit).toBeTruthy();
    }
  });
  it("déjà vérifié : ne revient pas ; un seuil réglé se voit comme réglé", () => {
    const ist = [I("x", { ist: schichtSegment(MO, "06:00", "15:30") })];
    expect(auffaelligkeiten({ ist }, { erledigt: ["IST_PLAN|x"] })).toMatchObject({ signale: [], stumm: [{ grund: "schon geprüft" }] });
    expect(auffaelligkeiten({ ist }, { regeln: { istMinuten: 120 } }).signale).toEqual([]);
    expect(auffaelligkeiten({ ist }, { regeln: { istMinuten: 80 } }).signale[0].schwelle).toMatchObject({ wert: 80, herkunft: "von dir eingestellt" });
  });
});

describe("depuis l'état de l'app", () => {
  it("Anfragen → Belege : date du ticket ; une date mal lue par l'OCR ne compte pas", () => {
    const a = (id, datum, extra = {}) => ({ id, maId: "p1", status: "beleg_erhalten", schichtId: "x", schichtInfo: { datum: "21.12.26" }, beleg: { status: "offen", createdAt: "2026-12-22T08:00:00Z", ocrTickets: datum ? [{ datum }] : [] }, ...extra });
    const l = belegeAusAnfragen([a("gut", "2026-12-21"), a("ocr", "2016-12-21"), a("ohne", null), a("sonder", "2026-12-21", { besonderheit: "Lager" }), a("nein", "2026-12-21", { status: "abgelehnt" }), { id: "leer", maId: "p1" }]);
    expect(l.map((b) => [b.id, b.tag, b.schichtTag, b.begruendet])).toEqual([["gut", "2026-12-21", "2026-12-21", false], ["ocr", null, "2026-12-21", false], ["ohne", null, "2026-12-21", false], ["sonder", "2026-12-21", null, true]]);
    expect(belegeAusAnfragen(undefined)).toBeNull();
  });
  it("Zeitbefunde → Ist : la nuit, la décision du bureau, l'id de la Schicht de la V2", () => {
    const z = (id, von, bis, st) => ({ id, tag: MO, person: { maId: "p1" }, ort: { weekTag: "KW52", bi: 3, d: 0 }, plan: { von: "22:00", bis: "06:00" }, ist: { von, bis, abgleich: st }, korrekturen: [] });
    const l = istAusZeitbefunden([z("a", "22:00", "07:30", "offen"), z("b", "00:30", "06:00", "ok"), { id: "c", tag: MO, ist: null }]);
    expect(l).toHaveLength(2);
    expect(l[0]).toMatchObject({ schichtId: "KW52|3|0", entschieden: false }); expect(l[0].ist.bis - l[0].plan.bis).toBe(90);
    expect(l[1].entschieden).toBe(true); expect(l[1].ist.von - l[1].plan.von).toBe(150);
  });
  it("le monde de la V2 → Schichten et jours couverts ; rien de lu → nicht gelesen", () => {
    const w = welt([schicht("A", MO, "06:00", "14:00", { SI: 1 })], [person("p1", ["SI"])], { A: [["p1", "SI"]] });
    expect(schichtenAusWelt(w)).toMatchObject({ schichten: [{ id: "A", personIds: ["p1"] }], fenster: { von: MO, bis: MO } });
    expect(auffaelligkeiten(datenAusApp({})).nichtGelesen).toEqual(["Tankbelege", "Wochenplan", "Ist-Zeiten"]);
  });
});
