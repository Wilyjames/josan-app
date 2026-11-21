// ============================================================
//  SMART-FIN-1121 · LOT 3 — « Plane … ein » N'ÉCHOUE QU'APRÈS LE OUI.
//
//  VU AU NAVIGATEUR (local, ?demo=dispo, Administrator, 21.11.2026, avec
//  `josan.handeln` allumée) : « Plane Arvid Brachfeld am Montag in Germersheim
//  ein » montre le brouillon « Entwurf — wartet auf dein Ja » ; on clique
//  « Ja, ausführen » ; ALORS SEULEMENT l'écran dit « Nicht vollständig
//  ausgeführt … Auf welche Baustelle? Es fehlt der Name des Kastens. » Même
//  chose sans Schicht ce jour-là, sans ligne libre, pour un nom inconnu.
//
//  CAUSE. Le brouillon (handeln.js) ne joue avant le oui que l'ArbZG et le
//  Zwilling. La lecture du plan (`planSchichtVorbereiten`, pure) — la Schicht
//  existe-t-elle, a-t-elle une ligne libre, la personne est-elle connue — n'est
//  jouée que par `planSchreiben`, donc après le oui.
//
//  CE QUE LE BANC TIENT. Sous la clé `josan:plan_vorab_1121` allumée (« an »),
//  l'hôte offre la porte `planVorab` (handelnTueren.js, même contexte que
//  l'aperçu ArbZG, même fonction pure, RIEN n'est écrit) ; le brouillon porte
//  le refus du plan comme un contrôle « verweigert » avec le texte même que
//  `planSchreiben` aurait rendu, et il est bloqué : pas de « Ja ». Une cellule
//  trouvable n'ajoute rien et ne bloque rien. Clé éteinte : pas de porte, le
//  brouillon d'hier (témoin des cartes).
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { mitArbzgTor, PLAN_VORAB_SCHALTER, planVorabAn } from "../handelnTueren.js";
import { handelnBefehl, PRUEFUNG } from "../handeln.js";
import { zuAuftrag } from "../../../lib/assistent/auftragKatalog.js";
import { PLAN_REFUS } from "../../../lib/assistent/planTuer.js";
import { emptyBlock } from "../../../lib/woche.js";

const CLE = "josan:plan_vorab_1121";
const HANDELN = "josan.handeln";

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function kasten(titel, stunden, name = "") {
  const b = emptyBlock();
  for (const [d, u] of Object.entries(stunden)) { b.titles[d] = titel; b.days[d] = { ...b.days[d], uhrzeit: u, kunde: "Musterbahn" }; }
  const zeile = (n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (stunden[d] ? { ...leer(), funktion: "100 SI", gemeldet: n } : leer())) });
  b.pers = name ? [zeile(name), zeile("")] : [zeile("")];
  return b;
}
/** KW 40/2026, inventée : « Musterstadt Mitte » mardi 29.09, une ligne libre. */
const WEEKS = () => [{ tag: "KW40", monday: new Date(2026, 8, 28).toISOString(), blocks: [
  kasten("Musterstadt Nord", { 3: "07:00-15:00" }, "Adel Muster"),
  kasten("Musterstadt Mitte", { 1: "07:00-15:00" }),
] }];
const STAMM = { mitarbeiter: [{ id: "m1", name: "Adel Muster" }, { id: "m2", name: "Berta Muster" }] };

function host() {
  const ruf = { planSchreiben: 0 };
  const weeks = WEEKS();
  const tueren = { planSchreiben: async () => { ruf.planSchreiben += 1; return { ok: true }; }, logEreignis: async () => {} };
  const ctx = { weeks: () => weeks, anzeige: () => 0, stammdaten: () => STAMM, darf: () => ({ erlaubt: true }), drole: "einsatzleiter" };
  return { tueren, ctx, ruf, weeks };
}
const ALLE = ["planSchreiben", "planZuruecknehmen", "sende", "logEreignis", "gehZu"];
const befehlVon = (lesart) => ({ ...zuAuftrag(lesart, { tueren: ALLE }), titel: null, lesart });
const GUT = { verb: "plane", person: "Berta Muster", ort: "Musterstadt Mitte", zeit: { iso: "2026-09-29" } };
/** lecture → le refus que `planSchreiben` rendrait après le oui */
const SCHLECHT = [
  ["sans Baustelle", { ...GUT, ort: null }, PLAN_REFUS.ohne_ort],
  ["sans jour", { ...GUT, zeit: null }, PLAN_REFUS.ohne_tag],
  ["pas de Schicht ce jour-là", { ...GUT, zeit: { iso: "2026-09-30" } }, PLAN_REFUS.keine_schicht],
  ["nom inconnu", { ...GUT, person: "Niemand Hier" }, PLAN_REFUS.person_unbekannt],
  ["jour hors du plan", { ...GUT, zeit: { iso: "2027-03-01" } }, PLAN_REFUS.keine_woche],
];
const planPruefung = (b) => (b.pruefungen || []).find((p) => p.art === "plan") || null;

beforeEach(() => _readFromFuerBank(null));
afterAll(() => _readFromFuerBank(null));

describe("SMART-FIN-1121 · lot 3 — la clé", () => {
  it("son nom ; lue « an » seulement, dans un try/catch (témoin des cartes)", () => {
    expect(PLAN_VORAB_SCHALTER).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) {
      _readFromFuerBank(k); expect(planVorabAn(), JSON.stringify(k)).toBe(false);
    }
    _readFromFuerBank({ [CLE]: "an" }); expect(planVorabAn()).toBe(true);
  });
});

describe("SMART-FIN-1121 · lot 3 — clé éteinte : le brouillon d'hier", () => {
  it("les portes de l'hôte sont l'objet lui-même : pas de porte `planVorab`", () => {
    const { tueren, ctx } = host();
    _readFromFuerBank({ [HANDELN]: "ein" });
    expect(mitArbzgTor(tueren, ctx)).toBe(tueren);
    expect(mitArbzgTor(tueren, ctx).planVorab).toBeUndefined();
  });
  for (const [nom, lesart] of SCHLECHT) it(`${nom} : le brouillon attend le oui, sans contrôle du plan`, async () => {
    const { tueren, ctx } = host();
    _readFromFuerBank({ [HANDELN]: "ein" });
    const b = await handelnBefehl(befehlVon(lesart), { tueren: mitArbzgTor(tueren, ctx) });
    expect(b.wartetAufJa).toBe(true);
    expect(b.blockiert).toBe(false);
    expect(planPruefung(b)).toBeNull();
  });
});

describe("SMART-FIN-1121 · lot 3 — clé allumée : le refus du plan se dit AVANT le oui", () => {
  const AN = { [HANDELN]: "ein", [CLE]: "an" };
  it("l'hôte offre `planVorab` ; aucune autre porte ne change", () => {
    const { tueren, ctx } = host();
    _readFromFuerBank(AN);
    const t = mitArbzgTor(tueren, ctx);
    expect(typeof t.planVorab).toBe("function");
    expect(t.planSchreiben).toBe(tueren.planSchreiben);
    expect(t.logEreignis).toBe(tueren.logEreignis);
    expect(Object.keys(t).sort()).toEqual(["logEreignis", "planSchreiben", "planVorab"]);
  });
  for (const [nom, lesart, refus] of SCHLECHT) it(`${nom} : contrôle « verweigert », texte de la porte, brouillon bloqué`, async () => {
    const { tueren, ctx, ruf, weeks } = host();
    const avant = JSON.stringify(weeks);
    _readFromFuerBank(AN);
    const b = await handelnBefehl(befehlVon(lesart), { tueren: mitArbzgTor(tueren, ctx) });
    const p = planPruefung(b);
    expect(p).not.toBeNull();
    expect(p.stand).toBe(PRUEFUNG.VERWEIGERT);
    expect(p.text).toBe(refus.text);
    expect(b.blockiert).toBe(true);
    expect(ruf.planSchreiben).toBe(0);
    expect(JSON.stringify(weeks)).toBe(avant);
  });
  it("une cellule trouvable : aucun contrôle du plan en plus, rien n'est bloqué, rien n'est écrit", async () => {
    const { tueren, ctx, ruf, weeks } = host();
    const avant = JSON.stringify(weeks);
    _readFromFuerBank({ [HANDELN]: "ein" });
    const aus = await handelnBefehl(befehlVon(GUT), { tueren: mitArbzgTor(tueren, ctx) });
    _readFromFuerBank(AN);
    const an = await handelnBefehl(befehlVon(GUT), { tueren: mitArbzgTor(tueren, ctx) });
    expect(planPruefung(an)).toBeNull();
    expect(an.blockiert).toBe(false);
    expect(an.pruefungen).toEqual(aus.pruefungen);
    expect(an.entwurf).toEqual(aus.entwurf);
    expect(ruf.planSchreiben).toBe(0);
    expect(JSON.stringify(weeks)).toBe(avant);
  });
  it("sans `josan.handeln`, la clé seule ne change rien au befehl", async () => {
    const { tueren, ctx } = host();
    _readFromFuerBank({ [CLE]: "an" });
    const b0 = befehlVon(SCHLECHT[0][1]);
    expect(await handelnBefehl(b0, { tueren: mitArbzgTor(tueren, ctx) })).toBe(b0);
  });
  it("la porte de qualification manquante : `planVorab` se tait (le refus reste celui de `planSchreiben`)", async () => {
    const { tueren, ctx } = host();
    _readFromFuerBank(AN);
    const t = mitArbzgTor(tueren, { ...ctx, darf: null });
    expect(await t.planVorab({ was: "plane", person: "Berta Muster", ort: null, zeit: { iso: "2026-09-29" } })).toBeNull();
  });
});
