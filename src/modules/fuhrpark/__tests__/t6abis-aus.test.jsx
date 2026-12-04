// ============================================================
//  M40-T6AB (04.12) — lot T6a-bis « une seule vérité pour les seuils de rappel » (décision M10 63), clé
//  `zwilling:signal_regler_1204` (celle de T6a, lue par le serveur). ① AUS : le gardien du navigateur d'hier À L'OCTET.
//  Empreintes md5 prises sur la base m10/a-integration-6-1204 @d79c49f6e2 AVANT tout changement (fixture ; écrire une
//  fois : T6ABIS_FIXTURE_SCHREIBEN=1) :
//   · FuhrparkWaechter (TÜV) et FuehrerscheinWaechter : les lots envoyés et les balayages, sur une flotte qui couvre
//     chaque jour de -3 à +181 autour des seuils possibles (1–180) ;
//   · tuevGlockeStufen / tuevMeldungStufen / fuehrerscheinStufe / fuehrerscheinMeldungen, jour par jour.
//  Formes d'AUS : clé absente, « aus », « AN », true, "" (seule la valeur exacte « an » allume). Aucun appel réseau de plus.
//  DONNÉES INVENTÉES (plaques XX-B…, ids m-…), aucun nom de personne.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const Z = vi.hoisted(() => ({ fp: null, sendeAlle: [], raeumeAuf: [], rpc: [] }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useEffect: (f) => { f(); }, useMemo: (f) => f(), useRef: (v) => ({ current: v }),
  useState: (i) => [typeof i === "function" ? i() : i, () => {}],
}));
vi.mock("../hooks.js", () => ({ useFuhrpark: () => Z.fp }));
vi.mock("../../notifications/repository.js", () => ({
  notificationsBackend: () => "tables",
  notificationsRepository: {
    sendeAlle: vi.fn(async (l) => { Z.sendeAlle.push(JSON.parse(JSON.stringify(l))); return l; }),
    raeumeAuf: vi.fn(async (o) => { Z.raeumeAuf.push(JSON.parse(JSON.stringify(o))); }),
    meldungenVomTyp: vi.fn(async () => []),
    zurueckziehenAlle: vi.fn(async () => {}),
  },
}));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: vi.fn(async (n) => { Z.rpc.push(n); return { data: null, error: null }; }) } }));

import { _readFromFuerBank } from "../../../data/backendFlag.js";
import FuhrparkWaechter from "../components/FuhrparkWaechter.jsx";
import FuehrerscheinWaechter from "../components/FuehrerscheinWaechter.jsx";
import { tuevGlockeStufen } from "../tuevGlocke.js";
import { tuevMeldungStufen } from "../logic.js";
import { fuehrerscheinStufe, fuehrerscheinMeldungen } from "../fuehrerscheinWaechter.js";
import { _bancSeuilsSetzen } from "../reglerSeuils.js";

const FIXTURE = path.join(process.cwd(), "src/modules/fuhrpark/__tests__/fixtures/t6abis-aus.json");
const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");
const J = "2026-12-04T05:00:00.000Z";   // 06:00 à Berlin
const TAGE = [-3, -1, 0, 1, 2, 5, 6, 7, 8, 13, 14, 15, 20, 29, 30, 31, 32, 40, 45, 59, 60, 61, 62, 90, 120, 179, 180, 181];
const datum = (d) => { const x = new Date(J); x.setUTCDate(x.getUTCDate() + d); return x.toISOString().slice(0, 10); };
export const FLOTTE = () => ({
  geladen: true, lesefehler: false,
  fahrzeuge: [
    ...TAGE.map((d, i) => ({ id: `fz${i}`, kennzeichen: `XX-B ${i}`, ...(i % 3 ? {} : { name: "Kombi" }), status: "verfuegbar", tuevBis: datum(d), ...(d < 0 ? { mitarbeiterId: `m-${i}` } : {}) })),
    { id: "fzst", kennzeichen: "XX-B ST", status: "stillgelegt", tuevBis: datum(20) },
    { id: "fzleer", kennzeichen: "XX-B L", status: "verfuegbar" },
  ],
  protokolle: [{ id: "p1", fahrzeugId: "fz18", art: "uebernahme", maId: "m-p1", maName: "Test Fahrer" }],
  zuordnungen: [{ mitarbeiterId: "m-f1", mitarbeiterName: "Test Fahrer Zwei" }],
  fahrzeugAnfragen: [],
  fuehrerscheine: Object.fromEntries(TAGE.map((d, i) => [`m-f${i}`, { gueltigBis: datum(d) }])),
});
export const PROD = { "fuhrpark:fz02_fristen_glocken": "an", "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };
export const CLE = "zwilling:signal_regler_1204";
const ruhig = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 0)); };
export async function lauf(fn) {
  Z.sendeAlle = []; Z.raeumeAuf = [];
  vi.useFakeTimers({ now: new Date(J), toFake: ["Date"] });
  try { fn(); } finally { vi.useRealTimers(); }
  await ruhig();
  return { senden: Z.sendeAlle, raeumen: Z.raeumeAuf };
}
const fuhrpark = () => lauf(() => { Z.fp = FLOTTE(); FuhrparkWaechter({ data: null, mitarbeiter: [] }); });
const fuehrerschein = () => lauf(() => { FuehrerscheinWaechter({ fp: FLOTTE() }); });
const rein = () => {
  const now = new Date(J);
  const f = FLOTTE();
  return {
    glocke: f.fahrzeuge.map((x) => tuevGlockeStufen(x, now)), meldung: f.fahrzeuge.map((x) => tuevMeldungStufen(x, now)),
    fs: Object.values(f.fuehrerscheine).map((x) => fuehrerscheinStufe(x, now)), fsMeldungen: fuehrerscheinMeldungen(f.fuehrerscheine, { "m-f1": "Test Fahrer Zwei" }, now),
  };
};
async function abdruck() {
  Z.rpc = [];
  const r = { fuhrpark: md5(await fuhrpark()), fuehrerschein: md5(await fuehrerschein()), rein: md5(rein()) };
  return { ...r, rpc: [...Z.rpc] };
}

beforeEach(() => { _readFromFuerBank(PROD); });
afterEach(() => { _readFromFuerBank(null); _bancSeuilsSetzen(null); });

describe("T6a-bis ① AUS : le gardien du navigateur d'hier (md5 de la base d79c49f6e2)", () => {
  it("clé absente, « aus », « AN », true, \"\" : l'empreinte de la base, aucun appel", async () => {
    if (process.env.T6ABIS_FIXTURE_SCHREIBEN === "1") {
      fs.mkdirSync(path.dirname(FIXTURE), { recursive: true });
      const a = await abdruck();
      fs.writeFileSync(FIXTURE, `${JSON.stringify({ basis: "d79c49f6e2", fuhrpark: a.fuhrpark, fuehrerschein: a.fuehrerschein, rein: a.rein })}\n`);
    }
    const soll = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
    expect(soll.basis).toBe("d79c49f6e2");
    for (const w of [undefined, "aus", "AN", true, ""]) {
      _readFromFuerBank(w === undefined ? PROD : { ...PROD, [CLE]: w });
      const a = await abdruck();
      expect(a, String(w)).toEqual({ fuhrpark: soll.fuhrpark, fuehrerschein: soll.fuehrerschein, rein: soll.rein, rpc: [] });
    }
  });
  it("le banc voit vraiment des cloches (paliers 60 / 30 / 7 / J / abgelaufen, TÜV et permis)", async () => {
    const f = (await fuhrpark()).senden.flat().map((n) => n.id.split(":")[3]);
    const p = (await fuehrerschein()).senden.flat().map((n) => n.id.split(":")[3]);
    for (const s of ["60", "30", "7", "0", "abgelaufen"]) expect(f, s).toContain(s);
    for (const s of ["60", "30", "7", "abgelaufen"]) expect(p, s).toContain(s);
  });
});

describe("T6a-bis ② AN : seuils et priorité standard = le gardien d'hier ; un réglage change les cloches", () => {
  const STD = { tage: [60, 30, 7], prio: ["info", "wichtig", "kritisch"] };
  it("AN + standards (lus) : l'empreinte de la base, à l'octet", async () => {
    const soll = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
    _readFromFuerBank({ ...PROD, [CLE]: "an" });
    _bancSeuilsSetzen({ fahrzeug_tuev_laeuft_ab: STD, fuehrerschein_laeuft_ab: STD });
    const a = await abdruck();
    expect({ fuhrpark: a.fuhrpark, fuehrerschein: a.fuehrerschein, rein: a.rein }).toEqual({ fuhrpark: soll.fuhrpark, fuehrerschein: soll.fuehrerschein, rein: soll.rein });
  });
  it("AN + réglage (45/20/5 hoch, 90/40/10 niedrig) : les deux gardiens changent ; clé retirée → hier", async () => {
    const soll = JSON.parse(fs.readFileSync(FIXTURE, "utf8"));
    _readFromFuerBank({ ...PROD, [CLE]: "an" });
    _bancSeuilsSetzen({ fahrzeug_tuev_laeuft_ab: { tage: [45, 20, 5], prio: ["wichtig", "kritisch", "kritisch"] },
      fuehrerschein_laeuft_ab: { tage: [90, 40, 10], prio: ["info", "info", "wichtig"] } });
    const a = await abdruck();
    expect(a.fuhrpark).not.toBe(soll.fuhrpark); expect(a.fuehrerschein).not.toBe(soll.fuehrerschein);
    _readFromFuerBank(PROD);   // l'état lu reste, la clé est éteinte : hier
    const b = await abdruck();
    expect({ fuhrpark: b.fuhrpark, fuehrerschein: b.fuehrerschein, rein: b.rein, rpc: b.rpc }).toEqual({ fuhrpark: soll.fuhrpark, fuehrerschein: soll.fuehrerschein, rein: soll.rein, rpc: [] });
  });
});
