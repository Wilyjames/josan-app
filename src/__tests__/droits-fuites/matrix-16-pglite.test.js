// ============================================================
//  DROITS-FUITES (06.11.2026) — LA MATRICE 16 RÔLES × OBJETS TOUCHÉS, AVANT / APRÈS.
//  Deux bases du même décor (_basis.js : toutes les migrations, droits de
//  PRODUCTION, interrupteurs de prod) : « vorher » sans les migrations du lot,
//  « nachher » avec. Pour chaque rôle :
//    · les sept clés de B1 : app_state_lesbar, la ligne par la REST, la part ;
//    · ma_dokumente_meta (pièce médicale / ordinaire), team_kontakte,
//      dokumente_vor_ganzer_geste, glocke_zurueckziehen sur une cloche du bureau ;
//    · B2 : state:verwaltung — la ligne REST, la pièce médicale (REST ou part),
//      la pièce ordinaire, les congés et les coûts (ce que le profil lit, par
//      l'une ou l'autre voie).
//  Ce qui doit tenir : aucune lecture d'un profil Dispo ne change sur les sept
//  clés ; la MA perd la ligne entière et garde sa part ; les vues ne retirent
//  que ce que la décision retire.
//  DF_BERICHT=<fichier.json> écrit la matrice.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { basisAufbauen, als, code, KONTEN, DF_OHNE } from "./_basis.js";

const BERICHT = process.env.DF_BERICHT || "";
const B1 = ["state:ist", "state:conf", "state:conf2", "state:verf", "state:wa", "state:qualis", "state:durchfuehrung"];
const WERTE = {
  "state:ist": { KW45_0_1_0: { von: "07:00" }, KW45_1_1_0: { von: "06:00" } },
  "state:conf": { "KW45_anna arndt": "x", "KW45_carl cohn": "y" },
  "state:conf2": { "KW45_anna arndt": { schichten: {} }, "KW45_carl cohn": { schichten: {} } },
  "state:verf": { "anna-a": {}, "carl-c": {} },
  "state:wa": { "KW45_anna arndt": "x", "KW45_carl cohn": "y" },
  "state:qualis": [{ id: "q1", maId: "anna-a" }, { id: "q2", maId: "carl-c" }],
  "state:durchfuehrung": { "KW45_anna arndt": { schichten: {} }, "KW45_carl cohn": { schichten: {} } },
};
const T = { med: "c0000000-0000-4000-8000-0000000000e1", frei: "c0000000-0000-4000-8000-0000000000e2" };
const D = { med: "d0000000-0000-4000-8000-0000000000f1", frei: "d0000000-0000-4000-8000-0000000000f2" };
const M = { anna: "a0000000-0000-4000-8000-000000000001", bert: "a0000000-0000-4000-8000-000000000002", dora: "a0000000-0000-4000-8000-000000000004" };

const DBS = {}; const MX = {};

async function saeen(db) {
  const q = (t, p) => db.query(t, p);
  await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "Anna Arndt", email: "ma@df.test" }, { id: "carl-c", name: "Carl Cohn" }] })]);
  for (const [k, v] of Object.entries(WERTE)) await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  await db.exec("set session_replication_role = replica");
  for (const [n, id] of Object.entries(M)) await q("insert into public.mitarbeiter (id, name) values ($1, $2)", [id, n]);
  await q("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [M.anna, KONTEN.ma.sub]);
  const s = async (tage) => (await q("insert into public.schichten (baustelle_id, datum) values ('b0000000-0000-4000-8000-00000000000a', (now() at time zone 'Europe/Berlin')::date + $1::int) returning id", [tage])).rows[0].id;
  const heute = await s(0); const alt = await s(-40);
  await q("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $3), ($1, $4), ($2, $3), ($2, $5)", [heute, alt, M.anna, M.bert, M.dora]);
  await q("insert into public.dokument_typen (id, name, kategorie) values ($1, 'G25', 'medizinisch'), ($2, 'Erste Hilfe', 'sonstiges')", [T.med, T.frei]);
  await q("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am) values ($1, $3, $4, current_date + 90), ($2, $3, $5, current_date + 90)", [D.med, D.frei, M.anna, T.med, T.frei]);
  await q("insert into public.app_state (key, value, version) values ('state:dokumente', '[]', 1) on conflict (key) do nothing");
  await q("insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({
    dokumentTypen: [{ id: "vt-med", name: "G25", kategorie: "medizinisch", pflicht: true }, { id: "vt-frei", name: "SiPo", kategorie: "schein" }],
    maDokumente: [{ id: "vd-med", mitarbeiterId: "anna-a", typId: "vt-med", ablaufAm: "2027-01-01" }, { id: "vd-frei", mitarbeiterId: "anna-a", typId: "vt-frei" }],
    urlaubKonto: { "anna-a": { anspruch: 30 } }, kostenPositionen: [{ id: "vk" }] })]);
  await db.exec("set session_replication_role = origin");
}

async function messen(db) {
  const q = async (t, p) => (await db.query(t, p)).rows;
  const out = {};
  for (const name of Object.keys(KONTEN)) {
    out[name] = await als(db, name, async () => {
      const o = {};
      for (const k of B1) {
        const lesbar = (await q("select public.app_state_lesbar($1) l", [k]))[0].l;
        const rest = (await q("select count(*)::int n from public.app_state where key = $1", [k]))[0].n;
        const teil = (await q("select public.app_state_eigen_lesen($1) r", [k]))[0].r;
        o[k] = `${lesbar ? "L" : "–"}${rest ? "R" : "–"}${teil ? "e" : "–"}`;
      }
      o.meta_med = (await q("select count(*)::int n from public.ma_dokumente_meta where id = $1", [D.med]))[0].n;
      o.meta_frei = (await q("select count(*)::int n from public.ma_dokumente_meta where id = $1", [D.frei]))[0].n;
      o.team = (await q("select count(*)::int n from public.team_kontakte"))[0].n;
      o.geste = await code(db.query("select public.dokumente_vor_ganzer_geste('state:dokumente', 1)"));
      const vwRest = (await q("select value from public.app_state where key = 'state:verwaltung'")).map((x) => x.value).join("");
      const vwTeil = ((await q("select public.app_state_eigen_lesen('state:verwaltung') r"))[0].r || {}).value || "";
      const vw = vwRest || vwTeil;
      o.vw = { rest: vwRest ? "R" : "–", med: vw.includes("vd-med") ? 1 : 0, frei: vw.includes("vd-frei") ? 1 : 0,
        urlaub: vw.includes("urlaubKonto") ? 1 : 0, kosten: vw.includes("kostenPositionen") ? 1 : 0 };
      o.rechte = (await q("select public.authorize('dokumente.medizinisch.select') m, public.authorize('mitarbeiter.select') s, public.authorize('dokumente.meta.select') d"))[0];
      return o;
    });
  }
  return out;
}

beforeAll(async () => {
  DBS.vorher = await basisAufbauen({ ohne: DF_OHNE });
  DBS.nachher = await basisAufbauen();
  for (const w of ["vorher", "nachher"]) { await saeen(DBS[w]); MX[w] = await messen(DBS[w]); }
  if (BERICHT) fs.writeFileSync(BERICHT, JSON.stringify(MX, null, 1));
}, 1800000);
afterAll(async () => { for (const d of Object.values(DBS)) await d.close(); });

const DISPO = Object.keys(KONTEN).filter((n) => n !== "ma");

describe("Matrice 16 rôles · les sept clés de B1", () => {
  it("chaque profil Dispo : lesbar, la ligne REST et la part — identiques avant / après (aucune lecture perdue)", () => {
    for (const n of DISPO) for (const k of B1) expect(MX.nachher[n][k], `${n} ${k}`).toBe(MX.vorher[n][k]);
  });
  it("la MA : avant la ligne entière (la fuite) ; après, sa part seulement", () => {
    for (const k of B1) {
      expect(MX.vorher.ma[k], `vorher ${k}`).toMatch(/^LR/);
      expect(MX.nachher.ma[k], `nachher ${k}`).toBe("––e");
    }
  });
});

describe("Matrice 16 rôles · B2, state:verwaltung", () => {
  it("la pièce médicale : seulement avec dokumente.medizinisch.select (ligne entière) ; plus aucun autre profil", () => {
    for (const n of Object.keys(KONTEN)) {
      if (n === "ma") continue;
      expect(MX.nachher[n].vw.med, n).toBe(MX.nachher[n].rechte.m ? 1 : 0);
      expect(MX.nachher[n].vw.rest, n).toBe(MX.nachher[n].rechte.m ? "R" : "–");
    }
  });
  it("aucune lecture légitime perdue : pièce ordinaire, congés, coûts — ce que chaque profil lisait, il le lit", () => {
    for (const n of Object.keys(KONTEN)) for (const k of ["frei", "urlaub", "kosten"]) {
      expect(MX.nachher[n].vw[k], `${n} ${k}`).toBe(MX.vorher[n].vw[k]);
    }
  });
  it("la MA lit toujours sa propre pièce (la part « ma », inchangée)", () => {
    expect(MX.nachher.ma.vw.med).toBe(MX.vorher.ma.vw.med);
  });
});

describe("Matrice 16 rôles · vues et portes", () => {
  it("ma_dokumente_meta : seule la pièce médicale sans dokumente.medizinisch.select disparaît", () => {
    for (const n of Object.keys(KONTEN)) {
      expect(MX.nachher[n].meta_frei, n).toBe(MX.vorher[n].meta_frei);
      expect(MX.nachher[n].meta_med, n).toBe(MX.nachher[n].rechte.m ? MX.vorher[n].meta_med : 0);
    }
  });
  it("team_kontakte : les rôles de bureau inchangés ; la MA sans le collègue d'il y a 40 jours", () => {
    for (const n of DISPO) expect(MX.nachher[n].team, n).toBe(MX.vorher[n].team);
    expect(MX.vorher.ma.team).toBe(3);
    expect(MX.nachher.ma.team).toBe(2);
  });
  it("dokumente_vor_ganzer_geste : inchangée pour qui écrit la clé ; 42501 pour la MA", () => {
    for (const n of DISPO) expect(MX.nachher[n].geste, n).toBe(MX.vorher[n].geste);
    expect(MX.nachher.ma.geste).toBe("42501");
  });
});
