// ============================================================
//  22.11.2026 · M8 nuit, LOT PAIE n°1012 — LE CMP-PAIE AN/AUS de zeit:lohn_pause_deklariert_1122 (outil de M6,
//  scripts/daten/cmp-paie-nov.mjs, inchangé), SUR UN MONDE INVENTÉ. Aucun montant, aucun nom en sortie.
//  Dix personnes inventées, une semaine de novembre (09.11, du lundi au vendredi ; le plancher Minijob vaut à partir du 09.11)
//  et une semaine de décembre (07.12) aux mêmes Schichten. Borne de la clé (décision M3 dsqm) : 01.12.2026 — novembre est clos.
//   Nacht45  21:00–09:45, Ist ok, pause déclarée 45 (règle 60)       → change
//   Gleich60 21:00–09:45, Ist ok, pause déclarée 60 (= règle)        → ne change pas
//   Tag15    07:00–15:00, Ist ok, pause déclarée 15 (plancher → 30 = règle) → ne change pas
//   Offen    21:00–09:45, Ist « offen », pause 45                    → ne change pas
//   Helfer   21:00–09:45, 200 HELFER, Ist ok, pause 45               → ne change pas
//   Ohne     21:00–09:45, Ist ok sans pause déclarée                 → ne change pas
//   Kaputt   21:00–09:45, Ist ok, pause « x »                        → ne change pas
//   Lang75   21:00–09:45, Ist ok, pause déclarée 75                  → change
//   Plan     21:00–09:45, plan seul (aucun Ist)                      → ne change pas
//   Mini     Minijob, mardi 22:00–06:00 (Ist ok, pause 0 → plancher 30 = règle), dimanche 06:00–16:00 → ne change pas
//  (« change » = en décembre ; en novembre rien ne change)
//  + octobre (semaine du 19.10, mois marqué clos) : Nacht45 et Lang75 avec les mêmes Ist → octobre ne change pas.
//   ① décembre : la clé AN du seul côté « après » → DIFFÉRENT ; 2 lignes MA sur 10 changent (Nacht45, Lang75), et
//      seulement celles-là ; les champs qui diffèrent (noms et signe seuls) et le md5 des lignes ;
//   ①bis novembre (clos) → IDENTIQUE, 0 ligne ; ② octobre clos → IDENTIQUE ;
//   ③ les deux clés ensemble = la clé paie seule ; la clé LNW seule → IDENTIQUE ;
//   ④ témoin : lohn:minijob_baustelle_mindest AN d'un seul côté → DIFFÉRENT ; ⑥ question M3 : ce témoin ne touche
//      QUE la ligne du Minijob ; le plafond Minijob (Grenze, reste à l'AZK) ne vaut qu'à partir de décembre et, là,
//      il retient le surplus du plancher (AZK) ; ⑤ aucune sortie ne porte un nom ni un montant.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { resolve } from "node:path";
import { cmpPaie } from "../../../scripts/daten/cmp-paie-nov.mjs";
import { lnAbgleichVergleich } from "../../modules/lohn/lnAbgleichVergleich.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { eKey } from "../../modules/zeitbefund/adapter.js";

const REPO = resolve(__dirname, "../../..");
const SCHALTER = "zeit:lohn_pause_deklariert_1122";
const LNW_SCHALTER = "zeit:lnw_pause_deklariert_1122";
const N = (s) => `ERF ${s}`;
const LEUTE = [
  { k: "Nacht45", plan: "21:00-09:45", ist: { st: "ok", pause: 45 }, aendert: true },
  { k: "Gleich60", plan: "21:00-09:45", ist: { st: "ok", pause: 60 } },
  { k: "Tag15", plan: "07:00-15:00", ist: { st: "ok", pause: 15 } },
  { k: "Offen", plan: "21:00-09:45", ist: { st: "offen", pause: 45 } },
  { k: "Helfer", plan: "21:00-09:45", ist: { st: "ok", pause: 45 }, funktion: "200 HELFER" },
  { k: "Ohne", plan: "21:00-09:45", ist: { st: "ok" } },
  { k: "Kaputt", plan: "21:00-09:45", ist: { st: "ok", pause: "x" } },
  { k: "Lang75", plan: "21:00-09:45", ist: { st: "ok", pause: 75 }, aendert: true },
  { k: "Plan", plan: "21:00-09:45", ist: null },
  { k: "Mini", plan: "22:00-06:00", ist: { st: "ok", pause: 0 }, vertrag: "geringfuegig_40", tage: ["", "22:00-06:00", "", "", "", "", "06:00-16:00"], istTage: [1] },   // le témoin minijob (gabarit du banc de l'outil) ; pause 0 sur 8 h → plancher 30 = règle
].map((p, i) => ({ ...p, ma: { id: `erf-ma-p${i + 1}`, name: N(p.k), vertrag: p.vertrag || "vollzeit_168" } }));
const NAMEN = LEUTE.flatMap((p) => [p.ma.name, p.ma.id]);

function welt() {
  const K = { "plan:index": [], "state:ist": {} };
  for (const [mo, nurOkt] of [[Date.UTC(2026, 9, 19), true], [Date.UTC(2026, 10, 9), false], [Date.UTC(2026, 11, 7), false]]) {
    const tag = "ERF-" + new Date(mo).toISOString().slice(0, 10);
    K["plan:index"].push(tag);
    const leute = nurOkt ? LEUTE.filter((p) => p.aendert) : LEUTE;
    const blocks = leute.map((p) => {
      const uhr = p.tage || Array.from({ length: 7 }, (_, d) => (d < 5 ? p.plan : ""));
      const b = { titles: Array(7).fill("ERF Musterbaustelle"), days: uhr.map((u) => (u ? { uhrzeit: u, status: "Erfolgreich" } : { uhrzeit: "", status: "" })), pers: [] };
      b.pers = [{ perDay: uhr.map((u) => (u ? { funktion: p.funktion || "100 SI", gemeldet: p.ma.name, abgerechnet: "", auto: "", maId: p.ma.id } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
      return b;
    });
    K["plan:week:" + tag] = { tag, monday: new Date(mo).toISOString(), blocks };
    leute.forEach((p, bi) => { if (p.ist) for (const d of p.istTage || [0, 1, 2, 3, 4]) { const [von, bis] = p.plan.split("-"); K["state:ist"][eKey(tag, bi, d, 0)] = { von, bis, ...p.ist }; } });
  }
  K["app:stammdaten"] = { mitarbeiter: LEUTE.map((p) => p.ma), loehne: Object.fromEntries(LEUTE.map((p) => [p.ma.id, { std: p.vertrag ? 14 : 15 }])) };   // salaire horaire inventé
  K["state:lohnkonfig"] = { nurBestaetigt: false };
  K["state:buero"] = [];
  K["state:monatsabschluss"] = { "2026-10": { monat: "2026-10", status: "abgeschlossen", am: "2026-11-05T10:00:00Z" } };   // octobre marqué clos
  return K;
}
const KARTE = { "lohn:algo_okt_1114": "an" };
const K = welt();
const lire = async (q) => (/app_state/.test(q) ? Object.entries(K).map(([key, value]) => ({ key, value })) : [{ value: KARTE }]);
const lauf = (o) => cmpPaie({ avant: "arbre", apres: "arbre", wurzelAvant: REPO, wurzelApres: REPO, lire, repo: REPO, monde: "banc (inventé)", ...o });
const TEXTE = [];

/** Le NOMBRE de lignes MA qui changent entre deux cartes (en direct, même porte que l'outil) — et lesquelles, pour le banc seul. */
function geaendert(monat, karteB, keys = K) {
  const st = (karte) => { schalterLeserSetzen(() => ({ ...karte })); return lnAbgleichVergleich({ keys, monate: [monat] }).zeilen.filter((z) => z.monat === monat); };
  const a = st(KARTE), b = st(karteB);
  const sig = (z) => JSON.stringify(Object.entries(z).filter(([f]) => f.endsWith("Neu")));
  const bm = new Map(b.map((z) => [z.name, z]));
  const anders = a.filter((z) => sig(bm.get(z.name)) !== sig(z));
  // les NOMS des champs « Neu » qui bougent, et leur signe (+ / −) — aucune valeur
  const felder = [...new Set(anders.flatMap((z) => Object.keys(z).filter((f) => f.endsWith("Neu") && bm.get(z.name)[f] !== z[f]).map((f) => `${f}${bm.get(z.name)[f] > z[f] ? "+" : "−"}`)))].sort();
  return { lignes: a.length, namen: anders.map((z) => z.name).sort(), felder };
}
afterEach(() => schalterLeserSetzen(null));

describe("n°1012 · cmp-paie AN/AUS de zeit:lohn_pause_deklariert_1122 (monde inventé)", () => {
  it("① décembre : DIFFÉRENT ; 2 lignes MA sur 10 changent, exactement celles à pause déclarée ≠ règle", async () => {
    const g = geaendert("2026-12", { ...KARTE, [SCHALTER]: "an" });
    expect(g.lignes).toBe(10);
    expect(g.namen).toEqual(LEUTE.filter((p) => p.aendert).map((p) => p.ma.name).sort());
    const r = await lauf({ monat: "2026-12", apresAn: [SCHALTER] });
    expect(r.a.lignes).toBe(10); expect(r.b.lignes).toBe(10);
    expect(r.v.verdict).toBe("DIFFÉRENT");
    expect(r.text).toMatch(/champs qui diffèrent : .*md5 lignes ≠/);   // les heures de Nacht45 (+) et Lang75 (−) se compensent dans la somme : la ligne, elle, change
    TEXTE.push(r.text, `lignes qui changent : ${g.namen.length} sur ${g.lignes}`);
  }, 600000);
  it("①bis novembre (clos, avant la borne du 01.12.2026) : IDENTIQUE, 0 ligne ne change", async () => {
    const g = geaendert("2026-11", { ...KARTE, [SCHALTER]: "an" });
    expect(g.lignes).toBe(10); expect(g.namen).toEqual([]);
    const r = await lauf({ monat: "2026-11", apresAn: [SCHALTER] });
    expect(r.a.lignes).toBe(10);
    expect(r.v.verdict).toBe("IDENTIQUE"); expect(r.a.md5Lignes).toBe(r.b.md5Lignes);
    TEXTE.push(r.text, `novembre · lignes qui changent : ${g.namen.length} sur ${g.lignes}`);
  }, 600000);
  it("② octobre (mois clos) : IDENTIQUE, 0 ligne ne change", async () => {
    expect(geaendert("2026-10", { ...KARTE, [SCHALTER]: "an" }).namen).toEqual([]);
    const r = await lauf({ monat: "2026-10", apresAn: [SCHALTER] });
    expect(r.a.lignes).toBe(2);
    expect(r.v.verdict).toBe("IDENTIQUE"); TEXTE.push(r.text);
  }, 600000);
  it("③ les deux clés ensemble = la clé paie seule (même md5) ; la clé LNW seule → IDENTIQUE", async () => {
    const beide = await lauf({ monat: "2026-12", apresAn: [SCHALTER, LNW_SCHALTER] });
    const allein = await lauf({ monat: "2026-12", apresAn: [SCHALTER] });
    expect(beide.b.md5Lignes).toBe(allein.b.md5Lignes);
    const lnw = await lauf({ monat: "2026-12", apresAn: [LNW_SCHALTER] });
    expect(lnw.v.verdict).toBe("IDENTIQUE");
    TEXTE.push(beide.text, lnw.text);
  }, 600000);
  it("④ témoin : lohn:minijob_baustelle_mindest AN d'un seul côté → DIFFÉRENT (l'outil voit la carte)", async () => {
    const r = await lauf({ monat: "2026-11", apresAn: ["lohn:minijob_baustelle_mindest"] });
    expect(r.v.verdict).toBe("DIFFÉRENT"); TEXTE.push(r.text);
  }, 600000);
  it("⑥ question M3 : le témoin minijob ne touche QUE la ligne du Minijob ; le plafond Minijob ne vaut qu'à partir de décembre, où il retient le surplus à l'AZK", async () => {
    const MJ = "lohn:minijob_baustelle_mindest";
    const { minijobDeckelGilt } = await import("../../lib/lnOptimierung.js");
    const mini = LEUTE.find((p) => p.k === "Mini").ma;
    expect([minijobDeckelGilt({}, mini, "2026-11"), minijobDeckelGilt({}, mini, "2026-12")]).toEqual([false, true]);   // le plafond (Grenze, reste à l'AZK) : à partir de décembre
    // le monde du cmp (Minijob sous la Grenze) : novembre et décembre → sa ligne seule ; brut et Aufstockung montent, heures et AZK immobiles
    for (const m of ["2026-11", "2026-12"]) {
      const g = geaendert(m, { ...KARTE, [MJ]: "an" });
      expect(g.namen, m).toEqual([mini.name]);
      expect(g.felder, m).toEqual(["aufstockungNeu+", "bruttoNeu+"]);
      TEXTE.push(`minijob ${m} · lignes qui changent : ${g.namen.length} sur ${g.lignes} · champs : ${g.felder.join(" ")}`);
    }
    // un Minijob AU-DESSUS de la Grenze une fois le plancher posé (cinq matins de 4 h par semaine, trois semaines) :
    const UHR = ["06:00-10:00", "06:00-10:00", "06:00-10:00", "06:00-10:00", "06:00-10:00", "", ""];
    const gross = (jahrMonat, mondays) => {
      const W = JSON.parse(JSON.stringify(K)); const idx = LEUTE.findIndex((p) => p.k === "Mini");
      for (const mo of mondays) {
        const tag = "ERF-G-" + new Date(mo).toISOString().slice(0, 10); W["plan:index"].push(tag);
        W["plan:week:" + tag] = { tag, monday: new Date(mo).toISOString(), blocks: [{ titles: Array(7).fill("ERF Musterbaustelle"), days: UHR.map((u) => (u ? { uhrzeit: u, status: "Erfolgreich" } : { uhrzeit: "", status: "" })), pers: [{ perDay: UHR.map((u) => (u ? { funktion: "100 SI", gemeldet: mini.name, abgerechnet: "", auto: "", maId: mini.id } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }] }] };
      }
      expect(idx).toBeGreaterThan(-1);
      return geaendert(jahrMonat, { ...KARTE, [MJ]: "an" }, W);
    };
    const nov = gross("2026-11", [Date.UTC(2026, 10, 16), Date.UTC(2026, 10, 23)]);
    expect(nov.namen).toEqual([mini.name]); expect(nov.felder).toEqual(["aufstockungNeu+", "bruttoNeu+"]);   // novembre : pas de plafond, l'AZK ne bouge pas
    const dez = gross("2026-12", [Date.UTC(2026, 11, 14), Date.UTC(2026, 11, 21)]);
    expect(dez.namen).toEqual([mini.name]); expect(dez.felder).toEqual(["aufstockungNeu+", "azkNeu−", "bruttoNeu+"]);   // décembre : le plafond retient le surplus → l'AZK bouge (sa ligne seule)
    TEXTE.push(`minijob au-dessus de la Grenze · novembre : ${nov.namen.length} ligne · ${nov.felder.join(" ")} · décembre : ${dez.namen.length} ligne · ${dez.felder.join(" ")}`);
  }, 600000);
  it("⑤ aucune sortie ne porte un nom, un maId ni un montant", () => {
    expect(TEXTE.length).toBeGreaterThanOrEqual(9);
    if (process.env.CMP_ZEIGEN) process.stdout.write("\n" + TEXTE.join("\n---\n") + "\n");
    for (const t of TEXTE) {
      for (const n of NAMEN) expect(t.includes(n), n).toBe(false);
      expect(t).not.toMatch(/erf-ma-/); expect(t).not.toMatch(/\d+,\d{2}/); expect(t).not.toMatch(/€/);
    }
  });
});
