// ============================================================
//  M40-P8 (06.12.2026) · S80 lu au serveur : OBJET STABLE (20261206100000 ; réponse M10 Q3, D25 ; demande de M3).
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (signalements « ne-s80s-* », « Testperson … »,
//  chantiers « Baustelle S80S n »). Ni Stamm, ni prix, ni paie, aucune lecture de nom neuve.
//   ① le corps : netz_plan_s80_fakten = le corps de 20261204202140 à l'octet SAUF sa dernière instruction (marquée) ;
//      signature, STABLE, SECURITY DEFINER, search_path '', droits : inchangés ; netz_plan_server_fakten n'est pas touchée
//   ② LA PREUVE (M10 Q3) : un signalement OUVERT, puis son état de propriété change (toujours « nicht erhalten »), puis il est
//      CLOS par la remise. Au serveur (groupe « plan » → ereignisseSammeln → netzLauf, S108 « Ja », dossier ouvert
//      à la première proposition) : UNE SEULE proposition S108, sur un objet qui ne change pas ; égale au navigateur
//      (une seule clé nichtErhaltenSchluessel, même état à chaque pas) ; clos : plus de fait, plus de proposition.
//      Témoin : le corps de 20261204202140 (rejoué par l'inverse, dans une transaction annulée) rend DEUX propositions.
//   ③ chemin réel, jours de bord : les objets = les ids des signalements ouverts du navigateur ; `stand` = l'état du navigateur
//   ④ AUS : clé absente, « aus », « AN » : aucun fait S80
//   ⑤ gardes : migration (42883 sans 20261204202140 ; 55000 sur un corps inconnu ; rejouable) ;
//      inverse (55000 sous clé AN ; 55000 sans la marque ; sinon le corps de 20261204202140 à l'octet ; rejouable ; aller-retour ;
//      sans effet si la fonction n'existe plus — cas des bancs ⑥ qui rejouent la chaîne d'inverses)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { materialNichtErhaltenQuelle, nichtErhaltenSchluessel } from "../../modules/material/nichterhalten.js";
import { MATERIAL_STAMMDATEN, normName } from "../../modules/material/logic.js";
import { netzLauf, ereignisseSammeln, NETZ_EREIGNIS_GRUPPEN, zeileFehler } from "../../lib/zwilling/netzLauf.js";
import { drahtKatalog } from "../../lib/zwilling/drahtVorschlaege.js";
import { T15BIS_FAKTEN, drahtKatalogT15bis } from "../../lib/zwilling/drahtT15bis.js";
import KERN from "../../lib/zwilling/netzKern.gen.json";
import MODELLE from "../../lib/zwilling/katalogModelle.gen.json";
import { koerperAus } from "./_t15bis.js";

const SCHLUESSEL = "netz:signale_server_plan_1204";
const FAKT = T15BIS_FAKTEN.S80;
const ID = /^[A-Za-z0-9_.-]{1,71}$/;
const J = (x) => JSON.stringify(x);
const md5 = (t) => crypto.createHash("md5").update(t).digest("hex");
const lesenDatei = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG_ALT = lesenDatei("supabase/migrations/20261204202140_netz_signale_server_plan_s80.sql");
const MIG = lesenDatei("supabase/migrations/20261206100000_netz_s80_objet_stable.sql");
const INV = lesenDatei("supabase/rollback/20261206100000_netz_s80_objet_stable_inverse.sql");
const KOERPER_ALT = koerperAus(MIG_ALT, "netz_plan_s80_fakten");
const KOERPER = koerperAus(MIG, "netz_plan_s80_fakten");
const MD5_ALT = "d67ad5aea54993c11c120b82debecb9a";   // corps de 20261204202140 (prosrc)
const MD5_NEU = "0b6fcf8c3341377526f7b88eba2e1927";   // corps de 20261206100000 (prosrc)

/** repository.js#norm + mitStammdaten : les tiroirs faux deviennent [], le catalogue de base s'ajoute. */
const normMagazin = (s) => {
  const inventar = (s && s.inventar) || [];
  const geloescht = new Set((s && s.geloeschteStammdaten) || []);
  const nachId = new Set(inventar.map((a) => a.id));
  const nachName = new Set(inventar.map((a) => normName(a.name)));
  const fehlend = MATERIAL_STAMMDATEN.filter((d) => !geloescht.has(d.id) && !nachId.has(d.id) && !nachName.has(normName(d.name)));
  return { inventar: [...inventar, ...fehlend], bewegungen: (s && s.bewegungen) || [], nichtErhalten: (s && s.nichtErhalten) || [] };
};
/** Le navigateur (hooks.js#useMaterialMenueQuellen) : la file « nicht erhalten » au jour `t` de Berlin. */
const browser = (s, t) => {
  const n = normMagazin(s);
  return materialNichtErhaltenQuelle(n.nichtErhalten, n.bewegungen, { inventar: n.inventar, now: new Date(`${t}T11:00:00Z`) });
};

// ——— le monde inventé ———
const M = (id, extra) => ({ id, sid: `s1-${id}`, artikel: "Warnweste", artikelId: "art-weste", menge: 2, person: "Testperson Eins",
  baustelle: "Baustelle S80S 1", datum: "2026-12-04", gemeldetAm: "2026-11-20T08:00:00.000Z", eigentum: "josan", ...extra });
const MAGAZIN = {
  inventar: [{ id: "art-weste", name: "Warnweste" }, { id: "art-helm", name: "Helm" }],
  nichtErhalten: [
    M("ne-s80s-josan"),
    M("ne-s80s-fremd", { eigentum: "fremd", firma: "Firma S" }),
    M("ne-s80s-unbek", { eigentum: "Irgendwas" }),
    M("ne-s80s-unge", { eigentum: null }),
    M("ne-s80s-geplant", { artikel: "Helm", artikelId: "", menge: 1 }),     // fermé par une remise PLANIFIÉE au 2027-01-04
    M("ne-s80s-weg", { zurueckgezogen: true }),
  ],
  bewegungen: [
    { typ: "ausgabe", artikelId: "", name: "helm", empfaenger: " testperson  eins", baustelle: "Baustelle S80S 1", menge: 1,
      ts: "2026-11-21T08:00:00.000Z", geplantFuer: "2027-01-04" },
  ],
};
const TAGE = ["2026-12-04", "2026-11-29", "2026-11-30", "2026-10-25", "2026-10-26", "2027-03-28", "2027-03-29", "2026-12-31", "2027-01-03", "2027-01-04"];

// la chaîne d'états du signalement suivi (M10 Q3 : ouvert → nicht erhalten, état changé → clos)
const SPUR = "ne-s80s-spur";
const spurMagazin = (eigentum, extra = {}, bewegungen = []) => ({
  inventar: [{ id: "art-weste", name: "Warnweste" }],
  nichtErhalten: [M(SPUR, { baustelle: "Baustelle S80S 2", eigentum, ...extra })],
  bewegungen });
const SCHRITTE = [
  { name: "ouvert (eigentum non lu)", magazin: spurMagazin(null), stand: "eigentum_ungemessen" },
  { name: "nicht erhalten, état changé : Fremdfirma", magazin: spurMagazin("fremd", { firma: "Firma S" }), stand: "fremd" },
  { name: "nicht erhalten, état changé : propriétaire inconnu", magazin: spurMagazin("Irgendwas"), stand: "unbekannt" },
  { name: "nicht erhalten, état changé : Josan", magazin: spurMagazin("josan"), stand: "josan" },
  { name: "clos (remise à la personne, après le signalement)", magazin: spurMagazin("josan", {}, [{ typ: "ausgabe", artikelId: "art-weste",
    empfaenger: "Testperson Eins", baustelle: "Baustelle S80S 2", menge: 2, ts: "2026-11-25T08:00:00.000Z" }]), stand: null },
];

let db;
const q = async (sql, prm) => (await db.query(sql, prm)).rows;
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const heute = (t) => q("select set_config('tb.heute', $1, false)", [t]);
const zustand = (key, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, J(v)]);
const planFakten = async () => (await q("select public.tagesbericht_netz_ereignisse_plan() r"))[0].r.filter((x) => x.typ === FAKT);
const s80Info = async () => (await q(`select md5(p.prosrc) m, p.prosrc s, p.provolatile v, p.prosecdef d, p.proconfig::text c, coalesce(p.proacl::text, '') a,
  pg_get_function_identity_arguments(p.oid) g from pg_proc p where p.oid = 'public.netz_plan_s80_fakten(date)'::regprocedure`))[0];
const serverFakten = async () => (await q("select prosrc s, coalesce(proacl::text, '') a from pg_proc where oid = 'public.netz_plan_server_fakten(date)'::regprocedure"))[0];

/** Un passage du Netz au serveur : le groupe « plan » (comme la fonction edge), ereignisseSammeln, netzLauf avec S108 « Ja ». */
const KATALOG = drahtKatalogT15bis(drahtKatalog(false), true);
const lauf = (ereignisse, dossiers) => netzLauf({ lage: { heute: "2026-12-04", feiertage: [],
  funktionen: ["einsatzleitung", "teamleiter", "verwaltung"].map((id, i) => ({ id, name: id, position: i + 1 })),
  aufgaben: [], ablaeufe: MODELLE.modelle, glocken: [], dossiers,
  entscheidungen: [{ draht_id: "S108", entscheidung: "ja", stufe: 1 }], ereignisse }, register: KERN.register, vorschlaege: KATALOG })
  .zeilen.filter((z) => z.draht_id === "S108");
/** Rejoue SCHRITTE au serveur : chaque proposition « starten » ouvre son dossier (anlass = objet), comme la Leitung le ferait. */
async function serverKette() {
  const dossiers = []; const vorschlaege = []; const objekte = [];
  for (const s of SCHRITTE) {
    await zustand("state:material", s.magazin);
    const roh = await planFakten();
    const { ereignisse } = ereignisseSammeln([{ gruppe: "plan", data: roh }], NETZ_EREIGNIS_GRUPPEN);
    const eigene = ereignisse.filter((e) => e.typ === FAKT);
    objekte.push({ schritt: s.name, objekte: eigene.map((e) => e.objekt), staende: roh.map((x) => x.stand ?? null) });
    for (const z of lauf(ereignisse, dossiers)) {
      expect(zeileFehler(z), s.name).toBe(null);
      vorschlaege.push({ schritt: s.name, tun: z.tun, ablauf: z.ablauf_id, anlass: z.anlass ?? z.objekt ?? null });
      if (z.tun === "starten") dossiers.push({ id: `d-${dossiers.length + 1}`, modell: z.ablauf_id, anlass: eigene[0] && eigene[0].objekt, schritte: [{ nr: 1, stand: "offen" }] });
    }
  }
  return { vorschlaege, objekte, dossiers };
}

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ["20261223649000_plan_fakten_gemerkt_1223.sql"] }); // C2-VITESSE-SERVEUR 23.12. : ce banc juge le corps d'avant 20261223649000 ; le nouveau a son banc (c2-plan-fakten-1223)
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  await zustand("state:material", MAGAZIN);
}, 900000);
afterAll(async () => { await db?.close(); });

describe("S80 objet stable ① le corps", () => {
  it("= le corps de 20261204202140 sauf la dernière instruction (marquée) ; signature, STABLE, DEFINER, search_path, droits inchangés ; server_fakten intact", async () => {
    expect(md5(KOERPER_ALT)).toBe(MD5_ALT);
    expect(md5(KOERPER)).toBe(MD5_NEU);
    const i = await s80Info();
    expect(i.m).toBe(MD5_NEU);
    expect(i.s).toBe(KOERPER);
    const vorRueck = (t) => t.slice(0, t.lastIndexOf("\n  return coalesce(("));
    const ohneMarke = (t) => t.split("\n").filter((l) => !l.includes("-- lot S80-objet (20261206100000)")).join("\n");
    expect(ohneMarke(vorRueck(KOERPER))).toBe(vorRueck(KOERPER_ALT));            // tout ce qui précède le retour : à l'octet
    expect(KOERPER.split("\n").filter((l) => l.includes("-- lot S80-objet (20261206100000)")).length).toBe(1);
    expect({ v: i.v, d: i.d, c: i.c, g: i.g }).toEqual({ v: "s", d: true, c: '{"search_path=\\"\\""}', g: "p_heute date" });
    const d = (await q(`select has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('anon', p.oid, 'execute') an,
      has_function_privilege('service_role', p.oid, 'execute') sr from pg_proc p where p.oid = 'public.netz_plan_s80_fakten(date)'::regprocedure`))[0];
    expect({ ...d }).toEqual({ au: false, an: false, sr: true });
    expect((await serverFakten()).s).toBe(koerperAus(MIG_ALT, "netz_plan_server_fakten"));   // netz_plan_server_fakten : celle de 202140
    expect(KOERPER.toLowerCase()).not.toMatch(/\b(insert into|update public\.|delete from|truncate)\b|app:stammdaten|state:stammdaten|lohn|kraftstoff|preis|kosten|person/);
  });
  it("droits : 42501 pour tout compte connecté", async () => {
    for (const k of ["chefin", "material", "ma"]) expect(await als(db, k, () => code(q("select public.netz_plan_s80_fakten('2026-12-04')"))), k).toBe("42501");
  });
});

describe("S80 objet stable ② LA PREUVE (M10 Q3) : ouvert → nicht erhalten (état changé) → clos", () => {
  it("serveur : UNE SEULE proposition S108, objet inchangé, = navigateur (une seule clé, même état) ; clos : rien ; témoin 202140 : deux", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an"); await heute("2026-12-04");
    await db.exec("begin");
    try {
      // le navigateur, pas à pas
      const schluessel = new Set();
      for (const s of SCHRITTE) {
        const b = browser(s.magazin, "2026-12-04");
        if (s.stand == null) { expect(b, s.name).toEqual([]); continue; }
        expect(b.map((x) => x.stand || "josan"), s.name).toEqual([s.stand]);
        b.forEach((x) => schluessel.add(x.id));
      }
      expect([...schluessel]).toEqual([nichtErhaltenSchluessel(SCHRITTE[0].magazin.nichtErhalten[0])]);   // UNE clé au navigateur
      // le serveur, pas à pas
      const k = await serverKette();
      expect(k.objekte.map((o) => o.objekte)).toEqual([[SPUR], [SPUR], [SPUR], [SPUR], []]);          // l'objet ne change pas ; clos : plus de fait
      expect(k.objekte.map((o) => o.staende)).toEqual([["eigentum_ungemessen"], ["fremd"], ["unbekannt"], ["josan"], []]);   // l'état = donnée du fait = navigateur
      expect(k.vorschlaege.map((v) => [v.schritt, v.tun, v.ablauf])).toEqual([[SCHRITTE[0].name, "starten", "material_verlust"]]);   // UNE proposition S108
      expect(k.dossiers.map((d) => d.anlass)).toEqual([SPUR]);
      // = navigateur : l'objet serveur est l'id du signalement dont la clé est celle du navigateur
      const idVon = new Map(SCHRITTE[0].magazin.nichtErhalten.map((m) => [nichtErhaltenSchluessel(m), m.id]));
      expect([...schluessel].map((s) => idVon.get(s))).toEqual([SPUR]);
      // témoin : le corps de 20261204202140 (inverse rejoué dans la transaction) rend DEUX propositions ou plus (le défaut D25)
      await schalter(SCHLUESSEL, null); await db.exec(INV); await schalter(SCHLUESSEL, "an");
      expect((await s80Info()).m).toBe(MD5_ALT);
      const alt = await serverKette();
      expect(alt.vorschlaege.filter((v) => v.tun === "starten").length).toBeGreaterThan(1);
    } finally { await db.exec("rollback"); await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
    expect((await s80Info()).m).toBe(MD5_NEU);
    await zustand("state:material", MAGAZIN);
  });
});

describe("S80 objet stable ③ chemin réel, jours de bord", () => {
  it("chaque jour : objets = ids des signalements ouverts du navigateur ; `stand` = l'état du navigateur ; la remise planifiée ferme à son jour", async () => {
    await schalter("tagesbericht:netz", "an"); await schalter(SCHLUESSEL, "an");
    try {
      const idVon = new Map(MAGAZIN.nichtErhalten.map((m) => [nichtErhaltenSchluessel(m), m.id]));
      for (const t of TAGE) {
        await heute(t);
        const b = browser(MAGAZIN, t);
        const soll = [...new Map(b.map((x) => [idVon.get(x.id), x.stand || "josan"])).entries()].filter(([id]) => ID.test(id)).sort((a, c) => (a[0] < c[0] ? -1 : 1));
        const ist = (await planFakten()).map((x) => [x.objekt, x.stand]).sort((a, c) => (a[0] < c[0] ? -1 : 1));
        expect(ist, t).toEqual(soll);
        const offen = ["ne-s80s-fremd", "ne-s80s-josan", "ne-s80s-unbek", "ne-s80s-unge"];
        expect(ist.map((x) => x[0]), t).toEqual((t >= "2027-01-04" ? offen : [...offen, "ne-s80s-geplant"]).sort());
      }
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
  });
});

describe("S80 objet stable ④ AUS", () => {
  it("clé absente, « aus », « AN » : aucun fait S80", async () => {
    await schalter("tagesbericht:netz", "an"); await heute("2026-12-04");
    try {
      for (const w of [null, "aus", "AN"]) { await schalter(SCHLUESSEL, w); expect(await planFakten(), String(w)).toEqual([]); }
    } finally { await schalter(SCHLUESSEL, null); await schalter("tagesbericht:netz", null); }
  });
});

describe("S80 objet stable ⑤ gardes", () => {
  it("migration : 42883 sans 20261204202140 ; 55000 sur un corps inconnu (rien d'écrit) ; rejouable", async () => {
    await db.exec("begin");
    try {
      await db.exec("drop function public.netz_plan_material_offen(jsonb, jsonb, jsonb, jsonb, text)");
      expect(await code(db.exec(MIG))).toBe("42883");
    } finally { await db.exec("rollback"); }
    await db.exec("begin");
    try {
      await db.exec(`create or replace function public.netz_plan_s80_fakten(p_heute date) returns jsonb language sql stable security definer set search_path = '' as $$ select '[]'::jsonb $$`);
      const fremd = (await s80Info()).m;
      await db.exec("savepoint s");
      expect(await code(db.exec(MIG))).toBe("55000");
      await db.exec("rollback to savepoint s");
      expect((await s80Info()).m).toBe(fremd);
    } finally { await db.exec("rollback"); }
    await db.exec(MIG);   // rejouable
    expect((await s80Info()).m).toBe(MD5_NEU);
  });
  it("inverse : 55000 sous clé AN ; 55000 sans la marque ; sinon le corps de 20261204202140 à l'octet, mêmes droits ; rejouable ; aller-retour", async () => {
    const vor = await s80Info();
    await schalter(SCHLUESSEL, "an");
    expect(await code(db.exec(INV))).toBe("55000");
    expect(await s80Info()).toEqual(vor);
    await schalter(SCHLUESSEL, null);
    await db.exec("begin");
    try {
      await db.exec(`create or replace function public.netz_plan_s80_fakten(p_heute date) returns jsonb language sql stable security definer set search_path = '' as $$ select '[]'::jsonb $$`);
      const fremd = (await s80Info()).m;
      await db.exec("savepoint s");
      expect(await code(db.exec(INV))).toBe("55000");
      await db.exec("rollback to savepoint s");
      expect((await s80Info()).m).toBe(fremd);
    } finally { await db.exec("rollback"); }
    await db.exec(INV);
    const rueck = await s80Info();
    expect(rueck.m).toBe(MD5_ALT);
    expect(rueck.s).toBe(KOERPER_ALT);
    expect({ v: rueck.v, d: rueck.d, c: rueck.c, a: rueck.a, g: rueck.g }).toEqual({ v: vor.v, d: vor.d, c: vor.c, a: vor.a, g: vor.g });
    await db.exec(INV);   // rejouable
    expect((await s80Info()).m).toBe(MD5_ALT);
    await db.exec(MIG);
    expect(await s80Info()).toEqual(vor);
  });
  it("inverse sur une base où la fonction n'existe plus (chaîne déjà défaite par 202140⁻¹) : ne fait rien, ne recrée rien", async () => {
    await db.exec("begin");
    try {
      await db.exec("drop function public.netz_plan_s80_fakten(date)");
      expect(await code(db.exec(INV))).toBe("ok");
      expect((await q("select to_regprocedure('public.netz_plan_s80_fakten(date)') is null x"))[0].x).toBe(true);
    } finally { await db.exec("rollback"); }
    expect((await s80Info()).m).toBe(MD5_NEU);
  });
});
