// V2 · K-R6 (compte 3, 19.12.2026) — banc client « un seul exécuteur » (concept 14.1-14.3, 12.2 ; LISTE-RESTE-V2 R6).
// ① clé AUS (absente, « aus », « ja », carte absente) : ausfuehren() rend EXACTEMENT ce que rend la base e47cec2c41 (copie
//    du fichier de base chargée à côté, mêmes scénarios) ; source = base + deux compléments de ligne ;
// ② contre-épreuve AN : aucune main n'est appelée, chaque opération ouverte → « ueber_vernetzung » ; la vérification de ce
//    qui est déjà parti (R33) reste ;
// ③ inventaire : chaque chemin d'écriture de src/modules/v2 figure dans AUSFUEHRUNGS_WEGE (balayage, paie jamais lue) ;
// ④ migration écrite (inverse, liste NACH), fiche, règles de code. Données INVENTÉES. TZ=UTC et TZ=Europe/Berlin, sous surveillant.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { ausfuehren } from "../ausfuehren.js";
import { vorAnwendung } from "../vorpruefung.js";
import { einAusfuehrerAn, nurVernetzung, AUSFUEHRUNGS_WEGE, EIN_AUSFUEHRER_SCHALTER, UEBER_VERNETZUNG } from "../einAusfuehrer.js";
import { dossierBereit, modulTuer, LAGE, GELESEN, alleRechte } from "./_bank.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const BASIS = "e47cec2c41";   // tête de reprise/pose-1218-n-essai au départ de K-R6
const QUELLE = "src/modules/v2/ausfuehrung/ausfuehren.js";
const KOPIE = path.join(WURZEL, "src/modules/v2/ausfuehrung/_basis_r6_banc_tmp.js");
const PAIE = /(^|\/)lohn/i;
let basis;

beforeAll(async () => {
  fs.writeFileSync(KOPIE, execFileSync("git", ["show", `${BASIS}:${QUELLE}`], { cwd: WURZEL, encoding: "utf8" }));
  basis = (await import(/* @vite-ignore */ KOPIE)).ausfuehren;
});
afterAll(() => { try { fs.unlinkSync(KOPIE); } catch { /* déjà retiré */ } });

const op = (d, s) => d.operationen.find((o) => o.schritt === s);
const deps = (d, tuer, karte) => ({ lage: { ...LAGE, karte }, haende: { "res-fz-bedarf-zuordnen": tuer.hand, "res-uk-nachfassen": tuer.hand },
  nachsehen: tuer.nachsehen, pruefung: vorAnwendung(d, { quellen: GELESEN }), rechte: alleRechte(d) });
/** Trois scénarios : passage neuf ; réponse perdue puis nouveau passage ; ausfuehrung AUS. → [sortie, appels] */
async function szenarien(f, karte) {
  const out = [];
  { const t = modulTuer(); const d = dossierBereit(); const r = await f(d, deps(d, t, karte)); out.push([r, t.aufrufe]); }
  { const d0 = dossierBereit(); const t = modulTuer({ verlierenBeim: new Set([op(d0, "fahrzeug-c").schluessel]) });
    const r1 = await f(d0, deps(d0, t, { ...LAGE.karte })); const r2 = await f(r1.dossier, deps(r1.dossier, t, karte)); out.push([r2, t.aufrufe]); }
  { const t = modulTuer(); const d = dossierBereit(); const r = await f(d, deps(d, t, karte && { ...karte, "concept:v2_ausfuehrung_1216": "aus" })); out.push([r, t.aufrufe]); }
  return JSON.parse(JSON.stringify(out));
}

describe("① clé AUS : la sortie de la base, à l'identique", () => {
  for (const [name, karte] of [["absente", { ...LAGE.karte }], ["aus", { ...LAGE.karte, [EIN_AUSFUEHRER_SCHALTER]: "aus" }],
    ["ja", { ...LAGE.karte, [EIN_AUSFUEHRER_SCHALTER]: "ja" }], ["carte nulle", null]]) {
    it(`clé ${name} : mêmes dossiers, protocoles et appels que la base`, async () => {
      expect(einAusfuehrerAn(karte)).toBe(false);
      expect(await szenarien(ausfuehren, karte)).toEqual(await szenarien(basis, karte));
    });
  }
  it("source : la base + deux compléments de ligne (aucune ligne ajoutée)", () => {
    const alt = execFileSync("git", ["show", `${BASIS}:${QUELLE}`], { cwd: WURZEL, encoding: "utf8" });
    const neu = lies(QUELLE);
    expect(neu.split("\n")).toHaveLength(alt.split("\n").length);
    const zurueck = neu.replace(' import { einAusfuehrerAn, nurVernetzung } from "./einAusfuehrer.js";   /* K-R6 : concept:v2_ein_ausfuehrer_1219 (AUS : rien) */', "")
      .replace(" if (einAusfuehrerAn(lage.karte)) return nurVernetzung(d, protokoll, ausfuehrungsStand(d));   /* K-R6 : un seul exécuteur (Vernetzung) */", "");
    expect(zurueck).toBe(alt);
  });
});

describe("② contre-épreuve AN : la V2 n'exécute plus rien elle-même", () => {
  const AN = { ...LAGE.karte, [EIN_AUSFUEHRER_SCHALTER]: "an" };
  it("aucune main appelée ; chaque opération ouverte → « ueber_vernetzung » ; la base, elle, aurait envoyé", async () => {
    const t = modulTuer(); const d = dossierBereit();
    const r = await ausfuehren(d, deps(d, t, AN));
    expect(r.lauf).toBe("vernetzung");
    expect(t.aufrufe).toEqual([]);
    expect(r.protokoll.length).toBe(d.operationen.length);
    expect(r.protokoll.every((p) => p.stand === "ueber_vernetzung" && p.grund === UEBER_VERNETZUNG)).toBe(true);
    expect(r.dossier).toBe(d);
    const t2 = modulTuer();
    expect((await basis(d, deps(d, t2, AN))).lauf).toBe("an");
    expect(t2.aufrufe.length).toBeGreaterThan(0);
  });
  it("R33 reste : une opération déjà partie est vérifiée (« da » → confirmée), sans aucun nouvel envoi", async () => {
    const d0 = dossierBereit();
    const t = modulTuer({ verlierenBeim: new Set([op(d0, "fahrzeug-c").schluessel]) });
    const r1 = await ausfuehren(d0, deps(d0, t, { ...LAGE.karte }));
    expect(op(r1.dossier, "fahrzeug-c").status).toBe("ohne_antwort");
    const vorher = t.aufrufe.length;
    const r2 = await ausfuehren(r1.dossier, deps(r1.dossier, t, AN));
    expect(t.aufrufe.length).toBe(vorher);
    expect(op(r2.dossier, "fahrzeug-c").status).toBe("bestaetigt");
    expect(r2.protokoll.find((p) => p.op === op(d0, "fahrzeug-c").id).stand).toBe("bestaetigt_nachgesehen");
    expect(r2.protokoll.filter((p) => p.op === op(d0, "fahrzeug-c").id)).toHaveLength(1);
  });
  it("nurVernetzung : opérations finies non répétées ; entrée vide sans casse", () => {
    const d = { operationen: [{ id: "a", status: "bestaetigt" }, { id: "b", status: "geplant", schluessel: "k" }] };
    expect(nurVernetzung(d, [], null).protokoll).toEqual([{ op: "b", schluessel: "k", stand: "ueber_vernetzung", grund: UEBER_VERNETZUNG }]);
    expect(nurVernetzung(null, [], null).protokoll).toEqual([]);
    expect(einAusfuehrerAn({ get [EIN_AUSFUEHRER_SCHALTER]() { throw new Error("x"); } })).toBe(false);
  });
});

describe("③ inventaire : aucun second chemin d'exécution dans src/modules/v2", () => {
  const SCHREIB = [
    [/\.(insert|upsert|update)\(/g, (m) => m[1]],
    [/\b(stufeHandeln|jaSagen|neinSagen|rueckgaengigMachen)\(/g, (m) => m[1]],
    [/\bhaende\[/g, () => "haende"],
    [/rpc\("([a-z_]+)"/g, (m) => m[1]],
  ];
  const NUR_LESEN = /(_lesen|_stand|_meine|waechter_uhr_stand)$/;
  function dateien(dir) {
    const out = [];
    for (const e of fs.readdirSync(path.join(WURZEL, dir), { withFileTypes: true })) {
      const p = `${dir}/${e.name}`;
      if (PAIE.test(p)) continue;   // paie : testée AVANT toute lecture, jamais ouverte
      if (e.isDirectory()) { if (e.name !== "__tests__") out.push(...dateien(p)); }
      else if (/\.(js|jsx)$/.test(e.name) && !/_basis_r6_banc_tmp/.test(e.name)) out.push(p);
    }
    return out;
  }
  it("chaque appel d'écriture trouvé figure dans l'inventaire, avec sa classe", () => {
    const gefunden = new Set();
    for (const f of dateien("src/modules/v2")) {
      const s = lies(f).split("\n").filter((z) => !/^\s*(\/\/|\*)/.test(z)).join("\n");
      for (const [re, name] of SCHREIB) for (const m of s.matchAll(re)) {
        const n = name(m);
        if (n === "update" || NUR_LESEN.test(n)) continue;   // .update( n'apparaît que sur des Map/hash hors écriture ; lectures exclues
        gefunden.add(`${f}|${n}`);
      }
    }
    const inventar = new Set(AUSFUEHRUNGS_WEGE.map((w) => `${w.datei}|${w.aufruf}`));
    expect([...gefunden].filter((x) => !inventar.has(x)).sort()).toEqual([]);
    expect([...inventar].filter((x) => !gefunden.has(x)).sort()).toEqual([]);
  });
  it("les gestes réels passent tous par la Vernetzung ; le seul autre exécuteur est coupé", () => {
    const klassen = new Set(AUSFUEHRUNGS_WEGE.map((w) => w.klasse));
    expect([...klassen].sort()).toEqual(["abgeschaltet", "dossier", "marke", "vernetzung"]);
    expect(AUSFUEHRUNGS_WEGE.filter((w) => w.klasse === "abgeschaltet").map((w) => w.datei)).toEqual([QUELLE]);
    for (const w of AUSFUEHRUNGS_WEGE.filter((x) => x.klasse === "vernetzung")) expect(lies(w.datei)).toMatch(/torGesten\(\)/);
  });
});

describe("④ migration écrite, fiche, règles", () => {
  const MIG = "supabase/migrations/20261219683100_v2_ein_ausfuehrer_1219.sql";
  const INV = "supabase/rollback/20261219683100_v2_ein_ausfuehrer_1219_inverse.sql";
  it("migration + inverse ; ajoutée à la liste NACH de vertretung-pglite ; aucune table ni donnée ; pas de paie", () => {
    const m = lies(MIG); const i = lies(INV);
    expect(m).toContain("create trigger v2_auftrag_braucht_entscheidung");
    expect(m).not.toMatch(/create table|insert into|update public\.|delete from/i);
    expect(m).not.toMatch(/lohn/i);
    expect(i).toContain("drop trigger if exists v2_auftrag_braucht_entscheidung");
    expect(i).toContain("drop function if exists public.v2_auftrag_braucht_entscheidung()");
    expect(i).toContain("drop function if exists public.v2_ein_ausfuehrer_an()");
    expect(lies("src/modules/tagesbericht/__tests__/vertretung-pglite.test.js")).toContain('"20261219683100_v2_ein_ausfuehrer_1219.sql"');
  });
  it("fiche : titre de la clé, Profil, Empfehlung: an, Rückweg, Standardwerte, Lohn/Projekte", () => {
    const f = lies("docs/schalter/concept-v2-ein-ausfuehrer-1219.md");
    expect(f.startsWith(`# ${EIN_AUSFUEHRER_SCHALTER} `)).toBe(true);
    for (const x of ["**Profil**", "Empfehlung: an", "## Rückweg", "## Standardwerte", "Lohn/Projekte : manuell, auf Wunsch des Chefs"]) expect(f).toContain(x);
  });
  it("aucun lookbehind, aucune importation de paie", () => {
    for (const f of [QUELLE, "src/modules/v2/ausfuehrung/einAusfuehrer.js"]) {
      expect(lies(f)).not.toMatch(/\(\?<[!=]/);
      expect(lies(f)).not.toMatch(/from\s+"[^"]*lohn/i);
    }
  });
});
