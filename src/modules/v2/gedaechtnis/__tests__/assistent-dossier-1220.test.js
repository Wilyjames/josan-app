// ============================================================
//  LOT concept:v2_assistent_dossier_1220 (20.12.2026, compte 3) — concept 15.3, l. 1168 : « Que s'est-il passé après ma décision ? »
//  → exécution, résultat, incertitude, suites, depuis le dossier décidé. ① pur : la réponse (jamais d'id, de montant, de nom ; « nicht gelesen »
//  pour ce que la lecture ne porte pas) ; ② la porte des domaines : clé AUS = les domaines et le routage de la base du lot (référence
//  CALCULÉE à l'exécution : anschluss/assistent.js de la base relu par git, aucune empreinte figée) ; clé AN = la question va au nouveau
//  domaine ; ③ la source : lecture seule, bureau seulement, G3 si sa clé est an ; aucune écriture. Données inventées pour le banc. UTC et Berlin.
// ============================================================
import { execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, vi, beforeAll, afterAll, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { aktiveDomaenen, wissenStellen, domainErkennen, ALLE_DOMAENEN } from "../../../../lib/assistent/wissen/stellen.js";
import { v2DomaeneDazu } from "../../anschluss/assistent.js";
import { wissenLaden } from "../../../assistent/wissen/useWissenQuellen.js";
import { ASSISTENT_DOSSIER_SCHALTER, nachDossierAn, nachDossierAntwort, letztesEntschiedenes, nachDossierDomaenen, V2_DOSSIER_DOMAENE } from "../nachDossier1220.js";
import { dossierLaden, dossierQuelleDazu } from "../nachDossierQuelle1220.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const BASIS_SHA = "a119ce6601";   // la tête du lot 2 : anschluss/assistent.js y est tel qu'en prod 437ee538df
const REF = join(HIER, "..", "..", "anschluss", "assistent.vor-dossier-1220.js");
let vorher;
beforeAll(async () => {
  const t = execFileSync("git", ["show", `${BASIS_SHA}:src/modules/v2/anschluss/assistent.js`], { encoding: "utf8", maxBuffer: 1 << 24 });
  if (!t.includes("export function v2DomaeneDazu")) throw new Error("référence « avant » illisible");
  writeFileSync(REF, t);
  vorher = (await import(/* @vite-ignore */ REF)).v2DomaeneDazu;
});
afterAll(() => { if (existsSync(REF)) unlinkSync(REF); });
afterEach(() => schalterLeserSetzen(null));

const WISSEN = "josan:wissen_voll_1213", V2A = "concept:v2_assistent_1218";
const karte = (...k) => schalterLeserSetzen(() => Object.fromEntries(k.map((x) => [x, "an"])));
const FRAGE = "Was ist nach meiner Entscheidung passiert?";
const JETZT = Date.UTC(2026, 11, 20, 9, 0);
const basis = { objekt: "Baustelle B-7", phase: "entschieden", gewaehlt: "var-a", effekt: "wartet_ja", mandat: { ziel: "Schicht B besetzt" },
  optionen: [{ id: "var-a", name: "Erinnern" }], diagnose: { quellen: { wochenplan: "gelesen" }, fehlendeLesung: [] }, verlauf: [{ nach: "gespeichert" }] };
const ALT = { ...basis, id: "ent-0000000000000001", entschieden_am: "2026-12-10T10:00:00Z", auftrag: { id: "a0", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-10T11:00:00Z" } };
const NEU = { ...basis, id: "ent-0000000000000002", entschieden_am: "2026-12-18T20:05:00Z", auftrag: { id: "a1", status: "ausgefuehrt", ausgefuehrt_am: "2026-12-18T21:30:00Z", rueckgaengig_am: null } };
const OFFEN = { ...basis, id: "ent-0000000000000003", phase: "gespeichert", gewaehlt: null, entschieden_am: null };
const MESS = { entscheidung_id: NEU.id, ergebnis: "weniger Ausfälle", population: "Schicht B", referenzzeit: "KW 51", quelle: "Wochenplan" };
const welt = (v2_dossiers) => ({ jetzt: JETZT, wissen: v2_dossiers === "fehlt" ? {} : { v2_dossiers } });
const P = { text: FRAGE };
const text = (a) => [a.kopf, ...a.zeilen.map((z) => z.text), a.grenze].join("\n");

describe("① pur : die Antwort aus dem Dossier", () => {
  it("das zuletzt entschiedene Dossier (nicht das offene, nicht das ältere)", () => {
    expect(letztesEntschiedenes([ALT, NEU, OFFEN]).id).toBe(NEU.id);
    expect(letztesEntschiedenes([OFFEN])).toBe(null); expect(letztesEntschiedenes(null)).toBe(null);
  });
  it("Ausführung, Ergebnis, Unsicherheit, Suite — mit Messung", () => {
    const a = nachDossierAntwort(P, welt({ dossiers: [ALT, NEU, OFFEN], messungen: { [NEU.id]: [MESS] } }));
    expect(a.gemessen).toBe(true);
    expect(a.kopf).toBe("Dein letztes entschiedenes Dossier: Ausgeführt.");
    expect(a.zeilen.map((z) => z.text)).toEqual([
      "Entscheidung: Baustelle B-7 · gewählt: Erinnern · entschieden am 18.12.2026 21:05",
      "Ausführung: Ausgeführt am 18.12.2026 22:30 · Vom Ausführer der Vernetzung erledigt",
      "Ergebnis: weniger Ausfälle (Schicht B, KW 51; Quelle: Wochenplan)",
      "Unsicherheit: Wirkung außerhalb des Dossiers: nicht gelesen",
      "Suite — Restvorfälle: nicht gelesen · Wiederaufnahme: nicht nötig · Korrektur: keine · Lektion: nicht gelesen · Wirtschaft: 1 Messung erfasst",
    ]);
    expect(a.rahmen.umfang).toBe("Zuletzt entschiedenes Dossier"); expect(a.rahmen.ausgefuehrt).toBe(false);
    expect(a.rahmen.fehlendeDaten).toEqual(["Lektion nicht gelesen", "Restvorfälle nicht gelesen"]);
  });
  it("ohne G3 : « Ergebnis: nicht gelesen » ; G3 an, keine Messung : « nicht gemessen » ; nie ein Gewinn erfunden", () => {
    const ohne = nachDossierAntwort(P, welt({ dossiers: [NEU], messungen: null }));
    expect(text(ohne)).toContain("Ergebnis: nicht gelesen"); expect(ohne.rahmen.fehlendeDaten).toContain("Ergebnis nicht gelesen");
    const leer = nachDossierAntwort(P, welt({ dossiers: [NEU], messungen: {} }));
    expect(text(leer)).toContain("Ergebnis: nicht gemessen"); expect(text(leer)).toContain("Wirkung außerhalb des Dossiers: nicht gelesen; Ergebnis: nicht gemessen");
  });
  it("Fehler, wartend, Quelle nicht gelesen : die Unsicherheit sagt es", () => {
    const f = nachDossierAntwort(P, welt({ dossiers: [{ ...NEU, auftrag: { status: "fehler" } }], messungen: {} }));
    expect(text(f)).toContain("Der Ausführer meldet einen Fehler; was davon schon geschehen ist: nicht gelesen");
    expect(text(f)).toContain("Restvorfälle: Auftrag nicht ausgeführt (Fehler beim Ausführen)");
    expect(text(nachDossierAntwort(P, welt({ dossiers: [{ ...NEU, auftrag: { status: "wartet_ja" } }], messungen: {} })))).toContain("Unsicherheit: Der Auftrag ist noch nicht ausgeführt");
    const q = nachDossierAntwort(P, welt({ dossiers: [{ ...NEU, diagnose: { quellen: { fahrzeuge: "nicht gelesen" }, fehlendeLesung: ["fahrzeuge"] } }], messungen: {} }));
    expect(text(q)).toContain("Quellen der Diagnose nicht gelesen: fahrzeuge"); expect(q.rahmen.fehlendeDaten).toContain("fahrzeuge nicht gelesen");
    expect(text(nachDossierAntwort(P, welt({ dossiers: [{ ...NEU, auftrag: null }], messungen: {} })))).toContain("Der Auftrag der Vernetzung ist nicht gelesen");
  });
  it("noch nicht gelesen, Lesefehler, kein Dossier, andere Frage : nie « 0 » und nie erfunden", () => {
    expect(nachDossierAntwort(P, welt("fehlt")).kopf).toBe("Entscheidungen: noch nicht gelesen.");
    expect(nachDossierAntwort(P, welt(null))).toMatchObject({ gemessen: false, kopf: "Entscheidungen: nicht gelesen." });
    expect(nachDossierAntwort(P, welt({ dossiers: [OFFEN], messungen: null }))).toMatchObject({ gemessen: true, kopf: "Es ist noch keine Entscheidung gespeichert.", zeilen: [] });
    expect(nachDossierAntwort({ text: "Wie viele Schichten?" }, welt({ dossiers: [NEU] })).gemessen).toBe(false);
    expect(nachDossierAntwort(undefined, undefined).gemessen).toBe(false);
  });
  it("keine Kennung, kein Betrag, keine Paie ; ein Betrag im freien Text wird nicht gezeigt", () => {
    const a = nachDossierAntwort(P, welt({ dossiers: [{ ...NEU, objekt: "Miete 4.500 € zahlen", optionen: [{ id: "var-a", name: "Zahlen 300 EUR" }] }], messungen: { [NEU.id]: [{ ...MESS, ergebnis: "gespart 1.200,50 €" }] } }));
    const t = text(a);
    expect(t).not.toMatch(/ent-[0-9a-f]{16}|\ba[0-9]\b|\d\s*(€|EUR)/); expect(t).toContain("Betrag nicht freigegeben");
  });
});

describe("② die Porte der Domänen", () => {
  const FRAGEN = [FRAGE, "Was ist nach der Entscheidung passiert?", "Welche Schichten sind diese Woche nicht möglich?", "Welche Entscheidungen muss ich vor 12 Uhr treffen?", "Soll ich Personal einstellen?", "Wer fehlt heute?", "Wie viele Doppelbelegungen gibt es?"];
  const KONTEXT = { drole: "chefin" };
  it("AUS : dieselben Domänen und dasselbe Routing wie in der Basis (Referenz jetzt berechnet), « an » als Text und Wurf auch", () => {
    for (const k of [[WISSEN, V2A], [WISSEN, V2A, "x"]]) {
      karte(...k);
      expect(nachDossierAn()).toBe(false); expect(nachDossierDomaenen()).toEqual([]);
      const heute = aktiveDomaenen(), davor = vorher(ALLE_DOMAENEN, () => true);
      expect(heute.map((d) => d.id)).toEqual(davor.map((d) => d.id));
      for (const f of FRAGEN) expect(domainErkennen(f, heute) && domainErkennen(f, heute).id).toBe(domainErkennen(f, davor) && domainErkennen(f, davor).id);
    }
    schalterLeserSetzen(() => ({ [WISSEN]: "an", [V2A]: "an", [ASSISTENT_DOSSIER_SCHALTER]: "aus" }));
    expect(nachDossierDomaenen()).toEqual([]);
    schalterLeserSetzen(() => { throw new Error("x"); }); expect(nachDossierAn()).toBe(false);
    const X = [{ id: "a" }]; expect(v2DomaeneDazu(X, () => false)).toBe(X);
    expect(vorher(X, () => false)).toBe(X);
  });
  it("AN : die Frage geht an das neue Domäne ; die anderen Fragen bleiben wie in der Basis", () => {
    karte(WISSEN, V2A, ASSISTENT_DOSSIER_SCHALTER);
    expect(nachDossierDomaenen()).toEqual([V2_DOSSIER_DOMAENE]);
    const an = aktiveDomaenen(), davor = vorher(ALLE_DOMAENEN, () => true);
    expect(an.map((d) => d.id)).toEqual([davor[0].id, V2_DOSSIER_DOMAENE.id, ...davor.slice(1).map((d) => d.id)]);
    expect(domainErkennen(FRAGE, an).id).toBe(V2_DOSSIER_DOMAENE.id);
    expect(domainErkennen("Was ist nach der Entscheidung passiert?", an).id).toBe(V2_DOSSIER_DOMAENE.id);
    for (const f of FRAGEN.slice(2)) expect(domainErkennen(f, an) && domainErkennen(f, an).id).toBe(domainErkennen(f, davor) && domainErkennen(f, davor).id);
    const r = wissenStellen(FRAGE, KONTEXT, welt({ dossiers: [NEU], messungen: {} }));
    expect(r.antwort.domain).toBe(V2_DOSSIER_DOMAENE.id);
    expect(r.antwort.kopf).toBe("Dein letztes entschiedenes Dossier: Ausgeführt.");
    expect(r.antwort.zeilen.length).toBe(5);
  });
  it("AN, ein Mitarbeiter ohne die Ansicht : kein Recht, keine Antwort", () => {
    karte(WISSEN, V2A, ASSISTENT_DOSSIER_SCHALTER);
    const r = wissenStellen(FRAGE, { drole: null, person: { name: "Du" } }, welt({ dossiers: [NEU], messungen: {} }));
    expect(r.refus && r.refus.code).toBe("kein_recht");
  });
});

describe("③ die Quelle : lesen, nur das Büro, nichts schreiben", () => {
  const SPEICHER = "concept:v2_dossier_1218", G3 = "v2audit:g3_messung_1218";
  const dienste = (o = {}) => { const aufrufe = [];
    return { aufrufe, rpc: vi.fn(async (name) => { aufrufe.push(name); if (name === "zwilling_entscheidungen_lesen") return [ALT, NEU, OFFEN];
      if (name === "zwilling_entscheidung_messungen_lesen") return [MESS]; return { fehler: true, code: "42883" }; }),
      recht: () => true, buero: () => true, bueroProfile: ["master"], ...o }; };
  it("AUS : dossierQuelleDazu rend dieselbe Liste (Identität) ; AN und V2-Assistent an : eine Quelle mehr", () => {
    const Q = { a: async () => 1 };
    karte(WISSEN, V2A); expect(dossierQuelleDazu(Q)).toBe(Q);
    karte(WISSEN, ASSISTENT_DOSSIER_SCHALTER); expect(dossierQuelleDazu(Q)).toBe(Q);   // ohne den V2-Assistenten : nichts
    karte(WISSEN, V2A, ASSISTENT_DOSSIER_SCHALTER);
    const Q2 = dossierQuelleDazu(Q); expect(Object.keys(Q2)).toEqual(["a", "v2_dossiers"]); expect(Q2.a).toBe(Q.a);
    expect(dossierQuelleDazu(Q, () => { throw new Error("x"); })).toBe(Q);
  });
  it("Büro : die Dossiers und (G3 an) die Messungen der entschiedenen, nur Lesen", async () => {
    karte(SPEICHER, G3); const d = dienste();
    const r = await dossierLaden({}, d);
    expect(r.dossiers.map((x) => x.id)).toEqual([ALT.id, NEU.id, OFFEN.id]);
    expect(r.messungen).toEqual({ [NEU.id]: [MESS] });
    expect(d.aufrufe).toEqual(["zwilling_entscheidungen_lesen", "zwilling_entscheidung_messungen_lesen"]);
    karte(SPEICHER); const d2 = dienste(); const r2 = await dossierLaden({}, d2);
    expect(r2.messungen).toBe(null); expect(d2.aufrufe).toEqual(["zwilling_entscheidungen_lesen"]);
  });
  it("ohne Recht, nicht im Büro, Schlüssel des Dossiers aus, Lesefehler : null, ohne Aufruf wo möglich", async () => {
    karte(SPEICHER); let d = dienste({ recht: () => false });
    expect(await dossierLaden({}, d)).toBe(null); expect(d.aufrufe).toEqual([]);
    d = dienste({ buero: () => false }); expect(await dossierLaden({}, d)).toBe(null); expect(d.aufrufe).toEqual([]);
    d = dienste({ recht: () => { throw new Error("x"); } }); expect(await dossierLaden({}, d)).toBe(null); expect(d.aufrufe).toEqual([]);
    karte(); d = dienste(); expect(await dossierLaden({}, d)).toBe(null); expect(d.aufrufe).toEqual([]);
    karte(SPEICHER); d = dienste({ rpc: vi.fn(async () => ({ fehler: true, code: "42501" })) }); expect(await dossierLaden({}, d)).toBe(null);
  });
  it("durch wissenLaden bis zur Antwort : die Frage wird aus dem gelesenen Dossier beantwortet", async () => {
    karte(WISSEN, V2A, ASSISTENT_DOSSIER_SCHALTER, SPEICHER, G3); const d = dienste();
    const wissen = await wissenLaden({}, { v2_dossiers: (c) => dossierLaden(c, d) });
    const r = wissenStellen(FRAGE, { drole: "chefin" }, { jetzt: JETZT, wissen });
    expect(r.antwort.domain).toBe(V2_DOSSIER_DOMAENE.id);
    expect(r.antwort.zeilen.map((z) => z.text)).toContain("Ergebnis: weniger Ausfälle (Schicht B, KW 51; Quelle: Wochenplan)");
    expect(d.aufrufe.every((n) => /_lesen$/.test(n))).toBe(true);
  });
});
