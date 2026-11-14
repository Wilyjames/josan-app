// ============================================================
//  M2 · S-CHANTIER (11.11.2026) — UNTERKUNFT : DROITS × 16 RÔLES, MIROIR, ÉCRITURES.
//  Audit serveur du domaine « unterkunft » : clés KV state:unterkunft*, miroir
//  unterkunft_kv_eintraege / unterkunft_entscheidungen / unterkunft_kandidaten,
//  tables relationnelles (copies mortes AUD-D12-008), fonctions uk_* / kvs_unterkunft*.
//  Un test normal CONSTATE l'état ; `it.fails("S-CHANTIER …")` affirme le comportement
//  juste tant que la faute existe. Aucune migration ici : le banc ne change rien au dépôt.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, DROLES, KONTEN } from "../droits-fuites/_basis.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ALLE = [...DROLES, "ma"];
const KEYS = ["state:unterkunft", "state:unterkunft:elmarke", "state:unterkunft_entscheidung_regeln", "state:unterkunft_entscheidungen",
  "state:unterkunft_regeln", "state:unterkunft_vertraege", "state:unterkunft_zahlungen", "state:unterkunft_zuordnungen"];
// 13.11.2026 · M1.ba-18 (t03 v2) — ÉPINGLE 8 → 9 CLÉS SUR ORDRE ÉCRIT DE M2 (décision 00:48Z option (b), t03 au train 37 ;
// SYNC M2 02:55Z …pvbw). La 9e clé est NOMMÉE : state:unterkunft_probleme (migration 20261113432590 ex-418420, M1.ba-01).
// Table des droits rôle par rôle : docs/BA18-T03-V2-1113/DROITS-UK-PROBLEME.md (relue par M2.chef-serveur-2).
// Les 8 clés d'avant (KEYS) restent l'objet des tests de la part MA ; la part MA de la 9e a son propre test (①bis).
// 13.11.2026 (04:00Z) · DÉCISION M2 …b9le / …ou0f (option b, moindre droit dès la création, clé neuve) : la 9e clé a SA
// ligne de lesematrix sur schreiben.unterkunft (20261113432590 ⑨). Les 8 clés d'avant restent lues par les 15 profils
// Dispo (fait inchangé) ; la 9e n'est lue que par ses 6 écrivains. Banc 16 profils : m1-ba18-t03-v2/uk-probleme-16-profile-pglite.
const LESER_NEU = ["master", "chefin", "einsatzleiter", "unterkunft", "verwaltung", "lnb"];
const KEY_NEU = "state:unterkunft_probleme";
const KEYS9 = [...KEYS, KEY_NEU];
const WERTE = {
  "state:unterkunft": { unterkuenfte: [
    { id: "h1", name: "Haus Alpha", adresse: "Erfundene Str. 1, 00000 Nirgends", kontakt: "Vermieter Xaver 0000-111", eigentuemer: "Erfunden GmbH",
      telefon: "0000-222", email: "v@erfunden.test", kostenMonat: 1234, plaetze: 4, notiz: "geheim-notiz", baustelle: "BS1",
      belegungen: [{ id: "b1", maId: "anna-a", name: "Anna Arndt", von: "2026-11-01", bis: "" }, { id: "b2", maId: "bert-b", name: "Bert Brandt", von: "2026-11-01", bis: "" }],
      zahlungen: [{ id: "z0", monat: "2026-11", betrag: 1234 }] },
    { id: "h2", name: "Haus Beta", adresse: "Andere Str. 2", kontakt: "Vermieter Y", kostenMonat: 999,
      belegungen: [{ id: "b3", maId: "bert-b", name: "Bert Brandt", von: "2026-11-01", bis: "" }] }] },
  "state:unterkunft:elmarke": { marken: [{ id: "m1", maId: "bert-b" }] },
  "state:unterkunft_entscheidung_regeln": { kandidatAbKm: 60 },
  "state:unterkunft_entscheidungen": { entscheidungen: [{ id: "e1", mitarbeiterId: "bert-b", baustelle: "BS1", von: "2026-11-01", bis: "2026-11-30", wahl: "tankgeld", betrag: 150 }],
    kandidaten: [{ id: "k1", mitarbeiterId: "anna-a", baustelle: "BS1", von: "2026-11-01", bis: "2026-11-30" }] },
  "state:unterkunft_regeln": { vertragWarnTage: 30 },
  "state:unterkunft_vertraege": { vertraege: [{ id: "v1", unterkunftId: "h1", partner: "Erfunden GmbH", von: "2026-01-01", bis: "", betrag: 1234, nebenkosten: 100, kaution: 2468, status: "Aktiv" }] },
  "state:unterkunft_zahlungen": { zahlungen: [{ id: "z1", unterkunftId: "h1", vertragId: "v1", monat: "2026-11", betragSoll: 1234, betragIst: 0, status: "offen" }] },
  "state:unterkunft_zuordnungen": { zuordnungen: [{ id: "zu1", unterkunftId: "h1", baustelle: "BS1", von: "2026-11-01", bis: "", geplant: 4 }] },
  [KEY_NEU]: { probleme: [
    { id: "p1", maId: "anna-a", von: "Anna Arndt", haus: "Haus Alpha", text: "Anna Arndt: Heizung kalt", status: "offen", ts: "2026-11-10T08:00:00.000Z" },
    { id: "p2", maId: "bert-b", von: "Bert Brandt", haus: "Haus Beta", text: "Bert Brandt: Fenster klemmt", status: "erledigt", antwort: "repariert", ts: "2026-11-09T08:00:00.000Z" }] },
};
const setzen = (key, value, version = 1) => db.query(
  "insert into public.app_state (key, value, version) values ($1, $2, $3) on conflict (key) do update set value = excluded.value, version = excluded.version",
  [key, JSON.stringify(value), version]);
/** Un interrupteur read_from, posé puis RETIRÉ (les autres tests du fichier gardent le monde AUS). */
async function mitSchalter(name, fn) {
  await db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'an')) on conflict (key) do update set value = public.app_config.value || excluded.value", [name]);
  try { return await fn(); } finally { await db.query("update public.app_config set value = value - $1 where key = 'read_from'", [name]); }
}
const lies = async (key) => { const r = (await q("select value, version from public.app_state where key = $1", [key]))[0]; return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null; };

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ["20261111421600_s_chantier_unterkunft_monat_garde_schalter.sql"] })   // monde d'AVANT S-CHANTIER-08 (le vert d'après : unterkunft-monat-garde-pglite);
  // le miroir du domaine, allumé (en prod c'est un levier d'exploitation : app_config.kv_spiegel)
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
                  on conflict (key) do update set value = public.app_config.value || excluded.value`,
  [JSON.stringify(Object.fromEntries(["unterkunft", "unterkunft_entscheidungen", "unterkunft_regeln", "unterkunft_entscheidung_regeln",
    "unterkunft_vertraege", "unterkunft_zahlungen", "unterkunft_zuordnungen", "unterkunft_elmarke"].map((d) => [d, "an"])))]);
  await setzen("app:stammdaten", { firma: "Erfunden", schreibrechte: {}, mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" }] });
  for (const k of KEYS9) await setzen(k, WERTE[k]);
}, 120000);
afterAll(async () => { if (db) await db.close(); });

// ------------------------------------------------------------
//  ① LECTURE — trouvé JUSTE
// ------------------------------------------------------------
describe("uk · lecture des clés state:unterkunft* × 16 rôles (constat : juste)", () => {
  it("les 15 profils Dispo lisent les 8 clés d'avant (lesematrix « unterkunft.daten_lesen », décision W4 27.10) ; la 9e, state:unterkunft_probleme, ses 6 écrivains seulement (option b de M2) ; le Mitarbeiter n'en lit AUCUNE par REST", async () => {
    const gesehen = {};
    for (const r of ALLE) gesehen[r] = (await als(db, r, () => q("select key from public.app_state where key like 'state:unterkunft%'"))).length;
    console.log("[uk-droits ①] clés lues par REST :", JSON.stringify(gesehen));
    for (const r of DROLES) expect(gesehen[r], r).toBe(LESER_NEU.includes(r) ? 9 : 8);
    for (const r of DROLES) expect((await als(db, r, () => q("select key from public.app_state where key = any($1::text[])", [KEYS]))).length, `${r} lit les 8 clés d'avant`).toBe(8);
    for (const r of DROLES) expect((await als(db, r, () => q("select key from public.app_state where key = $1", [KEY_NEU]))).length, `${r} lit ${KEY_NEU}`).toBe(LESER_NEU.includes(r) ? 1 : 0);
    expect(gesehen.ma).toBe(0);
  });

  it("①bis la 9e clé, state:unterkunft_probleme : le Mitarbeiter n'a que SES signalements (part « teil », maId), jamais ceux du collègue", async () => {
    const r = await als(db, "ma", () => q("select public.app_state_eigen_lesen($1) r", [KEY_NEU]));
    const text = r[0].r.value;
    const v = JSON.parse(text);
    expect(v.probleme.map((p) => p.id)).toEqual(["p1"]);
    for (const verboten of ["Bert", "Fenster", "Haus Beta"]) expect(text.includes(verboten), verboten).toBe(false);
  });

  it("la part du Mitarbeiter (app_state_eigen_lesen) : SA maison seule, 6 champs, SES séjours — ni loyer, ni propriétaire, ni le collègue, ni l'autre maison", async () => {
    const teile = await als(db, "ma", () => q("select k, public.app_state_eigen_lesen(k) r from unnest($1::text[]) k", [KEYS]));
    const je = Object.fromEntries(teile.map((t) => [t.k, t.r]));
    for (const k of KEYS.filter((x) => x !== "state:unterkunft")) expect(je[k], k).toBeNull();
    const text = je["state:unterkunft"].value;
    const v = JSON.parse(text);
    expect(v.unterkuenfte.map((u) => u.id)).toEqual(["h1"]);
    expect(Object.keys(v.unterkuenfte[0]).sort()).toEqual(["adresse", "baustelle", "belegungen", "id", "kontakt", "name"]);
    expect(v.unterkuenfte[0].belegungen.map((b) => b.maId)).toEqual(["anna-a"]);
    for (const verboten of ["1234", "Erfunden GmbH", "geheim-notiz", "Bert", "Haus Beta", "v@erfunden.test"]) expect(text.includes(verboten), verboten).toBe(false);
  });

  it("kv_tabellen_lesen (SECURITY DEFINER, exécutable par authenticated) suit la RLS : MA = « eigen » pour state:unterkunft, « verweigert » pour les 7 autres", async () => {
    const z = await als(db, "ma", () => q("select key, quelle, da, coalesce(length(value), 0) n from public.kv_tabellen_lesen($1::text[])", [KEYS]));
    const je = Object.fromEntries(z.map((x) => [x.key, x]));
    expect(je["state:unterkunft"].quelle).toBe("eigen");
    for (const k of KEYS.filter((x) => x !== "state:unterkunft")) { expect(je[k].quelle, k).toBe("verweigert"); expect(je[k].n, k).toBe(0); }
    const d = await als(db, "lohn", () => q("select key, quelle from public.kv_tabellen_lesen($1::text[])", [KEYS]));
    expect(d.every((x) => x.quelle === "kv")).toBe(true);
  });
});

// ------------------------------------------------------------
//  ② ÉCRITURE — trouvé JUSTE (droits de prod)
// ------------------------------------------------------------
describe("uk · écriture des clés state:unterkunft* × 16 rôles (constat : juste)", () => {
  it("écrivent les 9 clés (dont state:unterkunft_probleme, ordre M2) : master, chefin, einsatzleiter, unterkunft, verwaltung, lnb (schreiben.unterkunft en prod) ; teamleiter : state:unterkunft et :elmarke (schreiben.plan, lacune voulue 20261027110200) ; les 9 autres : rien ; DELETE : personne", async () => {
    const voll = ["master", "chefin", "einsatzleiter", "unterkunft", "verwaltung", "lnb"];
    const bild = {};
    for (const r of ALLE) {
      await db.exec("begin");
      try {
        const u = await als(db, r, () => q("update public.app_state set value = value, version = version + 1 where key like 'state:unterkunft%' returning key"));
        const d = await als(db, r, () => q("delete from public.app_state where key like 'state:unterkunft%' returning key"));
        bild[r] = { u: u.map((x) => x.key).sort(), d: d.length };
      } finally { await db.exec("rollback"); }
    }
    console.log("[uk-droits ②] clés écrites :", JSON.stringify(Object.fromEntries(Object.entries(bild).map(([r, b]) => [r, b.u.length]))));
    for (const r of voll) expect(bild[r].u, r).toEqual([...KEYS9].sort());
    expect(bild.teamleiter.u).toEqual(["state:unterkunft", "state:unterkunft:elmarke"]);
    for (const r of ALLE.filter((x) => !voll.includes(x) && x !== "teamleiter")) expect(bild[r].u, r).toEqual([]);
    for (const r of ALLE) expect(bild[r].d, r).toBe(0);
  });

  it("②bis la 9e clé, state:unterkunft_probleme : le Mitarbeiter AJOUTE son signalement (statut offen, maId lui) ; il ne change pas un statut, ne signale pas au nom d'un autre, ne retire rien", async () => {
    const versuch = async (wert) => {
      await setzen(KEY_NEU, WERTE[KEY_NEU], 1);
      await db.exec("begin");
      try {
        return await als(db, "ma", async () => {
          await db.exec("savepoint s");
          try { await q("select public.app_state_eigen_schreiben($1, $2, 1) r", [KEY_NEU, JSON.stringify(wert)]); return "ok"; }
          catch (e) { return e.code || "err"; } finally { await db.exec("rollback to savepoint s"); }
        });
      } finally { await db.exec("rollback"); await setzen(KEY_NEU, WERTE[KEY_NEU], 1); }
    };
    const alt = WERTE[KEY_NEU].probleme;
    const neu = { id: "p3", maId: "anna-a", von: "Anna Arndt", text: "Anna Arndt: Wasser", status: "offen", ts: "2026-11-12T08:00:00.000Z" };
    const erg = {
      anhaengen: await versuch({ probleme: [...alt, neu] }),
      statusAendern: await versuch({ probleme: [{ ...alt[0], status: "erledigt" }, alt[1]] }),
      fuerAnderen: await versuch({ probleme: [...alt, { ...neu, id: "p4", maId: "bert-b", von: "Bert Brandt" }] }),
      gleichErledigt: await versuch({ probleme: [...alt, { ...neu, id: "p5", status: "erledigt" }] }),
      entfernen: await versuch({ probleme: [alt[1]] }),
    };
    // par REST (UPDATE direct) : 0 ligne — la porte du MA est app_state_eigen_schreiben, et elle seule
    const rest = await als(db, "ma", () => q("update public.app_state set value = value where key = $1 returning 1", [KEY_NEU]));
    console.log("[uk-droits ②bis] MA sur state:unterkunft_probleme (app_state_eigen_schreiben) :", JSON.stringify(erg), "· REST :", rest.length);
    expect(rest.length).toBe(0);
    expect(erg.anhaengen).toBe("ok");
    for (const k of ["statusAendern", "fuerAnderen", "gleichErledigt", "entfernen"]) expect(erg[k], k).not.toBe("ok");
  });

  it("le CAS du client tient au serveur : deux profils partent de la même version, un seul passe (0 ligne pour le second)", async () => {
    await setzen("state:unterkunft_zahlungen", WERTE["state:unterkunft_zahlungen"], 1);
    const cas = (wer, wert, v) => als(db, wer, () => q("update public.app_state set value = $1, version = $2 where key = 'state:unterkunft_zahlungen' and version = $3 returning version", [JSON.stringify(wert), v + 1, v]));
    const a = await cas("unterkunft", { zahlungen: [...WERTE["state:unterkunft_zahlungen"].zahlungen, { id: "zA", monat: "2026-12" }] }, 1);
    const b = await cas("verwaltung", { zahlungen: [...WERTE["state:unterkunft_zahlungen"].zahlungen, { id: "zB", monat: "2026-12" }] }, 1);
    expect(a.length).toBe(1); expect(b.length).toBe(0);
    expect((await lies("state:unterkunft_zahlungen")).value.zahlungen.map((z) => z.id)).toEqual(["z1", "zA"]);
  });
});

// ------------------------------------------------------------
//  ③ MIROIR — RLS trouvée JUSTE
// ------------------------------------------------------------
describe("uk · miroir unterkunft_kv_eintraege / _entscheidungen / _kandidaten (constat : juste)", () => {
  it("le miroir suit la clé : mêmes lecteurs que la RLS du KV (15 Dispo = tout, MA = 0), aucune écriture directe pour personne", async () => {
    const su = (await q("select (select count(*)::int from public.unterkunft_kv_eintraege) sp, (select count(*)::int from public.unterkunft_entscheidungen) e, (select count(*)::int from public.unterkunft_kandidaten) k"))[0];
    expect(su.sp).toBeGreaterThanOrEqual(8); expect(su.e).toBe(1); expect(su.k).toBe(1);
    for (const r of ALLE) {
      const x = (await als(db, r, () => q("select (select count(*)::int from public.unterkunft_kv_eintraege) sp, (select count(*)::int from public.unterkunft_entscheidungen) e, (select count(*)::int from public.unterkunft_kandidaten) k")))[0];
      expect(x, r).toEqual(r === "ma" ? { sp: 0, e: 0, k: 0 } : su);
      expect(await code(als(db, r, () => q("insert into public.unterkunft_kv_eintraege (quelle, teil, eintrag_id, daten) values ('state:unterkunft_zahlungen', '', 'x', '{}')"))), r).toBe("42501");
      expect((await als(db, r, () => q("update public.unterkunft_kv_eintraege set daten = '{}' returning 1"))).length, r).toBe(0);
      expect((await als(db, r, () => q("delete from public.unterkunft_entscheidungen returning 1"))).length, r).toBe(0);
    }
  });

  it("une clé demo:state:unterkunft* n'entre pas au miroir (la clé primaire de unterkunft_entscheidungen est `id` seul : elle écraserait la vraie ligne)", async () => {
    await setzen("demo:state:unterkunft_entscheidungen", { entscheidungen: [{ id: "e1", mitarbeiterId: "demo", wahl: "DEMO" }], kandidaten: [] });
    expect((await q("select wahl from public.unterkunft_entscheidungen where id = 'e1'"))[0].wahl).toBe("tankgeld");
    expect((await q("select count(*)::int n from public.unterkunft_kv_eintraege where quelle like 'demo:%'"))[0].n).toBe(0);
  });

  it("aucune fonction uk_* / _uk_* / kvs_unterkunft* / kvs_uk_* n'est exécutable par authenticated ni anon", async () => {
    const offen = await q(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
       where n.nspname = 'public' and p.proname ~ '^(_?uk_|kvs_unterkunft|kvs_uk_)'
         and (has_function_privilege('authenticated', p.oid, 'execute') or has_function_privilege('anon', p.oid, 'execute'))`);
    expect(offen.map((x) => x.proname)).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ④ uk-01 — LES LISTES DU DOMAINE NE SONT PAS SOUS LA LISTEN-WACHE
//  Règle du dépôt : « Verträge werden nie gelöscht », « Entscheidungen werden nie entfernt »
//  (src/lib/umzug/u8Domaenen.js l.73/82, repository.js l.921). Elle ne vit que dans le JS :
//  app_state_listen_wache garde 11 clés (ln, antraege, projekte…), aucune du logement. Une écriture
//  entière partie d'un état vieux — ou tout appel REST d'un des 6 profils écrivains — retire un
//  contrat, une échéance ou une décision sans geste nommé, sans Papierkorb.
// ------------------------------------------------------------
describe("uk-01 · state:unterkunft_vertraege / _zahlungen / _entscheidungen / _zuordnungen hors Listen-Wache", () => {
  const LISTEN = ["state:unterkunft", "state:unterkunft_vertraege", "state:unterkunft_zahlungen", "state:unterkunft_zuordnungen", "state:unterkunft_entscheidungen"];
  const leer = { "state:unterkunft": { unterkuenfte: [] }, "state:unterkunft_vertraege": { vertraege: [] }, "state:unterkunft_zahlungen": { zahlungen: [] },
    "state:unterkunft_zuordnungen": { zuordnungen: [] }, "state:unterkunft_entscheidungen": { entscheidungen: [], kandidaten: [] } };
  const leeren = async (wer, k) => {
    await setzen(k, WERTE[k], 1);
    try { return (await als(db, wer, () => q("update public.app_state set value = $1, version = version + 1 where key = $2 and version = 1 returning version", [JSON.stringify(leer[k]), k]))).length ? "ok" : "0"; }
    catch (e) { return e.code; }
    finally { await setzen(k, WERTE[k], 1); }
  };

  it("constat : app_state_listen_bewacht = false pour les 5 clés-listes ; la Verwaltung vide chacune d'un UPDATE (1 ligne, aucune erreur)", async () => {
    const bewacht = await q("select k, public.app_state_listen_bewacht(k) b from unnest($1::text[]) k", [LISTEN]);
    expect(bewacht.map((x) => x.b)).toEqual([false, false, false, false, false]);
    expect((await q("select count(distinct grundschluessel)::int n from public.app_state_listen_wache where scharf"))[0].n).toBe(10);
    const erg = {};
    for (const k of LISTEN) erg[k] = await leeren("verwaltung", k);
    console.log("[uk-01] UPDATE qui vide la liste, profil verwaltung :", JSON.stringify(erg));
    expect(Object.values(erg)).toEqual(["ok", "ok", "ok", "ok", "ok"]);
  });

  // uk-01 RESTE it.fails (décision M1 12.11, voie (ii)) : une ligne app_state_listen_wache en scharf = false n'est PAS un AUS,
  // c'est l'étage Papierkorb (20261030300000) — il DÉPOSE les retraits non annoncés ; il faudrait aussi élargir
  // papierkorb_domaene (unterkunft, unterkunft_*), sinon 23514 à chaque retrait. Tout vient en UNE migration à la bascule
  // (lignes scharf = true + domaine), avec src/lib/schrumpfRefus.js LISTEN_FORMEN (A.chef-lib) et les gestes annoncés du repository.
  it.fails("S-CHANTIER uk-01 : retirer un Vertrag / une Zahlung / une Entscheidung sans geste nommé est refusé (P0001 schrumpfen_verboten), comme pour state:projekte", async () => {
    for (const k of ["state:unterkunft_vertraege", "state:unterkunft_zahlungen", "state:unterkunft_entscheidungen"]) expect(await leeren("verwaltung", k), k).toBe("P0001");
  });
});

// ------------------------------------------------------------
//  ⑤ uk-02 — LA VERSION N'EST PAS TENUE PAR LE SERVEUR (KV entier, constaté sur les clés du logement)
//  Le CAS est entièrement à la charge du client (`where version = lu`, `version = lu + 1`, src/supabase.js l.398).
//  Le serveur accepte un UPDATE qui laisse la version où elle est, ou qui la fait RECULER.
//  Conséquences prouvées : (a) le CAS d'un autre poste passe par-dessus sans collision ;
//  (b) le miroir, gardé par « kv_version <= excluded.kv_version », cesse de suivre, sans ligne dans kv_spiegel_fehler.
// ------------------------------------------------------------
describe("uk-02 · version non montée / reculée : écrasement silencieux, miroir figé", () => {
  const K = "state:unterkunft_zahlungen";
  const mit = (ist) => ({ zahlungen: [{ ...WERTE[K].zahlungen[0], betragIst: ist }] });

  it("constat (a) : A écrit sans monter la version (reste 1) ; B, parti de la version 1 AVANT A, passe son CAS : la saisie de A a disparu, personne n'a vu de collision", async () => {
    await setzen(K, WERTE[K], 1);
    const a = await als(db, "unterkunft", () => q("update public.app_state set value = $1 where key = $2 returning version", [JSON.stringify(mit(500)), K]));
    expect(a.map((x) => Number(x.version))).toEqual([1]);
    const b = await als(db, "verwaltung", () => q("update public.app_state set value = $1, version = 2 where key = $2 and version = 1 returning version", [JSON.stringify(mit(0)), K]));
    expect(b.length).toBe(1);
    expect((await lies(K)).value.zahlungen[0].betragIst).toBe(0);
  });

  it("constat (b) : la version recule de 5 à 2 avec une valeur neuve — le KV porte 777, le miroir garde 111, kv_spiegel_fehler reste vide", async () => {
    await setzen(K, mit(111), 5);
    const vorFehler = (await q("select count(*)::int n from public.kv_spiegel_fehler"))[0].n;
    const r = await als(db, "unterkunft", () => q("update public.app_state set value = $1, version = 2 where key = $2 returning version", [JSON.stringify(mit(777)), K]));
    expect(r.map((x) => Number(x.version))).toEqual([2]);
    const sp = (await q("select daten ->> 'betragIst' ist, kv_version from public.unterkunft_kv_eintraege where quelle = $1 and eintrag_id = 'z1'", [K]))[0];
    console.log("[uk-02 b] KV betragIst = 777 (version 2) · miroir :", JSON.stringify(sp));
    expect((await lies(K)).value.zahlungen[0].betragIst).toBe(777);
    expect(sp.ist).toBe("111"); expect(Number(sp.kv_version)).toBe(5);
    expect((await q("select count(*)::int n from public.kv_spiegel_fehler"))[0].n).toBe(vorFehler);
  });

  it("S-CHANTIER uk-02 (a) (corrigé : 20261112418580 ②, read_from[\"app_state:version_halten\"] = an) : une valeur changée monte TOUJOURS la version côté serveur (le CAS d'un autre poste la voit)", async () => {
    await setzen(K, WERTE[K], 1);
    const a = await mitSchalter("app_state:version_halten", () => als(db, "unterkunft", () => q("update public.app_state set value = $1 where key = $2 returning version", [JSON.stringify(mit(500)), K])));
    expect(Number(a[0].version)).toBeGreaterThan(1);
  });

  it("S-CHANTIER uk-02 (b) (corrigé : 20261112418580 ②, read_from[\"app_state:version_halten\"] = an) : la version ne recule jamais ; après toute écriture le miroir dit la même chose que le KV", async () => {
    await setzen(K, mit(111), 5);
    await mitSchalter("app_state:version_halten", () => als(db, "unterkunft", () => q("update public.app_state set value = $1, version = 2 where key = $2", [JSON.stringify(mit(777)), K]))).catch(() => null);
    const kv = (await lies(K)).value.zahlungen[0].betragIst;
    const sp = (await q("select daten ->> 'betragIst' ist from public.unterkunft_kv_eintraege where quelle = $1 and eintrag_id = 'z1'", [K]))[0];
    expect(Number(sp.ist)).toBe(kv);
    expect(kv).toBe(777);
  });
});

// ------------------------------------------------------------
//  ⑥ TABLES RELATIONNELLES (copies mortes, AUD-D12-008) : la matrice des policies, lignes inventées.
//  ATTENTION : le décor rend à `authenticated` les droits de table sur TOUT (BRIEF) ; en prod, Q7
//  (20261104100000) les a RETIRÉS sur unterkuenfte, unterkunft_vertraege, _zahlungen, _zuordnungen.
//  Ce bloc ne juge donc que les POLICIES. uk-05 : la policy unterkuenfte_select montre au Mitarbeiter
//  le loyer et le propriétaire de SA maison, que la part KV lui cache — fermé en prod par le REVOKE seul.
// ------------------------------------------------------------
describe("uk · tables relationnelles du logement × 16 rôles (policies)", () => {
  const H1 = "00000000-0000-4000-8000-0000000000a1", H2 = "00000000-0000-4000-8000-0000000000a2";
  const ANNA = "00000000-0000-4000-8000-00000000aa01", BERT = "00000000-0000-4000-8000-00000000aa02";
  const V1 = "00000000-0000-4000-8000-0000000000c1", Z1 = "00000000-0000-4000-8000-0000000000d1";
  const TAB = ["unterkuenfte", "unterkunft_betten", "unterkunft_belegungen", "unterkunft_vertraege", "unterkunft_zahlungen", "unterkunft_zahlungseingaenge", "unterkunft_zuordnungen", "unterkunft_regeln"];
  const zaehlen = (wer) => als(db, wer, async () => { const o = {}; for (const t of TAB) o[t] = (await q(`select count(*)::int n from public.${t}`))[0].n; return o; });

  beforeAll(async () => {
    await db.query("insert into public.mitarbeiter (id, source_key, name) values ($1, 'anna-a', 'Anna Arndt'), ($2, 'bert-b', 'Bert Brandt')", [ANNA, BERT]);
    await db.query("insert into public.unterkuenfte (id, name, adresse, kosten_monat, eigentuemer) values ($1, 'Haus Alpha', 'Erfundene Str. 1', 1234, 'Erfunden GmbH'), ($2, 'Haus Beta', 'Andere Str. 2', 999, 'Y')", [H1, H2]);
    await db.query("insert into public.unterkunft_betten (unterkunft_id, name) values ($1, 'B1')", [H1]);
    await db.query("insert into public.unterkunft_belegungen (unterkunft_id, mitarbeiter_id, name, von) values ($1, $3, 'Anna Arndt', '2026-11-01'), ($1, $4, 'Bert Brandt', '2026-11-01'), ($2, $4, 'Bert Brandt', '2026-11-01')", [H1, H2, ANNA, BERT]);
    await db.query("insert into public.unterkunft_vertraege (id, unterkunft_id, partner, von, betrag, kaution) values ($1, $2, 'Erfunden GmbH', '2026-01-01', 1234, 2468)", [V1, H1]);
    await db.query("insert into public.unterkunft_zahlungen (id, unterkunft_id, vertrag_id, monat, betrag_soll) values ($1, $2, $3, '2026-11', 1234)", [Z1, H1, V1]);
    await db.query("insert into public.unterkunft_zahlungseingaenge (unterkunft_id, zahlung_id, monat, betrag, bezahlt_am) values ($1, $2, '2026-11', 600, '2026-11-05')", [H1, Z1]);
    await db.query("insert into public.unterkunft_zuordnungen (unterkunft_id, baustelle, von) values ($1, 'BS1', '2026-11-01')", [H1]);
    await db.query("insert into public.unterkunft_regeln (schluessel, wert) values ('vertragWarnTage', '30') on conflict do nothing");
  });

  it("constat : unterkunft.select (10 profils) lit tout ; projektmanager, lohn, kraftstoff, fuhrpark, material : 0 (sauf unterkunft_regeln, USING true) ; MA : sa maison et son séjour", async () => {
    const leser = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "verwaltung", "lnb", "qm"];
    const voll = { unterkuenfte: 2, unterkunft_betten: 1, unterkunft_belegungen: 3, unterkunft_vertraege: 1, unterkunft_zahlungen: 1, unterkunft_zahlungseingaenge: 1, unterkunft_zuordnungen: 1, unterkunft_regeln: 1 };
    const nichts = { ...Object.fromEntries(TAB.map((t) => [t, 0])), unterkunft_regeln: 1 };
    for (const r of DROLES) expect(await zaehlen(r), r).toEqual(leser.includes(r) ? voll : nichts);
    expect(await zaehlen("ma")).toEqual({ ...nichts, unterkuenfte: 1, unterkunft_belegungen: 1 });
  });

  it("constat : écrivent (INSERT d'une Zahlungseingang) les 5 profils unterkunft.write ; les 11 autres : 42501", async () => {
    const schreiber = ["master", "chefin", "einsatzleiter", "unterkunft", "verwaltung"];
    for (const r of ALLE) {
      await db.exec("begin");
      try {
        const c = await als(db, r, async () => {
          await db.exec("savepoint s");
          try { await q("insert into public.unterkunft_zahlungseingaenge (unterkunft_id, zahlung_id, monat, betrag, bezahlt_am) values ($1, $2, '2026-11', 1, '2026-11-06')", [H1, Z1]); return "ok"; }
          catch (e) { return e.code; } finally { await db.exec("rollback to savepoint s"); }
        });
        expect(c, r).toBe(schreiber.includes(r) ? "ok" : "42501");
      } finally { await db.exec("rollback"); }
    }
  });

  it("constat uk-05 : par la policy unterkuenfte_select, le Mitarbeiter lit kosten_monat = 1234 et eigentuemer de SA maison (la part KV ne rend ni l'un ni l'autre)", async () => {
    const z = await als(db, "ma", () => q("select name, kosten_monat::int k, eigentuemer from public.unterkuenfte"));
    expect(z).toEqual([{ name: "Haus Alpha", k: 1234, eigentuemer: "Erfunden GmbH" }]);
  });

  // uk-05 · 12.11.2026 (décision M2 (a), relayée par M1) : une policy filtre des LIGNES, elle ne masque pas de colonnes.
  // L'ancien it.fails (« le MA voit sa maison, loyer et propriétaire à null ») était impossible par RLS (sonde : 0 ligne).
  // Réécrit sur ce que la RLS permet et que S-CHANTIER-04 (20261111421500, interrupteur AN) donne : 0 ligne au MA,
  // donc 0 loyer et 0 propriétaire ; TÉMOIN de non-vacuité : les lignes existent, et un lecteur unterkunft.select les lit.
  it("S-CHANTIER uk-05 (corrigé : S-CHANTIER-04, 20261111421500, sous read_from[\"chantier:spiegel_lesen_wie_kv\"] = an) : le Mitarbeiter ne lit par la table ni le loyer ni le propriétaire — et les lignes existent", async () => {
    const temoin = (await q("select count(*)::int n from public.unterkuenfte where kosten_monat is not null and eigentuemer is not null"))[0].n;
    expect(temoin).toBe(2);   // non-vacuité : 2 maisons, loyer ET propriétaire posés
    const { ma, leser } = await mitSchalter("chantier:spiegel_lesen_wie_kv", async () => ({
      ma: await als(db, "ma", () => q("select kosten_monat, eigentuemer from public.unterkuenfte")),
      leser: await als(db, "unterkunft", () => q("select kosten_monat, eigentuemer from public.unterkuenfte where kosten_monat is not null and eigentuemer is not null")) }));
    expect(ma.filter((x) => x.kosten_monat != null).length).toBe(0);
    expect(ma.filter((x) => x.eigentuemer != null).length).toBe(0);
    expect(leser.length).toBe(2);   // la table n'est pas fermée à tous : unterkunft.select la lit entière
  });

});

// ------------------------------------------------------------
//  ⑦ uk-08 — LE VERROU DU MOIS CLOS NE VIT QUE DANS LE JS (repository.js l.61 `monatSperrePruefen`).
//  Le serveur garde le mois clos pour le Lohnabzug (trigger lohndroits_lohnabzug_monat_garde), pas pour
//  le logement : une Entscheidung (Tankgeld, montant) ou une échéance d'un mois CLOS se réécrit par REST.
//  Constat de droit seulement — aucun calcul n'est touché ni proposé.
// ------------------------------------------------------------
describe("uk-08 · mois clos : aucune garde serveur sur state:unterkunft_entscheidungen / _zahlungen", () => {
  const OKT = { entscheidungen: [{ id: "e-okt", mitarbeiterId: "bert-b", baustelle: "BS1", von: "2026-10-01", bis: "2026-10-31", wahl: "tankgeld", betrag: 150 }], kandidaten: [] };
  const umschreiben = async () => {
    await setzen("state:monatsabschluss", { "2026-10": { status: "geschlossen", geschlossenAm: "2026-11-03T08:00:00.000Z", von: "Erfunden" } });
    await setzen("state:unterkunft_entscheidungen", OKT, 1);
    const neu = { entscheidungen: [{ ...OKT.entscheidungen[0], betrag: 999 }], kandidaten: [] };
    try { return (await als(db, "lnb", () => q("update public.app_state set value = $1, version = 2 where key = 'state:unterkunft_entscheidungen' and version = 1 returning version", [JSON.stringify(neu)]))).length ? "ok" : "0"; }
    catch (e) { return e.code; }
  };

  it("constat : octobre 2026 clos — le profil lnb réécrit le montant d'une Entscheidung d'octobre (150 → 999) : 1 ligne, aucune erreur", async () => {
    expect(await umschreiben()).toBe("ok");
    expect((await lies("state:unterkunft_entscheidungen")).value.entscheidungen[0].betrag).toBe(999);
    const garden = await q("select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname ~ 'unterkunft|uk_'");
    expect(garden).toEqual([]);
  });

  // zéro rouge ④ (12.11, M1.ba-13) : ex-`it.fails`, retourné. Ce banc monte le monde SANS 20261111421600 (beforeAll,
  // `ohne`) : il y CONTRÔLE le défaut d'avant. Le vert d'après (AVEC la migration) : unterkunft-monat-garde-pglite.
  it("S-CHANTIER-08 (uk-08), contrôle du monde SANS 421600 : le serveur n'y refuse PAS de changer une Entscheidung dont le mois est clos", async () => {
    expect(await umschreiben()).toBe("ok");
  });
});

// rappel : les 16 comptes du décor
it("uk · le décor porte bien 16 comptes", () => { expect(Object.keys(KONTEN).length).toBe(16); });
