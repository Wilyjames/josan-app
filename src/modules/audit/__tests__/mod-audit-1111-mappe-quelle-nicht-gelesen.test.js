// ============================================================
//  11.11.2026 · MOD-AUDIT 4 — UNE LECTURE TOMBÉE N'EST PAS UN MAGASIN VIDE.
//
//  L'en-tête du chargeur le promet : « une source illisible rend `null` et
//  son maillon reste « nicht gemessen » ». Mais `sGet` ne lève pas quand la
//  lecture tombe (hors ligne, délai, 401) : il rend le miroir, sinon le REPLI
//  de l'appelant. Le chargeur demandait `{}` : une lecture tombée de
//  `state:ln` rendait donc « lu et vide », et la Mappe écrivait « 5 von 5
//  Tagen ohne angenommenen LN — fehlt » pour un magasin que personne n'avait
//  lu. La règle de la maison existe (`qualisAusLesung`, lib/qualisStand.js),
//  et le chargeur l'appliquait déjà à `state:qualis` :
//    valeur            → la valeur (lue, ou le miroir)
//    absente + frais   → le vide (le serveur a répondu)
//    absente + pas frais → `null` (pas lu)
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { MAILLON_STAND } from "../../../lib/audit/auditMappe.js";

const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const leerPers = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const WOCHE = { tag: "KW45", monday: new Date(2026, 10, 2), blocks: [
  { addr: "", rechnr: "", titles: ["", "LESE-BAU", "", "", "", "", ""],
    days: [leerTag, { ...leerTag, uhrzeit: "07:00-15:00", kunde: "Test" }, ...Array(5).fill(leerTag)],
    pers: [{ perDay: [leerPers, { ...leerPers, funktion: "100 SI", gemeldet: "Andrei" }, ...Array(5).fill(leerPers)] }],
    mat: [] },
] };

/** Monte le chargeur sur un magasin doublé : `werte` = ce que le serveur (ou le
 *  miroir) rend par clé ; `frisch` = la dernière lecture a-t-elle abouti ? */
async function lader({ werte = {}, frisch = true } = {}) {
  vi.resetModules();
  vi.doMock("../../../data/repositories/planung.js", () => ({ planungRepository: {
    listWeeks: async () => ["KW45"], readWeek: async () => WOCHE } }));
  vi.doMock("../../../lib/storage.js", async (orig) => ({ ...(await orig()),
    sGet: async (k, d) => (k in werte ? werte[k] : d), frischGelesen: () => frisch }));
  vi.doMock("../../../lib/dokument/listenLeser.js", () => ({ dokumenteListeAbfrage: () => ({ queryFn: async () => [] }) }));
  const m = await import("../mappeQuellen.js");
  return { q: await m.mappeQuellenLaden(), wochenBefunde: m.wochenBefunde };
}

afterEach(() => {
  vi.doUnmock("../../../data/repositories/planung.js"); vi.doUnmock("../../../lib/storage.js");
  vi.doUnmock("../../../lib/dokument/listenLeser.js"); vi.resetModules();
});

describe("MOD-AUDIT 4 · le chargeur de la Mappe sépare « vide » et « pas lu »", () => {
  it("lecture tombée, rien au miroir : les quatre magasins sont `null`, et la chaîne se tait", async () => {
    const { q, wochenBefunde } = await lader({ frisch: false });
    expect([q.lnState, q.durchfuehrung, q.elkontrolle, q.nks]).toEqual([null, null, null, null]);
    const b = wochenBefunde({ aNummer: "LESE-BAU", stichtag: "2026-11-05", jetzt: new Date(2026, 10, 5, 12), ...q });
    expect([b.leistungsnachweis, b.besetzung, b.kontrolle, b.abweichungen]).toEqual([undefined, undefined, undefined, undefined]);
  }, 60000);

  it("le serveur a répondu, les clés sont absentes : « lu et vide », la chaîne dit « fehlt »", async () => {
    const { q, wochenBefunde } = await lader({ frisch: true });
    expect([q.lnState, q.durchfuehrung, q.elkontrolle, q.nks]).toEqual([{}, {}, {}, []]);
    const b = wochenBefunde({ aNummer: "LESE-BAU", stichtag: "2026-11-05", jetzt: new Date(2026, 10, 5, 12), ...q });
    expect([b.leistungsnachweis, b.besetzung, b.kontrolle]).toEqual([MAILLON_STAND.FEHLT, MAILLON_STAND.FEHLT, MAILLON_STAND.FEHLT]);
    expect(b.abweichungen).toBe(MAILLON_STAND.DA);
  }, 60000);

  it("lecture tombée mais le miroir tient la valeur : elle sert, comme pour `state:qualis`", async () => {
    const ln = { "KW45|0|1": { st: "geprueft" } };
    const { q } = await lader({ frisch: false, werte: { "state:ln": ln } });
    expect(q.lnState).toEqual(ln);
    expect(q.durchfuehrung).toBe(null);
  }, 60000);
});
