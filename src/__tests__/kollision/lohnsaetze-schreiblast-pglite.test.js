// ============================================================
//  K3-KOLL-LOHN (30.10.2026, #20 6521834160 Punkt 3) — `state:lohnsaetze`
//  zählte heute 135 `ausstand_automatisch_zusammengefuehrt`.
//
//  DIE URSACHE, AM CODE GELESEN : `stammdatenSchreiben`
//  (src/lib/lohnsaetze.js, Block `if (lohnWeg)`) schrieb den Lohnteil
//  BEI JEDER Stammdaten-Speicherung ganz neu : `schreiben(LOHNSAETZE_KEY, neu)`
//  ohne Vergleich. Wer Lohnsätze lesen UND schreiben darf (master, chefin,
//  lohn …), legte also bei jedem Tippen in einer Mitarbeiter-Fiche (Name,
//  Telefon, Austritt — App.jsx `stammdatenFolge`, `mutiereStammdaten`,
//  `persistAll`) den GANZEN Lohnschlüssel mit seiner alten Version nochmal
//  hin. Ändert ein zweites Gerät inzwischen einen Satz, verliert jede dieser
//  Leer-Schreibungen das CAS-Rennen und wird automatisch zusammengeführt.
//  n°429 hatte die Gegenrichtung schon geschlossen (der Blob geht nur noch,
//  wenn er sich ändert) ; der Lohnteil blieb « immer ».
//
//  DER LASTTEST : eine PGlite-Base mit `app_state (key, value, version)` und
//  einer CAS-Schreibung wie im Laden (Version passt → +1, sonst Kollision,
//  danach zusammenführen = neu lesen, nochmal schreiben). Eine simulierte
//  Stunde : Gerät A (Büro, master) speichert 120-mal eine Fiche (Name,
//  Telefon), Gerät B (Lohn-Manager) ändert sechsmal einen Satz. Gezählt :
//  Schreibungen und Kollisionen auf `state:lohnsaetze` je Stunde.
//  Keine echten Daten — erfundene Personen, erfundene Sätze.
// ============================================================
import { describe, it, expect, beforeAll, beforeEach, afterAll, afterEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { MEM, setDemo } from "../../lib/storage.js";
import { stammdatenSchreiben, stammdatenLesen, lohnsaetzeVergessen, STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../../lib/lohnsaetze.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { normSd } from "../../lib/lohn.js";

const SPEICHERUNGEN_A = 120, SATZAENDERUNGEN_B = 6;
let db;
const zaehler = () => ({ schreib: { [LOHNSAETZE_KEY]: 0, [STAMMDATEN_KEY]: 0 }, koll: { [LOHNSAETZE_KEY]: 0, [STAMMDATEN_KEY]: 0 } });

async function lesen(k) {
  const r = await db.query("select value, version from app_state where key = $1", [k]);
  return r.rows[0] || null;
}
/** Ein Gerät : merkt sich die Version, die es zuletzt sah, und schreibt per CAS. */
function geraet(n) {
  const ver = {};
  return {
    ver,
    async sehen(k) { const z = await lesen(k); ver[k] = z ? z.version : 0; return z ? z.value : null; },
    async schreiben(k, v) {
      n.schreib[k] = (n.schreib[k] || 0) + 1;
      const r = await db.query("update app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning version",
        [k, JSON.stringify(v), ver[k]]);
      if (r.rows.length) { ver[k] = r.rows[0].version; }
      else {   // ausstand_automatisch_zusammengefuehrt : neu lesen, nochmal hinlegen
        n.koll[k] = (n.koll[k] || 0) + 1;
        const z = await lesen(k);
        const w = await db.query("update app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning version",
          [k, JSON.stringify(v), z.version]);
        ver[k] = w.rows[0].version;
      }
      MEM[k] = JSON.parse(JSON.stringify(v));
      return true;
    },
  };
}

const SD0 = () => ({ mitarbeiter: [{ id: "x1", name: "Erfunden Eins", tel: "0" }, { id: "x2", name: "Erfunden Zwei", tel: "0" }] });
// Roh im Laden, wie er heute liegt : ohne Zuschlag-Regeln, mit einem Feld, das `normSd` nicht trägt.
const LS0 = () => ({ loehne: { x1: { std: 15, ab: "2026-01-01" }, x2: { std: 16 } }, funktionsZusaetze: {} });

async function stundeSpielen() {
  const n = zaehler();
  await db.exec("delete from app_state");
  await db.query("insert into app_state values ($1, $2, 1), ($3, $4, 1)",
    [STAMMDATEN_KEY, JSON.stringify(SD0()), LOHNSAETZE_KEY, JSON.stringify(LS0())]);
  for (const k of Object.keys(MEM)) delete MEM[k];
  MEM[STAMMDATEN_KEY] = SD0(); MEM[LOHNSAETZE_KEY] = LS0();
  const A = geraet(n), B = geraet(zaehler());
  await A.sehen(STAMMDATEN_KEY); await A.sehen(LOHNSAETZE_KEY);
  lohnsaetzeVergessen();
  let sd = normSd(await stammdatenLesen());   // A liest wie die App : der Schirm trägt die normSd-Form
  const bAlle = Math.floor(SPEICHERUNGEN_A / SATZAENDERUNGEN_B);
  for (let i = 1; i <= SPEICHERUNGEN_A; i++) {
    if (i % bAlle === 0) {   // Gerät B ändert einen Satz — ein anderes Gerät, eine eigene Version
      const ls = await B.sehen(LOHNSAETZE_KEY);
      ls.loehne.x2 = { std: 16 + i / 100 };
      await db.query("update app_state set value = $2, version = version + 1 where key = $1", [LOHNSAETZE_KEY, JSON.stringify(ls)]);
      // Echtzeit (App.jsx `lade(LOHNSAETZE_KEY, …)`) : A merkt sich den Satz und der Schirm fusioniert ihn
      MEM[LOHNSAETZE_KEY] = ls; await stammdatenLesen(); sd = normSd({ ...sd, loehne: ls.loehne });
    }
    sd = { ...sd, mitarbeiter: sd.mitarbeiter.map((m) => (m.id === "x1" ? { ...m, tel: String(i) } : m)) };
    await stammdatenSchreiben(sd, { schreiben: A.schreiben, drole: "master" });
  }
  return n;
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec("create table app_state (key text primary key, value jsonb, version int not null)");
});
afterAll(async () => { await db.close(); });
beforeEach(() => { setDemo(false); lohnsaetzeVergessen(); setVerlaufAkteur({ name: "Erfunden", drole: "master" }); });
afterEach(() => { setVerlaufAkteur(null); lohnsaetzeVergessen(); setDemo(true); });

describe("K3-KOLL-LOHN — eine Fiche speichern schreibt den Lohnschlüssel nicht mit", () => {
  it("Lasttest (PGlite, eine Stunde) : 0 Schreibungen und 0 Kollisionen auf state:lohnsaetze", async () => {
    const n = await stundeSpielen();
    console.log(`[K3-KOLL-LOHN] je Stunde : state:lohnsaetze schreib=${n.schreib[LOHNSAETZE_KEY]} koll=${n.koll[LOHNSAETZE_KEY]}`
      + ` · app:stammdaten schreib=${n.schreib[STAMMDATEN_KEY]} koll=${n.koll[STAMMDATEN_KEY]}`);
    expect(n.schreib[STAMMDATEN_KEY], "jede Fiche-Änderung geht weiter").toBe(SPEICHERUNGEN_A);
    expect(n.koll[LOHNSAETZE_KEY], "Kollisionen state:lohnsaetze je Stunde").toBe(0);
    expect(n.schreib[LOHNSAETZE_KEY], "Schreibungen state:lohnsaetze je Stunde").toBe(0);
    // Keine Daten umgeschrieben : die Sätze von Gerät B bleiben stehen.
    const ende = (await lesen(LOHNSAETZE_KEY)).value;
    expect(ende.loehne.x2.std).toBe(16 + 120 / 100);
    expect(ende.loehne.x1, "die Rohform bleibt, wie sie lag").toEqual({ std: 15, ab: "2026-01-01" });
    expect(ende.zuschlaege, "keine Standard-Regeln hineingeschrieben").toBeUndefined();
  });

  it("ein geänderter Satz geht weiter, genau einmal", async () => {
    const n = zaehler(); const A = geraet(n);
    await db.exec("delete from app_state");
    await db.query("insert into app_state values ($1, $2, 1), ($3, $4, 1)",
      [STAMMDATEN_KEY, JSON.stringify(SD0()), LOHNSAETZE_KEY, JSON.stringify(LS0())]);
    MEM[STAMMDATEN_KEY] = SD0(); MEM[LOHNSAETZE_KEY] = LS0();
    await A.sehen(STAMMDATEN_KEY); await A.sehen(LOHNSAETZE_KEY);
    const sd = normSd(await stammdatenLesen());
    await stammdatenSchreiben({ ...sd, loehne: { ...sd.loehne, x1: { std: 17 } } }, { schreiben: A.schreiben, drole: "master" });
    expect(n.schreib[LOHNSAETZE_KEY]).toBe(1);
    expect((await lesen(LOHNSAETZE_KEY)).value.loehne.x1.std).toBe(17);
    // derselbe Stand nochmal : nichts geht
    await stammdatenSchreiben({ ...sd, loehne: { ...sd.loehne, x1: { std: 17 } } }, { schreiben: A.schreiben, drole: "master" });
    expect(n.schreib[LOHNSAETZE_KEY]).toBe(1);
  });

  it("ein Satz in Rohform (nackte Zahl) geändert : er geht — normSd verschluckt keine Änderung", async () => {
    const n = zaehler(); const A = geraet(n);
    await db.exec("delete from app_state");
    const roh = { loehne: { x1: 18, x2: 17 } };
    await db.query("insert into app_state values ($1, $2, 1), ($3, $4, 1)",
      [STAMMDATEN_KEY, JSON.stringify(SD0()), LOHNSAETZE_KEY, JSON.stringify(roh)]);
    MEM[STAMMDATEN_KEY] = SD0(); MEM[LOHNSAETZE_KEY] = roh;
    await A.sehen(STAMMDATEN_KEY); await A.sehen(LOHNSAETZE_KEY);
    await stammdatenLesen();
    await stammdatenSchreiben({ ...SD0(), loehne: { x1: 19, x2: 17 } }, { schreiben: A.schreiben, drole: "master" });
    expect(n.schreib[LOHNSAETZE_KEY]).toBe(1);
    expect((await lesen(LOHNSAETZE_KEY)).value.loehne.x1).toBe(19);
  });

  it("ohne Lesen dieser Seite geht der Lohnteil wie bisher (nichts wird vermutet)", async () => {
    const n = zaehler(); const A = geraet(n);
    await A.sehen(STAMMDATEN_KEY); await A.sehen(LOHNSAETZE_KEY);
    lohnsaetzeVergessen();
    await stammdatenSchreiben({ ...SD0(), ...LS0() }, { schreiben: A.schreiben, drole: "master" });
    expect(n.schreib[LOHNSAETZE_KEY]).toBe(1);
  });
});
