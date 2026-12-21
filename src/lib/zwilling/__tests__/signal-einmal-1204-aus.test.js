// ============================================================
//  NETZ · LOT T3 (M10-A6, 04.12 ; clé netz:signal_einmal_1204) — ① AUS : LA GLOCKE D'HIER À L'OCTET.
//  Le VRAI dépôt de la Glocke (notificationsRepository, magasin en mémoire) joue un décor entier : émissions (avec
//  les doublons que le lot replie), listes de cinq lecteurs, gestes (lire, accuser, refuser), listes à nouveau, et
//  l'état final du magasin. L'empreinte md5 de TOUT ce qu'il rend est comparée, sous chaque forme d'AUS (sans carte,
//  clé absente, « aus », « AN », « true », true, vide), à l'empreinte prise sur la base ecb654f141 AVANT la ligne
//  d'accroche (fixtures/signal-einmal-1204-aus.json ; `git diff` de notifications/repository.js vide au moment de
//  la prise). Écrire l'empreinte (une fois, sur la base) : EINMAL_FIXTURE_SCHREIBEN=1.
//  CONTRE-ÉPREUVE : clé « an » → l'empreinte CHANGE (le banc mesure bien ce que la clé commande).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { notificationsRepository, _resetDemo } from "../../../modules/notifications/repository.js";
import { FIXTURE, AUS_KARTEN, AN_KARTE, WER, GLOCKEN, GESTEN } from "./_signal-einmal-daten.js";

const md5 = (s) => createHash("md5").update(s).digest("hex");
const T0 = Date.parse("2026-12-04T09:00:00.000Z");

/** Le décor entier, sous une carte : tout ce que le dépôt REND, et l'état final du magasin. */
async function lauf(karte) {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Leitung T3", rolle: "Administrator" });
  _resetDemo();
  // le journal (verlauf.js) numérote ses lignes par crypto.randomUUID : un compteur par passe, sinon l'empreinte
  // change d'une passe à l'autre sans que rien n'ait changé
  let uuidNr = 0;
  vi.spyOn(globalThis.crypto, "randomUUID").mockImplementation(() => `00000000-0000-4000-8000-${String(++uuidNr).padStart(12, "0")}`);
  schalterLeserSetzen(karte === null ? null : () => karte);
  let t = T0;
  // avant chaque minute, on laisse finir les écritures de fond (state:eventlog_stand, posée sans attente après le
  // geste) : sinon l'heure qu'elles lisent dépend du nombre de micro-tâches, pas de ce que fait le dépôt
  const ruhe = () => new Promise((r) => setTimeout(r, 0));
  const tick = async () => { await ruhe(); t += 60_000; vi.setSystemTime(t); };
  vi.setSystemTime(t);
  const spur = [];
  const listen = async (wann) => { for (const [n, who] of Object.entries(WER)) spur.push([wann, n, await notificationsRepository.list(who)]); };
  for (const g of GLOCKEN) { await tick(); spur.push(["sende", g.id, await notificationsRepository.sende({ ...g })]); }
  await tick(); await listen("vor");
  for (const [geste, n, id, ...mehr] of GESTEN) {
    await tick();
    let r; try { r = await notificationsRepository[geste](WER[n], id, ...mehr); } catch (e) { r = "FEHLER " + String(e && e.message); }
    spur.push([geste, n, id, r === undefined ? null : r]);
  }
  await tick(); await listen("nach");
  await ruhe();
  spur.push(["speicher", JSON.parse(JSON.stringify(MEM))]);
  return JSON.stringify(spur);
}

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: T0 }); vi.spyOn(Math, "random").mockReturnValue(0.4204); });
afterEach(() => { schalterLeserSetzen(null); vi.restoreAllMocks(); vi.useRealTimers(); });

describe("NETZ · un fait = une sonnerie — ① AUS : la Glocke d'hier à l'octet (vrai dépôt)", () => {
  it("le décor est stable (deux passes : même empreinte) et il porte bien des cloches et des gestes", async () => {
    const a = await lauf({}), b = await lauf({});
    expect(md5(a)).toBe(md5(b));
    const spur = JSON.parse(a);
    const vor = spur.filter((x) => x[0] === "vor");
    expect(vor.find((x) => x[1] === "fuhrpark")[2].length).toBeGreaterThanOrEqual(6);
    expect(vor.find((x) => x[1] === "ma")[2].length).toBe(2);
    expect(spur.filter((x) => String(x[3]).startsWith("FEHLER"))).toEqual([]);
  });

  it("empreinte md5 de la base ecb654f141, sous toutes les formes d'AUS", async () => {
    const datei = path.join(process.cwd(), FIXTURE);
    if (process.env.EINMAL_FIXTURE_SCHREIBEN === "1") {
      fs.writeFileSync(datei, `${JSON.stringify({ basis: "ecb654f141", md5: md5(await lauf({})) }, null, 2)}\n`);
    }
    const soll = JSON.parse(fs.readFileSync(datei, "utf8"));
    expect(soll.basis).toBe("ecb654f141");
    for (const karte of AUS_KARTEN) expect(md5(await lauf(karte)), JSON.stringify(karte)).toBe(soll.md5);
  });

  it("contre-épreuve : clé « an » → l'empreinte change (ce banc voit ce que la clé commande)", async () => {
    const soll = JSON.parse(fs.readFileSync(path.join(process.cwd(), FIXTURE), "utf8"));
    expect(md5(await lauf(AN_KARTE))).not.toBe(soll.md5);
  });
});
