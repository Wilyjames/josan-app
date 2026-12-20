// ============================================================
//  BANC · NETZ P4 (M9, 30.11.2026) — les trous de la PAIE et des signaux à créer. Concept et propositions SEULEMENT.
//   ① FEHLENDE_SIGNALE cohérent : une entrée est ouverte, `geliefert` ou `ausserhalb`, jamais deux ; S45
//      (Eingangsrechnung) est HORS APP (Inhaberin 29.11) ; S11 (Auslagen) aussi (Inhaberin 30.11) : plus AUCUNE
//      entrée ouverte (hier : S11 seul ouvert) ;
//   ② un signal `ausserhalb` n'est fourni par AUCUNE migration ni aucun inverse ;
//   ③ la PROPOSITION des liens de paie (docs/netz/PAIE-LIENS-VORSCHLAG.json) : les 11 liens de paie d'origine,
//      chacun ≤ 1, jamais appliquée (aucun code ne la lit ; D1 inchangé ; le noyau coupe toujours la paie). Depuis
//      P6 et « oui les 7 » (Inhaberin 30.11), seuls S06 et F19 portent encore `paie` dans le code ;
//   ④ aucun champ montant n'est lu : garde statique sur le noyau, l'edge et les migrations / inverses netz ;
//      les documents P4 ne portent aucun montant ;
//   ⑤ carte égale : le noyau, avec les décisions D1 et sans clé, produit EXACTEMENT les lignes d'avant P4.
//  DONNÉES INVENTÉES. Aucun nom.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { netzLauf } from "../netzLauf.js";
import { DRAHT_VORSCHLAEGE, NACH_D1, FEHLENDE_SIGNALE } from "../drahtVorschlaege.js";
import { stufeVon, STUFE } from "../verdrahtungKern.js";
import KERN from "../netzKern.gen.json";
import ENTSCHEIDUNGEN from "../draht-entscheidungen-20261128.json";

const RACINE = process.cwd();
const lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
const da = (p) => fs.existsSync(path.join(RACINE, p));
const VORSCHLAG_PFAD = "docs/netz/PAIE-LIENS-VORSCHLAG.json";
const PAIE_IDS = ["S05", "S06", "S08", "S09", "S47", "F01", "F02", "F19", "R37", "R38", "B05"]; const AN_P6 = ["S47", "R38"];
const AN_7 = ["S05", "S08", "S09", "F01", "F02", "R37", "B05"]; const OFFEN = [...AN_P6, ...AN_7];   // M9 (30.11) : Inhaberin « oui les 7 » : les 7 liens dont le schutz paie est retiré ; S06 et F19 restent paie (hier : AN_P6 seuls ouverts)   // M9 P6 (30.11) : les deux liens de paie dont le schutz est retiré (Inhaberin « alles an », recadrage coordination)
const sqlCode = (t) => t.split("\n").map((l) => l.replace(/--.*$/, "")).join("\n");
const jsCode = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((l) => l.replace(/(^|[^:"'])\/\/.*$/, "$1")).join("\n");
const NETZ_SQL_ALLE = [
  ...fs.readdirSync(path.join(RACINE, "supabase/migrations")).filter((n) => /_netz_.*\.sql$/.test(n)).map((n) => `supabase/migrations/${n}`),
  ...fs.readdirSync(path.join(RACINE, "supabase/rollback")).filter((n) => /_netz_.*\.sql$/.test(n)).map((n) => `supabase/rollback/${n}`),
];
// n°66 (C3 NP-1220) : une migration ou un inverse dont le NOM est de la paie n'est jamais lu (exclu par le nom AVANT la lecture, compté).
const NETZ_SQL = NETZ_SQL_ALLE.filter((p) => !/lohn/i.test(p));

describe("① FEHLENDE_SIGNALE cohérent", () => {
  it("chaque entrée : un `von` d'Ereignis, ce qui manque, et AU PLUS un statut (geliefert ou ausserhalb)", () => {
    for (const f of FEHLENDE_SIGNALE) {
      expect(f.von, f.von).toMatch(/^ereignis:[a-z][a-z0-9_]*:[a-z][a-z0-9_]*$/);
      expect(typeof f.fehlt === "string" && f.fehlt.trim().length > 0, f.von).toBe(true);
      expect(!!f.geliefert && !!f.ausserhalb, f.von).toBe(false);
      if ("ausserhalb" in f) expect(typeof f.ausserhalb === "string" && f.ausserhalb.trim().length > 0, f.von).toBe(true);
      expect(Object.keys(f).every((k) => ["von", "fehlt", "geliefert", "ausserhalb"].includes(k)), f.von).toBe(true);
    }
    expect(new Set(FEHLENDE_SIGNALE.map((f) => f.von)).size).toBe(FEHLENDE_SIGNALE.length);
  });
  it("S45 Eingangsrechnung : hors app, par décision de la propriétaire", () => {
    const s45 = DRAHT_VORSCHLAEGE.find((d) => d.id === "S45");
    expect(s45).toMatchObject({ von: "ereignis:rechnung:eingang", nach: "eingangsrechnung", wirkung: "startet" });
    expect(FEHLENDE_SIGNALE.find((f) => f.von === s45.von)).toEqual({ von: "ereignis:rechnung:eingang", fehlt: "Signal Eingangsrechnung eingegangen",
      ausserhalb: "Eingangsrechnungen werden außerhalb der App erfasst (Inhaberin 29.11)" });
  });
  it("plus AUCUNE entrée ouverte : S11 Auslagen est hors app ; S11 n'a pas de migration (concept seulement)", () => {   // M9 (30.11) : S11 HORS APP, Inhaberin 30.11 (hier : « il ne reste d'OUVERT que S11 »)
    expect(FEHLENDE_SIGNALE.filter((f) => !f.geliefert && !f.ausserhalb).map((f) => f.von)).toEqual([]);   // M9 (30.11) : S11 HORS APP, Inhaberin 30.11 (hier : ["ereignis:antrag:auslagen"])
    expect(FEHLENDE_SIGNALE.filter((f) => f.ausserhalb).map((f) => f.von)).toEqual(["ereignis:antrag:auslagen", "ereignis:rechnung:eingang"]);   // M9 (30.11) : S11 HORS APP, Inhaberin 30.11 (hier : ["ereignis:rechnung:eingang"])
    expect(FEHLENDE_SIGNALE.find((f) => f.von === "ereignis:antrag:auslagen").ausserhalb).toMatch(/außerhalb der App.*Inhaberin 30\.11/);   // M9 (30.11) : S11 HORS APP, Inhaberin 30.11 (hier : ouvert)
    expect(da("docs/netz/S11-AUSLAGEN-KONZEPT.md")).toBe(true);
    for (const p of NETZ_SQL) expect(sqlCode(lies(p)), p).not.toContain("'antrag:auslagen'");
  });
});

describe("② un signal hors app n'est fourni par aucune migration", () => {
  it("aucune migration ni aucun inverse n'émet un fait `ausserhalb`", () => {
    const alleMitPaie = [...fs.readdirSync(path.join(RACINE, "supabase/migrations")).map((n) => `supabase/migrations/${n}`),
      ...fs.readdirSync(path.join(RACINE, "supabase/rollback")).map((n) => `supabase/rollback/${n}`)].filter((p) => p.endsWith(".sql"));
    const alle = alleMitPaie.filter((p) => !/lohn/i.test(p));   // n°66 : paie exclue par le nom AVANT la lecture
    expect(alleMitPaie.length - alle.length, "migrations et inverses de paie exclus par le nom (limite déclarée, n°66)").toBe(81);
    expect(NETZ_SQL_ALLE.length - NETZ_SQL.length, "migrations netz de paie exclues par le nom (limite déclarée, n°66)").toBe(2);
    for (const f of FEHLENDE_SIGNALE.filter((x) => x.ausserhalb)) {
      const typ = f.von.slice("ereignis:".length);
      for (const p of alle) expect(sqlCode(lies(p)).includes(`'${typ}'`), `${p} : ${typ}`).toBe(false);
    }
  });
});

describe("③ la proposition des liens de paie : ≤ 1, jamais appliquée", () => {
  let V = null;
  beforeAll(() => { V = JSON.parse(lies(VORSCHLAG_PFAD)); });
  it("les 11 liens de paie d'origine proposés à 0 ou 1, chacun avec sa raison ; seuls S06 et F19 gardent `paie`", () => {   // M9 (30.11) : Inhaberin « oui les 7 » (hier : « exactement les 11 liens `paie` du code »)
    const paie = DRAHT_VORSCHLAEGE.filter((d) => (d.schutz || []).includes("paie")).map((d) => d.id);
    expect(paie).toEqual(PAIE_IDS.filter((id) => !OFFEN.includes(id)));   // M9 (30.11) : Inhaberin « oui les 7 » : S47, R38 et les 7 n'ont plus de schutz paie, reste ["S06", "F19"] (hier : PAIE_IDS sans AN_P6 ; avant P6 : les 11)
    expect(paie).toEqual(["S06", "F19"]);   // M9 (30.11) : Inhaberin « oui les 7 » (hier : les 9)
    expect(Object.keys(V.vorschlag)).toEqual(PAIE_IDS);
    expect(Object.keys(V.grund)).toEqual(PAIE_IDS);
    for (const id of PAIE_IDS) expect([STUFE.AUS, STUFE.VORSCHLAGEN], id).toContain(V.vorschlag[id]);
    expect(NACH_D1.some((id) => PAIE_IDS.includes(id))).toBe(false);
  });
  it("non appliquée : D1 garde « ja, stufe 0 » ; le noyau coupe toujours la paie ; aucun code ne lit la proposition", () => {
    for (const id of PAIE_IDS) expect(ENTSCHEIDUNGEN.entscheidungen[id], id).toEqual({ entscheidung: "ja", stufe: 0 });
    for (const id of PAIE_IDS) expect(stufeVon(DRAHT_VORSCHLAEGE.find((d) => d.id === id), { [id]: V.vorschlag[id] }).stufe, id).toBe(OFFEN.includes(id) ? STUFE.VORSCHLAGEN : STUFE.AUS);   // M9 (30.11) : Inhaberin « oui les 7 » : les 7 suivent aussi la proposition (1) ; S06 et F19 coupés (hier : AN_P6 seuls)   // M9 P6 (30.11) : S47 et R38 suivent la décision (1), les 9 autres restent coupés (hier : tous coupés)
    const leser = [];
    let paieAusgeschlossen = 0;   // n°66 (C3 NP-1220) : un nom de paie n'est ni ouvert ni parcouru (exclu par le nom AVANT la lecture, compté)
    const gehen = (dir) => {
      for (const e of fs.readdirSync(path.join(RACINE, dir), { withFileTypes: true })) {
        const p = `${dir}/${e.name}`;
        if (/lohn/i.test(p)) { paieAusgeschlossen++; continue; }
        if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") gehen(p); continue; }
        if (/\.(js|jsx|ts|mjs|sql|json)$/.test(e.name) && lies(p).includes("PAIE-LIENS-VORSCHLAG")) leser.push(p);
      }
    };
    for (const d of ["src", "supabase", "scripts"]) gehen(d);
    expect(leser).toEqual([]);
    expect(paieAusgeschlossen, "noms de paie exclus du parcours (limite déclarée, n°66)").toBe(83);
  });
});

/** M9 04.12 : retire l'opérande littéral d'un `~` / `~*` / `!~` (un motif qu'on REFUSE, pas un champ qu'on lit). */
const ohneRefusMotiv = (code) => code.replace(/!?~\*?\s*'(?:[^']|'')*'/g, "~ ''");
// rot-e (10.12) : le libellé d'une étape (`"titel": "…"`, texte d'écran du modèle d'Ablauf, ex. « Kfz-Kosten des Fahrzeugs
// erfassen », « Tankbeleg prüfen (Betrag, OCR, …) » dans 20261207120700_netz_profil_verteilung.sql) n'est pas une lecture de
// montant : c'est une phrase posée telle quelle, aucune colonne ni clé n'est lue. Seule la VALEUR d'une clé JSON « titel » est
// vidée ; une clé `"betrag": …` ou un `->> 'kosten'` restent attrapés (témoins plus bas).
const ohneTitel = (code) => code.replace(/"titel":\s*"(?:[^"\\]|\\.)*"/g, '"titel": ""');

describe("④ aucun champ montant n'est lu", () => {
  const MONTANT = /\b(betrag\w*|netto|brutto|summe|gehalt|stundensatz|stundenlohn|lohnsatz|zuschlag\w*|abzug_?betrag|preis|kosten)\b/i;
  it("témoin : la garde voit un montant planté dans le code, pas dans un commentaire", () => {
    expect(sqlCode("select a.daten ->> 'betrag' from t -- rien").match(MONTANT)).not.toBe(null);
    expect(sqlCode("select 1 -- jamais betrag ni netto").match(MONTANT)).toBe(null);
    expect(jsCode("const x = a.brutto; // ok").match(MONTANT)).not.toBe(null);
    expect(jsCode("/* betrag */ const x = 1; // netto").match(MONTANT)).toBe(null);
    //  M9 04.12 : le motif d'un REFUS (opérande d'un `~` / `~*`, ex. F1-bis de M14 qui refuse les mots de paie) n'est pas une lecture.
    expect(ohneRefusMotiv(sqlCode("select 1 where v_k ~ '(lohn|gehalt|payroll)'")).match(MONTANT)).toBe(null);
    expect(ohneRefusMotiv(sqlCode("select a.daten ->> 'gehalt' from t where v ~* '(x)'")).match(MONTANT)).not.toBe(null);
    //  rot-e 10.12 : le libellé d'étape n'est pas une lecture ; une clé ou une colonne montant, si.
    expect(ohneTitel(`'[{"nr": 4, "titel": "Kfz-Kosten des Fahrzeugs erfassen", "profil": "fuhrpark"}]'::jsonb`).match(MONTANT)).toBe(null);
    expect(ohneTitel(`'[{"nr": 4, "titel": "x", "kosten": 12}]'::jsonb`).match(MONTANT)).not.toBe(null);
    expect(ohneTitel(sqlCode("select s ->> 'kosten', '{\"titel\": \"Kosten\"}' from t")).match(MONTANT)).not.toBe(null);
  });
  it("le noyau et l'edge (code, sans les commentaires)", () => {
    for (const p of ["src/lib/zwilling/netzLauf.js", "src/lib/zwilling/verdrahtungKern.js", "src/lib/zwilling/netzBasis.js",
      "src/lib/zwilling/drahtVorschlaege.js", "supabase/functions/netz-vorschlaege/index.ts"]) {
      expect(jsCode(lies(p)).match(MONTANT), p).toBe(null);
    }
  });
  it("toutes les migrations netz et leurs inverses (code, sans les commentaires)", () => {
    expect(NETZ_SQL.length).toBeGreaterThan(20);
    for (const p of NETZ_SQL) expect(ohneTitel(ohneRefusMotiv(sqlCode(lies(p)))).match(MONTANT), p).toBe(null);
  });
  it("les documents P4 ne portent aucun montant chiffré", () => {
    for (const p of ["docs/netz/PAIE-LIENS-INVENTAR.md", "docs/netz/S11-AUSLAGEN-KONZEPT.md", VORSCHLAG_PFAD]) {
      expect(lies(p).match(/\d+([.,]\d+)?\s*(€|eur\b|euro)/i), p).toBe(null);
    }
  });
});

describe("⑤ carte égale : sans clé, le noyau produit exactement ce qu'il produisait avant P4", () => {
  const FIX = JSON.parse(lies("src/modules/tagesbericht/__tests__/fixtures/e1-ablaufvorlagen-staging.json"));
  const ENT = Object.entries(ENTSCHEIDUNGEN.entscheidungen).map(([draht_id, e]) => ({ draht_id, ...e }));
  const vons = [...new Set(DRAHT_VORSCHLAEGE.map((d) => d.von))];
  const typen = (q) => vons.filter((v) => v.startsWith(`${q}:`)).map((v) => v.slice(q.length + 1));
  const dossiers = [
    ...typen("ende").map((m) => ({ id: `funktion_folge:${m}:fertig`, modell: m, anlass: "fertig", schritte: [{ nr: 1, stand: "erledigt" }] })),
    ...typen("schritt").map((s) => { const [m, nr] = s.split("#"); return { id: `funktion_folge:${m}:lauf_${nr}`, modell: m, anlass: `lauf_${nr}`,
      schritte: Array.from({ length: Number(nr) }, (_, i) => ({ nr: i + 1, stand: i + 1 < Number(nr) ? "erledigt" : "offen" })) }; }),
  ];
  const lage = (ent) => ({ heute: "2026-12-01", feiertage: [], funktionen: FIX.funktionen, aufgaben: [],
    ablaeufe: FIX.modelle.map((m) => ({ id: m.id, name: m.id, version: 1, schritte: m.schritte })), entscheidungen: ent,
    glocken: typen("glocke").map((typ) => ({ typ, objekt: "o1" })), ereignisse: typen("ereignis").map((typ) => ({ typ, objekt: "o1" })), dossiers });
  const karte = (r) => crypto.createHash("sha256").update(JSON.stringify([...r.zeilen].map((z) => ({ ...z }))
    .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b))))).digest("hex");
  // Empreintes relevées sur la BASE m3/train49 @eab71a3d38 (avant P4), même monde, mêmes décisions D1.
  const VORHER = { zeilen: 115, karte: "38b3dda2f8fffa43fe9227918713eb924f6caf6f7befc7d153616e613fff7a04" };
  it("toutes les sources de tous les liens à la fois : mêmes lignes, même empreinte qu'avant", () => {
    const r = netzLauf({ lage: lage(ENT), register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
    expect({ zeilen: r.zeilen.length, karte: karte(r) }).toEqual(VORHER);
  });
  it("toute ligne reste ≤ 1 ; aucun lien encore paie (S06, F19) ne produit, même décidé à 1 ; le fait hors app S45 reste sans source", () => {   // M9 (30.11) : Inhaberin « oui les 7 » (hier : « aucun lien de paie ne produit »)
    const tout1 = ENT.map((e) => (PAIE_IDS.includes(e.draht_id) ? { ...e, stufe: 1 } : e));
    for (const ent of [ENT, tout1]) {
      const r = netzLauf({ lage: lage(ent), register: KERN.register, vorschlaege: DRAHT_VORSCHLAEGE });
      expect(r.zeilen.length).toBeGreaterThan(0);
      for (const z of r.zeilen) expect(z.stufe <= STUFE.VORSCHLAGEN, z.draht_id).toBe(true);
      expect(r.zeilen.filter((z) => PAIE_IDS.includes(z.draht_id) && !OFFEN.includes(z.draht_id))).toEqual([]);   // M9 (30.11) : Inhaberin « oui les 7 » : seuls S06 et F19 restent sans ligne (hier : PAIE_IDS sans AN_P6)   // M9 P6 (30.11) : seuls S47 et R38 peuvent produire (hier : aucun lien de paie)
      expect(r.zeilen.some((z) => ["monatsabschluss_lohn", "urlaub_antrag", "vorschuss"].includes(z.ablauf_id) && !OFFEN.includes(z.draht_id))).toBe(false);   // M9 (30.11) : Inhaberin « oui les 7 » (hier : !AN_P6)
    }
  });
});
