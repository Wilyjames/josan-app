// ============================================================
//  LOT J · 11.11.2026 — GELD-SICHT : l'argent ne voyage que vers ceux qui ont
//  le droit de le lire. Migrations 20261111109000 (droits) et 20261111109100
//  (interrupteur, masques Mietmaterial et Vorschuss).
//
//  AUFBAU. PGlite, TOUTES les migrations SAUF ces deux-là ; un Lager avec deux
//  locations (prix, Kaution, coût final, Mietschein) et leur trace d'audit ;
//  trois demandes (deux Vorschuss, un Tausch). On mesure dans la MÊME base :
//   AVANT   — ce que chaque compte reçoit aujourd'hui (ligne, part, porte des tables) ;
//   AUS     — après les migrations (posées deux fois : rejouables), interrupteur
//             absent : PARITÉ EXACTE avec AVANT, compte par compte, clé par clé ;
//   EIN     — material : qui n'a pas material.miete_geld ne REÇOIT plus aucun
//             montant du Mietmaterial (ni par la ligne, ni par la part, ni par
//             la porte des tables) et garde tout le reste ; vorschuss : le
//             montant d'un autre suit antraege.vorschuss_betrag_sehen ;
//   RETOUR  — interrupteur retiré : de nouveau AVANT, à l'identique.
//  Plus : parité de la semence material.miete_geld avec MIETE_GELD_ROLLEN, une
//  écriture d'un profil sans montants ne perd aucun prix, le Mitarbeiter inchangé.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { MIETE_GELD_ROLLEN } from "../../modules/material/miete.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const MIGRATIONEN = ["20261111109000_geld_sicht_rechte.sql", "20261111109100_geld_sicht_schalter.sql"];
const MAT = "state:material";
const SON = "state:sonstige_antraege";
const DISPO = ["teamleiter", "qm", "einsatzleiter", "material", "fuhrpark", "lohn", "chefin", "verwaltung"];
const OHNE_MIETE_GELD = ["teamleiter", "qm", "verwaltung"];
/** Fuhrpark : pas un profil d'argent, mais il ÉCRIT les locations (schreiben.material) — il doit lire ce qu'il écrit. */
const SCHREIBT_MIETE_OHNE_GELD = ["fuhrpark"];
const uuid = (n) => `00000000-0000-4000-8000-00000000${String(n).padStart(4, "0")}`;
const KONTO = Object.fromEntries(DISPO.map((d, i) => [d, uuid(100 + i)]));
const MA1 = uuid(1); const MA2 = uuid(2);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

const MIETE = [
  { id: "mi-1", bezeichnung: "Minibagger 1,7 t", menge: 1, vermieter: { name: "Muster-Verleih", kontakt: "0000 111" }, baustelle: "BS-014 Nordring",
    beginn: "2026-11-01", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: 45.67, nebenkosten: [{ id: "k", art: "kaution", betrag: 512.34 }],
    vertragNr: "MS-0042", anhangId: "file-mietschein-1", anhangName: "Mietschein-4567.pdf", status: "im_einsatz", endkosten: null, angelegtVon: "Mona Lager" },
  { id: "mi-2", bezeichnung: "Stromaggregat", menge: 2, vermieter: { name: "Beispiel Mietpark" }, baustelle: "BS-021 Hafenblock",
    beginn: "2026-10-20", rueckgabeGeplant: "2026-10-30", rueckgabeIst: "2026-10-31", rueckgabeVon: "Mona Lager", preisArt: "pauschal", preis: 321.09,
    endkosten: 987.65, nebenkosten: [], status: "zurueckgegeben" }];
/** Ce qu'aucun profil sans material.miete_geld ne doit recevoir (EIN). */
const GELD_ZEUGEN = ["45.67", "512.34", "321.09", "987.65", "file-mietschein-1", "Mietschein-4567.pdf", "77.01", "66.02"];
const WERT = () => ({
  inventar: [{ id: "i1", name: "Absperrgitter", preis: 10 }],
  bewegungen: [{ id: "b1", artikelId: "i1", typ: "ausgabe", menge: 2, baustelle: "BS-014 Nordring", empfaenger: "Anna Muster", empfaengerId: "m-1", wer: "Lager" }],
  rueckgaben: [{ id: "r1", artikelId: "i1", baustelle: "BS-014 Nordring", menge: 1, maId: "m-1", maName: "Anna Muster", status: "offen" }],
  verbrauch: [], nichtErhalten: [],
  audit: [
    { id: "a1", aktion: "ausgabe_gebucht", wer: "Anna Muster", maId: "m-1" },
    { id: "a2", aktion: "miete_angelegt", zielId: "mi-1", wer: "Mona Lager", vorher: null, nachher: { ...MIETE[0], preis: 77.01 } },
    { id: "a3", aktion: "miete_geaendert", zielId: "mi-1", wer: "Mona Lager", vorher: { id: "mi-1", bezeichnung: "Minibagger", preis: 66.02, nebenkosten: [{ betrag: 512.34 }] }, nachher: { id: "mi-1", bezeichnung: "Minibagger 1,7 t", preis: 45.67 } },
    { id: "a4", aktion: "miete_rueckgabe_bestaetigt", zielId: "mi-2", wer: "Mona Lager", vorher: { status: "im_einsatz", rueckgabeIst: null }, nachher: { status: "zurueckgegeben", rueckgabeIst: "2026-10-31", endkosten: 987.65, tage: 12 } },
    { id: "a5", aktion: "artikel_geaendert", wer: "Mona Lager", vorher: { preis: 9 }, nachher: { preis: 10 } }],
  qrEinzelKategorien: { absperrung: true },
  miete: MIETE,
});
const SONST = () => ({
  antraege: [
    { id: "v1", typ: "vorschuss", mitarbeiterId: "m-1", name: "Anna Muster", betrag: 431.5, grund: "Auto", status: "offen", abzugMonat: "2026-12", abzugBetrag: 431.5 },
    { id: "v2", typ: "vorschuss", mitarbeiterId: "m-2", name: "Bert Beispiel", betrag: 275.25, grund: "Umzug", status: "offen" },
    { id: "t1", typ: "tausch", mitarbeiterId: "m-2", zielMitarbeiterId: "m-1", name: "Bert Beispiel", status: "offen" }],
  checkins: [],
});

async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** Ce que le compte lit de la clé : la ligne (RLS), sinon sa part — comme supabase.js#get. */
const liest = (sub, key) => als(sub, async () => {
  const z = await q("select value from public.app_state where key = $1", [key]);
  if (z.length) return { quelle: "zeile", wert: JSON.parse(z[0].value) };
  const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", [key]);
  return { quelle: "teil", wert: r && r.value != null ? JSON.parse(r.value) : null };
});
/** La porte des tables (celle que le client lit en Production), sa mémoire comprise. */
const tuer = (sub, key) => als(sub, async () => {
  const z = await q("select value from public.kv_tabellen_lesen(array[$1]::text[])", [key]);
  return z.length && z[0].value != null ? JSON.parse(z[0].value) : null;
});
const alleKonten = () => [...DISPO.map((d) => [d, KONTO[d]]), ["ma1", MA1], ["ma2", MA2]];
async function messen() {
  const aus = {};
  for (const [n, sub] of alleKonten()) {
    aus[n] = { mat: await liest(sub, MAT), matTuer: await tuer(sub, MAT), son: await liest(sub, SON), sonTuer: await tuer(sub, SON),
      schreibbar: await als(sub, async () => (await q("select public.app_state_schreibbar($1) s", [MAT]))[0].s) };
  }
  return aus;
}
const schalter = async (teil, an) => q(an
  ? `update public.app_config set value = value || '{"geld_sicht.${teil}": "ein"}'::jsonb where key = 'read_from'`
  : `update public.app_config set value = value - 'geld_sicht.${teil}' where key = 'read_from'`);
const nachId = (liste) => Object.fromEntries((liste || []).map((e) => [e.id, e]));
const ohneGeld = (m) => { const k = { ...m }; for (const f of ["preis", "nebenkosten", "endkosten", "anhangId", "anhangName"]) delete k[f]; return k; };

const stand = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  for (const m of MIGRATIONEN) expect(alle, "la migration est dans le dossier").toContain(m);
  for (const f of alle) if (!MIGRATIONEN.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [sub, ref, name] of [[MA1, "m-1", "Anna Muster"], [MA2, "m-2", "Bert Beispiel"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, ref + "@lotj.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)", [sub, ref + "@lotj.test", ref, name]);
  }
  for (const d of DISPO) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@lotj.test"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@lotj.test", d]);
  }
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  // Comme en Production (supabase/baseline/rollenrechte-produktion.json) : le Fuhrpark écrit le Lager, sans être un profil d'argent.
  await q("insert into public.role_permissions (rolle, permission) values ('fuhrpark', 'schreiben.material') on conflict do nothing");
  for (const [k, w] of [[MAT, WERT()], [SON, SONST()]])
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(w)]);
  stand.vorher = await messen();
  stand.specVorher = await q("select grundschluessel, spec from public.app_state_eigen_spec where grundschluessel in ($1, $2) order by 1", [MAT, SON]);
  stand.matrixVorher = await q("select grundschluessel, permission, scharf from public.app_state_lesematrix where grundschluessel in ($1, $2) order by 1", [MAT, SON]);
  for (const m of MIGRATIONEN) await spielen(db, m);
  for (const m of MIGRATIONEN) await spielen(db, m);   // rejouables
  stand.aus = await messen();
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("LOT J · droits semés à parité", () => {
  it("material.miete_geld : exactement les profils de MIETE_GELD_ROLLEN", async () => {
    const r = await q("select rolle::text rolle from public.role_permissions where permission = 'material.miete_geld'");
    expect(r.map((x) => ROLLE_ZU_DROLE[x.rolle]).sort()).toEqual([...MIETE_GELD_ROLLEN].sort());
  });
  it("antraege.vorschuss_betrag_sehen : administrator, geschaeftsfuehrung, lohn — les porteurs de lohn.betraege_lesen", async () => {
    const neu = (await q("select rolle::text rolle from public.role_permissions where permission = 'antraege.vorschuss_betrag_sehen' order by 1")).map((x) => x.rolle);
    const alt = (await q("select rolle::text rolle from public.role_permissions where permission = 'lohn.betraege_lesen' order by 1")).map((x) => x.rolle);
    expect(neu).toEqual(["administrator", "geschaeftsfuehrung", "lohn"]);
    expect(neu).toEqual(alt);
  });
  it("un second passage ne rend pas un droit retiré par le propriétaire", async () => {
    await q("begin");
    await q("delete from public.role_permissions where permission = 'material.miete_geld' and rolle = 'einsatzleiter'");
    await spielen(db, MIGRATIONEN[0]);
    const r = await q("select 1 from public.role_permissions where permission = 'material.miete_geld' and rolle = 'einsatzleiter'");
    await q("rollback");
    expect(r.length).toBe(0);
  });
  // FAUTE J-D1 (A.q-dette, 11.11) : sans ligne de catalogue, l'écran « Rechte » ne montre pas le droit.
  it("J-D1 : chaque droit a sa ligne rechte_katalog (art sonder, standard = la semence, master unentziehbar)", async () => {
    const r = await q("select recht, art, gruppe, standard, unentziehbar from public.rechte_katalog where recht in ('material.miete_geld', 'antraege.vorschuss_betrag_sehen') order by recht");
    expect(r.map((x) => x.recht)).toEqual(["antraege.vorschuss_betrag_sehen", "material.miete_geld"]);
    expect(r.map((x) => x.art)).toEqual(["sonder", "sonder"]);
    expect([...r[0].standard].sort()).toEqual(["chefin", "lohn", "master"]);
    expect([...r[1].standard].sort()).toEqual([...MIETE_GELD_ROLLEN].sort());
    for (const x of r) expect(x.unentziehbar).toEqual(["master"]);
  });
  // FAUTE J-D2 (A.q-dette, 11.11) : la semence suit les porteurs VIVANTS de lohn.betraege_lesen — un rôle à qui
  // le propriétaire l'a donné dans l'écran des droits ne perd pas le montant à la bascule. L'Einsatzleitung jamais (G40).
  it("J-D2 : antraege.vorschuss_betrag_sehen est semé depuis les porteurs d'aujourd'hui de lohn.betraege_lesen, sans l'Einsatzleitung", async () => {
    await q("begin");
    await q("delete from public.role_permissions where permission = 'antraege.vorschuss_betrag_sehen'");
    await q("insert into public.role_permissions (rolle, permission) values ('verwaltung', 'lohn.betraege_lesen'), ('einsatzleiter', 'lohn.betraege_lesen') on conflict do nothing");
    await spielen(db, MIGRATIONEN[0]);
    const r = (await q("select rolle::text rolle from public.role_permissions where permission = 'antraege.vorschuss_betrag_sehen' order by 1")).map((x) => x.rolle);
    await q("rollback");
    expect(r).toEqual(["administrator", "geschaeftsfuehrung", "lohn", "verwaltung"]);
  });
});

describe("LOT J · interrupteur AUS = aujourd'hui, à l'identique", () => {
  it("AVANT : le montant du Mietmaterial arrivait à Teamleiter, QM, Fuhrpark, Verwaltung (le rouge)", () => {
    for (const d of [...OHNE_MIETE_GELD, ...SCHREIBT_MIETE_OHNE_GELD]) {
      expect(stand.vorher[d].mat.quelle, d).toBe("zeile");
      expect(stand.vorher[d].mat.wert.miete, d).toEqual(MIETE);
      expect(JSON.stringify(stand.vorher[d].matTuer), d).toContain("512.34");
    }
  });
  it("AUS : chaque compte reçoit exactement ce qu'il recevait (ligne, part, porte, écriture)", () => {
    expect(stand.aus).toEqual(stand.vorher);
  });
  it("AUS : la matrice de state:material est désarmée, celle du Vorschuss et sa règle n'ont pas bougé", async () => {
    const m = await q("select grundschluessel, permission, scharf from public.app_state_lesematrix where grundschluessel in ($1, $2) order by 1", [MAT, SON]);
    expect(m.find((x) => x.grundschluessel === MAT)).toEqual({ grundschluessel: MAT, permission: "material.miete_geld|schreiben.material", scharf: false });
    expect(m.filter((x) => x.grundschluessel === SON)).toEqual(stand.matrixVorher.filter((x) => x.grundschluessel === SON));
    const s = await q("select grundschluessel, spec from public.app_state_eigen_spec where grundschluessel in ($1, $2) order by 1", [MAT, SON]);
    expect(s.find((x) => x.grundschluessel === SON)).toEqual(stand.specVorher.find((x) => x.grundschluessel === SON));
    const alt = stand.specVorher.find((x) => x.grundschluessel === MAT).spec;
    const neu = s.find((x) => x.grundschluessel === MAT).spec;
    expect(neu.ma, "la part du Mitarbeiter n'a pas bougé").toEqual(alt.ma);
    expect(neu, "AUS : la spec de state:material est celle d'avant le lot (la règle « schreiben » / « ohne » n'existe qu'EIN)").toEqual(alt);
  });
  it("un autre interrupteur qui bouge n'écrit rien dans la matrice ni les specs", async () => {
    const [{ r }] = await q("select public.geld_sicht_abgleichen() r");
    expect(r.geaendert).toEqual({ material_zeile: 0, material_spec: 0, vorschuss_zeile: 0, vorschuss_spec: 0 });
    await q(`update public.app_config set value = value || '{"irgendwas": "an"}'::jsonb where key = 'read_from'`);
    expect(await messen()).toEqual(stand.vorher);
    await q("update public.app_config set value = value - 'irgendwas' where key = 'read_from'");
  });
});

describe("LOT J · F3 — geld_sicht.material EIN : les montants du Mietmaterial ne partent plus", () => {
  let ein;
  beforeAll(async () => { await schalter("material", true); ein = await messen(); }, 120000);
  afterAll(async () => { await schalter("material", false); });

  it("qui porte material.miete_geld lit la ligne entière, comme avant", () => {
    for (const d of ["einsatzleiter", "material", "lohn", "chefin"]) expect(ein[d], d).toEqual(stand.vorher[d]);
  });
  it("qui ÉCRIT les locations sans être un profil d'argent (Fuhrpark, schreiben.material) lit encore la ligne entière : rien ne lui est retiré", () => {
    for (const d of SCHREIBT_MIETE_OHNE_GELD) { expect(ein[d].mat.quelle, d).toBe("zeile"); expect(ein[d], d).toEqual(stand.vorher[d]); }
  });
  it("Teamleiter, QM, Verwaltung : aucun montant, par aucune voie", () => {
    for (const d of OHNE_MIETE_GELD) {
      expect(ein[d].mat.quelle, d).toBe("teil");
      for (const voie of [ein[d].mat.wert, ein[d].matTuer]) {
        const t = JSON.stringify(voie);
        for (const z of GELD_ZEUGEN) expect(t.includes(z), `${d} reçoit encore ${z}`).toBe(false);
      }
    }
  });
  it("…et ils gardent TOUT le reste : la location sans ses montants, le Lager entier, l'audit", () => {
    const voll = WERT();
    for (const d of OHNE_MIETE_GELD) {
      for (const w of [ein[d].mat.wert, ein[d].matTuer]) {
        expect(w.miete, d).toEqual(MIETE.map(ohneGeld));
        for (const k of ["inventar", "bewegungen", "rueckgaben", "verbrauch", "nichtErhalten", "qrEinzelKategorien"]) expect(w[k], d + " " + k).toEqual(voll[k]);
        const a = nachId(w.audit);
        expect(a.a1, d).toEqual(voll.audit[0]);
        expect(a.a5, "une ligne d'audit hors location garde son prix d'article").toEqual(voll.audit[4]);
        expect(a.a2.nachher, d).toEqual(ohneGeld(voll.audit[1].nachher));
        expect(a.a3.vorher, d).toEqual({ id: "mi-1", bezeichnung: "Minibagger" });
        expect(a.a4.nachher, d).toEqual({ status: "zurueckgegeben", rueckgabeIst: "2026-10-31", tage: 12 });
        expect(w.audit.length, d).toBe(voll.audit.length);
      }
    }
  });
  it("le Mitarbeiter : sa part n'a pas bougé (toujours sans « miete »)", () => {
    for (const n of ["ma1", "ma2"]) { expect(ein[n], n).toEqual(stand.vorher[n]); expect(ein[n].mat.wert.miete, n).toBeUndefined(); }
  });
  it("le droit d'écrire ne bouge pour personne", () => {
    for (const [n] of alleKonten()) expect(ein[n].schreibbar, n).toBe(stand.vorher[n].schreibbar);
    expect(ein.fuhrpark.schreibbar, "Fuhrpark écrit le Lager (schreiben.material)").toBe(true);
  });
  /** Comme la porte du magasin : la ligne si le compte la lit (upsert REST, RLS), sinon sa part (app_state_eigen_schreiben). */
  const schreibt = (sub, wert) => als(sub, async () => {
    const z = await q("select version from public.app_state where key = $1", [MAT]);
    if (z.length) { const r = await q("update public.app_state set value = $2, version = version + 1 where key = $1 returning version", [MAT, JSON.stringify(wert)]); return r.length ? "zeile" : "abgewiesen"; }
    const [{ version }] = await q("select (public.app_state_eigen_lesen($1) ->> 'version')::bigint version", [MAT]);
    await q("select public.app_state_eigen_schreiben($1, $2, $3)", [MAT, JSON.stringify(wert), version]);
    return "teil";
  });
  const gespeichert = async () => JSON.parse((await q("select value from public.app_state where key = $1", [MAT]))[0].value);
  it("Fuhrpark saisit une location neuve (prix, Kaution, Mietschein) : elle est enregistrée TELLE QUELLE — aucun montant perdu", async () => {
    await q("begin");
    try {
      const w = (await liest(KONTO.fuhrpark, MAT)).wert;
      const neu = { id: "mi-3", bezeichnung: "Rüttelplatte", menge: 1, vermieter: { name: "Muster-Verleih" }, baustelle: "BS-014 Nordring", beginn: "2026-11-10",
        rueckgabeGeplant: "2026-11-14", preisArt: "tag", preis: 38.5, nebenkosten: [{ id: "nk1", art: "kaution", betrag: 150 }], endkosten: null,
        anhangId: "file-mietschein-3", anhangName: "Mietschein-3.pdf", status: "im_einsatz" };
      w.miete = [...w.miete, neu];
      w.audit = [...w.audit, { id: "a6", aktion: "miete_angelegt", zielId: "mi-3", wer: "fuhrpark", vorher: null, nachher: neu }];
      await schreibt(KONTO.fuhrpark, w);
      const voll = await gespeichert();
      expect(nachId(voll.miete)["mi-3"]).toEqual(neu);
      expect(nachId(voll.audit).a6.nachher).toEqual(neu);
      expect(nachId(voll.miete)["mi-1"]).toEqual(MIETE[0]);
    } finally { await q("rollback"); }
  });
  it("Fuhrpark confirme une Rückgabe : l'Endkosten qu'il calcule est enregistré, pas vidé ; le prix reste", async () => {
    await q("begin");
    try {
      const w = (await liest(KONTO.fuhrpark, MAT)).wert;
      w.miete = w.miete.map((m) => (m.id === "mi-1" ? { ...m, rueckgabeIst: "2026-11-10", status: "zurueckgegeben", endkosten: 456.7 } : m));
      w.audit = [...w.audit, { id: "a7", aktion: "miete_rueckgabe_bestaetigt", zielId: "mi-1", wer: "fuhrpark", vorher: { status: "im_einsatz", rueckgabeIst: null }, nachher: { status: "zurueckgegeben", rueckgabeIst: "2026-11-10", endkosten: 456.7, tage: 10 } }];
      await schreibt(KONTO.fuhrpark, w);
      const voll = await gespeichert();
      expect(nachId(voll.miete)["mi-1"]).toEqual({ ...MIETE[0], rueckgabeIst: "2026-11-10", status: "zurueckgegeben", endkosten: 456.7 });
      expect(nachId(voll.audit).a7.nachher.endkosten).toBe(456.7);
    } finally { await q("rollback"); }
  });
  it("un profil qui écrit le Lager par sa part SANS écrire les locations ne perd aucun prix : les champs cachés reviennent du serveur", async () => {
    await q("begin");
    try {
      // un droit d'écriture du Lager autre que schreiben.material (ici : ce que la matrice d'écriture accepte pour ce compte)
      await q("insert into public.role_permissions (rolle, permission) select 'verwaltung', p from unnest(array['schreiben.verwaltung']) p on conflict do nothing");
      const darf = await als(KONTO.verwaltung, async () => (await q("select public.app_state_schreibbar($1) s", [MAT]))[0].s);
      expect(darf, "le monde d'essai donne à la Verwaltung l'écriture du Lager").toBe(true);
      const teil = (await liest(KONTO.verwaltung, MAT)).wert;
      expect(teil.miete[0].preis).toBeUndefined();
      teil.rueckgaben = [...teil.rueckgaben, { id: "r9", artikelId: "i1", baustelle: "BS-014 Nordring", menge: 1, maId: "m-2", maName: "Bert Beispiel", status: "offen" }];
      expect(await schreibt(KONTO.verwaltung, teil)).toBe("teil");
      const voll = await gespeichert();
      expect(voll.miete).toEqual(MIETE);
      expect(voll.audit).toEqual(WERT().audit);
      expect(voll.rueckgaben.length).toBe(2);
    } finally { await q("rollback"); }
  });
  it("le droit décide, pas le profil : le Teamleiter à qui l'administrateur donne material.miete_geld relit la ligne", async () => {
    await q("begin");
    try {
      await q("insert into public.role_permissions (rolle, permission) values ('teamleiter', 'material.miete_geld')");
      expect(await liest(KONTO.teamleiter, MAT)).toEqual(stand.vorher.teamleiter.mat);
    } finally { await q("rollback"); }
  });
});

describe("LOT J · F4 — geld_sicht.vorschuss EIN : le montant suit antraege.vorschuss_betrag_sehen", () => {
  it("AVANT / AUS : le montant d'un autre est déjà masqué pour qui n'a pas lohn.betraege_lesen", () => {
    for (const d of ["teamleiter", "einsatzleiter", "verwaltung", "qm"]) {
      const v = nachId(stand.aus[d].son.wert.antraege);
      expect(v.v1.betrag, d).toBeUndefined(); expect(v.v2.betrag, d).toBeUndefined(); expect(v.v1.abzugBetrag, d).toBeUndefined();
      expect(v.v1.grund, d).toBe("Auto");
    }
    expect(nachId(stand.aus.lohn.son.wert.antraege).v2.betrag).toBe(275.25);
  });
  it("EIN, semence intacte : personne ne reçoit ni plus ni moins (les trois mêmes rôles portent les deux droits)", async () => {
    await schalter("vorschuss", true);
    try {
      const m = await q("select permission from public.app_state_lesematrix where grundschluessel = $1", [SON]);
      expect(m[0].permission).toBe("antraege.vorschuss_betrag_sehen");
      expect(await messen()).toEqual(stand.vorher);
    } finally { await schalter("vorschuss", false); }
  });
  it("EIN : un profil qui porte lohn.betraege_lesen SANS le droit neuf ne reçoit plus le montant ; avec le droit neuf seul, il le reçoit", async () => {
    await q("begin");
    try {
      await schalter("vorschuss", true);
      await q("delete from public.role_permissions where permission = 'antraege.vorschuss_betrag_sehen' and rolle = 'lohn'");
      await q("insert into public.role_permissions (rolle, permission) values ('verwaltung', 'antraege.vorschuss_betrag_sehen')");
      for (const voie of [(await liest(KONTO.lohn, SON)).wert, await tuer(KONTO.lohn, SON)]) {
        const t = JSON.stringify(voie);
        expect(t.includes("431.5") || t.includes("275.25"), "Lohn sans le droit neuf").toBe(false);
        expect(voie.antraege.length).toBe(3);
      }
      expect(nachId((await liest(KONTO.verwaltung, SON)).wert.antraege).v2.betrag).toBe(275.25);
      // le demandeur lit toujours le sien, jamais celui d'un autre
      const ma = nachId((await liest(MA1, SON)).wert.antraege);
      expect(ma.v1.betrag).toBe(431.5);
      expect(ma.v2).toBeUndefined();
    } finally { await q("rollback"); }
  });
});

describe("LOT J · RETOUR — les interrupteurs retirés rendent aujourd'hui", () => {
  it("après EIN puis AUS des deux parties : parité exacte avec AVANT, matrice et spec comprises", async () => {
    await schalter("material", true); await schalter("vorschuss", true);
    await schalter("material", false); await schalter("vorschuss", false);
    expect(await messen()).toEqual(stand.vorher);
    const m = await q("select grundschluessel, permission, scharf from public.app_state_lesematrix where grundschluessel = $1", [SON]);
    expect(m).toEqual(stand.matrixVorher.filter((x) => x.grundschluessel === SON));
    const s = await q("select grundschluessel, spec from public.app_state_eigen_spec where grundschluessel in ($1, $2) order by 1", [MAT, SON]);
    expect(s).toEqual(stand.specVorher);
  });
});
