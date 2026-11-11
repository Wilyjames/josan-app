// ============================================================
//  M2.S-CHANTIER · domaine « dateien » (11.11.2026) — LES PORTES DE state:dokumente.
//  (a) les portes SECURITY DEFINER de LECTURE ne rendent que ce que app_state_lesbar('state:dokumente')
//      donne : prouvé en basculant l'interrupteur e16_01 (décision n°4 — AUS aujourd'hui : la lecture
//      entière par le Mitarbeiter est CONNUE et n'est pas rapportée ici) ;
//  (d) les ÉCRITURES : compare-and-swap de version, double envoi, deux utilisateurs, la porte directe
//      appelée hors de son mode.
//  Tout ce banc CONSTATE DU JUSTE (aucun it.fails) sauf le soupçon dat-S1, noté en commentaire.
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

const ALLE = [...DROLES, "ma"];
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const K = "state:dokumente";
const DOKS = [
  { id: "f1", wurzel: "f1", version: 1, vorlage: "ln", zustand: "Entwurf", felder: { geheim: "FREMD-1" } },
  { id: "f2", wurzel: "f1", vorgaenger: "f1", version: 2, vorlage: "ln", zustand: "Entwurf", felder: { geheim: "FREMD-2" } },
  { id: "a1", wurzel: "a1", version: 1, vorlage: "uw", zustand: "gesendet", unterschriften: [{ maId: "anna-a", name: "Anna Arndt" }], felder: { x: "FUER-ANNA" } },
  { id: "g1", wurzel: "g1", version: 1, vorlage: "ln", zustand: "unterschrieben", felder: { betrag: "100" } },
];
const ver = async () => (await q("select version from public.app_state where key = $1", [K]))[0].version;
const stand = async () => (await q("select version, updated_at am, octet_length(value) l from public.app_state where key = $1", [K]))[0];
const liste = async () => JSON.parse((await q("select value from public.app_state where key = $1", [K]))[0].value);
/** Une RPC dans la session de `wer` ; rend la valeur, ou « ERR <sqlstate> ». */
async function rpc(wer, sql, p) {
  return als(db, wer, async () => { try { return (await q(sql, p))[0]?.r; } catch (e) { return "ERR " + e.code; } });
}
const setzen = (wer, dok, v) => rpc(wer, "select public.dokument_setzen($1, $2, $3) r", [K, JSON.stringify(dok), v]);
const entfernen = (wer, ids, v) => rpc(wer, "select public.dokumente_entfernen($1, $2, $3, 'banc') r", [K, ids, v]);

beforeAll(async () => {
  db = await basisAufbauen();
  await db.query("insert into public.app_state (key, value) values ($1, $2)", [K, JSON.stringify(DOKS)]);
  await db.exec(`insert into public.dokumente_versionen (key, id, wurzel, version, daten_text, kv_version, lauf)
                 values ('state:dokumente', 'f0', 'f1', 1, '{"id":"f0","wurzel":"f1","version":1,"felder":{"geheim":"ARCHIV-FREMD"}}', 0, 'automatisch')`);
}, 240000);
afterAll(async () => { if (db) await db.close(); });

describe("(a) les portes de lecture suivent app_state_lesbar — interrupteur e16_01 basculé", () => {
  /** Tout ce que le compte obtient par les portes, en un seul texte. */
  async function alles(wer) {
    const s = await stand();
    const aus = [];
    await als(db, wer, async () => {
      const t = async (sql, p) => { try { aus.push(JSON.stringify(await q(sql, p))); } catch (e) { aus.push("ERR " + e.code); } };
      await t("select value from public.app_state where key = $1", [K]);
      for (const id of ["f1", "f2", "g1"]) await t("select public.dokument_lesen($1) r", [id]);
      await t("select public.dokument_kette_lesen('f1') r");
      await t("select public.dokumente_versionen_lesen('f1') r");
      await t("select public.dokument_kette_archiv($1, 'f1') r", [K]);
      await t("select public.dokumente_kopf_ausgabe($1, $2, $3, $4, null) r", [K, s.version, s.am, s.l]);
      await t("select public.dokumente_kopf_liste($1, $2, $3, $4, 'kopf') r", [K, s.version, s.am, s.l]);
      await t("select public.dokumente_kopf_liste($1, $2, $3, $4, 'wahl') r", [K, s.version, s.am, s.l]);
      await t("select * from public.dokumente_kopf_zeilen($1, $2, $3, $4)", [K, s.version, s.am, s.l]);
      await t("select public.dokumente_zeilen_alt($1, array['f1','g1']) r", [K]);
      await t("select public.dokumente_ketten_der_ids(array['f1','f2','g1','a1']) r");
      await t("select public.dokumente_ketten_aus_zeilen(array['f1','g1'], $1, $2, $3) r", [s.version, s.am, s.l]);
      await t("select public.dokumente_ketten_lesen(array['f1','g1']) r");
      await t("select public.dokumente_blob_zusammensetzen($1) r", [K]);
      await t("select public.dokumente_koepfe_lesen() r");
      await t("select public.dokumente_koepfe_stand_lesen() r");
      await t("select public.dokumente_koepfe_stand_seit(0) r");
      await t("select public.dokumente_kopf_stand_fiche('f1') r");
      await t("select public.dokumente_wahlkoepfe_lesen() r");
      await t("select public.dokumente_wahlkoepfe_seit(null) r");
      await t("select public.dokumente_ma_koepfe_lesen() r");
      await t("select public.dokumente_ma_koepfe_seit(null) r");
      await t("select public.dokumente_vorversionen_vorschau($1) r", [K]);
      await t("select id from public.dokumente_vorversionen_plan($1)", [K]);
      await t("select public.ext28_dokument_cas_basis($1, array['f1'], null, 0) r", [K]);
      await t("select key, liste from public.dokumente_kopf_stand");
      await t("select * from public.dokumente_kopf_zeile");
      await t("select * from public.kv_zeilen");
      await t("select * from public.ausgangsdokumente");
      await t("select * from public.dokumente_versionen");
    });
    return aus.join("\n");
  }
  const FREMD = ["FREMD-1", "FREMD-2", "ARCHIV-FREMD", '"g1"', '"f1"', '"f2"', '"f0"'];

  it("interrupteur AUS (aujourd'hui, décision n°4) : les 16 rôles lisent la clé ; e16_01 existe et vaut false", async () => {
    expect(await q("select scharf from public.app_state_c15_schalter where tuer = 'e16_01'")).toEqual([{ scharf: false }]);
    const l = {};
    for (const r of ALLE) l[r] = (await als(db, r, () => q("select public.app_state_lesbar($1) l", [K])))[0].l;
    expect(Object.values(l).every(Boolean)).toBe(true);
  });

  it("interrupteur EIN : par AUCUNE des 30 portes/tables le Mitarbeiter n'obtient un octet d'un document qui n'est pas le sien", async () => {
    await db.exec("update public.app_state_c15_schalter set scharf = true where tuer = 'e16_01'");
    try {
      const t = await alles("ma");
      for (const mot of FREMD) expect(t.includes(mot), mot).toBe(false);
      // sa chaîne, elle, lui revient par la porte prévue (dokumente_ketten_der_ids) et dans ses têtes
      expect(t.includes("FUER-ANNA")).toBe(true);
      const eig = await rpc("ma", "select public.dokumente_ketten_der_ids(array['f1','f2','g1','a1']) r");
      expect(eig.liste.map((d) => d.id)).toEqual(["a1"]);
      // un profil Dispo n'est pas touché par l'interrupteur
      const d = await alles("statistiker");
      expect(d.includes("FREMD-1") && d.includes("ARCHIV-FREMD")).toBe(true);
    } finally { await db.exec("update public.app_state_c15_schalter set scharf = false where tuer = 'e16_01'"); }
  });

  it("les portes de service restent fermées à tous les comptes : nachziehen_intern, kopf_stand_setzen, auslagern, rueckweg, kv_dateien_paritaet (pas d'EXECUTE)", async () => {
    const f = await q(`select p.proname from pg_proc p where p.pronamespace = 'public'::regnamespace
                        and p.proname in ('dokumente_blob_nachziehen_intern', 'dokumente_kopf_stand_setzen', 'dokumente_kopf_zeile_setzen',
                          'dokumente_vorversionen_auslagern', 'dokumente_vorversionen_rueckweg', 'kv_dateien_paritaet', 'dokumente_ketten_zeilen_intern',
                          'dokumente_zeilen_abgleichen', 'app_state_datei_kopf_setzen', 'app_state_datei_kopf_nachziehen', 'dokumente_ma_wurzeln', 'dokumente_ma_kaesten')
                        and has_function_privilege('authenticated', p.oid, 'execute')`);
    expect(f).toEqual([]);
  });

  it("les portes gardées refusent le Mitarbeiter et qui n'écrit pas : blob_nachziehen / vor_ganzer_geste (42501 pour ma), version_archivieren (42501 hors des 9 profils « dateien »)", async () => {
    expect(await rpc("ma", "select public.dokumente_blob_nachziehen() r")).toBe("ERR 42501");
    expect(await rpc("ma", "select public.dokumente_vor_ganzer_geste($1, 0) r", [K])).toBe("ERR 42501");
    const v = await ver();
    const arch = {};
    for (const r of ALLE) arch[r] = await als(db, r, async () => {
      await db.exec("begin");
      try { return (await q("select public.dokument_version_archivieren($1, 'f1', $2) r", [K, v]))[0].r.ok; } catch (e) { return e.code; } finally { await db.exec("rollback"); }
    });
    // Material a dateien.write mais pas le droit d'écrire la clé : refusé aussi (les 9 profils « dateien » passent)
    expect(Object.keys(arch).filter((r) => arch[r] === "42501").sort()).toEqual(["fahrgemeinschaft", "ma", "material", "projektmanager", "qm", "statistiker", "unterkunft"]);
  });
});

describe("(d) écritures : version, double envoi, deux utilisateurs", () => {
  const neu = (id, x) => ({ id, wurzel: id, version: 1, vorlage: "ln", zustand: "Entwurf", felder: { n: x } });

  it("double envoi de la MÊME écriture avec la version lue : la 2e rend « kollision », la liste n'a pas de doublon", async () => {
    const v = await ver();
    expect(await setzen("teamleiter", neu("t9", "a"), v)).toEqual({ ok: true, version: v + 1 });
    expect(await setzen("teamleiter", neu("t9", "a"), v)).toEqual({ ok: false, grund: "kollision" });
    expect((await liste()).filter((d) => d.id === "t9").length).toBe(1);
    expect(await ver()).toBe(v + 1);
  });

  it("deux utilisateurs, deux fiches, même version lue : le second est refusé (kollision), relit, repasse — rien n'est écrasé", async () => {
    const v = await ver();
    expect((await setzen("lnb", neu("l9", "a"), v)).ok).toBe(true);
    expect(await setzen("kraftstoff", neu("k9", "a"), v)).toEqual({ ok: false, grund: "kollision" });
    expect((await setzen("kraftstoff", neu("k9", "a"), v + 1)).ok).toBe(true);
    const ids = (await liste()).map((d) => d.id);
    expect(ids.filter((i) => ["t9", "l9", "k9"].includes(i)).sort()).toEqual(["k9", "l9", "t9"]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("renvoi du même document à la version COURANTE : accepté, toujours une seule fiche (idempotent sur le contenu)", async () => {
    const v = await ver();
    expect((await setzen("lnb", neu("l9", "a"), v)).ok).toBe(true);
    expect((await liste()).filter((d) => d.id === "l9").length).toBe(1);
  });

  it("dokumente_entfernen deux fois : la 2e à version périmée → kollision ; à version courante → ok, « entfernt » vide, version inchangée", async () => {
    const v = await ver();
    expect(await entfernen("teamleiter", ["t9"], v)).toEqual({ ok: true, version: v + 1, entfernt: ["t9"] });
    expect(await entfernen("teamleiter", ["t9"], v)).toEqual({ ok: false, grund: "kollision" });
    expect(await entfernen("teamleiter", ["t9"], v + 1)).toEqual({ ok: true, version: v + 1, entfernt: [] });
    expect(await ver()).toBe(v + 1);
  });

  it("un document GELÉ (unterschrieben) ne change de contenu que pour sonder.vollzugriff ; créer : les 9 profils « dateien » ; le Mitarbeiter ne crée ni ne change", async () => {
    const v = await ver();
    const probe = async (dok) => { const aus = {}; for (const r of ALLE) aus[r] = await als(db, r, async () => {
      await db.exec("begin");
      try { const x = (await q("select public.dokument_setzen($1, $2, $3) r", [K, JSON.stringify(dok), v]))[0].r;
        const jetzt = JSON.parse((await q("select value from public.app_state where key = $1", [K]))[0].value).find((d) => d.id === dok.id);
        return x.ok && JSON.stringify(jetzt) === JSON.stringify(dok) ? "geschrieben" : "unveraendert"; }
      catch (e) { return e.code; } finally { await db.exec("rollback"); }
    }); return aus; };
    const gel = await probe({ ...DOKS[3], felder: { betrag: "999" } });
    expect(Object.keys(gel).filter((r) => gel[r] === "geschrieben").sort()).toEqual(["chefin", "master"]);
    expect(gel.ma).not.toBe("geschrieben");
    const cre = await probe(neu("n1", "x"));
    expect(Object.keys(cre).filter((r) => cre[r] === "geschrieben").sort())
      .toEqual(["chefin", "einsatzleiter", "fuhrpark", "kraftstoff", "lnb", "lohn", "master", "teamleiter", "verwaltung"]);
    expect(cre.ma).toBe("42501");
  });

  // SOUPÇON dat-S1 (non rapporté comme faute) : dokumente_fiches_direkt est exécutable par `authenticated`
  // et ne vérifie pas elle-même dokumente_direkt_bereit (seul son appelant dokument_setzen le fait). Appelée
  // directement hors du mode « nachzug », elle lit l'ancienne fiche dans kv_zeilen (vide) : la garde juge
  // donc un document EXISTANT et gelé comme « neuf ». Aujourd'hui l'appel meurt plus loin (PT409, Kopf-Stand /
  // Form nicht nachführbar) et tout est annulé — le test ci-dessous tient cet état.
  it("la porte directe dokumente_fiches_direkt appelée hors de son mode n'écrit rien (PT409, transaction annulée)", async () => {
    expect((await q("select public.dokumente_direkt_bereit($1) b", [K]))[0].b).toBe(false);
    const v = await ver();
    const vorher = (await q("select md5(value) m from public.app_state where key = $1", [K]))[0].m;
    for (const wer of ["kraftstoff", "master"]) {
      expect(await rpc(wer, "select public.dokumente_fiches_direkt($1, array['g1'], array[$2], $3) r",
        [K, JSON.stringify({ ...DOKS[3], felder: { betrag: "999" } }), v])).toBe("ERR PT409");
      expect(await rpc(wer, "select public.dokumente_fiches_direkt($1, array['neu-d'], array[$2], $3) r",
        [K, JSON.stringify(neu("neu-d", "x")), v])).toBe("ERR PT409");
    }
    expect(await rpc("ma", "select public.dokumente_fiches_direkt($1, array['g1'], array[$2], $3) r",
      [K, JSON.stringify({ ...DOKS[3], felder: { betrag: "999" } }), v])).toBe("ERR 42501");
    expect(await ver()).toBe(v);
    expect((await q("select md5(value) m from public.app_state where key = $1", [K]))[0].m).toBe(vorher);
    expect((await q("select count(*)::int n from public.kv_zeilen where schluessel = $1", [K]))[0].n).toBe(0);
    expect((await q("select count(*)::int n from public.dokumente_wache_probe"))[0].n).toBe(0);
  });

  it("dokument_ma_setzen : refusé (42501) hors de la session Mitarbeiter restreinte — pour les 16 rôles tant que e16_01 est AUS", async () => {
    const v = await ver();
    for (const r of ALLE) expect(await rpc(r, "select public.dokument_ma_setzen($1, $2, $3) r", [K, JSON.stringify(DOKS[2]), v]), r).toBe("ERR 42501");
  });
});
