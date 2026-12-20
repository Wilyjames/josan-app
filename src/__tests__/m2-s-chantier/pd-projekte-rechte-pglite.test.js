// ============================================================
//  M2.s-chantier (11.11.2026) — PROJEKTE côté serveur : state:projekte,
//  state:kundenkataloge, state:nachtraege, state:akten, state:qm_freigaben
//  × 16 rôles ; la porte akten_zeilen_setzen (SECURITY INVOKER) ; la
//  suppression d'un projet et ses avenants. Constats pd-04, pd-05.
//  DONNÉES INVENTÉES. Un monde pour le fichier.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, DROLES, KONTEN } from "../droits-fuites/_basis.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ALLE = [...DROLES, "ma"];
async function probe(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
/** Dans `probe` : la session de `wer` sous un point de reprise. Rend ce que rend fn, sinon le SQLSTATE. */
async function kode(wer, fn) {
  await db.exec("savepoint pd");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let r;
  try { r = await fn(); await db.exec("reset role"); }
  catch (e) { await db.exec("rollback to savepoint pd"); await db.exec("reset role"); r = e.code || String(e.message || e); }
  await db.query("select set_config('request.jwt.claims', '', false)");
  return r;
}
const wer = (out, pred) => Object.keys(out).filter((d) => pred(out[d])).sort();

const N = (i, o = {}) => ({ id: "nt-" + i, projektId: "p1", nr: "N-" + i, typ: "mehrmenge", betreff: "Nachtrag " + i, menge: 2, einheit: "h", betrag: 100 * i,
  status: "eingereicht", erfasstVon: "Erfundene Person", erfasstAm: "2026-11-01T10:00:00.000Z", ...o });
const NACHTRAEGE = [N(1), N(2, { status: "erfasst" }), N(3, { status: "abgelehnt" }), N(4, { status: "genehmigt" })];
const PROJEKTE = [{ id: "p1", titel: "Erfundenes Projekt Eins", kunde: "Kunde X" }, { id: "p2", titel: "Erfundenes Projekt Zwei", kunde: "Kunde Y" }];
const A = (n, o = {}) => ({ nummer: n, schluessel: ["n:" + n.toLowerCase()], baustelle: "Baustelle " + n, kunde: "Kunde X", angelegtAm: "2026-11-01T10:00:00.000Z", geaendertAm: "2026-11-01T10:00:00.000Z", pruefungen: {}, ...o });
const AKTEN = { eintraege: [A("AK-2026-0001"), A("AK-2026-0002")] };
const SAAT = { "state:projekte": PROJEKTE, "state:nachtraege": NACHTRAEGE, "state:kundenkataloge": { "Kunde X": { preise: { A1: 10 } } }, "state:qm_freigaben": { v1: { status: "frei" } }, "state:akten": AKTEN };

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ["20261111421700_s_chantier_zeilen_setzen_wiederholung_schon.sql"] })   // monde d'AVANT S-CHANTIER-09 (le vert d'après : zeilen-setzen-schon-pglite);
  for (const [k, v] of Object.entries(SAAT)) await q("insert into public.app_state (key, value, version) values ($1, $2, 1)", [k, JSON.stringify(v)]);
}, 120000);
afterAll(async () => { if (db) await db.close(); });

const schreiben = (key, wert) => async () => (await q("update public.app_state set value = $2, version = version + 1 where key = $1 returning version", [key, JSON.stringify(wert)])).length;
const mitEntfernen = (key, wert, ids) => async () => (await q("select public.app_state_setzen_mit_entfernen($1, $2, 1, $3) r", [key, JSON.stringify(wert), ids]))[0].r.ok;

describe("trouvé JUSTE · lire/écrire les clés KV du domaine × 16 rôles (droits de production)", () => {
  it("lecture : les 15 profils Dispo lisent les 5 clés (projekte.daten_lesen, W4) ; le Mitarbeiter aucune", async () => {
    const out = {};
    for (const d of ALLE) out[d] = await probe(() => kode(d, async () => (await q("select key from public.app_state where key = any($1)", [Object.keys(SAAT)])).length));
    expect(wer(out, (n) => n === 5)).toEqual([...DROLES].sort());
    expect(out.ma).toBe(0);
  });
  it("écriture entière : projekte/kundenkataloge = schreiben.projekte ; qm_freigaben = schreiben.qm_freigabe ; les autres : 0 ligne", async () => {
    const out = { p: {}, k: {}, f: {} };
    for (const d of ALLE) {
      out.p[d] = await probe(() => kode(d, schreiben("state:projekte", [...PROJEKTE, { id: "p3", titel: "Neu" }])));
      out.k[d] = await probe(() => kode(d, schreiben("state:kundenkataloge", { "Kunde X": { preise: { A1: 11 } } })));
      out.f[d] = await probe(() => kode(d, schreiben("state:qm_freigaben", { v1: { status: "gesperrt" } })));
    }
    const PJ = ["chefin", "einsatzleiter", "master", "projektmanager", "statistiker", "teamleiter"];
    expect(wer(out.p, (n) => n === 1)).toEqual(PJ);
    expect(wer(out.k, (n) => n === 1)).toEqual(PJ);
    expect(wer(out.f, (n) => n === 1)).toEqual(["chefin", "master", "qm", "teamleiter"]);
    for (const m of [out.p, out.k, out.f]) expect(wer(m, (n) => n !== 1 && n !== 0)).toEqual([]);   // aucun autre code : 0 ligne, pas d'erreur
  });
  it("state:nachtraege : créer = schreiben.nachtrag ; décider = schreiben.nachtrag_entscheiden ; un décidé ne part jamais ; rétrécir sans geste = P0001", async () => {
    const out = { neu: {}, ent: {}, weg: {}, gen: {} };
    for (const d of ALLE) {
      out.neu[d] = await probe(() => kode(d, schreiben("state:nachtraege", [...NACHTRAEGE, N(5, { status: "erfasst" })])));
      out.ent[d] = await probe(() => kode(d, schreiben("state:nachtraege", NACHTRAEGE.map((n) => (n.id === "nt-1" ? { ...n, status: "genehmigt" } : n)))));
      out.weg[d] = await probe(() => kode(d, schreiben("state:nachtraege", NACHTRAEGE.slice(1))));
      out.gen[d] = await probe(() => kode(d, mitEntfernen("state:nachtraege", NACHTRAEGE.slice(0, 3), ["nt-4"])));
    }
    console.log("[juste] nachtraege créer/décider/rétrécir/retirer un genehmigt :", JSON.stringify(out));
    expect(wer(out.neu, (n) => n === 1)).toEqual(["chefin", "einsatzleiter", "master", "projektmanager", "teamleiter"]);
    expect(out.neu.statistiker).toBe("42501");
    // n°1001 (22.11) : baseline = export prod du 22.11 (+71/−4 vs 03.11) ; [einsatzleiter, schreiben.nachtrag_entscheiden] fait
    // partie des 4 retraits (l'écart signalé le 04.11 par 20261104070000 est fermé en prod) : l'Einsatzleitung ne décide plus.
    expect(wer(out.ent, (n) => n === 1)).toEqual(["chefin", "master"]);
    expect(wer(out.ent, (n) => n === "42501")).toEqual(["einsatzleiter", "projektmanager", "statistiker", "teamleiter"]);
    expect(wer(out.weg, (n) => n === 1)).toEqual([]);
    expect(wer(out.gen, (n) => n === true)).toEqual([]);
  });
});

describe("pd-05 · supprimer un projet sans schreiben.nachtrag (statistiker) : le projet part, ses avenants décidés restent vifs", () => {
  // projekteRepository.loeschen (repository.js:425-477) : ① state:projekte sans le projet (geste annoncée) ;
  // ② state:nachtraege : les non décidés retirés, les décidés MARQUÉS `archiviert`. PJ-02 (trg_18_pj02) juge ②
  // sur schreiben.nachtrag — que le statistiker n'a pas, alors que schreiben.projekte lui ouvre ①.
  const etappen = async (d) => {
    const jetzt = "2026-11-11T09:00:00.000Z";
    const p = await kode(d, mitEntfernen("state:projekte", PROJEKTE.filter((x) => x.id !== "p1"), ["p1"]));
    const neu = NACHTRAEGE.filter((n) => n.status === "genehmigt").map((n) => ({ ...n, archiviert: true, archiviertAm: jetzt, archivGrund: "projekt_geloescht" }));
    const n = await kode(d, mitEntfernen("state:nachtraege", neu, ["nt-1", "nt-2", "nt-3"]));
    const projekte = JSON.parse((await q("select value from public.app_state where key = 'state:projekte'"))[0].value).map((x) => x.id);
    const nach = JSON.parse((await q("select value from public.app_state where key = 'state:nachtraege'"))[0].value);
    return { projekt: p, nachtraege: n, projekte, vif: nach.filter((x) => x.projektId === "p1" && !x.archiviert).length, archiviert: nach.filter((x) => x.archiviert).length };
  };
  it("constat : statistiker → ① ok, ② 42501 ; il reste 4 avenants vifs d'un projet parti, 0 archivé", async () => {
    const r = await probe(() => etappen("statistiker"));
    console.log("[pd-05] statistiker :", JSON.stringify(r));
    expect(r).toEqual({ projekt: true, nachtraege: "42501", projekte: ["p2"], vif: 4, archiviert: 0 });
  });
  it("témoin : projektmanager (schreiben.projekte + schreiben.nachtrag) → les deux étapes passent, 1 archivé, 0 vif", async () => {
    const r = await probe(() => etappen("projektmanager"));
    expect(r).toEqual({ projekt: true, nachtraege: true, projekte: ["p2"], vif: 0, archiviert: 1 });
  });
  it("constat : le même statistiker retire sans refus les 3 avenants NON décidés (la garde PJ-02 ne voit pas un retrait)", async () => {
    const r = await probe(() => kode("statistiker", mitEntfernen("state:nachtraege", NACHTRAEGE.slice(3), ["nt-1", "nt-2", "nt-3"])));
    expect(r).toBe(true);
  });
  // pd-05 · 12.11.2026 — DÉCISION DU PROPRIÉTAIRE (M2 13:48Z, relayée par M1) : pj02 n'est PAS élargie ; on RETIRE la
  // suppression à qui n'a pas schreiben.nachtrag (bouton de l'app + garde serveur 20261112418620, MÊME interrupteur
  // read_from["projekte:loeschen-nur-mit-nachtrag"], AUS par défaut). L'ancien it.fails affirmait le chemin refusé
  // (« qui supprime archive les avenants ») : réécrit sur la décision (OUI de M1). Témoin AUS : le constat ci-dessus.
  it("S-CHANTIER pd-05 (corrigé : 20261112418620, sous read_from[\"projekte:loeschen-nur-mit-nachtrag\"] = an) : sans schreiben.nachtrag, on ne retire pas un projet qui porte des avenants — pas de demi-suppression", async () => {
    const an = () => q("insert into public.app_config (key, value) values ('read_from', '{\"projekte:loeschen-nur-mit-nachtrag\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
    const stat = await probe(async () => { await an(); return etappen("statistiker"); });
    expect(stat).toEqual({ projekt: "42501", nachtraege: "42501", projekte: ["p1", "p2"], vif: 4, archiviert: 0 });   // rien n'est parti : ni projet, ni avenant
    const pm = await probe(async () => { await an(); return etappen("projektmanager"); });
    expect(pm).toEqual({ projekt: true, nachtraege: true, projekte: ["p2"], vif: 0, archiviert: 1 });   // qui a les deux droits supprime comme avant
  });

});

describe("akten_zeilen_setzen (SECURITY INVOKER, interrupteur schreib_zeile.akten)", () => {
  const setzen = (aend) => async () => (await q("select public.akten_zeilen_setzen('state:akten', $1::jsonb) r", [JSON.stringify(aend)]))[0].r;
  const alt = AKTEN.eintraege[0];
  const ein = () => q("update public.app_config set value = value || '{\"schreib_zeile.akten\":\"ein\"}' where key = 'read_from'");
  it("trouvé JUSTE · interrupteur AUS (décor) : la porte répond « aus » aux 16 rôles, rien n'est écrit", async () => {
    const out = {};
    for (const d of ALLE) out[d] = await probe(() => kode(d, async () => { const r = await setzen([{ teil: "", id: alt.nummer, alt, neu: JSON.stringify({ ...alt, baustelle: "X" }) }])(); return r.ok + "/" + r.grund; }));
    expect(wer(out, (x) => x === "false/aus")).toEqual([...ALLE].sort());
  });
  it("trouvé JUSTE · interrupteur EIN : la garde est celle du KV (RLS + Teilrechte), profil par profil", async () => {
    const out = { umb: {}, neu: {}, pruef: {}, schl: {} };
    for (const d of ALLE) {
      const lauf = (aend) => probe(async () => { await ein(); return kode(d, async () => { const r = await setzen(aend)(); return r.ok === true ? "ok" : r.grund + (r.warum ? ":" + r.warum : ""); }); });
      out.umb[d] = await lauf([{ teil: "", id: alt.nummer, alt, neu: JSON.stringify({ ...alt, baustelle: "UMBENANNT" }) }]);
      out.neu[d] = await lauf([{ teil: "", id: "AK-2026-0099", alt: null, neu: JSON.stringify(A("AK-2026-0099")) }]);
      out.pruef[d] = await lauf([{ teil: "", id: alt.nummer, alt, neu: JSON.stringify({ ...alt, pruefungen: { p1: { wer: d } } }) }]);
      out.schl[d] = await lauf([{ teil: "", id: alt.nummer, alt, neu: JSON.stringify({ ...alt, schluessel: [...alt.schluessel, "a:4711"], geaendertAm: "2026-11-02T10:00:00.000Z" }) }]);
    }
    console.log("[juste] akten_zeilen_setzen :", JSON.stringify(out));
    const PJ = ["chefin", "einsatzleiter", "master", "projektmanager", "statistiker", "teamleiter"];
    expect(wer(out.umb, (x) => x === "ok")).toEqual(PJ);                                             // le registre entier : schreiben.projekte
    expect(wer(out.neu, (x) => x === "ok")).toEqual(DROLES.filter((d) => d !== "qm").sort());        // Akte anlegen : schreiben.akte
    expect(wer(out.pruef, (x) => x === "ok")).toEqual([...PJ, "material", "qm"].sort());             // abzeichnen : schreiben.checkliste_abzeichnen
    expect(wer(out.schl, (x) => x === "ok")).toEqual(DROLES.filter((d) => d !== "qm").sort());       // une Akte grandit d'une clé
    for (const m of Object.values(out)) { expect(m.ma).toBe("aus:kein_wert"); expect(wer(m, (x) => !["ok", "42501", "aus:kein_wert"].includes(x))).toEqual([]); }
  });
  it("constat pd-04 : le REJEU de la même écriture (réponse perdue) rend « konflikt » — modification et création", async () => {
    const r = await probe(async () => {
      await ein();
      const a = [{ teil: "", id: alt.nummer, alt, neu: JSON.stringify({ ...alt, baustelle: "UMBENANNT" }) }];
      const c = [{ teil: "", id: "AK-2026-0003", alt: null, neu: JSON.stringify(A("AK-2026-0003")) }];
      const k = (x) => (x.ok ? "ok v" + x.version : x.grund);
      return [k(await kode("master", setzen(a))), k(await kode("master", setzen(a))), k(await kode("master", setzen(c))), k(await kode("master", setzen(c))),
        (await q("select version from public.app_state where key = 'state:akten'"))[0].version];
    });
    console.log("[pd-04] 1er, rejeu, création, rejeu, version finale :", JSON.stringify(r));
    expect(r).toEqual(["ok v2", "konflikt", "ok v3", "konflikt", 3]);
  });
  // zéro rouge ④ (12.11, M1.ba-13) : ex-`it.fails`, retourné. Ce banc monte le monde SANS 20261111421700 (beforeAll,
  // `ohne`) : il y CONTRÔLE le défaut d'avant. Le vert d'après (AVEC la migration) : zeilen-setzen-schon-pglite.
  it("S-CHANTIER-09 (pd-04), contrôle du monde SANS 421700 : rejouer la même écriture (l'entrée EST déjà `neu`) n'y est PAS un succès « schon »", async () => {
    const r = await probe(async () => {
      await ein();
      const a = [{ teil: "", id: alt.nummer, alt, neu: JSON.stringify({ ...alt, baustelle: "UMBENANNT" }) }];
      await kode("master", setzen(a));
      return (await kode("master", setzen(a))).ok;
    });
    expect(r).not.toBe(true);
  });
});
