// ============================================================
//  PLANSPIEL · WENN-EINS P6 (C2, 22.12.2026, clé planspiel:plan_konzept_1222) — 05:40 → 05:52 sur l'ÉTAT PRÉSENT : Schicht, LN,
//  Fahrt, lit ; les heures sans la Pause. Valeurs À LA MAIN sur la semaine inventée de SIM-KERN (Süd Mi 06–14 : p3 + p4, F1, H1).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { berlinMinuten } from "../../../v2/kern/zeit.js";
import * as M from "../wennEinsModell1222.js";
import * as H from "../wennEinsHeute1222.js";
import { optionenRechnen } from "../wennEinsOptionen1222.js";
import { gesamtPruefen } from "../../../v2/szenario/gesamt.js";
import { WennEins } from "../WennEins1222.jsx";
import { WennEinsHeute } from "../WennEinsHeute1222.jsx";
import { voll, KARTE, MO, SUED } from "../plan1222/simkern/__tests__/_woche.js";
import { weltStand, H as TAG, P, LESER, leserMit } from "./_wennEinsWelt.js";

const jetzt = berlinMinuten(MO, "05:40"), basis = (o = {}, st = voll()) => M.basisLesen(st, { heute: MO, jetzt, profil: "chefin", leser: LESER, netto: true, ...o });
const fahrt = { id: "fg1", datum: "2026-12-23", baustelle: "Süd", fahrzeugId: "F1", fahrer: { maId: "p3" }, mitfahrer: [{ maId: "p4" }] };
const spiel = (Q = { lnState: {}, fahrten: [fahrt] }, b = basis(), pid = "p3") => H.heuteSpielen(b, { schichtId: SUED, personId: pid }, Q, { jetzt });
const folge = (x, was) => x.schritte[1].folgen.find((f) => f.was === was).text;
beforeEach(() => schalterLeserSetzen(() => KARTE));
afterEach(() => schalterLeserSetzen(null));

describe("05:40 → 05:52 sur l'état présent", () => {
  it("propose la première Schicht du matin (Süd Mi 06:00), pas la nuit de Nord", () => {
    expect(H.vorschlag(H.schichtenWahl(basis()))).toEqual({ schichtId: SUED, personId: "p3" });
  });
  it("p3 malade : 2 × 7,5 Std. ouvertes, puis un remplaçant, puis de nouveau couvert", () => {
    const x = spiel();
    expect(x.schritte.map((s) => s.uhr)).toEqual(["05:40", "05:40", "05:41", "05:43", "05:44", "05:52"]);
    expect(x.werte.offen).toBe(900); expect(x.werte.optionen).toBeGreaterThan(0); expect(x.werte.gruen).toBe(true);
    expect(folge(x, "Schicht")).toBe("15 Std. von 15 Std. sind nicht gedeckt.");
    expect(folge(x, "Leistungsnachweis")).toBe("Entsteht erst nach der Schicht. Ohne Ersatz fehlen darin 15 Std.");
    expect(folge(x, "Fahrt")).toBe("Fährt die Fahrgemeinschaft: 1 Person steht ohne Fahrer da. Hat das Fahrzeug XX-1: jemand anders muss es übernehmen.");
    expect(folge(x, "Bett")).toBe("Bett in Haus Süd, belegt bis Do 24.12.2026: wird nicht gebraucht.");
  });
  it("un LN déjà là est nommé ; un passager libère une place", () => {
    expect(folge(spiel({ lnState: { [SUED]: { st: "angefordert" } }, fahrten: [fahrt] }), "Leistungsnachweis")).toMatch(/liegt schon einer vor \(angefordert\)/);
    expect(folge(spiel(undefined, undefined, "p4"), "Fahrt")).toBe("Fährt mit: ein Platz wird frei.");
  });
  it("non lu = « nicht gelesen », sans droit = « keine Berechtigung », jamais un zéro", () => {
    const x = spiel({ lnState: null, fahrten: null }, basis({}, voll({ unterkuenfte: null })));
    expect(folge(x, "Leistungsnachweis")).toBe("nicht gelesen"); expect(folge(x, "Fahrt")).toMatch(/^Fahrgemeinschaft: nicht gelesen\./); expect(folge(x, "Bett")).toBe("nicht gelesen");
    const y = spiel(undefined, basis({ leser: leserMit(["fuhrpark", "unterkunft"]) }));
    expect(folge(y, "Fahrt")).toBe("keine Berechtigung"); expect(folge(y, "Bett")).toBe("keine Berechtigung");
  });
  it("l'état de l'app n'est jamais touché ; aucun id interne à l'écran", () => {
    const st = voll(), vor = JSON.stringify(st), x = spiel(undefined, basis({}, st));
    expect(JSON.stringify(st)).toBe(vor); expect(JSON.stringify(x.schritte.map((s) => [s.titel, s.text, s.zeilen, s.folgen]))).not.toMatch(/"p\d|KW52|undefined|NaN|option-/);
  });
  it("les Fahrten : les deux listes de l'app ; une lecture en faute rend null", async () => {
    const R = (a, b) => async () => ({ FAHRG_KEY: "a", FAHRGN_KEY: "b", fahrgemeinschaftRepository: { liste: a }, fahrgemeinschaftenRepository: { liste: b } });
    const eins = async () => [{ id: "x", datum: "2026-12-23", baustelle: "Süd", fahrerId: "p3", mitfahrer: [] }], zwei = async () => [{ id: "y", status: "Bestätigt", datum: "2026-12-23", baustelle: "Süd", fahrer: { maId: "p4" }, mitfahrer: [] }, { id: "z", status: "Vorschlag", datum: "2026-12-23", baustelle: "Süd", fahrer: { maId: "p1" } }];
    const q = await H.quellenLesen({ laden: R(eins, zwei), fehler: async () => ({ leseFehlerFuer: () => null }), speicher: async () => ({ sGet: async () => null }) });
    expect(q.fahrten.map((f) => f.fahrer.maId)).toEqual(["p3", "p4"]); expect(q.lnState).toBe(null);
    expect((await H.quellenLesen({ laden: R(eins, zwei), fehler: async () => ({ leseFehlerFuer: () => ({ key: "a" }) }) })).fahrten).toBe(null);
    expect((await H.quellenLesen({ laden: R(eins, async () => { throw new Error("x"); }) })).fahrten).toBe(null);
  });
});

describe("le LN", () => {
  const R = async () => { throw new Error("pas ici"); }, sp = (x) => async () => ({ sGet: async () => x }), ok = async () => ({ leseFehlerFuer: () => null });
  it("celui de la ville d'abord, sinon la lecture du Leitstand ; en faute : null", async () => {
    expect((await H.quellenLesen({ ln: () => ({ a: 1 }), laden: R, fehler: ok, speicher: sp({ b: 1 }) })).lnState).toEqual({ a: 1 });
    expect((await H.quellenLesen({ laden: R, fehler: ok, speicher: sp({ b: 1 }) })).lnState).toEqual({ b: 1 });
    expect((await H.quellenLesen({ laden: R, fehler: async () => ({ leseFehlerFuer: () => ({}) }), speicher: sp({ b: 1 }) })).lnState).toBe(null);
  });
});

describe("dans l'écran", () => {
  const html = (o) => renderToStaticMarkup(createElement(WennEins, { stand: weltStand(), heute: TAG, jetzt: berlinMinuten(TAG, "12:00"), profil: "chefin", leser: LESER, merk: {}, ...o }));
  it("sans la clé : absent ; avec : la Schicht et la personne se choisissent", () => {
    expect(html({})).not.toContain("data-wt"); const h = html({ Heute: WennEinsHeute, mehr: true });
    expect(h).toContain("data-wt-start"); expect(h).toContain("Do 17.12.2026, 08:00–16:00 Uhr"); expect(h).not.toMatch(/<select|undefined/);
  });
  it("un événement choisi : le récit laisse la place au résultat", () => {
    expect(html({ Heute: WennEinsHeute, mehr: true, merk: { ereignisse: [M.ereignis("person", P.SI1)] } })).not.toContain("data-wt=");
  });
});

describe("l'absence d'un seul jour", () => {
  const b = () => M.basisLesen(weltStand(), { heute: TAG, profil: "chefin", leser: LESER, netto: true });
  it("Detlef seulement le 17. : West manque, Ost (le 15.) reste ; toute la semaine : les deux", () => {
    const x = M.durchspielen(b(), [M.ereignis("person", P.SI3, { tag: "2026-12-17" })]), y = M.durchspielen(b(), [M.ereignis("person", P.SI3)]);
    expect(x.zeilen.filter((z) => z.weg.length).map((z) => z.wo)).toEqual(["West"]); expect(y.zeilen.filter((z) => z.weg.length).map((z) => z.wo)).toEqual(["Ost", "West"]);
    expect(x.nachher.nichtMoeglich).toBe(0); expect(M.ereignisText(b(), M.ereignis("person", P.SI3, { tag: "2026-12-17" }))).toBe("Detlef SI-3 fällt am Do 17.12.2026 aus");
  });
});

describe("une case du plan sans id", () => {
  const ohneId = (st, k) => { for (const bl of st.weeks[0].blocks) for (const p of bl.pers) for (const z of p.perDay) if (z.maId === P[k]) { delete z.maId; z.gemeldet = st.sd.mitarbeiter.find((m) => m.id === P[k]).name; } return st; };
  const lies = (st) => M.basisLesen(st, { heute: TAG, profil: "chefin", leser: LESER });
  it("Detlef sans id : une seule personne, jamais son propre Ersatz", () => {
    const b = lies(ohneId(weltStand(), "SI3")), r = M.durchspielen(b, [M.ereignis("person", P.SI3)]);
    expect(M.auswahl(b, "person").eintraege.filter((x) => x.name === "Detlef SI-3")).toHaveLength(1);
    expect(r.zeilen.map((z) => z.wo)).toContain("West"); expect(r.zeilen.flatMap((z) => z.ersatz)).not.toContain("Detlef SI-3");
  });
  it("un nom en double : dit, et aucune des deux personnes proposée à ce moment", () => {
    const st = ohneId(weltStand(), "SA3"); st.sd.mitarbeiter.push({ id: "p99", name: "Carla SA-3", kuerzel: "K2", gesperrteFunktionen: ["100"] }); st.verf.p99 = st.verf.p13;
    const r = M.durchspielen(lies(st), [M.ereignis("person", P.SI3)]);
    expect(r.hinweise.join(" ")).toMatch(/steht mehrmals in den Stammdaten/); expect(r.zeilen.flatMap((z) => z.ersatz)).not.toContain("Carla SA-3");
  });
});

describe("les heures sans la Pause (netto)", () => {
  it("Bernd fällt aus : 2 × 7,5 = 15 Std. ; sans la clé 16 Std., comme avant", () => {
    const r = (netto) => M.durchspielen(M.basisLesen(weltStand(), { heute: TAG, profil: "chefin", leser: LESER, netto }), [M.ereignis("person", P.SI1)]);
    expect(r(false).nachher.minutenNichtMoeglich).toBe(960); expect(r(true).nachher.minutenNichtMoeglich).toBe(900); expect(r(true).nachher.minuten).toBe(56 / 8 * 450);
  });
});

describe("P8 · une seule réponse : la personne annoncée à 05:43 est celle que « Übernehmen » inscrit", () => {
  const rechnen = async (w) => gesamtPruefen(w), b = basis(), x = spiel(undefined, b), tag = "2026-12-23";
  const E = (wege) => [M.ereignis("person", "p3", { tag, wege })];
  it("chaque proposition du récit est rejouée telle quelle, dans le même ordre", async () => {
    expect(x.wege.length).toBeGreaterThan(0);
    const y = await optionenRechnen(b, E(x.wege), M.durchspielen(b, E(x.wege)), { rechnen });
    expect(y.optionen[0].wer).toBe(M.nameVon(b, x.wege[0].rid));
    expect(x.schritte.find((s) => s.uhr === "05:43").text).toContain(y.optionen[0].wer);
    expect(y.optionen[0].r.roh.je.get(SUED).ersatz).toEqual([x.wege[0].rid]);
  });
  it("une autre personne que celle du calcul libre est respectée, sans se dire « plan protégé »", async () => {
    const frei = M.durchspielen(b, E([])), jetztWer = [...frei.roh.je.values()].flatMap((z) => z.ersatz), v = frei.roh.g.personal.verdikte.find((z) => z.engagementId === SUED);
    const posten = v.detail.teams.flatMap((t) => t.posten).find((p) => jetztWer.includes(p.ressourceId)), andere = posten.kandidaten.find((k) => k.zulaessig && k.ressourceId !== posten.ressourceId && !k.gruende.includes("IN_LOESUNG_ANDERSWO"));
    expect(andere).toBeTruthy();
    const r = M.durchspielen(b, E([]), { eingriff: { setzen: [{ rid: andere.ressourceId, eid: SUED, rolle: posten.funktion }] } });
    expect(r.roh.je.get(SUED).ersatz).toEqual([andere.ressourceId]);
  });
  it("une personne non admissible n'est jamais proposée de force : le calcul libre reprend", async () => {
    const w = [{ rid: "gibtesnicht", eid: SUED, rolle: x.wege[0].rolle }], frei = M.durchspielen(b, E(w)), y = await optionenRechnen(b, E(w), frei, { rechnen });
    expect(y.optionen[0].r).toBe(frei);
  });
  it("un véhicule manquant se dit déjà à 05:52", () => {
    const z = H.mitGesamt(x, { zeilen: [{ id: SUED, fehlt: ["1 × Fahrzeug"] }] }, SUED), s = z.schritte.at(-1);
    expect(s.titel).toBe("Die Person ist gefunden, etwas fehlt noch"); expect(s.text).toBe("Es fehlt noch: 1 × Fahrzeug."); expect(z.werte.gruen).toBe(false);
    expect(H.mitGesamt(x, { zeilen: [{ id: SUED, fehlt: [] }] }, SUED)).toBe(x); expect(H.mitGesamt(x, { fehler: "x" }, SUED)).toBe(x);
  });
});
