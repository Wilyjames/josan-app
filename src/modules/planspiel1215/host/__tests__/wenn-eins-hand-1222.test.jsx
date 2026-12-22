// ============================================================
//  PLANSPIEL · WENN-EINS P3 (C2, 22.12.2026, clé planspiel:plan_konzept_1222) — « Übernehmen » sous chaque résultat.
//  Valeurs À LA MAIN sur _wennEinsWelt.js (Nord = Kasten 0, Süd = 1, Ost = 2, West = 3 ; mardi = Tag 1 ; SI ligne 0, SA ligne 1).
//   ① la clé ; ② une possibilité → les actions exactes ; ③ ce que la main ne sait pas faire → tâche ; ④ la main l'exécute vraiment
//   (portes factices, aucune base) ; ⑤ noms et droits ; ⑥ l'écran.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { gesamtPruefen } from "../../../v2/szenario/gesamt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import * as M from "../wennEinsModell1222.js";
import * as O from "../wennEinsOptionen1222.js";
import { aktionenVon, reglerOrte, leereZelle, BESETZEN, handKennt } from "../wennEinsHand1222.js";
import { Angebot, Blatt } from "../WennEinsHand1222.jsx";
import { WennEins } from "../WennEins1222.jsx";
import { WennEinsOptionen } from "../WennEinsOptionen1222.jsx";
import { handPlan, handAusfuehren, handZurueck, abweichung } from "../plan1222/hand/index.js";
import { besetzen } from "../plan1222/hand/handgriffe/besetzen.js";
import { planLage } from "../../../../lib/ketten/planErsatz.js";
import { wocheEntpacken } from "../../../v2/ziel/lesen/wocheEntpacken.js";
import { pflichtVon } from "../plan1222/hand/_vertrag.js";
import { falscheWelt } from "../plan1222/hand/__tests__/_falsch.js";
import { weltStand, H, P, LESER } from "./_wennEinsWelt.js";

const lies = (p) => fs.readFileSync(path.resolve(__dirname, "../../../../..", p), "utf8");
const person = (k) => M.ereignis("person", P[k]);
const rechnen = async (w) => gesamtPruefen(w);
const ALLES = (a) => a === BESETZEN || handKennt(a), OHNE = (a) => a !== BESETZEN && handKennt(a);
const krank = (name) => ({ antraege: [{ id: "a1", name, typ: "abwesenheit", von: "2026-12-14", bis: "2026-12-20", status: "genehmigt" }] });
const spiel = async (E, stand = weltStand(), profil = "chefin") => { const b = M.basisLesen(stand, { heute: H, profil, leser: LESER }), r = M.durchspielen(b, E), x = await O.optionenRechnen(b, E, r, { rechnen }); return { b, r, x, von: (id) => x.optionen.find((y) => y.id === id).r }; };
const arten = (a) => a.aktionen.map((y) => y.art);

beforeEach(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" })));
afterEach(() => schalterLeserSetzen(null));

describe("① la clé", () => {
  it("le module n'est chargé que par import(), sous planspiel:plan_konzept_1222", () => {
    const h = lies("src/modules/planspiel1215/host/wennSimulation1221.js");
    expect(h).toContain("hdAn = planKonzeptAn"); expect(h).toContain("hdAn() ? await hdLaden()"); expect(h).not.toMatch(/from ".*Hand1222/);
    for (const f of ["WennEins1222.jsx", "WennEinsOptionen1222.jsx", "wennEinsModell1222.js"]) expect(lies(`src/modules/planspiel1215/host/${f}`)).not.toMatch(/import .*Hand1222/);
  });
});

describe("② les actions, à la main", () => {
  it("Britta fällt aus, Abwesenheit déjà enregistrée : Carla statt Britta, Kasten 1, Dienstag, Zeile 1", async () => {
    const { b, r } = await spiel([person("SA2")], weltStand(krank("Britta SA-2")));
    // l'absence enregistrée retire déjà Britta du plan lu : la Probe garde la même case
    const a = aktionenVon(b, r, { kennt: ALLES }), e = a.aktionen.find((y) => y.art === "plan.ersatz");
    expect(e.werte).toEqual({ weekTag: "KW51-2026", block: 1, tag: 1, pi: 1, abwesender: "Britta SA-2", ersatz: "Carla SA-3", ersatzMaId: P.SA3 });
    expect(e.basis).toEqual({ abwesender: "Britta SA-2" });
    expect(arten(a).filter((y) => y === "plan.senden")).toHaveLength(1);
    expect(a.stunden).toBe(8);
  });
  it("sans absence enregistrée : plan.besetzen sur la même case, avec « statt »", async () => {
    const { b, r } = await spiel([person("SA2")]);
    const a = aktionenVon(b, r, { kennt: ALLES }), e = a.aktionen.find((y) => y.art === BESETZEN);
    expect(e.werte).toEqual({ weekTag: "KW51-2026", block: 1, tag: 1, pi: 1, name: "Carla SA-3", maId: P.SA3, statt: "Britta SA-2" });
    expect(arten(a)).not.toContain("plan.ersatz");
  });
  it("plan.besetzen : plan inchangé → la main ne voit aucun changement ; quelqu'un d'autre dans la case → elle le voit", async () => {
    const stand = weltStand(), { b, r } = await spiel([person("SA2")], stand), e = aktionenVon(b, r, { kennt: ALLES }).aktionen.find((y) => y.art === BESETZEN);
    const woche = wocheEntpacken(stand.weeks.find((w) => w.tag === e.werte.weekTag)), porten = (w) => ({ plan: async () => ({ lage: planLage }), woche: async () => w });
    woche.blocks[1].pers[1].perDay[1].gemeldet = "Britta SA-2";   // le banc écrit des sigles dans le plan ; l'app y écrit le nom de la Stammdatei
    expect(abweichung(e.basis, await besetzen.lesen(e.werte, porten(woche)))).toEqual([]);
    const anders = structuredClone(woche); Object.assign(anders.blocks[1].pers[1].perDay[1], { gemeldet: "Emil Andere", abgerechnet: "" });
    expect(abweichung(e.basis, await besetzen.lesen(e.werte, porten(anders)))).toEqual(["person"]);
  });
  it("lit libéré ? la maison a deux lits, tous deux au nom de quelqu'un : tâche pour l'Unterkunft, sans nom", async () => {
    const { b, r } = await spiel([person("SA2")]);
    const t = aktionenVon(b, r, { kennt: ALLES }).aktionen.find((y) => y.art === "aufgabe.zuweisen" && y.werte.besitzerRolle === "unterkunft");
    expect(t.werte.beschreibung).toContain("Süd"); expect(t.werte.beschreibung).not.toMatch(/Carla|Britta/);
  });
  it("un 3e lit libre : unterkunft.belegen pour Carla, la nuit du 15.12.", async () => {
    const s = weltStand(); s.unterkuenfte[0].plaetze = 3;
    const { b, r } = await spiel([person("SA2")], s);
    const e = aktionenVon(b, r, { kennt: ALLES }).aktionen.find((y) => y.art === "unterkunft.belegen");
    expect(e.werte).toMatchObject({ unterkunftId: "U1", maId: P.SA3, name: "Carla SA-3", von: "2026-12-15", bis: "2026-12-15" });
  });
  it("chaque action porte tous ses champs obligatoires et une base", async () => {
    for (const E of [[person("SA2")], [person("SI1"), person("SA1"), M.ereignis("fahrzeug", "F1")]]) {
      const { b, x } = await spiel(E, weltStand(krank("Britta SA-2")));
      for (const o of x.optionen) for (const a of aktionenVon(b, o.r, { kennt: OHNE }).aktionen) { expect(a.basis, a.art).toBeTruthy(); for (const f of pflichtVon(a.art)) expect(String(a.werte[f] ?? ""), `${a.art}.${f}`).not.toBe(""); }
    }
  });
  it("poste vide : la ligne sans personne, sinon la ligne suivante ; jamais deux fois la même", () => {
    const s = weltStand(), da = new Set();
    expect(leereZelle(s, "KW51-2026|2|1", "150", da)).toEqual({ weekTag: "KW51-2026", block: 2, tag: 1, pi: 1 });
    expect(leereZelle(s, "KW51-2026|2|1", "150", da).pi).toBe(2);
    expect(leereZelle(s, "KW51-2026|0|3", "100").pi).toBe(0);   // Nord, jeudi : les lignes existent, personne n'y est
  });
});

describe("③ ce que la main ne sait pas faire", () => {
  it("la main ne connaît pas encore plan.besetzen : une tâche à l'Einsatzleitung, avec les noms, avant le début", async () => {
    const { b, r } = await spiel([person("SA2")]), a = aktionenVon(b, r, { kennt: OHNE }), t = a.aktionen.find((y) => y.werte.besitzerRolle === "einsatzleiter");
    expect(t.werte.beschreibung).toContain("Carla SA-3 statt Britta SA-2 einsetzen"); expect(t.werte.titel).not.toMatch(/Carla|Britta/);
    expect(t.werte.deadline).toBe("2026-12-15T21:00:00.000Z");
    expect(a.direkt).toBe(0); expect(arten(a)).not.toContain("plan.senden");
  });
  it("Verstärkung et Absagen : jamais une personne supposée dans le plan, toujours une tâche", async () => {
    const { b, von } = await spiel([person("SI1")]);
    const v = aktionenVon(b, von("verstaerkung"), { kennt: ALLES });
    expect(JSON.stringify(v.aktionen)).not.toContain("verstaerkung|"); expect(arten(v)).not.toContain(BESETZEN);
    expect(v.aktionen.find((y) => y.art === "aufgabe.zuweisen").werte.beschreibung).toContain("Verstärkung von außen holen: 1 × 100 SI für „Nord“");
  });
  it("Tausch : la personne qui part est dite, son ancienne Schicht aussi", async () => {
    const { b, von } = await spiel([person("SI1")]), t = aktionenVon(b, von("tausch"), { kennt: ALLES });
    expect(t.aktionen.filter((y) => y.art === BESETZEN)).toHaveLength(1);
    expect(t.aktionen.find((y) => y.werte.besitzerRolle === "einsatzleiter").werte.beschreibung).toMatch(/Detlef SI-3 aus „Ost“ .* herausnehmen/);
  });
  it("un poste vide n'est dit qu'une fois : avec le nom de l'absent, sans « Offen bleibt » en double", async () => {
    const { b, von } = await spiel([person("SI1")]), t = aktionenVon(b, von("ersatz"), { kennt: ALLES }).aktionen.find((y) => y.werte.besitzerRolle === "einsatzleiter").werte;
    expect(t.beschreibung.match(/Nord/g)).toHaveLength(1); expect(t.titel).toContain("(1 Punkt)");
  });
  it("rien ne change : aucun bouton, une phrase", async () => {
    const { b } = await spiel([person("SA2")]);
    expect(aktionenVon(b, { zeilen: [] })).toMatchObject({ aktionen: [], grund: expect.stringContaining("nichts zu übernehmen") });
  });
});

describe("④ la main l'exécute", () => {
  it("tâche : liste, Ja, fait, Rückgängig ; sans Ja, aucune écriture", async () => {
    const { b, r } = await spiel([person("SA2")]), a = aktionenVon(b, r, { kennt: OHNE }).aktionen, { p, namen } = falscheWelt();
    const plan = await handPlan(a, { simuliertAm: "2026-12-15T11:00:00Z", titel: "x", porten: p });
    expect(plan.basisFehlt).toBe(false); expect(plan.bereit).toBe(a.length);
    expect((await handAusfuehren(plan, { ja: false, porten: p })).stand).toBe("nichts"); expect(namen()).toEqual([]);
    const e = await handAusfuehren(plan, { ja: true, porten: p });
    expect(e.stand).toBe("ganz"); expect(namen()).toEqual(a.map(() => "todoSpeichern"));
    expect((await handZurueck(e, { porten: p })).stand).toBe("zurueck");
  });
  it("Ersatz : si quelqu'un d'autre est entre-temps dans la case, rien ne part", async () => {
    const { b, r } = await spiel([person("SA2")], weltStand(krank("Britta SA-2"))), a = aktionenVon(b, r, { kennt: OHNE }).aktionen, { p, namen } = falscheWelt();   // la case factice porte « Anton Beispiel »
    const plan = await handPlan(a, { simuliertAm: "2026-12-15T11:00:00Z", porten: p });
    expect(plan.veraltet).toBe(1); expect(plan.darfStarten).toBe(false);
    expect((await handAusfuehren(plan, { ja: true, porten: p })).stand).toBe("nichts"); expect(namen()).toEqual([]);
  });
});

describe("⑤ noms et droits", () => {
  it("un profil qui ne voit pas les noms ne reçoit aucune action", async () => {
    const { b, r } = await spiel([person("SA2")], weltStand(), "mitarbeiter"), a = aktionenVon(b, r, { kennt: ALLES });
    expect(a.aktionen).toEqual([]); expect(a.grund).toContain("nicht alle Namen");
  });
});

describe("⑥ l'écran", () => {
  const Hand = { Angebot, Blatt, Regler: () => createElement("p", { "data-test-regler": "" }) };
  it("chaque possibilité a son « Übernehmen » ; sans Hand (clé AUS) : rien", async () => {
    const E = [person("SI1")], { b, r, x } = await spiel(E), namen = new Map(E.map((e) => [e.id, M.ereignisText(b, e)]));
    const p = { b, ereignisse: E, r, namen, rechnen, schluessel: "s", Zeile: () => null, start: x };
    const mit = renderToStaticMarkup(createElement(WennEinsOptionen, { ...p, Hand, am: "2026-12-15T11:00:00Z", starten() {} })), ohne = renderToStaticMarkup(createElement(WennEinsOptionen, p));
    expect(mit).toContain("data-wh-start"); expect(mit).toContain("Ohne dein Ja passiert nichts."); expect(mit).toContain("data-test-regler");
    expect(ohne).not.toMatch(/data-wh|test-regler/);
  });
  it("la carte ouverte prend la place du résultat et y reste quand l'app change dessous", () => {
    const { p } = falscheWelt(), merk = { hand: { titel: "A: Ersatz übernehmen", aktionen: [], am: "2026-12-15T11:00:00Z", stunden: 8 } };
    const B = (q) => createElement(Blatt, { ...q, porten: p });
    for (const stand of [weltStand(), null]) { const h = renderToStaticMarkup(createElement(WennEins, { stand, heute: H, jetzt: null, profil: "chefin", leser: LESER, merk, Hand: { ...Hand, Blatt: B } })); expect(h).toContain("data-wh-hand"); expect(h).not.toContain("data-we-frage"); }
  });
  it("le contenu de chaque tâche se lit avant le Ja", async () => {
    const { b, r } = await spiel([person("SA2")]), a = aktionenVon(b, r, { kennt: OHNE }).aktionen, h = renderToStaticMarkup(createElement(Blatt, { hand: { titel: "x", aktionen: a, am: null, stunden: null }, zu() {}, neu() {}, porten: falscheWelt().p }));
    expect(h).toContain('data-wh-inhalt="einsatzleiter"'); expect(h).toContain("Carla SA-3 statt Britta SA-2 einsetzen");
  });
  it("les réglages : le lieu de l'événement le plus lourd d'abord, deux au plus", () => {
    const z = (id, minuten) => ({ ursachen: [id], minuten });
    expect(reglerOrte([{ id: "a", art: "fahrzeug" }, { id: "b", art: "person" }, { id: "c", art: "bett" }], { zeilen: [z("a", 60), z("b", 480), z("c", 120)] })).toEqual(["g3", "bed.unterkunft"]);
    expect(reglerOrte([])).toEqual([]);
  });
});
