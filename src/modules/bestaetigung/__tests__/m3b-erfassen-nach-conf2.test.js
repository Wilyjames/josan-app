// ============================================================
//  LOHN 18.11.2026 · ticket M3 (b) — la saisie « à la place » (UnbestaetigtBoard.erfasse : erfassen puis
//  validieren) : state:conf2 D'ABORD, state:warueck seulement si conf2 passe.
//  Interrupteur bestaetigung:erfassen_nach_conf2_1118 (AUS). DONNÉES INVENTÉES (welt e2b).
//  Deux refus de conf2 : la garde de l'écran (mois clos, A2-gestes-03) et le serveur (42501 simulé sur l'écriture
//  de state:conf2 — le chemin « Korrektur mit Grund » sous 20261118140000 AN).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { weekEinsaetze, setBestaetigungsTor, setDurchfuehrung } from "../../../lib/woche.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { RUECK_KEY, CONF2_KEY, AUSSTEHEND_WARNUNG } from "../repository.js";
import { sKey } from "../logic.js";
import { neueRueckmeldung } from "../rueck.js";
import * as befehle from "../befehle.js";
import { erfassenNachConf2Setzen } from "../erfassenNachConf2Schalter.js";
import { welt, MA_A } from "../../lohn/__tests__/e2b-welt.js";

const dienstag = (w) => weekEinsaetze(w).find((e) => e.name === MA_A.name && e.tag === 1);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { erfassenNachConf2Setzen(null); vi.useRealTimers(); setBestaetigungsTor(null); setDurchfuehrung({}); setVerlaufAkteur(null); });

// Le geste de l'écran, mot pour mot (UnbestaetigtBoard.erfasse) : la même clef d'envoi au second essai.
async function erfasse(w, r) {
  const { ergebnis: erfasst } = await befehle.rueckmeldungErfassen({ week: w, drole: "einsatzleiter", rueckmeldung: r, nachConf2: true });
  const { ergebnis: res } = await befehle.rueckmeldungValidieren({ week: w, drole: "einsatzleiter", id: (erfasst && erfasst.id) || r.id, entschiedenVon: "EL" });
  return res;
}
function szene() {
  const data = welt(); const w = data.weeks[0]; const e = dienstag(w);
  vi.setSystemTime(new Date("2026-10-05T09:00:00.000Z"));   // la Schicht (septembre) est passée
  setVerlaufAkteur({ name: "EL", drole: "einsatzleiter" });
  const r = { ...neueRueckmeldung({ tag: w.tag, name: e.name, umfang: "schicht", schichtKey: sKey(e),
    antwort: "bestaetigt", grund: "telefonisch bestätigt", quelle: "telefon", erfasstVon: "EL" }), clientRequestId: "r-erfunden-1" };
  return { w, e, r };
}
const warueck = async () => (await sGet(RUECK_KEY, [])) || [];
function serverRefus() {   // l'écriture de state:conf2 refusée comme par le serveur (42501), la lecture rend {}
  Object.defineProperty(MEM, CONF2_KEY, { configurable: true, enumerable: true, get: () => ({}),
    set: () => { throw Object.assign(new Error("Monat 2026-09 ist abgeschlossen — zuerst den Monat wieder öffnen"), { code: "42501" }); } });
}
const serverAuf = () => { delete MEM[CONF2_KEY]; };

for (const [titel, refus, auf] of [
  ["mois clos à l'écran", () => { MEM["state:monatsabschluss"] = { "2026-09": { status: "geschlossen" } }; }, () => { MEM["state:monatsabschluss"] = {}; }],
  ["mois clos au serveur (42501)", serverRefus, serverAuf],
]) {
  describe(`conf2 refusée — ${titel}`, () => {
    it("AUS (la prod d'aujourd'hui) : constat — le retour reste rangé « offen » dans state:warueck (écriture à moitié)", async () => {
      erfassenNachConf2Setzen(false);
      const { w, r } = szene(); refus();
      await expect(erfasse(w, r)).rejects.toThrow(/abgeschlossen/i);
      expect((await warueck()).map((x) => x.st)).toEqual(["offen"]);
    });
    it("EIN : rien dans state:warueck ; le second essai (mois rouvert, même clef) écrit conf2 puis UN retour « validiert »", async () => {
      erfassenNachConf2Setzen(true);
      const { w, e, r } = szene(); refus();
      await expect(erfasse(w, r)).rejects.toThrow(/abgeschlossen/i);
      expect(await warueck()).toEqual([]);
      auf();
      const res = await erfasse(w, { ...r, id: "wr-neu-erfunden" });   // neueRueckmeldung frappe un id neuf ; la clef d'envoi est la même
      expect(res.angewendet).toEqual([sKey(e)]);
      const q = await warueck();
      expect(q.map((x) => [x.id, x.st, x.clientRequestId])).toEqual([[r.id, "validiert", "r-erfunden-1"]]);
      const c2 = (await sGet(CONF2_KEY, {})) || {};
      expect(Object.values(c2).flatMap((x) => Object.values(x.schichten || {})).map((s) => [s.st, s.rueck_id])).toEqual([["bestaetigt", r.id]]);
    });
  });
}

describe("conf2 passe", () => {
  async function lauf(an) {
    for (const k of Object.keys(MEM)) delete MEM[k];
    erfassenNachConf2Setzen(an);
    const { w, r } = szene();
    const res = await erfasse(w, r);
    const ohneZeit = (x) => JSON.parse(JSON.stringify(x, (k, v) => (/(_am|^ts)$/.test(k) || ((k === "id" || k === "rueck_id" || k === "rueckId") && typeof v === "string") ? "·" : v)));
    const spur = (await verlaufListe("bestaetigung")).filter((x) => /^whatsapp_rueckmeldung_/.test(x.aktion))
      .map((x) => ({ aktion: x.aktion, vorher: x.vorher ?? null, nachher: x.nachher ?? null, grund: x.grund ?? null })).sort((a, b) => a.aktion.localeCompare(b.aktion));
    return { res: ohneZeit(res), warueck: ohneZeit(await warueck()), conf2: ohneZeit((await sGet(CONF2_KEY, {})) || {}), spur };
  }
  it("EIN donne exactement le résultat d'AUS (retour validiert, conf2, angewendet)", async () => {
    const aus = await lauf(false), ein = await lauf(true);
    expect(aus.warueck.map((x) => x.st)).toEqual(["validiert"]);
    expect(aus.spur.map((x) => x.aktion)).toEqual(["whatsapp_rueckmeldung_erfasst", "whatsapp_rueckmeldung_validiert"]);
    expect(ein).toEqual(aus);
  });
  it("EIN, saisie SANS l'option de l'écran (autre appelant) : rangée tout de suite comme aujourd'hui", async () => {
    erfassenNachConf2Setzen(true);
    const { w, r } = szene();
    await befehle.rueckmeldungErfassen({ week: w, drole: "einsatzleiter", rueckmeldung: r });
    expect((await warueck()).map((x) => x.st)).toEqual(["offen"]);
  });
});

describe("M3 · un retour en attente ne se perd pas en silence (avertissement avant de quitter / recharger)", () => {
  function fenster() {
    const h = new Set();
    globalThis.window = { addEventListener: (t, f) => { if (t === "beforeunload") h.add(f); }, removeEventListener: (t, f) => { if (t === "beforeunload") h.delete(f); } };
    return { verlassen: () => { const e = { returnValue: undefined, preventDefault() { this.verhindert = true; } }; for (const f of h) f(e); return e; }, anzahl: () => h.size };
  }
  afterEach(() => { delete globalThis.window; });
  it("EIN : conf2 refusée → quitter demande confirmation (« Rückmeldung noch nicht gespeichert ») ; le second essai réussi lève l'avertissement", async () => {
    erfassenNachConf2Setzen(true);
    const f = fenster();
    const { w, r } = szene(); serverRefus();
    await expect(erfasse(w, r)).rejects.toThrow(/abgeschlossen/i);
    const e = f.verlassen();
    expect(e.verhindert).toBe(true);
    expect(e.returnValue).toBe(AUSSTEHEND_WARNUNG);
    serverAuf();
    await erfasse(w, { ...r, id: "wr-neu-erfunden-2" });
    expect(f.anzahl()).toBe(0);
    expect(f.verlassen().verhindert).toBeUndefined();
  });
  it("AUS : aucun avertissement (le retour est rangé tout de suite, comme aujourd'hui)", async () => {
    erfassenNachConf2Setzen(false);
    const f = fenster();
    const { w, r } = szene(); serverRefus();
    await expect(erfasse(w, r)).rejects.toThrow(/abgeschlossen/i);
    expect(f.anzahl()).toBe(0);
    serverAuf();
  });
});
