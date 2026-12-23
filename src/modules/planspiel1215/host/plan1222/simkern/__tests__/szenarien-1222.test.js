// ============================================================
//  SIMKERN 1222 — LES 16 SZENARIEN, le lundi 05:40 → 05:52 de bout en bout (test d'acceptation du concept §6), les actions
//  rejouées dans l'état brut, Prognose gegen Ist, l'entrée depuis l'app, un réglage, et la pureté du dossier.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { _readFromFuerBank } from "../../../../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../../../fuhrpark/logic.js";
import { sitzplaetze } from "../../../../../fahrgemeinschaft/logic.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { rechnen, merkNeu } from "../index.js";
import { SZENARIEN, szenarioRechnen, nachOption, beispieleWaehlen } from "../szenarien.js";
import { teil as szenen } from "../../../../../planspielFassung/direkt/teile/szenen.js";
import { prognoseMerken, prognosePruefen } from "../prognose.js";
import { eingangAusApp, gruppenAusFahrten } from "../eingang.js";
import { reglerRechnen } from "../regler.js";
import { voll, KARTE, MO, MI, DO, NORD_MO, SUED, materialWerkzeuge } from "./_woche.js";

beforeAll(() => { _readFromFuerBank(KARTE); v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze, ...materialWerkzeuge }); });
afterAll(() => { _readFromFuerBank({}); _werkzeugeLeeren(); });
const E = (mehr = {}) => ({ stand: voll(), heute: MO, jetzt: berlinMinuten(MO, "05:40"), ...mehr });

describe("① le lundi matin, de bout en bout", () => {
  it("05:40 malade → impact → 3 remplaçants → une carte → tout ensemble → 05:52 de nouveau vert, dans l'état relu", () => {
    const s = szenarioRechnen("montag", E());
    expect(s.schritte.map((x) => x.t)).toEqual(["05:40", "05:40", "05:41", "05:43", "05:44", "05:52"]);
    const [, impact, wege, karte, ja, gruen] = s.schritte;
    expect(impact.ergebnis.summe.minuten).toBe(900);
    expect(impact.ergebnis.schichten.map((x) => x.schichtId)).toEqual([NORD_MO]);
    expect(impact.ergebnis.profile.map((p) => p.key)).toEqual(expect.arrayContaining(["einsatzleiter", "lohn", "fahrgemeinschaft", "unterkunft", "lnb"]));
    expect(wege.ergebnis.optionen).toHaveLength(3);
    expect(karte.karte).toEqual({ profil: "einsatzleiter", optionen: ["option-1", "option-2", "option-3"], beste: "option-1" });
    expect(ja.option.aktionen.map((a) => a.art)).toEqual(["plan.ersatz", "plan.senden"]);
    expect(gruen.gruen).toBe(true);
    expect(gruen.ergebnis.lage.danach).toMatchObject({ minutenGefordert: 3600, minutenOffen: 0 });
    expect(gruen.ergebnis.woche).toHaveLength(4);
    expect(gruen.gedaechtnis.erwartet).toHaveLength(4);
  });
  it("sans remplaçant possible : l'histoire s'arrête honnêtement", () => {
    const antraege = ["p3", "p5", "p7"].map((id) => ({ id, typ: "urlaub", status: "genehmigt", mitarbeiterId: id, maId: id, von: MO, bis: MO }));
    const s = szenarioRechnen("montag", E({ stand: voll({ antraege }) }));
    expect(s.schritte.map((x) => x.t)).toEqual(["05:40", "05:40", "05:41", "05:43"]);
    expect(s.schritte[2].satz).toMatch(/keine Schicht zu retten/);
  });
});

describe("② ce qui est joué est ce qui s'exécute", () => {
  it("chaque option de la main, posée dans l'état brut et relue, donne les mêmes minutes ouvertes", () => {
    for (const e of [[{ art: "krank", personId: "p1", von: MO }], [{ art: "krank", personId: "p2", von: MI }], [{ art: "krank", personId: "p1", von: DO, bis: DO }, { art: "krank", personId: "p4", von: MO, bis: MO }]]) {
      const r = rechnen(E(), e);
      expect(r.optionen.length).toBeGreaterThan(0);
      for (const o of r.optionen) { const n = nachOption(E(), e, r, o); expect(n.abgelehnt).toEqual([]); expect(n.ergebnis.lage.danach.minutenOffen).toBe(o.minutenOffen); }
    }
  });
});

describe("③ les 16 Szenarien recalculent la semaine", () => {
  it("16, tous avec au moins une étape, sans nom, sans trou", () => {
    expect(Object.keys(SZENARIEN)).toHaveLength(16);
    for (const id of Object.keys(SZENARIEN)) {
      const s = szenarioRechnen(id, E({ gruppen: [{ id: "G", fahrzeugId: "F1", fahrerId: "p3", mitfahrerIds: ["p4"], segment: { von: berlinMinuten(MI, "06:00"), bis: berlinMinuten(MI, "14:00") }, engagementIds: [SUED] }] }));
      expect([id, s.gelesen, s.schreibt, s.schritte.length > 0]).toEqual([id, true, false, true]);
      for (const x of s.schritte) { expect(x.satz, id).toMatch(/[.]$/); expect(x.satz, id).not.toMatch(/undefined|null|NaN|Person p/); }
    }
  });
  it("les ids sont ceux de la ville", () => {
    const gen = readFileSync(resolve(__dirname, "../../../planspiel.gen.js"), "utf8");
    expect([...new Set([...gen.matchAll(/Z\.szenario\(\{ id: "([^"]+)"/g)].map((m) => m[1]))].sort()).toEqual(Object.keys(SZENARIEN).sort());
  });
  it("s017 : tout à la fois ; s011 : sans Verwaltung rien ne part ; Vertretung : 900 contre 0 ; s015 compte", () => {
    const t = szenarioRechnen("s017", E());
    expect(t.schritte[0].ergebnis.ereignisse.map((e) => e.art)).toEqual(["auftrag_neu", "krank", "krank", "panne", "unterkunft_weg"]);
    expect(szenarioRechnen("s011", E()).schritte[1].minutenOffen).toBe(2700);
    const g = [{ id: "G", fahrzeugId: "F1", fahrerId: "p3", mitfahrerIds: ["p4"], segment: { von: 0, bis: 1 }, engagementIds: [SUED] }];
    expect(szenarioRechnen("kette.vertretung", E({ gruppen: g })).schritte.map((x) => x.ergebnis.summe.minuten)).toEqual([900, 0]);
    const qualis = [{ maId: "p1", name: "a", ablauf: "2027-01-10" }, { maId: "p2", name: "b", ablauf: "2027-02-01" }, { maId: "p3", name: "c", ablauf: "2027-06-01" }];
    expect(szenarioRechnen("s015", E({ stand: voll({ qualis }) })).schritte[0].anzahl).toEqual({ alt: 1, neu: 2 });
  });
  it("sans plan : nicht gelesen ; semaine finie : pas de cas", () => {
    expect(szenarioRechnen("montag", E({ stand: null }))).toMatchObject({ gelesen: false, schritte: [] });
    expect(szenarioRechnen("montag", E({ jetzt: berlinMinuten("2026-12-26", "10:00") })).grund).toMatch(/keinen Fall/);
    expect(szenarioRechnen("x", E()).gelesen).toBe(false);
  });
});

describe("④ Prognose gegen Ist", () => {
  const krank = [{ art: "krank", personId: "p1", von: MO, bis: MO }];
  it("rien fait : la prévision « niemand tut etwas » est juste à 4 sur 4 ; un remplaçant posé : 900 de plus que prévu", () => {
    const r = rechnen(E(), krank), p = prognoseMerken(r);
    expect(JSON.stringify(p)).not.toMatch(/Person p/);
    const antraege = [{ id: "a", typ: "krank", status: "genehmigt", mitarbeiterId: "p1", maId: "p1", von: MO, bis: MO }];
    expect(prognosePruefen(p, voll({ antraege }))).toMatchObject({ treffer: 4, geprueft: 4, quote: 1, abweichungMinuten: 0, satz: "4 von 4 Schichten wie vorhergesagt." });
    const besser = nachOption(E(), krank, r, r.optionen[0]).stand;
    expect(prognosePruefen(p, besser)).toMatchObject({ treffer: 3, geprueft: 4, abweichungMinuten: 900 });
    expect(prognosePruefen(prognoseMerken(r, "option-1"), besser)).toMatchObject({ treffer: 4, abweichungMinuten: 0 });
  });
  it("ce qui n'est pas fini ou pas lu n'est jamais compté juste ; les heures faites remplacent le plan", () => {
    const p = prognoseMerken(rechnen(E(), []));
    expect(prognosePruefen(p, voll(), { jetzt: berlinMinuten("2026-12-22", "12:00") })).toMatchObject({ geprueft: 1, treffer: 1 });
    const q = prognosePruefen(p, voll(), { ist: { [NORD_MO]: 840 } });
    expect([q.geprueft, q.treffer, q.abweichungMinuten]).toEqual([1, 0, -60]);
    expect(prognosePruefen(null, voll()).gelesen).toBe(false);
    expect(prognosePruefen(p, null)).toMatchObject({ gelesen: false, quote: null });
  });
});

describe("⑤ l'entrée, un réglage, la pureté", () => {
  it("eingangAusApp : l'heure de Berlin, l'état tel quel, les Fahrten en groupes ; non lues = null", () => {
    const stand = voll(), e = eingangAusApp({ stand, jetzt: berlinMinuten(MO, "05:40") * 60000 });
    expect([e.heute, e.gruppen, e.stand === stand]).toEqual([MO, null, true]);
    const g = gruppenAusFahrten([{ id: "f", datum: MI, baustelle: "Süd", fahrzeugId: "F1", fahrer: { maId: "p3" }, mitfahrer: [{ maId: "p4" }] }], stand, { heute: MO });
    expect(g[0]).toMatchObject({ fahrerId: "p3", mitfahrerIds: ["p4"], engagementIds: [SUED] });
    const r = rechnen(E({ gruppen: g }), [{ art: "krank", personId: "p3", von: MI, bis: MI }]);
    expect(r.bedingungen.find((b) => b.key === "fahrt")).toMatchObject({ vorher: "gut", danach: "rot", neuRot: true });
    expect(r.kette.map((x) => x.minuten)).toEqual([0, 0, 900, 0, 0, 0, 0]);
  });
  it("reglerRechnen : l'effet au maillon du réglage ; pas calculable, fixe ou en erreur : aucun chiffre", async () => {
    const regler = { id: "frist.x", name: "Frist", wirktAuf: ["g3"] };
    const r = await reglerRechnen(regler, 2, { wirkung: async () => ({ berechenbar: true, satz: "S.", stunden: { vorher: 1, nachher: 3, differenz: 2, art: "geschaetzt" } }) });
    expect([r.summe.minuten, r.kette[2].minuten, r.marken[0].zustand, r.geschaetzt, r.schreibt]).toEqual([-120, -120, "gut", true, false]);
    for (const w of [undefined, async () => ({ berechenbar: false, satz: "Wirkung nicht berechenbar", grund: "x" }), async () => { throw new Error("x"); }]) expect(await reglerRechnen(regler, 2, { wirkung: w })).toMatchObject({ gelesen: false, summe: null, kette: null });
    expect((await reglerRechnen({ ...regler, fest: { satz: "Lohn stellst du im Lohnbereich ein." } }, 1, {})).grund).toMatch(/Lohnbereich/);
  });
  it("aucune écriture, aucun réseau, aucune horloge dans le calcul, aucune paie", () => {
    const dir = resolve(__dirname, "..");
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".js"))) {
      const code = readFileSync(resolve(dir, f), "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
      expect(code, f).not.toMatch(/sSet|supabase|fetch\(|localStorage|\.rpc\(|lohn\/|new Date\(\)|Math\.random/);
      if (f !== "eingang.js") expect(code, f).not.toMatch(/Date\.now/);
    }
  });
});

describe("les 16 scènes d'un seul coup (planspielFassung/direkt/teile/szenen.js)", () => {
  const frieren = (x, da = new Set()) => { if (!x || typeof x !== "object" || da.has(x)) return x; da.add(x); if (x instanceof Map) for (const v of x.values()) frieren(v, da); else for (const v of Object.values(x)) frieren(v, da); return Object.freeze(x); };
  it("la semaine d'avant gardée et les événements répétés : au caractère près ce que chaque scène calcule seule ; rien de gardé n'est modifié", async () => {
    const e = frieren(E()), einzeln = Object.fromEntries(Object.keys(SZENARIEN).map((id) => [id, { r: szenarioRechnen(id, e) }]));
    const { SZERG } = await szenen.rechne({ EIN: e }, {});
    expect(JSON.stringify(SZERG)).toBe(JSON.stringify(einzeln)); expect(Object.values(einzeln).filter((x) => x.r.gelesen && x.r.schritte.length).length).toBeGreaterThan(10);
  });
  it("la mémoire du moteur : gelée après le premier calcul, elle rend le même résultat pour chaque événement, et un autre état a la sienne", () => {
    const e = E(), merk = merkNeu(), B = beispieleWaehlen(e), krank = [{ art: "krank", personId: B.personId, von: B.schicht.tag, bis: B.schicht.tag }], unfall = [{ art: "unfall", personId: B.personId, schichtId: B.schicht.schichtId, von: B.schicht.tag }];
    rechnen(e, [], { merk }); const da = [...merk.get(e.stand)]; expect(da.map(([k]) => k.split("|")[0]).sort()).toEqual(["vorher", "welt"]); for (const [k, v] of da) { if (k.startsWith("welt")) frieren(v); else { frieren(v.stand0); for (const s of v.S0.values()) frieren(s); } }
    for (const ev of [krank, unfall, [], krank]) expect(JSON.stringify(rechnen(e, ev, { merk }))).toBe(JSON.stringify(rechnen(e, ev)));
    const anders = E({ stand: { ...voll(), weeks: [] } }); expect(rechnen(anders, [], { merk }).gelesen).toBe(false);
    const leer = E({ stand: voll({ blocks: [] }) }); expect(JSON.stringify(rechnen(leer, [], { merk }))).toBe(JSON.stringify(rechnen(leer, [])));
  });
});
