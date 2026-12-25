// C2-EVENTS-FACTURES (F8, 19.12.2026) — concept 12.1 « Facture absente ou corrigée » et « Changement de commande » : lecture seule.
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { EREIGNISSE, ereignisDef } from "../ereignisse.js";
import { dossiersBilden } from "../dossier.js";
import {
  V2_EVENTS_FACTURES_SCHALTER, eventsFacturesAn, rechnungEreignisse, auftragEreignisse, fuerLeser, rechnungSumme, geldAuftragLesen, minuten,
} from "../geldAuftrag.js";
import { readdirSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4, point 9) : plus de filtre local de paie

const an = (v) => schalterLeserSetzen(() => ({ [V2_EVENTS_FACTURES_SCHALTER]: v ? "an" : "aus" }));
afterEach(() => schalterLeserSetzen(null));

const RECHNUNGEN = [
  { id: "r1", status: "offen", storno: false, datum: "2026-12-10", updated_at: "2026-12-11T08:00:00Z", betrag: 1000 },
  { id: "r2", status: "zugeordnet", storno: false, datum: "2026-12-09", betrag: 500 },
  { id: "r3", status: "offen", storno: false, datum: "2026-12-12", betrag: 250 },
  { id: "r4", status: "zugeordnet", storno: true, datum: "2026-12-13", updated_at: "2026-12-14T09:30:00Z", betrag: -500 },
  { id: "r5", status: "abgeschlossen", storno: false, betrag: 750 },
];
const ZUORDNUNGEN = [
  { rechnung_id: "r2", baustelle_id: "b1", typ: "manuell", bestaetigt_am: "2026-12-10T10:00:00Z" },
  { rechnung_id: "r3", baustelle_id: "b2", typ: "auto_vorschlag", bestaetigt_am: null },
  { rechnung_id: "r5", baustelle_id: "b3", typ: "manuell", bestaetigt_am: "2026-12-01T10:00:00Z" },
];
const NACHTRAEGE = [
  { id: "n1", projekt_id: "p1", typ: "zeitraum", betrag: 9999 },
  { id: "n2", projekt_id: "p1", typ: "stunden" },
  { id: "n3", projekt_id: "p2", typ: "material" },
  { id: "n4", projekt_id: "p3", typ: "frei" },
];
const VERLAUF = [
  { nachtrag_id: "n1", von_status: "eingereicht", nach_status: "genehmigt", ts: "2026-12-15T10:00:00Z", akteur_name: "X", notiz: "geheim" },
  { nachtrag_id: "n2", von_status: "eingereicht", nach_status: "genehmigt", ts: "2026-12-16T11:00:00Z" },
  { nachtrag_id: "n2", von_status: "abgerechnet", nach_status: "genehmigt", ts: "2026-12-17T11:00:00Z" },
  { nachtrag_id: "n3", von_status: "pruefung", nach_status: "eingereicht", ts: "2026-12-16T11:00:00Z" },
  { nachtrag_id: "n4", von_status: "eingereicht", nach_status: "abgelehnt", ts: "2026-12-16T11:00:00Z" },
];
const KEIN_GELD = /betrag|kunde|euro|€|9999|1000|akteur|notiz|geheim/i;

describe("concept 12.1 · Facture absente ou corrigée (Rechnung)", () => {
  it("storno → corrigée ; offen sans Zuordnung confirmée → non rapprochée ; Vorschlag dit tel quel ; rapprochées : rien", () => {
    const { ereignisse, fehlend } = rechnungEreignisse({ rechnungen: RECHNUNGEN, zuordnungen: ZUORDNUNGEN });
    expect(ereignisse.map((e) => [e.objektRef, e.aenderung[0]])).toEqual([["r1", "zuordnung"], ["r3", "zuordnung"], ["r4", "storno"]]);
    expect(ereignisse[1].text).toContain("Zuordnungsvorschlag wartet auf Bestätigung");
    expect(ereignisse[0]).toMatchObject({ id: "ereignis:rechnung:rechnung:r1", def: "rechnung", art: "rechnung", geld: true, frist: null, zeit: minuten("2026-12-11T08:00:00Z") });
    expect(fehlend).toEqual(["Baustellen mit Schichten nicht gelesen: fehlende Rechnungen nicht gesucht"]);
  });
  it("facture absente : un chantier avec vacations sans facture confirmée", () => {
    const { ereignisse, fehlend } = rechnungEreignisse({ rechnungen: RECHNUNGEN, zuordnungen: ZUORDNUNGEN, baustellen: ["b1", "b2", "b4", "b4"] });
    expect(ereignisse.filter((e) => e.objektArt === "baustelle").map((e) => e.objektRef)).toEqual(["b2", "b4"]);
    expect(fehlend).toEqual([]);
  });
  it("aucun montant, aucun client dans un événement ; la somme : Geld seulement et ≥ 3 factures", () => {
    const { ereignisse } = rechnungEreignisse({ rechnungen: RECHNUNGEN, zuordnungen: ZUORDNUNGEN, baustellen: ["b4"] });
    expect(JSON.stringify(ereignisse)).not.toMatch(KEIN_GELD);
    expect(rechnungSumme(RECHNUNGEN, "chefin")).toEqual({ wert: 2500, anzahl: 4 });
    expect(rechnungSumme(RECHNUNGEN.slice(0, 2), "chefin")).toEqual({ wert: null, text: "nicht freigegeben" });
    for (const p of ["einsatzleiter", "mitarbeiter", "lnb", "lohn", ""]) expect(rechnungSumme(RECHNUNGEN, p)).toEqual({ wert: null, text: "nicht freigegeben" });
  });
  it("manuel : aucune frist posée, la ligne 12.1 du catalogue est celle d'hier", () => {
    const { ereignisse } = rechnungEreignisse({ rechnungen: RECHNUNGEN, zuordnungen: ZUORDNUNGEN });
    expect(ereignisse.every((e) => e.frist === null)).toBe(true);
    expect(ereignisDef("rechnung")).toMatchObject({ art: null, objektArt: "projekt", geld: true, stand: "v2" });
  });
});

describe("concept 12.1 · Changement de commande (Auftrag geändert)", () => {
  it("Nachtrag genehmigt = nouvelle version ; un événement par projet ; doublon de statut compté une fois", () => {
    const e = auftragEreignisse({ nachtraege: NACHTRAEGE, verlauf: VERLAUF });
    expect(e).toHaveLength(1);
    expect(e[0]).toMatchObject({ id: "ereignis:auftrag_geaendert:projekt:p1", def: "auftrag_geaendert", objektArt: "projekt", objektRef: "p1",
      version: 3, aenderung: ["datum", "mengen"], zeit: minuten("2026-12-16T11:00:00Z"), frist: null, kanal: "lesen" });
    expect(e[0].text).toBe("Auftrag geändert: 2 genehmigte Nachträge");
    expect(JSON.stringify(e)).not.toMatch(KEIN_GELD);
  });
  it("le moteur aktiviert le prend tel quel : un dossier, les profils de la ligne 12.1", () => {
    const e = auftragEreignisse({ nachtraege: NACHTRAEGE, verlauf: VERLAUF });
    const d = dossiersBilden({ ereignisse: e }).dossiers;
    expect(d).toHaveLength(1);
    expect(d[0].reagieren).toEqual(expect.arrayContaining(["einsatzleiter", "projektmanager", "lnb"]));
  });
});

describe("droits : qui voit quoi", () => {
  const alle = () => [...rechnungEreignisse({ rechnungen: RECHNUNGEN, zuordnungen: ZUORDNUNGEN }).ereignisse, ...auftragEreignisse({ nachtraege: NACHTRAEGE, verlauf: VERLAUF })];
  it("Rechnung : chefin, statistiker, projektmanager ; Auftrag : profils qui réagissent ; Mitarbeiter et lohn : rien", () => {
    expect(fuerLeser(alle(), "statistiker").map((e) => e.def)).toEqual(["rechnung", "rechnung", "rechnung"]);
    expect(fuerLeser(alle(), "einsatzleiter").map((e) => e.def)).toEqual(["auftrag_geaendert"]);
    expect(fuerLeser(alle(), "chefin")).toHaveLength(4);
    expect(fuerLeser(alle(), "mitarbeiter")).toEqual([]);
    expect(fuerLeser(alle(), "lohn")).toEqual([]);
  });
});

describe("lecture Supabase : SELECT seul, clé AUS = rien", () => {
  const client = (fail = []) => {
    // state:nachtraege (P1, 24.12) : les mêmes Nachträge dans la forme que l'app écrit
    const stand = NACHTRAEGE.map((n) => ({ id: n.id, projektId: n.projekt_id, typ: n.typ, verlauf: VERLAUF.filter((v) => v.nachtrag_id === n.id).map((v) => ({ nach: v.nach_status, ts: v.ts })) }));
    const daten = { rechnungen: RECHNUNGEN, rechnung_zuordnungen: ZUORDNUNGEN, app_state: { value: stand } };
    const from = vi.fn((t) => { const antwort = fail.includes(t) ? { data: null, error: { message: "x" } } : { data: daten[t], error: null };
      return { select: vi.fn(() => Object.assign(Promise.resolve(antwort), { eq: () => ({ maybeSingle: async () => antwort }) })) }; });
    return { from };
  };
  it("AUS (défaut, carte illisible) : le client n'est jamais touché", async () => {
    schalterLeserSetzen(() => { throw new Error("illisible"); });
    expect(eventsFacturesAn()).toBe(false);
    an(false);
    const c = client();
    expect(await geldAuftragLesen(c, { profil: "chefin" })).toEqual({ aus: true, ereignisse: [], nichtGelesen: [], fehlend: [], summe: null });
    expect(c.from).not.toHaveBeenCalled();
  });
  it("AN : chefin lit ses trois sources, rien d'autre que SELECT ; Mitarbeiter ne lit rien", async () => {
    an(true);
    const c = client();
    const r = await geldAuftragLesen(c, { profil: "chefin" });
    expect(c.from.mock.calls.map((x) => x[0])).toEqual(["rechnungen", "rechnung_zuordnungen", "app_state"]);
    expect(Object.keys(c.from.mock.results[0].value)).toEqual(["select"]);
    expect(r.ereignisse).toHaveLength(4);
    expect(r.summe).toEqual({ wert: 2500, anzahl: 4 });
    const m = client();
    expect(await geldAuftragLesen(m, { profil: "mitarbeiter" })).toMatchObject({ aus: false, ereignisse: [], summe: null });
    expect(m.from).not.toHaveBeenCalled();
    const e = client();
    const re = await geldAuftragLesen(e, { profil: "einsatzleiter" });
    expect(e.from.mock.calls.map((x) => x[0])).toEqual(["app_state"]);
    expect(re.summe).toBe(null);
  });
  it("table illisible : « nicht gelesen », jamais 0 ni événement inventé", async () => {
    an(true);
    const r = await geldAuftragLesen(client(["rechnung_zuordnungen"]), { profil: "statistiker" });
    expect(r).toMatchObject({ ereignisse: [], summe: null, nichtGelesen: ["rechnung_zuordnungen: nicht gelesen"] });
  });
});

describe("même sortie qu'avant (moteur aktiviert, clé AUS)", () => {
  it("aucun fichier de l'app n'importe geldAuftrag.js, sauf la cloche « Auftrag geändert » ; le catalogue garde ses 17 lignes", () => {
    const racine = path.join(process.cwd(), "src");
    const treffer = [];
    const lauf = (d) => { for (const f of readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) { if (f.name !== "__tests__") lauf(p); } else if (/\.(jsx?|mjs)$/.test(f.name) && !p.endsWith("geldAuftrag.js") && /(from\s+|import\s*\(\s*)["'][^"']*geldAuftrag(\.js)?["']/.test(fs.readFileSync(p, "utf8"))) treffer.push(p);   // DOSSIER (19.12) : un IMPORT, pas un mot de commentaire (propagation/audit12.js:74 cite le nom)
    } };
    lauf(racine);
    expect(treffer.map((p) => path.relative(racine, p))).toEqual(["modules/projekte/auftragGeaendert1225.js"]);   // JUMEAU-3, 25.12. : « Auftrag geändert » geht als Glocke hinaus
    expect(EREIGNISSE).toHaveLength(17);
    expect(ereignisDef("auftrag_geaendert")).toMatchObject({ art: "sperrpause", stand: "server_ohne_emitter" });
  });
});
