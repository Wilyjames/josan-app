// ============================================================
//  N3 « reste Q2 » (13.12.2026), LIGNES 19 ET 94 — UNE KRANKMELDUNG DÉCOUVRE SES SCHICHTEN : UN « AUSFALL » SANS MOTIF,
//  CÔTÉ SERVEUR — 20261213731400_n3_krank_ausfall.sql, sur l'arbre ENTIER des migrations (PGlite). DONNÉES INVENTÉES.
//   ⓪ clé AUS : la Krankmeldung est écrite comme hier, aucun fait, aucune proposition
//   ① clé AN : Krankmeldung ⇒ un Ausfall par Schicht découverte (stornée et hors période exclues), MÊME id que le pont du
//      poste (kurzHash de la clé t7), seul contenu « Ausfall · fehlt von–bis » ; la chaîne de remplacement part (abwesenheit_ersatz, niveau 0 :
//      l'absence touche la paie, le moteur ne la démarre jamais seul — la Leitung dit Ja, comme au banc 7)
//   ② une seule fois : réécriture, accord de la même Krankmeldung → rien de plus ; Urlaub : seulement à l'accord
//   ③ aucune chaîne « krank », aucun nom, aucun maId lisible par un autre profil (file, lecture du bureau, file du Netz)
//   ④ la garde 42501 de zwilling_ereignis_melden sur « krankmeldung » reste intacte ; les fonctions neuves sans EXECUTE
//   ⑤ une panne ou une absence passée n'empêche jamais l'écriture et n'écrit rien
//   ⑥ l'inverse : refusé sous la clé AN ; sinon le déclencheur se tait, rien n'est effacé
//   ⑦ t6 (Q7x) : maId ≠ mitarbeiterId → écartée (un Mitarbeiter ne vise pas un collègue) ; le nom seulement sans identifiant
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, SPALTEN } from "../m2-s-droits/_welt.js";
import { kurzHash } from "../../modules/zwillingZustand/assistenten.js";
import { faktAlsEintrag } from "../../modules/zwillingZustand/zustand.js";

const J = (x) => JSON.stringify(x);
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213731400_n3_krank_ausfall_inverse.sql"), "utf8");
const CLE = "n3:q2_reste_1213";
const ZUSTAND = "zwilling:ein_zustand_1213";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const setzen = (key, wert) => q(`insert into public.app_state (key, value) values ($1, $2)
  on conflict (key) do update set value = excluded.value`, [key, typeof wert === "string" ? wert : J(wert)]);

/** Le lundi de la semaine prochaine (Berlin), en YYYY-MM-DD, et ses jours. */
const berlinHeute = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const plus = (iso, n) => { const t = new Date(`${iso}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const HEUTE = berlinHeute();
const MONTAG = (() => { const t = new Date(`${HEUTE}T12:00:00Z`); const wd = (t.getUTCDay() + 6) % 7; return plus(HEUTE, 7 - wd); })();
const TAG = (d) => plus(MONTAG, d);
const DE = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
const WOCHE = "KW-erfunden-1";
const NAME = "Kai Muster (erfunden)";
const MAID = "erf-kai-01";
const ZELLE = (n, mid) => [0, n, "", 0, mid, ""];
/** Un Kasten : 5 jours de Baustelle, la personne inventée les 5 jours, le jour 2 storniert ; une autre personne le jour 1. */
const woche = () => ({
  tag: WOCHE, monday: MONTAG,
  blocks: [{
    t: ["Baustelle Nord (erfunden)", "Baustelle Nord (erfunden)", "Baustelle Nord (erfunden)", "Baustelle Nord (erfunden)", "Baustelle Nord (erfunden)", "", ""],
    d: [null, null, [0, 0, 0, 0, 0, 0, "Storniert"], null, null, null, null],
    p: [[ZELLE(NAME, MAID), ZELLE(NAME, MAID), ZELLE(NAME, MAID), ZELLE(NAME, MAID), ZELLE(NAME, MAID), null, null],
        [null, ZELLE("Lea Probe (erfunden)", "erf-lea-02"), null, null, null, null, null]],
  }],
});
const REF = (bi, d) => kurzHash(`schicht:${WOCHE}|${bi}|${d}`);   // la clé t7 du poste (objektSchluessel1213.schichtKette)
const krank = (status = "eingereicht", von = TAG(1), bis = TAG(3)) => ({ id: "k-erf-1", typ: "krank", name: NAME, maId: MAID, von, bis, status, grund: "Grippe (erfunden)" });
const fakten = () => q("select id, herkunft, objekt_art, objekt_ref, titel, daten, frist::text frist, schwere, inhaber, offen from public.zwilling_fakten where herkunft = 'ausfall' order by frist, id");
const vorschlaege = () => q("select tun, ablauf_id, nr, anlass, quelle, stufe from public.tagesbericht_netz_vorschlaege where quelle like 'ereignis:zwilling:%' order by anlass");
const VERBOTEN = /krank|grippe|erfunden|erf-kai|erf-lea|muster|diagnos|attest|urlaub/i;

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.tagesbericht_funktionen (id, name) values ('n3_bau', 'Bauleitung (Bank)') on conflict (id) do update set archiviert_am = null");
  const schritte = [1, 2, 3].map((n) => ({ nr: n, funktion_id: "n3_bau", titel: `Ersatz suchen ${n}`, frist_werktage: 2 }));
  await q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ('abwesenheit_ersatz', 'Ersatz finden (Bank)', $1::jsonb) on conflict (id) do update set schritte = excluded.schritte, archiviert_am = null", [J(schritte)]);
  await schalter({ [ZUSTAND]: "an" });
  await setzen(`plan:week:${WOCHE}`, woche());
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("le hachage du serveur est celui du poste", () => {
  it("n3_kurz_hash = kurzHash (assistenten.js) sur des chaînes de Schicht", async () => {
    for (const s of [`schicht:${WOCHE}|0|1`, "schicht:17.08-23.08.26|3|6", "", "a"]) {
      expect((await eins("select public.n3_kurz_hash($1) h", [s])).h, s).toBe(kurzHash(s));
    }
  });
});

describe("⓪ AUS — la Krankmeldung d'hier", () => {
  it("clé absente : l'absence est écrite, aucun fait « ausfall », aucune proposition", async () => {
    await ohne(CLE);
    await setzen("state:antraege", [krank()]);
    expect(JSON.parse((await eins("select value from public.app_state where key = 'state:antraege'")).value)[0].id).toBe("k-erf-1");
    expect(await fakten()).toEqual([]);
    expect(await vorschlaege()).toEqual([]);
    await setzen("state:antraege", []);
  });
});

describe("① AN — Krankmeldung ⇒ un Ausfall sans motif par Schicht, la chaîne de remplacement part", () => {
  it("création (« eingereicht ») : jours 1 et 3 (le 2 storniert, le 4 hors période), même id que le poste, « Ausfall · fehlt von–bis » seul", async () => {
    await schalter({ [CLE]: "an" });
    await setzen("state:antraege", [krank()]);
    const f = await fakten();
    expect(f.map((x) => x.id)).toEqual([`ereignis:ausfall:schicht:${REF(0, 1)}`, `ereignis:ausfall:schicht:${REF(0, 3)}`]);
    expect(f[0]).toMatchObject({ herkunft: "ausfall", objekt_art: "schicht", objekt_ref: REF(0, 1), frist: TAG(1), schwere: "rot", offen: true,
      titel: `Schicht ohne Besetzung · ${DE(TAG(1))}` });
    expect(f[0].daten).toEqual({ tag: TAG(1), handelt: "einsatzleiter", ziel: "plan", ursache: `Ausfall · fehlt ${DE(TAG(1))}–${DE(TAG(3))}` });
    expect(f[0].inhaber).toEqual(expect.arrayContaining(["chefin", "einsatzleiter"]));
    expect(await vorschlaege()).toEqual([1, 3].map((d) => ({ tun: "starten", ablauf_id: "abwesenheit_ersatz", nr: 1,
      anlass: `zwilling:ausfall:${REF(0, d)}`, quelle: "ereignis:zwilling:ausfall", stufe: 0 })).sort((a, b) => a.anlass.localeCompare(b.anlass)));
    const spur = await q("select art, ablauf_id from public.n3_ereignis_start where fakt_id like 'ereignis:ausfall:%'");
    expect(spur).toHaveLength(2);
    expect(spur.every((s) => s.art === "ausfall" && s.ablauf_id === "abwesenheit_ersatz")).toBe(true);
  });

  it("l'autre personne du Kasten (jour 1) n'est pas touchée : aucun fait de plus", async () => {
    expect((await fakten()).length).toBe(2);
  });
});

describe("② une seule fois", () => {
  it("réécriture, ajout d'une autre absence non accordée, accord de la même Krankmeldung : rien de plus", async () => {
    const vorher = J(await fakten());
    await setzen("state:antraege", [krank()]);
    await setzen("state:antraege", [krank(), { id: "u-erf-1", typ: "urlaub", name: "Lea Probe (erfunden)", maId: "erf-lea-02", von: TAG(1), bis: TAG(1), status: "eingereicht" }]);
    await setzen("state:antraege", [krank("genehmigt"), { id: "u-erf-1", typ: "urlaub", name: "Lea Probe (erfunden)", maId: "erf-lea-02", von: TAG(1), bis: TAG(1), status: "eingereicht" }]);
    expect(J(await fakten())).toBe(vorher);
    expect((await vorschlaege()).length).toBe(2);
  });

  it("Urlaub : seulement à l'accord — le même fait que pour une Krankmeldung (le type ne se déduit pas)", async () => {
    await setzen("state:antraege", [krank("genehmigt"), { id: "u-erf-1", typ: "urlaub", name: "Lea Probe (erfunden)", maId: "erf-lea-02", von: TAG(1), bis: TAG(1), status: "genehmigt" }]);
    const f = await fakten();
    expect(f.map((x) => x.id)).toEqual([`ereignis:ausfall:schicht:${REF(0, 1)}`, `ereignis:ausfall:schicht:${REF(0, 3)}`]);   // jour 1 : la même Schicht, UN fait
    expect(Object.keys(f[0].daten).sort()).toEqual(["handelt", "tag", "ursache", "ziel"]);
  });

  it("la période change (prolongée au jour 4) : le jour 4 s'ajoute, rien d'autre", async () => {
    await setzen("state:antraege", [krank("genehmigt", TAG(1), TAG(4))]);
    expect((await fakten()).map((x) => x.frist)).toEqual([TAG(1), TAG(3), TAG(4)]);
    expect((await vorschlaege()).length).toBe(3);
  });
});

describe("③ aucune chaîne « krank », aucun nom, aucun maId lisible", () => {
  it("les lignes écrites (file, trace, file du Netz) ne portent ni type, ni motif, ni nom, ni maId", async () => {
    const roh = J([await fakten(), await vorschlaege(), await q("select * from public.n3_ereignis_start")]);
    expect(roh).not.toMatch(VERBOTEN);
  });

  it("chaque profil (15 Dispo, Mitarbeiter, inactif, sans profil) : ce qu'il peut lire de la file et des démarrages", async () => {
    for (const k of SPALTEN.filter((s) => s !== "anon")) {
      for (const sql of ["select public.zwilling_fakten_lesen() r", "select public.n3_ereignis_starts_lesen() r"]) {
        const r = await als(k, sql);
        expect(J(r), `${k} · ${sql}`).not.toMatch(VERBOTEN);
      }
    }
    const gf = await als("chefin", "select public.zwilling_fakten_lesen() r");
    expect(J(gf)).toContain("Schicht ohne Besetzung");
    expect(J(gf)).toContain("Ausfall · fehlt ");
    // la ligne que la file peint (zustand.js#faktAlsEintrag) : « Schicht ohne Besetzung · … » / « Ausfall · fehlt … »
    const zeilen = gf.fakten.filter((f) => f.id.startsWith("ereignis:ausfall:")).map((f) => faktAlsEintrag(f, new Set(["plan"])));
    expect(zeilen.length).toBe(3);
    for (const z of zeilen) {
      expect(z.text).toMatch(/^Schicht ohne Besetzung · \d{2}\.\d{2}\.\d{4}$/);
      expect(z.ursache).toMatch(/^Ausfall · fehlt \d{2}\.\d{2}\.\d{4}–\d{2}\.\d{2}\.\d{4}$/);
      expect(J(z)).not.toMatch(VERBOTEN);
    }
  });
});

describe("④ la porte d'hier et les droits", () => {
  it("zwilling_ereignis_melden('krankmeldung') reste refusé (42501), pour la Geschäftsführung comme pour l'Einsatzleitung", async () => {
    for (const k of ["chefin", "einsatzleiter"]) {
      expect(await als(k, "select public.zwilling_ereignis_melden('krankmeldung', 'person', 'aaaa', 'frei', null) r")).toBe("42501");
    }
  });

  it("les deux fonctions neuves : aucun EXECUTE pour anon ni authenticated ; SECURITY DEFINER, search_path ''", async () => {
    for (const f of ["public.n3_kurz_hash(text)", "public.n3_abwesenheit_ausfall()"]) {
      const r = await eins(`select has_function_privilege('anon', $1, 'execute') a, has_function_privilege('authenticated', $1, 'execute') u,
        p.prosecdef d, p.proconfig::text c from pg_catalog.pg_proc p where p.oid = $1::regprocedure`, [f]);
      expect(r, f).toEqual({ a: false, u: false, d: true, c: '{"search_path=\\"\\""}' });
    }
  });
});

describe("⑤ jamais un frein à l'écriture", () => {
  it("une semaine illisible et une absence passée : l'absence est écrite, aucun fait de plus", async () => {
    await setzen("plan:week:KW-erfunden-kaputt", "{kaputt");
    const n = (await fakten()).length;
    await setzen("state:antraege", [krank("genehmigt", TAG(1), TAG(4)), { id: "k-erf-2", typ: "krank", name: NAME, maId: MAID, von: "2020-01-06", bis: "2020-01-08", status: "eingereicht" }]);
    expect(JSON.parse((await eins("select value from public.app_state where key = 'state:antraege'")).value)).toHaveLength(2);
    expect((await fakten()).length).toBe(n);
  });

  it("un magasin d'absences illisible : écrit tel quel, rien d'autre", async () => {
    const n = (await fakten()).length;
    await setzen("state:antraege", "{pas du json");
    expect((await eins("select value from public.app_state where key = 'state:antraege'")).value).toBe("{pas du json");
    expect((await fakten()).length).toBe(n);
  });
});

describe("⑦ t6 (Q7x) : un Mitarbeiter ne fait pas naître d'Ausfall sur les Schichten d'un collègue", () => {
  /** Le Mitarbeiter (compte « ma », maId anna-a) lit sa part et la renvoie par la vraie porte app_state_eigen_schreiben. */
  const maSchreibt = async (eintrag) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.ma.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q("select public.app_state_eigen_lesen('state:antraege') j"))[0].j;
      await q("select public.app_state_eigen_schreiben('state:antraege', $1, $2) j", [J([...JSON.parse(r.value), eintrag]), r.version]);
      await db.exec("commit");
      return "ok";
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  const W2 = "KW-erfunden-2";
  const T2 = (d) => plus(MONTAG, 7 + d);
  const da = async (id) => (await q("select count(*)::int n from public.app_state a, jsonb_array_elements(a.value::jsonb) e where a.key = 'state:antraege' and e ->> 'id' = $1", [id]))[0].n;

  it("maId = le sien, mitarbeiterId = un collègue : l'absence est écrite, AUCUN fait ; la même, honnête : le fait de SA Schicht seulement", async () => {
    await setzen("app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [{ id: "anna-a", name: "Anna Arndt", email: "ma@m2droits.test", tel: "1" }, { id: "bernd-b", name: "Bernd Baum", email: "ma2@m2droits.test", tel: "2" }] });
    const B = ZELLE("Bernd Baum", "bernd-b");
    await setzen(`plan:week:${W2}`, { tag: W2, monday: plus(MONTAG, 7), blocks: [{ t: Array.from({ length: 7 }, (_, d) => (d < 5 ? "Baustelle Süd (erfunden)" : "")), d: [],
      p: [[B, B, B, B, B, null, null], [null, ZELLE("Anna Arndt", "anna-a"), null, null, null, null, null]] }] });
    await setzen("state:antraege", []);
    const vorher = J(await fakten());
    const falsch = { id: "k-ma-1", typ: "krank", name: "Anna Arndt", maId: "anna-a", mitarbeiterId: "bernd-b", von: T2(0), bis: T2(4), status: "eingereicht" };
    expect(await maSchreibt(falsch)).toBe("ok");
    expect(await da("k-ma-1")).toBe(1);   // la porte l'a laissée passer : le témoin prouve quelque chose
    expect(J(await fakten())).toBe(vorher);   // aucun Ausfall sur les Schichten de bernd-b
    const ehrlich = { id: "k-ma-2", typ: "krank", name: "Anna Arndt", maId: "anna-a", von: T2(0), bis: T2(4), status: "eingereicht" };
    expect(await maSchreibt(ehrlich)).toBe("ok");
    const neu = (await fakten()).filter((f) => !vorher.includes(f.id));
    expect(neu.map((f) => f.objekt_ref)).toEqual([kurzHash(`schicht:${W2}|0|1`)]);   // sa Schicht du jour 1, rien d'autre
  });

  it("sans maId, mitarbeiterId = un collègue (la porte la laisse passer) : AUCUN fait — un Mitarbeiter n'identifie que lui-même", async () => {
    const vorher = J(await fakten());
    expect(await maSchreibt({ id: "k-ma-3", typ: "krank", name: "Anna Arndt", mitarbeiterId: "bernd-b", von: T2(0), bis: T2(4), status: "eingereicht" })).toBe("ok");
    expect(await da("k-ma-3")).toBe(1);
    expect(J(await fakten())).toBe(vorher);
  });

  it("un identifiant présent : le nom ne sert plus (une absence au nom d'un collègue avec un maId sans Schicht ne touche rien)", async () => {
    const vorher = J(await fakten());
    await setzen("state:antraege", [{ id: "k-n-1", typ: "krank", name: "Bernd Baum", maId: "erf-niemand", von: T2(0), bis: T2(4), status: "genehmigt" }]);
    expect(J(await fakten())).toBe(vorher);
  });
});

describe("⑥ l'inverse", () => {
  it("refusé (55000) sous la clé AN ; clé éteinte : joué, le déclencheur se tait, rien n'est effacé", async () => {
    await expect(db.exec(INV)).rejects.toMatchObject({ code: "55000" });
    const vorher = J(await fakten());
    await ohne(CLE);
    await db.exec(INV);
    await schalter({ [CLE]: "an" });
    await setzen("state:antraege", [{ id: "k-erf-3", typ: "krank", name: NAME, maId: MAID, von: TAG(0), bis: TAG(0), status: "eingereicht" }]);
    expect(J(await fakten())).toBe(vorher);
    expect((await eins("select count(*)::int n from pg_catalog.pg_trigger where tgname = 'trg_99n3_abwesenheit_ausfall'")).n).toBe(1);
    expect((await eins("select to_regprocedure('public.n3_kurz_hash(text)') is not null h")).h).toBe(true);
  });
});
