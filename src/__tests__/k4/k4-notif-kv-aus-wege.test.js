// ============================================================
//  29.10.2026 · K4-NOTIF-KV-AUS (Entscheid Koordinator #43 6494647487) —
//  DIE WEGE AUSSERHALB DER GLOCKE UNTER read_from["notifications:kv"]="aus".
//
//  Pflicht-Bank je Weg (Auflage 2) : unter « aus » zieht der Weg in der
//  TABELLE genau die Glocken zurück, die er heute unter « an » aus der Kopie
//  `state:notifv2` entfernt — dieselben, keine bleibt übrig, keine fällt zu
//  viel weg ; die Kopie wird dabei weder gelesen noch geschrieben. Gegenprobe
//  « an » : unverändert (die Kopie verliert genau diese Glocken).
//
//  Aufbau (Muster : ext-domaenen/e-notifv2-kvaus) : Demo-Magazin ; `kvAus`
//  und die Tabelle der Glocke sind gedoubelt (die Tabelle = dieselben Glocken
//  wie die Kopie, so wie vor dem Umlegen) ; jeder Zugriff auf
//  MEM["state:notifv2"] wird gezählt.
//   ① Kaskade « Baustelle löschen » (baustelleSidecarsLoeschen) ;
//   ② Remise à zéro der Dashboards (dashboardsZuruecksetzen) ;
//   ③ Wiederherstellung einer Sicherung (backupWiederherstellen) ;
//   ④ Werksreset (werksReset) ;
//   ⑤ Purge einer Woche (kw41Loeschplan, Plan des Skripts kw41-loeschen).
//  OFFEN (kein Fix, siehe RENDU) : die Kaskade zieht unter « an » die Ziele
//  (bi) der übrigen Glocken in der Kopie nach ; die Tabelle tut das weder
//  heute noch unter « aus ».
//
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ kvAus: false, tabelle: [], zurueck: [] }));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, kvAus: (d) => d === "notifications" && faux.kvAus };
});
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  const repo = Object.create(echt.notificationsRepository);
  repo.meldungenVomTyp = async () => faux.tabelle.filter((n) => !faux.zurueck.includes(n.id));
  repo.zurueckziehenAlle = async (ids) => { faux.zurueck.push(...ids); return { entfernt: ids.length }; };
  repo.zurueckziehen = async (id) => { faux.zurueck.push(id); return { entfernt: 1 }; };
  repo.sende = async (n) => n;
  return { ...echt, notificationsRepository: repo };
});

const { MEM, setDemo, setGlobalDemo, sSet, sGet } = await import("../../lib/storage.js");
const { dashboardsZuruecksetzen, sammleBackup, backupWiederherstellen } = await import("../../lib/backup.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen } = await import("../../lib/baustelleCascade.js");
const { kw41Loeschplan, zuLesende, zuSchreibende } = await import("../../lib/dispo/kw41Loeschplan.js");

let zugriffe = 0;
async function kopieSetzen(liste) {
  await sSet("state:notifv2", liste);
  let wert = MEM["state:notifv2"];
  Object.defineProperty(MEM, "state:notifv2", { configurable: true, enumerable: true,
    get() { zugriffe += 1; return wert; }, set(v) { zugriffe += 1; wert = v; } });
}
const kopieIds = () => { const d = Object.getOwnPropertyDescriptor(MEM, "state:notifv2"); const v = d && d.get ? (zugriffe -= 1, MEM["state:notifv2"]) : MEM["state:notifv2"]; return (Array.isArray(v) ? v : []).map((n) => n.id).sort(); };

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) { const d = Object.getOwnPropertyDescriptor(MEM, k); if (d && d.get) Object.defineProperty(MEM, k, { value: undefined, writable: true, configurable: true, enumerable: true }); delete MEM[k]; }
  faux.zurueck = []; faux.tabelle = []; zugriffe = 0;
});

/** Ein Weg zweimal gespielt : « an » (heute) und « aus » — auf denselben Glocken. */
async function beideStellungen(glocken, weg) {
  const ergebnis = {};
  for (const stellung of ["an", "aus"]) {
    for (const k of Object.keys(MEM)) { const d = Object.getOwnPropertyDescriptor(MEM, k); if (d && d.get) Object.defineProperty(MEM, k, { value: undefined, writable: true, configurable: true, enumerable: true }); delete MEM[k]; }
    faux.zurueck = []; zugriffe = 0;
    faux.kvAus = stellung === "aus";
    faux.tabelle = glocken.map((n) => ({ ...n }));
    await kopieSetzen(glocken.map((n) => ({ ...n })));
    zugriffe = 0;
    const vorher = glocken.map((n) => n.id).sort();
    await weg();
    const zugriffeWeg = zugriffe;
    const nachher = kopieIds();
    ergebnis[stellung] = { ausKopie: vorher.filter((id) => !nachher.includes(id)).sort(), ausTabelle: [...new Set(faux.zurueck)].sort(), zugriffe: zugriffeWeg };
  }
  globalThis.process.stdout.write(`[K4-NOTIF Weg] an: Kopie −${JSON.stringify(ergebnis.an.ausKopie)} Tabelle −${JSON.stringify(ergebnis.an.ausTabelle)} · aus: Tabelle −${JSON.stringify(ergebnis.aus.ausTabelle)} Kopie-Zugriffe ${ergebnis.aus.zugriffe}\n`);
  return ergebnis;
}
const pruefen = (e, erwartet) => {
  // Gegenprobe « an » : die Kopie verliert genau diese Glocken (wie heute).
  expect(e.an.ausKopie, "an : aus der Kopie entfernt").toEqual(erwartet);
  // « aus » : die Tabelle verliert genau dieselben, die Kopie wird nicht berührt.
  expect(e.aus.ausTabelle, "aus : in der Tabelle zurückgezogen — dieselben").toEqual(e.an.ausKopie);
  expect(e.aus.zugriffe, "aus : state:notifv2 weder gelesen noch geschrieben").toBe(0);
};

const g = (id, text, ziel = {}) => ({ id, typ: "schicht_storniert", an: "dispo:einsatzleiter", titel: "Einsatz", text, ziel });

describe("K4-NOTIF-KV-AUS · Pflicht-Bank je Weg — unter « aus » dieselben Glocken in der Tabelle", () => {
  it("① Kaskade « Baustelle löschen » : die Glocken der Baustelle, der Nachbar bleibt", async () => {
    const ZIEL = "P-4102", NACHBAR = "P-4101";
    const block = (t) => ({ titles: [t, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
    const glocken = [g("g-ziel-text", `${ZIEL} — 12.09.`), g("g-ziel-kasten", "Schicht geändert", { weekTag: "KW38", bi: 1 }), g("g-nachbar", `${NACHBAR} — 12.09.`, { weekTag: "KW38", bi: 0 }), g("g-fremd", "anderes Thema")];
    const e = await beideStellungen(glocken, () => baustelleSidecarsLoeschen(
      baustellenLoeschplan([{ tag: "KW38", blocks: [block(NACHBAR), block(ZIEL)] }], { weekTag: "KW38", bi: 1, baustelle: ZIEL }), { wer: "Probe", grund: "Bank K4-NOTIF" }));
    pruefen(e, ["g-ziel-kasten", "g-ziel-text"]);
  });

  it("② Remise à zéro der Dashboards : alle Glocken", async () => {
    const glocken = [g("r-1", "eins"), g("r-2", "zwei"), g("r-3", "drei")];
    const e = await beideStellungen(glocken, () => dashboardsZuruecksetzen({ wer: "Probe", grund: "Bank K4-NOTIF", rolle: "master" }));
    pruefen(e, ["r-1", "r-2", "r-3"]);
  });

  it("③ Wiederherstellung einer Sicherung : die Glocken, die die Sicherung nicht trägt", async () => {
    const glocken = [g("w-alt", "in der Sicherung"), g("w-neu-1", "nach der Sicherung"), g("w-neu-2", "nach der Sicherung")];
    const e = await beideStellungen(glocken, async () => {
      const obj = await sammleBackup();
      obj.keys = { ...(obj.keys || {}), "state:notifv2": [glocken[0]] };   // die Sicherung von gestern : nur « w-alt »
      await backupWiederherstellen(obj, { schnappschuss: false, wer: "Probe", rolle: "master" });
    });
    pruefen(e, ["w-neu-1", "w-neu-2"]);
  });

  it("④ Werksreset : alle Glocken", async () => {
    const { werksReset } = await import("../../modules/demo/global.js");
    const glocken = [g("f-1", "eins"), g("f-2", "zwei")];
    const fehler = [];
    const e = await beideStellungen(glocken, async () => { try { await werksReset("Probe", "master", "Bank K4-NOTIF"); } catch (x) { fehler.push(String((x && x.message) || x)); } });
    expect(fehler, "der Werksreset läuft durch").toEqual([]);
    pruefen(e, ["f-1", "f-2"]);
  });

  it("⑤ Purge einer Woche (kw41Loeschplan) : dieselben Glocken, ohne die Kopie zu lesen oder zu schreiben", () => {
    const TAG = "05.10-11.10.26";
    const glocken = [g("p-woche", `Woche ${TAG} geändert`), g("p-ziel", "Kasten", { weekTag: TAG }), g("p-andere", "Woche 12.10-18.10.26")];
    const woche = { tag: TAG, blocks: [] };
    const an = kw41Loeschplan({ tag: TAG, werte: { [`plan:week:${TAG}`]: woche, "state:notifv2": glocken }, unpack: (w) => w });
    const aus = kw41Loeschplan({ tag: TAG, werte: { [`plan:week:${TAG}`]: woche }, unpack: (w) => w, glockenTabelle: glocken });
    const kopieFamilie = an.familien.find((f) => f.key === "state:notifv2");
    const anWeg = glocken.map((n) => n.id).filter((id) => !(kopieFamilie.neu || []).some((n) => n.id === id)).sort();
    expect(anWeg, "an : aus der Kopie").toEqual(["p-woche", "p-ziel"]);
    expect(an.glockenWeg, "an : auch in der Tabelle (⑤ bis, heute)").toEqual(anWeg);
    expect(aus.glockenWeg, "aus : dieselben in der Tabelle").toEqual(anWeg);
    expect(zuSchreibende(aus).map((f) => f.key), "aus : die Kopie wird nicht geschrieben").not.toContain("state:notifv2");
    expect(zuLesende(TAG, { ohneKopie: true }), "aus : die Kopie wird nicht gelesen").not.toContain("state:notifv2");
    expect(zuLesende(TAG), "an : wie heute").toContain("state:notifv2");
  });
});
