// ============================================================
//  AUDIT 05.11.2026 · LOT E8 · AUD-BACK-G6-013 — les 13 CHECK … NOT VALID
//  de 20261105070000_audit_e8_status_check_12.sql (les colonnes « fermables
//  tout de suite » d'E7, moins finanz_ausgaben.typ).
//
//  La preuve, sur le schéma COMPLET (toutes les migrations) :
//   ① chaque contrainte existe, NOT VALID, et sa définition est EXACTEMENT
//     celle que compte le script lecture seule (scripts/status-check-12-trocken.mjs) ;
//   ② des lignes hors liste posées AVANT la migration survivent (NOT VALID),
//     le script les compte, et seule leur modification est refusée ;
//   ③ chaque valeur de la liste passe, une valeur hors liste est refusée
//     (23514), NULL comme décidé (KV4 : admis ; '' : refusé) ;
//   ④ les listes = les constantes des écrivains client (import réel) ;
//   ⑤ les écrivains réels (dépôt en mémoire) → app_state → miroir réel :
//     aucune ligne dans kv_spiegel_fehler ; une fiche hors liste, elle, y part.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { PRUEFUNGEN, trockenSql, validateSql } from "../../../scripts/status-check-12-trocken.mjs";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { TODO_STATUS, ZIEL_STATUS, ZIEL_URTEIL, BERICHT_STATUS } from "../../modules/koordination/logic.js";
import { VORSCHLAG_STATUS, STELLUNGNAHME_STATUS, stellungnahmeFehler } from "../../modules/notation/logic.js";
import { ANTRAG_STATUS, ANTRAG_TYP } from "../../modules/antraege/logic.js";
import { ANTRAG_UEBERGANG } from "../../modules/antraege/timeline.js";
import { KRAFTSTOFF_STATUS, ZUORDNUNG_STATUS, zuordnungMitStatus } from "../../modules/kraftstoff/logic.js";
import { FG_STATUS } from "../../modules/fahrgemeinschaft/logic.js";
import { UNTERKUNFT_STATUS } from "../../modules/unterkunft/logic.js";
import { ENTSCHEIDUNG_STATUS, wirkungBewerten } from "../../modules/statistik/wirtschaft.js";
import { FALL_ART, fallSchluessel } from "../../modules/einsatzsteuerung/logic.js";
import { lnAnfrageRepository, LNANFRAGE_KEY } from "../../modules/ln/anfrageRepository.js";
import { notationRepository, NOTATION_KEY } from "../../modules/notation/repository.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { lnManagementRepository, TANKBELEG_ZUORDNUNG_KEY } from "../../modules/ln/managementRepository.js";

const E8 = "20261105070000_audit_e8_status_check_12.sql";
const ROOT = process.cwd();
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const fehler = (p) => p.then(() => null, (e) => ({ code: e.code, message: String(e.message || e) }));
const P = Object.fromEntries(PRUEFUNGEN.map((p) => [p.name, p]));
let nr = 0;
const id = () => `e8-${++nr}`;
const gleich = (a, b) => expect([...a].sort()).toEqual([...b].sort());

// les parents des tables de reprise
let TODO_ID, ENTSCH_ID, FZ_ID;
async function eltern() {
  TODO_ID = (await eins(`insert into public.todos (titel, besitzer_rolle) values ('E8 Probe', 'verwaltung') returning id`)).id;
  ENTSCH_ID = (await eins(`insert into public.statistik_entscheidungen (baustelle_name, problem, massnahme, verantwortlich)
    values ('E8', 'p', 'm', 'v') returning id`)).id;
  FZ_ID = (await eins(`insert into public.fahrzeuge (kennzeichen) values ('E8-XX 1') returning id`)).id;
}

/** Insère une ligne où la colonne de `p` vaut `wert` (undefined = clé absente, KV4). */
function zeile(p, wert, { quelle, teil } = {}) {
  if (p.kv4) {
    const f = (p.familien && p.familien[0]) || { quelle: "state:lnanfragen", teil: "" };
    const daten = wert === undefined ? {} : { [p.spalte]: wert };
    return db.query(`insert into public.${p.tabelle} (quelle, teil, eintrag_id, daten) values ($1, $2, $3, $4)`,
      [quelle ?? f.quelle, teil ?? (f.teil ?? ""), id(), JSON.stringify(daten)]);
  }
  switch (p.tabelle) {
    case "fahrgemeinschaft_vorschlaege":
      return db.query(`insert into public.fahrgemeinschaft_vorschlaege (source_key, datum, baustelle, baustelle_slug, status)
        values ($1, current_date, 'E8', 'e8', $2)`, [id(), wert]);
    case "statistik_entscheidung_verlauf":
      return db.query(`insert into public.statistik_entscheidung_verlauf (entscheidung_id, status) values ($1, $2)`, [ENTSCH_ID, wert]);
    case "todo_status_verlauf":
      return p.spalte === "von_status"
        ? db.query(`insert into public.todo_status_verlauf (todo_id, von_status, nach_status) values ($1, $2, 'offen')`, [TODO_ID, wert])
        : db.query(`insert into public.todo_status_verlauf (todo_id, nach_status) values ($1, $2)`, [TODO_ID, wert]);
    case "unterkuenfte":
      return db.query(`insert into public.unterkuenfte (source_key, name, status) values ($1, 'E8', $2)`, [id(), wert]);
    case "steuerfall_antworten":
      return db.query(`insert into public.steuerfall_antworten (fall_schluessel, art, baustelle_norm, datum, wer, text)
        values ($1, $2, 'e8', current_date, 'Erna', 'Antwort')`, [id(), wert]);
    case "fahrzeug_dokumente":
      return db.query(`insert into public.fahrzeug_dokumente (fahrzeug_id, art, titel, datei_id) values ($1, $2, 'E8', $3)`, [FZ_ID, wert, id()]);
    default: throw new Error("table inconnue " + p.tabelle);
  }
}

// ② les lignes hors liste posées AVANT la migration (une par contrainte)
async function altlasten() {
  for (const p of PRUEFUNGEN) await zeile(p, "E8-alt-hors-liste");
  // une fiche KV4 sans statut (NULL) et une vide ('') — comptées à part
  await zeile(P.kraftstoff_kv_eintraege_status_liste, undefined);
  await zeile(P.kraftstoff_kv_eintraege_status_liste, "");
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  const iE8 = alle.indexOf(E8);   // 05.11 : E8_VALIDATE (080000) suit E8 ; on s'arrête à E8, les altlasten resteraient sinon invalidables
  expect(iE8, "E8 dans supabase/migrations").toBeGreaterThan(-1);
  for (const f of alle.slice(0, iE8)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await eltern();
  await altlasten();
  await spielen(db, E8);
  await spielen(db, E8);   // rejouable
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("① les 13 contraintes", () => {
  it("existent, NOT VALID, une seule fois chacune", async () => {
    expect(PRUEFUNGEN).toHaveLength(13);
    const r = await q(`select conname, convalidated from pg_constraint where conname = any ($1)`, [PRUEFUNGEN.map((p) => p.name)]);
    expect(r.map((x) => x.conname).sort()).toEqual(PRUEFUNGEN.map((p) => p.name).sort());
    for (const x of r) expect(x.convalidated, x.conname).toBe(false);
  });
  it("la définition posée = l'expression que compte le script lecture seule", async () => {
    for (const p of PRUEFUNGEN) {
      const t = `e8_kopie_${p.name}`;
      await db.exec(`create temporary table ${t} (like public.${p.tabelle})`);
      await db.exec(`alter table ${t} add constraint ${p.name} check (${p.ausdruck}) not valid`);
      const [ist, soll] = await Promise.all([
        eins(`select pg_get_constraintdef(oid) d from pg_constraint where conname = $1 and conrelid = ('public.' || $2)::regclass`, [p.name, p.tabelle]),
        eins(`select pg_get_constraintdef(oid) d from pg_constraint where conname = $1 and conrelid = $2::regclass`, [p.name, t]),
      ]);
      expect(ist.d, p.name).toBe(soll.d);
    }
  });
  it("aucune VALIDATE dans la migration ; le script ne les rend qu'en commentaire", () => {
    const sql = fs.readFileSync(path.join(ROOT, "supabase/migrations", E8), "utf8");
    expect(sql.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n")).not.toMatch(/validate\s+constraint/i);
    const v = validateSql().split("\n").filter((l) => /validate constraint/.test(l));
    expect(v).toHaveLength(13);
    for (const l of v) expect(l).toMatch(/^-- alter table public\.\w+ validate constraint \w+;$/);
  });
});

describe("② NOT VALID : les lignes d'avant survivent, le script les compte", () => {
  it("chaque ligne hors liste posée avant la migration est toujours là", async () => {
    for (const p of PRUEFUNGEN) {
      const n = (await eins(`select count(*)::int n from public.${p.tabelle} where ${p.spalte} = 'E8-alt-hors-liste'`)).n;
      expect(n, p.name).toBe(1);
    }
  });
  it("le SQL du script est lecture seule et compte les violations par contrainte, NULL et '' à part", async () => {
    const sql = trockenSql();
    expect(sql.startsWith("begin transaction read only;")).toBe(true);
    expect(sql).toMatch(/\nrollback;\n/);
    expect(sql.replace(/--.*$/gm, "")).not.toMatch(/\b(insert|update|delete|alter|drop|create|truncate|grant|revoke)\b/i);
    const res = await db.exec(sql);
    const zeilen = res.find((r) => r.fields.some((f) => f.name === "werte_ausserhalb")).rows;
    const summe = res.find((r) => r.fields.some((f) => f.name === "validierbar")).rows;
    expect(summe).toHaveLength(13);
    const KS = "kraftstoff_kv_eintraege_status_liste";   // + la fiche '' posée avant
    for (const s of summe) {
      expect(s.verstoesse, s.constraint_name).toBe(s.constraint_name === KS ? 2 : 1);
      expect(s.validierbar).toBe(false);
    }
    for (const p of PRUEFUNGEN) {
      const w = zeilen.filter((z) => z.constraint_name === p.name).flatMap((z) => z.werte_ausserhalb).sort();
      expect(w, p.name).toEqual(p.name === KS ? ["", "E8-alt-hors-liste"] : ["E8-alt-hors-liste"]);
    }
    const ks = summe.find((s) => s.constraint_name === "kraftstoff_kv_eintraege_status_liste");
    expect(ks.leer_zeilen).toBe(1);                      // '' posé avant : compté, et violation
    expect(ks.null_zeilen).toBeGreaterThanOrEqual(1);    // NULL : compté, jamais violation
  });
  it("l'état d'une transaction lecture seule : rien n'a bougé", async () => {
    const n = (await eins(`select count(*)::int n from public.steuerfall_antworten where art = 'E8-alt-hors-liste'`)).n;
    expect(n).toBe(1);
  });
  it("mais MODIFIER une ligne d'avant hors liste est refusé (23514) — d'où la mesure avant tout", async () => {
    const e = await fehler(db.query(`update public.steuerfall_antworten set text = 'neu' where art = 'E8-alt-hors-liste'`));
    expect(e && e.code).toBe("23514");
    expect(e.message).toMatch(/steuerfall_antworten_art_liste/);
  });
});

describe("③ liste : chaque valeur passe, une valeur hors liste est refusée (23514), NULL comme décidé", () => {
  for (const p of PRUEFUNGEN) {
    it(p.name, async () => {
      if (p.familien) {
        for (const f of p.familien) {
          for (const w of f.werte) expect(await fehler(zeile(p, w, f)), `${f.quelle}/${f.teil} ${w}`).toBe(null);
          const e = await fehler(zeile(p, "E8-faux", f));
          expect(e && e.code, `${f.quelle}/${f.teil}`).toBe("23514");
          expect(e.message).toMatch(new RegExp(p.name));
          expect((await fehler(zeile(p, "", f)))?.code, "'' refusé").toBe("23514");
          expect(await fehler(zeile(p, undefined, f)), "NULL (clé absente) admis").toBe(null);
        }
        // un teil sans modèle de statut n'est pas borné
        expect(await fehler(zeile(p, "libre", { quelle: p.familien[0].quelle, teil: "e8_sans_modele" }))).toBe(null);
        return;
      }
      for (const w of p.werte) expect(await fehler(zeile(p, w)), w).toBe(null);
      const e = await fehler(zeile(p, "E8-faux"));
      expect(e && e.code).toBe("23514");
      expect(e.message).toMatch(new RegExp(p.name));
      const n = await fehler(zeile(p, null));
      if (p.nullErlaubt) expect(n, "NULL admis").toBe(null);
      else expect(n && n.code, "NULL refusé par NOT NULL").toBe("23502");
      if (p.kv4) expect((await fehler(zeile(p, "")))?.code).toBe("23514");
    });
  }
});

describe("④ les listes = les constantes des écrivains client", () => {
  const fam = (name, quelle, teil) => P[name].familien.find((f) => f.quelle === quelle && f.teil === teil).werte;
  it("Kraftstoff (logic.js KRAFTSTOFF_STATUS, ZUORDNUNG_STATUS, zuordnungMitStatus)", () => {
    gleich(fam("kraftstoff_kv_eintraege_status_liste", "state:fuelreq", "anfragen"), KRAFTSTOFF_STATUS);
    gleich(fam("kraftstoff_kv_eintraege_status_liste", "state:tankbelegzuordnung", null), ZUORDNUNG_STATUS);
    for (const r of [{ baustelleKey: "k|0", von: "LN" }, { baustelleKey: "k|0", automatisch: true }, { status: "x", baustelleKey: "k|0" }])
      expect(ZUORDNUNG_STATUS).toContain(zuordnungMitStatus(r).status);
  });
  it("Anträge (ANTRAG_STATUS, ANTRAG_TYP ; toutes les transitions restent dans la liste)", () => {
    gleich(fam("antraege_kv_eintraege_status_liste", "state:sonstige_antraege", "antraege"), ANTRAG_STATUS);
    gleich(fam("antraege_kv_eintraege_typ_liste", "state:sonstige_antraege", "antraege"), ANTRAG_TYP);
    for (const [von, nach] of Object.entries(ANTRAG_UEBERGANG)) {
      expect(ANTRAG_STATUS).toContain(von);
      for (const n of nach) expect(ANTRAG_STATUS).toContain(n);
    }
  });
  it("Koordination (TODO_STATUS, ZIEL_STATUS ⊇ ZIEL_URTEIL, BERICHT_STATUS)", () => {
    gleich(fam("koordination_kv_eintraege_status_liste", "state:koordination", "todos"), TODO_STATUS);
    gleich(fam("koordination_kv_eintraege_status_liste", "state:koordination", "ziele"), ZIEL_STATUS);
    for (const u of ZIEL_URTEIL) expect(ZIEL_STATUS).toContain(u);
    gleich(fam("koordination_kv_eintraege_status_liste", "state:koordination", "berichte"), BERICHT_STATUS);
    gleich(P.todo_status_verlauf_von_status_liste.werte, TODO_STATUS);
    gleich(P.todo_status_verlauf_nach_status_liste.werte, [...TODO_STATUS, "?"]);
  });
  it("Notation (VORSCHLAG_STATUS, STELLUNGNAHME_STATUS ; la porte refuse un statut hors liste)", async () => {
    gleich(fam("notation_kv_eintraege_status_liste", "state:notation", "notenVorschlaege"), VORSCHLAG_STATUS);
    gleich(fam("notation_kv_eintraege_status_liste", "state:notation", "stellungnahmen"), STELLUNGNAHME_STATUS);
    expect(stellungnahmeFehler({ baustelle: "B", betreff: "x", status: "ouvert" })).toBe("Unbekannter Status");
    expect(stellungnahmeFehler({ baustelle: "B", betreff: "x", status: "erledigt" })).toBe(null);
    expect(stellungnahmeFehler({ baustelle: "B", betreff: "x" })).toBe(null);
  });
  it("Reprises : FG_STATUS, UNTERKUNFT_STATUS, ENTSCHEIDUNG_STATUS + urteil + '?', FALL_ART", () => {
    gleich(P.fahrgemeinschaft_vorschlaege_status_liste.werte, FG_STATUS);
    gleich(P.unterkuenfte_status_liste.werte, UNTERKUNFT_STATUS);
    const urteile = new Set([wirkungBewerten({}).urteil, wirkungBewerten({ geplant: 100, erreicht: 80 }).urteil,
      wirkungBewerten({ geplant: 100, erreicht: 10 }).urteil, wirkungBewerten({ geplant: 0, erreicht: 5 }).urteil,
      wirkungBewerten({ geplant: 0, erreicht: 0 }).urteil]);
    gleich(P.statistik_entscheidung_verlauf_status_liste.werte, [...new Set([...ENTSCHEIDUNG_STATUS, ...urteile, "?"])]);
    gleich(P.steuerfall_antworten_art_liste.werte, Object.values(FALL_ART));
    for (const a of Object.values(FALL_ART))   // la clé fall:<art>:… que la reprise découpe
      expect(fallSchluessel({ art: a, baustelle: "B", datum: "2026-11-05" }).split(":")[1]).toBe(a);
  });
  it("Fuhrpark : DOK_ARTEN de l'écran = la liste = celle du backfill (seul écrivain de la table)", () => {
    const jsx = fs.readFileSync(path.join(ROOT, "src/modules/fuhrpark/components/FuhrparkBereich.jsx"), "utf8");
    const block = jsx.match(/const DOK_ARTEN = \[([\s\S]*?)\]\];/)[1];
    const arten = [...block.matchAll(/\["([a-z_]+)",/g)].map((m) => m[1]);
    expect(arten.length).toBe(7);
    gleich(P.fahrzeug_dokumente_art_liste.werte, arten);
    const bf = fs.readFileSync(path.join(ROOT, "supabase/functions/backfill/index.ts"), "utf8");
    const m = bf.match(/from\("fahrzeug_dokumente"\)\.upsert\(\{\s*source_key: d\.id, fahrzeug_id: fzId, art: imEnum\(d\.art, \[([^\]]*)\], "sonstiges"\)/);
    expect(m, "backfill borné par imEnum").toBeTruthy();
    gleich(JSON.parse("[" + m[1] + "]"), arten);
  });
});

describe("⑤ écrivains réels → app_state → miroir réel", () => {
  let version = 50000;
  const spiegeln = async (key, wert) => {
    version += 1;
    await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
      on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), version]);
  };
  const fehlerZahl = async () => (await eins(`select count(*)::int n from public.kv_spiegel_fehler`)).n;

  beforeAll(async () => {
    const an = { fuelreq: "an", tankbelegzuordnung: "an", lnanfragen: "an", notation: "an", koordination: "an", sonstige_antraege: "an" };
    await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
      on conflict (key) do update set value = public.app_config.value || $1::jsonb`, [JSON.stringify(an)]);
  });
  beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

  it("LN-Anfragen : anfordern puis erledigen → offen, erledigt, aucun refus", async () => {
    const vor = await fehlerZahl();
    await lnAnfrageRepository.anfordern({ key: "E8|box|0", tag: "2026-11-05", bi: 0, titel: "E8 Probe", wer: "LN",
      empfaenger: [{ id: "ma-e8", name: "Erna Probe" }] });
    await spiegeln(LNANFRAGE_KEY, await sGet(LNANFRAGE_KEY, []));
    expect((await q(`select status from public.ln_kv_anfragen where quelle = $1`, [LNANFRAGE_KEY])).map((r) => r.status)).toEqual(["offen"]);
    await lnAnfrageRepository.erledigen({ key: "E8|box|0" });
    await spiegeln(LNANFRAGE_KEY, await sGet(LNANFRAGE_KEY, []));
    expect((await q(`select status from public.ln_kv_anfragen where quelle = $1`, [LNANFRAGE_KEY])).map((r) => r.status)).toEqual(["erledigt"]);
    expect(await fehlerZahl()).toBe(vor);
  });

  it("Notation : stellungnahmeSpeichern + stellungnahmeStatus → offen, erledigt ; la porte refuse « faux »", async () => {
    const vor = await fehlerZahl();
    const s = await notationRepository.stellungnahmeSpeichern({ baustelle: "E8", betreff: "Verspätung",
      text: "Bitte", verursacher: ["ma-e8"], erstelltVon: "TL" });
    await spiegeln(NOTATION_KEY, await sGet(NOTATION_KEY, {}));
    await notationRepository.stellungnahmeStatus({ id: s.id, status: "erledigt" });
    await spiegeln(NOTATION_KEY, await sGet(NOTATION_KEY, {}));
    const r = await q(`select teil, status from public.notation_kv_eintraege where quelle = $1 and teil = 'stellungnahmen'`, [NOTATION_KEY]);
    expect(r.map((x) => x.status)).toEqual(["erledigt"]);
    expect(await fehlerZahl()).toBe(vor);
    await expect(notationRepository.stellungnahmeStatus({ id: s.id, status: "faux" })).rejects.toThrow(/Unbekannter Status/);
    await expect(notationRepository.stellungnahmeSpeichern({ baustelle: "E8", betreff: "x", status: "faux" })).rejects.toThrow(/Unbekannter Status/);
  });

  it("Kraftstoff : le dépôt du MA et la Zuordnung du LN (E7) passent le CHECK", async () => {
    const vor = await fehlerZahl();
    const TAG = "02.11-08.11.26", SCHICHT = `${TAG}_0_2`, MA = "P-E8-KS-MA";
    const { sSet } = await import("../../lib/storage.js");
    await sSet(FUELREQ_KEY, {
      anfragen: [{ id: "a-e8", status: "angenommen", maId: MA, name: "Erna Probe", schichtId: SCHICHT,
        schichtInfo: { baustelle: "E8-Probe" }, betragFreigegeben: 80, createdAt: "2026-11-04T05:40:00.000Z" }],
      transaktionen: [{ id: "tx-e8", anfrageId: "a-e8", maId: MA, betrag: 80 }],
      belege: [{ id: "b-e8", transaktionId: "tx-e8", dateiId: null, belegBetrag: null, betragGesendet: 80,
        status: "fehlt", erinnerungsStufe: 1, verbuchtDifferenz: 0 }],
      bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
    });
    await kraftstoffRepository.belegEinreichen({ maId: MA, transaktionId: "tx-e8", dateiId: "f-e8", belegBetrag: 79.9,
      baustellen: [{ schichtId: SCHICHT, baustelle: "E8-Probe" }] });
    await lnManagementRepository.tankbelegZuordnen({ belegId: "b-autre-e8", baustelleKey: `${TAG}|0`, baustelle: "E8-Probe", note: "", akteur: "LN" });
    await spiegeln(FUELREQ_KEY, await sGet(FUELREQ_KEY, {}));
    await spiegeln(TANKBELEG_ZUORDNUNG_KEY, await sGet(TANKBELEG_ZUORDNUNG_KEY, {}));
    const z = await q(`select status from public.kraftstoff_kv_eintraege where quelle = 'state:tankbelegzuordnung'`);
    expect(z.length).toBeGreaterThanOrEqual(2);
    for (const r of z) expect(ZUORDNUNG_STATUS).toContain(r.status);
    const b = await q(`select status from public.kraftstoff_kv_eintraege where quelle = 'state:fuelreq' and teil in ('anfragen', 'belege')`);
    expect(b.length).toBeGreaterThanOrEqual(2);
    expect(await fehlerZahl()).toBe(vor);
  });

  it("une fiche hors liste part dans kv_spiegel_fehler (23514) et MANQUE dans la table — le risque que la mesure couvre", async () => {
    const vor = await fehlerZahl();
    await spiegeln("state:lnanfragen", [{ id: "e8-faux", key: "E8|faux", status: "ouvert" }]);
    expect(await fehlerZahl()).toBe(vor + 1);
    const f = await eins(`select sqlstate, meldung from public.kv_spiegel_fehler order by id desc limit 1`);
    expect(f.sqlstate).toBe("23514");
    expect((await eins(`select count(*)::int n from public.ln_kv_anfragen where eintrag_id = 'e8-faux'`)).n).toBe(0);
  });
});

describe("⑦ 20261105080000 — les VALIDATE posés après la mesure 0/0 (05.11, train 13)", () => {
  it("la migration porte exactement les 13 VALIDATE du script, décommentés, et rien d'autre", () => {
    const sql = fs.readFileSync(path.join(ROOT, "supabase/migrations", "20261105080000_audit_e8_validate.sql"), "utf8");
    const code = sql.split("\n").filter((l) => l.trim() && !/^\s*--/.test(l));
    const soll = validateSql().split("\n").filter((l) => /validate constraint/.test(l)).map((l) => l.replace(/^--\s*/, ""));
    expect(code).toEqual(soll);
    expect(code).toHaveLength(13);
  });
});
