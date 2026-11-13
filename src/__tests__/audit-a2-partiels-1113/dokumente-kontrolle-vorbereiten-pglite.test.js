// FAUTE-A2-partiels-06 (audit 13.11) · migration 20261113432300 — le droit C9 « sonder.kontrolle_vorbereiten »
// pose son Kontrollbogen, côté client (porte nachfuehren) ET côté serveur (part teilrecht), sous l'interrupteur
// AUS « dokumente:kontrolle_vorbereiten ». Les écritures jouées au serveur sont celles du VRAI client
// (dokumentAblage.nachfuehren, magasin démo), comme ext03/dokumente-je-tuer-pglite. Monde inventé.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { setzen, lesen, aendern } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE } from "../w4/_r32.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const MIGRATION = "20261113432300_a2_dokumente_kontrolle_vorbereiten.sql";
const { MEM, setDemo, sGet } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../lib/dokument/ablage.js");
const { KONTROLLE_VORLAGE_ID } = await import("../../lib/kontrolle.js");
const { kontrolleVorbereitenSetzen, KONTROLLBOGEN_VORLAGE, KONTROLLE_VORBEREITEN_SCHALTER } = await import("../../lib/dokument/kontrolleVorbereitenTuer.js");

const ALLE = [...PROFILE, "anna"];   // 15 profils Dispo + le Mitarbeiter = 16
const C9 = ["master", "einsatzleiter", "qm", "projektmanager"];   // migration 20261031137000 (administrator, einsatzleiter, qualitaetsmanagement, projektmanager)
const kontrolle = (von) => ({ vorlage: KONTROLLE_VORLAGE_ID, vorlageVersion: "2.0", baustellen: ["26.10-01.11.26|0"],
  zeitraum: { von: "2026-10-27", bis: "2026-10-27" },
  felder: { baustelle: { wert: "Musterstrecke Nord", schicht: "plan", herkunft: "Wochenplan" } },
  tabellen: { personal: [{ name: "Anna Muster", funktion: "150 SA" }], massnahmen: [], kontakte: [] }, zuErgaenzen: [], von });

const S = {};   // états du magasin, produits par le vrai client
const rollen = {};
let mit, ohne;
const an = async (db, wert) => db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || $1::jsonb`, [JSON.stringify({ [KONTROLLE_VORBEREITEN_SCHALTER]: wert })]);
const aus = async (db) => db.query(`update public.app_config set value = value - $1 where key = 'read_from'`, [KONTROLLE_VORBEREITEN_SCHALTER]);

beforeAll(async () => {
  setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setSchreibRechteAktuell(null);
  // ① client, interrupteur AUS : le QM est refusé (comme aujourd'hui)
  kontrolleVorbereitenSetzen(false);
  setVerlaufAkteur({ name: "Quentin Prüfer", drole: "qm" });
  rollen.ausQm = await dokumentAblage.nachfuehren(kontrolle("Quentin Prüfer"));
  // ② client, interrupteur AN : le QM pose son Kontrollbogen ; une autre vorlage lui reste refusée
  kontrolleVorbereitenSetzen(true);
  S.leer = structuredClone(await sGet(DOKUMENTE_KEY, []));
  rollen.anQm = await dokumentAblage.nachfuehren(kontrolle("Quentin Prüfer"));
  S.kontrolleNeu = structuredClone(await sGet(DOKUMENTE_KEY, []));
  rollen.anQmAndere = await dokumentAblage.nachfuehren({ vorlage: "JOS-SAKRA-CL-001", baustellen: ["26.10-01.11.26|0"], felder: {}, von: "Quentin Prüfer" });
  setVerlaufAkteur({ name: "Lina Lohn", drole: "lohn" });
  rollen.anLohn = await dokumentAblage.nachfuehren(kontrolle("Lina Lohn"));
  // ③ un Kontrollbogen mis à jour (nouvelle version) par le QM
  setVerlaufAkteur({ name: "Quentin Prüfer", drole: "qm" });
  const k2 = kontrolle("Quentin Prüfer"); k2.felder = { ...k2.felder, baustelle: { wert: "Musterstrecke Süd", schicht: "plan", herkunft: "Wochenplan" } };
  rollen.anQm2 = await dokumentAblage.nachfuehren(k2);
  S.kontrolleV2 = structuredClone(await sGet(DOKUMENTE_KEY, []));
  kontrolleVorbereitenSetzen(null);
  setDemo(false);
  mit = await r32Base();
  ohne = await r32Base({ ohne: [MIGRATION] });
}, 300000);
afterAll(async () => { kontrolleVorbereitenSetzen(null); setVerlaufAkteur(null); for (const d of [mit, ohne]) if (d) await d.close(); });

const urteil = async (db, p, vor, nach) => { await setzen(db, "state:dokumente", vor); const r = await aendern(db, p, "state:dokumente", () => nach); return r.ok ? "ok" : (r.code || "x"); };

describe("client (porte nachfuehren)", () => {
  it("AUS : le QM est refusé « keine_berechtigung » (inchangé)", () => {
    expect(rollen.ausQm.refus && rollen.ausQm.refus.code).toBe("keine_berechtigung");
  });
  it("AN : le QM pose un Kontrollbogen, puis sa nouvelle version", () => {
    expect(rollen.anQm.refus, JSON.stringify(rollen.anQm.refus)).toBeFalsy();
    expect(S.kontrolleNeu.some((d) => d.vorlage === KONTROLLBOGEN_VORLAGE)).toBe(true);
    expect(rollen.anQm2.refus, JSON.stringify(rollen.anQm2.refus)).toBeFalsy();
  });
  it("AN : une autre vorlage reste refusée au QM ; la Lohn (qui tient « dateien ») est inchangée", () => {
    expect(rollen.anQmAndere.refus && rollen.anQmAndere.refus.code).toBe("keine_berechtigung");
    expect(rollen.anLohn.refus).toBeFalsy();   // la Lohn tient « dateien » (roles.js) : inchangé
  });
  it("la vorlage de la porte = celle de lib/kontrolle.js", () => { expect(KONTROLLBOGEN_VORLAGE).toBe(KONTROLLE_VORLAGE_ID); });
});

describe("serveur · migration 432300", () => {
  it("prémisse : la part existe, recht sonder.kontrolle_vorbereiten, forme schalter", async () => {
    const r = (await mit.query("select recht, regel->>'form' f, regel->>'schalter' s from public.app_state_teilrecht where grundschluessel='state:dokumente' and bereich='kontrolle_vorbereiten'")).rows;
    expect(r).toEqual([{ recht: "sonder.kontrolle_vorbereiten", f: "schalter", s: "dokumente:kontrolle_vorbereiten" }]);
    expect((await ohne.query("select 1 from public.app_state_teilrecht where bereich='kontrolle_vorbereiten'")).rows).toHaveLength(0);
  });
  it("③ AUS : le jugement de state:dokumente est IDENTIQUE avec et sans la migration, pour les 16 profils", async () => {
    await aus(mit);
    const faelle = [["Kontrollbogen neu", S.leer, S.kontrolleNeu], ["Kontrollbogen v2", S.kontrolleNeu, S.kontrolleV2],
      ["retirer", S.kontrolleV2, S.leer]];
    const diff = [];
    for (const [n, vor, nach] of faelle) for (const p of ALLE) {
      const a = await urteil(mit, p, vor, nach), b = await urteil(ohne, p, vor, nach);
      if (a !== b) diff.push(`${n} · ${p} : avec ${a}, sans ${b}`);
    }
    expect(diff).toEqual([]);
  }, 300000);
  it("AN : QM et PM posent puis mettent à jour un Kontrollbogen ; sans la migration : refusés", async () => {
    await an(mit, "ein"); await an(ohne, "ein");
    for (const p of ["qm", "projektmanager"]) {
      expect(await urteil(mit, p, S.leer, S.kontrolleNeu), p).toBe("ok");
      expect(await urteil(mit, p, S.kontrolleNeu, S.kontrolleV2), p).toBe("ok");
      expect(await urteil(ohne, p, S.leer, S.kontrolleNeu), p).not.toBe("ok");
    }
    await aus(mit); await aus(ohne);
  }, 120000);
  it("AN : ce que la part ferme — autre vorlage, retrait, Kontrollbogen gelé, profil sans C9", async () => {
    await an(mit, "ein");
    const andere = [...S.leer, { id: "x-1", vorlage: "JOS-SAKRA-CL-001", zustand: "Entwurf", felder: {} }];
    expect(await urteil(mit, "qm", S.leer, andere)).not.toBe("ok");
    expect(await urteil(mit, "qm", S.kontrolleNeu, S.leer)).not.toBe("ok");
    const gelesen = S.kontrolleNeu.map((d) => (d.vorlage === KONTROLLBOGEN_VORLAGE ? { ...d, zustand: "unterschrieben" } : d));
    const geaendert = gelesen.map((d) => (d.vorlage === KONTROLLBOGEN_VORLAGE ? { ...d, felder: { ...d.felder, x: { wert: "neu" } } } : d));
    expect(await urteil(mit, "qm", gelesen, geaendert)).not.toBe("ok");
    for (const p of ALLE.filter((x) => !C9.includes(x))) {
      const ohneRecht = await urteil(ohne, p, S.leer, S.kontrolleNeu);
      expect(await urteil(mit, p, S.leer, S.kontrolleNeu), `${p} : la part ne lui donne rien`).toBe(ohneRecht);
    }
    await aus(mit);
  }, 300000);
  it("④ anon → 42501 (aucune écriture de state:dokumente)", async () => {
    await setzen(mit, "state:dokumente", S.leer);
    await mit.exec("set role anon");
    let code = null;
    try { await mit.query("update public.app_state set value = $1 where key = 'state:dokumente'", [JSON.stringify(S.kontrolleNeu)]);
      const n = (await mit.query("select value from public.app_state where key='state:dokumente'")).rows; code = n.length ? "lu" : "0ROWS"; }
    catch (e) { code = e.code; } finally { await mit.exec("reset role"); }
    expect(["42501", "0ROWS"]).toContain(code);
    expect((await lesen(mit, "state:dokumente")).value).toEqual(S.leer);
    // insert anonyme direct : refusé
    await mit.exec("set role anon");
    let c2 = null; try { await mit.query("insert into public.app_state (key, value) values ('state:dokumente-x', '[]')"); c2 = "ok"; } catch (e) { c2 = e.code; } finally { await mit.exec("reset role"); }
    expect(c2).toBe("42501");
  });
  it("rejouable", async () => {
    const q = "select bereich, recht, regel from public.app_state_teilrecht where grundschluessel = 'state:dokumente' order by bereich";
    const vor = (await mit.query(q)).rows;
    await mit.exec(fs.readFileSync(`supabase/migrations/${MIGRATION}`, "utf8"));
    expect((await mit.query(q)).rows).toEqual(vor);
  });
});
