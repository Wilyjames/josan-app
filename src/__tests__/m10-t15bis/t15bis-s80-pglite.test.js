// ============================================================
//  M10 · LOT T15-bis — S80 « Material nicht bereit » LU AU SERVEUR, part « nicht erhalten » (20261204202140,
//  clé netz:signale_server_plan_1204). PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES
//  (signalements « ne-t15c-* », « Testperson … », chantiers « Baustelle T15C n »). Ni Stamm, ni prix, ni paie.
//  Le juge du navigateur : material/nichterhalten.js#materialNichtErhaltenQuelle (offeneMeldungen → meldungStand →
//  uebergabeFuer), l'inventaire tel que repository.js#norm le rend (stocké + catalogue de base MATERIAL_STAMMDATEN).
//   ⓪ netz_plan_server_fakten : le corps de 20261204202130 à l'octet + UNE ligne (S80) ; le catalogue de base copié = celui du navigateur
//   ① AUS : clé absente → rien lu ; source absente / illisible → aucun fait S80
//   ② chemin réel, jour du Tagesbericht aux bords (dimanche / lundi, heure d'hiver, heure d'été, KW 53) : une remise PLANIFIÉE
//      ne ferme qu'à son jour de Berlin ; les 4 états (josan, fremd, unbekannt, eigentum_ungemessen) ; faits = file du navigateur
//   ②b changement d'état (D25) : même clé au navigateur ; au serveur, depuis 20261206100000 (M40-P8, réponse M10 Q3), MÊME objet
//      (l'id du signalement), l'état passe dans le fait (`stand`). Avant : objet NEUF (écart écrit, remonté à M10, corrigé)
//   ③ 1000 magasins tirés au sort : netz_plan_material_offen = materialNichtErhaltenQuelle (clé, état), null ↔ null
//   ③b ÉCART ÉCRIT : la part « Engpass » (plan × stock, materialEngpass) n'est pas lue au serveur
//   ④ lecture seule · ⑤ droits 42501 · ⑥ inverse (à rebours ; 55000 sous AN ; aller-retour)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { materialNichtErhaltenQuelle, nichtErhaltenSchluessel } from "../../modules/material/nichterhalten.js";
import { MATERIAL_STAMMDATEN, normName } from "../../modules/material/logic.js";
import { T15BIS_LOT, koerperAus, rundgang } from "./_t15bis.js";

const SCHLUESSEL = "netz:signale_server_plan_1204";
const S80 = T15BIS_LOT.find((x) => x.regel === "S80");
const FAKT = "plan:material_nicht_bereit";
const ID = /^[A-Za-z0-9_.-]{1,71}$/;
const J = (x) => JSON.stringify(x);
const lesenDatei = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");

/** repository.js#norm + mitStammdaten (l.126, l.279) : les tiroirs faux deviennent [], le catalogue de base s'ajoute. */
const normMagazin = (s) => {
  const inventar = (s && s.inventar) || [];
  const geloescht = new Set((s && s.geloeschteStammdaten) || []);
  const nachId = new Set(inventar.map((a) => a.id));
  const nachName = new Set(inventar.map((a) => normName(a.name)));
  const fehlend = MATERIAL_STAMMDATEN.filter((d) => !geloescht.has(d.id) && !nachId.has(d.id) && !nachName.has(normName(d.name)));
  return { inventar: [...inventar, ...fehlend], bewegungen: (s && s.bewegungen) || [], nichtErhalten: (s && s.nichtErhalten) || [] };
};
/** Le navigateur (App.jsx l.19638 / hooks.js#useMaterialMenueQuellen) : la file « nicht erhalten » au jour `t` de Berlin. */
const browser = (s, t) => {
  try {
    const n = normMagazin(s);
    return materialNichtErhaltenQuelle(n.nichtErhalten, n.bewegungen, { inventar: n.inventar, now: new Date(`${t}T11:00:00Z`) });
  } catch { return "wirft"; }
};
const formB = (l) => (l === null || l === "wirft" ? null : l.map((x) => J([x.id, x.stand])).sort());
const formS = (l) => (l === null ? null : l.map((x) => J([x.schluessel, x.stand])).sort());

// ——— le monde inventé ———
const M = (id, extra) => ({ id, sid: `s1-${id}`, artikel: "Warnweste", artikelId: "art-weste", menge: 2, person: "Testperson Eins",
  baustelle: "Baustelle T15C 1", datum: "2026-12-04", gemeldetAm: "2026-11-20T08:00:00.000Z", eigentum: "josan", ...extra });
const MAGAZIN = {
  inventar: [{ id: "art-weste", name: "Warnweste" }, { id: "art-helm", name: "Helm" }],
  nichtErhalten: [
    M("ne-t15c-josan"),
    M("ne-t15c-fremd", { eigentum: "fremd", firma: "Firma T" }),
    M("ne-t15c-unbek", { eigentum: "Irgendwas" }),
    M("ne-t15c-unge", { eigentum: null }),
    M("ne-t15c-geplant", { artikel: "Helm", artikelId: "", menge: 1 }),          // fermé par une remise PLANIFIÉE au 2027-01-04
    M("ne-t15c-zu", { artikel: "Erdungsgarnitur", artikelId: "", menge: "" }),     // fermé par une remise du catalogue de base (id seul)
    M("ne-t15c-teil", { menge: "3" }),                                            // la seule remise à la personne précède le signalement : ouvert
    M("ne-t15c-weg", { zurueckgezogen: true }),
  ],
  bewegungen: [
    { typ: "ausgabe", artikelId: "", name: "helm", empfaenger: " testperson  eins", baustelle: "Baustelle T15C 1", menge: 1,
      ts: "2026-11-21T08:00:00.000Z", geplantFuer: "2027-01-04" },
    { typ: "ausgabe", artikelId: "std-erdungsgarnitur", empfaenger: "Testperson Eins", baustelle: "baustelle t15c 1", ts: "2026-11-22T08:00:00.000Z" },
    { typ: "ausgabe", artikelId: "art-weste", empfaenger: "Testperson Zwei", baustelle: "Baustelle T15C 1", menge: 5, ts: "2026-11-23T08:00:00.000Z" },
    { typ: "ausgabe", artikelId: "art-weste", empfaenger: "Testperson Eins", baustelle: "Baustelle T15C 1", menge: 1, ts: "2026-11-19T08:00:00.000Z" },
  ],
};
const TAGE = ["2026-12-04", "2026-11-29", "2026-11-30", "2026-10-25", "2026-10-26", "2027-03-28", "2027-03-29", "2026-12-31", "2027-01-03", "2027-01-04"];

let db;
const q = async (sql, prm) => (await db.query(sql, prm)).rows;
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const heute = (t) => q("select set_config('tb.heute', $1, false)", [t]);
const zustand = (key, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, J(v)]);
const server = async (s, t) => (await q("select public.netz_plan_material_offen($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb, $5) r",
  [J(s.n ?? null), J(s.b ?? null), J(s.i ?? null), J(s.g ?? null), t]))[0].r;
/** comme netz_plan_s80_fakten : les tiroirs faux deviennent [] */
const wahr = (v) => !!v;
const tiroirs = (s) => ({ n: wahr(s.nichtErhalten) ? s.nichtErhalten : [], b: wahr(s.bewegungen) ? s.bewegungen : [],
  i: wahr(s.inventar) ? s.inventar : [], g: wahr(s.geloeschteStammdaten) ? s.geloeschteStammdaten : [] });

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ["20261223649000_plan_fakten_gemerkt_1223.sql"] }); // C2-VITESSE-SERVEUR 23.12. : ce banc juge le corps d'avant 20261223649000 ; le nouveau a son banc (c2-plan-fakten-1223)
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  await zustand("state:material", MAGAZIN);
}, 900000);
afterAll(async () => { await db?.close(); });

describe("T15-bis S80 ⓪ la redéfinition part du corps en vigueur", () => {
  it("netz_plan_server_fakten sans sa ligne (S80) = le corps de 20261204202130 à l'octet", async () => {
    const i = T15BIS_LOT.indexOf(S80);
    const davor = koerperAus(lesenDatei(`supabase/migrations/${T15BIS_LOT[i - 1].migration}`), "netz_plan_server_fakten");
    const z = (await q("select prosrc s from pg_proc where oid = 'public.netz_plan_server_fakten(date)'::regprocedure"))[0].s.split("\n");
    expect(z.filter((l) => l.includes("lot T15-bis (S80,")).length).toBe(1);
    expect(z.filter((l) => !T15BIS_LOT.slice(i).some((x) => l.includes(`lot T15-bis (${x.regel},`))).join("\n")).toBe(davor);
  });
  it("le catalogue de base copié dans la migration = MATERIAL_STAMMDATEN (id, nom, ordre)", () => {
    const sql = lesenDatei(`supabase/migrations/${S80.migration}`);
    const kopie = [...sql.matchAll(/^ {4}\('(std-[a-z0-9-]+)', '((?:[^']|'')*)'\)/gm)].map((m) => [m[1], m[2].replace(/''/g, "'")]);
    expect(kopie).toEqual(MATERIAL_STAMMDATEN.map((d) => [d.id, d.name]));
  });
});

describe("T15-bis S80 ① AUS", () => {
  it("clé absente / « aus » / « AN » : aucun fait S80 ; clé AN, source absente ou illisible : aucun fait S80", async () => {
    await heute("2026-12-04"); await schalter("tagesbericht:netz", "an");
    for (const w of [null, "aus", "AN"]) {
      await schalter(SCHLUESSEL, w);
      expect((await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r.filter((x) => x.typ === FAKT), String(w)).toEqual([]);
    }
    await schalter(SCHLUESSEL, "an");
    try {
      expect((await q("select public.netz_plan_s80_fakten('2026-12-04') r"))[0].r.length).toBeGreaterThan(0);
      for (const roh of [null, "{kaputt", "[]", "\"x\""]) {
        await db.exec("begin"); try {
          if (roh === null) await q("delete from public.app_state where key = 'state:material'");
          else await q("update public.app_state set value = $1 where key = 'state:material'", [roh]);
          expect((await q("select public.netz_plan_s80_fakten('2026-12-04') r"))[0].r, String(roh)).toEqual([]);
        } finally { await db.exec("rollback"); }
      }
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
  });
});

describe("T15-bis S80 ② égalité serveur = navigateur, chemin réel", () => {
  it("chaque jour du Tagesbericht : les faits = la file « nicht erhalten » du navigateur ; les 4 états ; la remise planifiée ferme à son jour", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    try {
      const idVon = new Map(MAGAZIN.nichtErhalten.map((m) => [nichtErhaltenSchluessel(m), m.id]));
      for (const t of TAGE) {
        await heute(t);
        const b = browser(MAGAZIN, t);
        const soll = [...new Set(b.map((x) => idVon.get(x.id)).filter((o) => ID.test(o)))].sort();   // 20261206100000 : objet = id du signalement
        const roh = (await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r.filter((x) => x.typ === FAKT);
        const ist = roh.map((x) => x.objekt).sort();
        expect(ist, t).toEqual(soll);
        // 20261206100000 : l'état est une donnée du fait, égale à celle du navigateur
        expect(roh.map((x) => [x.objekt, x.stand]).sort(), t).toEqual([...new Map(b.map((x) => [idVon.get(x.id), x.stand || "josan"])).entries()].filter(([o]) => ID.test(o)).sort());
        expect(formS(await server(tiroirs(MAGAZIN), t)), t).toEqual(formB(b));
        const offen = ["ne-t15c-josan", "ne-t15c-fremd", "ne-t15c-unbek", "ne-t15c-unge", "ne-t15c-teil"];
        expect(ist, t).toEqual((t >= "2027-01-04" ? offen : [...offen, "ne-t15c-geplant"]).sort());
      }
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
  });
});

describe("T15-bis S80 ②b changement d'état (D25)", () => {
  it("l'état de propriété change : le navigateur garde la MÊME clé et change de texte ; le serveur garde le MÊME objet, l'état change dans le fait (20261206100000)", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an"); await heute("2026-12-04");
    const fakten = async () => (await q("select public.netz_plan_s80_fakten('2026-12-04') r"))[0].r.filter((x) => x.objekt === "ne-t15c-unge").map((x) => `${x.objekt}|${x.stand}`);
    try {
      const vorB = browser(MAGAZIN, "2026-12-04").filter((x) => x.id === "s1-ne-t15c-unge#art-weste");
      expect(vorB.map((x) => x.stand)).toEqual(["eigentum_ungemessen"]);
      expect(await fakten()).toEqual(["ne-t15c-unge|eigentum_ungemessen"]);
      const neu = { ...MAGAZIN, nichtErhalten: MAGAZIN.nichtErhalten.map((m) => (m.id === "ne-t15c-unge" ? { ...m, eigentum: "fremd", firma: "Firma T" } : m)) };
      await db.exec("begin"); try {
        await zustand("state:material", neu);
        const nachB = browser(neu, "2026-12-04").filter((x) => x.id === "s1-ne-t15c-unge#art-weste");
        expect(nachB.map((x) => [x.id, x.stand])).toEqual([["s1-ne-t15c-unge#art-weste", "fremd"]]);   // même clé au navigateur
        expect(await fakten()).toEqual(["ne-t15c-unge|fremd"]);                                       // même objet au serveur, état changé dans le fait
        expect(formS(await server(tiroirs(neu), "2026-12-04"))).toEqual(formB(browser(neu, "2026-12-04")));
      } finally { await db.exec("rollback"); }
      expect(await fakten()).toEqual(["ne-t15c-unge|eigentum_ungemessen"]);
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
  });
});

describe("T15-bis S80 ③ tirage au sort", () => {
  it("1000 magasins (graine fixe) : netz_plan_material_offen = materialNichtErhaltenQuelle, null ↔ null", async () => {
    let s = 20261204 + 80;
    const r = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    const pick = (l) => l[Math.floor(r() * l.length)];
    const NAMEN = ["Testperson Eins", " testperson  eins", "Testperson Zwei", "", null, undefined];
    const BST = ["Baustelle A", "baustelle a ", "Baustelle B", "", undefined];
    const ARTN = ["Warnweste", " warnweste", "Helm", "Erdungsgarnitur", "Box", "", undefined];
    const ARTI = ["art-weste", "art-helm", "std-box", "std-erdungsgarnitur", "", undefined, " art-weste "];
    const TS = ["2026-11-20T08:00:00.000Z", "2026-11-21T08:00:00.000Z", "2026-11-22T09:30:00.000Z", "", undefined];
    const MENGE = [null, undefined, "", 0, 1, 2, "2", "1,5", "0,5", "1.000", "2 Stück", "x", -1, 3, "3"];
    const TAG = ["2026-12-04", "2026-11-30", "2027-01-04"];
    let offen = 0, nulls = 0;
    for (let i = 0; i < 1000; i++) {
      const t = pick(TAG);
      const lst = (f, n) => Array.from({ length: Math.floor(r() * n) }, f);
      const magazin = {
        inventar: r() < 0.05 ? pick([null, "x", {}]) : lst(() => (r() < 0.1 ? pick([5, "x", [], { name: "Helm" }]) : { id: pick(ARTI.filter(Boolean)), name: pick(ARTN) }), 4),
        geloeschteStammdaten: r() < 0.3 ? lst(() => pick(["std-box", "std-erdungsgarnitur", "x"]), 3) : undefined,
        nichtErhalten: r() < 0.05 ? pick([null, {}, "x"]) : lst(() => (r() < 0.05 ? pick([null, 5, "x", []]) : {
          id: pick([`ne-${i}-${Math.floor(r() * 3)}`, "", undefined, "ne x"]), schluessel: r() < 0.1 ? pick(["k1", "  k2 ", ""]) : undefined,
          sid: pick(["s1", "", undefined]), weekTag: pick(["KW", "", undefined]), block: pick([0, 1, "", undefined]), tag: pick([2, "", undefined]),
          datum: pick(["2026-12-04", "", undefined]), baustelle: pick(BST), artikel: pick(ARTN), artikelId: pick(ARTI), menge: pick(MENGE),
          person: pick(NAMEN), gemeldetAm: pick(TS), eigentum: pick([null, undefined, "josan", "FREMD", " unbekannt ", "x", 0]),
          zurueckgezogen: pick([true, false, "true", undefined]),
        }), 6),
        bewegungen: r() < 0.05 ? pick([null, {}, "x"]) : lst(() => (r() < 0.05 ? pick([null, 5, []]) : {
          typ: pick(["ausgabe", "ausgabe", "ausgabe", "rueckgabe", " ausgabe "]), storniert: pick([undefined, false, true, 0, 1]),
          fehlgeschlagen: pick([undefined, false, true]), geplantFuer: pick([undefined, "", "2026-12-04", "2027-01-04T10:00", "2026-11-01"]),
          empfaenger: pick(NAMEN), baustelle: pick(BST), artikelId: pick(ARTI), name: pick(ARTN), artikel: pick(ARTN),
          ts: pick(TS), menge: pick(MENGE),
        }), 8),
      };
      const b = browser(JSON.parse(J(magazin)), t);
      const fs2 = formS(await server(tiroirs(JSON.parse(J(magazin))), t));
      if (b === "wirft") { expect(fs2, `#${i} ${J(magazin)}`).toBeNull(); nulls++; continue; }
      if (b === null) nulls++; else offen += b.length;
      expect(fs2, `#${i} ${t} ${J(magazin)}`).toEqual(formB(b));
    }
    expect(offen).toBeGreaterThan(300);
    expect(nulls).toBeGreaterThan(20);
  }, 900000);
});

describe("T15-bis S80 ③b écart écrit", () => {
  it("la part « Engpass » (plan × stock) n'est pas lue : le plan ne change rien aux faits S80 ; aucun objet « engpass »", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an"); await heute("2026-12-04");
    try {
      const vor = (await q("select public.netz_plan_s80_fakten('2026-12-04') r"))[0].r;
      await db.exec("begin"); try {
        await db.exec("delete from public.schichten; delete from public.plan_bloecke; delete from public.plan_wochen");
        expect((await q("select public.netz_plan_s80_fakten('2026-12-04') r"))[0].r).toEqual(vor);
      } finally { await db.exec("rollback"); }
      // 20261206100000 : l'état est dans le fait (`stand`), l'objet est l'id d'un signalement « nicht erhalten » — jamais un manque « engpass »
      const ids = new Set(MAGAZIN.nichtErhalten.map((m) => m.id));
      expect(vor.length).toBeGreaterThan(0);
      expect(vor.every((f) => /^(josan|fremd|unbekannt|eigentum_ungemessen)$/.test(f.stand) && ids.has(f.objekt))).toBe(true);
      const src = (await q("select prosrc s from pg_proc where oid = 'public.netz_plan_s80_fakten(date)'::regprocedure"))[0].s;
      expect(src).not.toMatch(/plan_wochen|schichten|engpass/i);
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
  });
});

describe("T15-bis S80 ④ lecture seule", () => {
  it("IMMUTABLE / STABLE ; un passage clé AN ne change rien ; ni Stamm, ni prix, ni paie, ni écriture dans les corps", async () => {
    const v = await q("select proname, provolatile from pg_proc where pronamespace = 'public'::regnamespace and proname = any ($1)", [S80.neu]);
    expect(v.length).toBe(S80.neu.length);
    for (const x of v) expect(x.provolatile, x.proname).toBe(S80.stabil.includes(x.proname) ? "s" : "i");
    const stand = async () => J((await q(`select (select md5(string_agg(key || coalesce(value::text, ''), '|' order by key)) from public.app_state) s,
      (select md5(string_agg(key || value::text, '|' order by key)) from public.app_config) c`))[0]);
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an"); await heute("2026-12-04");
    const vor = await stand();
    expect((await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r.filter((x) => x.typ === FAKT).length).toBeGreaterThan(0);
    const nach = await stand();
    await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null);
    expect(nach).toBe(vor);
    for (const n of S80.neu) {
      const src = (await q("select prosrc s from pg_proc where pronamespace = 'public'::regnamespace and proname = $1", [n]))[0].s.toLowerCase();
      expect(src, n).not.toMatch(/\b(insert into|update public\.|delete from|truncate)\b|app:stammdaten|state:stammdaten|lohn|kraftstoff|preis|kosten/);
    }
  });
});

describe("T15-bis S80 ⑤ droits", () => {
  it("chaque fonction neuve : 42501 pour tout compte connecté ; service_role seul ; search_path '' ; la lectrice SECURITY DEFINER", async () => {
    for (const n of S80.neu) {
      const d = await q(`select has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('anon', p.oid, 'execute') an,
        has_function_privilege('service_role', p.oid, 'execute') sr, p.proconfig c, p.prosecdef d from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = $1`, [n]);
      expect(d.length, n).toBe(1);
      expect({ ...d[0] }, n).toEqual({ au: false, an: false, sr: true, c: ['search_path=""'], d: S80.definer.includes(n) });
    }
    for (const k of ["chefin", "material", "ma"]) {
      expect(await als(db, k, () => code(q("select public.netz_plan_s80_fakten('2026-12-04')"))), k).toBe("42501");
      expect(await als(db, k, () => code(q("select public.netz_plan_material_offen('[]', '[]', '[]', '[]', '2026-12-04')"))), k).toBe("42501");
    }
  });
});

describe("T15-bis S80 ⑥ inverse", () => {
  it("55000 sous clé AN ; éteinte (à rebours jusqu'à S80) : netz_plan_server_fakten = le corps de 202130, objets neufs retirés ; rejouer : mêmes définitions", async () => {
    const rg = rundgang("S80", lesenDatei);
    const def = async () => (await q(`select md5(string_agg(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, ''), '|' order by p.oid::regprocedure::text)) m
      from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = any ($1)`, [[...rg.neu, "netz_plan_server_fakten"]]))[0].m;
    const fakten = async () => (await q("select prosrc s, coalesce(proacl::text, '') a from pg_proc where oid = 'public.netz_plan_server_fakten(date)'::regprocedure"))[0];
    const vorher = await def(); const acl = (await fakten()).a;
    await schalter(SCHLUESSEL, "an");
    expect(await code(db.exec(rg.inverse.join("\n")))).toBe("55000");
    expect(await def()).toBe(vorher);
    await schalter(SCHLUESSEL, null);
    await db.exec(rg.inverse.join("\n"));
    expect((await q("select count(*)::int n from pg_proc where pronamespace = 'public'::regnamespace and proname = any ($1)", [rg.neu]))[0].n).toBe(0);
    expect((await fakten()).s).toBe(rg.fakten_davor);
    expect((await fakten()).a).toBe(acl);
    await db.exec(rg.inverse.join("\n"));   // rejouable
    await db.exec(rg.migration.join("\n"));
    expect(await def()).toBe(vorher);
  });
});
