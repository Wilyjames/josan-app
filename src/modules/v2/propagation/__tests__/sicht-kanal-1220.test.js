// §10.2 / §16.5 · lot 19 (compte 3, 20.12.2026) — clé concept:v2_sicht_kanal_1220 : le MÊME périmètre par chantier partout —
// écrans (lot 18), export, historique (Ergebnis : dossiers stockés), assistant (Josan V2). Décision du Chef (20.12, 21:22Z) :
// un chantier caché → seulement « nicht verfügbar », sans nom, sans personne, sans motif ni horaire. Données INVENTÉES
// (_echtWelt : Nord, Süd, Ost, West ; MA-03 seulement à Süd). Ici Süd est caché. Un test négatif par canal.
import { describe, it, expect, afterEach, afterAll } from "vitest";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../anschluss/__tests__/_rechte.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { leserAus } from "../../anschluss/sicht.js";
import { _laufLeeren } from "../../anschluss/echt.js";
import { v2Antworten } from "../../anschluss/assistent.js";
import { V2_SICHT_BAUSTELLE, baustellenIndex, mitBaustellen1220, _baustellenLeeren1220 } from "../../anschluss/baustelleSicht1220.js";
import { V2_SICHT_KANAL, v2SichtKanalAn, fuerKanal, kanalSicht, NICHT_VERFUEGBAR } from "../sichtbarkeit.js";
import { ergebnisLesen, ergebnisEchtInhalt } from "../../ansicht/ergebnis/echt.js";

const HEUTE_MS = Date.parse("2026-12-16T09:00:00Z");
const STAND = echtStand();
const SICHTBAR = baustellenIndex(["Nord", "Ost", "West"]);
const BEIDE = { [V2_SICHT_BAUSTELLE]: "an", [V2_SICHT_KANAL]: "an" };
const NUR18 = { [V2_SICHT_BAUSTELLE]: "an" };
afterEach(() => { schalterLeserSetzen(null); _laufLeeren(); _baustellenLeeren1220(); });
afterAll(() => rechteLeeren());

const VERBOTEN = [/Süd/i, /MA-03/, /\be03\b/, /KW51-2026\|1\|/];
const pruefe = (x, wo) => { const s = JSON.stringify(x); for (const r of VERBOTEN) expect(s, `${wo} : ${r}`).not.toMatch(r); };
const leser = (karte = BEIDE, profil = "einsatzleiter") => { alsProfil(profil); schalterLeserSetzen(() => karte); return mitBaustellen1220(leserAus({ profil }), SICHTBAR); };
const welt = (L) => ({ leser: L, data: { weeks: STAND.weeks, stammdaten: STAND.sd }, verfuegbarkeit: STAND.verf, antraege: [], qualis: STAND.qualis, jetzt: HEUTE_MS });

// Un export inventé (lignes de tableau) et un historique inventé (dossiers stockés) qui nomment Süd.
const EXPORT = [
  { baustelle: "Nord", zeit: "Mo 14.12., 22–6 Uhr", person: "MA-01", grund: "zu bestätigen" },
  { baustelle: "Süd", zeit: "Mo 14.12., 22–6 Uhr", person: "MA-03", grund: "Baustelle Süd · Mo 14.12., 22–6 Uhr" },
  { baustelle: "Ost", zeit: "Mi 16.12., 6–14 Uhr", person: "MA-04", grund: "MA-01 auch auf Baustelle Süd · Mo 14.12., 22–6 Uhr" },
];
const DOSSIERS = [
  { id: "ent-0000000000000001", objekt: "Baustelle Nord · Mo 14.12.", phase: "entschieden", auftrag: { status: "ausgefuehrt" } },
  { id: "ent-0000000000000002", objekt: "Baustelle Süd · Mo 14.12.", phase: "entschieden", auftrag: { status: "ausgefuehrt" }, baustelle: "Süd" },
  { id: "ent-0000000000000003", objekt: "Baustelle Süd · Di 15.12.", phase: "offen" },
];

describe("① clé AUS = octet identique (et rien n'est calculé)", () => {
  it("la clé : absente ou ≠ « an » → AUS", () => {
    schalterLeserSetzen(() => ({})); expect(v2SichtKanalAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_SICHT_KANAL]: "aus" })); expect(v2SichtKanalAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_SICHT_KANAL]: "an" })); expect(v2SichtKanalAn()).toBe(true);
  });
  it("AUS : kanalSicht rend le MÊME objet ; fuerKanal « verlauf » reste fermé (null) comme hier", () => {
    const L = leser(NUR18);
    for (const k of ["export", "verlauf", "assistent"]) expect(kanalSicht(EXPORT, L, k)).toBe(EXPORT);
    expect(fuerKanal({ id: "x", zustand: "bereit", domaene: "personal" }, { profil: "chefin" }, {}, "verlauf")).toBe(null);
  });
  it("AUS : l'assistant et l'historique rendent à l'octet ce que rend le code d'hier", async () => {
    for (const karte of [{}, NUR18, { [V2_SICHT_KANAL]: "aus" }]) {
      const L = leser(karte);
      const a = JSON.stringify(v2Antworten({ text: "Wie sieht die Woche aus?" }, welt(L)));
      schalterLeserSetzen(() => ({ ...karte, [V2_SICHT_KANAL]: "aus" }));
      expect(JSON.stringify(v2Antworten({ text: "Wie sieht die Woche aus?" }, welt(L)))).toBe(a);
      const rpc = async () => ({ zeilen: [] });
      const g = await ergebnisLesen({ rpc, dossierLesen: async () => ({ lief: true, dossiers: DOSSIERS }), messungenLesen: async () => ({ lief: true, je: {} }), leser: () => L });
      expect(g.dossiers).toBe(DOSSIERS);
    }
  });
});

describe("② AN : un test négatif par canal (rien du chantier caché ne sort)", () => {
  it("EXPORT : la ligne de Süd ne sort pas ; un texte qui nomme Süd → « nicht verfügbar »", () => {
    const L = leser();
    expect(JSON.stringify(EXPORT)).toMatch(/Süd/);   // contre-épreuve : la donnée brute nomme Süd
    const x = kanalSicht(EXPORT, L, "export");
    pruefe(x, "Export");
    expect(x.map((z) => z.baustelle)).toEqual(["Nord", "Ost"]);
    expect(x[1].grund).toBe(NICHT_VERFUEGBAR);
    expect(x[1].person).toBe("MA-04");   // le chantier visible garde sa personne
  });
  it("HISTORIQUE (Ergebnis, dossiers stockés) : les dossiers de Süd ne comptent pas", async () => {
    const L = leser();
    const rpc = async () => ({ zeilen: [] });
    const g = await ergebnisLesen({ rpc, dossierLesen: async () => ({ lief: true, dossiers: DOSSIERS }), messungenLesen: async () => ({ lief: true, je: {} }), leser: () => L });
    pruefe(g, "Verlauf");
    expect(g.dossiers.map((d) => d.id)).toEqual(["ent-0000000000000001"]);
    const inhalt = ergebnisEchtInhalt(g);
    pruefe(inhalt, "Ergebnis");
    expect(inhalt.beweis.dossiers).toBe(1);
  });
  it("ASSISTANT (Josan V2) : la réponse ne nomme ni Süd, ni sa personne, ni son horaire", () => {
    const L = leser();
    const a = v2Antworten({ text: "Wie sieht die Woche aus?" }, welt(L));
    pruefe(a, "Assistent");
    expect(a.gemessen).not.toBe(false);
  });
  it("fuerKanal : les quatre canaux (vue, export, historique, assistant) passent par la MÊME règle", () => {
    const L = leser();
    const v = { id: "KW51-2026|1|0", zustand: "bereit", domaene: "personal", gruende: [] };
    const ref = JSON.stringify(fuerKanal(v, L, { baustelle: "Süd" }, "ansicht"));
    for (const k of ["export", "verlauf", "assistent"]) expect(JSON.stringify(fuerKanal(v, L, { baustelle: "Süd" }, k)), k).toBe(ref);
    pruefe(JSON.parse(ref), "fuerKanal");
    expect(fuerKanal(v, L, {}, "inconnu")).toBe(null);
  });
  it("un canal inconnu ne sort rien", () => {
    expect(kanalSicht(EXPORT, leser(), "druck")).toBe(null);
  });
});

describe("③ contre-épreuve (mutation) : sans le droit par chantier, le banc voit la fuite", () => {
  it("lecteur sans index (clé 18 AUS) : la ligne de Süd sort", () => {
    alsProfil("einsatzleiter"); schalterLeserSetzen(() => ({ [V2_SICHT_KANAL]: "an" }));
    const x = kanalSicht(EXPORT, leserAus({ profil: "einsatzleiter" }), "export");
    expect(JSON.stringify(x)).toMatch(/Süd/);
  });
});
