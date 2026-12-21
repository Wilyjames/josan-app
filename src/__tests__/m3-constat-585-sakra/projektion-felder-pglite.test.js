// ============================================================
//  M3 · CONSTATS n°585 (priorité 1, protection des données) et n°974 — 22.11.2026.
//  QUESTION : un compte MA (Mitarbeiter, ou Sakra = chef d'équipe du chantier) reçoit-il les champs COMPLETS
//  des AUTRES personnes pour state:conf2, state:conf, state:ist, state:unterkunft, state:durchfuehrung ?
//  Ce banc REMPLACE le R9 du staging (impossible faute de comptes) : PGlite, TOUTES les migrations du dépôt
//  (base fd93c08627 = la prod, 20261122080000 n81 et 20261122100000 sgn posées), matrice RLS de PRODUCTION
//  (m2-s-droits/_welt.js), lectures RÉELLES du client, session authenticated :
//    · app_state_eigen_lesen(key)          (kvEigen → la part du compte)
//    · kv_tabellen_lesen(keys[])           (l'autre porte de lecture du client)
//    · select value from app_state         (RLS directe)
//  Monde INVENTÉ : « Test A » (Sakra, 150 SA), « Test B » et « Test C » (MA de SA Schicht, avec compte),
//  « Test D » (autre chantier, sans compte). Aucun nom réel, aucune donnée de paie réelle.
//  Les deux clés serveur : sakra:conf2_team_projektion_1122 (P) et sakra:grund_neutral_1122 (G),
//  mesurées dans les quatre états AUS/AUS, P, G, P+G.
//  CONVENTION : `it.fails` = le constat d'une fuite MESURÉE (le test strict est rouge, donc l'entrée passe) ;
//  le jour où la fuite disparaît, l'entrée devient rouge et doit être retournée en `it`.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
import { unpackWeek, weekEinsaetze, schnappschuss, fingerprint } from "../../lib/woche.js";

const P = "sakra:conf2_team_projektion_1122";
const G = "sakra:grund_neutral_1122";
const I = "sakra:ist_projektion_1122";   // 22.11 (M3.smart, 20261122190000) : la projection de l'Ist des collègues
const KEYS = ["state:conf2", "state:conf", "state:ist", "state:unterkunft", "state:durchfuehrung"];
const TAG = "KW47";
const jetzt = new Date();
const MONTAG = new Date(Date.UTC(jetzt.getUTCFullYear(), jetzt.getUTCMonth(), jetzt.getUTCDate() + 8 - (jetzt.getUTCDay() || 7))).toISOString();

const uid = (i) => `00000000-0000-4000-8000-0000585000${String(i).padStart(2, "0")}`;
const TA = { sub: uid(1), maId: "test-a", name: "Test A" };   // Sakra
const TB = { sub: uid(2), maId: "test-b", name: "Test B" };   // MA, même Schicht
const TC = { sub: uid(3), maId: "test-c", name: "Test C" };   // MA, même Schicht
const TD = { maId: "test-d", name: "Test D" };                 // autre chantier, sans compte
const ALLE = [TA, TB, TC, TD];
const nk = (p) => p.name.toLowerCase();

// ---- la semaine : Block 0 mardi = TA (Sakra), TB, TC ; Block 1 mardi = TD ----
const zeile = (fn, p, d = 1) => Array.from({ length: 7 }, (_, i) => (i === d ? [fn, p.name, "", "", p.maId, ""] : ["", "", "", "", "", ""]));
const tag = (uhr) => [uhr, "Kunde 585", "", "", "", "", "", "", "", "", "", "", "", ""];
const WOCHE = { tag: TAG, monday: MONTAG, blocks: [
  { a: "Baustelle T1", rn: "", t: ["", "Baustelle T1", "", "", "", "", ""], m: [], d: [null, tag("07:00-15:00"), null, null, null, null, null],
    p: [zeile("150 SA", TA), zeile("200 ARB", TB), zeile("200 ARB", TC)] },
  { a: "Baustelle T2", rn: "", t: ["", "Baustelle T2", "", "", "", "", ""], m: [], d: [null, tag("06:00-14:00"), null, null, null, null, null],
    p: [zeile("200 ARB", TD)] }] };
const STAMM = { firma: "Test", schreibrechte: {}, mitarbeiter: ALLE.map((p, i) => ({ id: p.maId, name: p.name, email: `${p.maId}@m3-585.test`, tel: String(i + 1) })) };
const PF = { [TA.maId]: "b0:t1:p0", [TB.maId]: "b0:t1:p1", [TC.maId]: "b0:t1:p2", [TD.maId]: "b1:t1:p0" };
const IST_K = { [TA.maId]: `${TAG}_0_1_0`, [TB.maId]: `${TAG}_0_1_1`, [TC.maId]: `${TAG}_0_1_2`, [TD.maId]: `${TAG}_1_1_0` };

const T0 = "2026-11-21T08:00:00.000Z";
const snapVon = (p) => {
  const [b] = PF[p.maId].match(/\d+/);
  const e = weekEinsaetze(unpackWeek(WOCHE)).find((x) => x.name === p.name && x.block === Number(b) && x.tag === 1);
  if (!e) throw new Error(`585 : Schicht ${p.name} absente`);
  return schnappschuss(e, MONTAG);
};
const g = (p, feld) => `${feld}-geheim-585-${p.maId}`;   // marqueur unique d'un champ personnel
// ---- les cinq états stockés, avec TOUS les champs personnels qu'écrivent les portes du client ----
const conf2 = (p) => { const snap = snapVon(p); return { ts: T0, schichten: { [PF[p.maId]]: { st: "abgelehnt", ts: T0, v: fingerprint(snap), snap,
  quelle: g(p, "quelle"), grund: g(p, "grund"), notiz: g(p, "notiz"), stellvertretend: true, erfasst_von: g(p, "erfasst_von"),
  ablehnung_korrigiert: { st: "abgelehnt", ts: T0, grund: g(p, "ablehnung"), quelle: "app" } } } }; };
const durch = (p) => ({ ts: T0, schichten: { [PF[p.maId]]: { st: "nicht_durchgefuehrt", ts: T0, maId: p.maId, grundId: "krank",
  notiz: g(p, "notiz"), akteur: g(p, "akteur"), zugeordnetVon: g(p, "zugeordnetVon"), zugeordnetAm: T0 } } });
const ist = (p) => ({ von: "07:00", bis: "15:00", pause: 30, plan: 7.5, st: "ok", maId: p.maId, ts: T0,
  geprueft: { wer: g(p, "geprueft"), am: T0 }, meldung: { von: "07:00", bis: "15:00", wer: g(p, "meldung"), ts: T0 } });
const STATE = {
  "state:conf2": Object.fromEntries(ALLE.map((p) => [`${TAG}_${nk(p)}`, conf2(p)])),
  "state:durchfuehrung": Object.fromEntries(ALLE.map((p) => [`${TAG}_${nk(p)}`, durch(p)])),
  "state:conf": Object.fromEntries(ALLE.map((p) => [`${TAG}_${nk(p)}`, `${T0}|${g(p, "conf")}`])),
  "state:ist": Object.fromEntries(ALLE.map((p) => [IST_K[p.maId], ist(p)])),
  "state:unterkunft": { unterkuenfte: [{ id: "u1", name: "Haus T", adresse: "Weg 1", kontakt: "Vermieter T", baustelle: "Baustelle T1",
    miete: g(TA, "miete"), belegungen: ALLE.map((p, i) => ({ id: `bel-${i}`, maId: p.maId, name: p.name, von: "2026-11-23", bis: "2026-11-27",
      zimmer: g(p, "zimmer"), kosten: g(p, "kosten") })) }] },
};

/** Les champs PERSONNELS d'autrui trouvés dans une part : « <état>.<champ> (de <maId>) ». Ce qui est autorisé
 *  (st, ts, v, snap, aktuelleVersion, maId ; grundId neutre « abwesend ») n'est pas compté. */
const PERSOENLICH = /([a-z_A-Z]+)-geheim-585-(test-[a-d])/g;
function fremde(ich, key, wert) {
  if (wert == null) return [];
  const txt = typeof wert === "string" ? wert : JSON.stringify(wert);
  const out = new Set();
  for (const m of txt.matchAll(PERSOENLICH)) if (m[2] !== ich.maId && !(key === "state:unterkunft" && m[1] === "miete")) out.add(`${m[1]}←${m[2]}`);
  // le motif médical d'un collègue (durchfuehrung.grundId « krank ») est personnel ; « abwesend » est la forme neutre
  if (key === "state:durchfuehrung" && wert && typeof wert === "object") {
    for (const [k, e] of Object.entries(wert)) {
      if (k.endsWith(`_${nk(ich)}`) || !e || typeof e !== "object") continue;
      for (const s of Object.values(e.schichten || {})) if (s && s.grundId === "krank") out.add(`grundId(krank)←${s.maId}`);
    }
  }
  if (key === "state:unterkunft" && txt.includes("miete-geheim-585")) out.add("miete←unterkunft");
  return [...out].sort();
}

let db;
const M = {};   // M[zustand][rolle][key] = { eigen: [...], kv: [...], direkt: [...] }
const q = async (sql, p) => (await db.query(sql, p)).rows;
const json = (v) => (typeof v === "string" ? JSON.parse(v) : v);
async function als(k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
async function schalter(p, gn, i = false) {
  await db.query("update public.app_config set value = value - $1::text - $2::text - $3::text where key = 'read_from'", [P, G, I]);
  const add = { ...(p ? { [P]: "an" } : {}), ...(gn ? { [G]: "an" } : {}), ...(i ? { [I]: "an" } : {}) };
  if (Object.keys(add).length) await db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(add)]);
}
async function messen(k) {
  const o = {};
  for (const key of KEYS) {
    const eigen = await als(k, async () => { const r = json((await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r); return r ? json(r.value) : null; });
    const kv = await als(k, async () => { const r = (await q("select value from public.kv_tabellen_lesen($1::text[])", [[key]]))[0]; return r ? json(r.value) : null; });
    const direkt = await als(k, async () => { try { const r = (await q("select value from public.app_state where key = $1", [key]))[0]; return r ? json(r.value) : null; } catch { return null; } });
    o[key] = { roh: eigen, eigen: fremde(k, key, eigen), kv: fremde(k, key, kv), direkt: fremde(k, key, direkt) };
  }
  return o;
}
const ZUSTAENDE = { aus: [false, false], P: [true, false], G: [false, true], PG: [true, true], I: [false, false, true], PGI: [true, true, true] };
const OHNE_I = ["aus", "P", "G", "PG"]; const MIT_I = ["I", "PGI"];
const ROLLEN = { sakra: TA, ma: TB, ma2: TC };

beforeAll(async () => {
  db = await weltAufbauen();   // TOUTES les migrations du dépôt (prod fd93c08627)
  for (const k of [TA, TB, TC]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${k.maId}@m3-585.test`]);
    await db.query("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, $2, 'mitarbeiter', $3, $4, true)", [k.sub, `${k.maId}@m3-585.test`, k.maId, k.name]);
  }
  const setzen = (key, v) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(v)]);
  await setzen("app:stammdaten", STAMM);
  await setzen(`plan:week:${TAG}`, WOCHE);
  await setzen("plan:index", [TAG]);
  for (const [key, v] of Object.entries(STATE)) await setzen(key, v);
  for (const [z, [p, gn, i]] of Object.entries(ZUSTAENDE)) {
    await schalter(p, gn, i);
    M[z] = {};
    for (const [r, k] of Object.entries(ROLLEN)) M[z][r] = await messen(k);
  }
  await schalter(false, false);
  // la matrice, une ligne par (état des clés, rôle, état stocké) : ce qui passe d'autrui
  const zeilen = [];
  for (const z of Object.keys(ZUSTAENDE)) for (const r of Object.keys(ROLLEN)) for (const key of KEYS) {
    const m = M[z][r][key]; const alle = [...new Set([...m.eigen, ...m.kv, ...m.direkt])];
    if (alle.length) zeilen.push(`${z.padEnd(3)} ${r.padEnd(5)} ${key.padEnd(20)} ${alle.join(", ")}`);
  }
  console.log(`585 · ce qui passe d'autrui (vide = rien) :\n${zeilen.join("\n") || "(rien)"}`);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("585 · le monde est vivant (sinon le banc ne mesure rien)", () => {
  it("chaque compte reçoit SES entrées, pour chaque état (clés AUS)", () => {
    for (const [r, k] of Object.entries(ROLLEN)) {
      const m = M.aus[r];
      expect(m["state:conf2"].roh?.[`${TAG}_${nk(k)}`], `${r} conf2`).toEqual(STATE["state:conf2"][`${TAG}_${nk(k)}`]);
      expect(m["state:conf"].roh?.[`${TAG}_${nk(k)}`], `${r} conf`).toBe(STATE["state:conf"][`${TAG}_${nk(k)}`]);
      expect(m["state:durchfuehrung"].roh?.[`${TAG}_${nk(k)}`], `${r} durch`).toEqual(STATE["state:durchfuehrung"][`${TAG}_${nk(k)}`]);
      expect(m["state:ist"].roh?.[IST_K[k.maId]], `${r} ist`).toEqual(STATE["state:ist"][IST_K[k.maId]]);
      expect(m["state:unterkunft"].roh?.unterkuenfte?.[0]?.belegungen?.map((b) => b.maId), `${r} unterkunft`).toEqual([k.maId]);
    }
  });
  it("Test A est bien Sakra de la Schicht (la branche équipe s'ouvre) : il voit les Schichten de Test B et Test C", () => {
    const c = M.aus.sakra["state:conf2"].roh;
    expect(Object.keys(c).sort()).toEqual([`${TAG}_test a`, `${TAG}_test b`, `${TAG}_test c`]);
  });
});

describe("585 · un MA qui n'est pas Sakra ne reçoit RIEN d'autrui — quatre états des clés, trois portes", () => {
  for (const z of Object.keys(ZUSTAENDE)) for (const r of ["ma", "ma2"]) for (const key of KEYS) {
    it(`${z} · ${r} · ${key}`, () => {
      const m = M[z][r][key];
      expect({ eigen: m.eigen, kv: m.kv, direkt: m.direkt }).toEqual({ eigen: [], kv: [], direkt: [] });
    });
  }
});

describe("585 · le Sakra : conf, unterkunft — rien d'autrui, quel que soit l'état des clés", () => {
  for (const z of Object.keys(ZUSTAENDE)) for (const key of ["state:conf", "state:unterkunft"]) {
    it(`${z} · sakra · ${key}`, () => {
      const m = M[z].sakra[key];
      expect({ eigen: m.eigen, kv: m.kv, direkt: m.direkt }).toEqual({ eigen: [], kv: [], direkt: [] });
    });
  }
});

describe("585 · le Sakra : conf2 — fuite sous AUS, fermée par P", () => {
  const streng = (z) => () => { const m = M[z].sakra["state:conf2"]; expect([...m.eigen, ...m.kv, ...m.direkt]).toEqual([]); };
  it.fails("AUS : FUITE — grund, notiz, quelle, erfasst_von, ablehnung de Test B et Test C", streng("aus"));
  it.fails("G seul : FUITE — la même (G ne touche pas conf2)", streng("G"));
  it("P : rien d'autrui", streng("P"));
  it("P+G : rien d'autrui", streng("PG"));
  it("la fuite AUS, nommée champ par champ (eigen = kv)", () => {
    const erwartet = ["ablehnung", "erfasst_von", "grund", "notiz", "quelle"].flatMap((f) => [`${f}←test-b`, `${f}←test-c`]).sort();
    expect(M.aus.sakra["state:conf2"].eigen).toEqual(erwartet);
    expect(M.aus.sakra["state:conf2"].kv).toEqual(erwartet);
    expect(M.aus.sakra["state:conf2"].direkt).toEqual([]);
  });
  it("sous P, la Schicht d'un collègue = la projection autorisée {st, ts, v, snap} seulement ; Test D (autre chantier) absent", () => {
    const c = M.P.sakra["state:conf2"].roh;
    for (const p of [TB, TC]) expect(Object.keys(c[`${TAG}_${nk(p)}`].schichten[PF[p.maId]]).sort()).toEqual(["snap", "st", "ts", "v"]);
    expect(c[`${TAG}_test d`]).toBeUndefined();
  });
});

describe("585 · le Sakra : durchfuehrung — notiz/akteur/zugeordnetVon fermés par P, le motif « krank » fermé par G seulement", () => {
  const streng = (z) => () => { const m = M[z].sakra["state:durchfuehrung"]; expect([...m.eigen, ...m.kv, ...m.direkt]).toEqual([]); };
  it.fails("AUS : FUITE", streng("aus"));
  it.fails("P seul : FUITE RESTANTE — grundId « krank » des collègues", streng("P"));
  it.fails("G seul : FUITE RESTANTE — notiz, akteur, zugeordnetVon des collègues", streng("G"));
  it("P+G : rien d'autrui", streng("PG"));
  it("les fuites, nommées", () => {
    const fb = (fs) => fs.flatMap((f) => [`${f}←test-b`, `${f}←test-c`]).sort();
    expect(M.aus.sakra["state:durchfuehrung"].eigen).toEqual(fb(["akteur", "grundId(krank)", "notiz", "zugeordnetVon"]));
    expect(M.P.sakra["state:durchfuehrung"].eigen).toEqual(fb(["grundId(krank)"]));
    expect(M.G.sakra["state:durchfuehrung"].eigen).toEqual(fb(["akteur", "notiz", "zugeordnetVon"]));
    expect(M.aus.sakra["state:durchfuehrung"].kv).toEqual(M.aus.sakra["state:durchfuehrung"].eigen);
  });
  it("sous P+G, la Schicht d'un collègue = {st, ts, maId, grundId: « abwesend »}", () => {
    const d = M.PG.sakra["state:durchfuehrung"].roh;
    for (const p of [TB, TC]) expect(d[`${TAG}_${nk(p)}`].schichten[PF[p.maId]]).toEqual({ st: "nicht_durchgefuehrt", ts: T0, maId: p.maId, grundId: "abwesend" });
  });
});

//  DELTA NOMMÉ (22.11, M3.smart, 20261122190000) : le constat « AUCUNE clé ne la réduit » n'est plus vrai — la clé
//  sakra:ist_projektion_1122 la réduit. Sans elle (aus, P, G, PG) : la fuite mesurée reste, mot pour mot (it.fails
//  gardés). Avec elle (I, PGI) : le test strict PASSE.
describe("585 · le Sakra : ist — la Schicht entière sans la clé I (fuite) ; réduite sous sakra:ist_projektion_1122", () => {
  const streng = (z) => () => { const m = M[z].sakra["state:ist"]; expect([...m.eigen, ...m.kv, ...m.direkt]).toEqual([]); };
  for (const z of OHNE_I) it.fails(`${z} : geprueft et meldung de Test B et Test C passent`, streng(z));
  for (const z of MIT_I) it(`${z} : plus rien de personnel de Test B ni de Test C`, streng(z));
  it("ce qui passe SANS la clé I : l'entrée Ist ENTIÈRE des collègues de SA Schicht ; rien de Test D", () => {
    for (const z of OHNE_I) {
      const i = M[z].sakra["state:ist"].roh;
      expect(Object.keys(i).sort(), z).toEqual([IST_K[TA.maId], IST_K[TB.maId], IST_K[TC.maId]].sort());
      expect(i[IST_K[TB.maId]], z).toEqual(STATE["state:ist"][IST_K[TB.maId]]);
      expect(M[z].sakra["state:ist"].eigen, z).toEqual(["geprueft←test-b", "geprueft←test-c", "meldung←test-b", "meldung←test-c"]);
    }
  });
  it("ce qui passe AVEC la clé I : SON entrée entière ; celles des collègues réduites (geprueft { am }, meldung { von, bis, ts }) ; rien de Test D", () => {
    for (const z of MIT_I) {
      const i = M[z].sakra["state:ist"].roh;
      expect(Object.keys(i).sort(), z).toEqual([IST_K[TA.maId], IST_K[TB.maId], IST_K[TC.maId]].sort());
      expect(i[IST_K[TA.maId]], z).toEqual(STATE["state:ist"][IST_K[TA.maId]]);
      for (const p of [TB, TC]) expect(i[IST_K[p.maId]], z).toEqual({ von: "07:00", bis: "15:00", pause: 30, plan: 7.5, st: "ok", maId: p.maId, ts: T0,
        geprueft: { am: T0 }, meldung: { von: "07:00", bis: "15:00", ts: T0 } });
    }
  });
  it("la clé I ne touche ni les Mitarbeiter (leur Ist entière), ni conf2 / durchfuehrung (I seul = aus pour eux)", () => {
    for (const r of ["ma", "ma2"]) expect(M.I[r]["state:ist"].roh, r).toEqual(M.aus[r]["state:ist"].roh);
    for (const key of ["state:conf2", "state:durchfuehrung", "state:conf", "state:unterkunft"]) expect(M.I.sakra[key].roh, key).toEqual(M.aus.sakra[key].roh);
    for (const key of ["state:conf2", "state:durchfuehrung"]) expect(M.PGI.sakra[key].roh, key).toEqual(M.PG.sakra[key].roh);
  });
});
