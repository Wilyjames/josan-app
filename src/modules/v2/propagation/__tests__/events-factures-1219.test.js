// C2-EVENTS-FACTURES (F8, 19.12.2026) — concept 12.1 « Facture absente ou corrigée » et « Changement de commande » : lecture seule.
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { EREIGNISSE, ereignisDef } from "../ereignisse.js";
import { dossiersBilden } from "../dossier.js";
import {
  V2_EVENTS_FACTURES_SCHALTER, eventsFacturesAn, rechnungEreignisse, auftragEreignisse, fuerLeser, rechnungSumme, geldAuftragLesen, minuten,
} from "../geldAuftrag.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));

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
    const daten = { rechnungen: RECHNUNGEN, rechnung_zuordnungen: ZUORDNUNGEN, nachtraege: NACHTRAEGE, nachtrag_verlauf: VERLAUF };
    const from = vi.fn((t) => ({ select: vi.fn(async () => (fail.includes(t) ? { data: null, error: { message: "x" } } : { data: daten[t], error: null })) }));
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
  it("AN : chefin lit les quatre tables, rien d'autre que SELECT ; Mitarbeiter ne lit rien", async () => {
    an(true);
    const c = client();
    const r = await geldAuftragLesen(c, { profil: "chefin" });
    expect(c.from.mock.calls.map((x) => x[0])).toEqual(["rechnungen", "rechnung_zuordnungen", "nachtraege", "nachtrag_verlauf"]);
    expect(Object.keys(c.from.mock.results[0].value)).toEqual(["select"]);
    expect(r.ereignisse).toHaveLength(4);
    expect(r.summe).toEqual({ wert: 2500, anzahl: 4 });
    const m = client();
    expect(await geldAuftragLesen(m, { profil: "mitarbeiter" })).toMatchObject({ aus: false, ereignisse: [], summe: null });
    expect(m.from).not.toHaveBeenCalled();
    const e = client();
    const re = await geldAuftragLesen(e, { profil: "einsatzleiter" });
    expect(e.from.mock.calls.map((x) => x[0])).toEqual(["nachtraege", "nachtrag_verlauf"]);
    expect(re.summe).toBe(null);
  });
  it("table illisible : « nicht gelesen », jamais 0 ni événement inventé", async () => {
    an(true);
    const r = await geldAuftragLesen(client(["rechnung_zuordnungen"]), { profil: "statistiker" });
    expect(r).toMatchObject({ ereignisse: [], summe: null, nichtGelesen: ["rechnung_zuordnungen: nicht gelesen"] });
  });
});

describe("même sortie qu'avant (moteur aktiviert, clé AUS)", () => {
  it("aucun fichier de l'app n'importe geldAuftrag.js ; le catalogue garde ses 17 lignes", () => {
    const racine = path.join(process.cwd(), "src");
    const treffer = [];
    const lauf = (d) => { for (const f of __ohnePaie(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) { if (f.name !== "__tests__") lauf(p); } else if (/\.(jsx?|mjs)$/.test(f.name) && !p.endsWith("geldAuftrag.js") && /(from\s+|import\s*\(\s*)["'][^"']*geldAuftrag(\.js)?["']/.test(fs.readFileSync(p, "utf8"))) treffer.push(p);   // DOSSIER (19.12) : un IMPORT, pas un mot de commentaire (propagation/audit12.js:74 cite le nom)
    } };
    lauf(racine);
    expect(treffer).toEqual([]);
    expect(EREIGNISSE).toHaveLength(17);
    expect(ereignisDef("auftrag_geaendert")).toMatchObject({ art: "sperrpause", stand: "server_ohne_emitter" });
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les parcours de ce banc ne voient aucun fichier de paie", () => {
  it("le filtre retire, AVANT toute lecture, les fichiers de paie présents (des NOMS seulement, rien n'est ouvert)", () => {
    const vus = ["src/components", "src/lib", "src/__tests__"].flatMap((d) => __ohnePaie(__join(__paieWurzel, d)).map((n) => `${d}/${n}`));
    expect(vus.filter((f) => __istPaie(f))).toEqual([]);
    // I170e (COORD2 10:41Z) : la PREUVE devient prouvable sous le surveillant (qui cache les vrais noms de paie) — des NOMS
    // fabriqués passés au même prédicat que __ohnePaie (__istPaie), AVANT toute lecture : fs espionné, 0 appel. La garde reste.
    { const __spione = ["readFileSync", "openSync", "statSync", "readdirSync"].map((m) => vi.spyOn(__fsStandard, m));
      try {
        const __namen = ["LohnX.jsx", "lohnY.js", "AbwesenheitenView.jsx", "Normal.jsx"];
        expect(__namen.filter((n) => !__istPaie(__join(__paieWurzel, "src/components", n)))).toEqual(["Normal.jsx"]);
        expect(__spione.map((s) => s.mock.calls.length)).toEqual([0, 0, 0, 0]);
      } finally { __spione.forEach((s) => s.mockRestore()); } }
    expect(vus.length).toBeGreaterThan(50);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js", "src/lib/lohn.js"]) expect(__istPaie(f), f).toBe(true);
  });
});
