// ============================================================
//  FILEINDEX DISPO (13.11.2026, M1.ba-24, train 37) — migration 20261113432350 (numéro A.mig …4y2h, APRÈS 431440).
//  Interrupteur read_from["app_state.fileindex_dispo_eng"] = « ein » (AUS par défaut).
//  Monde = toutes les migrations + seed + droits de PRODUCTION, 15 profils Dispo + 1 MA (droits-fuites/_basis.js),
//  comparé à un monde SANS la migration (= ee18deeb2c + 431440).
//   ① AUS = aujourd'hui : pour les 16 profils, la ligne lue, l'écriture directe et la part MA sont les MÊMES que sans
//      la migration ; seule différence déclarée : app_state_eigen_lesen appelé par une session Dispo rend la ligne
//      ENTIÈRE (sans la migration : null) — rien de plus que la ligne qu'elle lit déjà ;
//   ② EIN : aucune session Dispo ne lit la ligne entière ; sa part = exactement les ids dont elle lit file:<id> ;
//      au moins un profil perd un id (la fuite d'aujourd'hui) ; le MA ne change pas ;
//   ③ EIN, écriture par la différence : ajout et retrait d'un id VU ; un id caché n'est ni vu ni retiré ; mêmes
//      écrivains qu'en AUS (sans droit : 42501, ligne intacte) ;
//   ④ EIN + WAISE (431440) EIN : l'orphelin sort de l'index des profils qui ne le lisent plus ;
//   ⑤ anon et authenticated → 42501 sur les 3 fonctions neuves (appel réel) ;
//   ⑥ greffes : marque unique, migration rejouée = mêmes corps ; garde : sans 431440 → rien greffé ; md5 d'avant ;
//   ⑦ ETAT-CIBLE ; ⑧ coût (600 ids).
//  Rouge : FDI_ROT=1 → le monde « mit » est construit SANS la migration : ② et ③ tombent (fuite d'aujourd'hui).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { basisAufbauen, als, code, DROLES, KONTEN } from "../droits-fuites/_basis.js";

export const MIG = "20261113432770_app_state_fileindex_dispo_eng.sql";
const WAISE = "20261113432750_app_state_datei_waise_marke.sql";
const G10KV = "20261122110000_g10_eventlog_kv_maske.sql";   // greffe app_state_lesbar après 432350 : hors du monde « ohne »
const MIG_SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
const ROT = process.env.FDI_ROT === "1";
const ALLE = [...DROLES, "ma"];
const KEY = "state:fileindex";
const id = (n, p) => `${p}-22222222-aaaa-4bbb-8ccc-${String(n).padStart(12, "0")}`;
const F = {
  ln: id(1, "lnref"), fotos: id(2, "bfoto"), krank: id(3, "au"), waise: id(4, "waise"), ma: id(5, "maeigen"),
  doku: id(6, "doku"), lohn: id(9, "lohnzettel"), med: id(10, "medizin"),
};
const TOT = id(7, "tot");                 // ligne morte : pas de file:*
const OBJ = id(8, "objekt");              // entrée objet {id, name}
const blob = JSON.stringify({ name: "x.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,RVJGVU5ERU4=" });
const INDEX = [F.ln, F.fotos, F.krank, F.waise, F.ma, F.doku, F.lohn, F.med, TOT, { id: OBJ, name: "plan.pdf" }];

async function saeen(db) {
  const q = (s, p) => db.query(s, p);
  const setState = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  for (const v of [...Object.values(F), OBJ]) await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing", ["file:" + v, blob]);
  await q("update public.app_state set updated_at = now() - interval '3 days' where key like 'file:%'");
  await q("insert into public.app_state_ma_dateiautor (key, profil) values ($1, $2), ($3, $4) on conflict (key) do nothing",
    ["file:" + F.waise, KONTEN.lnb.sub, "file:" + F.ma, KONTEN.ma.sub]);
  await setState("state:ln", [{ id: "ln-1", dateiId: F.ln }]);
  await setState("state:baustellenfotos", { "bs-1": [{ id: "p-1", fileId: F.fotos }, { id: "p-2", fileId: OBJ }] });
  await setState("state:dokumente", [{ id: "d-1", dateiId: F.doku }]);
  await setState("state:antraege", [{ id: "a-1", typ: "krank", maId: "anna-a", fileId: F.krank, von: "2026-11-02", bis: "2026-11-03" }]);
  await setState("state:lohn", [{ id: "l-1", maId: "bob-b", fileId: F.lohn }]);                       // fiche de paie (#lohndateien)
  await setState("state:personalakte", { dokumente: { "doc-1": { dateiId: F.med } } });                  // pièce médicale (#gesundheitsdateien)
  await setState("state:verwaltung", { maDokumente: [{ id: "doc-1", typId: "t-med", mitarbeiterId: "bob-b" }],
    dokumentTypen: [{ id: "t-med", name: "G25", kategorie: "medizinisch" }] });
  await setState(KEY, INDEX);
}
const schalter = (db, cle, an) => db.query(an
  ? "update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, 'ein') where key = 'read_from'"
  : "update public.app_config set value = value - $1::text where key = 'read_from'", [cle]);
const FDI = "app_state.fileindex_dispo_eng";
const voll = async (db) => JSON.parse((await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
const idVon = (e) => (e && typeof e === "object" ? e.id : e);

async function zeile(db, r) {   // ce que la session lit par REST
  const res = await als(db, r, () => db.query("select value from public.app_state where key = $1", [KEY]));
  return res.rows.length ? JSON.parse(res.rows[0].value) : null;
}
async function teil(db, r) {    // ce que rend la part (app_state_eigen_lesen)
  const res = await als(db, r, () => db.query("select public.app_state_eigen_lesen($1) r", [KEY]));
  const v = res.rows[0].r;
  return v == null ? null : (v.value == null ? { leer: true } : JSON.parse(v.value));
}
async function lesbareIds(db, r) {   // les ids dont la session lit file:<id> (app_state_lesbar, comme la RLS)
  const ids = INDEX.map(idVon);
  const res = await als(db, r, () => db.query("select x from unnest($1::text[]) x where public.app_state_lesbar('file:' || x)", [ids]));
  return res.rows.map((x) => x.x);
}
const zurueck = (db) => db.query("update public.app_state set value = $1, version = 1 where key = $2", [JSON.stringify(INDEX), KEY]);
async function direktSchreiben(db, r, wert) {   // l'écriture REST d'aujourd'hui (upsert de la ligne), puis l'index d'origine remis
  const c = await code(als(db, r, () => db.query(
    "insert into public.app_state (key, value, version) values ($1, $2, 2) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1",
    [KEY, JSON.stringify(wert)])));
  const nachher = await voll(db);
  await zurueck(db);
  return { c, geaendert: JSON.stringify(nachher) !== JSON.stringify(INDEX) };
}
async function eigenSchreiben(db, r, wert) {
  const c = await code(als(db, r, () => db.query("select public.app_state_eigen_schreiben($1, $2, null) r", [KEY, JSON.stringify(wert)])));
  const nachher = await voll(db);
  await zurueck(db);
  return { c, nachher };
}
const def = async (db, f) => (await db.query(`select pg_get_functiondef('public.${f}'::regprocedure) d`)).rows[0].d;
const md5src = async (db, f) => (await db.query(`select md5(prosrc) m from pg_proc where oid = 'public.${f}'::regprocedure`)).rows[0].m;

let mit, ohne;
const AUS = { mit: {}, ohne: {} };
beforeAll(async () => {
  // 22.11.2026 (G10-KV, M8) : 20261122110000 greffe app_state_lesbar APRÈS 432350 (comme en Production) ; le monde « ohne »
  // (= avant 432350) ne la joue pas non plus — sinon ⑥ mesurerait un corps qui n'a jamais précédé 432350. Clé AUS : ① inchangé.
  [mit, ohne] = await Promise.all([basisAufbauen(ROT ? { ohne: [MIG] } : {}), basisAufbauen({ ohne: [MIG, G10KV] })]);
  for (const db of [mit, ohne]) {
    await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
    await saeen(db);
  }
  for (const [w, db] of [["mit", mit], ["ohne", ohne]]) {
    for (const r of ALLE) {
      AUS[w][r] = {
        zeile: await zeile(db, r), teil: await teil(db, r),
        direkt: await direktSchreiben(db, r, [...INDEX, "neu-aus"]),
        eigen: (await eigenSchreiben(db, r, [...INDEX, "neu-aus"])).c,
        schreibbar: (await als(db, r, () => db.query("select public.app_state_schreibbar($1) s", [KEY]))).rows[0].s,
      };
    }
  }
}, 600000);

describe("FILEINDEX-DISPO ① AUS = aujourd'hui", () => {
  it("la ligne lue et l'écriture directe : les mêmes que sans la migration, pour les 16 profils", () => {
    for (const r of ALLE) {
      expect.soft(AUS.mit[r].zeile, r).toEqual(AUS.ohne[r].zeile);
      expect.soft(AUS.mit[r].direkt, r).toEqual(AUS.ohne[r].direkt);
      expect.soft(AUS.mit[r].schreibbar, r).toBe(AUS.ohne[r].schreibbar);
    }
    for (const r of DROLES) expect.soft(AUS.ohne[r].zeile, r).toEqual(INDEX);   // aujourd'hui : les 15 lisent tout
  });
  it("la part MA : la même ; app_state_eigen_schreiben : le même code pour les 16", () => {
    expect(AUS.mit.ma.teil).toEqual(AUS.ohne.ma.teil);
    for (const r of ALLE) expect.soft(AUS.mit[r].eigen, r).toBe(AUS.ohne[r].eigen);
  });
  it("différence DÉCLARÉE : un appel direct de la part par une session Dispo rend la ligne entière (sans : null)", () => {
    if (ROT) return;
    for (const r of DROLES) {
      expect.soft(AUS.ohne[r].teil, r).toBeNull();
      expect.soft(AUS.mit[r].teil, r).toEqual(AUS.mit[r].zeile);
    }
  });
});

describe("FILEINDEX-DISPO ② EIN : chaque Dispo ne reçoit que les ids qu'il peut lire", () => {
  const EIN = {};
  beforeAll(async () => {
    await schalter(mit, FDI, true);
    for (const r of ALLE) EIN[r] = { zeile: await zeile(mit, r), teil: await teil(mit, r), lesbar: await lesbareIds(mit, r) };
  }, 600000);
  it("aucune session Dispo ne lit la ligne entière", () => {
    for (const r of DROLES) expect.soft(EIN[r].zeile, r).toBeNull();
  });
  it("le droit d'écrire (app_state_schreibbar) reste celui d'aujourd'hui, pour les 16", async () => {
    for (const r of ALLE) {
      const s = (await als(mit, r, () => mit.query("select public.app_state_schreibbar($1) s", [KEY]))).rows[0].s;
      expect.soft(s, r).toBe(AUS.ohne[r].schreibbar);
    }
  });
  it("sa part = exactement les entrées dont elle lit file:<id>, dans l'ordre, sous leur forme", () => {
    for (const r of DROLES) {
      const attendu = INDEX.filter((e) => EIN[r].lesbar.includes(idVon(e)));
      expect.soft(EIN[r].teil, r).toEqual(attendu);
    }
  });
  it("la fuite d'aujourd'hui existe dans ce monde : au moins un profil Dispo perd un id", () => {
    const perdent = DROLES.filter((r) => EIN[r].lesbar.length < INDEX.length);
    expect(perdent.length).toBeGreaterThan(0);
    expect(DROLES.filter((r) => !EIN[r].lesbar.includes(F.krank)).length).toBeGreaterThan(0);   // AU d'une Krankmeldung
    expect(DROLES.filter((r) => !EIN[r].lesbar.includes(F.lohn)).length).toBeGreaterThan(0);    // fiche de paie
    expect(DROLES.filter((r) => !EIN[r].lesbar.includes(F.med)).length).toBeGreaterThan(0);     // pièce médicale
  });
  it("le MA ne change pas (sa part A10, sa ligne cachée)", () => {
    expect(EIN.ma.teil).toEqual(AUS.ohne.ma.teil);
    expect(EIN.ma.zeile).toEqual(AUS.ohne.ma.zeile);
  });
  it("qui perd quoi (journal du banc, pour la fiche)", () => {
    const rows = DROLES.map((r) => `${r}: ${INDEX.length - EIN[r].teil.length} perdu(s) [${INDEX.map(idVon).filter((x) => !EIN[r].lesbar.includes(x)).map((x) => x.split("-")[0]).join(", ")}]`);
    if (process.env.FDI_TABELLE) fs.writeFileSync(process.env.FDI_TABELLE, rows.join("\n") + "\n");
    expect(rows.length).toBe(15);
  });

  describe("③ écriture par la différence", () => {
    it("un id neuf s'ajoute, les ids cachés restent, mêmes écrivains qu'en AUS", async () => {
      const auteurs = { aus: DROLES.filter((r) => AUS.ohne[r].direkt.c === "ok" && AUS.ohne[r].direkt.geaendert), ein: [] };
      for (const r of DROLES) {
        const vu = EIN[r].teil;
        const { c, nachher } = await eigenSchreiben(mit, r, [...vu, "neu-ein"]);
        if (c === "ok") {
          auteurs.ein.push(r);
          expect.soft(nachher, r).toEqual([...INDEX, "neu-ein"]);   // rien de caché ne tombe
        } else {
          expect.soft(c, r).toBe("42501");
          expect.soft(nachher, r).toEqual(INDEX);
        }
      }
      expect(auteurs.ein.sort()).toEqual(auteurs.aus.sort());
      expect(auteurs.ein.length).toBeGreaterThan(0);
    });
    it("retirer un id VU le retire ; un id caché ne peut pas être retiré (jamais vu → gardé)", async () => {
      let geprueft = 0;
      for (const r of DROLES) {
        const vu = EIN[r].teil;
        if (!vu.length || vu.length === INDEX.length) continue;
        const weg = vu[0];
        const { c, nachher } = await eigenSchreiben(mit, r, vu.slice(1));
        if (c !== "ok") continue;
        geprueft++;
        expect.soft(nachher, r).toEqual(INDEX.filter((e) => idVon(e) !== idVon(weg)));
        const verborgen = INDEX.filter((e) => !EIN[r].lesbar.includes(idVon(e)));
        for (const e of verborgen) expect.soft(nachher.map(idVon), r).toContain(idVon(e));
      }
      expect(geprueft).toBeGreaterThan(0);
    });
    it("l'écriture directe d'une session Dispo n'atteint plus la ligne (elle passe par la part)", async () => {
      for (const r of DROLES) {
        const { geaendert } = await direktSchreiben(mit, r, ["ecrase"]);
        expect.soft(geaendert, r).toBe(false);
      }
    });
  });

  describe("④ avec WAISE (431440) EIN", () => {
    it("l'orphelin marqué sort de l'index de qui ne le lit plus ; l'auteur et Admin/GF le gardent", async () => {
      if (ROT) return;
      await mit.query("select public.app_state_datei_waisen_berechnen()");
      await schalter(mit, "app_state.datei_waise_eng", true);
      try {
        const marque = (await mit.query("select waise from public.app_state_datei_waise where key = $1", ["file:" + F.waise])).rows[0]?.waise;
        expect(marque).toBe(true);
        for (const r of DROLES) {
          const t = (await teil(mit, r)).map(idVon);
          const l = await lesbareIds(mit, r);
          expect.soft(t.includes(F.waise), r).toBe(l.includes(F.waise));
        }
        expect((await teil(mit, "lnb")).map(idVon)).toContain(F.waise);     // l'auteur
        expect((await teil(mit, "master")).map(idVon)).toContain(F.waise);  // sonder.vollzugriff
        expect((await teil(mit, "unterkunft")).map(idVon)).not.toContain(F.waise);
      } finally { await schalter(mit, "app_state.datei_waise_eng", false); }
    });
  });

  it("retour (AUS) : la ligne revient entière aux 15", async () => {
    await schalter(mit, FDI, false);
    for (const r of DROLES) expect.soft(await zeile(mit, r), r).toEqual(INDEX);
  });
});

describe("FILEINDEX-DISPO ⑤ droits des fonctions neuves", () => {
  const FN = ["app_state_fileindex_dispo_an()", "app_state_fileindex_dispo_urteil('state:fileindex')",
    "app_state_fileindex_dispo_schreib_urteil('state:fileindex')", "app_state_fileindex_dispo_sicht('state:fileindex', '[]'::jsonb)"];
  it("anon → 42501 (appel réel)", async () => {
    if (ROT) return;
    for (const f of FN) {
      await mit.exec("set role anon");
      try { expect.soft(await code(mit.query(`select public.${f}`)), f).toBe("42501"); } finally { await mit.exec("reset role"); }
    }
  });
  it("authenticated (session Dispo) → 42501 (appel réel)", async () => {
    if (ROT) return;
    for (const f of FN) expect.soft(await code(als(mit, "lnb", () => mit.query(`select public.${f}`))), f).toBe("42501");
  });
});

describe("FILEINDEX-DISPO ⑥ greffes et garde", () => {
  it("marque unique dans app_state_lesbar, app_state_ma_projektion et app_state_schreibbar ; aucun \\r", async () => {
    if (ROT) return;
    const l = await def(mit, "app_state_lesbar(text)");
    const p = await def(mit, "app_state_ma_projektion(text,text,jsonb)");
    const w = await def(mit, "app_state_schreibbar(text)");
    expect(l.split("/* 20261113432350 */").length - 1).toBe(1);
    expect(p.split("20261113432350").length - 1).toBe(1);
    expect(w.split("/* 20261113432350 */").length - 1).toBe(1);
    expect(l.includes("\r") || p.includes("\r") || w.includes("\r")).toBe(false);
    expect(l.indexOf("/* WAISE 13.11 */")).toBeLessThan(l.indexOf("/* 20261113432350 */"));   // après 431440
    expect(l.indexOf("/* 20261113432350 */")).toBeLessThan(l.indexOf("/* 20261111429500 AUS-06 */"));
  });
  it("le corps de app_state_lesbar AVANT la migration est celui qu'A.mig attend (après 431440)", async () => {
    expect(await md5src(ohne, "app_state_lesbar(text)")).toBe("4da4a53efbac1b38b5efa89357b648a8");
  });
  it("rejouée : mêmes corps, même spec", async () => {
    if (ROT) return;
    const avant = [await md5src(mit, "app_state_lesbar(text)"), await md5src(mit, "app_state_ma_projektion(text,text,jsonb)"), await md5src(mit, "app_state_schreibbar(text)"),
      JSON.stringify((await mit.query("select spec from public.app_state_eigen_spec where grundschluessel = $1", [KEY])).rows[0].spec)];
    await mit.exec(MIG_SQL);
    const apres = [await md5src(mit, "app_state_lesbar(text)"), await md5src(mit, "app_state_ma_projektion(text,text,jsonb)"), await md5src(mit, "app_state_schreibbar(text)"),
      JSON.stringify((await mit.query("select spec from public.app_state_eigen_spec where grundschluessel = $1", [KEY])).rows[0].spec)];
    expect(apres).toEqual(avant);
  });
  it("sans 431440 : NOTICE, rien greffé, spec inchangée (monde de banc partiel, comme AUS-06 et A2')", async () => {
    const db = await basisAufbauen({ ohne: [WAISE, MIG] });
    const corps = async () => [await md5src(db, "app_state_lesbar(text)"), await md5src(db, "app_state_ma_projektion(text,text,jsonb)"),
      await md5src(db, "app_state_schreibbar(text)"),
      JSON.stringify((await db.query("select spec from public.app_state_eigen_spec where grundschluessel = $1", [KEY])).rows[0].spec)];
    const avant = await corps();
    expect(await code(db.exec(MIG_SQL))).toBe("ok");
    expect(await corps()).toEqual(avant);
  }, 600000);
});

describe("FILEINDEX-DISPO ⑦ ETAT-CIBLE", () => {
  // « prod » = constat de la carte prod réelle (ETAT-CIBLE régénéré 24.11) : allumée par la pose groupée V5.g du 16.11 (bus f45eb57f3b, travail/M4/pose/logs/V5/prod-apres-M6.json). « staging » = monde neuf (banc t12) : AUS.
  it("l'interrupteur est déclaré : \"ein\" en prod (constat, V5.g), AUS au staging (monde neuf)", () => {
    const j = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/schalter/ETAT-CIBLE.json"), "utf8"));
    const liste = Array.isArray(j) ? j : Object.values(j).find(Array.isArray);
    const e = liste.find((x) => x.cle === FDI);
    expect(e).toBeTruthy();
    expect(e).toMatchObject({ quelle: "read_from", prod: "ein", staging: null, valeur_ein: "ein", migration: MIG });
    expect(fs.existsSync(path.join(process.cwd(), e.fiche))).toBe(true);
  });
});

describe("FILEINDEX-DISPO ⑧ coût", () => {
  it("600 ids : la part d'une session Dispo se calcule en moins de 5 s", async () => {
    if (ROT) return;
    const ids = Array.from({ length: 600 }, (_, i) => id(1000 + i, "k"));
    await mit.query("insert into public.app_state (key, value, version) select 'file:' || x, $2, 1 from unnest($1::text[]) x on conflict (key) do nothing", [ids, blob]);
    await mit.query("update public.app_state set value = $1 where key = $2", [JSON.stringify([...INDEX, ...ids]), KEY]);
    await schalter(mit, FDI, true);
    try {
      const t0 = performance.now();
      const t = await teil(mit, "unterkunft");
      const ms = performance.now() - t0;
      console.log(`FILEINDEX-DISPO coût : ${INDEX.length + ids.length} entrées, part de unterkunft = ${t.length}, ${ms.toFixed(0)} ms`);
      expect(t.length).toBeGreaterThan(0);
      expect(ms).toBeLessThan(5000);
    } finally {
      await schalter(mit, FDI, false);
      await mit.query("update public.app_state set value = $1 where key = $2", [JSON.stringify(INDEX), KEY]);
    }
  }, 600000);
});
