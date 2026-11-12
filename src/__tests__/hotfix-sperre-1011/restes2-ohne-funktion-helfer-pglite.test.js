// ============================================================
//  LOT I (11.11.2026) — LA MIGRATION 20261110112000, SUR UNE VRAIE BASE.
//
//  Décision du propriétaire (le propriétaire, 10.11.2026), mot pour mot : « La fonction
//  SAS et Bahnerder et Helfer n'ont pas de Sperre sur le Bahnarzt et le Psycho…
//  ça ne doit pas être un facteur bloquant pour ces trois fonctions-là. » Un
//  homme SANS fonction se lit Helfer POUR CETTE EXEMPTION, et pour rien d'autre.
//
//  Base de bout en bout (toutes les migrations MOINS celle-ci, droits de
//  PRODUCTION) : on mesure AVANT, on joue la migration, on mesure APRÈS.
//   ① PARITÉ : pour tout homme QUI A des fonctions, ma_voraussetzung_offen
//     répond pareil avant / après, dans les deux régimes ; un p_ma inconnu aussi ;
//   ② LE CAS NEUF : un homme SANS fonction (liste vide) n'est plus fermé par
//     Bahnarzt / Psycho (une liste d'entrées vides, que `normFunktion` efface à
//     l'écriture, n'est pas visée : inchangée) ; l'Aufenthaltstitel le
//     ferme toujours ; AUCUN type à fonctions ne lui devient dû (ni 200, ni 100) ;
//   ③ le miroir dit ce que le client dit (maPlanbar du dossier complet), homme
//     par homme, dans les deux régimes ;
//   ④ UN seul corps change : ni ma_gesperrte_funktionen, ni planbar_medizinisch,
//     ni signature, ni droits, ni search_path ; aucune ligne de table ne bouge ;
//     la migration se rejoue.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { maPlanbar } from "../../modules/verwaltung/logic.js";

const MIG = "20261110112000_sperre_ohne_funktion_ist_helfer.sql";
const FN3 = ["planbar_medizinisch", "ma_voraussetzung_offen", "ma_gesperrte_funktionen"];
const REGELN = ["nur_abgelaufen", "auch_fehlend"];
const U = (n) => `e0000000-0000-4000-8000-0000000020${String(n).padStart(2, "0")}`;
const TYP = { ba: U(1), psy: U(2), auf: U(3), sipo: U(4), baf: U(5) };
// [clé, fonctions au registre, pièces périmées, pièces jamais déposées]
const MA = [
  ["ohneBa", [], ["ba"], []], ["ohnePsy", [], ["psy"], []], ["ohneBeide", [], ["ba", "psy"], []], ["ohneAuf", [], ["auf"], []],
  ["ohneBaf", [], ["baf"], []], ["ohneGut", [], [], []], ["ohneFehlt", [], [], ["ba", "psy"]], ["ohneFehltAuf", [], [], ["auf"]],
  ["ohneFehltBaf", [], [], ["baf"]], ["ohneSipo", [], ["sipo"], []], ["leerText", ["", "  "], ["ba"], []], ["leerTextAuf", [""], ["auf"], []],
  ["helferBa", ["200 HELFER"], ["ba"], []], ["helferAuf", ["200 HELFER"], ["auf"], []], ["helferBaf", ["200 HELFER"], ["baf"], []],
  ["sipoBa", ["100 SI"], ["ba"], []], ["sipoGut", ["100 SI"], [], []], ["sipoSchein", ["100 SI"], ["sipo"], []], ["sipoFehlt", ["100 SI"], [], ["ba"]],
  ["beideBa", ["100 SI", "200 HELFER", "250 BAE"], ["ba"], []], ["sasPsy", ["300 SAS"], ["psy", "ba"], []], ["baeFehlt", ["250 BAE"], [], ["ba", "psy"]],
  ["hibBaf", ["375 HIB"], ["baf"], []],
];
const ID = Object.fromEntries(MA.map(([k], i) => [k, U(11 + i)]));
const OHNE = MA.filter(([, fn]) => !fn.length).map(([k]) => k);
const LEER = MA.filter(([, fn]) => fn.length && !fn.some((f) => f.trim())).map(([k]) => k);   // entrées vides : hors décision, inchangées
const MIT = MA.filter(([, fn]) => fn.some((f) => f.trim())).map(([k]) => k);
const FREMD = U(99);   // ne désigne personne

// le même décor, tel que le client le lit
const TYPEN = [
  { id: "ba", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: true },
  { id: "psy", name: "Psychologische Untersuchung", kategorie: "medizinisch", pflicht: true },
  { id: "auf", name: "Aufenthaltstitel und Arbeitserlaubnis", kategorie: "aufenthalt_arbeit", pflicht: true },
  { id: "sipo", name: "SiPo-Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["100"] },
  { id: "baf", name: "Bahnarzt freiwillig", kategorie: "medizinisch", pflicht: false, voraussetzungFuerFunktionen: ["200"] },
];
const tag = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const akte = ([k, , alt, fehlt]) => Object.keys(TYP).filter((t) => !fehlt.includes(t))
  .map((t) => ({ id: `${k}-${t}`, mitarbeiterId: k, typId: t, createdAt: "2026-01-15T08:00:00.000Z", ablaufAm: tag(alt.includes(t) ? -10 : 300) }));

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const attribute = () => q(`select p.proname, pg_get_function_identity_arguments(p.oid) args, p.prosecdef, p.provolatile, p.proconfig::text cfg,
    pg_get_function_result(p.oid) res, p.proacl::text acl
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any($1) order by 1, 2`, [FN3]);
const koerper = async () => Object.fromEntries((await q(`select p.proname, md5(p.prosrc) h from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = any($1)`, [FN3])).map((r) => [r.proname, r.h]));
const zeilen = async () => (await q(`select (select count(*) from public.mitarbeiter)::int ma, (select count(*) from public.ma_dokumente)::int dok,
  (select count(*) from public.dokument_typen)::int typ, (select md5(string_agg(id::text || coalesce(planbar::text, '') || coalesce(funktionen::text, '') || coalesce(gesperrte_funktionen::text, ''), '|' order by id)) from public.mitarbeiter) h`))[0];
const spiegel = async () => Object.fromEntries(await Promise.all([...MA.map(([k]) => [k, ID[k]]), ["fremd", FREMD]].map(async ([k, id]) => {
  const [r] = await q("select public.ma_voraussetzung_offen($1::uuid) offen, public.ma_gesperrte_funktionen($1::uuid) gesperrt", [id]);
  return [k, { offen: r.offen, gesperrt: [...r.gesperrt].sort() }];
})));
const messen = async () => {
  const sp = {};
  for (const regel of REGELN) { await setzen("app:stammdaten", { dokumentRegel: regel }); sp[regel] = await spiegel(); }
  return { spiegel: sp, attribute: await attribute(), koerper: await koerper(), zeilen: await zeilen() };
};

let VOR, NACH;
beforeAll(async () => {
  db = await basisAufbauen({ ohne: [MIG] });
  await db.exec("set session_replication_role = replica");   // le miroir posé sans déclencheur : on mesure la fonction
  await q(`insert into public.dokument_typen (id, name, kategorie, pflicht, voraussetzung_fuer_funktionen) values
    ($1, 'Bahnarzt-Untersuchung', 'medizinisch', true, '{}'), ($2, 'Psychologische Untersuchung', 'medizinisch', true, '{}'),
    ($3, 'Aufenthaltstitel und Arbeitserlaubnis', 'sonstiges', true, '{}'), ($4, 'SiPo-Schein', 'sonstiges', false, '{100}'),
    ($5, 'Bahnarzt freiwillig', 'medizinisch', false, '{200}')`, Object.values(TYP));
  for (const m of MA) {
    const [k, fn, alt, fehlt] = m;
    await q("insert into public.mitarbeiter (id, name, funktionen) values ($1, $2, $3)", [ID[k], "Testperson " + k, fn]);
    for (const t of Object.keys(TYP)) if (!fehlt.includes(t))
      await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + $3::int)", [ID[k], TYP[t], alt.includes(t) ? -10 : 300]);
  }
  await db.exec("set session_replication_role = origin");
  VOR = await messen();
  await spielen(db, MIG);
  NACH = await messen();
}, 1800000);
afterAll(async () => { if (db) await db.close(); });

describe("Lot I · ① parité : un homme qui A des fonctions est jugé comme avant", () => {
  it("le décor : des hommes avec et sans fonction, ouverts et fermés, dans les deux régimes", () => {
    expect([OHNE.length, LEER.length, MIT.length]).toEqual([10, 2, 11]);
    for (const regel of REGELN) {
      const v = MIT.map((k) => VOR.spiegel[regel][k].offen);
      expect(v.includes(true) && v.includes(false), regel).toBe(true);
    }
  });
  for (const regel of REGELN) {
    it(`${regel} : ma_voraussetzung_offen ET ma_gesperrte_funktionen identiques avant / après pour les ${MIT.length} hommes à fonctions, et pour un p_ma inconnu`, () => {
      for (const k of [...MIT, ...LEER, "fremd"]) expect(NACH.spiegel[regel][k], `${regel} · ${k}`).toEqual(VOR.spiegel[regel][k]);
      // le hotfix du matin tient : Helfer / SAS / BAE ouverts sous Bahnarzt ou Psycho en défaut, Sipo fermé, Aufenthaltstitel ferme le Helfer
      const n = NACH.spiegel[regel];
      expect([n.helferBa.offen, n.sasPsy.offen, n.baeFehlt.offen, n.sipoBa.offen, n.beideBa.offen, n.helferAuf.offen, n.helferBaf.offen, n.sipoGut.offen, n.hibBaf.offen])
        .toEqual([false, false, false, true, true, true, true, false, false]);
    });
    it(`${regel} : ma_gesperrte_funktionen ne bouge pour PERSONNE (homme sans fonction compris : il n'a aucune fonction à nommer)`, () => {
      for (const [k] of MA) expect(NACH.spiegel[regel][k].gesperrt, `${regel} · ${k}`).toEqual(VOR.spiegel[regel][k].gesperrt);
      for (const k of OHNE) expect(NACH.spiegel[regel][k].gesperrt, k).toEqual([]);
    });
  }
});

describe("Lot I · ② le cas neuf : un homme SANS fonction n'est plus fermé par Bahnarzt / Psycho, et rien de plus", () => {
  const offen = (wann, regel) => Object.fromEntries(OHNE.map((k) => [k, wann.spiegel[regel][k].offen]));
  it("avant : Bahnarzt / Psycho périmés le fermaient (les deux régimes), manquants en régime strict", () => {
    for (const regel of REGELN) expect(offen(VOR, regel), regel).toMatchObject({ ohneBa: true, ohnePsy: true, ohneBeide: true, ohneAuf: true,
      ohneBaf: false, ohneGut: false, ohneSipo: false });
    expect(offen(VOR, "nur_abgelaufen")).toMatchObject({ ohneFehlt: false, ohneFehltAuf: false, ohneFehltBaf: false });
    expect(offen(VOR, "auch_fehlend")).toMatchObject({ ohneFehlt: true, ohneFehltAuf: true, ohneFehltBaf: false });
  });
  it("après : Bahnarzt / Psycho ne le ferment plus — périmés ou manquants", () => {
    for (const regel of REGELN) expect(offen(NACH, regel), regel).toMatchObject({ ohneBa: false, ohnePsy: false, ohneBeide: false, ohneGut: false,
      ohneFehlt: false });
  });
  it("après : l'Aufenthaltstitel le ferme toujours — périmé (les deux régimes), manquant (régime strict)", () => {
    for (const regel of REGELN) expect(offen(NACH, regel), regel).toMatchObject({ ohneAuf: true });
    expect([NACH.spiegel.nur_abgelaufen.ohneFehltAuf.offen, NACH.spiegel.auch_fehlend.ohneFehltAuf.offen]).toEqual([false, true]);
  });
  it("après : AUCUN type à fonctions ne lui devient dû — celui qui vise 200 ferme le Helfer INSCRIT, pas l'homme sans fonction ; le Schein du Sipo non plus", () => {
    for (const regel of REGELN) {
      expect([NACH.spiegel[regel].ohneBaf.offen, NACH.spiegel[regel].helferBaf.offen], regel).toEqual([false, true]);
      expect([NACH.spiegel[regel].ohneSipo.offen, NACH.spiegel[regel].ohneFehltBaf.offen], regel).toEqual([false, false]);
    }
  });
  it("après : hors de l'exemption, RIEN ne bouge pour l'homme sans fonction — seuls Bahnarzt / Psycho changent sa réponse", () => {
    const nurMedizin = { nur_abgelaufen: ["ohneBa", "ohneBeide", "ohnePsy"], auch_fehlend: ["ohneBa", "ohneBeide", "ohneFehlt", "ohnePsy"] };
    for (const regel of REGELN)
      expect(OHNE.filter((k) => NACH.spiegel[regel][k].offen !== VOR.spiegel[regel][k].offen).sort(), regel).toEqual(nurMedizin[regel]);
  });
});

describe("Lot I · ③ le miroir dit ce que le client dit", () => {
  for (const regel of REGELN) {
    it(`${regel} : pour chacun des ${MA.length} hommes, « offen » du serveur = « nicht planbar » de maPlanbar (dossier complet)`, () => {
      const ab = [];
      for (const m of MA.filter((x) => !LEER.includes(x[0]))) {
        const [k, fn] = m;
        const client = !maPlanbar(akte(m), TYPEN, fn, new Date(), { dokumentRegel: regel }).planbar;
        if (client !== NACH.spiegel[regel][k].offen) ab.push({ k, fn, client, server: NACH.spiegel[regel][k].offen });
      }
      expect(ab, JSON.stringify(ab)).toEqual([]);
      // témoin : AVANT la migration, le serveur contredisait ce client sur les hommes sans fonction
      const vorAb = MA.filter((x) => !LEER.includes(x[0])).filter((m) => !maPlanbar(akte(m), TYPEN, m[1], new Date(), { dokumentRegel: regel }).planbar !== VOR.spiegel[regel][m[0]].offen).map((m) => m[0]);
      expect(vorAb.length).toBeGreaterThan(0);
      expect(vorAb.every((k) => OHNE.includes(k)), vorAb.join(",")).toBe(true);
    });
  }
});

describe("Lot I · ④ un seul corps change, rien d'autre", () => {
  it("seul le corps de ma_voraussetzung_offen change ; signature, stable, search_path et droits des trois fonctions : identiques", () => {
    expect(NACH.koerper.ma_voraussetzung_offen).not.toBe(VOR.koerper.ma_voraussetzung_offen);
    expect(NACH.koerper.ma_gesperrte_funktionen).toBe(VOR.koerper.ma_gesperrte_funktionen);
    expect(NACH.koerper.planbar_medizinisch).toBe(VOR.koerper.planbar_medizinisch);
    expect(NACH.attribute).toEqual(VOR.attribute);
    expect(VOR.attribute.map((a) => a.proname).sort()).toEqual([...FN3].sort());
    for (const a of NACH.attribute) expect(String(a.cfg), a.proname).toContain("search_path=public, pg_temp");
  });
  it("aucune donnée touchée : mêmes lignes, même planbar / funktionen / gesperrte_funktionen dans mitarbeiter (aucun recalcul)", () => {
    expect(NACH.zeilen).toEqual(VOR.zeilen);
  });
  it("rejouable : la migration se rejoue sans erreur et sans rien changer", async () => {
    await spielen(db, MIG);
    expect(await attribute()).toEqual(NACH.attribute);
    expect(await koerper()).toEqual(NACH.koerper);
    await setzen("app:stammdaten", { dokumentRegel: "auch_fehlend" });
    expect(await spiegel()).toEqual(NACH.spiegel.auch_fehlend);
  });
  it("le fichier ne retire rien : ni drop, ni delete, ni truncate, ni grant / revoke", async () => {
    const fs = await import("node:fs");
    const sql = fs.readFileSync(`supabase/migrations/${MIG}`, "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n").toLowerCase();
    for (const wort of ["drop ", "delete ", "truncate", "grant ", "revoke ", "alter ", "insert ", "update "]) expect(sql.includes(wort), wort).toBe(false);
    expect(sql.match(/create or replace function/g).length).toBe(1);
  });
});
