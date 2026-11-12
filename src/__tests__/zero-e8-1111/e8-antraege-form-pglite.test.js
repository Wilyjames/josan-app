// ZÉRO E8 (audit-komm 1111, docs/AUDIT-1111/komm.md:184, PRÉSENTE, « reporté exprès par E8 :
// à mesurer d'abord ») — state:antraege n'a aucun contrôle de forme : typ, statut, période, id
// et nom passent tels quels (docs/BUSINESS-AUDIT-20261104-E8/README.md, « Bornée à moitié »).
// CORRECTION : 20261111429850, interrupteur read_from["antraege.form_check"]
// (docs/schalter/antraege-form-check.md), garde trg_17_app_state_antraege_form.
//   ① AUS (défaut) = la prod d'aujourd'hui : le constat (une entrée neuve invalide par règle passe).
//   ② EIN : une entrée neuve invalide par règle refusée 23514 (nom de la règle dans le message) ;
//     entrées valides et anciennes inchangées passent ; une ancienne invalide se décide / s'archive.
//   ③ EIN : les écrivains réels du client passent, AUS = EIN (dépôt Urlaub/Krank/Gespräch/Sonstige/
//     Vorschuss/Tausch, saisie téléphonique, Zeiterfassung, Krank aus Durchführung, décision,
//     retrait du MA, archivage deletedAt, retrait nommé + corbeille).
//   ④ la requête de comptage de la fiche (lecture seule) = la fonction ; rejeu ; retour AUS.
// Droits de PRODUCTION (supabase/baseline/rollenrechte-produktion.json, _basis.js).
// DONNÉES INVENTÉES. TZ_ROT=1 : monde SANS la migration (② rouge).
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const K = "state:antraege";
const MIG = "20261111429850_e8_antraege_form_check.sql";
const EIN = `insert into public.app_config (key, value) values ('read_from', '{"antraege.form_check": "ein"}'::jsonb)
             on conflict (key) do update set value = public.app_config.value || '{"antraege.form_check": "ein"}'::jsonb`;
const AUS = "update public.app_config set value = value - 'antraege.form_check' where key = 'read_from'";
const MA = KONTEN.ma.name;   // « Anna Arndt » — inventé

const urlaub = (id, extra = {}) => ({ id, typ: "urlaub", name: MA, maId: "anna-a", status: "eingereicht",
  erstellt: "2026-11-10T08:00:00.000Z", von: "2026-12-01", bis: "2026-12-05", art: "Erholungsurlaub", detail: "Erholungsurlaub", ...extra });
const krank = (id, extra = {}) => ({ id, typ: "krank", name: MA, maId: "anna-a", status: "eingereicht",
  erstellt: "2026-11-10T08:00:00.000Z", von: "2026-11-20", bis: "2026-11-21", detail: "Krank 2026-11-20 – 2026-11-21", ...extra });

// Une entrée neuve invalide par règle (sur une liste qui porte déjà une entrée valide).
const UNGUELTIG = {
  eintrag_objekt: (l) => [...l, "kein Objekt"],
  id_pflicht: (l) => [...l, urlaub("", { von: "2027-01-04", bis: "2027-01-04" })],
  id_eindeutig: (l) => [...l, urlaub("u-basis", { von: "2027-02-01", bis: "2027-02-02" })],
  name_pflicht: (l) => [...l, urlaub("u-n", { name: "  ", von: "2027-03-01", bis: "2027-03-01" })],
  typ_bekannt: (l) => [...l, urlaub("u-t", { typ: "ferien", von: "2027-04-01", bis: "2027-04-01" })],
  status_bekannt: (l) => [...l, urlaub("u-s", { status: "vielleicht", von: "2027-05-03", bis: "2027-05-03" })],
  von_datum: (l) => [...l, urlaub("u-v", { von: "61005-02-20", bis: "" })],
  bis_datum: (l) => [...l, krank("k-b", { von: "2027-06-01", bis: "2027-02-30" })],
  bis_vor_von: (l) => [...l, urlaub("u-r", { von: "2027-07-20", bis: "2027-07-10" })],
};
const BASIS = () => [urlaub("u-basis")];
let db;

async function setzen(wert, key = K) {
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
                  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`,
  [key, typeof wert === "string" ? wert : JSON.stringify(wert)]);
}
const liste = async (key = K) => JSON.parse((await db.query("select value from public.app_state where key = $1", [key])).rows[0].value);

async function als(wer, f) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await f(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

/** La porte du client (src/supabase.js set) sous le compte `wer` : la ligne si elle est visible
 *  (CAS sur la version), sinon la PART (app_state_eigen_lesen / app_state_eigen_schreiben).
 *  `fn` transforme la liste vue. Rend { weg, code, msg }. */
async function schreiben(wer, fn, key = K) {
  let weg = "rest"; let code = "ok"; let msg = "";
  try {
    await als(wer, async () => {
      const sicht = (await db.query("select value, version from public.app_state where key = $1", [key])).rows[0];
      if (sicht) {
        const neu = fn(JSON.parse(sicht.value));
        const r = await db.query("update public.app_state set value = $2, version = $3, updated_at = now() where key = $1 and version = $4",
          [key, typeof neu === "string" ? neu : JSON.stringify(neu), Number(sicht.version) + 1, Number(sicht.version)]);
        if (!r.affectedRows) code = "0-ligne";
      } else {
        weg = "part";
        const t = (await db.query("select public.app_state_eigen_lesen($1) r", [key])).rows[0].r;
        const teil = t ? JSON.parse(t.value) : [];
        await db.query("select public.app_state_eigen_schreiben($1, $2, $3)", [key, JSON.stringify(fn(Array.isArray(teil) ? teil : [])), t ? Number(t.version) : 0]);
      }
    });
  } catch (e) { code = e.code || "err"; msg = String(e.message || e); }
  return { weg, code, msg };
}
const setze = (id, patch) => (l) => l.map((a) => (a && a.id === id ? { ...a, ...patch } : a));

beforeAll(async () => {
  db = await basisAufbauen(process.env.TZ_ROT === "1" ? { ohne: [MIG] } : {});
  // la fiche du MA (inventée) : la part du MA se reconnaît au champ name (app_state_ma_schreibregel)
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: MA }, { id: "bert-b", name: "Erfunden Bert" }] })]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("① AUS (défaut) — la prod d'aujourd'hui, mot pour mot", () => {
  it("AUS : une entrée neuve invalide par règle passe (constat de l'audit, E8 « non borné »)", async () => {
    await db.exec(AUS);
    for (const [regel, fn] of Object.entries(UNGUELTIG)) {
      await setzen(BASIS());
      const r = await schreiben("chefin", fn);
      expect(r, regel).toMatchObject({ weg: "rest", code: "ok" });
      expect((await liste()).length, regel).toBe(2);
    }
    // `liste` (valeur non-tableau) : déjà refusée aujourd'hui par une autre garde (P0001, liste attendue) — témoin
    await setzen(BASIS());
    expect((await schreiben("chefin", () => ({ kaputt: true }))).code).toBe("P0001");
  }, 300000);
});

describe("② EIN — la forme des entrées NEUVES ou CHANGÉES", () => {
  it("EIN : une entrée neuve invalide par règle refusée 23514, la règle nommée, rien écrit", async () => {
    await db.exec(EIN);
    for (const [regel, fn] of Object.entries(UNGUELTIG)) {
      await setzen(BASIS());
      const r = await schreiben("chefin", fn);
      expect(r.code, regel).toBe("23514");
      expect(r.msg, regel).toContain(`Ungültiger Antrag in state:antraege — Regel ${regel}:`);
      expect(r.msg, regel).toContain("Nichts wurde gespeichert.");
      expect(await liste(), regel).toEqual(BASIS());
    }
    await setzen(BASIS());
    const l = await schreiben("chefin", () => ({ kaputt: true }));
    expect(l.code).toBe("23514");
    expect(l.msg).toContain("Regel liste:");
  }, 300000);
  it("EIN : le message allemand est lisible (typ, statut, période)", async () => {
    await db.exec(EIN);
    await setzen(BASIS());
    expect((await schreiben("chefin", UNGUELTIG.typ_bekannt)).msg).toContain("unbekannter Typ „ferien“ (Antrag u-t)");
    expect((await schreiben("chefin", UNGUELTIG.bis_vor_von)).msg).toContain("Bis-Datum liegt vor Von-Datum (2027-07-20 > 2027-07-10)");
  }, 300000);
  it("EIN : changer une entrée valide vers l'invalide est refusé (typ, statut, von)", async () => {
    await db.exec(EIN);
    for (const [patch, regel] of [[{ typ: "ferien" }, "typ_bekannt"], [{ status: "ok" }, "status_bekannt"], [{ von: "2026-13-01" }, "von_datum"], [{ name: "" }, "name_pflicht"]]) {
      await setzen(BASIS());
      const r = await schreiben("chefin", setze("u-basis", patch));
      expect(r.code, regel).toBe("23514");
      expect(r.msg, regel).toContain(`Regel ${regel}:`);
    }
  }, 300000);
  it("EIN : les entrées ANCIENNES invalides inchangées passent ; elles se décident, s'archivent, se retirent", async () => {
    await db.exec(EIN);
    const alt = () => [urlaub("alt-typ", { typ: "Urlaub" }), urlaub("alt-st", { status: "offen", von: "2026-12-10", bis: "2026-12-10" }),
      urlaub("alt-r", { von: "2026-12-20", bis: "2026-12-15" }), { id: "alt-nackt" }, "alt-text",
      urlaub("alt-dup", { von: "2026-12-24", bis: "2026-12-24" }), urlaub("alt-dup", { von: "2026-12-24", bis: "2026-12-24" })];
    await setzen(alt());
    // une entrée neuve valide à côté
    expect((await schreiben("chefin", (l) => [...l, urlaub("neu-ok", { von: "2027-01-11", bis: "2027-01-12" })])).code).toBe("ok");
    // décider l'ancienne au typ hors liste (statut changé, typ inchangé)
    expect((await schreiben("chefin", setze("alt-typ", { status: "genehmigt", entschieden: "2026-11-12T09:00:00.000Z" }))).code).toBe("ok");
    // archiver (deletedAt) l'ancienne période à l'envers et l'ancienne sans champs
    expect((await schreiben("chefin", (l) => l.map((a) => (a && (a.id === "alt-r" || a.id === "alt-nackt")
      ? { ...a, deletedAt: "2026-11-12T09:00:00.000Z", archiviertGrund: "mitarbeiter_entfernt" } : a)))).code).toBe("ok");
    // décider l'ancienne au statut hors liste vers un statut connu
    expect((await schreiben("chefin", setze("alt-st", { status: "abgelehnt", grund: "erfunden" }))).code).toBe("ok");
    // retirer l'ancienne au texte
    expect((await schreiben("chefin", (l) => l.filter((a) => a !== "alt-text"))).code).toBe("ok");
    const l = await liste();
    expect(l.filter((a) => a && a.id === "alt-dup").length).toBe(2);
    expect(l.find((a) => a && a.id === "alt-typ").status).toBe("genehmigt");
    // mais un TROISIÈME alt-dup est refusé
    const d = await schreiben("chefin", (x) => [...x, urlaub("alt-dup", { von: "2027-08-02", bis: "2027-08-02" })]);
    expect(d.code).toBe("23514");
    expect(d.msg).toContain("Regel id_eindeutig:");
  }, 300000);
  it("EIN : service_role et les écritures sans claims passent (écritures serveur internes)", async () => {
    await db.exec(EIN);
    await setzen(BASIS());
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "service_role" })]);
    try {
      await db.query("update public.app_state set value = $2 where key = $1", [K, JSON.stringify(UNGUELTIG.typ_bekannt(BASIS()))]);
    } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
    expect((await liste()).length).toBe(2);
    await setzen(UNGUELTIG.status_bekannt(BASIS()));
    expect((await liste()).length).toBe(2);
  }, 300000);
  it("EIN : demo:state:antraege est gardée aussi", async () => {
    await db.exec(EIN);
    await setzen(BASIS(), "demo:" + K);
    expect((await schreiben("chefin", UNGUELTIG.typ_bekannt, "demo:" + K)).code).toBe("23514");
  }, 300000);
});

describe("③ EIN — les écrivains réels du client passent, AUS = EIN", () => {
  // Le même geste AUS puis EIN, sur le même état de départ : même code, même liste.
  async function beide(vorher, fn, wer) {
    const r = [];
    for (const modus of [AUS, EIN]) {
      await db.exec(modus);
      await setzen(vorher());
      const s = await schreiben(wer, fn);
      r.push({ code: s.code, msg: s.msg, liste: await liste() });
    }
    expect(r[0].code, `${wer} AUS ${r[0].msg}`).toBe("ok");
    expect(r[1], wer).toEqual(r[0]);
    return r[1].liste;
  }
  const ALT = () => [urlaub("alt-typ", { typ: "Urlaub", name: "Erfunden Bert" }), urlaub("u-basis", { name: "Erfunden Bert", maId: "bert-b" })];

  it("dépôts du MA (App.jsx submit / AntragModal / MaC2Antrag) : Urlaub, Krank (+AU), Gespräch, Sonstige, Vorschuss, Tausch", async () => {
    const depots = [
      urlaub("a1731400000000", { von: "2027-01-04", bis: "2027-01-08" }),
      urlaub("a1731400000001", { von: "2027-02-01", bis: undefined }),
      krank("a1731400000002-x1y2z3", { von: "2027-03-02", bis: "2027-03-02", fileId: "f-erf", fname: "au.jpg", auVorhanden: true }),
      { id: "a1731400000003", typ: "gespraech", name: MA, status: "eingereicht", erstellt: "2026-11-12T08:00:00.000Z", detail: "Mitarbeitergespräch" },
      { id: "a1731400000004", typ: "sonstige", name: MA, status: "eingereicht", erstellt: "2026-11-12T08:00:00.000Z", grund: "erfunden", detail: "erfunden" },
      { id: "a1731400000005", typ: "vorschuss", name: MA, status: "eingereicht", erstellt: "2026-11-12T08:00:00.000Z", betrag: 300, detail: "Vorschuss" },
      { id: "a1731400000006", typ: "tausch", name: MA, status: "eingereicht", erstellt: "2026-11-12T08:00:00.000Z", detail: "Schicht-Tausch" },
    ];
    for (const d of depots) {
      const neu = JSON.parse(JSON.stringify(d));
      const l = await beide(ALT, (x) => [...x, neu], "ma");
      expect(l.some((a) => a && a.id === d.id), d.typ).toBe(true);
    }
  }, 300000);
  it("saisie bureau : téléphonique (genehmigt sur-le-champ), Zeiterfassung (quelle buero), Krank aus Durchführung", async () => {
    const tel = urlaub("tel-1", { name: "Erfunden Bert", maId: undefined, status: "genehmigt", quelle: "telefon", notiz: "erfunden" });
    await beide(ALT, (x) => [...x, tel], "chefin");
    const zb = { id: "zb-1", name: "Erfunden Bert", maId: "bert-b", typ: "krank", von: "2026-11-03", bis: "2026-11-04", status: "genehmigt",
      quelle: "buero", herkunft: "zeiterfassung", akteur: "chefin", ts: "2026-11-12T08:00:00.000Z", erstellt: "2026-11-12T08:00:00.000Z",
      clientRequestId: "r-erf", grund: null };
    await beide(ALT, (x) => [...x, zb], "chefin");
    const df = { id: "krank-df-mh3x1abc", typ: "krank", name: "Erfunden Bert", maId: "bert-b", von: "2026-11-12", bis: "2026-11-12",
      status: "eingereicht", quelle: "durchfuehrung", erstellt: "2026-11-12T08:00:00.000Z", detail: "Durchführung: Krank gemeldet — zu klären" };
    await beide(ALT, (x) => [...x, df], "chefin");
  }, 300000);
  it("décision (genehmigt, in_pruefung, rueckfrage, abgelehnt, storniert, wieder eingereicht) — sur la nouvelle ET l'ancienne hors liste", async () => {
    for (const status of ["genehmigt", "in_pruefung", "rueckfrage", "abgelehnt", "storniert", "eingereicht"]) {
      for (const id of ["u-basis", "alt-typ"]) {
        const vorher = () => ALT().map((a) => (status === "eingereicht" ? { ...a, status: "rueckfrage" } : a));
        const l = await beide(vorher, setze(id, { status, grund: "erfunden", entscheidGrund: "erfunden", entschieden: "2026-11-12T09:00:00.000Z" }), "chefin");
        expect(l.find((a) => a.id === id).status, `${id} ${status}`).toBe(status);
      }
    }
  }, 300000);
  it("retrait du MA (zurueckziehen → storniert, zurueckGrund) ; archivage Verwaltung (deletedAt)", async () => {
    const eigen = () => [urlaub("u-anna")];
    const l = await beide(eigen, setze("u-anna", { status: "storniert", zurueckGrund: "erfunden", zurueckgezogenVon: MA, zurueckgezogenAm: "2026-11-12T09:00:00.000Z" }), "ma");
    expect(l.find((a) => a.id === "u-anna").status).toBe("storniert");
    const a = await beide(ALT, (x) => x.map((e) => ({ ...e, deletedAt: "2026-11-12T09:00:00.000Z", archiviertGrund: "mitarbeiter_entfernt" })), "verwaltung");
    expect(a.every((e) => e.deletedAt)).toBe(true);
  }, 300000);
  it("retrait nommé (app_state_setzen_mit_entfernen, Zeiterfassung) puis corbeille (papierkorb_wiederherstellen) — EIN", async () => {
    await db.exec(EIN);
    await setzen([...ALT(), urlaub("u-weg", { name: "Erfunden Bert", von: "2027-09-01", bis: "2027-09-02" })]);
    const v = Number((await db.query("select version from public.app_state where key = $1", [K])).rows[0].version);
    const weg = await als("chefin", async () => (await db.query("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4, $5) r",
      [K, JSON.stringify(ALT()), v, ["u-weg"], "erfunden"])).rows[0].r);
    expect(weg.ok).toBe(true);
    expect((await liste()).map((a) => a.id)).toEqual(["alt-typ", "u-basis"]);
    const pk = (await db.query("select id from public.papierkorb where schluessel = $1 and eintrag_id = 'u-weg' order by entfernt_am desc limit 1", [K])).rows[0];
    expect(pk).toBeTruthy();
    const zurueck = await als("master", async () => (await db.query("select public.papierkorb_wiederherstellen($1) r", [pk.id])).rows[0].r);
    expect(zurueck.ok, JSON.stringify(zurueck)).toBe(true);
    expect((await liste()).map((a) => a.id).sort()).toEqual(["alt-typ", "u-basis", "u-weg"]);
  }, 300000);
});

describe("④ comptage, rejeu, retour AUS", () => {
  it("la requête de comptage de la fiche (lecture seule) rend ce que juge la fonction", async () => {
    const md = fs.readFileSync(path.join(process.cwd(), "docs/schalter/antraege-form-check.md"), "utf8");
    const sql = /```sql\n(begin transaction read only;[\s\S]*?rollback;)\n```/.exec(md)[1];
    const mitte = sql.replace(/^begin transaction read only;\n/, "").replace(/\nrollback;$/, "");
    await db.exec(AUS);
    const daten = [urlaub("x1"), urlaub("x1"), urlaub("x2", { typ: "ferien" }), urlaub("x3", { status: "?" }), urlaub("x4", { von: "2026-02-30" }),
      krank("x5", { bis: "kaputt" }), urlaub("x6", { von: "2027-01-10", bis: "2027-01-01" }), urlaub("x7", { name: "" }), { typ: "urlaub" }, 7];
    await setzen(daten);
    await setzen(BASIS(), "demo:" + K);
    await db.exec("begin transaction read only");
    let rows;
    try { rows = (await db.query(mitte)).rows; } finally { await db.exec("rollback"); }
    const z = Object.fromEntries(rows.filter((r) => r.key === K).map((r) => [r.regel, Number(r.anzahl)]));
    const f = (await db.query("select regel, count(*)::int n from public.antraege_form_verstoesse($1::jsonb, '[]'::jsonb) group by regel", [JSON.stringify(daten)])).rows;
    expect(z).toEqual(Object.fromEntries(f.map((r) => [r.regel, r.n])));
    expect(z).toEqual({ id_eindeutig: 1, typ_bekannt: 1, status_bekannt: 2, von_datum: 2, bis_datum: 1, bis_vor_von: 1, name_pflicht: 2, id_pflicht: 1, eintrag_objekt: 1 });
    expect(rows.filter((r) => r.key === "demo:" + K)).toEqual([]);
  }, 300000);
  it("rejeu de la migration : un seul déclencheur, même refus", async () => {
    await spielen(db, MIG);
    const n = (await db.query(`select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass
      and tgname = 'trg_17_app_state_antraege_form' and not tgisinternal`)).rows[0].n;
    expect(n).toBe(1);
    await db.exec(EIN);
    await setzen(BASIS());
    expect((await schreiben("chefin", UNGUELTIG.bis_vor_von)).code).toBe("23514");
  }, 300000);
  it("les fonctions neuves : search_path figé, aucun EXECUTE pour public/anon/authenticated ; garde DEFINER", async () => {
    for (const f of ["antraege_form_check_an()", "app_state_antraege_form_garde()", "antraege_form_verstoesse(jsonb, jsonb)", "antraege_form_tag_ok(text)"]) {
      const p = (await db.query(`select prosecdef, proconfig from pg_proc where oid = $1::regprocedure`, [`public.${f}`])).rows[0];
      expect(String(p.proconfig), f).toContain("search_path=public, pg_temp");
      if (/garde|_an\(/.test(f)) expect(p.prosecdef, f).toBe(true);
      for (const r of ["anon", "authenticated"]) {
        expect((await db.query(`select has_function_privilege($1, $2::regprocedure, 'execute') d`, [r, `public.${f}`])).rows[0].d, `${r} ${f}`).toBe(false);
      }
    }
  }, 300000);
  it("retour AUS : les entrées invalides passent de nouveau (comportement d'avant)", async () => {
    await db.exec(AUS);
    for (const [regel, fn] of Object.entries(UNGUELTIG)) {
      await setzen(BASIS());
      expect((await schreiben("chefin", fn)).code, regel).toBe("ok");
    }
  }, 300000);
});
