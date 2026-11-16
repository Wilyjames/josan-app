// ============================================================
//  H3 · tour 6 de la relecture (06.11.2026) — LA SORTIE D'USINE GARDE TOUS
//  SES MAGASINS MIXTES, ET L'ÉCRAN DIT CE QU'ELLE N'A PAS PU RÉÉCRIRE.
//  Mineurs 3, 4, 5 du relecteur verwaltung (tour 5), mineur 4 INCLUS par le
//  coordinateur (06.11) :
//   ④ hors des quatre magasins du tour 5, `werksReset` (global.js:798-849)
//     réécrivait encore depuis le repli `{}` d'une lecture tombée
//     state:unterkunft (les logements), state:finanzen (Kostenmodell,
//     margeZiel, matpreise), state:dokumentationen (le compteur des numéros
//     AKTE remis à zéro), state:fuelreq, state:koordination (W3) ;
//   ③ la relecture tombée au moment d'écrire n'était nommée que dans le
//     retour : le toast disait « Werksreset ausgeführt ✓ » (W4) ; le refus
//     affichait des clés techniques au singulier ;
//   ⑤ state:statistik / state:fuhrpark jamais éprouvés en panne (mutant M4).
//  Plus : la photo est jugée clé par clé AU MOMENT de sa lecture (comme le
//  filet de la restauration, chat+backup tour 6) — une clé tombée puis relue
//  par un autre lecteur avant la fin de la photo refuse aussi (R2).
//  Faux window.storage (mode équipe). Données inventées. Aucun serveur.
//  Banc d'origine : relecteur verwaltung t5 (rel5v-werksreset.test.js).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
const { MEM, setDemo, setGlobalDemo, sSet, sGet } = await import("../../lib/storage.js");
const { werksReset } = await import("../../modules/demo/global.js");
const { _leseFehlerVergessen } = await import("../../lib/leseFehler.js");
const { sitzungWiederDa } = await import("../../lib/sitzung-tot.js");
let ws = {}; try { ws = await import("../../modules/demo/werksResetSicher.js"); } catch { /* base */ }
import { appendFileSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
const note = (t) => { try { appendFileSync(process.env.H3_LOG || "/dev/null", t + "\n"); } catch { /* rien */ } };

let LAGER, KAPUTT, GESCHRIEBEN, NACH_LEEREN, HOOK, echterWindow;
const FEHLER = { 503: () => Object.assign(new Error("Netzabbruch (Bank)"), { status: 503 }), 401: () => Object.assign(new Error("JWT expired (Bank)"), { status: 401 }) };
const lies = (k) => { const v = LAGER.get(k); return v == null ? null : JSON.parse(v); };
const VERWALTUNG = () => ({ dokumentTypen: [{ id: "t-ausweis", name: "Personalausweis" }], maDokumente: [{ id: "md1", mitarbeiterId: "m1" }],
  maFunktionen: { m1: ["150 SA"] }, psaArtikel: [{ id: "psa1", name: "Helm" }], kostenPositionen: [{ id: "kp1" }], schulungen: [{ id: "s1" }],
  psaBestellungen: [{ id: "pb1" }], urlaubFreigaben: { a1: { antragId: "a1", status: "offen" } },
  urlaubKonto: { m1: { anspruch: 30, genommen: 12, gebuchteAntraege: { a1: { tage: 12 } } } } });
const BESTAND = {
  "state:material": { inventar: [{ id: "i1", name: "Leitkegel", bestand: 200 }], bewegungen: [{ id: "b1" }], rueckgaben: [{ id: "r1" }] },
  "state:fuhrpark": { fahrzeuge: [{ id: "f1", kennzeichen: "KL-JO-1" }], ereignisse: [{ id: "e1" }], kfzKosten: [{ id: "k1" }], zuordnungen: [{ id: "z1" }] },
  "state:statistik": { kostenmodell: { satz: 1 }, eigeneKosten: [{ id: "ek1" }], zuordnungen: { x: 1 } },
  "state:unterkunft": { unterkuenfte: [{ id: "u1", name: "Haus Lauter", belegungen: [{ id: "bl1" }], zahlungen: [{ id: "zz1" }] }] },
  "state:finanzen": { margeZiel: 22, kostenmodell: [{ id: "km1", satz: 3 }], matpreise: { beton: 90 }, rechnungen: [{ id: "re1" }] },
  "state:dokumentationen": { eintraege: [{ id: "do1" }], zaehler: { "akte|2026": 41 } },
  "state:fuelreq": { konfig: { limit: 80 }, anfragen: [{ id: "fa1" }] },
  "state:koordination": { teams: [{ id: "tm1" }], todos: [{ id: "td1" }] },
  "state:antraege": [{ id: "a1", maId: "m1", typ: "urlaub" }],
};
const MISCH = ["state:material", "state:fuhrpark", "state:verwaltung", "state:statistik", "state:unterkunft", "state:finanzen", "state:dokumentationen", "state:fuelreq", "state:koordination"];
beforeEach(async () => {
  setDemo(false); setGlobalDemo(false); sitzungWiederDa(); _leseFehlerVergessen();
  for (const k of Object.keys(MEM)) delete MEM[k];
  LAGER = new Map(); KAPUTT = new Map(); GESCHRIEBEN = []; NACH_LEEREN = null; HOOK = null;
  echterWindow = globalThis.window;
  globalThis.window = { ...(echterWindow || {}), addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    storage: {
      async get(key) { const f = KAPUTT.get(key); /* l-f12 (11.11) : la panne se décide au DÉPART de la lecture (photo par vagues) */ if (HOOK) await HOOK(key); if (f) throw f(); const v = LAGER.get(key); return v == null ? null : { value: v, version: 1 }; },
      async getPraefix(p) { return { zeilen: [...LAGER].filter(([k, v]) => k.startsWith(p) && v != null).map(([key, value]) => ({ key, value })), abgeschnitten: false }; },
      async set(key, json) { GESCHRIEBEN.push(key); if (key === "state:antraege" && NACH_LEEREN) { NACH_LEEREN(); NACH_LEEREN = null; }
        if (json == null || json === "null") LAGER.set(key, null); else LAGER.set(key, json); return { version: 2 }; },
      subscribe() { return () => {}; },
    } };
});
afterEach(() => { globalThis.window = echterWindow; setDemo(true); sitzungWiederDa(); _leseFehlerVergessen(); for (const k of Object.keys(MEM)) delete MEM[k]; });
const saeen = async () => {
  await sSet("state:verwaltung", VERWALTUNG());
  for (const [k, v] of Object.entries(BESTAND)) await sSet(k, v);
  for (const k of Object.keys(MEM)) delete MEM[k];
  GESCHRIEBEN = [];
};
const lauf = () => werksReset("Sarah Kim", "master", "Bank: Saisonstart").then((r) => ({ ok: true, r }), (e) => ({ ok: false, e }));
// Le journal : l'entrée « werksreset » posée à la fin du geste (tranches state:eventlog*).
const journal = () => { for (const [k, v] of LAGER) { if (!/^state:eventlog/.test(k) || v == null) continue; let a; try { a = JSON.parse(v); } catch { continue; }
  const e = (Array.isArray(a) ? a : (a && a.eintraege) || []).find((x) => x && x.aktion === "werksreset"); if (e) return e; } return null; };
const vorher = (k) => (k === "state:verwaltung" ? VERWALTUNG() : BESTAND[k]);

describe("H3 tour 6 · werksReset : tous les magasins mixtes", () => {
  it("R6 (relecteur t6) l'écran du Werksreset passe le retour à la ligne « nicht zurückgesetzt » (DiagnoseView)", () => {
    const src = readFileSync(resolve(__dirname, "../../modules/diagnose/components/DiagnoseView.jsx"), "utf8");
    expect(src).toMatch(/const h3Ng = werksResetNichtGelesenText\(r\); toast && toast\(h3Ng \? zeile\.text \+ " ⚠ " \+ h3Ng : zeile\.text, h3Ng \? "err" : zeile\.art\);/);
  });
  for (const k of MISCH) for (const st of [503, 401]) {
    it(`R1-${st} ${k} lu en échec dans la photo : refus AVANT toute destruction, nommé sans clé seule, rien d'écrit`, async () => {
      await saeen();
      KAPUTT.set(k, FEHLER[st]);
      const x = await lauf(); KAPUTT.clear();
      note(`R1-${st} ${k} | ${x.ok ? "ok nichtGelesen=" + JSON.stringify(x.r.nichtGelesen) : "ERR " + x.e.message} | écrit=${GESCHRIEBEN.filter((g) => g.startsWith("state:")).length}`);
      expect(x.ok, "refus").toBe(false);
      expect(x.e.message).toMatch(/^Werksreset abgebrochen: Folgende Daten konnten nicht sicher gelesen werden: .+ — es wurde nichts gelöscht/);
      expect(x.e.message).toContain(k);
      expect(GESCHRIEBEN).not.toContain("state:antraege");
      expect(GESCHRIEBEN).not.toContain(k);
      expect(lies(k)).toEqual(vorher(k));
    });
  }
  for (const k of ["state:unterkunft", "state:dokumentationen", "state:statistik"]) {
    it(`R2 ${k} tombe pendant la photo puis un autre lecteur la relit AVANT la fin de la photo : refus quand même`, async () => {
      await saeen();
      KAPUTT.set(k, FEHLER[503]);
      let gefallen = false, relu = false;
      HOOK = async (key) => {
        if (key === k && KAPUTT.has(key)) { gefallen = true; return; }
        if (gefallen && !relu && key !== k) { relu = true; KAPUTT.clear(); HOOK = null; await sGet(k, null); }
      };
      const x = await lauf(); HOOK = null; KAPUTT.clear();
      note(`R2 ${k} | relu=${relu} | ${x.ok ? "ok" : "ERR " + x.e.message} | après=${JSON.stringify(lies(k))}`);
      expect(relu).toBe(true);
      expect(x.ok, "refus").toBe(false);
      expect(x.e.message).toContain(k);
      expect(lies(k)).toEqual(vorher(k));
    });
  }
  for (const k of MISCH) {
    it(`R3 ${k} : la relecture tombe au moment d'écrire → pas réécrit, nommé dans le retour ET dans la ligne de l'écran`, async () => {
      await saeen();
      NACH_LEEREN = () => KAPUTT.set(k, FEHLER[503]);
      const x = await lauf(); KAPUTT.clear();
      const zeile = ws.werksResetNichtGelesenText ? ws.werksResetNichtGelesenText(x.ok ? x.r : null) : null;
      note(`R3 ${k} | ${x.ok ? "ok nichtGelesen=" + JSON.stringify(x.r.nichtGelesen) : "ERR " + x.e.message} | zeile=${zeile} | écrit=${GESCHRIEBEN.includes(k)}`);
      expect(x.ok).toBe(true);
      expect(x.r.nichtGelesen).toEqual([k]);
      expect(GESCHRIEBEN).not.toContain(k);
      expect(lies(k)).toEqual(vorher(k));
      expect(zeile, "l'écran le dit").toMatch(/nicht zurückgesetzt/);
      expect(zeile).toContain(k);
      const j = journal();
      expect(j && j.nachher, "le journal dit la sortie PARTIELLE (relecteur t6)").toMatch(/TEILWEISE .*nicht zurückgesetzt/);
      expect(j.nachher).toContain(k);
    });
  }
  it("R4 deux magasins tombés : le refus les nomme tous les deux, au pluriel", async () => {
    await saeen();
    KAPUTT.set("state:statistik", FEHLER[503]); KAPUTT.set("state:fuhrpark", FEHLER[401]);
    const x = await lauf(); KAPUTT.clear();
    note(`R4 | ${x.ok ? "ok" : "ERR " + x.e.message}`);
    expect(x.ok).toBe(false);
    expect(x.e.message).toContain("state:statistik"); expect(x.e.message).toContain("state:fuhrpark");
    expect(x.e.message).toMatch(/konnten nicht sicher gelesen werden/);
    expect(x.e.werksResetUnlesbar.sort()).toEqual(["state:fuhrpark", "state:statistik"]);
  });
  it("R5 chemin normal : tout est lu → sortie d'usine faite, aucune ligne « nicht zurückgesetzt »", async () => {
    await saeen();
    const x = await lauf();
    expect(x.ok, x.ok ? "" : x.e.message).toBe(true);
    expect(x.r.nichtGelesen).toBeUndefined();
    expect(ws.werksResetNichtGelesenText ? ws.werksResetNichtGelesenText(x.r) : "absent").toBe(null);
    expect((journal() || {}).nachher).toBe("Werkszustand (Referenzdaten bleiben)");
    expect(lies("state:unterkunft").unterkuenfte[0].belegungen).toEqual([]);
    expect(lies("state:dokumentationen")).toEqual({ eintraege: [], zaehler: { "akte|2026": 41 } });
    expect(lies("state:finanzen").kostenmodell).toEqual([{ id: "km1", satz: 3 }]);
  });
});
