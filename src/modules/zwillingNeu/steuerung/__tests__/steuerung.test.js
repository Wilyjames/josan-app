import { describe, it, expect, vi } from "vitest";
import { heuteFuer } from "../fuerWen.js";
import { readdirSync, readFileSync } from "node:fs";
import { STUFEN_TEXT } from "../../../planspiel1215/host/plan1222/regler/_vertrag.js";
import { probeBereich } from "../../../planspiel1215/host/pupitre/probe.js";
import { bereiche, planFuer, wirkung, wirkungSaetze, verlaufSicht, heuteSicht, gruppeVon, ablaufVon, objektVon } from "../modell.js";
import { AUSLOESER_SCHRITTE } from "../beginn.js";
import { STOPP_BEREICHE } from "../../../planspiel1215/host/pupitre/stopp.js";
import { gestenAlle, gesteVon, gesteDeckel } from "../../../../lib/vernetzung/gesten.js";
import { ausloeserAlle } from "../../../../lib/vernetzung/lauf.js";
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
    expect(bereich(d, "plan").satz).toMatch(/^Fragt dich bei \d+ von 150/); expect(bereich(d, "res").zustand).toBe("gestoppt"); expect(bereich(d, "projekte").zustand).toBe("aus");
    const s = bereich(d, "projekte").selbst; expect(s[2] + s[3] + s[4]).toBe(0);
    expect(bereich(d, "projekte").einstellbar).toBe(false);
  });
  it("une part non lue n'est jamais 0", () => {
    const d = daten({ woche: null, heute: null, verlauf: null, stufen: null, bereiche: null });
    expect(bereich(d, "plan").faelle).toBe(null); expect(bereich(d, "plan").satz).toBe("nicht gelesen"); expect(bereich(d, "plan").ungelesen).toBe(bereich(d, "plan").ablaeufe);
    expect(heuteSicht(d.heute, d.pult)).toBe(null); expect(verlaufSicht(d.verlauf, d.pult)).toBe(null);
  });
});

describe("Zwilling-Steuerung : ce qu'il commence vraiment lui-même", () => {
  it("la liste des déclencheurs est celle du vrai registre, et chaque pas lancé a le plafond de son geste", async () => {
    for (const d of STOPP_BEREICHE) (await import(`../../../../lib/vernetzung/wirkung/${d}.js`)).registrieren();
    const k = ausloeserAlle().map((a) => { const g = gesteVon(a.geste); return `${a.ablauf || g.ablauf}|${a.schritt || g.schritt}`; });
    expect([...new Set(k)].sort()).toEqual([...AUSLOESER_SCHRITTE].sort());
    const falsch = []; for (const g of gestenAlle()) { const a = ablaufVon(daten().pult, g.ablauf), s = a && a.schritte.find((x) => x.id === g.schritt); if (s && s.deckel < gesteDeckel(g)) falsch.push(g.id); }
    expect(falsch).toEqual([]);
  }, 90000);   // charge les modules de tous les Bereiche : plus de 20 s sur une machine chargée
  it("Geld au niveau 4 : le nombre d'Abläufe lancés, pas « Er macht es » pour tous", () => {
    const b = bereich(daten({ bereiche: { ...ROH().bereiche, geld: 4 } }), "geld");
    expect(b.satz).toBe(`Macht ${b.selbst[4]} von 22 allein, fragt dich bei ${b.selbst[3]}, schlägt ${b.selbst[2]} vor`);
    expect(b.nicht).toBeGreaterThan(b.selbst[4]); expect(b.selbst[1] + b.selbst[2] + b.selbst[3] + b.selbst[4] + b.nicht).toBe(22);
  });
  it("les suites coupées (vernetzung:ereignis_1217 AUS) : seuls les déclencheurs restent ; ailleurs « Er meldet hier nur »", () => {
    const d = daten({ bereiche: { ...ROH().bereiche, geld: 4 } }, { ...KARTE, "vernetzung:ereignis_1217": "aus" });
    expect(bereich(d, "geld")).toMatchObject({ nicht: 22, satz: "Er meldet hier nur" }); expect(bereich(d, "verw").nicht).toBeLessThan(bereich(d, "verw").ablaeufe);
  });
  it("sur quoi : le nom en clair, jamais une Kennung", () => {
    expect(objektVon({ entwurf: { id: "bv-1", titel: "Bahnhof Musterstadt", datum: "2026-12-24" } })).toBe("Bahnhof Musterstadt, 24.12.2026");
    expect(objektVon({ entwurf: { name: "ma-0012" } })).toBe(""); expect(objektVon({ objekt: "Gleis 4", entwurf: {} })).toBe("Gleis 4"); expect(objektVon({})).toBe("");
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
    const rpc = vi.fn(async () => form), alt = vi.fn(async () => ({ alt: true })), o = { karte: () => KARTE, alt, zustaendig: async () => null };
    const d = await steuerungLesen({ rpc, ...o }); expect(d.darf).toBe(true); expect(bereich(d, "plan")).toMatchObject({ stufe: 3, faelle: 14 }); expect(rpc).toHaveBeenCalledTimes(1);
    const ohne = await steuerungLesen({ rpc: async () => ({ ...form, teile: { stopp: null, stufen: null, pult: null } }), ...o }); expect(ohne.stopp.gelesen).toBe(false); expect(bereich(ohne, "plan").faelle).toBe(null); expect(ohne.verlauf).toBe(null);
    expect(await steuerungLesen({ rpc: async () => ({ fehler: true, code: "PGRST202" }), ...o })).toEqual({ alt: true, zustaendig: null });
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
  it("un Ablauf garde sa raison ; la raison est facultative : sans elle, le Verlauf dit « Ohne Grund »", async () => {
    const p = planFuer(daten(), { ablauf: pas("plan", 0, 4).ablauf }, 1), mit = server(), ohne = server();
    expect((await uebernehmen(p, { ...mit, grund: "Probezeit" })).ok).toBe(true); expect(mit.rufe[0][1].grund).toBe("Probezeit");
    expect((await uebernehmen(p, { ...ohne, grund: "" })).ok).toBe(true); expect(ohne.rufe[0][1].grund).toBe("Ohne Grund");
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

describe("Zwilling-Steuerung : « warten auf dein Ja » en haut et dans les Bereiche (JUMEAU-2, 26.12.)", () => {
  it("ce qui attend depuis une semaine passée compte aussi dans son Bereich", () => {
    const pult = { schluessel: {}, domaenen: [{ id: "geld", autopilot: 3, ablaeufe: [{ id: "a" }, { id: "b" }] }] }, woche = { faelle: [{ ablauf: "a", status: "wartet_ja", n: 15 }, { ablauf: "a", status: "ausgefuehrt", n: 2 }] };
    const eins = (heute) => bereiche({ pult, woche, heute })[0];
    expect(eins({ wartet_ja: 18, wartet_je: { a: 16, b: 2 } })).toMatchObject({ faelle: 17, wartend: 18, aelter: 3 }); expect(eins({ wartet_ja: 18 })).toMatchObject({ wartend: 15, aelter: 0 }); expect(eins(null).wartend).toBe(15);
  });
});

describe("Zwilling-Steuerung : chaque profil, ses nombres (Chef, 24.12., 00:09)", () => {
  it("« warten auf dein Ja » : les Abläufe du profil, jamais le nombre de toute la firme ; pas donné : pas lu", () => {
    const h = { zahl: { ausgefuehrt: 2 }, liste: [{ ablauf: "a", status: "ausgefuehrt" }, { ablauf: "b", status: "ausgefuehrt" }], wartet_ja: 19, wartet_je: { a: 3, b: 16 } };
    expect(heuteFuer(h, new Set(["a"]))).toMatchObject({ wartet_ja: 3, zahl: { ausgefuehrt: 1 } });
    expect(heuteFuer(h, new Set(["c"])).wartet_ja).toBe(0);
    expect(heuteFuer(h, null).wartet_ja).toBe(19);   // la direction : tout
    expect(heuteFuer({ ...h, wartet_je: undefined }, new Set(["a"])).wartet_ja).toBe(null);   // un serveur d'avant 20261223659000
    expect(heuteFuer(h, new Set(["l"]), true)).toBe(null);   // le jour du serveur est sans le Lohn : pour le Lohnbüro, pas lu
  });
});
