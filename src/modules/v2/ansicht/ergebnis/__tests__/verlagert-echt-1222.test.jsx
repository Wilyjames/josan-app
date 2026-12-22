// C2-KONZEPT-RESTE P7 (concept 1.3) — « verbessert oder nur verlagert », sur les vraies Schichten et les décisions exécutées. Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { schichtenLesen } from "../../../../projektierung/wochenplan.js";
import { dayDate, isoDay } from "../../../../../lib/dates.js";
import { verlagertZeilen } from "../../../../../lib/v2Verlagert1222.js";
import { plusTage } from "../../../kern/zeit.js";
import { verlagertEcht, V2_VERLAGERT_ECHT } from "../verlagertEcht1222.js";
import { VerlagertBild, verlagertDazu } from "../VerlagertKarte1222.jsx";
import { V2Ergebniskontrolle } from "../V2Ergebniskontrolle.jsx";
import { V2_ERGEBNIS_KLARTEXT, V2_NACHTABFAHRT_ECHT } from "../schalter.js";

afterEach(() => schalterLeserSetzen(null));
const HEUTE = "2026-12-22", ENDE = "2026-12-21";   // lundi de cette semaine
const montage = Array.from({ length: 8 }, (_, i) => plusTage(ENDE, -7 * (8 - i)));
const kasten = (titel, status, leute, uhr = "22:00-06:00") => ({ titles: Array(7).fill(titel), days: Array.from({ length: 7 }, (_, d) => (d ? {} : { uhrzeit: uhr, kunde: "K", status })),
  pers: leute.map((g) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d ? {} : { funktion: "SAKRA", gemeldet: g })) })) });
/** plan : { index de semaine: [kasten…] } */
const wochen = (plan) => montage.map((m, i) => ({ tag: `W${i}`, monday: m, blocks: plan[i] || [] }));
const lies = (w) => verlagertZeilen(w, { schichtenLesen, tagIso: (m) => isoDay(dayDate(m, 0)) });
const dossier = (objekt, am, x = {}) => ({ id: "ent-1", objekt, auftrag: { status: "ausgefuehrt", ausgefuehrt_am: `${am}T09:00:00Z`, ...x } });
const AN = ["Anna Eins", "Ben Zwei"];
const vorher = { 0: [kasten("Nord", "Problem", AN)], 1: [kasten("Nord", "Problem", AN), kasten("Ost", "Storniert", AN)], 2: [kasten("Nord", "", ["Anna Eins", ""])] };
const D = [dossier("Baustelle Nord, zweiter Mann", montage[1])];

describe("le jugement", () => {
  it("la lecture : durée par-dessus minuit, places occupées et vides, aucun nom de personne", () => {
    const z = lies(wochen(vorher));
    expect(z.wochen).toEqual(montage);
    expect(z.schichten[0]).toMatchObject({ baustelle: "Nord", status: "Problem", minuten: 480, besetzt: 2, offen: 0 });
    expect(z.schichten.find((s) => s.id === "W2|0|0")).toMatchObject({ besetzt: 1, offen: 1 });
    expect(JSON.stringify(z)).not.toMatch(/Anna|Ben/);
    expect(verlagertZeilen(null, {})).toBe(null);
  });
  it("amélioré : 3 problèmes à Nord avant, 1 après, rien ailleurs", () => {
    const g = verlagertEcht({ zeilen: lies(wochen({ ...vorher, 5: [kasten("Nord", "", ["Anna Eins", ""])] })), dossiers: D, heute: HEUTE });
    expect(g.urteil).toBe("verbessert"); expect(g.gemessen).toBe(true);
    expect(g.zeilen).toContain("Problem-Schichten: 3 vorher, 1 nachher");
    expect(g.zeilen).toContain("In Std.: 32 Std. weniger an den behandelten Stellen, 0 Std. mehr an anderen");   // 16 + 16 + 8 − 8
    expect(g.zeitraum).toBe("26.10.2026 – 22.11.2026 gegen 23.11.2026 – 20.12.2026");
  });
  it("seulement déplacé : Nord va mieux, Süd se dégrade d'autant", () => {
    const s = kasten("Süd", "Ausfallschicht bezahlt", AN);
    expect(verlagertEcht({ zeilen: lies(wochen({ ...vorher, 5: [s], 6: [s], 7: [s] })), dossiers: D, heute: HEUTE }).urteil).toBe("nur_verlagert");
  });
  it("jamais un jugement sans base : semaine manquante, plan ou dossiers non lus, aucune décision exécutée, annulée, hors période, sans Baustelle", () => {
    const z = lies(wochen(vorher));
    const f = (o) => verlagertEcht({ zeilen: z, dossiers: D, heute: HEUTE, ...o });
    expect(f({ zeilen: null }).zeilen).toEqual(["Wochenplan nicht gelesen"]);
    expect(f({ zeilen: lies(wochen(vorher).slice(1)) }).zeilen).toEqual(["Nicht gemessen: 1 von 8 Wochen nicht gelesen"]);
    expect(f({ dossiers: null }).zeilen[1]).toMatch(/^Entscheidungen nicht gelesen/);
    for (const d of [[], [dossier("Nord", montage[1], { rueckgaengig_am: "x" })], [dossier("Nord", montage[6])], [dossier("Nord", montage[1], { status: "fehler" })]]) expect(f({ dossiers: d }).zeilen[1]).toMatch(/^Keine ausgeführte Entscheidung/);
    expect(f({ dossiers: [dossier("Unbekannt", montage[1])] }).zeilen[1]).toMatch(/keiner Baustelle sicher zugeordnet/);
    expect(f({ dossiers: [dossier("schicht:W0|0|0", montage[1])] }).gemessen).toBe(true);
  });
});

describe("l'écran", () => {
  const BASIS = { "concept:v2_echte_daten_1217": "an", "concept:v2_ergebnis_echt_1219": "an" };
  const bild = (k, anfang = { dossiers: null }) => { schalterLeserSetzen(() => ({ ...BASIS, ...k })); return r(h(V2Ergebniskontrolle, { anfang })); };
  it("AUS : même HTML, carte absente ; AN sans plan lu : « Nicht gemessen », dit pourquoi", () => {
    const vor = bild({});
    for (const v of ["aus", "AN", true]) expect(bild({ [V2_VERLAGERT_ECHT]: v, [V2_ERGEBNIS_KLARTEXT]: v })).toBe(vor);
    expect(verlagertDazu(null)).toBe(null);
    const t = bild({ [V2_VERLAGERT_ECHT]: "an" });
    expect(t).toContain('data-block="verlagert"'); expect(t).toContain("Wochenplan nicht gelesen");
  });
  it("la carte : le mot, les nombres, la limite", () => {
    const t = r(h(VerlagertBild, { r: verlagertEcht({ zeilen: lies(wochen(vorher)), dossiers: D, heute: HEUTE }) }));
    for (const x of ["Verbessert", "Problem-Schichten: 3 vorher, 0 nachher", "kein Beleg für eine Wirkung"]) expect(t).toContain(x);
    expect(t).not.toMatch(/<select|\dpx|€|\d{4}-\d{2}-\d{2}/);
  });
  it("Klartext : plus de nom de fichier dans la ligne Methode", () => {
    const kette = Array.from({ length: 6 }, (_, i) => [1, 2, 3].map((glied) => ({ montag: montage[i], glied, stunden: 100 - i * glied }))).flat();
    const alt = bild({}, { dossiers: null, kette }), neu = bild({ [V2_ERGEBNIS_KLARTEXT]: "an" }, { dossiers: null, kette });
    expect(alt).toContain("regeln.js"); expect(neu).not.toMatch(/regeln\.js|q6-wirkung|v2-wochen/); expect(neu).toContain("gleiche Kalenderwochen");
  });
  it("Nachtabfahrten : le nombre de trajets écartés par raison", () => {
    const f = (id) => ({ id, datum: "2026-12-01", abfahrtZeit: "20:30", abfahrtTageVorher: 0, ts: "2026-11-20T09:00:00Z", status: "Bestätigt", fahrzeugArt: "dienst", startQuelle: "unterkunft" });
    const t = bild({ [V2_NACHTABFAHRT_ECHT]: "an" }, { dossiers: null, nacht: { fahrten: [f("a"), f("b"), f("c")], ereignisse: [] } });
    expect(t).toContain("Nicht gezählt: 3 ohne Daten");
  });
});
