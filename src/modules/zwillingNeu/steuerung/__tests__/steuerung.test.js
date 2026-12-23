import { describe, it, expect, vi } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { STUFEN_TEXT } from "../../../planspiel1215/host/plan1222/regler/_vertrag.js";
import { probeBereich } from "../../../planspiel1215/host/pupitre/probe.js";
import { bereiche, planFuer, wirkung, wirkungSaetze, verlaufSicht, heuteSicht, gruppeVon } from "../modell.js";
import { BEREICH_NAME, satzVon } from "../namen.js";
import { ausListe, steuerungLesen } from "../lesen.js";
import { uebernehmen, zurueck, alles, GEAENDERT } from "../tun.js";
import { montagVon, wann } from "../zeit.js";
import { daten, ROH, KARTE, JETZT, pas } from "./beispiel.js";

const W = (d, ziel, n) => wirkung(d, planFuer(d, ziel, n));
const bereich = (d, id) => bereiche(d).find((b) => b.id === id);

describe("Zwilling-Steuerung : les mots", () => {
  it("les niveaux 0 à 4 : les phrases du Planspiel", () => { for (const n of [0, 1, 2, 3, 4]) expect(satzVon(n)).toBe(STUFEN_TEXT[n]); expect(satzVon(null)).toBe("nicht gelesen"); });
  it("les Bereiche : les noms de la page du Planspiel posée dans public/", () => {
    const dir = "public/planspiel-fassung", txt = readdirSync(dir).filter((f) => /\.(js|html)$/.test(f)).map((f) => readFileSync(`${dir}/${f}`, "utf8")).join("\n");
    const m = /DOMN\s*=\s*\{([^}]*)\}/.exec(txt); expect(m).toBeTruthy();
    for (const [k, v] of Object.entries(BEREICH_NAME)) expect(m[1].replace(/["`]/g, "'")).toMatch(new RegExp(`${k}:\\s*'${v}'`));
  });
});

describe("Zwilling-Steuerung : l'état", () => {
  it("dit chaque Bereich par sa phrase ; Stopp et Ausführer aus passent avant", () => {
    const d = daten({ stopp: { an: true, gestoppt: { res: { seit: JETZT, grund: "x" } }, darf: true } });
    expect(bereich(d, "plan").satz).toBe(STUFEN_TEXT[3]); expect(bereich(d, "res").zustand).toBe("gestoppt"); expect(bereich(d, "geld").zustand).toBe("aus");
    expect(bereich(d, "geld").tut[2] + bereich(d, "geld").tut[3] + bereich(d, "geld").tut[4]).toBe(0);
    expect(bereich(d, "projekte").einstellbar).toBe(false);
  });
  it("une part non lue n'est jamais 0", () => {
    const d = daten({ woche: null, heute: null, verlauf: null, stufen: null, bereiche: null });
    expect(bereich(d, "plan").faelle).toBe(null); expect(bereich(d, "plan").satz).toBe("nicht gelesen"); expect(bereich(d, "plan").ungelesen).toBe(bereich(d, "plan").ablaeufe);
    expect(heuteSicht(d.heute, d.pult)).toBe(null); expect(verlaufSicht(d.verlauf, d.pult)).toBe(null);
  });
});

describe("Zwilling-Steuerung : l'effet avant d'enregistrer", () => {
  it("compte les cas de la semaine qui auraient changé, bornés par leur pas", () => {
    const w = W(daten(), { bereich: "plan" }, 4);
    expect(w).toMatchObject({ gelesen: true, gesamt: 14, geaendert: 9, gruppen: [{ von: 3, nach: 4, n: 9 }] });
    expect(wirkungSaetze(w)[0]).toBe("Diese Woche wären 9 von 14 Fällen anders gelaufen.");
  });
  it("les Abläufe touchés sont ceux de la Probe du pupitre", () => { const d = daten(), p = planFuer(d, { bereich: "plan" }, 4); expect(wirkung(d, p).ablaeufe).toBe(probeBereich(d.pult, p.plan).zeilen.length); });
  it("baisser : tous les cas au-dessus descendent", () => { expect(W(daten(), { bereich: "res" }, 2).gruppen).toEqual([{ von: 4, nach: 2, n: 11 }, { von: 3, nach: 2, n: 3 }]); });
  it("un cas tenu par une limite plus stricte ne monte pas ; réglage bougé cette semaine : dit imprécis", () => {
    const woche = { von: "2026-12-21", faelle: [{ ...pas("plan", 0, 4), stufe: 2, status: "vorschlag", n: 5 }] };
    expect(W(daten({ woche }), { bereich: "plan" }, 4).geaendert).toBe(0);
    const w = W(daten({ woche, verlauf: [{ am: "2026-12-22T08:00:00Z", ziel: "bereich:planung", vorher: { stufe: 2 }, nachher: { stufe: 3 } }] }), { bereich: "plan" }, 4);
    expect(w).toMatchObject({ geaendert: 5, umgestellt: true });
  });
  it("semaine non lue, Bereich qui ne faisait que signaler, Ausführer aus : dit, jamais 0", () => {
    expect(wirkungSaetze(W(daten({ woche: null }), { bereich: "plan" }, 4))[0]).toMatch(/nicht gelesen/);
    expect(wirkungSaetze(W(daten(), { bereich: "netz" }, 4))[0]).toMatch(/ändert hier nichts/);
    const w = W(daten({ bereiche: { ...ROH().bereiche, verw: 1 } }), { bereich: "verw" }, 4); expect(w.ungezaehlt).toBeGreaterThan(0); expect(wirkungSaetze(w).join(" ")).toMatch(/bisher nur. Wie viele Fälle das waren, ist nicht gelesen/);
    const aus = daten({}, { ...KARTE, "vernetzung:wirkung_plan_1217": "aus" }); expect(wirkungSaetze(W(aus, { bereich: "plan" }, 4))).toHaveLength(1);
  });
  it("Aus = le vrai Stopp : tous les cas, et ce qui attend reste", () => { const w = W(daten(), { bereich: "plan" }, 0); expect(w).toMatchObject({ geaendert: 14, wartend: 3 }); });
  it("un Ablauf réglé seul ne suit pas son Bereich", () => { const a = pas("plan", 0, 4).ablauf; expect(W(daten({ stufen: { [a]: { stufe: 3, quelle: "eigen" } } }), { bereich: "plan" }, 4).geaendert).toBe(3); });
});

describe("Zwilling-Steuerung : lire", () => {
  it("semaine depuis lundi, à Berlin ; heure d'été comprise", () => { expect(montagVon("2026-12-20T23:30:00Z")).toBe("2026-12-21"); expect(montagVon("2026-07-05T21:30:00Z")).toBe("2026-06-29"); expect(wann(JETZT, JETZT)).toBe("heute, 10:12"); });
  it("une liste coupée à 200 qui n'atteint pas lundi n'est pas une semaine", () => {
    const z = (n, am) => Array.from({ length: n }, () => ({ ablauf: "a", schritt: "s", stufe: 3, status: "wartet_ja", erstellt_am: am }));
    expect(ausListe(z(200, "2026-12-22T09:00:00Z"), JETZT)).toEqual({ woche: null, heute: null });
    expect(ausListe(z(3, "2026-12-22T09:00:00Z"), JETZT).woche.faelle).toEqual([{ ablauf: "a", schritt: "s", stufe: 3, status: "wartet_ja", n: 3 }]);
  });
  it("une seule demande au serveur ; la fonction absente : les lectures d'hier ; refusée : dit", async () => {
    const { gelesen_am, stufen, stopp, darf, ...pult } = ROH(), form = { form: 1, gelesen_am, ich: { leitung: darf ? "chefin" : null }, teile: { stopp, stufen: { stufen, darf }, pult } };
    const rpc = vi.fn(async () => form), alt = vi.fn(async () => ({ alt: true })), o = { karte: () => KARTE, alt };
    const d = await steuerungLesen({ rpc, ...o }); expect(d.darf).toBe(true); expect(bereich(d, "plan")).toMatchObject({ stufe: 3, faelle: 14 }); expect(rpc).toHaveBeenCalledTimes(1);
    const ohne = await steuerungLesen({ rpc: async () => ({ ...form, teile: { stopp: null, stufen: null, pult: null } }), ...o }); expect(ohne.stopp.gelesen).toBe(false); expect(bereich(ohne, "plan").faelle).toBe(null); expect(ohne.verlauf).toBe(null);
    expect(await steuerungLesen({ rpc: async () => ({ fehler: true, code: "PGRST202" }), ...o })).toEqual({ alt: true });
    expect(await steuerungLesen({ rpc: async () => ({ fehler: true, code: "42501" }), ...o })).toEqual({ fehler: true, code: "42501" }); expect(alt).toHaveBeenCalledTimes(1);
  });
});

/** Un serveur en mémoire. */
function server(mehr = {}) {
  const r = { ...ROH(), ...mehr }, rufe = [], B = { planung: "plan", ressourcen: "res" };
  return { r, rufe, frisch: async () => daten(structuredClone(r)), porten: {
    bereich: async (x) => { rufe.push(["bereich", x]); r.bereiche[B[x.bereich]] = x.stufe; return {}; },
    ablauf: async (x) => { rufe.push(["ablauf", x]); const v = r.stufen[x.ablauf]; r.stufen[x.ablauf] = { stufe: x.stufe, quelle: "eigen" }; return { vorher: v ? v.stufe : null }; },
    stoppLesen: async () => structuredClone(r.stopp),
    stoppSetzen: async (x) => { rufe.push(["stopp", x.bereich]); if (r.nein === x.bereich) return { fehler: true, code: "42501" }; r.stopp.gestoppt[x.bereich] = { seit: JETZT, grund: x.grund }; return { neu: true }; },
    stoppAufheben: async (x) => { rufe.push(["start", x.bereich]); delete r.stopp.gestoppt[x.bereich]; return { neu: true }; } } };
}
describe("Zwilling-Steuerung : les gestes et leur retour", () => {
  it("un Bereich : écrit, puis rendu exactement", async () => {
    const s = server(), a = await uebernehmen(planFuer(daten(), { bereich: "plan" }, 4), s); expect(a.ok).toBe(true); expect(s.r.bereiche.plan).toBe(4);
    expect((await zurueck(a.zurueck, s)).ok).toBe(true); expect(s.r.bereiche.plan).toBe(3);
  });
  it("un Bereich « wie überall » le redevient, sans niveau propre", async () => {
    const s = server(), alt = s.porten.bereich; s.porten.bereich = async (x) => { await alt(x); return { vorher: null }; };
    const a = await uebernehmen(planFuer(daten(), { bereich: "plan" }, 4), s); await zurueck(a.zurueck, s); expect(s.rufe.map((x) => x[1].stufe)).toEqual([4, null]);
  });
  it("la valeur a bougé entre-temps : rien n'est écrit", async () => { const p = planFuer(daten(), { bereich: "plan" }, 4), s = server({ bereiche: { ...ROH().bereiche, plan: 1 } }); expect(await uebernehmen(p, s)).toEqual({ ok: false, text: GEAENDERT }); expect(s.rufe).toEqual([]); });
  it("un Ablauf garde sa raison ; sans raison, le serveur n'est pas appelé", async () => {
    const s = server(), p = planFuer(daten(), { ablauf: pas("plan", 0, 4).ablauf }, 1);
    expect((await uebernehmen(p, { ...s, grund: "" })).ok).toBe(false); expect(s.rufe).toEqual([]);
    expect((await uebernehmen(p, { ...s, grund: "Probezeit" })).ok).toBe(true); expect(s.rufe[0][1].grund).toBe("Probezeit");
  });
  it("sortir d'un Stopp vers un autre niveau : d'abord le niveau, puis la reprise", async () => {
    const stopp = { an: true, darf: true, gestoppt: { plan: { seit: JETZT, grund: "" } } }, s = server({ stopp: structuredClone(stopp) });
    expect((await uebernehmen(planFuer(daten({ stopp }), { bereich: "plan" }, 1), s)).ok).toBe(true); expect(s.rufe.map((x) => x[0])).toEqual(["bereich", "start"]);
  });
  it("alles anhalten, puis reprendre : un Bereich arrêté avant reste arrêté", async () => {
    const s = server({ stopp: { an: true, darf: true, gestoppt: { geld: { seit: JETZT, grund: "Stopp Geld: Prüfung" } } } });
    expect((await alles("stopp", s)).ok).toBe(true); expect(Object.keys(s.r.stopp.gestoppt)).toHaveLength(10);
    const r = await alles("start", s); expect(r.text).toMatch(/Weiter angehalten: Geld/); expect(Object.keys(s.r.stopp.gestoppt)).toEqual(["geld"]);
  });
  it("un Bereich refuse de s'arrêter : nommé, les autres s'arrêtent", async () => { const s = server(); s.r.nein = "komm"; const r = await alles("stopp", s); expect(r.ok).toBe(false); expect(r.text).toMatch(/Kommunikation/); expect(Object.keys(s.r.stopp.gestoppt)).toHaveLength(9); });
  it("le Verlauf : retour seulement sur la dernière ligne, et jamais inexact", () => {
    const a = pas("plan", 0, 4).ablauf, v = verlaufSicht([{ am: "2026-12-22T08:00:00Z", ziel: "bereich:planung", vorher: { stufe: 2 }, nachher: { stufe: 3 } }, { am: "2026-12-21T08:00:00Z", ziel: "bereich:planung", vorher: { stufe: 1 }, nachher: { stufe: 2 } }, { am: "2026-12-20T08:00:00Z", ziel: `ablauf:${a}`, vorher: { stufe: null }, nachher: { stufe: 2 } }], daten().pult);
    expect(v.map((x) => !!x.zurueck)).toEqual([true, false, false]); expect(v[2].warum).toBeTruthy(); expect(gruppeVon(daten().pult, "plan").autopilot).toBe(3);
  });
});
