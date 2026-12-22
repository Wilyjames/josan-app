// M.7 (22.12.2026) — le jumeau économique dans la ville : porte, droit, lecture, modèle, simulation, écran, fiche. Données inventées, portes témoins.
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { demoData } from "../../../../lib/demoData.js";
import { buildGeld, normFin } from "../../../../lib/geld.js";
import { firmenErgebnisse } from "../../../statistik/firmenkosten.js";
import { baustellenKostenLesen, jahresSumme } from "../../../statistik/baustellenKosten1222.js";
import { agregatVon } from "../../../statistik/lohnkosten.js";
import { WIRTSCHAFT_SCHALTER, wirtschaftAn, wirtschaftAnlegen, wirtschaftOrt, wirtschaftProps } from "../wirtschaft1222.js";
import { wirtschaftBild, kartenFuerBaustelle, wirtschaftSimulation } from "../wirtschaftModell1222.js";
import { wirtschaftLesen, wirtschaftGemerkt, _wirtschaftVergessen } from "../wirtschaftLesen1222.js";
import { betragFuer, betraegeSicht } from "../wirtschaftGeld1222.js";
import { wirtschaftAuszug } from "../innenW3Auszug1222.js";
import { piedFuer, piedsZusammen } from "../innenPied1221.js";
import { Wirtschaft, Karte, WIRTSCHAFT_CSS } from "../Wirtschaft1222.jsx";
import { bildProbe, EIN, zeile } from "./_wirtschaftSzene1222.js";

const W = new URL("../../../../../", import.meta.url).pathname, datei = (p) => readFileSync(W + p, "utf8"), H = "src/modules/planspiel1215/host/";
const karte = (b, id) => [...(b.projekte || []), ...b.ohneProjekt].find((k) => k.id === id);
const text = (h) => h.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("la porte", () => {
  it("strictement « an » ; AUS ou illisible : PL_APP reste tel quel, aucun pied", () => {
    expect(WIRTSCHAFT_SCHALTER).toBe("planspiel:wirtschaft_1222");
    expect([true, 1, "an", "ein", null].map((v) => wirtschaftAn(() => v))).toEqual([true, false, false, false, false]);
    expect(wirtschaftAn(() => { throw new Error("Karte"); })).toBe(false);
    const app = { a: 1 }; expect(wirtschaftAnlegen(app)).toBe(app); expect("wirtschaft" in app).toBe(false);
    wirtschaftAnlegen(app, { an: () => true }); expect(Object.keys(app)).toEqual(["a"]); expect(typeof app.wirtschaft.montieren).toBe("function");
    for (const id of ["g6", "g7", "bau.probe"]) expect(piedFuer(id, { an: () => false }), id).toBe(null);
  });
  it("les lieux : Finanzen, Projekte, une Baustelle ; pas les autres", () => {
    expect(["g6", "g7", "mod.finanzen", "g1", "lv", "mod.projekte"].map((i) => (wirtschaftOrt(i) || {}).ort)).toEqual(["finanzen", "finanzen", "finanzen", "projekte", "projekte", "projekte"]);
    expect(wirtschaftOrt("bau.probe")).toEqual({ ort: "baustelle", id: "bau.probe" });
    for (const id of ["bau.ohne-name", "abl.x", "g3", "verh.periode_prognose", "", null, undefined]) expect(wirtschaftOrt(id), String(id)).toBe(null);
    expect(wirtschaftProps({ _profil: "chefin", _heute: "2026-12-22" }, { ort: "finanzen", id: "g7" })).toEqual({ ort: "finanzen", name: null, profil: "chefin", heute: "2026-12-22" });
  });
  it("un lieu à deux pieds montre les deux ; un seul AN : le pied lui-même", async () => {
    const p = (n) => ({ passt: (id) => (id === "g7" ? { n } : null), an: (k) => k(n), laden: async () => () => <i>{n}</i>, dazu: () => ({}) }), A = p("a"), B = p("b");
    expect(piedFuer("g7", { an: (n) => n === "b", pieds: [A, B] })).toEqual({ pied: B, props: { n: "b" } });
    const z = piedFuer("g7", { an: () => true, pieds: [A, B] }), K = await z.pied.laden();
    expect(renderToStaticMarkup(<K {...z.pied.dazu({})} />)).toBe("<i>a</i><i>b</i>");
    const kaputt = await piedsZusammen([{ pied: { laden: () => Promise.reject(new Error("x")) }, props: {} }, { pied: B, props: {} }]).pied.laden();
    expect(renderToStaticMarkup(kaputt({}))).toBe("<i>b</i>");
  });
  it("le bloc de la fiche : monté une fois, repris au redessin, démonté quand le lieu est quitté", async () => {
    const el = () => { const e = { isConnected: true, firstChild: null, ownerDocument: { createElement: () => ({ get isConnected() { return !!this.bei && this.bei.isConnected; }, bei: null }) }, appendChild(d) { if (d.bei) d.bei.firstChild = null; d.bei = e; e.firstChild = d; } }; return e; };
    const wurzeln = [], app = wirtschaftAnlegen({ _profil: "chefin" }, { an: () => true, laden: async () => ({ Ansicht: "x", createElement: (t, p) => p, createRoot: () => { const w = { render: vi.fn(), unmount: vi.fn() }; wurzeln.push(w); return w; } }) });
    const a = el(), b = el(), c = el(), M = app.wirtschaft.montieren;
    expect(await Promise.all([M(a, "g7"), M(a, "g7")])).toEqual([true, false]);
    a.isConnected = false; expect(await M(b, "g7")).toBe(true); expect(wurzeln).toHaveLength(1);
    b.isConnected = false; expect(await M(c, "bau.x")).toBe(true); expect(wurzeln).toHaveLength(2); expect(wurzeln[0].unmount).toHaveBeenCalledTimes(1);
    expect(await M(el(), "g3")).toBe(false);
  });
});

describe("le droit aux montants : la règle existante", () => {
  it("Geschäftsführung et Admin ; les autres : null", () => {
    expect(["chefin", "master", "statistiker", "projektmanager", "", null].map((r) => betragFuer(5, r))).toEqual([5, 5, null, null, null, null]);
    expect(betragFuer(5, "statistiker", () => true)).toBe(5);   // le droit donné dans l'app compte
  });
  it("sans le droit : la phrase de la règle, aucun montant, rien n'est lu", () => {
    const lesen = vi.fn(), h = renderToStaticMarkup(<Wirtschaft ort="finanzen" profil="teamleiter" heute="2026-12-22" lesen={lesen} />);
    expect(h).toContain('data-wirt-stand="verborgen"'); expect(text(h)).toContain(betraegeSicht("teamleiter").hinweis); expect(text(h)).not.toContain("€"); expect(lesen).not.toHaveBeenCalled();
  });
});

describe("les mêmes montants que la Statistik", () => {
  let D, T, voll, gerufen;
  beforeAll(async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-06T10:00:00Z"));
    const d = demoData(), S = d.demoStates; D = { data: { weeks: d.weeks, stammdaten: d.stammdaten }, S };
    const st = { alleKosten: [{ id: "k1", betrag: 123.45, datum: "2026-11-04", kategorie: "material", bezeichnung: "Probe", baustelle: "Bf Bruchsal" }], zuordnungen: {}, einstellungen: { kostenmodell: {} }, echterKraftstoff: new Set() };
    // la Statistik d'un profil qui a tout : la paie calculée en direct
    const geld = buildGeld(D.data, normFin(S.finanzen), { fuelwk: S.fuelwk || {}, rechnreg: S.rechnreg, ist: S.ist || {} });
    voll = firmenErgebnisse({ data: D.data, ist: S.ist || {}, st, quellen: null, geld, perioden: [{ periode: "jahr", anker: new Date(2026, 6, 1, 12) }] })[0].res.zeilen;
    gerufen = [];
    const KV = { "app:stammdaten": D.data.stammdaten, "state:finanzen": S.finanzen, "state:ist": S.ist, "state:fuelwk": S.fuelwk, "state:rechnreg": S.rechnreg, "state:projekte": [{ id: "p", titel: "Probe", baustellen: ["Bf Bruchsal"] }] };
    T = { kv: async (k, leer) => { gerufen.push(k); return KV[k] ?? leer; }, wochenListe: async () => D.data.weeks.map((w) => w.tag), wochen: async (t) => t.map((x) => D.data.weeks.find((w) => w.tag === x)),
      statistik: async () => st, arbeit: async () => ({ 2026: agregatVon(voll) }), arbeitMonate: async () => null, entscheidungen: async () => [], regeln: async () => null };
  });
  afterAll(() => vi.useRealTimers());
  it("Kosten, Erlös et Ergebnis de chaque Baustelle au centime, par la seule somme déposée ; les taux de paie ne sont pas lus", async () => {
    const { bild } = await wirtschaftLesen({ heute: "2026-11-06", tueren: T }), K = [...bild.projekte, ...bild.ohneProjekt].filter((k) => k.baustellen.length);
    const soll = voll.filter((z) => z.baustelle !== "—");
    expect(soll.length).toBeGreaterThan(3); expect(K).toHaveLength(soll.length);
    for (const z of soll) { const k = K.find((x) => x.baustellen[0] === z.baustelle); expect([z.baustelle, k.kosten.betrag, k.erloes.betrag, k.ergebnis]).toEqual([z.baustelle, z.kosten, z.erloes, z.gewinn]); }
    const cent = (f) => Math.round(soll.reduce((s, z) => s + z[f] * 100, 0)) / 100;
    expect([bild.gesamt.kosten, bild.gesamt.erloes, bild.gesamt.ergebnis]).toEqual([cent("kosten"), cent("erloes"), cent("gewinn")]);
    expect(karte(bild, "projekt:p").kosten.arten).toContainEqual({ key: "material", wort: "Material", betrag: 123.45 });
    expect(gerufen.filter((k) => /lohn/i.test(k))).toEqual([]);
    const s = JSON.stringify(bild); for (const m of D.data.stammdaten.mitarbeiter) expect(s).not.toContain(m.name);
    expect(s).not.toMatch(/"lohn/i);
    const roh = await baustellenKostenLesen({ weeks: D.data.weeks, rechnreg: D.S.rechnreg, heute: "2026-11-06", tueren: T });
    expect(roh.jahre[0].zeilen.length).toBeGreaterThan(3); expect(JSON.stringify(roh.jahre)).not.toMatch(/lohn|person/i);   // la Statistik ne rend jamais le travail à part
  });
  it("la somme manque → aucun total, aucun Ergebnis ; une source tombée → « nicht gelesen »", async () => {
    const ohne = (await wirtschaftLesen({ heute: "2026-11-06", tueren: { ...T, arbeit: async () => null } })).bild;
    expect([ohne.gesamt.kosten, ohne.gesamt.ergebnis]).toEqual([null, null]); expect(ohne.gesamt.kostenUnvollstaendig).toBeGreaterThan(0);
    const weg = (await wirtschaftLesen({ heute: "2026-11-06", tueren: { ...T, kv: async (k, l) => (k === "state:fuelwk" ? null : T.kv(k, l)) } })).bild;
    expect(weg.quellen.Kosten).toBe(false); expect(weg.gesamt.kosten).toBe(null);
    const reg = (await wirtschaftLesen({ heute: "2026-11-06", tueren: { ...T, kv: async (k, l) => (k === "state:rechnreg" ? null : T.kv(k, l)) } })).bild;
    expect([reg.quellen.Rechnungsausgang, reg.gesamt.erloes, reg.gesamt.ergebnis]).toEqual([false, null, null]);
  });
  it("sans l'écran des coûts : ni Statistik, ni finances, ni sommes déposées", async () => {
    const statistik = vi.fn(), arbeit = vi.fn(); gerufen.length = 0;
    const { bild } = await wirtschaftLesen({ heute: "2026-11-06", kosten: false, tueren: { ...T, statistik, arbeit } });
    expect(statistik).not.toHaveBeenCalled(); expect(arbeit).not.toHaveBeenCalled(); expect(gerufen).not.toContain("state:finanzen");
    expect(bild.projekte[0].kosten).toBe(null); expect(bild.quellen.Kosten).toBe(false);
  });
  it("une lecture par session, par droit ; « Neu lesen » relit ; un échec ne se garde pas", async () => {
    _wirtschaftVergessen(); const lesen = vi.fn(async (o) => o), g = (o) => wirtschaftGemerkt({ heute: "2026-12-22", lesen, ...o });
    await g(); await g(); expect(lesen).toHaveBeenCalledTimes(1); await g({ kosten: false }); await g({ neu: true }); expect(lesen).toHaveBeenCalledTimes(3);
    _wirtschaftVergessen(); await expect(g({ lesen: async () => { throw new Error("x"); } })).rejects.toThrow(); await g(); expect(lesen).toHaveBeenCalledTimes(4); _wirtschaftVergessen();
  });
});

describe("le modèle", () => {
  it("projet : LV, prévu contre réel, Defizit et ce qui manque, prognose", () => {
    const b = bildProbe(), n = karte(b, "projekt:p-nord");
    expect(n.vertrag).toMatchObject({ lv: 120000, gesamt: 124000, positionen: 1, lose: 1, stundenSoll: 1200 });
    expect([n.kosten.betrag, n.erloes.betrag, n.ergebnis]).toEqual([61250.4, 48000.1, -13250.3]);
    expect(n.budget).toMatchObject({ soll: 90000, abweichung: -28749.6 });
    expect(n.nachtraege).toMatchObject({ genehmigt: 4000, offen: 6500 });
    expect(n.urteil.urteil).toMatch(/^defizit/); expect(karte(b, "projekt:p-sued").urteil.urteil).toBe("kein_defizit");
    expect(n.prognose.kosten).toBeGreaterThan(n.kosten.betrag);
    expect(n.entscheidungen.map((e) => [e.geplant, e.erreicht, e.urteil])).toEqual([[800, 600, "Wirkung bestätigt"], [300, null, "offen"]]);
    expect(b.gesamt).toMatchObject({ lv: 160000, ohneLv: 2, kosten: 74450.4, erloes: 65000.1, ergebnis: -9450.3 });
  });
  it("Baustelle partagée : attribuée à aucun projet, elle garde sa propre carte ; le total la compte une fois", () => {
    const b = bildProbe();
    for (const id of ["projekt:p-a", "projekt:p-b"]) expect([karte(b, id).geteilt, karte(b, id).kosten, karte(b, id).erloes, karte(b, id).urteil.urteil]).toEqual([["Probebaustelle Ost"], null, null, "unbekannt"]);
    expect(karte(b, "baustelle:probebaustelle ost")).toMatchObject({ projekte: 2, ergebnis: -500 });
    expect(kartenFuerBaustelle(b, "Probebaustelle Ost").map((k) => k.id)).toEqual(["baustelle:probebaustelle ost", "projekt:p-a", "projekt:p-b"]);
  });
  it("non lu = null, jamais 0", () => {
    const b = wirtschaftBild(EIN({ projekte: null, jahre: null, registerGelesen: false, entscheidungen: null }));
    expect(b.projekte).toBe(null); expect(b.gesamt).toMatchObject({ lv: null, kosten: null, erloes: null, ergebnis: null });
    const c = karte(wirtschaftBild(EIN({ lvDaten: null, nachtraege: null, weeks: null })), "projekt:p-nord");
    expect(c.vertrag).toMatchObject({ verbraucht: null, gesamt: null, stundenIst: null, quote: null }); expect(c.nachtraege).toBe(null);
  });
  it("deux années s'additionnent ; une année sans somme déposée laisse le total ouvert", () => {
    const j = (jahr, k, arbeitFehlt = false) => ({ jahr, zeilen: [zeile("X", k, 10, { arbeitFehlt })] });
    expect(karte(wirtschaftBild({ jahre: [j("2025", 0.1), j("2026", 0.2)], registerGelesen: true }), "baustelle:x").kosten.betrag).toBe(0.3);
    const o = karte(wirtschaftBild({ jahre: [j("2025", 1, true), j("2026", 2)], registerGelesen: true }), "baustelle:x");
    expect([o.kosten.betrag, o.kosten.bekannt, o.ergebnis]).toEqual([null, 3, null]);
    expect(jahresSumme({ "2026-01": { X: 1 }, "2026-02": { X: 2 } }, "2026", ["2026-01", "2026-02"])).toEqual({ X: 3 }); expect(jahresSumme({ "2026-01": { X: 1 } }, "2026", ["2026-01", "2026-02"])).toBe(null);
  });
  it("les intérieurs du modèle 1222 lisent les mêmes montants", () => {
    const b = bildProbe(), w = wirtschaftAuszug(b), n = w.find((x) => x.id === "p-nord");
    expect(n).toMatchObject({ kosten: 61250.4, erloes: 48000.1, gewinn: -13250.3, geteilt: false, gebucht: true, jahr: "2026", nachtragOffen: { anzahl: 1, betrag: 6500 } });
    expect(w.find((x) => x.id === "p-a")).toMatchObject({ geteilt: true, kosten: null, urteil: "unbekannt" });
  });
});

describe("la simulation : un calcul, rien d'écrit", () => {
  it("l'effet en euros, avant et après", () => {
    const n = karte(bildProbe(), "projekt:p-nord"), vor = JSON.stringify(n);
    expect(wirtschaftSimulation(n, { naechte: "10", preisNacht: "60", fahrten: "20", kostenJeFahrt: "55,50", nachtraege: true })).toMatchObject({ stand: "ok", vorher: -13250.3, nachher: -6240.3, wirkung: 7010 });
    expect(wirtschaftSimulation(n, { rechnung: "9.000,00" }).wirkung).toBe(9000);
    expect(JSON.stringify(n)).toBe(vor);
  });
  it("résultat inconnu : seul l'effet, sans avant ni après ; saisie vide ou incomplète : la raison", () => {
    const a = karte(bildProbe(), "projekt:p-a");
    expect(wirtschaftSimulation(a, { kostenDelta: "-100" })).toMatchObject({ stand: "ok", vorher: null, nachher: null, wirkung: 100 });
    expect(wirtschaftSimulation(a, {}).stand).toBe("leer"); expect(wirtschaftSimulation(a, { naechte: "3" })).toMatchObject({ stand: "gesperrt", text: expect.stringMatching(/Preis je Nacht/) });
  });
});

describe("l'écran", () => {
  const b = bildProbe(), h = (id) => renderToStaticMarkup(<Karte k={karte(b, id)} quellen={b.quellen} regeln={null} offen />);
  it("LV, Kosten, Erlös, Ergebnis, prévu contre réel, prognose, décisions, simulation", () => {
    const t = text(h("projekt:p-nord"));
    for (const s of ["120.000,00 €", "61.250,40 €", "48.000,10 €", "−13.250,30 €", "Geplant", "Tatsächlich", "Unterschied", "−28.749,60 €", "01.07.2026 bis 31.03.2027", "+800,00 €", "Was wäre, wenn?", "Offene Nachträge werden genehmigt und bezahlt"]) expect(t).toContain(s);
    expect(text(h("projekt:p-a"))).toContain("nicht zuzuordnen"); expect(text(h("projekt:p-a"))).toContain("gehört zu mehreren Projekten");
  });
  it("dates TT.MM.JJJJ, aucun select, aucun px sauf 1px, aucun accès à la base, aucune écriture", () => {
    for (const id of ["projekt:p-nord", "projekt:p-a", "baustelle:probebaustelle west"]) { expect(h(id)).not.toMatch(/<select/); expect(text(h(id))).not.toMatch(/\d{4}-\d{2}-\d{2}|undefined|NaN|\bnull\b/); }
    expect(WIRTSCHAFT_CSS.match(/(?<![\d.])\d*\.?\d+px/g).filter((x) => x !== "1px")).toEqual([]);
    for (const f of ["Wirtschaft1222.jsx", "wirtschaft1222.js", "wirtschaftModell1222.js", "wirtschaftLesen1222.js", "wirtschaftGeld1222.js"]) expect(datei(H + f).replace(/^\s*(\/\/|\*|\/\*).*$/gm, ""), f).not.toMatch(/supabase|sSet|sSeriell|hinterlegen|lohn/i);
    expect(datei("src/modules/statistik/baustellenKosten1222.js").replace(/^\s*(\/\/|\*|\/\*).*$/gm, "")).not.toMatch(/supabase|sSet|sSeriell|hinterlegen|lohnsaetze/);
  });
});

describe("la ville", () => {
  const fiche = (app) => {
    const w = { PL: { esc: (s) => s, app: { blatt: (id, r) => ({ name: id, inhalt: "<p>hier</p>", reiter: ["was"], r }) } }, PL_APP: app };
    new Function("window", "document", "setTimeout", datei("docs/planspiel-1215/plan/p9-wirtschaft.js"))(w, {}, () => {}); return w.PL.app.blatt;
  };
  it("AUS : la fiche d'hier, à l'octet ; AN : l'emplacement au bon lieu et au bon onglet", () => {
    expect(fiche({})("g7", "was")).toEqual({ name: "g7", inhalt: "<p>hier</p>", reiter: ["was"], r: "was" });
    const b = fiche({ wirtschaft: { ort: wirtschaftOrt } });
    expect(b("g7", "was").inhalt).toBe('<p>hier</p><div data-pl-wirtschaft="g7"></div>'); expect(b("bau.x").inhalt).toContain('data-pl-wirtschaft="bau.x"');
    expect(b("g7", "verlauf").inhalt).toBe("<p>hier</p>"); expect(b("g3", "was").inhalt).toBe("<p>hier</p>");
  });
  it("le généré porte la fiche ; la porte est posée par spaet.js ; la fiche de clé dit « an »", () => {
    expect(datei(`${H}planspiel.gen.js`)).toContain("data-pl-wirtschaft"); expect(datei(`${H}spaet.js`)).toContain("wirtschaftAnlegen(nachtrag0(a))");
    expect(datei("docs/schalter/planspiel-wirtschaft-1222.md")).toMatch(/\*\*Empfehlung: an\*\*/);
  });
});
