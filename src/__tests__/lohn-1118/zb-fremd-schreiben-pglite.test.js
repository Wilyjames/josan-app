// ============================================================
//  LOHN 18.11.2026 — HOTFIX M6 (constat M3.paie dfga) : sur l'entrée de state:zeitbefunde d'un COLLÈGUE, le compte
//  Mitarbeiter n'écrit que la Meldung (ts, quellen.praesenz) — ni person.name, ni person.maId, ni ort, ni la clé.
//  Migration NEUVE 20261118150400, clé lohn:zb_fremd_schreiben_1118 (AUS par défaut).
//  Deux mondes : SANS 150400 (= aujourd'hui) et AVEC. Vraie session MA (« ma » = Anna Arndt), écriture par
//  app_state_eigen_schreiben, sous la vue Sakra AUS et AN (150000). Personnes et contenus INVENTÉS.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { basisAufbauen, als, code, KONTEN } from "../droits-fuites/_basis.js";
import { emptyBlock, packWeek } from "../../lib/woche.js";
import { zusatzBasis } from "../../modules/zeitbefund/repository.js";
import { zusatzOhneSid, eKey } from "../../modules/zeitbefund/adapter.js";

const MIG = "20261118150400_lohn_zb_fremd_schreiben.sql";
const SCHALTER = "lohn:zb_fremd_schreiben_1118";
const SAKRA = "lohn:sakra_zeitbefunde_server_1118";
const KEY = "state:zeitbefunde";
const TAG = "16.11-22.11.26";
const ICH = "Anna Arndt", TEAM = "Bert Beispiel", FREMD = "Dora Dorn";
const ORT = (bi, pi) => ({ weekTag: TAG, bi, d: 0, pi });
const korr = (id) => ({ id, art: "abrechnung", feld: "abrechnung", text: "Abrechnung", akteur: "Lohnbuero", minuten: 465, vorschlagMinuten: 480, abweichungMinuten: -15 });
const eintrag = (sid, name, bi, pi) => ({ sid, tag: "2026-11-16", person: { name, maId: null }, ort: ORT(bi, pi),
  quellen: { praesenz: { kanal: "einsatzleiter", wer: "EL", wann: "2026-11-16T08:00:00Z" } }, korrekturen: [korr(`k-${sid || "t"}-${pi}`)], klaerungRef: null, ts: "2026-11-16T08:00:00Z" });
const S1 = `s:s1|p:${ICH}`, S2 = `s:s2|p:${TEAM}`, T2 = `t:2026-11-16|p:${TEAM}`, T2_ICH = `t:2026-11-16|p:${ICH}`;
const WERT = {
  [S1]: eintrag("s1", ICH, 0, 0),            // la sienne
  [S2]: eintrag("s2", TEAM, 0, 1),           // son équipe (même Block-Tag)
  [T2]: eintrag(null, TEAM, 0, 1),           // son équipe, Einsatz SANS sid (repli nom + jour + case)
  [`s:s4|p:${FREMD}`]: eintrag("s4", FREMD, 1, 0),
};
function woche() {
  const b0 = emptyBlock(), b1 = emptyBlock();
  b0.titles[0] = "BANK-TEAM"; b1.titles[0] = "BANK-ANDERE";
  b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-15:00" }; b1.days[0] = { ...b1.days[0], uhrzeit: "07:00-15:00" };
  const zeile = (n, f = "100 SI") => ({ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { funktion: f, gemeldet: n, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  b0.pers = [zeile(ICH, "150 SAKRA"), zeile(TEAM)];   // le MA est le Sakra de la Schicht (il saisit l'Ist de son équipe)
  b1.pers = [zeile(FREMD)];
  return { tag: TAG, monday: new Date(2026, 10, 16).toISOString(), blocks: [b0, b1] };
}
async function decor(db) {
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + TAG, JSON.stringify(packWeek(woche()))]);
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, JSON.stringify(WERT)]);
  const sd = (await db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0];
  const S = sd ? JSON.parse(sd.value) : {};
  S.mitarbeiter = [...(Array.isArray(S.mitarbeiter) ? S.mitarbeiter : []).filter((m) => m && m.id !== KONTEN.ma.maId), { id: KONTEN.ma.maId, name: ICH }];
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(S)]);
}
const setzen = (db, schl, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${schl}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${schl}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${schl}' where key = 'read_from'`);
const gespeichert = async (db) => JSON.parse((await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);

//  Le geste de la Meldung (zeitbefund/repository.js melden → zusatzSchreiben + leeresZusatz) sur la valeur LUE
const leeresZusatz = (alt) => ({ sid: alt.sid || null, tag: alt.tag || null,
  person: { name: String(alt.person?.name || "").replace(/\s+/g, " ").trim(), maId: alt.person?.maId || null },
  ort: alt.ort || null, quellen: alt.quellen || {}, korrekturen: Array.isArray(alt.korrekturen) ? alt.korrekturen : [], klaerungRef: alt.klaerungRef || null });
const meldung = (k) => (w) => { const z = leeresZusatz(w[k]); z.quellen = { ...z.quellen, praesenz: { kanal: "sakra", wer: ICH, wann: "2026-11-16T09:00:00Z" } }; z.ts = "2026-11-16T09:00:00Z"; w[k] = z; };

//  CTRL 8aah — LA VRAIE MELDUNG : Zeiterfassung.jsx → repository.melden({ sid, tag, person: z.person, ort: z.ort })
//  → zusatzBasis(alt, …) ; z.person / z.ort sont ceux de la LIGNE DU PLAN (adapter.js) : person.maId vient de la
//  Durchführung (M2), la ligne peut avoir bougé dans le plan (M3, pi 1 → 2), sans sid (M4). `vorher` = le client
//  d'avant 150400 (la ligne réécrit nom/maId/ort), `nachher` = le client corrigé (AN : l'entrée garde les siens).
const DURCH_MAID = "ma-erfunden-durchfuehrung";
const ZEILE = {
  M2: (w) => ({ k: S2, args: { sid: "s2", tag: "2026-11-16", person: { name: TEAM, maId: DURCH_MAID }, ort: ORT(0, 1) } }),
  M3: (w) => ({ k: S2, args: { sid: "s2", tag: "2026-11-16", person: { name: TEAM, maId: null }, ort: ORT(0, 2) } }),
  M4: (w) => ({ k: T2, args: { sid: null, tag: "2026-11-16", person: { name: TEAM, maId: DURCH_MAID }, ort: ORT(0, 2) } }),
};
const echteMeldung = (fall, an, quelle = "praesenz") => (w) => {
  const { k, args } = ZEILE[fall](w);
  const z = zusatzBasis(w[k] || null, args, an, { id: k, wer: ICH, rolle: "mitarbeiter" });   // le Sakra (session MA) sur l'entrée d'un collègue
  z.quellen = { ...z.quellen, [quelle]: { kanal: "sakra", wer: ICH, wann: "2026-11-16T09:00:00Z" } }; z.ts = "2026-11-16T09:00:00Z"; w[k] = z;
};

//  Les gestes jugés : (valeur lue par la session) → valeur écrite
const GESTEN = {
  "Meldung M2 maId der Durchführung (Client vorher)": echteMeldung("M2", false),
  "Meldung M3 Zeile verschoben (Client vorher)": echteMeldung("M3", false),
  "Meldung M4 ohne sid (Client vorher)": echteMeldung("M4", false),
  "Meldung M2 maId der Durchführung": echteMeldung("M2", true),
  "Meldung M3 Zeile verschoben": echteMeldung("M3", true),
  "Meldung M4 ohne sid": echteMeldung("M4", true),
  "Ist M3 (Sakra, fremd) — quellen.ist": echteMeldung("M3", true, "ist"),
  "Ist + umbenennen (fremd)": (w) => { echteMeldung("M3", true, "ist")(w); w[S2] = { ...w[S2], person: { ...w[S2].person, name: ICH } }; },
  "umbenennen (fremd, mit sid)": (w) => { w[S2] = { ...w[S2], person: { ...w[S2].person, name: ICH } }; },
  "maId setzen (fremd)": (w) => { w[S2] = { ...w[S2], person: { ...w[S2].person, maId: KONTEN.ma.maId } }; },
  "ort ändern (fremd, im Team)": (w) => { w[S2] = { ...w[S2], ort: { ...w[S2].ort, pi: 0 } }; },
  "Meldung (fremd, mit sid)": meldung(S2),
  "Meldung (fremd, ohne sid)": meldung(T2),
  "umbenennen (fremd, ohne sid)": (w) => { w[T2] = { ...w[T2], person: { ...w[T2].person, name: ICH } }; },
  "Schlüssel umbenennen (fremd, ohne sid)": (w) => { w[T2_ICH] = { ...w[T2], person: { ...w[T2].person, name: ICH } }; delete w[T2]; },
  "eigene: umbenennen": (w) => { w[S1] = { ...w[S1], person: { ...w[S1].person, name: TEAM } }; },
  "eigene: maId setzen": (w) => { w[S1] = { ...w[S1], person: { ...w[S1].person, maId: KONTEN.ma.maId } }; },
  "eigene: Meldung": meldung(S1),
};
async function spielen(db, wer, geste) {
  await db.exec("begin");
  try {
    const r = await als(db, wer, async () => {
      const t = (await db.query("select public.app_state_eigen_lesen($1) v", [KEY])).rows[0].v;
      const w = JSON.parse(t.value);
      GESTEN[geste](w);
      await db.exec("savepoint w");   // un refus annule la transaction : on revient au point d'avant l'écriture
      const c = await code(db.query("select public.app_state_eigen_schreiben($1, $2, $3)", [KEY, JSON.stringify(w), t.version]));
      if (c !== "ok") await db.exec("rollback to savepoint w");
      return c;
    });
    return { code: r, nachher: await gespeichert(db) };
  } finally { await db.exec("rollback"); }
}

let alt, neu;
beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

const ERWARTET = {
  "umbenennen (fremd, mit sid)": "42501", "maId setzen (fremd)": "42501", "ort ändern (fremd, im Team)": "42501",
  "Meldung (fremd, mit sid)": "ok", "Meldung (fremd, ohne sid)": "ok",
  "umbenennen (fremd, ohne sid)": "42501", "Schlüssel umbenennen (fremd, ohne sid)": "42501",
  "eigene: umbenennen": "ok", "eigene: maId setzen": "ok", "eigene: Meldung": "ok",
  //  CTRL 8aah : le client d'avant (la ligne réécrit nom/maId/ort) reste refusé — le serveur ne rouvre rien ;
  //  le client corrigé passe sous les trois formes réelles
  "Meldung M2 maId der Durchführung (Client vorher)": "42501", "Meldung M3 Zeile verschoben (Client vorher)": "42501",
  "Meldung M4 ohne sid (Client vorher)": "42501",
  "Meldung M2 maId der Durchführung": "ok", "Meldung M3 Zeile verschoben": "ok", "Meldung M4 ohne sid": "ok",
  //  décision M6 19.11 00:52 Berlin : la liste = ts, quellen.praesenz, quellen.ist — l'Ist du Sakra sur un collègue passe ;
  //  quellen.ist + nom changé reste refusé
  "Ist M3 (Sakra, fremd) — quellen.ist": "ok", "Ist + umbenennen (fremd)": "42501",
};

describe("state:zeitbefunde · le MA n'écrit que la Meldung sur l'entrée d'un collègue (150400)", () => {
  it("150000–150300 intactes ; 150400 est neuve et datée après 150300", () => {
    const MIGS = fs.readdirSync(path.join(process.cwd(), "supabase/migrations"));
    expect(MIGS).toContain(MIG);
    expect(MIGS.filter((f) => f.slice(0, 14) > "20261118150300" && f.slice(0, 14) < "20261118150400")).toEqual([]);
    const md5 = (f) => require("node:crypto").createHash("md5").update(fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f))).digest("hex").slice(0, 12);
    expect(md5("20261118150200_lohn_sakra_zb_korrektur.sql")).toBe("89e5da22ac0e");
  });

  it("CONSTAT (monde SANS 150400) : le MA renomme l'entrée d'un collègue à son nom, pose un maId, déplace la clé — tout passe", async () => {
    for (const g of ["umbenennen (fremd, mit sid)", "maId setzen (fremd)", "umbenennen (fremd, ohne sid)"]) {
      expect((await spielen(alt, "ma", g)).code, g).toBe("ok");
    }
    const r = await spielen(alt, "ma", "umbenennen (fremd, ohne sid)");
    expect(r.nachher[T2].person.name, "le décompte du collègue porte SON nom").toBe(ICH);
    expect(r.nachher[T2].korrekturen).toEqual(WERT[T2].korrekturen);
  });

  for (const sakra of [false, true]) {
    it(`AN (vue Sakra ${sakra ? "AN" : "AUS"}) : vraie session MA — fremd : nom/maId/ort/clé → 42501, Meldung → ok ; la sienne inchangée`, async () => {
      await setzen(neu, SCHALTER, true); await setzen(neu, SAKRA, sakra); await setzen(alt, SAKRA, sakra);
      try {
        for (const [g, soll] of Object.entries(ERWARTET)) {
          const r = await spielen(neu, "ma", g);
          expect(r.code, g).toBe(soll);
          if (soll === "42501") expect(r.nachher, g + " : rien écrit").toEqual(WERT);
          if (g.startsWith("eigene")) expect(r.code, g + " = aujourd'hui").toBe((await spielen(alt, "ma", g)).code);
        }
        //  la Meldung écrit bien la Meldung, et rien d'autre ne bouge sur l'entrée du collègue
        const m = await spielen(neu, "ma", "Meldung (fremd, mit sid)");
        expect(m.nachher[S2].quellen.praesenz).toMatchObject({ kanal: "sakra" });
        expect({ ...m.nachher[S2], quellen: null, ts: null }).toEqual({ ...WERT[S2], quellen: null, ts: null });
        //  Einsatz SANS sid : renommage refusé, le décompte du collègue reste le sien
        for (const g of ["umbenennen (fremd, ohne sid)", "Schlüssel umbenennen (fremd, ohne sid)"]) {
          const r = await spielen(neu, "ma", g);
          expect(r.code, g).toBe("42501");
          expect(r.nachher[T2], g).toEqual(WERT[T2]);
          expect(r.nachher[T2_ICH], g).toBeUndefined();
        }
      } finally { await setzen(neu, SCHALTER, false); await setzen(neu, SAKRA, false); await setzen(alt, SAKRA, false); }
    });
  }

  it("CTRL 8aah · la vraie Meldung (M2/M3/M4) : sous AN elle passe, n'écrit que la Meldung, et l'entrée garde nom/maId/ort ; le repli sans sid la retrouve", async () => {
    await setzen(neu, SCHALTER, true);
    try {
      for (const [g, k] of [["Meldung M2 maId der Durchführung", S2], ["Meldung M3 Zeile verschoben", S2], ["Meldung M4 ohne sid", T2]]) {
        const r = await spielen(neu, "ma", g);
        expect(r.code, g).toBe("ok");
        expect(r.nachher[k].quellen.praesenz, g).toMatchObject({ kanal: "sakra" });
        expect(r.nachher[k].person, g + " : nom/maId de l'entrée").toEqual(WERT[k].person);
        expect(r.nachher[k].ort, g + " : ort de l'entrée").toEqual(WERT[k].ort);
        expect(r.nachher[k].korrekturen, g).toEqual(WERT[k].korrekturen);
        //  le repli sans sid (zusatzOhneSid : jour + nom + weekTag/bi/d) retrouve l'entrée, la ligne ayant bougé (pi 1 → 2)
        //  (S2, même personne même case, est retiré : le repli n'apparie qu'une entrée UNIQUE)
        if (k === T2) { const Z = { ...r.nachher }; delete Z[S2]; expect(zusatzOhneSid({ id: T2, tag: "2026-11-16", person: { name: TEAM }, ort: ORT(0, 2) }, Z), g).toEqual(r.nachher[T2]); }
      }
    } finally { await setzen(neu, SCHALTER, false); }
  });

  it("décision M6 19.11 · l'Ist d'un collègue saisi par le Sakra sous AN : state:ist ET le sidecar sont écrits tous les deux (pas d'écriture à moitié)", async () => {
    await setzen(neu, SCHALTER, true);
    const IST_KEY = "state:ist", zelle = eKey(TAG, 0, 0, 1);
    await neu.exec("begin");
    try {
      const r = await als(neu, "ma", async () => {
        const lesen = async (k) => (await neu.query("select public.app_state_eigen_lesen($1) v", [k])).rows[0].v;
        const schreiben = async (k, w, v) => { await neu.exec("savepoint w"); const c = await code(neu.query("select public.app_state_eigen_schreiben($1, $2, $3)", [k, JSON.stringify(w), v])); if (c !== "ok") await neu.exec("rollback to savepoint w"); return c; };
        //  ① la case Ist du collègue (repository.istSetzen → spiegelEintrag), ② le sidecar (zusatzSchreiben)
        const ist = await lesen(IST_KEY); const I = ist && ist.value ? JSON.parse(ist.value) : {};
        I[zelle] = { von: "07:00", bis: "15:30", st: "offen", ts: "2026-11-16T16:00:00Z", meldung: { von: "07:00", bis: "15:30", wer: ICH, ts: "2026-11-16T16:00:00Z" } };
        const c1 = await schreiben(IST_KEY, I, ist ? ist.version : 0);
        const t = await lesen(KEY); const w = JSON.parse(t.value);
        echteMeldung("M3", true, "ist")(w);
        const c2 = await schreiben(KEY, w, t.version);
        return { c1, c2 };
      });
      expect(r, "state:ist puis sidecar").toEqual({ c1: "ok", c2: "ok" });
      const I = JSON.parse((await neu.query("select value from public.app_state where key = 'state:ist'")).rows[0].value);
      expect(I[zelle]).toMatchObject({ von: "07:00", bis: "15:30" });
      const Z = await gespeichert(neu);
      expect(Z[S2].quellen.ist).toMatchObject({ kanal: "sakra" });
      expect({ ...Z[S2], quellen: null, ts: null }).toEqual({ ...WERT[S2], quellen: null, ts: null });
    } finally { await neu.exec("rollback"); await setzen(neu, SCHALTER, false); }
  });

  it("CTRL 8aah · zusatzBasis : AUS = la ligne réécrit comme aujourd'hui ; AN sur une entrée NOUVELLE = la ligne ; AN sur une entrée existante = la sienne", () => {
    const zeile = { sid: "s2", tag: "2026-11-16", person: { name: TEAM, maId: DURCH_MAID }, ort: ORT(0, 2) };
    const ctx = { id: S2, wer: ICH, rolle: "mitarbeiter" };
    const aus = zusatzBasis(WERT[S2], zeile, false, ctx);
    expect(aus.person).toEqual({ name: TEAM, maId: DURCH_MAID }); expect(aus.ort).toEqual(ORT(0, 2));
    const neuEintrag = zusatzBasis(null, zeile, true, ctx);
    expect(neuEintrag.person).toEqual({ name: TEAM, maId: DURCH_MAID }); expect(neuEintrag.ort).toEqual(ORT(0, 2)); expect(neuEintrag.sid).toBe("s2");
    const an = zusatzBasis(WERT[S2], zeile, true, ctx);
    expect(an.person).toEqual(WERT[S2].person); expect(an.ort).toEqual(WERT[S2].ort);
    expect(an.quellen).toEqual(WERT[S2].quellen); expect(an.korrekturen).toEqual(WERT[S2].korrekturen);
    //  les deux portes du Sakra passent par zusatzBasis ; aucune autre ne change (repository.js : 1567 lignes)
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/zeitbefund/repository.js"), "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect((src.match(/zusatzBasis\(alt, \{ sid, tag, person, ort \}, undefined, \{ id, wer: (melder|akteur), rolle \}\)/g) || []).length).toBe(2);
    //  M3 duez (remède 2) : sa propre entrée et le bureau prennent la ligne
    expect(zusatzBasis(WERT[S1], { ...zeile, sid: "s1", person: { name: ICH, maId: DURCH_MAID } }, true, { id: S1, wer: ICH, rolle: "mitarbeiter" }).ort).toEqual(ORT(0, 2));
    expect(zusatzBasis(WERT[S2], zeile, true, { id: S2, wer: "Leitung", rolle: "einsatzleiter" }).ort).toEqual(ORT(0, 2));
    expect(src).toMatch(/z\.quellen = \{ \.\.\.z\.quellen, praesenz: quelle \};/);
  });

  it("AN : le bureau (Einsatzleitung, Lohn) n'est pas jugé par cette garde", async () => {
    await setzen(neu, SCHALTER, true);
    try {
      for (const wer of ["einsatzleiter", "lohn"]) for (const g of ["umbenennen (fremd, mit sid)", "maId setzen (fremd)"]) {
        expect((await spielen(neu, wer, g)).code, `${wer} · ${g}`).toBe((await spielen(alt, wer, g)).code);
      }
    } finally { await setzen(neu, SCHALTER, false); }
  });

  it("AUS (défaut) = aujourd'hui : chaque geste, MA et bureau, rend le code et la valeur du monde SANS 150400", async () => {
    for (const sakra of [false, true]) {
      await setzen(neu, SAKRA, sakra); await setzen(alt, SAKRA, sakra);
      try {
        for (const wer of ["ma", "einsatzleiter"]) for (const g of Object.keys(GESTEN)) {
          expect(await spielen(neu, wer, g), `${sakra} · ${wer} · ${g}`).toEqual(await spielen(alt, wer, g));
        }
      } finally { await setzen(neu, SAKRA, false); await setzen(alt, SAKRA, false); }
    }
  });

  it("la migration est additive et rejouable : aucun DELETE, aucune règle ni spec réécrite ; jouée deux fois, même verdict", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    expect(sql.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+table\b|pg_get_functiondef|app_state_ma_schreibregel|app_state_eigen_spec\b/i);
    await neu.exec(sql); await neu.exec(sql);
    await setzen(neu, SCHALTER, true);
    try { expect((await spielen(neu, "ma", "umbenennen (fremd, mit sid)")).code).toBe("42501"); }
    finally { await setzen(neu, SCHALTER, false); }
  });
});
