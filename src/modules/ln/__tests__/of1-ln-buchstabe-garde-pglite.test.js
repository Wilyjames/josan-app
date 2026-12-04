// ============================================================
//  OF-1 « Offenbach » (M9, 03.12.2026) — la LETTRE du projet (ln_buchstabe dans state:projekte) :
//  garde trg_18e_ln_buchstabe de 20261203004300_ln_nummer.sql (20261203000700 et sa garde 18d inchangées).
//  ① hors Leitung (sonder.vollzugriff) : poser / changer / vider la lettre → 42501 ; le reste du projet comme avant ;
//  ② lettre hors forme (minuscule, deux lettres, chiffre, vide, nombre) → 22023, même pour la Leitung ;
//  ③ lettre en double parmi les projets Büro → 23505 (archivés compris) ; un projet Standard ne compte pas ;
//  ④ AUS / aujourd'hui : les écritures sans lettre passent à l'identique ; le service n'est pas jugé ; Probe alignée.
//  Monde = toutes les migrations + seed + droits de PRODUCTION (droits-fuites/_basis.js). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, DROLES, KONTEN } from "../../../__tests__/droits-fuites/_basis.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ALLE = [...DROLES, "ma"];
async function probe(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
async function kode(wer, fn) {
  await db.exec("savepoint of1b");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let r;
  try { r = await fn(); await db.exec("reset role"); }
  catch (e) { await db.exec("rollback to savepoint of1b"); await db.exec("reset role"); r = e.code || String(e.message || e); }
  await db.query("select set_config('request.jwt.claims', '', false)");
  return r;
}
const wer = (out, pred) => Object.keys(out).filter((d) => pred(out[d])).sort();
const schreiben = (wert, key = "state:projekte") => async () => (await q("update public.app_state set value = $2, version = version + 1 where key = $1 returning version", [key, JSON.stringify(wert)])).length;

const B = "infrago_buero";
const PROJEKTE = [
  { id: "p1", titel: "Erfunden Mühlberg", ln_modus: B },
  { id: "p2", titel: "Erfunden Kaiserlei", ln_modus: B, ln_buchstabe: "K" },
  { id: "p3", titel: "Erfunden Standard" },
];
const mit = (id, felder) => PROJEKTE.map((p) => (p.id === id ? { ...p, ...felder } : p));
const PJ = ["chefin", "einsatzleiter", "master", "projektmanager", "statistiker", "teamleiter"];
const LEITUNG = ["chefin", "master"];

beforeAll(async () => {
  db = await basisAufbauen();
  await q("insert into public.app_state (key, value, version) values ('state:projekte', $1, 1)", [JSON.stringify(PROJEKTE)]);
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("① la Leitung seule pose la lettre (utilisateur hors Leitung refusé)", () => {
  it("poser F sur p1 : master, chefin = 1 ; les 4 autres profils « projekte » = 42501 ; le reste 0 ligne", async () => {
    const out = {};
    for (const d of ALLE) out[d] = await probe(() => kode(d, schreiben(mit("p1", { ln_buchstabe: "F" }))));
    expect(wer(out, (n) => n === 1)).toEqual(LEITUNG);
    expect(wer(out, (n) => n === "42501")).toEqual(PJ.filter((d) => !LEITUNG.includes(d)));
    expect(wer(out, (n) => n !== 1 && n !== "42501" && n !== 0)).toEqual([]);
  });
  it("changer K → Q, vider K : 42501 hors Leitung ; renommer p2 en gardant K : passe pour les 6", async () => {
    const aendern = {}, leeren = {}, rest = {};
    for (const d of PJ) {
      aendern[d] = await probe(() => kode(d, schreiben(mit("p2", { ln_buchstabe: "Q" }))));
      leeren[d] = await probe(() => kode(d, schreiben(mit("p2", { ln_buchstabe: null }))));
      rest[d] = await probe(() => kode(d, schreiben(mit("p2", { titel: "Umbenannt" }))));
    }
    expect(wer(aendern, (n) => n === 1)).toEqual(LEITUNG);
    expect(wer(leeren, (n) => n === 1)).toEqual(LEITUNG);
    expect(wer(rest, (n) => n === 1)).toEqual(PJ);
  });
  it("un projet NEUF qui porte une lettre : 42501 hors Leitung", async () => {
    const out = {};
    for (const d of PJ) out[d] = await probe(() => kode(d, schreiben([...PROJEKTE, { id: "p4", titel: "Neu", ln_buchstabe: "L" }])));
    expect(wer(out, (n) => n === 1)).toEqual(LEITUNG);
  });
});

describe("② une mauvaise lettre est refusée (22023), même pour la Leitung", () => {
  it("minuscule, deux lettres, chiffre, chaîne vide, nombre, umlaut → 22023 ; A et Z passent", async () => {
    const out = {};
    for (const b of ["f", "FF", "1", "", 7, "Ä", " F"]) out[JSON.stringify(b)] = await probe(() => kode("master", schreiben(mit("p1", { ln_buchstabe: b }))));
    for (const [k, v] of Object.entries(out)) expect(v, k).toBe("22023");
    for (const b of ["A", "Z"]) expect(await probe(() => kode("master", schreiben(mit("p1", { ln_buchstabe: b })))), b).toBe(1);
  });
});

describe("③ une lettre en double est refusée (23505)", () => {
  it("p1 prend K (déjà à p2, Büro) → 23505 pour la Leitung ; L passe", async () => {
    expect(await probe(() => kode("master", schreiben(mit("p1", { ln_buchstabe: "K" }))))).toBe("23505");
    expect(await probe(() => kode("chefin", schreiben(mit("p1", { ln_buchstabe: "L" }))))).toBe(1);
  });
  it("un projet Büro ARCHIVÉ garde sa lettre (ses numéros existent) : la reprendre → 23505", async () => {
    const r = await probe(async () => {
      await q("update public.app_state set value = $1 where key = 'state:projekte'", [JSON.stringify(mit("p2", { archiviert: true }))]);
      return kode("master", schreiben(mit("p2", { archiviert: true }).map((p) => (p.id === "p1" ? { ...p, ln_buchstabe: "K" } : p))));
    });
    expect(r).toBe("23505");
  });
  it("un projet Standard qui porte K ne compte pas ; mais le passer en Büro avec K → 23505", async () => {
    expect(await probe(() => kode("master", schreiben(mit("p3", { ln_buchstabe: "K" }))))).toBe(1);
    const r = await probe(async () => {
      await q("update public.app_state set value = $1 where key = 'state:projekte'", [JSON.stringify(mit("p3", { ln_buchstabe: "K" }))]);
      return kode("master", schreiben(mit("p3", { ln_buchstabe: "K", ln_modus: B })));
    });
    expect(r).toBe("23505");
  });
  it("demo:state:projekte gardée de même", async () => {
    const r = await probe(async () => {
      await q("insert into public.app_state (key, value, version) values ('demo:state:projekte', $1, 1)", [JSON.stringify(PROJEKTE)]);
      return { dup: await kode("master", schreiben(mit("p1", { ln_buchstabe: "K" }), "demo:state:projekte")),
        pm: await kode("projektmanager", schreiben(mit("p1", { ln_buchstabe: "F" }), "demo:state:projekte")) };
    });
    expect(r).toEqual({ dup: "23505", pm: "42501" });
  });
});

describe("⑤ nachtragModell (3e champ de la garde Leitung app_state_ln_projekt_buero_felder, accord M3/M11)", () => {
  it("poser nachtragModell = true : master, chefin = 1 ; les 4 autres profils « projekte » = 42501", async () => {
    const out = {};
    for (const d of PJ) out[d] = await probe(() => kode(d, schreiben(mit("p3", { nachtragModell: true }))));
    expect(wer(out, (n) => n === 1)).toEqual(LEITUNG);
    expect(wer(out, (n) => n === "42501")).toEqual(PJ.filter((d) => !LEITUNG.includes(d)));
  });
  it("le message est générique (« Nur die Leitung stellt … ein »)", async () => {
    const m = await probe(async () => {
      await db.exec("savepoint m");
      await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN.projektmanager.sub, role: "authenticated" })]);
      await db.exec("set role authenticated");
      let msg = null;
      try { await schreiben(mit("p3", { nachtragModell: true }))(); } catch (e) { msg = e.message; await db.exec("rollback to savepoint m"); }
      await db.exec("reset role");
      return msg;
    });
    expect(m).toMatch(/Nur die Leitung stellt .* ein/);
    expect(m).toMatch(/Nachtrag-Modell/);
  });
  it("projet qui porte nachtragModell : le Projektmanager écrit les autres champs (titel) → passe ; le vider → 42501", async () => {
    const r = await probe(async () => {
      await q("update public.app_state set value = $1 where key = 'state:projekte'", [JSON.stringify(mit("p3", { nachtragModell: true }))]);
      return {
        rest: await kode("projektmanager", schreiben(mit("p3", { nachtragModell: true, titel: "Umbenannt" }))),
        leer: await kode("projektmanager", schreiben(PROJEKTE)),
        falsch: await kode("projektmanager", schreiben(mit("p3", { nachtragModell: false }))),
      };
    });
    expect(r).toEqual({ rest: 1, leer: "42501", falsch: "42501" });
  });
  it("absent = false : un « false » ou null explicite sur un projet sans le champ passe pour le Projektmanager", async () => {
    expect(await probe(() => kode("projektmanager", schreiben(mit("p3", { nachtragModell: false }))))).toBe(1);
    expect(await probe(() => kode("projektmanager", schreiben(mit("p3", { nachtragModell: null }))))).toBe(1);
  });
  it("ln_modus et unterschrift_vor_freigabe toujours gardés par la même fonction (déclencheur trg_18d inchangé)", async () => {
    expect(await probe(() => kode("projektmanager", schreiben(mit("p3", { unterschrift_vor_freigabe: false }))))).toBe("42501");
    const t = (await q("select pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_18d_ln_projekt_buero_felder'"))[0].d;
    expect(t).toMatch(/app_state_ln_projekt_buero_felder\(\)/);
  });
});

describe("④ AUS / aujourd'hui : rien ne change", () => {
  it("clé absente : une écriture d'aujourd'hui (sans lettre) passe pour les 6 mêmes profils, comme le banc 18d", async () => {
    const welt = [{ id: "a", titel: "A" }, { id: "b", titel: "B" }];
    const out = {};
    for (const d of ALLE) out[d] = await probe(async () => {
      await q("update public.app_state set value = $1 where key = 'state:projekte'", [JSON.stringify(welt)]);
      return kode(d, schreiben([...welt, { id: "c", titel: "C" }]));
    });
    expect(wer(out, (n) => n === 1)).toEqual(PJ);
    expect(wer(out, (n) => n !== 1 && n !== 0)).toEqual([]);
  });
  it("la clé « an » ou absente : la garde juge pareil (elle ne lit pas la clé)", async () => {
    const r = await probe(async () => {
      await q(`insert into public.app_config (key, value) values ('read_from', '{"ln:projekt_buero_1203":"an"}'::jsonb)
        on conflict (key) do update set value = public.app_config.value || excluded.value`);
      return [await kode("projektmanager", schreiben(mit("p1", { ln_buchstabe: "F" }))), await kode("master", schreiben(mit("p1", { ln_buchstabe: "K" })))];
    });
    expect(r).toEqual(["42501", "23505"]);
  });
  it("le service (sans claims) n'est pas jugé", async () => {
    const n = await probe(async () => (await q("update public.app_state set value = $1 where key = 'state:projekte' returning key", [JSON.stringify(mit("p1", { ln_buchstabe: "K" }))])).length);
    expect(n).toBe(1);
  });
  it("la garde 18d (ln_modus) tient toujours ; déclencheur 18e BEFORE INSERT OR UPDATE sur les deux clés ; Probe alignée", async () => {
    expect(await probe(() => kode("projektmanager", schreiben(mit("p3", { ln_modus: B }))))).toBe("42501");
    const t = (await q("select pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_18e_ln_buchstabe'"))[0].d;
    expect(t).toMatch(/BEFORE INSERT OR UPDATE ON public\.app_state/);
    expect(t).toMatch(/'state:projekte'/);
    expect(t).toMatch(/'demo:state:projekte'/);
    const p = (await q("select public.dokumente_probe_paritaet() p"))[0].p;
    expect(p.fehlt).toEqual([]);
    expect(p.zuviel).toEqual([]);
  });
});
