// ============================================================================
//  B-07 · K1E-03 · C15 direkt · E21 (Befund 38-9) — der Rechte-Editor
//  kennzeichnet jedes Sonderrecht, das der Server NICHT prüft.
// ============================================================================
//  Befund 38-9 (docs/AUDIT-BUSINESS-2026-10-30/38-sicherheit-rls.md @ bb3da088c):
//  „Von den 44 Sonderrechten des Katalogs prüft der Server nur 8 … Ein Entzug
//  in der Rechte-Tabelle versteckt also nur den Knopf." Fehlender Bildschirm 1:
//  „Rechte-Editor ohne Kennzeichnung ‚nur Bildschirm' und ‚Server prüft'".
//  K1E-03 (b): die Kennzeichnung kommt direkt, sie entzieht nichts.
//
//  ① GEMESSEN, nicht abgeschrieben: welche Sonderrechte nennt der Server
//    (Funktionskörper, Policies, Lese-/Schreib-/Eigen-/Teilrecht-Matrix in
//    PGlite über ALLE Migrationen, dazu die Rechte-Abfragen der Edge
//    Functions)? Genau diese Menge muss SERVER_GEPRUEFT sein — sonst lügt die
//    Kennzeichnung, in die eine oder die andere Richtung.
//    SCHALTER (R3637A, Entscheid Koordinator): ein Recht, dessen Prüfung
//    hinter `c15_tuer_zu('<tür>')` steht, zählt nur, wenn diese Tür in der
//    Saat/Fixture scharf ist (Saat: alle AUS). „Hinter" heißt: die Funktion
//    beginnt mit `if not c15_tuer_zu('<tür>') then return …; end if;`, oder
//    sie ist kein Einstieg (kein EXECUTE für anon/authenticated, kein Trigger,
//    keine Policy) und wird nur aus solchen Funktionen gerufen. Gemessen in
//    PGlite (prosrc, has_function_privilege, pg_trigger), nicht abgeschrieben.
//    SCHARF_IN_FIXTURE legt Türen für diese Fixture scharf (Standard: keine).
//  ①b SCHARF (K1-BAU-E21K, Inhaber „alles einschalten" #43 6549378566): dieselbe
//    Messung je Tür mit NUR dieser Tür scharf, dann mit allen. Was dazukommt,
//    muss SERVER_GEPRUEFT_WENN_SCHARF[<tür>] sein ; ohneServerpruefung(e,
//    scharfeTueren) und der Editor (c15Scharf, sonst c15_tuer_zu gelesen)
//    kennzeichnen genau nach dem Schalterzustand.
//  ①c READ_FROM-SCHALTER (E7 432980, 13.11.2026 ; OUI M4 …b7a2 Punkt 5, Bedingungen A.mig …w1ht) :
//    eine Funktion, deren ERSTE Anweisung genau die Garde der Form T12 ist —
//    `if not coalesce((select c.value ->> '<clé>' = 'an' from public.app_config c
//    where c.key = 'read_from'), false) then return …; end if;` — prüft nur, wenn
//    read_from[<clé>] = "an" ist (Saat: AUS). Wie eine C15-Tür, aber ohne Editor-Leser :
//    ein solches Recht steht NICHT in SERVER_GEPRUEFT ; mit dem Schalter AN wird es gemessen.
//    Eine Garde weiter unten (nach dem hat_recht) zählt NICHT : dann ist das Recht geprüft.
//    M9 (01.12), DOCTRINE (décision M3 01.12) : DEUX formes admises, aucune migration posée n'est réécrite —
//    (a) `if not coalesce((select c.value ->> '<clé>' = 'an' …), false) then …` et
//    (b) `if coalesce((select c.value ->> '<clé>' …), '') <> 'an' then raise|return …` (T12_LEER_ZUERST) ;
//    chacune a son test de mutants. FORME CANONIQUE pour toute migration NEUVE :
//    `coalesce((select value->>'<clé>' from public.app_config where key='read_from'),'') = 'an'`
//    (hier : seule la forme (a) était décrite)
//  ② der Editor zeigt das Zeichen bei jedem anderen Sonderrecht, und nur dort ;
//  ③ nichts anderes ändert sich: dieselben Haken, dieselbe Zahl.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../../bugs947/l15/_pglite-dekor.js";
import * as KATALOG from "../../../lib/rechteKatalog.js";
import RechteMatrix from "../../../modules/rechte/RechteMatrix.jsx";

const FUNCS = path.join(process.cwd(), "supabase", "functions");
let gemessen;
let hinterSchalter; // Recht → Türen, deren Schalter AUS ist und hinter denen es allein steht
let tafel;          // Türen der Schaltertafel → scharf (gelesen über c15_tuer_zu)
let tueren;         // alle Türen der Schaltertafel
let kandidaten;     // Sonderrechte des Katalogs (Code ∪ rechte_katalog art = 'sonder')
let ausGemessen;    // Messung über die Kandidaten, Schalter wie die Saat (alle AUS)
let jeTuer;         // Tür → Rechte, die NUR mit dieser Tür scharf dazukommen
let alleGemessen;   // Messung über die Kandidaten, alle Türen scharf
let gelesen;        // c15ScharfeTuerenLesen über ein rpc auf PGlite, alle Türen scharf
let hinterRf;       // ①c Recht → read_from-Schlüssel (Form T12, erste Anweisung), Schalter AUS, hinter denen es allein steht
let rfSchluessel;   // ①c alle read_from-Schlüssel, die als erste Anweisung einer Funktion stehen
let rfSaat;         // ①c Schlüssel → AN in der Saat ?
let rfAnGemessen;   // ①c Messung über die Sonderrechte des Codes, alle read_from-Schalter AN
const { SONDERRECHTE_HINTER_SCHALTER, SERVER_GEPRUEFT, ohneServerpruefung, rechteKatalog } = KATALOG;
// RECHTE-1223 : les droits planspiel.* vivent hors de SONDERRECHTE (au catalogue sous read_from["planspiel:rechte_1223"] seulement), mais le
// serveur les juge (planspiel_darf_fuer) et SERVER_GEPRUEFT les nomme : ils sont mesurés comme les autres.
const SONDERRECHTE = Object.freeze([...KATALOG.SONDERRECHTE, ...SONDERRECHTE_HINTER_SCHALTER.filter((s) => s.recht.startsWith("planspiel."))]);
const WENN_SCHARF = KATALOG.SERVER_GEPRUEFT_WENN_SCHARF || {};

// Türen, die diese Fixture scharf stellt — Standard keine, wie die Saat.
const SCHARF_IN_FIXTURE = Object.freeze([]);

// Erste Anweisung `if not [public.]c15_tuer_zu('<tür>') then return …; end if;`
const TUER_ZUERST = /^\s*(?:declare\b(?:(?!\bbegin\b)[\s\S])*?)?\bbegin\s+if\s+not\s+(?:public\.)?c15_tuer_zu\(\s*'([a-z0-9_]+)'\s*\)\s+then\s+return\b[^;]*;(?:\s*--[^\n]*)?\s*end\s+if\s*;/i;   // M9 (01.12) t12-imbrique : declare sans « begin » — la garde d'un bloc imbriqué ne compte plus (hier : declare\b[\s\S]*? franchissait le premier begin)
// ①c Erste Anweisung = die Garde der Form T12 (nur diese genaue Form ; A.mig …w1ht ①)
const T12_ZUERST = /^\s*(?:declare\b(?:(?!\bbegin\b)[\s\S])*?)?\bbegin\s+if\s+not\s+coalesce\(\s*\(\s*select\s+c\.value\s*->>\s*'([^']+)'\s*=\s*'an'\s+from\s+public\.app_config\s+c\s+where\s+c\.key\s*=\s*'read_from'\s*\)\s*,\s*false\s*\)(?:\s+or\s+public\.app_state_ma_sitzung\(\))?\s+then\s+(?:return\b[^;]*|raise\s+exception\b[^;]*);(?:\s*--[^\n]*)?\s*end\s+if\s*;/i;   // 30.11 (triage, décision M3) : la garde T12 sous forme « raise exception » (plus stricte que return, ex. urlaub_hausfeiertage_lesen 20261128420000 l.39-42) est reconnue   // M9 (01.12) t12-imbrique : declare sans « begin » — la garde d'un bloc imbriqué ne compte plus (hier : declare\b[\s\S]*? franchissait le premier begin)
// M9 (01.12) : la MÊME garde écrite « if coalesce((select c.value ->> '<clé>' from public.app_config c where c.key = 'read_from'), '') <> 'an' then raise|return » (NULL → '' ≠ 'an' : AUS, exactement comme T12) est reconnue — gespraech_termin_ma_anlegen (20261130170300, c828bf7a3c) et gespraech_termin_2_garde (20261130235100, 410b388165) appellent c15_e21_typ_recht derrière elle (hier : non reconnue, leurs droits antrag_krank/_urlaub/_sonstige comptés « prüft OHNE Tür ni clé »)
const T12_LEER_ZUERST = /^\s*(?:declare\b(?:(?!\bbegin\b)[\s\S])*?)?\bbegin\s+if\s+coalesce\(\s*\(\s*select\s+c\.value\s*->>\s*'([^']+)'\s+from\s+public\.app_config\s+c\s+where\s+c\.key\s*=\s*'read_from'\s*\)\s*,\s*''\s*\)\s*<>\s*'an'\s+then\s+(?:return\b[^;]*|raise\s+exception\b[^;]*);(?:\s*--[^\n]*)?\s*end\s+if\s*;/i;   // M9 (01.12) t12-imbrique : declare sans « begin » — la garde d'un bloc imbriqué ne compte plus (hier : declare\b[\s\S]*? franchissait le premier begin)
// M9 (01.12) : la FORME CANONIQUE des migrations neuves (doctrine M3 01.12), sans alias :
// « coalesce((select value->>'<clé>' from public.app_config where key='read_from'),'') = 'an' », en garde
// « if not (…) = 'an' then raise|return » ou « if (…) <> 'an' then raise|return » ; première instruction seulement (hier : non reconnue)
const SEL_KANON = String.raw`coalesce\(\s*\(\s*select\s+(?:c\.)?value\s*->>\s*'([^']+)'\s+from\s+public\.app_config(?:\s+c)?\s+where\s+(?:c\.)?key\s*=\s*'read_from'\s*\)\s*,\s*''\s*\)`;
const T12_KANON_ZUERST = new RegExp(String.raw`^\s*(?:declare\b(?:(?!\bbegin\b)[\s\S])*?)?\bbegin\s+if\s+(?:not\s+\(\s*${SEL_KANON}\s*=\s*'an'\s*\)|not\s+${SEL_KANON}\s*=\s*'an'|${SEL_KANON}\s*<>\s*'an')\s+then\s+(?:return\b[^;]*|raise\s+exception\b[^;]*);(?:\s*--[^\n]*)?\s*end\s+if\s*;`, "i");   // M9 (01.12) t12-imbrique (réserve M3 sur rouges-base-4) : declare sans « begin » (une garde d'un bloc imbriqué, après le hat_recht, ne compte plus) ; « not ( … = 'an' ) » apparié ; plus de replace sans effet (hier : declare\b[\s\S]*?, \(? … \)? non appariés, SEL_KANON.replace(…) identique)

beforeAll(async () => {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  for (const t of SCHARF_IN_FIXTURE) {
    await db.query(`insert into public.app_state_c15_schalter (tuer, scharf) values ($1, true)
        on conflict (tuer) do update set scharf = true`, [t]);
  }
  const tafelLesen = async () => {
    const m = new Map();
    for (const { tuer } of (await db.query(`select tuer from public.app_state_c15_schalter order by tuer`)).rows) {
      m.set(tuer, (await db.query(`select public.c15_tuer_zu($1) z`, [tuer])).rows[0].z === true);
    }
    return m;
  };
  tafel = await tafelLesen();
  tueren = [...tafel.keys()];
  // Jede Funktion in public: Körper, Einstieg (EXECUTE für anon/authenticated,
  // Trigger, Policy) und ob ihre erste Anweisung eine C15-Tür ist.
  const pols = (await db.query(`select coalesce(qual, '') || ' ' || coalesce(with_check, '') t from pg_policies`)).rows
    .map((r) => r.t).join("\n");
  const ruf = (name) => new RegExp(`(^|[^a-z0-9_])${name}\\s*\\(`, "i");
  const funcs = (await db.query(`select p.oid::int oid, p.proname, p.prosrc,
        (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute')) offen,
        exists (select 1 from pg_trigger t where t.tgfoid = p.oid) trig
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'`)).rows
    .map((f) => ({ ...f, tuer: (f.prosrc.match(TUER_ZUERST) || [])[1] || null, rf: (f.prosrc.match(T12_ZUERST) || f.prosrc.match(T12_LEER_ZUERST) || ((m) => m && [m[0], kanonSchluessel(m)])(f.prosrc.match(T12_KANON_ZUERST)) || [])[1] || null,   // M9 (01.12) : + T12_LEER_ZUERST (hier : T12_ZUERST seul)
     
      einstieg: f.offen || f.trig || ruf(f.proname).test(pols) }));
  rfSchluessel = [...new Set(funcs.map((f) => f.rf).filter(Boolean))].sort();
  // ①d 24.12 (20261224003400) : une ligne app_state_teilrecht de forme « schalter » dont la règle « aus » est « gleich » ne laisse rien passer
  // de plus tant que read_from[<clé>] n'est pas "ein" : son droit est derrière ce Schalter, comme pour ①c. Toute autre forme compte toujours.
  const ZEILE_HINTER = `x.regel ->> 'form' = 'schalter' and x.regel -> 'aus' ->> 'form' = 'gleich'`;
  const zeilenSchalter = (await db.query(`select distinct x.regel ->> 'schalter' k from public.app_state_teilrecht x where ${ZEILE_HINTER}`)).rows.map((r) => r.k);
  const rfAlle = [...new Set([...rfSchluessel, ...zeilenSchalter])].sort();
  const rfLesen = async () => new Map(await Promise.all(rfAlle.map(async (k) => [k,
    (await db.query(`select coalesce((select c.value ->> $1 = $2 from public.app_config c where c.key = 'read_from'), false) a`, [k, zeilenSchalter.includes(k) ? "ein" : "an"])).rows[0].a === true])));
  rfSaat = await rfLesen();
  const tabs = (await db.query(`select table_name from information_schema.tables where table_schema = 'public'
      and table_name in ('app_state_lesematrix', 'app_state_schreibmatrix', 'app_state_eigen_spec', 'app_state_teilrecht')`)).rows
    .map((r) => r.table_name);
  const edge = fs.readdirSync(FUNCS).filter((d) => fs.existsSync(path.join(FUNCS, d, "index.ts")))
    .map((d) => fs.readFileSync(path.join(FUNCS, d, "index.ts"), "utf8")).join("\n");
  // messen(t, rechte) : { gemessen, hinter } bei der Schaltertafel t.
  const messen = async (t, rechte, rfStand = rfSaat) => {
    // wirkt(f) : greift die Prüfung in f ? { an, tueren } — an = sie greift,
    // tueren = die AUS-Türen, hinter denen sie allein steht.
    const memo = new Map();
    const wirkt = (f, unterwegs = new Set()) => {
      if (memo.has(f.oid)) return memo.get(f.oid);
      let r;
      if (f.tuer) r = { an: t.get(f.tuer) === true, tueren: [f.tuer], rf: [] };
      else if (f.rf) r = { an: rfStand.get(f.rf) === true, tueren: [], rf: [f.rf] };   // ①c
      else if (f.einstieg) r = { an: true, tueren: [], rf: [] };
      else {
        const rufer = funcs.filter((g) => g.oid !== f.oid && !unterwegs.has(g.oid) && ruf(f.proname).test(g.prosrc));
        if (!rufer.length) r = { an: true, tueren: [], rf: [] };   // kein Rufer gefunden : vorsichtig als Prüfung zählen
        else {
          const u = new Set([...unterwegs, f.oid]);
          const rs = rufer.map((g) => wirkt(g, u));
          r = rs.some((x) => x.an) ? { an: true, tueren: [], rf: [] }
            : { an: false, tueren: [...new Set(rs.flatMap((x) => x.tueren))].sort(), rf: [...new Set(rs.flatMap((x) => x.rf))].sort() };
        }
      }
      if (!unterwegs.size) memo.set(f.oid, r);
      return r;
    };
    const g = new Set();
    const hinter = new Map();
    const hinterR = new Map();   // ①c
    for (const recht of rechte) {
      const lit = "'" + recht + "'";
      const treffer = funcs.filter((f) => f.prosrc.includes(lit)).map((f) => wirkt(f));
      const fn = treffer.filter((x) => x.an).length;
      const pol = (await db.query(`select count(*)::int n from pg_policies
          where position($1 in coalesce(qual, '') || ' ' || coalesce(with_check, '')) > 0`, [lit])).rows[0].n;
      let mt = 0;
      const zu = [];   // ①d les Schalter AUS qui retiennent une ligne de ce droit
      for (const tb of tabs) {
        if (tb !== "app_state_teilrecht") { mt += (await db.query(`select count(*)::int n from public.${tb} x where position($1 in x::text) > 0`, [recht])).rows[0].n; continue; }
        for (const z of (await db.query(`select case when ${ZEILE_HINTER} then x.regel ->> 'schalter' end k from public.${tb} x where position($1 in x::text) > 0`, [recht])).rows) {
          if (z.k == null || rfStand.get(z.k) === true) mt += 1; else zu.push(z.k);
        }
      }
      const ed = new RegExp(`(rechtFuer|p_recht:)\\s*\\(?\\s*"${recht.replace(/\./g, "\\.")}"`).test(edge);
      if (fn + pol + mt > 0 || ed) g.add(recht);
      else if (treffer.length || zu.length) {
        const tu = [...new Set(treffer.flatMap((x) => x.tueren))].sort(), rk = [...new Set([...treffer.flatMap((x) => x.rf), ...zu])].sort();
        if (tu.length || !rk.length) hinter.set(recht, tu);   // C15-Türen : wie bisher (ohne Tür und ohne Schalter → ② sagt es)
        if (rk.length) hinterR.set(recht, rk);                // ①c read_from-Schalter
      }
    }
    return { gemessen: g, hinter, hinterRf: hinterR };
  };
  ({ gemessen, hinter: hinterSchalter, hinterRf } = await messen(tafel, SONDERRECHTE.map((s) => s.recht)));
  rfAnGemessen = (await messen(tafel, SONDERRECHTE.map((s) => s.recht), new Map(rfAlle.map((k) => [k, true])))).gemessen;   // ①c

  // ①b · SCHARF. Kandidaten: jedes Sonderrecht des Katalogs (Code und Server-Tabelle).
  kandidaten = [...new Set([...SONDERRECHTE.map((s) => s.recht),
    ...(await db.query(`select recht from public.rechte_katalog where art = 'sonder'`)).rows.map((r) => r.recht)])].sort();
  const setzen = async (scharfe) => {
    await db.query(`update public.app_state_c15_schalter set scharf = (tuer = any($1::text[]))`, [scharfe]);
    return tafelLesen();
  };
  ausGemessen = (await messen(await setzen(SCHARF_IN_FIXTURE), kandidaten)).gemessen;
  jeTuer = new Map();
  for (const t of tueren) {
    const m = (await messen(await setzen([...new Set([...SCHARF_IN_FIXTURE, t])]), kandidaten)).gemessen;
    jeTuer.set(t, [...m].filter((r) => !ausGemessen.has(r)).sort());
  }
  alleGemessen = (await messen(await setzen(tueren), kandidaten)).gemessen;
  // Der Leser des Editors gegen die echte c15_tuer_zu (alle Türen scharf).
  const rpcPglite = { rpc: async (fn, args) => {
    if (fn !== "c15_tuer_zu") return { data: null, error: { message: "unbekannt" } };
    return { data: (await db.query(`select public.c15_tuer_zu($1) z`, [args.p_tuer])).rows[0].z, error: null };
  } };
  gelesen = KATALOG.c15ScharfeTuerenLesen ? await KATALOG.c15ScharfeTuerenLesen(rpcPglite) : [];
  await setzen(SCHARF_IN_FIXTURE);
  await db.close();
}, 900_000);
afterAll(() => {});

describe("C15 · E21 · ① die Liste ist gemessen", () => {
  it("SERVER_GEPRUEFT ist genau die Menge der Sonderrechte, die der Server nennt", () => {
    expect([...SERVER_GEPRUEFT].sort()).toEqual([...gemessen].sort());
  });
  it("ein Recht hinter einer Tür zählt nur, wenn ihr Schalter in der Fixture scharf ist", () => {
    for (const t of SCHARF_IN_FIXTURE) expect(tafel.get(t), "Schalter " + t).toBe(true);
    for (const [recht, tueren] of hinterSchalter) {
      expect(tueren.length, recht).toBeGreaterThan(0);
      for (const t of tueren) {
        expect(tafel.has(t), recht + " → Tür " + t + " fehlt in der Schaltertafel").toBe(true);
        expect(tafel.get(t), recht + " → Tür " + t).toBe(false);
      }
      expect(SERVER_GEPRUEFT.includes(recht), recht + " steht hinter " + tueren.join("/") + " (AUS)").toBe(false);
    }
  });
  it("jedes Recht aus SERVER_GEPRUEFT ist ein Sonderrecht des Katalogs", () => {
    const s = new Set(SONDERRECHTE.map((x) => x.recht));
    for (const r of SERVER_GEPRUEFT) expect(s.has(r), r).toBe(true);
  });
  it("die Mehrheit bleibt ohne Serverprüfung (Befund 38-9: der Entzug versteckt nur)", () => {
    const ohne = SONDERRECHTE.filter((s) => ohneServerpruefung({ ...s, art: "sonder" }));
    expect(ohne.length).toBe(SONDERRECHTE.length - SERVER_GEPRUEFT.length);
    expect(ohne.length).toBeGreaterThan(SERVER_GEPRUEFT.length);
  });
});

describe("C15 · E21 · ①c read_from-Schalter der Form T12 (E7 432980, OUI M4, Bedingungen A.mig)", () => {
  const KOPF = "declare v int; begin\n  ";
  const GARDE = "if not coalesce((select c.value ->> 'x:y' = 'an' from public.app_config c where c.key = 'read_from'), false) then\n    return new;   -- AUS\n  end if;\n";
  const PRUEF = "if coalesce(public.hat_recht('sonder.z'), false) then return new; end if;\n";
  it("nur die genaue Garde als ERSTE Anweisung zählt (Mutanten : ohne Garde, Garde nach dem hat_recht, andere Form)", () => {
    expect((KOPF + GARDE + PRUEF + "end").match(T12_ZUERST)?.[1]).toBe("x:y");
    // 24.12 : verlauf_antrag_motiv_typen (20261223520100) sort aussi pour la session Mitarbeiter ; un « or » de plus n'affaiblit pas la garde
    const ODER = GARDE.replace("false) then", "false)\n     or public.app_state_ma_sitzung() then");
    expect((KOPF + ODER + PRUEF + "end").match(T12_ZUERST)?.[1]).toBe("x:y");
    expect(KOPF + ODER.replace("or public.app_state_ma_sitzung()", "and public.app_state_ma_sitzung()") + PRUEF + "end", "« and » : la garde ne tient plus").not.toMatch(T12_ZUERST);
    expect(KOPF + ODER.replace("app_state_ma_sitzung", "andere") + PRUEF + "end", "autre fonction, non admise").not.toMatch(T12_ZUERST);
    expect(KOPF + PRUEF + "end", "ohne Garde").not.toMatch(T12_ZUERST);
    expect(KOPF + PRUEF + GARDE + "end", "Garde NACH dem hat_recht").not.toMatch(T12_ZUERST);
    expect(KOPF + GARDE.replace("= 'an'", "= 'ein'") + PRUEF + "end", "andere Form").not.toMatch(T12_ZUERST);
    expect(KOPF + GARDE.replace("c.key = 'read_from'", "c.key = 'andere'") + PRUEF + "end", "anderer Schlüssel").not.toMatch(T12_ZUERST);
  });
  // M9 (01.12) : la forme « coalesce(…, '') <> 'an' » (gespraech_termin_*, 20261130170300/235100), mêmes mutants
  it("dieselbe Garde in der Form coalesce(…, '') <> 'an' : nur als ERSTE Anweisung, nur mit 'an' und read_from", () => {
    const LEER = "if coalesce((select c.value ->> 'x:y' from public.app_config c where c.key = 'read_from'), '') <> 'an' then\n    raise exception 'aus' using errcode = '55000';\n  end if;\n";
    expect((KOPF + LEER + PRUEF + "end").match(T12_LEER_ZUERST)?.[1]).toBe("x:y");
    expect((KOPF + LEER.replace("raise exception 'aus' using errcode = '55000'", "return new") + PRUEF + "end").match(T12_LEER_ZUERST)?.[1]).toBe("x:y");
    expect(KOPF + PRUEF + LEER + "end", "Garde NACH dem hat_recht").not.toMatch(T12_LEER_ZUERST);
    expect(KOPF + LEER.replace("<> 'an'", "<> 'ein'") + PRUEF + "end", "andere Form").not.toMatch(T12_LEER_ZUERST);
    expect(KOPF + LEER.replace("<> 'an'", "= 'an'") + PRUEF + "end", "umgekehrte Garde").not.toMatch(T12_LEER_ZUERST);
    expect(KOPF + LEER.replace("c.key = 'read_from'", "c.key = 'andere'") + PRUEF + "end", "anderer Schlüssel").not.toMatch(T12_LEER_ZUERST);
  });
  // M9 (01.12) : la forme CANONIQUE des migrations neuves (doctrine M3), mêmes mutants
  it("die kanonische Form coalesce((select value->>'…' from public.app_config where key='read_from'),'') : = 'an' (if not) oder <> 'an', nur als ERSTE Anweisung", () => {
    const SEL = "coalesce((select value->>'x:y' from public.app_config where key='read_from'),'')";
    const NICHT = `if not ${SEL} = 'an' then\n    raise exception 'aus' using errcode = '55000';\n  end if;\n`;
    const UNGL = `if ${SEL} <> 'an' then\n    return null;\n  end if;\n`;
    const treffer = (t) => { const m = t.match(T12_KANON_ZUERST); return m && kanonSchluessel(m); };
    expect(treffer(KOPF + NICHT + PRUEF + "end")).toBe("x:y");
    expect(treffer(KOPF + UNGL + PRUEF + "end")).toBe("x:y");
    expect(KOPF + PRUEF + NICHT + "end", "Garde NACH dem hat_recht").not.toMatch(T12_KANON_ZUERST);
    expect(KOPF + NICHT.replace("= 'an'", "= 'ein'") + PRUEF + "end", "andere Form").not.toMatch(T12_KANON_ZUERST);
    expect(KOPF + NICHT.replace("if not ", "if ") + PRUEF + "end", "umgekehrte Garde").not.toMatch(T12_KANON_ZUERST);
    expect(KOPF + NICHT.replace("key='read_from'", "key='andere'") + PRUEF + "end", "anderer Schlüssel").not.toMatch(T12_KANON_ZUERST);
  });
  // M9 (01.12) t12-imbrique (réserve M3) : la garde placée dans un bloc IMBRIQUÉ, après le hat_recht, n'est pas « la première
  // instruction » — les quatre motifs la refusaient-ils ? (hier : non, le declare paresseux franchissait le premier begin)
  it("Mutant « verschachtelter Block » : die Garde in einem inneren begin … end NACH dem hat_recht zählt für keine der vier Formen", () => {
    const innen = (g) => KOPF + PRUEF + "begin\n    " + g + "  end;\nend";
    const LEER = "if coalesce((select c.value ->> 'x:y' from public.app_config c where c.key = 'read_from'), '') <> 'an' then\n    return new;\n  end if;\n";
    const KANON = "if not coalesce((select value->>'x:y' from public.app_config where key='read_from'),'') = 'an' then\n    return null;\n  end if;\n";
    const TUER = "if not public.c15_tuer_zu('e22_14') then return new; end if;\n";
    // témoins : la même garde EN TÊTE est reconnue
    expect((KOPF + GARDE + PRUEF + "end").match(T12_ZUERST)?.[1]).toBe("x:y");
    expect((KOPF + LEER + PRUEF + "end").match(T12_LEER_ZUERST)?.[1]).toBe("x:y");
    expect(kanonSchluessel((KOPF + KANON + PRUEF + "end").match(T12_KANON_ZUERST))).toBe("x:y");
    expect((KOPF + TUER + PRUEF + "end").match(TUER_ZUERST)?.[1]).toBe("e22_14");
    // mutants : dans un bloc imbriqué après le hat_recht
    expect(innen(GARDE), "T12 imbriquée").not.toMatch(T12_ZUERST);
    expect(innen(LEER), "T12 « <> 'an' » imbriquée").not.toMatch(T12_LEER_ZUERST);
    expect(innen(KANON), "canonique imbriquée").not.toMatch(T12_KANON_ZUERST);
    expect(innen(TUER), "porte c15 imbriquée").not.toMatch(TUER_ZUERST);
  });
  it("kanonische Form : « not ( … = 'an' ) » nur mit BEIDEN Klammern", () => {
    const SEL = "coalesce((select value->>'x:y' from public.app_config where key='read_from'),'')";
    const T = (g) => KOPF + g + " then\n    return null;\n  end if;\n" + PRUEF + "end";
    expect(kanonSchluessel(T(`if not (${SEL} = 'an')`).match(T12_KANON_ZUERST))).toBe("x:y");
    expect(kanonSchluessel(T(`if not ${SEL} = 'an'`).match(T12_KANON_ZUERST))).toBe("x:y");
    expect(T(`if not (${SEL} = 'an'`), "Klammer offen").not.toMatch(T12_KANON_ZUERST);
    expect(T(`if not ${SEL} = 'an')`), "Klammer zu ohne auf").not.toMatch(T12_KANON_ZUERST);
  });
  it("432980 : sonder.note_korrigieren steht hinter read_from[notation:note_korrigieren_server], Saat AUS — NICHT in SERVER_GEPRUEFT", () => {
    expect(hinterRf.get("sonder.note_korrigieren")).toEqual(["notation:note_korrigieren_server"]);
    expect(rfSaat.get("notation:note_korrigieren_server")).toBe(false);
    expect(gemessen.has("sonder.note_korrigieren")).toBe(false);
    expect(SERVER_GEPRUEFT.includes("sonder.note_korrigieren")).toBe(false);
  });
  it("003400 : sonder.kontrolle_vorbereiten ne tient qu'à une ligne « schalter » (dokumente:kontrolle_vorbereiten), Saat AUS — NICHT in SERVER_GEPRUEFT", () => {
    expect(hinterRf.get("sonder.kontrolle_vorbereiten")).toEqual(["dokumente:kontrolle_vorbereiten"]);
    expect(rfSaat.get("dokumente:kontrolle_vorbereiten")).toBe(false);
    expect(rfAnGemessen.has("sonder.kontrolle_vorbereiten")).toBe(true);
    expect(SERVER_GEPRUEFT.includes("sonder.kontrolle_vorbereiten")).toBe(false);
  });
  it("jedes Recht hinter einem read_from-Schalter : Schalter in der Saat AUS, nicht in SERVER_GEPRUEFT, mit dem Schalter AN gemessen", () => {
    for (const [recht, keys] of hinterRf) {
      expect(keys.length, recht).toBeGreaterThan(0);
      for (const k of keys) expect(rfSaat.get(k), recht + " → " + k).toBe(false);
      expect(SERVER_GEPRUEFT.includes(recht), recht).toBe(false);
      expect(rfAnGemessen.has(recht), recht + " mit " + keys.join("/") + " AN").toBe(true);
    }
  });
});

describe("C15 · E21 · ①b mit scharfen Türen (Inhaber: alles EIN, #43 6549378566)", () => {
  it("je Tür: was NUR mit dieser Tür scharf dazukommt, ist SERVER_GEPRUEFT_WENN_SCHARF[<tür>]", () => {
    for (const t of tueren) expect([...(WENN_SCHARF[t] || [])].sort(), "Tür " + t).toEqual(jeTuer.get(t));
    for (const t of Object.keys(WENN_SCHARF)) expect(tueren, "Tür " + t + " fehlt in der Schaltertafel").toContain(t);
  });
  it("e19 und e21 bringen die Sonderrechte, die ihr Migrationskopf nennt", () => {
    expect(jeTuer.get("e19")).toContain("sonder.chat_alle_abteilungen");
    for (const r of ["sonder.antrag_krank", "sonder.antrag_urlaub", "sonder.antrag_sonstige", "sonder.woche_abrechnen"]) {
      expect(jeTuer.get("e21"), r).toContain(r);
    }
  });
  it("alle Türen scharf: die Kennzeichnung folgt dem Schalter (gemessen = nicht gekennzeichnet)", () => {
    const sonder = (r) => ({ recht: r, art: "sonder" });
    // Rechte nur der Server-Tabelle, die der Server schon OHNE Tür prüft, sind nicht Gegenstand
    // dieser Messung (SERVER_GEPRUEFT kennt nur den Code-Katalog) ; alles andere folgt dem Schalter.
    const code = new Set(SONDERRECHTE.map((s) => s.recht));
    for (const r of kandidaten.filter((x) => code.has(x) || !ausGemessen.has(x))) {
      expect(ohneServerpruefung(sonder(r), tueren), r).toBe(!alleGemessen.has(r));
    }
  });
  it("ohne Tür (Standard AUS) bleibt die Kennzeichnung wie heute", () => {
    for (const s of SONDERRECHTE) {
      expect(ohneServerpruefung({ ...s, art: "sonder" }), s.recht).toBe(!SERVER_GEPRUEFT.includes(s.recht));
      expect(ohneServerpruefung({ ...s, art: "sonder" }, []), s.recht).toBe(!SERVER_GEPRUEFT.includes(s.recht));
    }
  });
  it("der Editor liest die scharfen Türen über c15_tuer_zu", () => {
    expect([...gelesen].sort()).toEqual(tueren.filter((t) => (WENN_SCHARF[t] || []).length).sort());
    expect(gelesen).toEqual(expect.arrayContaining(["e19", "e21"]));
  });
  it("der Editor mit scharfen Türen: kein Zeichen bei chat_alle_abteilungen und woche_abrechnen", () => {
    const zeichen = (c15Scharf) => {
      const html = renderToStaticMarkup(createElement(RechteMatrix, { rolleStart: "teamleiter", c15Scharf }));
      return new Map(html.split("<li ").slice(1).map((li) => [(li.match(/data-anker="recht\.(.+?)\.teamleiter"/) || [])[1],
        li.includes('data-c15="ohne-server"')]).filter(([r]) => r));
    };
    const ein = zeichen(tueren);
    for (const [recht, z] of ein) {
      const e = rechteKatalog().find((k) => k.recht === recht);
      expect(z, recht).toBe(e.art === "sonder" && !alleGemessen.has(recht));
    }
    expect(ein.get("sonder.chat_alle_abteilungen")).toBe(false);
    expect(ein.get("sonder.woche_abrechnen")).toBe(false);
    const aus = zeichen([]);
    expect(aus.get("sonder.chat_alle_abteilungen")).toBe(true);
    expect(aus.get("sonder.woche_abrechnen")).toBe(true);
  });
});

describe("C15 · E21 · ② der Editor kennzeichnet", () => {
  const html = renderToStaticMarkup(createElement(RechteMatrix, { rolleStart: "teamleiter" }));
  // je <li> eines Rechts: Haken-Anker → Recht ; Zeichen im selben <li>
  const zeilen = html.split("<li ").slice(1).map((li) => ({
    recht: (li.match(/data-anker="recht\.(.+?)\.teamleiter"/) || [])[1],
    zeichen: li.includes('data-c15="ohne-server"'),
  })).filter((z) => z.recht);

  it("jedes Sonderrecht ohne Serverprüfung trägt das Zeichen „Ohne Serverprüfung“", () => {
    for (const s of SONDERRECHTE.filter((x) => !SERVER_GEPRUEFT.includes(x.recht))) {
      const z = zeilen.find((y) => y.recht === s.recht);
      expect(z, s.recht + " fehlt im Editor").toBeTruthy();
      expect(z.zeichen, s.recht).toBe(true);
    }
    expect(html).toContain("Ohne Serverprüfung: ein Entzug blendet nur die Oberfläche aus.");
  });
  it("ein Recht, das der Server prüft, und jedes Nicht-Sonderrecht trägt es NICHT", () => {
    for (const z of zeilen) {
      const e = rechteKatalog().find((k) => k.recht === z.recht);
      expect(z.zeichen, z.recht).toBe(e.art === "sonder" && !SERVER_GEPRUEFT.includes(z.recht));
    }
    expect(zeilen.find((z) => z.recht === "sonder.zeit_abrechnen").zeichen).toBe(false);
  });
});

describe("C15 · E21 · ③ nichts sonst ändert sich", () => {
  it("ein Haken je Katalog-Recht, kein zusätzlicher data-anker", () => {
    const html = renderToStaticMarkup(createElement(RechteMatrix, { rolleStart: "lohn" }));
    const haken = [...html.matchAll(/data-anker="recht\.([^"]+)\.([a-z]+)"/g)];
    expect(new Set(haken.map((m) => m[1])).size).toBe(rechteKatalog().length);
    expect(html).not.toMatch(/data-anker="[^"]*ohne/);
  });
});

// M9 (01.12) t12-imbrique : la clé lue par T12_KANON_ZUERST — la première des trois branches qui a capturé
function kanonSchluessel(m) {
  return m ? m.slice(1).find((x) => x != null) ?? null : null;
}
