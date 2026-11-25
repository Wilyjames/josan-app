// ============================================================
//  TAGESBERICHT · G1 — AUFTRAG, règles pures et geste en deux temps (sans réseau, sans base).
//   ① le todo d'un Auftrag : l'objet todo EXISTANT, aucun champ neuf (liste blanche de koordination/repository.js) ;
//     refus · id, Abteilung inconnue, titre vide
//   ② le formulaire : chaque refus nommé (titre, fonction, sans Abteilung, sans Frist, Frist passée, trop loin)
//   ③ « Übernehmen » : le patch ; refus · déjà pris par un autre, plus ouvert, sans compte
//   ④ l'état (serveur + todo) et la tuile : par fonction, jamais par personne
//   ⑤ traegerAm de D2 (stub de G1 remplacé à l'intégration) : titulaire, absent → remplaçant, partagée, personne, archivée, inactif, null
//   ⑥ le geste (auftragDienst) : senden = RPC puis todo du même id ; rejeu sans double ; refus serveur = rien
//     d'écrit ; todo manqué = schritt "aufgabe" ; quittieren = RPC puis patch ; PT409 (« Schon übernommen ») → KONFLIKT_CODE, rien d'écrit ; laden joint
//   ⑦ la clé : tagesberichtAuftragAn seulement avec tagesbericht:modul ET tagesbericht:auftrag
//   ⑧ aucune paie, aucun lien vers state:ketten ni vers une donnée Lohn dans les sources de G1
//  Données inventées, rôles seulement.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const Z = vi.hoisted(() => ({ demo: false, rpc: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => Z.rpc(...a) } }));

import {
  AUFTRAG_REF, QUITTUNG_STUNDEN, auftragFehler, auftragTodo, auftragUebersicht, auftragZustand, auftraegeMitAufgaben,
  fristAus, neueAuftragId, offeneFuerMich, uebernahmePatch, AUFTRAG_ID_MUSTER,
} from "../auftrag.js";
import { traegerAm } from "../traegerAm.js";
import { _bancKoordSetzen, auftraegeLaden, auftragQuittieren, auftragSenden } from "../auftragDienst.js";
import { _bancClientSetzen, KONFLIKT_CODE } from "../repository.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { AUFTRAG_SCHALTER, tagesberichtAuftragAn } from "../schalter.js";
import { TAGESBERICHT_SCHALTER } from "../konstanten.js";
import { todoFehler } from "../../koordination/logic.js";

const JETZT = Date.parse("2026-11-25T09:00:00Z");
const ID = "tba-0000-test-0001";
const KOORD = fs.readFileSync(path.join(process.cwd(), "src/modules/koordination/repository.js"), "utf8");

describe("① le todo d'un Auftrag est l'objet todo existant", () => {
  it("chaque champ est un champ que la porte des todos connaît déjà ; todoFehler l'accepte ; refTabelle / refId le relient", () => {
    const t = auftragTodo({ id: ID, titel: "  Belege prüfen ", rolle: "kraftstoff", frist: "2026-11-26T12:00:00.000Z", vonDrole: "chefin", funktionName: "Tank" });
    expect(todoFehler(t)).toBeNull();
    expect(t).toMatchObject({ id: ID, titel: "Belege prüfen", besitzerRolle: "kraftstoff", status: "offen", quelle: "zugewiesen",
      zugewiesenVon: "chefin", gesetztVon: "chefin", deadline: "2026-11-26T12:00:00.000Z", refTabelle: AUFTRAG_REF, refId: ID });
    expect(t).not.toHaveProperty("besitzerId");
    // la liste blanche de koordination/repository.js (felder) : aucun champ neuf (funktion, empfang : dans les tables du module)
    for (const k of Object.keys(t)) {
      if (k === "id") continue;
      expect(KOORD, k).toMatch(new RegExp(`\\b${k}: (uebernehmen\\("${k}"|t\\.${k} !== undefined)`));
    }
    expect(t).not.toHaveProperty("funktion");
    expect(t).not.toHaveProperty("empfang");
    expect(t.beschreibung).toBe("Auftrag an Funktion · Tank");
  });
  it("refus · id mal formée, Abteilung inconnue, titre vide : la porte le dit", () => {
    expect(() => auftragTodo({ id: "x", titel: "a", rolle: "kraftstoff", frist: "2026-11-26T12:00:00Z" })).toThrow("Auftrag-ID ungültig");
    expect(() => auftragTodo({ id: ID, titel: "a", rolle: "inconnue", frist: "2026-11-26T12:00:00Z" })).toThrow("Unbekannte Rolle");
    expect(() => auftragTodo({ id: ID, titel: "  ", rolle: "kraftstoff", frist: "2026-11-26T12:00:00Z" })).toThrow("Titel ist Pflicht");
  });
  it("l'id frappé à l'ouverture suit la forme du serveur", () => {
    expect(neueAuftragId("ABCDEF12-3456")).toBe("tba-abcdef12-3456");
    for (let i = 0; i < 20; i++) expect(neueAuftragId()).toMatch(AUFTRAG_ID_MUSTER);
    expect(neueAuftragId("§§")).toMatch(AUFTRAG_ID_MUSTER);
  });
});

describe("② le formulaire : un refus nommé par règle", () => {
  const ok = { titel: "Belege", funktionId: "tank", rolle: "kraftstoff", frist: new Date(JETZT + 3600_000).toISOString() };
  it("envoyable", () => { expect(auftragFehler(ok, JETZT)).toBeNull(); });
  it.each([
    ["titre vide", { titel: " " }, "Titel ist Pflicht"],
    ["sans fonction", { funktionId: "" }, "Funktion wählen"],
    ["sans Abteilung", { rolle: "" }, "Funktion ohne Abteilung — bitte zuerst eine Abteilung zuordnen"],
    ["Abteilung inconnue", { rolle: "xyz" }, "Unbekannte Rolle"],
    ["sans Frist", { frist: null }, "Frist fehlt — ein Auftrag braucht eine Frist"],
    ["Frist illisible", { frist: "bientôt" }, "Bitte Datum wählen."],
    ["Frist passée", { frist: new Date(JETZT - 1).toISOString() }, "Frist liegt in der Vergangenheit"],
    ["Frist trop loin", { frist: new Date(JETZT + 367 * 86_400_000).toISOString() }, "Frist zu weit (höchstens ein Jahr)"],
  ])("refus · %s", (_n, x, msg) => { expect(auftragFehler({ ...ok, ...x }, JETZT)).toBe(msg); });
  it("fristAus : jour + heure locale → ISO ; une forme fausse → null", () => {
    expect(fristAus("2026-11-26", "14:30")).toBe(new Date("2026-11-26T14:30:00").toISOString());
    expect(fristAus("26.11.2026", "14:30")).toBeNull();
    expect(fristAus("2026-11-26", "25:00")).toBeNull();
    expect(fristAus("", "")).toBeNull();
  });
});

describe("③ « Übernehmen » : le patch du todo", () => {
  const t = { id: ID, status: "offen", besitzerRolle: "kraftstoff" };
  it("porteur + in_arbeit (rien d'autre)", () => {
    expect(uebernahmePatch(t, { kontoId: "k-1", name: "Person B" })).toEqual({ id: ID, besitzerId: "k-1", besitzerName: "Person B", status: "in_arbeit" });
    expect(uebernahmePatch({ ...t, besitzerId: "k-1", status: "in_arbeit" }, { kontoId: "k-1" }).besitzerId, "rejeu du même compte").toBe("k-1");
  });
  it("refus · déjà pris par un autre, plus ouvert, sans compte, sans tâche", () => {
    expect(() => uebernahmePatch({ ...t, besitzerId: "k-2" }, { kontoId: "k-1" })).toThrow("Schon übernommen");
    for (const s of ["erledigt", "geprueft", "storniert"]) expect(() => uebernahmePatch({ ...t, status: s }, { kontoId: "k-1" }), s).toThrow("Nicht mehr offen");
    expect(() => uebernahmePatch(t, {})).toThrow("Kein Konto");
    expect(() => uebernahmePatch(null, { kontoId: "k-1" })).toThrow("Aufgabe nicht gefunden");
  });
});

describe("④ l'état et la tuile", () => {
  const frist = (h) => new Date(JETZT + h * 3600_000).toISOString();
  it("l'état vient du serveur ET du todo", () => {
    expect(auftragZustand({ frist: frist(5) }, { status: "erledigt" }, JETZT)).toBe("erledigt");
    expect(auftragZustand({ frist: frist(5) }, { status: "geprueft" }, JETZT)).toBe("erledigt");
    expect(auftragZustand({ frist: frist(5) }, { status: "storniert" }, JETZT)).toBe("zurueckgezogen");
    expect(auftragZustand({ frist: frist(-1), empfang: { art: "haupt" } }, { status: "in_arbeit" }, JETZT)).toBe("ueberfaellig");
    expect(auftragZustand({ frist: frist(5), empfang: { art: "haupt" } }, { status: "in_arbeit" }, JETZT)).toBe("uebernommen");
    expect(auftragZustand({ frist: frist(5), ohne_quittung: true }, { status: "offen" }, JETZT)).toBe("ohne_quittung");
    expect(auftragZustand({ frist: frist(5) }, null, JETZT)).toBe("offen");
  });
  it("joint par id ; le bureau ne voit plus ce qui est fait ou retiré ; la tuile compte par fonction, sans personne", () => {
    const server = [
      { id: "tba-a-00000001", funktion_id: "tank", funktion: "Tank", frist: frist(5) },
      { id: "tba-a-00000002", funktion_id: "tank", funktion: "Tank", frist: frist(5), ohne_quittung: true },
      { id: "tba-a-00000003", funktion_id: "ln", funktion: "LN", frist: frist(-2), empfang: { art: "vertretung", profil_id: "p-x" } },
      { id: "tba-a-00000004", funktion_id: "ln", funktion: "LN", frist: frist(5) },
    ];
    const todos = [{ id: "tba-a-00000001", titel: "Eins", status: "offen" }, { id: "tba-a-00000004", titel: "Vier", status: "erledigt" }];
    const l = auftraegeMitAufgaben(server, todos, JETZT);
    expect(l.map((a) => [a.id, a.titel, a.zustand])).toEqual([
      ["tba-a-00000001", "Eins", "offen"], ["tba-a-00000002", "", "ohne_quittung"], ["tba-a-00000003", "", "ueberfaellig"], ["tba-a-00000004", "Vier", "erledigt"]]);
    expect(offeneFuerMich(l).map((a) => a.id)).toEqual(["tba-a-00000001", "tba-a-00000002", "tba-a-00000003"]);
    const u = auftragUebersicht(l);
    expect(u).toEqual([
      { funktion_id: "ln", funktion: "LN", offen: 0, ohne_quittung: 0, ueberfaellig: 1, uebernommen: 0 },
      { funktion_id: "tank", funktion: "Tank", offen: 1, ohne_quittung: 1, ueberfaellig: 0, uebernommen: 0 },
    ]);
    expect(JSON.stringify(u)).not.toMatch(/profil|person|besitzer/i);
  });
  it("QUITTUNG_STUNDEN = 4 (réponse par défaut de l'annexe §7 G ; le serveur, banc pglite ⑪)", () => {
    expect(QUITTUNG_STUNDEN).toBe(4);
  });
});

describe("⑤ traegerAm de D2 (le stub de G1 remplacé à l'intégration TB.2, correction 65a4) : ce que G1 en lit", () => {
  const z = (profil_id, art, extra = {}) => ({ profil_id, funktion_id: "tank", art, gueltig_ab: "2026-01-01", gueltig_bis: null, ...extra });
  const welt = { zuordnungen: [z("p-h", "haupt"), z("p-v1", "vertretung"), z("p-v2", "vertretung")] };
  it("le titulaire présent", () => {
    expect(traegerAm("tank", "2026-11-25", welt)).toMatchObject({ traeger: "p-h", art: "haupt", geteilt: false, inKraft: true, werktag: true });
  });
  it("titulaire absent (sans motif rendu) → un remplaçant", () => {
    const r = traegerAm("tank", "2026-11-25", { ...welt, tage: [{ profil_id: "p-h", datum: "2026-11-25", status: "krank" }] });
    expect(r).toMatchObject({ traeger: "p-v1", art: "vertretung" });
    expect(JSON.stringify(r)).not.toContain("krank");
  });
  it("fonction partagée (Q6, case geteilt) : un titulaire présent couvre ; sans la case, deux titulaires = konflikt", () => {
    const w = { zuordnungen: [...welt.zuordnungen, z("p-h2", "haupt")], tage: [{ profil_id: "p-h", datum: "2026-11-25", status: "urlaub" }] };
    expect(traegerAm("tank", "2026-11-25", { ...w, funktionen: [{ id: "tank", geteilt: true }] })).toMatchObject({ traeger: "p-h2", art: "haupt", geteilt: true });
    expect(traegerAm("tank", "2026-11-25", w)).toMatchObject({ traeger: null, art: "ungedeckt", konflikt: true });
  });
  it("personne : ungedeckt ; hors validité, archivée, compte inactif, fonction archivée ; fonction inconnue ou date invalide : null", () => {
    expect(traegerAm("ln", "2026-11-25", welt).art).toBe("ungedeckt");
    expect(traegerAm("tank", "2025-12-31", welt).art).toBe("ungedeckt");
    expect(traegerAm("tank", "2026-11-25", { zuordnungen: [z("p-h", "haupt", { archiviert: true })] }).art).toBe("ungedeckt");
    expect(traegerAm("tank", "2026-11-25", { zuordnungen: [z("p-h", "haupt")], inaktiv: ["p-h"] }).art).toBe("ungedeckt");
    expect(traegerAm("tank", "2026-11-25", { ...welt, funktionen: [{ id: "tank", archiviert: true }] })).toMatchObject({ art: "ungedeckt", inKraft: false });
    expect(traegerAm("tank", "pas une date", welt)).toBeNull();
    expect(traegerAm("ln", "2026-11-25", { ...welt, funktionen: [{ id: "tank" }] })).toBeNull();
  });
});

describe("⑥ le geste en deux temps (auftragDienst)", () => {
  let aufrufe, todos, gespeichert, akteur;
  const antwort = (fn) => { _bancClientSetzen({ rpc: vi.fn(async (name, args) => { aufrufe.push([name, args]); return fn(name, args); }) }); };
  beforeEach(() => {
    aufrufe = []; todos = []; gespeichert = [];
    akteur = { drole: "chefin", name: "Leitung A", kontoId: "k-gf" };
    _bancKoordSetzen({
      lesen: async () => todos,
      speichern: async (t) => { gespeichert.push(t); const alt = todos.find((x) => x.id === t.id); const neu = { ...(alt || {}), ...t }; todos = [...todos.filter((x) => x.id !== t.id), neu]; return neu; },
      akteur: () => akteur,
    });
  });
  afterEach(() => { _bancClientSetzen(null); _bancKoordSetzen(null); });
  const AUFTRAG = { id: ID, funktion_id: "tank", funktion: "Tank", rolle: "kraftstoff", frist: "2026-11-26T12:00:00+00:00", als: null, ohne_quittung: false, empfang: null };

  it("senden : RPC (nom en littéral, arguments) PUIS le todo du même id, porteur = l'Abteilung du serveur", async () => {
    antwort(() => ({ data: AUFTRAG, error: null }));
    const r = await auftragSenden({ id: ID, titel: "Belege", funktion: "tank", funktionName: "Tank", frist: "2026-11-26T12:00:00.000Z" });
    expect(aufrufe).toEqual([["tagesbericht_auftrag_anlegen", { p_id: ID, p_funktion: "tank", p_frist: "2026-11-26T12:00:00.000Z" }]]);
    expect(gespeichert).toHaveLength(1);
    expect(gespeichert[0]).toMatchObject({ id: ID, besitzerRolle: "kraftstoff", deadline: AUFTRAG.frist, gesetztVon: "chefin", refId: ID, status: "offen" });
    expect(r.todo.id).toBe(ID);
  });
  it("rejeu : le todo existe déjà → rien de double", async () => {
    antwort(() => ({ data: AUFTRAG, error: null }));
    todos = [{ id: ID, titel: "Belege", status: "offen" }];
    const r = await auftragSenden({ id: ID, titel: "Belege", funktion: "tank", frist: "2026-11-26T12:00:00.000Z" });
    expect(gespeichert).toEqual([]);
    expect(r.todo.id).toBe(ID);
  });
  it.each([["42501", "Aufträge erst, wenn die Aufgaben-Garde (e18_01) scharf ist"], ["22023", "Funktion heute nicht besetzt"]])(
    "refus · le serveur refuse (%s) → son message, schritt server, AUCUN todo écrit", async (code, message) => {
      antwort(() => ({ data: null, error: { code, message } }));
      const r = await auftragSenden({ id: ID, titel: "Belege", funktion: "tank", frist: "2026-11-26T12:00:00.000Z" });
      expect(r).toMatchObject({ fehler: message, code, schritt: "server" });
      expect(gespeichert).toEqual([]);
    });
  it("refus · le todo manque (porte des todos refuse) → schritt aufgabe, l'Auftrag est rendu pour « Erneut versuchen »", async () => {
    antwort(() => ({ data: AUFTRAG, error: null }));
    _bancKoordSetzen({ lesen: async () => [], speichern: async () => { throw new Error("Der Qualitätsmanager schlägt vor, er weist keine Aufgabe zu"); }, akteur: () => akteur });
    const r = await auftragSenden({ id: ID, titel: "Belege", funktion: "tank", frist: "2026-11-26T12:00:00.000Z" });
    expect(r).toMatchObject({ schritt: "aufgabe", fehler: "Der Qualitätsmanager schlägt vor, er weist keine Aufgabe zu", auftrag: { id: ID } });
  });
  it("quittieren : RPC PUIS le patch du todo relu (porteur = le compte, in_arbeit) ; rejeu sans écriture", async () => {
    akteur = { drole: "kraftstoff", name: "Person B", kontoId: "k-b" };
    todos = [{ id: ID, titel: "Belege", status: "offen", besitzerRolle: "kraftstoff" }];
    antwort(() => ({ data: { ...AUFTRAG, als: "haupt", empfang: { art: "haupt", von_mir: true } }, error: null }));
    const r = await auftragQuittieren({ id: ID });
    expect(aufrufe).toEqual([["tagesbericht_auftrag_uebernehmen", { p_id: ID }]]);
    expect(gespeichert).toEqual([{ id: ID, besitzerId: "k-b", besitzerName: "Person B", status: "in_arbeit" }]);
    expect(r.todo).toMatchObject({ besitzerId: "k-b", status: "in_arbeit" });
    await auftragQuittieren({ id: ID });
    expect(gespeichert, "rejeu : rien de plus").toHaveLength(1);
  });
  it("refus · Schon übernommen → PT409 du serveur, rendu KONFLIKT_CODE avec son message, AUCUN todo écrit", async () => {
    todos = [{ id: ID, titel: "Belege", status: "offen" }];
    antwort(() => ({ data: null, error: { code: "PT409", message: "Schon übernommen" } }));
    const r = await auftragQuittieren({ id: ID });
    expect(r).toMatchObject({ fehler: "Schon übernommen", code: KONFLIKT_CODE, schritt: "server" });
    expect(gespeichert).toEqual([]);
  });
  it("le mappage de la base (FIX6, fehlerAus) : PT409 → KONFLIKT_CODE sur chaque RPC G1 ; les autres codes passent tels quels", async () => {
    antwort(() => ({ data: null, error: { code: "PT409", message: "Ein anderes Gerät war schneller — bitte neu laden" } }));
    const a = await auftragSenden({ id: ID, titel: "Belege", funktion: "tank", frist: "2026-11-26T12:00:00.000Z" });
    expect(a).toMatchObject({ code: KONFLIKT_CODE, fehler: "Ein anderes Gerät war schneller — bitte neu laden" });
    antwort(() => ({ data: null, error: { code: "42501", message: "Keine Berechtigung" } }));
    expect(await auftragQuittieren({ id: ID })).toMatchObject({ code: "42501" });
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/auftragDienst.js"), "utf8");
    expect(src, "le geste G1 ne nomme jamais 40001").not.toMatch(/40001/);
  });
  it("refus · todo introuvable après la quittance → schritt aufgabe", async () => {
    antwort(() => ({ data: AUFTRAG, error: null }));
    const r = await auftragQuittieren({ id: ID });
    expect(r).toMatchObject({ schritt: "aufgabe", fehler: "Aufgabe nicht gefunden" });
  });
  it("laden : lecture serveur jointe aux todos ; un refus est rendu tel quel", async () => {
    todos = [{ id: ID, titel: "Belege", status: "in_arbeit" }];
    antwort(() => ({ data: { datum: "2026-11-25", quittung_stunden: 4, auftraege: [{ ...AUFTRAG, frist: "2099-01-01T00:00:00Z", empfang: { art: "haupt" } }] }, error: null }));
    const r = await auftraegeLaden({ datum: "2026-11-25" });
    expect(aufrufe).toEqual([["tagesbericht_auftraege_lesen", { p_datum: "2026-11-25" }]]);
    expect(r.auftraege[0]).toMatchObject({ id: ID, titel: "Belege", zustand: "uebernommen" });
    antwort(() => ({ data: null, error: { code: "42501", message: "Aufträge sind ausgeschaltet" } }));
    expect(await auftraegeLaden({})).toMatchObject({ fehler: "Aufträge sind ausgeschaltet", code: "42501" });
  });
});

describe("⑦ la clé tagesbericht:auftrag", () => {
  afterEach(() => schalterLeserSetzen(null));
  it.each([
    ["sans carte", undefined, false],
    ["module seul", { [TAGESBERICHT_SCHALTER]: "an" }, false],
    ["clé sans module", { [AUFTRAG_SCHALTER]: "an" }, false],
    ["clé « aus »", { [TAGESBERICHT_SCHALTER]: "an", [AUFTRAG_SCHALTER]: "aus" }, false],
    ["clé « ja »", { [TAGESBERICHT_SCHALTER]: "an", [AUFTRAG_SCHALTER]: "ja" }, false],
    ["les deux « an »", { [TAGESBERICHT_SCHALTER]: "an", [AUFTRAG_SCHALTER]: "an" }, true],
  ])("%s → %s", (_n, karte, an) => {
    schalterLeserSetzen(karte === undefined ? null : () => karte);
    expect(tagesberichtAuftragAn()).toBe(an);
  });
  it("le nom de la clé", () => { expect(AUFTRAG_SCHALTER).toBe("tagesbericht:auftrag"); });
});

describe("⑧ aucune paie, aucune chaîne, aucun HTML dans les sources de G1", () => {
  const DATEIEN = ["auftrag.js", "auftragDienst.js", "auftragDemo.js", "components/AuftraegeBlock.jsx", "components/AuftraegeLeitung.jsx"];   // traegerAm.js : celui de D2 (intégration TB.2), ses bancs sont ceux de D
  it.each(DATEIEN)("%s", (f) => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht", f), "utf8");
    expect(src).not.toMatch(/from\s+["'][^"']*(lohn|abwesenheit|urlaub|zeitbefund|stundenzettel|ketten)[^"']*["']/i);
    expect(src).not.toMatch(/dangerouslySetInnerHTML|innerHTML|<select\b/);
    expect(src).not.toMatch(/style=\{/);
    expect(src).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(src).not.toMatch(/tagesbericht_traeger_am/);
  });
});
