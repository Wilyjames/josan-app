// ============================================================
//  24.12.2026 (Z5-SERVER, demande COORD4) — LE RÉSEAU TOMBE PENDANT L'ENVOI DES ORDRES.
//  Compté en production le 22.–23.12. : zwilling_auftrag_anlegen 101 × « netz ». L'ordre est-il refait, une seule fois ?
//   ① la demande n'est jamais arrivée ; ② le serveur a créé l'ordre, seule la réponse est perdue. Une page fermée au milieu
//   laisse au serveur l'un de ces deux états, ordre par ordre. Dans les deux cas : au passage suivant, chaque fait a UN ordre, et seul ce qui manque est redemandé.
//   ④ ⑤ (COORD2) trois échecs de réseau de suite arrêtent le passage : 101 demandes tombées deviennent 3 ; ③ le tampon du catalogue : une lecture tombée ne perd pas le changement, la suivante le voit.
//  Le serveur du banc : un schluessel = un ordre (tenu en base par ausfuehrer-v5-pglite ②). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, vernetzungLauf, NETZ_WEG_MAX, wirkungSchalter, ausloeserRegistrieren, _bancLaufLeeren } from "../lauf.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { stempelPruefen, _stempelZuruecksetzen } from "../../../modules/zwillingRegler/laden.js";

const ABLAUF = "D4.audit.nkAbschlussTl", NETZ = { fehler: true, code: "" };   // ce que rend la porte (ausfuehren.js#rpc) quand le fetch échoue
let FAELLE = []; const MACHEN = (n) => Array.from({ length: n }, (_, i) => i + 1).map((i) => ({ schluessel: `probe:${i}`, ctx: { id: String(i) } }));
let angelegt;
/** `stoerung(n)` pour la n-ième demande : null (passe), "hin" (jamais arrivée), "zurueck" (faite, réponse perdue). */
const server = (db, stoerung = () => null) => { let n = 0;
  return { bekannt: vi.fn(async ({ p_schluessel }) => p_schluessel.filter((k) => db.has(k)).map((k) => ({ ...db.get(k) }))),
    anlegen: vi.fn(async (a) => { const s = stoerung(++n); if (s === "hin") return NETZ;
      if (!db.has(a.p_schluessel)) { angelegt.push(a.p_schluessel); db.set(a.p_schluessel, { id: a.p_schluessel, schluessel: a.p_schluessel, status: "wartet_ja", stufe: a.p_stufe, entwurf: a.p_entwurf }); }
      return s === "zurueck" ? NETZ : { ...db.get(a.p_schluessel) }; }),
    lesen: vi.fn(async () => []) }; };
const alle = MACHEN(5).map((f) => f.schluessel), gefragt = (S) => S.anlegen.mock.calls.map((c) => c[0].p_schluessel);

beforeEach(() => { FAELLE = MACHEN(5); angelegt = []; _bancLaufLeeren(); _bancGestenLeeren(); _stempelZuruecksetzen();
  const f = (k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")].includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f);
  autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214"].includes(k)); autopilotStufenSetzen({ verw: 3 });
  gesteRegistrieren({ id: "probe.geste", ablauf: ABLAUF, text: "Probe", entwurf: (c) => ({ id: c.id }), ausfuehren: async () => ({}), stufeMax: 3 });
  ausloeserRegistrieren({ id: "probe.ausloeser", domaene: "verw", ablauf: ABLAUF, geste: "probe.geste", finden: async () => FAELLE }); });
afterEach(() => { vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });

describe("le réseau tombe pendant l'envoi des ordres (24.12.2026)", () => {
  it("① la demande n'arrive pas : redemandée au passage suivant, une fois ; ensuite plus rien", async () => {
    const db = new Map(), S1 = server(db, (n) => (n > 2 ? "hin" : null)); await vernetzungLauf(S1); expect(angelegt).toEqual(alle.slice(0, 2));
    const S2 = server(db); await vernetzungLauf(S2); expect(gefragt(S2)).toEqual(alle.slice(2)); expect(angelegt).toEqual(alle);
    const S3 = server(db); await vernetzungLauf(S3); expect(S3.anlegen).not.toHaveBeenCalled(); expect(angelegt).toEqual(alle);
  });
  it("② l'ordre est créé, la réponse perdue : pas redemandé, jamais deux ordres", async () => {
    const db = new Map(); await vernetzungLauf(server(db, () => "zurueck")); expect(angelegt).toEqual(alle.slice(0, 3));   // trois réponses perdues : le passage s'arrête (④)
    const S2 = server(db); await vernetzungLauf(S2); expect(gefragt(S2)).toEqual(alle.slice(3)); expect(angelegt).toEqual(alle);
  });
  it("④ réseau tombé : trois essais, puis le passage s'arrête ; au suivant, tout ce qui manque part, une fois", async () => {
    FAELLE = MACHEN(101); const db = new Map(), gesehen = vi.fn(async () => ({})), S1 = { ...server(db, (n) => (n > 10 ? "hin" : null)), gesehen };
    const r = await vernetzungLauf(S1); expect(S1.anlegen).toHaveBeenCalledTimes(10 + NETZ_WEG_MAX); expect(r.netzWeg).toBe(101 - 13); expect(angelegt).toHaveLength(10); expect(gesehen).not.toHaveBeenCalled();
    const S2 = server(db), r2 = await vernetzungLauf(S2); expect(S2.anlegen).toHaveBeenCalledTimes(91); expect(r2.netzWeg).toBeUndefined(); expect(angelegt).toHaveLength(101); expect(new Set(angelegt).size).toBe(101);
  });
  it("⑤ un trou d'un ou deux n'arrête rien ; un refus du serveur (avec un code) non plus", async () => {
    FAELLE = MACHEN(12); const db = new Map(), S = server(db, (n) => (n % 3 ? "hin" : null)); expect((await vernetzungLauf(S)).netzWeg).toBeUndefined(); expect(S.anlegen).toHaveBeenCalledTimes(12);
    const N = server(new Map()); N.anlegen = vi.fn(async () => ({ fehler: true, code: "42501" })); expect((await vernetzungLauf(N)).netzWeg).toBeUndefined(); expect(N.anlegen).toHaveBeenCalledTimes(12);
  });
  it("③ tampon du catalogue : la lecture tombée est sautée, le changement est vu à la suivante, une fois", async () => {
    const neu = vi.fn(async () => {}), an = () => true, antwort = ["a", new TypeError("Failed to fetch"), "b", "b"];
    const rpc = async () => { const x = antwort.shift(); if (x instanceof Error) throw x; return x; }, r = [];
    for (let i = 0; i < 4; i++) r.push(await stempelPruefen({ rpc, an, neu }));
    expect(r).toEqual([false, false, true, false]); expect(neu).toHaveBeenCalledTimes(1);
  });
});
