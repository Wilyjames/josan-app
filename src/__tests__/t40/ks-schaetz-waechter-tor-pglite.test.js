// ============================================================
//  T40 · étape 5 (M3.t40e5, 13.11.2026) — LA PORTE DU GARDIEN SERVEUR (supabase/functions/ks-schaetz-waechter/kern.js).
//  PGlite, toutes les migrations jusqu'à 20261112402140. DONNÉES INVENTÉES.
//   ① même interrupteur que l'app : alarmServerAn(carte) === schalterKarte.schalterAn("kraftstoff:alarm_server")
//     pour la carte posée par backendFlag (12 cartes, dont illisibles) ;
//   ② AUS (absente, « aus », « ein », carte illisible) : UNE seule lecture (app_config.read_from), aucune source lue,
//     aucune écriture, réponse { aus: true } ;
//   ③ AN sans sources branchées : rien d'écrit ;
//   ④ AN, une source manque : rien d'écrit (comme l'écran) ;
//   ⑤ AN, monde inventé : le lot remis à la base est EXACTEMENT celui de la règle de l'écran
//     (wochenVerbrauch → verbrauchAlarmGlocken), et la base pose 1 cloche ; deux passages → toujours 1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { waechterLauf, alarmServerAn, SCHALTER, berlinTag } from "../../../supabase/functions/ks-schaetz-waechter/kern.js";
import { schalterLeserSetzen, schalterAn } from "../../lib/schalterKarte.js";
import { schaetzLauf } from "../../modules/kraftstoff/schaetzLauf.js";
import { wochenVerbrauch, verbrauchAlarmGlocken } from "../../modules/kraftstoff/verbrauchSchaetzung.js";
import { matrixSchreiben, MATRIX_ART, LAGE } from "../../modules/einsatzsteuerung/logic.js";

const MIG = "20261112402140";
const KF = "00000000-0000-4000-8000-0000000a4e05";
const MA = [{ id: "ma-1", name: "Testa Fahrerin", start: "Musterweg 1, 67346 Speyer" }];
const BAU = "Probestr. 5, 76131 Karlsruhe";
const tagX = (gemeldet, maId) => ({ gemeldet, maId, auto: "X", funktion: "SAKRA" });
const woche = () => ({
  tag: "KW41-2026", monday: "2026-10-05",
  blocks: [{
    titles: ["Karlsruhe Hbf", "", "", "", "", "", ""], addr: BAU,
    days: [{ uhrzeit: "06:00-14:00", status: "Erfolgreich" }, { uhrzeit: "06:00-14:00", status: "Erfolgreich" }, {}, {}, {}, {}, {}],
    pers: [{ perDay: [tagX("Testa Fahrerin", "ma-1"), tagX("Testa Fahrerin", "ma-1"), {}, {}, {}, {}, {}] }],
  }],
});
const matrix = matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von: MA[0].start, nach: BAU },
  { km: 50, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-10-01" });
const FZ = [{ id: "fz-1", kennzeichen: "SP-XX 1", mitarbeiterId: "ma-1", verbrauch: 6 }];
const anfragen = (betrag) => [{ id: "a1", maId: "ma-1", name: "Testa Fahrerin", status: "angenommen", schichtId: "KW41-2026_0_0_0", betragFreigegeben: betrag }];
const HEUTE = "2026-10-07";
// la règle de l'écran, telle quelle
const lotEcran = (betrag) => verbrauchAlarmGlocken([wochenVerbrauch({ week: woche(), mitarbeiter: MA, matrix, fahrzeuge: FZ, preisEurL: 2, anfragen: anfragen(betrag),
  unterkuenfte: [], schwelleProzent: 20, wegToleranzProzent: 0 })]);
const welt = (betrag, over = {}) => ({
  weeks: async () => [woche()], mitarbeiter: async () => MA, preisEurL: async () => 2, anfragen: async () => anfragen(betrag),
  regeln: async () => ({ schwelleProzent: 20, wegToleranzProzent: 0 }), fahrzeuge: async () => FZ, matrix: async () => matrix,
  unterkuenfte: async () => [], ...over,
});

let db;
let lesungen = [];
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (wert) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(wert)]);
const karteLesen = async () => { lesungen.push("read_from"); const r = await q("select value from public.app_config where key = 'read_from'"); return r.length ? r[0].value : {}; };
const fuehren = async (p) => { lesungen.push("fuehren"); return (await q("select public.ks_schaetz_glocken_fuehren($1::jsonb) r", [JSON.stringify(p)]))[0].r; };
const glocken = () => q("select empfaenger_id, quelle_id, zurueckgezogen_am from public.notifications where typ = 'kraftstoff_ueber_schaetzung' order by quelle_id");
const spion = (quellen) => { const o = {}; for (const [k, f] of Object.entries(quellen)) o[k] = async () => { lesungen.push("quelle:" + k); return f(); }; return o; };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f.split("_")[0] <= MIG) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'kf@t40e5.test')", [KF]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'kf@t40e5.test', 'disposition', 'kraftstoff', 'Kara Kraft', true)", [KF]);
}, 300000);
afterAll(async () => { schalterLeserSetzen(null); if (db) await db.close(); });

describe("T40 e5 · la porte du gardien serveur", () => {
  it("① même interrupteur que l'app (schalterKarte, lecteur posé par backendFlag)", () => {
    const karten = [undefined, null, [], "an", 7, {}, { [SCHALTER]: "an" }, { [SCHALTER]: "aus" }, { [SCHALTER]: "ein" },
      { [SCHALTER]: "AN" }, { [SCHALTER]: true }, { planung: "tables", [SCHALTER]: "an" }];
    for (const k of karten) {
      schalterLeserSetzen(() => k);
      expect(alarmServerAn(k), JSON.stringify(k)).toBe(schalterAn(SCHALTER));
    }
    schalterLeserSetzen(() => { throw new Error("illisible"); });
    expect(schalterAn(SCHALTER)).toBe(false);
    schalterLeserSetzen(null);
  });

  it("② AUS : une seule lecture, aucune source, aucune écriture", async () => {
    for (const k of [{}, { [SCHALTER]: "aus" }, { [SCHALTER]: "ein" }, { planung: "tables" }]) {
      await setzen(k);
      lesungen = [];
      const r = await waechterLauf({ karteLesen, quellenBauen: () => spion(welt(40)), lauf: schaetzLauf, fuehren, heuteIsoTag: HEUTE });
      expect(r).toEqual({ aus: true });
      expect(lesungen).toEqual(["read_from"]);
    }
    lesungen = [];
    expect(await waechterLauf({ karteLesen: async () => { lesungen.push("read_from"); throw new Error("panne"); }, quellenBauen: () => spion(welt(40)), lauf: schaetzLauf, fuehren, heuteIsoTag: HEUTE }))
      .toMatchObject({ aus: true });
    expect(lesungen).toEqual(["read_from"]);
    expect(await glocken()).toEqual([]);
  });

  it("③ AN sans sources branchées : rien d'écrit", async () => {
    await setzen({ [SCHALTER]: "an" });
    lesungen = [];
    expect(await waechterLauf({ karteLesen, fuehren, heuteIsoTag: HEUTE })).toMatchObject({ aus: false, bereit: false });
    expect(lesungen).toEqual(["read_from"]);
    expect(await glocken()).toEqual([]);
  });

  it("④ AN, une source manque : rien d'écrit (comme l'écran)", async () => {
    lesungen = [];
    const r = await waechterLauf({ karteLesen, quellenBauen: () => spion(welt(40, { fahrzeuge: async () => { throw new Error("weg"); } })), lauf: schaetzLauf, fuehren, heuteIsoTag: HEUTE });
    expect(r).toMatchObject({ aus: false, bereit: false, fehlt: ["fahrzeuge"] });
    expect(lesungen).not.toContain("fuehren");
    expect(await glocken()).toEqual([]);
  });

  it("⑤ AN, monde inventé : le lot remis = le lot de l'écran ; 1 cloche ; deux passages → 1", async () => {
    let remis = null;
    const garde = async (p) => { remis = p; return fuehren(p); };
    const r = await waechterLauf({ karteLesen, quellenBauen: () => welt(40), lauf: schaetzLauf, fuehren: garde, heuteIsoTag: HEUTE });
    expect(r).toMatchObject({ aus: false, bereit: true, wochen: ["KW41-2026"] });
    const e = lotEcran(40);
    expect(e.lot.length).toBe(1);
    expect(remis).toEqual({ lot: e.lot, jeWoche: e.jeWoche });
    expect(r.ergebnis).toMatchObject({ gesetzt: 1, zurueckgezogen: 0 });
    expect(await waechterLauf({ karteLesen, quellenBauen: () => welt(40), lauf: schaetzLauf, fuehren, heuteIsoTag: HEUTE })).toMatchObject({ ergebnis: { gesetzt: 0 } });
    const g = await glocken();
    expect(g.length).toBe(1);
    expect(g[0]).toMatchObject({ empfaenger_id: KF, quelle_id: "ks-schaetzung:KW41-2026:ma-1", zurueckgezogen_am: null });
    expect(lotEcran(20).lot.length).toBe(0);
  });

  it("⑥ la règle lit, PENDANT le calcul, les interrupteurs de la carte lue (lecteur posé), pas un AUS par défaut", async () => {
    const vu = [];
    const lauf = async () => { vu.push(schalterAn("lohn:ohne_pause_schicht"), schalterAn("vertrag:x")); return { bereit: false, fehlt: ["test"] }; };
    for (const wert of ["an", "aus"]) {
      await setzen({ [SCHALTER]: "an", "lohn:ohne_pause_schicht": wert, "vertrag:x": "an" });
      schalterLeserSetzen(null);
      await waechterLauf({ karteLesen, quellenBauen: () => ({}), lauf, fuehren, heuteIsoTag: HEUTE, leserSetzen: schalterLeserSetzen });
    }
    expect(vu).toEqual([true, true, false, true]);
    vu.length = 0; schalterLeserSetzen(null);
    await waechterLauf({ karteLesen, quellenBauen: () => ({}), lauf, fuehren, heuteIsoTag: HEUTE });
    expect(vu, "sans lecteur posé : tout AUS — c'est le trou que leserSetzen ferme").toEqual([false, false]);
    schalterLeserSetzen(null);
  });

  it("le jour de Berlin (la semaine de l'écran)", () => {
    expect(berlinTag(new Date("2026-10-07T22:30:00Z"))).toBe("2026-10-08");
    expect(berlinTag(new Date("2026-10-07T21:30:00Z"))).toBe("2026-10-07");
  });
});
