// ============================================================
//  n°105 · LOT 14 · concept:v2_dossier_mehrere_auftraege_1220 (compte 3, 20.12.2026) — §14.1, §14.4, §14.6, §17.1 : plusieurs
//  opérations dans un dossier ; un échec ne suspend QUE ses suites.
//  ① clé AUS (absente, « aus », « AN », « true », lecteur qui lève) : mehrereEntscheiden n'appelle rien ; zumSpeichern et
//     entscheiden rendent la sortie d'hier à l'octet (option avec ou sans opérations) ;
//  ② operationenOrdnen : dépendances d'abord, puis préparer → réversible → accord → irréversible ; refus : double, kennung, inconnue,
//     boucle, paie, > 12 ;
//  ③ clé AN : voiture partie, logement en échec, notification (dépend du logement) SUSPENDUE, retour (dépend de la voiture) PARTI ;
//     une clé d'ordre par opération ; le serveur note les ordres ; migration absente → gespeichert: false, rien de rejoué ;
//  ④ zumSpeichern (clé AN) garde les opérations de l'option, sans champ libre ; ⑤ migration écrite (texte) ; ⑥ plan.js, fiche.
//  Données INVENTÉES. Joué en UTC et en Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";
import { SPEICHER_SCHALTER, MEHRERE_SCHALTER, mehrereAn, mehrereEntscheiden, operationenOrdnen, folgeTor, operationSchluessel, zumSpeichern, entscheiden, MAX_OPERATIONEN } from "../speicher.js";

const BASIS = [SPEICHER_SCHALTER];
const karte = (an) => (k) => an.includes(k);
const AUS = karte(BASIS);
const AN = karte([...BASIS, MEHRERE_SCHALTER]);
const variante = (w) => (k) => (k === MEHRERE_SCHALTER ? w : BASIS.includes(k));
const LEVE = (k) => { if (k === MEHRERE_SCHALTER) throw new Error("illisible"); return BASIS.includes(k); };
const AUS_VARIANTEN = [...["aus", "AN", "true", "", { an: true }].map(variante), LEVE];

const OPS = [
  { id: "notiz", geste: "n.info", modul: "komm", art: "unumkehrbar", abhaengig: ["bett"] },
  { id: "auto", geste: "f.auto", modul: "fuhrpark", art: "umkehrbar", abhaengig: [] },
  { id: "bett", geste: "u.bett", modul: "unterkunft", art: "zustimmungspflichtig", abhaengig: [] },
  { id: "rueck", geste: "f.rueck", modul: "fuhrpark", art: "vorbereitend", abhaengig: ["auto"] },
];
const D = { id: "ent-00000000000000b1", objekt: "Baustelle B-7", phase: "gespeichert", optionen: [{ id: "o1", name: "Auto und Bett", geste: "f.auto", operationen: OPS }, { id: "o2", name: "ohne", geste: "f.auto" }] };
const hand = (scheitert = new Set()) => {
  const rufe = [];
  const f = vi.fn(async (a) => { rufe.push(a.schluessel); const op = a.schluessel.split(":").pop();
    if (scheitert.has(op)) return { lief: false, grund: "server" };
    return { lief: true, effekt: "wartet_ja", auftrag: { id: `00000000-0000-4000-8000-0000000000${String(rufe.length).padStart(2, "0")}`, schluessel: a.schluessel } }; });
  return { f, rufe };
};

describe("① clé AUS : rien appelé, sortie d'hier", () => {
  it("mehrereEntscheiden : « aus », ni main ni rpc", async () => {
    for (const k of [AUS, ...AUS_VARIANTEN]) {
      const h = hand(); const rpc = vi.fn();
      expect(mehrereAn(k)).toBe(false);
      expect(await mehrereEntscheiden(D, "o1", { handeln: h.f, rpc, karte: k })).toEqual({ lief: false, grund: "aus" });
      expect(h.f).not.toHaveBeenCalled(); expect(rpc).not.toHaveBeenCalled();
    }
    expect(mehrereAn(karte([MEHRERE_SCHALTER]))).toBe(false);   // sans le dossier stocké
  });
  it("zumSpeichern : clé AUS → les options d'hier (aucun champ « operationen »), même avec des opérations fournies", async () => {
    const dossier = { id: D.id, mandat: { objekt: "Baustelle B-7" }, varianten: [{ id: "o1", name: "Auto und Bett" }], ausgang: {} };
    const ref = JSON.stringify(zumSpeichern(dossier, { o1: { geste: "f.auto" } }));
    const mit = JSON.stringify(zumSpeichern(dossier, { o1: { geste: "f.auto", operationen: OPS } }));
    expect(mit).toBe(ref);
    expect(ref).not.toContain("operationen");
  });
});

describe("② operationenOrdnen", () => {
  it("dépendances d'abord, puis le rang (préparer → réversible → accord → irréversible), puis l'id", () => {
    const r = operationenOrdnen(OPS);
    expect(r.ok).toBe(true);
    expect(r.ordnung.map((o) => o.id)).toEqual(["auto", "rueck", "bett", "notiz"]);
  });
  it("refus : vide, kennung, double, dépendance inconnue, boucle, paie, trop", () => {
    expect(operationenOrdnen([]).fehler).toBe("keine Operation");
    expect(operationenOrdnen([{ id: "a b", geste: "x" }]).ok).toBe(false);
    expect(operationenOrdnen([{ id: "a", geste: "x" }, { id: "a", geste: "y" }]).ok).toBe(false);
    expect(operationenOrdnen([{ id: "a", geste: "x", abhaengig: ["z"] }]).fehler).toBe("Operation a: Abhängigkeit unbekannt");
    expect(operationenOrdnen([{ id: "a", geste: "x", abhaengig: ["b"] }, { id: "b", geste: "y", abhaengig: ["a"] }]).fehler).toBe("Abhängigkeiten im Kreis");
    expect(operationenOrdnen([{ id: "a", geste: "lohn.zahlen" }]).fehler).toBe("Lohn ist tabu: keine Operation");
    expect(operationenOrdnen([{ id: "a" }]).fehler).toBe("Operation a: Geste fehlt");
    expect(operationenOrdnen(Array.from({ length: MAX_OPERATIONEN + 1 }, (_, i) => ({ id: `o${i}`, geste: "x" }))).ok).toBe(false);
  });
  it("folgeTor : une dépendance en échec ou suspendue arrête ; envoyée laisse passer", () => {
    const st = new Map([["a", "abgelehnt"], ["b", "ausgesetzt"], ["c", "gesendet"]]);
    expect(folgeTor({ abhaengig: ["c"] }, st)).toEqual({ darf: true });
    expect(folgeTor({ abhaengig: ["a", "c"] }, st)).toEqual({ darf: false, grund: "abhaengig_gescheitert", wegen: ["a"] });
    expect(folgeTor({ abhaengig: ["b"] }, st).darf).toBe(false);
    expect(folgeTor({}, st).darf).toBe(true);
  });
});

describe("③ clé AN : un échec ne suspend que ses suites", () => {
  it("logement en échec : notification suspendue, voiture et retour partis ; une clé d'ordre par opération", async () => {
    const h = hand(new Set(["bett"])); const rpc = vi.fn(async () => ({ id: D.id, neu: 4 }));
    const r = await mehrereEntscheiden(D, "o1", { handeln: h.f, rpc, karte: AN });
    expect(r.lief).toBe(true);
    expect(r.erfolgreich).toEqual(["auto", "rueck"]);
    expect(r.gescheitert).toEqual(["bett"]);
    expect(r.ausgesetzt).toEqual(["notiz"]);
    expect(h.rufe).toEqual(["auto", "rueck", "bett"].map((op) => operationSchluessel(D.id, "o1", op)));   // la notification n'est jamais envoyée
    expect(r.operationen.find((x) => x.id === "notiz")).toMatchObject({ status: "ausgesetzt", wegen: ["bett"], auftragId: null });
    expect(rpc).toHaveBeenCalledWith("zwilling_entscheidung_operationen_melden", { p_id: D.id, p_option: "o1", p_operationen: [
      { op: "auto", status: "gesendet", auftrag_id: "00000000-0000-4000-8000-000000000001" }, { op: "rueck", status: "gesendet", auftrag_id: "00000000-0000-4000-8000-000000000002" },
      { op: "bett", status: "abgelehnt", auftrag_id: null }, { op: "notiz", status: "ausgesetzt", auftrag_id: null }] });
    expect(r.gespeichert).toBe(true);
  });
  it("voiture en échec : le retour suspendu ; le logement et la notification partent", async () => {
    const h = hand(new Set(["auto"]));
    const r = await mehrereEntscheiden(D, "o1", { handeln: h.f, rpc: async () => ({}), karte: AN });
    expect(r.erfolgreich).toEqual(["bett", "notiz"]); expect(r.ausgesetzt).toEqual(["rueck"]); expect(r.gescheitert).toEqual(["auto"]);
  });
  it("migration absente : gespeichert false, rien de rejoué ; main qui lève = échec de CETTE opération seulement", async () => {
    const h = hand(); const r = await mehrereEntscheiden(D, "o1", { handeln: h.f, rpc: async () => ({ fehler: true, code: "42883" }), karte: AN });
    expect(r.gespeichert).toBe(false); expect(h.f).toHaveBeenCalledTimes(4);
    const lev = vi.fn(async (a) => { if (a.schluessel.endsWith(":auto")) throw new Error("x"); return { lief: true, effekt: "signal" }; });
    const r2 = await mehrereEntscheiden(D, "o1", { handeln: lev, karte: AN });
    expect(r2.gescheitert).toEqual(["auto"]); expect(r2.ausgesetzt).toEqual(["rueck"]); expect(r2.erfolgreich).toEqual(["bett", "notiz"]);
  });
  it("un ordre dont la clé ne correspond pas : échec (aucun second chemin)", async () => {
    const f = vi.fn(async () => ({ lief: true, effekt: "wartet_ja", auftrag: { id: "x", schluessel: "autre" } }));
    const r = await mehrereEntscheiden(D, "o1", { handeln: f, karte: AN });
    expect(r.erfolgreich).toEqual([]); expect(r.gescheitert).toEqual(["auto", "bett"]);
  });
  it("gardes : option inconnue, sans opérations, paie, hors bureau, sans droit", async () => {
    const h = hand();
    expect(await mehrereEntscheiden(D, "zz", { handeln: h.f, karte: AN })).toEqual({ lief: false, grund: "option_unbekannt" });
    expect((await mehrereEntscheiden(D, "o2", { handeln: h.f, karte: AN })).grund).toBe("ungueltig");
    expect(await mehrereEntscheiden({ ...D, optionen: [{ id: "o1", geste: "lohn.x", operationen: OPS }] }, "o1", { handeln: h.f, karte: AN })).toEqual({ lief: false, grund: "lohn" });
    expect(await mehrereEntscheiden(D, "o1", { handeln: h.f, karte: AN, buero: false })).toEqual({ lief: false, grund: "kein_recht" });
    expect(await mehrereEntscheiden(D, "o1", { handeln: h.f, karte: AN, akteur: { rolle: "mitarbeiter", drole: "mitarbeiter" } })).toEqual({ lief: false, grund: "nicht_buero" });
    expect(h.f).not.toHaveBeenCalled();
  });
  it("entscheiden (un ordre) reste celui d'hier, clé AN ou AUS", async () => {
    const mk = () => { const rufe = []; return { rufe, handeln: async (a) => { rufe.push(a.schluessel); return { lief: true, effekt: "signal" }; }, rpc: async (n) => { rufe.push(n); return { id: D.id }; } }; };
    const a = mk(), b = mk();
    expect(JSON.stringify(await entscheiden(D, "o1", { handeln: a.handeln, rpc: a.rpc, karte: AUS }))).toBe(JSON.stringify(await entscheiden(D, "o1", { handeln: b.handeln, rpc: b.rpc, karte: AN })));
    expect(a.rufe).toEqual(b.rufe);
  });
});

describe("④ zumSpeichern clé AN : les opérations gardées, champs fermés", () => {
  it("id, geste, ablauf, schritt, modul, art, abhaengig — rien d'autre", () => {
    const dossier = { id: D.id, mandat: { objekt: "Baustelle B-7" }, varianten: [{ id: "o1", name: "Auto und Bett" }], ausgang: {} };
    const r = zumSpeichern(dossier, { o1: { geste: "f.auto", operationen: [{ ...OPS[1], notiz: "frei", name: "Erika" }] } }, { mehrere: true });
    expect(r.zeile.p_optionen[0].operationen).toEqual([{ id: "auto", geste: "f.auto", ablauf: null, schritt: null, modul: "fuhrpark", art: "umkehrbar", abhaengig: [] }]);
    expect(zumSpeichern(dossier, { o1: { geste: "f.auto", operationen: [{ id: "a", geste: "lohn.x" }] } }, { mehrere: true }).ok).toBe(false);
  });
});

describe("⑤ la migration écrite (texte ; PGlite : banc -pglite, NON PROUVÉ sous la garde n°46)", () => {
  const B = path.join(process.cwd(), "docs/plan-1217/compte3/besoins");
  const ALLER = fs.readFileSync(path.join(B, "concept-v2-dossier-mehrere-auftraege-1220.sql"), "utf8");
  const INV = fs.readFileSync(path.join(B, "concept-v2-dossier-mehrere-auftraege-1220_inverse.sql"), "utf8");
  const code = ALLER.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  it("aller : ni DELETE ni DROP ; la table des dossiers et des ordres non modifiées ; la clé d'ordre vérifiée ; inverse", () => {
    expect(code).not.toMatch(/\bdelete\s+from\b|\b(drop|truncate)\b/i);
    expect(code).not.toMatch(/alter table public\.zwilling_(entscheidungen|auftraege)\b/);
    expect(code).toContain("a.schluessel = 'v2dossier:' || p_id || ':' || p_option || ':' || (x ->> 'op')");
    expect(operationSchluessel("ent-1", "o1", "auto")).toBe("v2dossier:ent-1:o1:auto");
    expect(code).toContain("'concept:v2_dossier_mehrere_auftraege_1220'");
    for (const s of ["drop table if exists public.zwilling_entscheidung_operationen;", "drop function if exists public.zwilling_entscheidung_operationen_melden(text, text, jsonb);"]) expect(INV).toContain(s);
    // en production depuis, rangé dans supabase/ le 24.12.2026 : le fichier rangé porte le texte écrit, sans un mot changé ; aucun autre fichier du lot
    expect(fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => /mehrere_auftraege_1220|operationen_melden/.test(f))).toEqual(["20261220700200_v2_dossier_mehrere_auftraege_1220.sql"]);
    expect(fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261220700200_v2_dossier_mehrere_auftraege_1220.sql"), "utf8")).toContain(ALLER);
  });
});

describe("⑥ plan, fiche", () => {
  it("une ligne dans pilot/plan.js ; une fiche", () => {
    const plan = fs.readFileSync(path.join(process.cwd(), "src/modules/v2/pilot/plan.js"), "utf8");
    expect(plan.split("\n").filter((l) => l.includes(`"${MEHRERE_SCHALTER}"`))).toHaveLength(1);
    expect(fs.existsSync(path.join(process.cwd(), "docs/schalter/concept-v2-dossier-mehrere-auftraege-1220.md"))).toBe(true);
  });
});
