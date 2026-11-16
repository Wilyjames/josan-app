// ============================================================
//  LOT B 03.11.2026 ② — DIE WACHEN AUF DER PROBE URTEILEN WIE AUF DER ZEILE
//  (20261103171100, Schalter dokumente:blob = nachzug).
//  Die ECHTEN Gesten von ext03/dokumente-je-tuer (Kopie ihres Aufbaus :
//  dokumentAblage im Demo-Speicher, vorher/nachher abgegriffen) — je Geste und
//  je der fünfzehn Dispo-Profile : die ganze Schreibung (heute, Schalter AUS)
//  und die Fiche über die direkte Tür (dokument_setzen bzw. dokumente_zeilen_setzen,
//  Schalter EIN) geben DASSELBE Urteil ; was durchkommt, wird gleich gespeichert ;
//  auf dem direkten Weg bleibt der Text der KV-Zeile unberührt.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import process from "node:process";
import { emptyBlock } from "../../lib/woche.js";
import { setzen, lesen, aendern, U } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE } from "../w4/_r32.js";

vi.mock("../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

// 28.10.2026 · EXT-19 (3.5.2, Koordinator #20 11:55Z) — RETIRER UNE FICHE PASSE PAR LA GESTE NOMMÉE.
// La Notbremse (trg_19, 20261030250000) refuse toute écriture entière d'un client qui retire une
// fiche ; le DROIT de retirer (dateien sur un document ouvert, config.write) reste le même, jugé par
// trg_16 comme avant, mais par la porte dokumente_entfernen (20261030250100). Mêmes claims que
// `aendern` (_ma-schreiben.js `als`).
const { MEM, setDemo, sGet } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../lib/dokument/ablage.js");
const C = await import("../../lib/checkliste.js");
const { KONTROLLE_VORLAGE_ID } = await import("../../lib/kontrolle.js");
const { erfassungAnwenden, ERFASSUNG } = await import("../../lib/kontrolleErfassung.js");
const { schreibRollen } = await import("../../lib/roles.js");
await import("jspdf");

const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const ANR = "A-MUSTER-60";
function wochen() {
  const b = emptyBlock();
  for (const d of [0, 1]) {
    b.titles[d] = "Musterstrecke Nord-Ost";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Muster Bahn AG", anr: ANR, z: { eigentum: { massnahme: "josan" } } };
  }
  const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
  b.pers = [p(), p()];
  b.pers[0].perDay[0] = { gemeldet: "Berta Muster", funktion: "150 SA" };
  b.pers[1].perDay[0] = { gemeldet: "Cem Muster", funktion: "200 ARB" };
  b.mat = [{ tag: 0, name: "FA Normal", artikelId: "std-fa-normal", menge: "600", einheit: "m" }];
  return [{ tag: "19.10-25.10.26", monday: new Date(2026, 9, 19).toISOString(), blocks: [b] }];
}
const BERTA = { name: "Berta Muster", maId: "ma-berta", drole: "mitarbeiter" };
const LEITUNG = { name: "Egon Muster", maId: "ma-egon", drole: "einsatzleiter" };
const LAGER = { name: "Lina Muster", maId: "ma-lina", drole: "material" };

const ALLE = PROFILE;
const rollen = (...b) => [...new Set(b.flatMap((x) => schreibRollen(x, null)))].filter((p) => PROFILE.includes(p));

/** Les gestes réels : [nom, profils admis par la porte du client, avant, après]. */
const GESTEN = [];
async function geste(name, zugelassen, fn) {
  const vor = structuredClone(await sGet(DOKUMENTE_KEY, []));
  const r = await fn();
  expect(r && r.refus, `${name} : ${JSON.stringify(r && r.refus)}`).toBeFalsy();
  const nach = structuredClone(await sGet(DOKUMENTE_KEY, []));
  expect(nach, `${name} n'a rien écrit`).not.toEqual(vor);
  GESTEN.push({ name, zugelassen, vor, nach });
  return r;
}

let db;
beforeAll(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Tara Leitung", drole: "teamleiter" });
  // ① la Baustellen-Checkliste : posée, ouverte, descendue, signée zone par zone, archivée
  const weeks = wochen();
  const grappe = { ...C.checklisteGrappen({ weeks })[0], nurAnr: ANR };
  const bund = C.postfachDerGruppe(weeks, grappe, null);
  const e = C.checklisteEntwurf(bund, { akte: "AKTE-2026-0600" });
  const gabarit = C.checklisteGabarit(e.jahr);
  const n = await geste("nachfuehren (poser)", rollen("dateien"),
    () => dokumentAblage.nachfuehren({ ...e, baustellen: ["19.10-25.10.26|0"], von: "Tara Leitung" }));
  const id = n.dokument.id;
  await geste("geoeffnet", ALLE, () => dokumentAblage.geoeffnet(id, { von: "Egon Muster" }));
  await geste("heruntergeladen", ALLE, () => dokumentAblage.heruntergeladen(id, { von: "Egon Muster" }));
  await geste("unterschreiben sa", ALLE, () => dokumentAblage.unterschreiben(id, gabarit, { zone: "sa", bild: STRICH, person: BERTA, einsaetze: bund.einsaetze }));
  await geste("unterschreiben einsatzleitung", ALLE, () => dokumentAblage.unterschreiben(id, gabarit, { zone: "einsatzleitung", bild: STRICH, person: LEITUNG, einsaetze: bund.einsaetze }));
  const z = await geste("unterschreiben lagerist (gelé)", ALLE, () => dokumentAblage.unterschreiben(id, gabarit, { zone: "lagerist", bild: STRICH, person: LAGER, einsaetze: bund.einsaetze }));
  expect(z.dokument.zustand).toBe("unterschrieben");
  setVerlaufAkteur({ name: "Gerd Führung", drole: "chefin" });
  await geste("archivieren (gelé)", rollen("dokument_archivieren"), () => dokumentAblage.archivieren(id, { grund: "Akte abgeschlossen", von: "Gerd Führung" }));
  // ② le Kontrollbogen : posé, puis saisi « In der App » (dateien || qm_freigabe)
  setVerlaufAkteur({ name: "Tara Leitung", drole: "teamleiter" });
  const k = await geste("entwurfAnlegen (Kontrolle)", rollen("dateien"), () => dokumentAblage.entwurfAnlegen({
    vorlage: KONTROLLE_VORLAGE_ID, vorlageVersion: "2.0", baustelle: "26.10-01.11.26|0",
    zeitraum: { von: "2026-10-27", bis: "2026-10-27" },
    felder: { baustelle: { wert: "Musterstrecke Nord", schicht: "plan", herkunft: "Wochenplan" } },
    tabellen: { personal: [{ name: "Anna Muster", funktion: "150 SA" }], massnahmen: [], kontakte: [] },
    zuErgaenzen: [], von: "Tara Leitung" }));
  setVerlaufAkteur({ name: "Quentin Prüfer", drole: "qm" });
  const erfasst = erfassungAnwenden(k.dokument, { modus: ERFASSUNG.APP, bemerkungen: { bemerkung_3: "Plan liegt vor" },
    bewertungen: { bewertung_3: "in_ordnung" }, kraefte: [], maengel: [] }, { am: "2026-10-27T09:00:00.000Z", von: "Quentin Prüfer" });
  await geste("kontrolleErfassen", rollen("dateien", "qm_freigabe"), () => dokumentAblage.kontrolleErfassen(erfasst, { von: "Quentin Prüfer" }));
  setDemo(false);
  db = await r32Base();
}, 300000);
afterAll(async () => { if (db) await db.close(); setDemo(false); });


const KARTE = (an) => ({ "schreib_zeile.dokumente": "ein", "lies_zeile.dokumente": "ein", "dokumente:cas": "fiche", ...(an ? { "dokumente:blob": "nachzug" } : {}) });
async function karteB(d, an) {
  await d.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(KARTE(an))]);
  await d.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb)
    on conflict (key) do update set value = excluded.value`);
}
async function alsP(d, wer, fn) {
  await d.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: U[wer], user_role: wer === "dispo" ? "einsatzleiter" : "mitarbeiter", role: "authenticated" })]);
  await d.exec("set role authenticated");
  try { return await fn(); } catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; } finally {
    await d.exec("reset role");
    await d.query("select set_config('request.jwt.claims', '', false)");
  }
}
const stabilW = (v) => (Array.isArray(v) ? v.map(stabilW) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, stabilW(v[k])])) : v);
const kan = (x) => JSON.stringify(stabilW(x));

describe("LOT B · die Wachen auf der Probe = die Wachen auf der Zeile", () => {
  it("die Probe trägt die Auslöser von app_state", async () => {
    const p = (await db.query("select public.dokumente_probe_paritaet() p")).rows[0].p;
    expect([p.fehlt, p.zuviel]).toEqual([[], []]);
  });
  it("jede Geste, jedes Profil : dasselbe Urteil, derselbe gespeicherte Inhalt", async () => {
    const fehler = [];
    let direkt = 0, gleich = 0, abgelehnt = 0;
    for (const g of GESTEN) {
      const vorMap = new Map(g.vor.map((x) => [x.id, x]));
      const geaendert = g.nach.filter((x) => kan(vorMap.get(x.id)) !== kan(x));
      if (g.nach.length < g.vor.length || !geaendert.length) continue;   // Entfernen : nicht der direkte Weg
      for (const p of PROFILE) {
        // heute (AUS) : die ganze Schreibung — zuvor der Text der Zeilen (die vorige Runde schrieb direkt)
        await db.query("select public.dokumente_blob_nachziehen()");
        await karteB(db, false);
        await setzen(db, "state:dokumente", g.vor);
        const heute = await aendern(db, p, "state:dokumente", () => g.nach);
        const nachHeute = (await lesen(db, "state:dokumente")).value;
        // EIN : die Fiche(s) über die direkte Tür
        await karteB(db, true);
        await setzen(db, "state:dokumente", g.vor);
        const z0 = (await db.query("select value, version from public.app_state where key = 'state:dokumente'")).rows[0];
        const bereit = (await db.query("select public.dokumente_direkt_bereit('state:dokumente') b")).rows[0].b;
        let r;
        if (geaendert.length === 1) {
          r = await alsP(db, p, async () => (await db.query("select public.dokument_setzen('state:dokumente', $1, $2) r", [JSON.stringify(geaendert[0]), Number(z0.version)])).rows[0].r);
        } else {
          const aend = geaendert.map((x) => ({ teil: "", id: x.id, alt: vorMap.get(x.id) || null, neu: JSON.stringify(x) }));
          r = await alsP(db, p, async () => (await db.query("select public.dokumente_zeilen_setzen('state:dokumente', $1::jsonb) r", [JSON.stringify(aend)])).rows[0].r);
        }
        const okNeu = !!(r && r.ok);
        if (!okNeu) abgelehnt++;
        if (okNeu !== !!heute.ok) fehler.push(`${g.name} · ${p} : heute ${heute.ok ? "ok" : heute.code} / direkt ${okNeu ? "ok" : (r.code || JSON.stringify(r))}`);
        if (okNeu && r.weg === "zeile") {
          direkt++;
          const z1 = (await db.query("select value from public.app_state where key = 'state:dokumente'")).rows[0];
          if (z1.value !== z0.value) fehler.push(`${g.name} · ${p} : der Text der KV-Zeile wurde geschrieben`);
          const l = await alsP(db, "master", async () => (await db.query("select value from public.kv_zeilen_lesen(array['state:dokumente'])")).rows[0]);
          if (kan(JSON.parse(l.value)) !== kan(nachHeute)) fehler.push(`${g.name} · ${p} : gespeichert anders als heute`); else gleich++;
        }
        if (!bereit) fehler.push(`${g.name} · ${p} : direkter Weg nicht bereit`);
      }
    }
    process.stdout.write(`[LOT-B probe] direkt ${direkt}, gleich gespeichert ${gleich}, abgelehnt (beide Wege) ${abgelehnt}\n`);
    expect(fehler).toEqual([]);
    expect(direkt).toBeGreaterThan(20);
    expect(abgelehnt).toBeGreaterThan(0);
  }, 900000);
});
