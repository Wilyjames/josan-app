// ============================================================
//  OKT-UMSCHLÜSSELN · ÉTAPE 5 (06.11.2026) — LE RECALAGE ÉCRIT LE KV ;
//  LES TABLES ET LES LIGNES SUIVENT-ELLES ?
//
//  La question du coordinateur : en production, ces familles se lisent par
//  les tables (read_from["kvs:<d>"] = "tables", lies_zeile.chat = "ein") et
//  s'écrivent par ligne (schreib_zeile.<d> = "ein"). Si la ligne fait foi,
//  un recalage qui n'écrit que le blob laisserait la table à l'ancienne
//  position.
//
//  CE QUE LE CODE DIT (lu, pas supposé) :
//   · kv_zeilen_setzen (20261031161100) patche la VALEUR COURANTE d'app_state
//     et ne fait que BOOKER les lignes : app_state reste la source ;
//   · trg_97_u1_kv_zeilen_blob (20261031161800) : toute écriture du blob
//     ENTIER (le « heutiger Weg » de l'app, ZEILE_BLOB) remet kv_zeilen à
//     jour ; trg_96 refait la forme de lecture ; trg_95 les copies kvs: ;
//   · kv_zeilen_lesen ne rend les lignes que si leur empreinte est celle de
//     la forme : sinon il relit le blob — jamais une valeur périmée.
//
//  CE BANC LE PROUVE sur PGlite avec TOUTES les migrations, les interrupteurs
//  de la production allumés, l'écriture faite par la fonction même de
//  l'outil (appStateCas), et la lecture par les deux portes de l'app
//  (kv_zeilen_lesen, kv_tabellen_lesen) avec les droits d'un Disponent.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { seitenUmschluesseln, umschluesselnZuSchreiben } from "../lib/dispo/wocheUmschluesseln.js";
import { appStateCas, appStateAnlegen } from "../../scripts/dispo/woche-ersetzen.mjs";

const DISPO = "00000000-0000-4000-8000-00000000c501";
const TAG = "28.09-04.10.26", SLUG = "28-09-04-10-26";
const ANNA = "Anna Beispiel", BERT = "Bert Muster";
let db;
const sql = async (_w, q) => (await db.query(q)).rows;
const roh = async (q, p) => (await db.query(q, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const zelle = (n) => ({ funktion: n ? "SAS" : "", gemeldet: n || "", abgerechnet: "", auto: "" });
const kasten = (titel, sid, n) => ({ addr: "", rechnr: "", titles: [titel, "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, (_, d) => (d === 0 ? { ...leer(), kunde: "K", uhrzeit: "07:00-15:00", anr: "A-1", sid } : leer())),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => zelle(d === 0 ? n : "")) }], mat: [] });
const ALT = { tag: TAG, monday: "2026-09-28", blocks: [kasten("Nord", "n", ANNA), kasten("Sued", "s", BERT)] };
const NEU = { tag: TAG, monday: "2026-09-28", blocks: [kasten("Sued", "s", BERT), kasten("Nord", "n", ANNA)] };

//  Les familles de la revue d'octobre, dans leur forme réelle (anonymisée).
const START = {
  "state:ist": { [`${TAG}_0_0_0`]: { von: "07:00", bis: "16:00", st: "ok" }, "05.10-11.10.26_0_0_0": { von: "06:00", bis: "14:00", st: "ok" } },
  "state:koordination": { todos: [{ id: "t1", vorschlagKey: `auto:ln:${TAG}|0|0`, clientRequestId: `auto:ln:${TAG}|0|0`, titel: "LN zuordnen" }], ziele: [], berichte: [], entscheidungen: [], entscheidungAufschuebe: [] },
  "state:fuelreq": { anfragen: [{ id: "a1", schichtId: `${TAG}_0_0_0`, baustellen: [{ schichtId: `${TAG}_0_0_0` }], freigegebenFuer: [`${TAG}_0_0_0`] }],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, rueckzahlungen: [], lohnabzuege: [], belegverluste: [], chats: [], verbrauchRegeln: {} },
  "state:sonstige_antraege": { antraege: [], checkins: [{ id: "c1", zuweisungRef: `${TAG}:0:0:${ANNA}` }] },
  "state:tankbelegzuordnung": { "be-1": { baustelleKey: `${TAG}|0` } },
  "state:lnklaerung": [{ id: "k1", ref: { baustelleKey: `${TAG}|0|0` } }],
  "state:chatindex": [`b_${SLUG}_b0`, `b_${SLUG}_b1`],
  [`chat:konv:b_${SLUG}_b0`]: { messages: [{ id: "m-n", text: "Nord" }] },
  [`chat:konv:b_${SLUG}_b1`]: { messages: [{ id: "m-s", text: "Sued" }] },
  "state:msgs": [{ id: "g1", maId: "f1", text: `*Einsatzplan* ${TAG}` }],
};
const DOMAENEN = ["ist", "koordination", "fuelreq", "sonstige_antraege", "tankbelegzuordnung", "lnklaerung", "chatindex", "chat", "msgs"];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'dispo@okt.test')", [DISPO]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'dispo@okt.test', 'disposition', 'master')", [DISPO]);
  //  Les interrupteurs de la production (message du coordinateur, 06.11).
  const readFrom = { chat: "kv", "lies_zeile.chat": "ein" };
  for (const d of DOMAENEN) { readFrom[`schreib_zeile.${d}`] = "ein"; readFrom[`kvs:${d}`] = "tables"; }
  await roh(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(readFrom)]);
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = excluded.value`,
    [JSON.stringify(Object.fromEntries(DOMAENEN.map((d) => [d, "an"])))]);
  for (const [k, w] of Object.entries(START)) await roh("insert into public.app_state (key, value, version) values ($1, $2, 1)", [k, JSON.stringify(w)]);
}, 600000);
afterAll(async () => { await db?.close(); });

const zeilenLesen = (key) => als(DISPO, async () => (await roh("select value, quelle, grund from public.kv_zeilen_lesen($1::text[])", [[key]]))[0]);
const tabellenLesen = (key) => als(DISPO, async () => (await roh("select value, quelle, abweichung from public.kv_tabellen_lesen($1::text[])", [[key]]))[0]);
//  Ce que le CLIENT obtient : la valeur de la porte, ou — quand la porte dit
//  « blob » (interrupteur éteint, forme absente, empreinte qui diffère) — le
//  blob app_state, qu'il relit alors lui-même (lib/liesZeile.js, storage.js).
const blobVon = async (key) => (await roh("select value from public.app_state where key = $1", [key]))[0];
const wert = async (r, key) => {
  if (r && r.value != null) return JSON.parse(r.value);
  const b = await blobVon(key);
  return b ? JSON.parse(b.value) : null;
};

describe("okt-tabellen : l'écriture de l'outil est lue par les portes de l'app", { timeout: 600000 }, () => {
  let plan, geschrieben;
  it("avant : les deux portes rendent l'état de départ", async () => {
    for (const k of Object.keys(START)) {
      expect(await wert(await zeilenLesen(k), k), k).toEqual(START[k]);
      expect(await wert(await tabellenLesen(k), k), k).toEqual(START[k]);
    }
  });
  it("le plan recale chaque famille, et l'outil l'écrit (compare-and-swap)", async () => {
    plan = seitenUmschluesseln({ tag: TAG, alt: ALT, neu: NEU, werte: START });
    geschrieben = umschluesselnZuSchreiben(plan).filter((x) => !x.beiseite);
    expect(geschrieben.map((x) => x.key).sort()).toEqual(["chat:konv:b_28-09-04-10-26_b0", "chat:konv:b_28-09-04-10-26_b1", "state:chatindex", "state:fuelreq",
      "state:ist", "state:koordination", "state:lnklaerung", "state:sonstige_antraege", "state:tankbelegzuordnung"].sort());
    for (const x of geschrieben) {
      const v = (await roh("select version from public.app_state where key = $1", [x.key]))[0];
      if (v) await appStateCas(sql, "pglite", x.key, JSON.stringify(x.neu), v.version);
      else await appStateAnlegen(sql, "pglite", x.key, JSON.stringify(x.neu));
    }
  });
  it("après : kv_zeilen_lesen et kv_tabellen_lesen rendent la valeur RECALÉE, jamais l'ancienne position", async () => {
    for (const x of geschrieben) {
      const z = await zeilenLesen(x.key), t = await tabellenLesen(x.key);
      expect(await wert(z, x.key), `${x.key} (lignes, quelle ${z && z.quelle} ${z && z.grund})`).toEqual(x.neu);
      expect(await wert(t, x.key), `${x.key} (tables, quelle ${t && t.quelle} ${t && t.abweichung})`).toEqual(x.neu);
    }
    //  Les heures réelles de Nord suivent Nord, à l'index 1 ; l'autre semaine est intacte.
    expect(await wert(await tabellenLesen("state:ist"), "state:ist")).toEqual({ [`${TAG}_1_0_0`]: START["state:ist"][`${TAG}_0_0_0`], "05.10-11.10.26_0_0_0": START["state:ist"]["05.10-11.10.26_0_0_0"] });
  });
  it("les portes lisent bien depuis les lignes ou les tables (sinon le banc ne prouverait rien)", async () => {
    const quellen = {};
    for (const x of geschrieben) quellen[x.key] = [(await zeilenLesen(x.key)).quelle, (await tabellenLesen(x.key)).quelle];
    //  Mesuré : avec les interrupteurs de la production, CHAQUE clé recalée est
    //  lue par la voie des tables (kvs:<d> = tables), et les fils de chat aussi
    //  par les lignes (lies_zeile.chat). La valeur recalée y arrive.
    expect(Object.values(quellen).every((q) => q[1] === "tabellen"), JSON.stringify(quellen)).toBe(true);
    expect(quellen[`chat:konv:b_${SLUG}_b0`][0]).toBe("zeilen");
    expect(quellen[`chat:konv:b_${SLUG}_b1`][0]).toBe("zeilen");
  });
  it("les lignes kv_zeilen ont suivi : aucune n'est restée à l'ancienne position", async () => {
    for (const d of ["koordination", "fuelreq", "sonstige_antraege", "tankbelegzuordnung", "lnklaerung", "chat"]) {
      const p = (await roh("select public.kv_zeilen_paritaet($1) p", [d]))[0].p;
      expect([d, p.abweichend ?? 0, p.fehlen_in_zeilen ?? 0]).toEqual([d, 0, 0]);
    }
  });
  it("state:msgs n'est pas écrite : le message envoyé reste tel quel", async () => {
    expect(geschrieben.map((x) => x.key)).not.toContain("state:msgs");
    expect(await wert(await tabellenLesen("state:msgs"), "state:msgs")).toEqual(START["state:msgs"]);
  });
});
