import { describe, expect, it } from "vitest";
import { ausgangAm, lageAm, LN_TAGE } from "../fakten.js";
import { horizonteAb, prognoseFenster, prognoseTafel, verlustZeilen, vergleichBauen, MIN_FAELLE } from "../modell.js";
import { bilanz, geschlosseneWochen, gueteLauf, wocheNachspielen } from "../rueckblick.js";
import { hausModell } from "../haus.js";
import { kartenPlan } from "../karte.js";
import { versprechenAus, versprechenModell } from "../promise.js";
import { bedarfAus, bedarfKurz, bedarfModell } from "../bedarf.js";
import { postenVon } from "../../hand/index.js";
import { rueckModell } from "../rueckhaus.js";
import { VILLE_PROGNOSE_SCHALTER, villePrognoseAn } from "../schalter.js";
import * as los from "../../compte4/lots/ville-prognose.js";
import * as pied from "../../../pied1221/villePrognose.js";
import { vertragFehler } from "../../../../lesen/innen/modell1222/_vertrag.js";
import { berlinMinuten, isoWoche, plusTage } from "../../../../../v2/kern/zeit.js";

const GELESEN = { plan: true, antworten: true, versand: true, durch: true, ln: true, antraege: true }, M = (iso, u) => berlinMinuten(iso, u);
/** Une Schicht inventée de 7,5 h. ja/nein = réponse, en minutes avant le début. */
function S(iso, nr, { ja = null, nein = null, frage = 10000, gemacht = true, lnTage = 2, leer = false, krank = null, bau = "Übung A" } = {}) {
  const beginn = M(iso, "06:00"), ende = M(iso, "14:00");
  return { id: `${iso}|${nr}`, montag: isoWoche(iso).montag, tag: iso, baustelle: bau, funktion: "100 SI", beginn, ende, minuten: 450, leer, undatiert: false, fragen: frage == null ? [] : [beginn - frage],
    antworten: [...(ja == null ? [] : [{ ts: beginn - ja, st: "bestaetigt" }]), ...(nein == null ? [] : [{ ts: beginn - nein, st: "abgelehnt" }])].sort((a, b) => a.ts - b.ts), ausfall: krank == null ? [] : [beginn - krank],
    durch: gemacht == null ? null : { ts: ende + 60, ja: gemacht, nein: !gemacht }, ohneZeit: false, ln: lnTage == null ? null : { da: ende + 600, gut: ende + lnTage * 1440, abgelehnt: null } };
}
const welt = (schichten) => ({ schichten: schichten.sort((a, b) => a.beginn - b.beginn), undatiert: 0, gelesen: GELESEN, wochen: { von: schichten[0].montag, bis: plusTage(schichten.at(-1).montag, 6), anzahl: 1 } });
const JETZT = M("2026-12-22", "05:40");
/** Dix semaines, du lundi au vendredi : 3 zugesagt et faites, 1 qui se tait (perdue une fois sur deux). */
function verlauf(wochen = 10) {
  const l = [];
  for (let w = wochen; w >= 0; w -= 1) for (let d = 0; d < 5; d += 1) {
    const iso = plusTage("2026-12-21", d - 7 * w), zukunft = iso >= "2026-12-22";
    for (let i = 0; i < 3; i += 1) l.push(S(iso, i, { ja: 9000, ...(zukunft ? { gemacht: null, lnTage: null } : {}) }));
    const weg = (w + d) % 2 === 0; l.push(S(iso, 3, { ja: weg || zukunft ? null : 300, gemacht: weg || zukunft ? null : true, lnTage: weg || zukunft ? null : 2, bau: "Übung B" }));
  }
  return welt(l);
}

describe("les faits datés", () => {
  it("l'état ne regarde que ce qui était reçu à cet instant", () => {
    const s = S("2026-12-15", 1, { ja: 3000, nein: 1000 });
    expect([20000, 5000, 2000, 500].map((x) => lageAm(s, s.beginn - x))).toEqual(["ungefragt", "still", "zugesagt", "abgesagt"]);
    const k = S("2026-12-15", 2, { ja: 3000, krank: 600 }); expect(lageAm(k, k.beginn - 700)).toBe("zugesagt"); expect(lageAm(k, k.beginn - 500)).toBe("ausfall");
  });
  it("une issue inconnue à T reste inconnue ; après, elle est jugée une seule fois", () => {
    const s = S("2026-12-01", 1, { ja: 3000, lnTage: 3 });
    expect(ausgangAm(s, s.beginn - 1, GELESEN)).toBe(null); expect(ausgangAm(s, s.ende + 1440, GELESEN)).toBe("gemacht"); expect(ausgangAm(s, s.ende + 30, GELESEN)).toBe(null); expect(ausgangAm(s, s.ende + 3 * 1440, GELESEN)).toBe("ok");
    const spaet = S("2026-12-01", 1, { ja: 3000, lnTage: LN_TAGE + 1 }); expect(ausgangAm(spaet, JETZT, GELESEN)).toBe(5);
    expect(ausgangAm(S("2026-12-01", 1, { nein: 100, gemacht: null, lnTage: null }), JETZT, GELESEN)).toBe(3);
    expect(ausgangAm(S("2026-12-01", 1, { leer: true, gemacht: null, lnTage: null }), JETZT, GELESEN)).toBe(2);
    expect(ausgangAm(S("2026-12-01", 1, { ja: 100, gemacht: false, lnTage: null }), JETZT, GELESEN)).toBe(4);
  });
  it("une Zusage tardive n'est pas une perte quand le travail est prouvé", () => { expect(ausgangAm(S("2026-12-01", 1, { gemacht: true }), JETZT, GELESEN)).toBe("ok"); });
  it("le LN du chantier ne prouve pas le poste de celui qui a refusé, n'a pas répondu ou n'est pas venu", () => {
    const o = { gemacht: null, lnTage: 2 };
    expect(ausgangAm(S("2026-12-01", 1, { ...o, nein: 300 }), JETZT, GELESEN)).toBe(3); expect(ausgangAm(S("2026-12-01", 2, o), JETZT, GELESEN)).toBe(3);
    expect(ausgangAm(S("2026-12-01", 3, { ja: 3000, gemacht: false, lnTage: 2 }), JETZT, GELESEN)).toBe(4); expect(ausgangAm(S("2026-12-01", 4, { ...o, ja: 3000 }), JETZT, GELESEN)).toBe("ok");
    expect(lageAm(S("2026-12-01", 5, o), JETZT)).toBe("ohne_meldung");
  });
  it("sans les Zusagen lues, rien n'est jugé", () => { expect(ausgangAm(S("2026-12-01", 1, { ja: 1 }), JETZT, { ...GELESEN, antworten: false })).toBe(null); });
});

describe("la prévision", () => {
  it("sept horizons, avec leur date de fin ; sans plan après la semaine, c'est dit", () => {
    const h = horizonteAb(JETZT, "2026-12-27"); expect(h.map((x) => x.key)).toEqual(["stunde", "heute", "woche", "wochen", "monat", "30t", "90t"]);
    expect(h[2].text).toBe("bis 27.12.2026"); expect(h[3].text).toBe("kein Plan nach dieser Woche"); expect(h[5].bisTag).toBe("2027-01-21"); expect(h[4].text).toBe("bis 31.12.2026, Plan gelesen bis 27.12.2026");
    expect(horizonteAb(JETZT, "2027-01-10")[3].text).toBe("28.12.2026 bis 10.01.2027");
  });
  it("la part perdue des Schichten dans le même état, aussi longtemps avant", () => {
    const L = verlauf(), F = prognoseFenster(L, JETZT, { bis: M("2026-12-28", "00:00") }), still = F.faelle.find((f) => f.lage === "still" && f.s.tag === "2026-12-23");
    expect(still.n).toBeGreaterThanOrEqual(MIN_FAELLE); expect(still.risiko).toBeGreaterThan(0.4); expect(still.risiko).toBeLessThan(0.65);
    expect(F.faelle.filter((f) => f.lage === "zugesagt").every((f) => f.risiko === 0)).toBe(true);
    expect(F.faelle.find((f) => f.lage === "still" && f.s.tag === "2026-12-22").risiko).toBe(1);   // 20 minutes avant : ceux qui se taisaient encore ne sont jamais venus
    expect(F.stationen[3].wert).toBeGreaterThan(0); expect(F.stationen[3].sichtbar).toBe(4 * 450);
  });
  it("trop peu de cas : aucune estimation, les minutes sont dites sans comparaison", () => {
    const L = verlauf(0), F = prognoseFenster(L, JETZT, { bis: M("2026-12-28", "00:00") });
    expect(F.stationen[3].wert).toBe(null); expect(F.stationen[3].ungewiss).toBe(4 * 450); expect(F.faelle.every((f) => f.risiko == null)).toBe(true);
  });
  it("un poste vide n'a jamais de comparaison, même avec un long passé", () => {
    const l = verlauf().schichten; for (let i = 0; i < 9; i += 1) l.push(S(plusTage("2026-12-10", -i * 7), 9, { leer: true, gemacht: null, lnTage: null })); l.push(S("2026-12-23", 9, { leer: true, gemacht: null, lnTage: null }));
    const f = prognoseFenster(welt(l), JETZT, { bis: M("2026-12-28", "00:00") }).faelle.find((x) => x.lage === "leer"); expect(f.risiko).toBe(null); expect(f.station).toBe(2);
  });
  it("les cas comparables viennent seulement de ce qui était jugé à T", () => { const L = verlauf(); expect(vergleichBauen(L, M("2026-10-14", "05:40")).anzahl).toBeLessThan(vergleichBauen(L, JETZT).anzahl); });
  it("la chaîne perd à chaque station : un trou reste un trou, jamais 0", () => {
    const z = verlustZeilen([{ montag: "2026-12-07", glied: 1, stunden: 100 }, { montag: "2026-12-07", glied: 2, stunden: 90 }, { montag: "2026-12-07", glied: 3, stunden: null }]);
    expect(z.find((x) => x.glied === 2).stunden).toBe(10); expect(z.find((x) => x.glied === 3).stunden).toBe(null); expect(z.find((x) => x.glied === 4).stunden).toBe(null);
  });
  it("le tableau : sept stations par horizon, chaque absence a sa raison, chaque horizon ses hypothèses", () => {
    const hist = []; for (let w = 1; w <= 12; w += 1) for (let g = 1; g <= 7; g += 1) hist.push({ montag: plusTage("2026-12-21", -7 * w), glied: g, stunden: 200 - 5 * g });
    const t = prognoseTafel(verlauf(), { T: JETZT, historie: hist });
    expect(t.horizonte).toHaveLength(7); for (const h of t.horizonte) { expect(h.stationen).toHaveLength(7); expect(h.annahmen.length).toBeGreaterThan(1); for (const s of h.stationen) if (s.wert == null) expect(s.grund).toBeTruthy(); }
    expect(t.horizonte[5].stationen[4].wert).toBe(4 * 5 * 60); expect(t.horizonte[0].stationen[5].wert).toBe(null); expect(t.standText).toBe("22.12.2026, 05:40 Uhr");
  });
});

describe("la semaine passée rejouée", () => {
  it("changer ce qui est arrivé APRÈS la décision ne change pas la prévision", () => {
    const L = verlauf(), mo = "2026-12-07", T = M(mo, "05:40"), a = wocheNachspielen(L, mo, JETZT);
    const anders = { ...L, schichten: L.schichten.map((s) => ({ ...s, antworten: s.antworten.filter((x) => x.ts <= T), ausfall: s.ausfall.filter((x) => x <= T), durch: s.durch && s.durch.ts > T ? null : s.durch, ln: s.ln && s.ln.da > T ? null : s.ln && { ...s.ln, gut: s.ln.gut > T ? null : s.ln.gut } })) };
    const b = wocheNachspielen(anders, mo, JETZT), kern = (r) => r.zeilen.map((z) => [z.s.id, z.lage, z.risiko, z.prognose]);
    expect(kern(b)).toEqual(kern(a)); expect(a.zeilen.map((z) => z.ausgang)).not.toEqual(b.zeilen.map((z) => z.ausgang));
  });
  it("chaque Schicht a un seul jugement ; les minutes prévues et réelles se comparent", () => {
    const L = verlauf(), B = bilanz(L, geschlosseneWochen(L, JETZT).slice(0, 4), JETZT), g = B.gesamt;
    expect(g.treffer + g.fehlalarm + g.uebersehen + g.offen + g.ohne + B.wochen.flatMap((w) => w.zeilen).filter((z) => z.urteil === "ruhig").length).toBe(g.faelle);
    expect(g.treffer).toBeGreaterThan(0); expect(g.fehlalarm).toBeGreaterThan(0); expect(g.ist).toBe(g.treffer * 450 + g.uebersehenMinuten); expect(g.fehler).toBe(g.ist - g.prognose);
    expect(B.jeBaustelle.map((x) => x.name).sort()).toEqual(["Übung A", "Übung B"]); expect(B.jeBaustelle.reduce((a, x) => a + x.faelle, 0)).toBe(g.faelle); expect(B.antwort.medianMinuten).toBe(1000);
  });
  it("l'erreur mesurée par horizon porte son nombre de fenêtres", () => {
    const lauf = gueteLauf(verlauf(), JETZT); let x; do x = lauf.next(); while (!x.done);
    expect(x.value.woche[3].geprueft).toBeGreaterThanOrEqual(4); expect(x.value.heute[3].fehler).toBeGreaterThanOrEqual(0); expect(x.value.woche[3].groesster).toBeGreaterThanOrEqual(x.value.woche[3].fehler);
  });
});

describe("la carte et le bâtiment", () => {
  const tafel = () => prognoseTafel(verlauf(), { T: JETZT, historie: [], weeks: {}, projekte: [] });
  it("chaque horizon donne un bâtiment conforme, sans prévision déguisée en fait", () => {
    const T = tafel();
    for (const h of T.horizonte) { const m = hausModell(T, h.key); expect(vertragFehler(m), h.key).toEqual([]); expect(m.achse.stufen).toHaveLength(7); expect(m.objekte.some((o) => o.zustand === "blockiert")).toBe(false);
      for (const o of m.objekte.filter((x) => x.art === "pruefung")) expect(o.fragen.map((f) => f.frage)).toEqual(expect.arrayContaining(["Wie sicher ist das?", "Worauf beruht es?", "Wann gerechnet?"])); }
  });
  it("un profil sans l'écran lit qui le fait, sans bouton mort", () => {
    const m = hausModell(tafel(), "woche", { darf: () => false }); expect(m.objekte.flatMap((o) => o.gesten).every((g) => g.ziel === null && g.wer)).toBe(true);
  });
  it("sur la carte : une pastille par gare à risque, une seule gare principale, « ≈ » ou « offen »", () => {
    const T = tafel(), h = T.horizonte.find((x) => x.key === "woche"), p = kartenPlan(h);
    expect(p.marken.length).toBeGreaterThan(0); expect(p.marken.every((x) => /^≈ | offen$/.test(x.text))).toBe(true); expect(p.marken.filter((x) => x.haupt).length).toBeLessThanOrEqual(1);
    expect(p.weg[0][0]).toBe("org.voraus"); expect(p.weg[0][1]).toBe(`g${h.haupt}`);
  });
});
describe("prévu contre arrivé (AU-9.3)", () => {
  it("une perte sans estimation possible est dite à côté du total ; ensemble, toutes les minutes perdues y sont", () => {
    const L = verlauf(); for (const iso of ["2026-12-08", "2026-12-15"]) L.schichten.push(S(iso, 9, { nein: 11000, frage: 20000, gemacht: null, lnTage: null, bau: "Übung C" })); L.schichten.sort((a, b) => a.beginn - b.beginn);
    const b = bilanz(L, geschlosseneWochen(L, JETZT).slice(0, 2), JETZT), c = b.jeBaustelle.find((g) => g.name === "Übung C"); expect(c).toMatchObject({ ist: null, istOhne: 900, verglichen: 0 });
    expect(b.gesamt.ist + b.gesamt.istOhne).toBe(b.wochen.flatMap((w) => w.zeilen).filter((z) => typeof z.ausgang === "number").reduce((a, z) => a + z.s.minuten, 0));
    expect(JSON.stringify(rueckModell(b).modell)).toMatch(/Dazu 15 Std\. verloren, für die es keine Schätzung gab/);
  });
  it("la plus ancienne semaine lue n'est jamais jugée : les LN d'avant elle manquent", () => {
    const L = verlauf(4), W = geschlosseneWochen(L, JETZT); expect(W).not.toContain(L.wochen.von); expect(W.at(-1)).toBe(plusTage(L.wochen.von, 7)); expect(W).toHaveLength(3);
  });
  const B = () => { const L = verlauf(); return bilanz(L, geschlosseneWochen(L, JETZT).slice(0, 8), JETZT); };
  it("par Baustelle et par motif : les pièces reprennent toutes les minutes et tous les cas", () => {
    const b = B();
    for (const nach of ["baustelle", "grund"]) { const r = rueckModell(b, { nach }); expect(vertragFehler(r.modell)).toEqual([]); expect(r.modell.achse.stufen.length).toBeGreaterThan(1);
      const l = nach === "baustelle" ? b.jeBaustelle : b.jeGrund; for (const k of ["prognose", "ist", "faelle", "fehlalarm", "uebersehen", "treffer"]) expect(l.reduce((a, g) => a + (g[k] || 0), 0), k).toBe(b.gesamt[k]); }
  });
  it("une semaine choisie ne montre qu'elle ; constat, cause et euro restent séparés", () => {
    const b = B(), w = b.wochen[2], r = rueckModell(b, { woche: w.montag }); expect(r.summe).toMatchObject({ prognose: w.prognose, ist: w.ist, faelle: w.faelle });
    const v = r.modell.objekte.find((o) => o.art === "pruefung"); expect(v.fragen.at(-1).antwort.join(" ")).toMatch(/Ursache nicht.*Euro/); expect(JSON.stringify(r.modell)).not.toMatch(/€|Lohn|noch offen/); expect(Object.keys(r.modell.worte).sort()).toEqual(["blockiert", "offen", "ohne", "ok"]);
  });
});
describe("versprochen und gehalten (AU-1.6)", () => {
  const T = M("2026-12-22", "05:40"), welt2 = () => ({ schichten: [["A|0|0|0", {}], ["A|0|0|1", {}], ["A|0|1|0", { nein: 300, gemacht: null, lnTage: null }], ["A|0|1|1", {}], ["A|0|2|0", { ja: null, gemacht: null, lnTage: null }]].map(([id, o], i) => ({ ...S(i < 4 ? "2026-12-14" : "2026-12-23", i, { ja: 5000, ...o }), id })), gelesen: GELESEN });
  const e = (id, posten, stunden, mehr = {}) => ({ id, ref: id, ts: "2026-12-11T08:00:00Z", aktion: "szenario_uebernommen", nachher: "ganz", details: { titel: "Ausfall", ...(stunden == null ? null : { erwartetStunden: stunden }), schritte: [{ art: "plan.besetzen", stand: "erledigt", ...(posten ? { posten } : null) }] }, ...mehr });
  it("jugée seulement après la Schicht, sur la Schicht touchée ; calculé de tête", () => {
    const v = versprechenAus([e("a", "A|0|0|1", 15), e("b", "A|0|1|0", 15), e("c", "A|0|1|0", 7.5), e("d", "A|0|2|0", 7.5), e("f", null, 7.5), e("g", "A|0|0|0", null)], welt2(), T), u = Object.fromEntries(v.faelle.map((f) => [f.id, f]));
    expect(Object.fromEntries(Object.entries(u).map(([k, f]) => [k, f.urteil]))).toEqual({ a: "gehalten", b: "teilweise", c: "nicht", d: "offen", f: "ohne", g: "ohne" });
    expect(u.b).toMatchObject({ versprochen: 900, verloren: 450, geliefert: 450 }); expect(u.c.geliefert).toBe(0); expect(u.d.verloren).toBe(0); expect(u.d.geliefert).toBe(null);
    const m = versprechenModell(v); expect(vertragFehler(m)).toEqual([]); expect(m.antwort).toBe("1 von 3 Versprechen gehalten"); expect(JSON.stringify(m)).not.toMatch(/€/);
  });
  it("zurückgenommen zählt nicht ; journal pas lu → null ; la règle est proposée dès le premier cas (ordre du 24.12)", () => {
    expect(versprechenAus(null, welt2(), T)).toBe(null);
    const weg = versprechenAus([e("a", "A|0|0|0", 15), { ...e("z", null, null), ref: "a", aktion: "szenario_zurueckgenommen", nachher: "zurueck" }], welt2(), T); expect(weg).toMatchObject({ faelle: [], zurueck: 1 });
    const n = (k) => versprechenAus(Array.from({ length: k }, (_, i) => e(`x${i}`, "A|0|1|0", 15)), welt2(), T).lehren[0];
    expect(n(1).vorschlag).toMatch(/nur mit 50 von 100 .* Ändern muss das ein Mensch/); expect(n(1).satz).toMatch(/aus 1 Fall\./);
    expect(n(5).vorschlag).toMatch(/nur mit 50 von 100 .* Ändern muss das ein Mensch/);
  });
  it("la main note la case du plan, jamais une personne", () => {
    expect(postenVon({ art: "plan.besetzen", aktion: { werte: { weekTag: "21.12-27.12.26", block: 0, tag: 2, pi: 1, name: "Erfunden" } } })).toBe("21.12-27.12.26|0|2|1");
    expect(postenVon({ art: "ln.anfordern", aktion: { werte: { weekTag: "x", block: 0 } } })).toBe(null); expect(postenVon({ art: "plan.besetzen", aktion: { werte: {} } })).toBe(null);
  });
});
describe("was gebraucht wird (H4)", () => {
  it("chaque chose apparaît à partir de l'horizon qui contient sa date ; la date reste un fait", () => {
    const x = (id, tage, extra = {}) => ({ id, titel: `Sache ${id}`, da: tage == null || tage <= 0, tage, fristText: tage == null ? null : plusTage("2026-12-22", tage), wann: tage == null ? null : `in ${tage} Tagen`, platz: { id: "bedingung:unterkunft", key: "unterkunft" }, verantwortlich: ["Unterkunft"], quelle: "Kompass", stunden: null, schirm: null, ...extra });
    const st = { gelesen: true, da: [x("a", null)], voraus: [x("b", 3), x("c", 40)], plaetze: [] }, H = horizonteAb(JETZT, "2027-01-03"), n = Object.fromEntries(H.map((h) => [h.key, bedarfAus(st, h, "2026-12-22").je.reduce((a, r) => a + r.liste.length, 0)]));
    expect(n).toEqual({ stunde: 1, heute: 1, woche: 2, wochen: 2, monat: 2, "30t": 2, "90t": 3 });
    const m = bedarfModell(bedarfAus(st, H[2], "2026-12-22"), H[2]); expect(vertragFehler(m)).toEqual([]); expect(m.start).toBe("unterkunft"); expect(JSON.stringify(m)).toMatch(/gelesen, nicht geschätzt/); expect(bedarfKurz(bedarfAus(st, H[2], "2026-12-22"))).toEqual({ zahl: 2, text: "Unterkunft 2" });
    expect(bedarfAus(null, H[0], "2026-12-22")).toMatchObject({ gelesen: false });
  });
});
describe("la clé", () => {
  it("absente ou autre valeur : ni bouton ni maison ; seulement « an »", () => {
    expect(villePrognoseAn(() => false)).toBe(false); expect(villePrognoseAn(() => { throw new Error("x"); })).toBe(false); expect(villePrognoseAn((k) => k === VILLE_PROGNOSE_SCHALTER)).toBe(true);
    expect(los.an()).toBe(false); expect(pied.an()).toBe(false); expect(pied.passt("org.voraus")).toEqual({}); expect(pied.passt("rk.stoerung")).toBe(null);
  });
});
