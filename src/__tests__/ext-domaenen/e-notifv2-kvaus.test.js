// ============================================================
//  K3-DOMAENEN (29.10.2026, #20 6492572997 Punkt 1) — PAKET E : notifv2.
//  Die Glocke liest in Prod aus `notifications` (read_from.notifications =
//  tables) und schreibt je Eintrag (glocke_senden). Die Kollisionen kommen
//  von der KV-KOPIE `state:notifv2` ; der Schalter, der sie abstellt, ist
//  gebaut (read_from["notifications:kv"] = "aus", backendFlag.kvAus, Plan KV
//  Schritt 3). Standard heute : fehlt = Kopie an.
//
//  Unter kvAus friert die Kopie ein. Wer sie noch als Quelle liest, sieht
//  die Glocken nicht, die seit dem Schalten nur in der Tabelle stehen :
//   ① Remise à zéro der Dashboards : „vorher“ kam aus der Kopie → eine Glocke
//     nur in der Tabelle blieb nach dem Reset offen. Jetzt : vorher = die
//     Tabelle (meldungenVomTyp), zurückgezogen wird alles, was danach nicht
//     im KV steht ;
//   ② Ohne kvAus : derselbe Weg wie 3.5.5 (vorher = die Kopie, keine
//     Tabellen-Lesung) ;
//   ③ DiagnoseView : die Glocken-Anomalien lesen unter kvAus die Tabelle ;
//   ④ Kaskade einer gelöschten Baustelle : unter kvAus werden auch die
//     Glocken zurückgezogen, die nur in der Tabelle stehen ; der Nachbar
//     bleibt ; ohne kvAus genau wie heute (nur was aus der Kopie fiel).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";

const faux = vi.hoisted(() => ({ kvAus: false, tabelle: [], zurueck: [], gelesen: 0 }));
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, kvAus: (d) => d === "notifications" && faux.kvAus };
});
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  const repo = Object.create(echt.notificationsRepository);
  repo.meldungenVomTyp = async () => { faux.gelesen += 1; return faux.tabelle; };
  repo.zurueckziehenAlle = async (ids) => { faux.zurueck.push(...ids); return { entfernt: ids.length }; };
  repo.sende = async (n) => n;
  return { ...echt, notificationsRepository: repo };
});

const { MEM, setDemo, setGlobalDemo, sSet, sGet } = await import("../../lib/storage.js");
const { dashboardsZuruecksetzen } = await import("../../lib/backup.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen } = await import("../../lib/baustelleCascade.js");

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  faux.zurueck = []; faux.gelesen = 0;
  // die eingefrorene Kopie kennt nur „alt-1“ ; die Tabelle hat dazu „nx-1“ (gesendet unter kvAus)
  await sSet("state:notifv2", [{ id: "alt-1", typ: "info", an: "dispo:master" }]);
  faux.tabelle = [{ id: "alt-1", typ: "info", an: "dispo:master" }, { id: "nx-1", typ: "info", an: "dispo:master" }];
});

describe("K3-DOMAENEN · notifv2 unter kvAus — Reset liest die Tabelle, Standard wie 3.5.5", () => {
  it("① kvAus : der Reset zieht auch die Glocke zurück, die nur in der Tabelle steht", async () => {
    faux.kvAus = true;
    await dashboardsZuruecksetzen({ wer: "Probe", grund: "Bank E notifv2", rolle: "master" });
    expect(faux.gelesen, "vorher aus der Tabelle").toBe(1);
    expect([...faux.zurueck].sort()).toEqual(["alt-1", "nx-1"]);
  });
  it("② ohne kvAus : vorher = die Kopie (keine Tabellen-Lesung), zurück nur was aus der Kopie verschwand", async () => {
    faux.kvAus = false;
    await dashboardsZuruecksetzen({ wer: "Probe", grund: "Bank E notifv2", rolle: "master" });
    expect(faux.gelesen).toBe(0);
    expect(faux.zurueck).toEqual(["alt-1"]);
    expect(await sGet("state:notifv2", null)).toEqual([]);
  });
  it("③ DiagnoseView : unter kvAus die Tabelle, sonst die Kopie — und zeilenneutral", () => {
    const t = fs.readFileSync("src/modules/diagnose/components/DiagnoseView.jsx", "utf8");
    const i = t.indexOf("const [meldungenRoh, setMeldungenRoh]");
    const k = t.slice(i, t.indexOf("}, [bump]);", i));
    expect(k).toMatch(/kvAus\("notifications"\)\s*\?\s*await notificationsRepository\.meldungenVomTyp\(\)\s*:\s*await sGet\(KV_NOTIF_V2_KEY, null\)/);
  });
});

describe("K3-DOMAENEN · notifv2 unter kvAus — Kaskade einer gelöschten Baustelle", () => {
  const ZIEL = "P-4102", NACHBAR = "P-4101";
  const block = (titel) => ({ titles: [titel, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
  const plan = () => baustellenLoeschplan([{ tag: "KW38", blocks: [block(NACHBAR), block(ZIEL)] }], { weekTag: "KW38", bi: 1, baustelle: ZIEL });
  const g = (id, b) => ({ id, typ: "schicht_storniert", an: "dispo:einsatzleiter", titel: "Einsatz storniert", text: `${b} — 12.09.` });
  beforeEach(async () => {
    await sSet("state:notifv2", [g("alt-ziel", ZIEL), g("alt-nachbar", NACHBAR)]);
    faux.tabelle = [g("alt-ziel", ZIEL), g("alt-nachbar", NACHBAR), g("nx-ziel", ZIEL), g("nx-nachbar", NACHBAR)];
  });
  it("④ kvAus : auch die Glocke nur in der Tabelle geht, der Nachbar bleibt", async () => {
    faux.kvAus = true;
    await baustelleSidecarsLoeschen(plan(), { wer: "Probe", grund: "Bank E notifv2" });
    expect([...faux.zurueck].sort()).toEqual(["alt-ziel", "nx-ziel"]);
  });
  it("④ ohne kvAus : wie heute, nur was aus der Kopie fiel, keine Tabellen-Lesung", async () => {
    faux.kvAus = false;
    await baustelleSidecarsLoeschen(plan(), { wer: "Probe", grund: "Bank E notifv2" });
    expect(faux.zurueck).toEqual(["alt-ziel"]);
    expect(faux.gelesen).toBe(0);
  });
});
