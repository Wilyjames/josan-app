// ============================================================
//  30.11.2026 · ISTZEIT LOHN → MITARBEITER — NON-RÉGRESSION DE LA PAIE.
//
//  Le lot ajoute deux cloches au Mitarbeiter et des marques d'affichage. Il ne
//  touche ni src/lib/lohn.js (l'arbitre `istEinsatz`, l. 841-850), ni
//  spiegel.js, ni abrechnung.js, ni adapter.js. Ce banc le PROUVE sur des cas
//  inventés, de deux façons :
//   Ⓐ TABLE FIGÉE — pour huit cases typiques, `istEinsatz` (l'arbitre de paie)
//     et `spiegelFuer` (le miroir du MA) rendent les minutes, la plage et le
//     drapeau Ist mesurés sur eab71a3d38 (le même banc, VERT avant ET après) ;
//   Ⓑ LE MÊME GESTE, CLÉ AN ET CLÉ AUS — la correction du Lohn puis son
//     décompte, passés par la vraie porte : `state:ist`, les Zeitbefunde et
//     les heures payées sont IDENTIQUES ; seule la cloche au MA diffère.
//  MONDE INVENTÉ, aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const glocken = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { glocken.push(n); return n; }, zurueckziehen: async () => {}, zurueckziehenAlle: async () => {} } };
});

const { MEM, setDemo, setGlobalDemo, sSet, sGet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const { istEinsatz } = await import("../../../lib/lohn.js");
const { befundKarte } = await import("../leser.js");
const { spiegelFuer } = await import("../spiegel.js");
const { eKey } = await import("../adapter.js");
const { zeitbefundRepository } = await import("../repository.js");
const { ZEITBEFUND_KEY } = await import("../index.js");

const NAME = "Testperson Erfunden";
const MA_ID = "ma-erf-1130";
const ORT = { weekTag: "09.11-15.11.26", bi: 0, d: 1, pi: 0 };
const K = eKey(ORT.weekTag, ORT.bi, ORT.d, ORT.pi);
/** Un Einsatz inventé : Mardi 10.11.2026, 07:00–15:30, 480 min nettes au plan. */
const E = { id: K, weekTag: ORT.weekTag, block: 0, tag: 1, pi: 0, sid: "S-1130", name: NAME, maId: MA_ID,
  von: "07:00", bis: "15:30", net: 480, uhrzeit: "07:00-15:30", funktion: "100 Sicherungsposten",
  monday: "2026-11-09T00:00:00.000Z", date: new Date("2026-11-10T12:00:00") };
const STEMPEL = { geprueft: { von: "Lohn (erfunden)", rolle: "lohn", am: "2026-11-11T09:00:00.000Z" } };
const MELDUNG = { meldung: { von: "07:00", bis: "15:30", wer: NAME, ts: "2026-11-10T17:00:00.000Z" } };

/** Ce que la paie et le miroir retiennent pour une case — rien d'autre. */
function gelesen(ist, zusatz = null) {
  const karte = befundKarte({ ist, ...(zusatz ? { zusatz } : {}) });
  const r = istEinsatz(E, karte.istFuer(E), E.date);
  const s = spiegelFuer(E, karte);
  return { lohn: { net: r.e.net, von: r.e.von, bis: r.e.bis, ist: !!r.ist, abrechnung: !!r.abrechnung },
    spiegel: { echt: s.echt, von: s.von, bis: s.bis, istZeit: s.istZeit, abgerechnet: s.abrechnung ? s.abrechnung.minuten : null } };
}
const fall = (zelle) => gelesen(zelle ? { [K]: zelle } : {});

describe("Ⓐ table figée — l'arbitre de paie et le miroir du MA, mesurés sur eab71a3d38", () => {
  const PLAN = { lohn: { net: 480, von: "07:00", bis: "15:30", ist: false, abrechnung: false },
    spiegel: { echt: 480, von: "07:00", bis: "15:30", istZeit: false, abgerechnet: null } };
  const T = [
    ["sans Ist : le plan", null, PLAN],
    ["Meldung du MA, « offen » : le plan", { von: "07:00", bis: "16:30", st: "offen", ...MELDUNG, meldung: { ...MELDUNG.meldung, bis: "16:30" } }, PLAN],
    ["corrigée par le Lohn, geprüft, pas « ok » : le plan", { von: "08:00", bis: "14:00", st: "offen", ...STEMPEL, ...MELDUNG }, PLAN],
    ["corrigée par le Lohn, geprüft, « ok » : l'Ist", { von: "08:00", bis: "14:00", st: "ok", ...STEMPEL, ...MELDUNG },
      { lohn: { net: 360, von: "08:00", bis: "14:00", ist: true, abrechnung: false }, spiegel: { echt: 360, von: "08:00", bis: "14:00", istZeit: true, abgerechnet: null } }],
    ["« ok » sans tampon (Einsatzleitung) : l'Ist", { von: "06:00", bis: "15:30", st: "ok" },
      { lohn: { net: 525, von: "06:00", bis: "15:30", ist: true, abrechnung: false }, spiegel: { echt: 525, von: "06:00", bis: "15:30", istZeit: true, abgerechnet: null } }],
    ["« abgelehnt » : le plan", { von: "06:00", bis: "15:30", st: "abgelehnt", ...STEMPEL }, PLAN],
    ["« ok » avec pause déclarée : l'Ist", { von: "07:00", bis: "17:00", st: "ok", pause: 60, ...STEMPEL },
      { lohn: { net: 540, von: "07:00", bis: "17:00", ist: true, abrechnung: false }, spiegel: { echt: 540, von: "07:00", bis: "17:00", istZeit: true, abgerechnet: null } }],
    ["Ist vide (« ok » sans heures) : le plan", { von: "", bis: "", st: "ok", ...STEMPEL }, PLAN],
  ];
  for (const [n, zelle, soll] of T) it(n, () => { expect(fall(zelle)).toEqual(soll); });
});

// ------------------------------------------------------------
const ruhe = async () => { for (let i = 0; i < 30; i++) await new Promise((r) => setTimeout(r, 0)); };
const ohneZeit = (x) => JSON.parse(JSON.stringify(x, (k, v) => (["ts", "am", "wann", "id", "erstellt"].includes(k) ? undefined : v)));
async function geste(schalter) {
  for (const k of Object.keys(MEM)) delete MEM[k];
  glocken.length = 0;
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Lohn (erfunden)", drole: "lohn" });
  _readFromFuerBank(schalter ? { "zeitbefund:ma_lohn_glocke_1130": "an" } : null);
  await sSet("state:ist", { [K]: { von: "07:00", bis: "15:30", st: "offen", ts: "2026-11-10T17:00:00.000Z", maId: MA_ID, name: NAME, ...MELDUNG } });
  const FALL = { sid: E.sid, tag: "2026-11-10", person: { name: NAME, maId: MA_ID }, ort: ORT, akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" };
  await zeitbefundRepository.istSetzen({ ...FALL, von: "08:00", bis: "14:00", abgleich: "offen" });
  const nachKorrektur = gelesen(await sGet("state:ist", {}), await sGet(ZEITBEFUND_KEY, {}));
  await zeitbefundRepository.istSetzen({ ...FALL, von: "08:00", bis: "14:00", abgleich: "ok" });
  const nachFreigabe = gelesen(await sGet("state:ist", {}), await sGet(ZEITBEFUND_KEY, {}));
  await zeitbefundRepository.abrechnungSetzen({ ...FALL, minuten: 300, kategorie: "sonstiges", text: "wie vor Ort (erfunden)", vorschlagMinuten: 360, funktion: E.funktion, mindestGrund: "Schicht früher beendet (erfunden)" });
  await ruhe();
  const ist = await sGet("state:ist", {}), zb = await sGet(ZEITBEFUND_KEY, {});
  return { ist: ohneZeit(ist), zb: ohneZeit(zb), nachKorrektur, nachFreigabe, nachAbrechnung: gelesen(ist, zb),
    maGlocken: glocken.filter((g) => String(g.an).startsWith("ma:")).length,
    andere: glocken.filter((g) => !String(g.an).startsWith("ma:")).map((g) => `${g.an}|${g.typ}`) };
}

describe("Ⓑ le même geste, clé AN et clé AUS : les heures payées sont identiques", () => {
  beforeEach(() => { setSchreibRechteAktuell(null); });
  afterEach(() => { setVerlaufAkteur(null); _readFromFuerBank(null); });
  it("state:ist, Zeitbefunde, arbitre et miroir : à l'identique ; seule la cloche au MA en plus", async () => {
    const aus = await geste(false);
    const an = await geste(true);
    expect(an.ist).toEqual(aus.ist);
    expect(an.zb).toEqual(aus.zb);
    expect(an.nachKorrektur).toEqual(aus.nachKorrektur);
    expect(an.nachFreigabe).toEqual(aus.nachFreigabe);
    expect(an.nachAbrechnung).toEqual(aus.nachAbrechnung);
    expect(an.andere).toEqual(aus.andere);
    expect(aus.maGlocken).toBe(0);
    // les valeurs elles-mêmes (mesurées sur eab71a3d38, AUS)
    expect(aus.nachKorrektur.lohn).toEqual({ net: 480, von: "07:00", bis: "15:30", ist: false, abrechnung: false });
    expect(aus.nachFreigabe.lohn).toEqual({ net: 360, von: "08:00", bis: "14:00", ist: true, abrechnung: false });
    expect(aus.nachAbrechnung.lohn.net).toBe(300);
    expect(aus.nachAbrechnung.lohn.abrechnung).toBe(true);
    expect(aus.nachAbrechnung.spiegel.abgerechnet).toBe(300);
  }, 60000);
});
