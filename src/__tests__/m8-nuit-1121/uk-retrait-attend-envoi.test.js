// ============================================================
//  NUIT 21.11.2026 (M8.material, suite du n°15 — remarque CTRL 9wal, point 2 ; modèle 1dfa15db15) — LE RETRAIT
//  D'UNE CLOCHE ATTEND L'ENVOI ENCORE EN ROUTE DU MÊME ID, DANS LES FILES DE CLOCHES.
//
//  Les files (règle du train n°1) ne retiennent un appel que 4 s. Un envoi LENT (> 4 s) laisse passer le
//  retrait du même id : le retrait arrive avant l'envoi, ne trouve rien, puis l'envoi écrit la cloche — qui
//  RESTE pour un fait réglé. Inventaire (726322) : fahrgemeinschaft déjà corrigé (1dfa15db15, témoin ici),
//  QM-Freigabe et Statistik-Befunde n'ont aucun retrait de leurs ids (pas de course), UNTERKUNFT à corriger.
//  Clé NEUVE `glocke:retrait_attend_envoi_1121` ("an" seul allume) pour unterkunft.
//  Scénario réel : la maison d'UNE place déborde (Zuordnung de 3) → « Kapazität überschritten » part chez
//  chaque profil ; l'envoi est LENT (5 s) ; la Zuordnung est close tout de suite (`beenden`) → retrait.
//  Backend KV réel (démo) ; seul l'envoi est ralenti, il écrit pour de bon. Horloge réelle (5 s par cas).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { setDemo, setGlobalDemo, MEM } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const LANGSAM_MS = 5000;
const langsam = new Set();   // préfixes d'ids dont l'envoi est lent
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const reel = await orig();
  const R = reel.notificationsRepository;
  const lent = (id) => [...langsam].some((p) => String(id || "").startsWith(p));
  const warte = () => new Promise((r) => { setTimeout(r, LANGSAM_MS); });
  return { ...reel, notificationsRepository: { ...R,
    async sende(n) { if (lent(n && n.id)) await warte(); return R.sende(n); },
    async sendeAlle(l) { if ((l || []).some((n) => lent(n && n.id))) await warte(); return R.sendeAlle(l); } } };
});

const { unterkunftZuordnungRepository, UNTERKUNFT_KAPAZITAET_EMPFAENGER, _ukGlockenRuhe } = await import("../../modules/unterkunft/repository.js");
const { notificationsRepository: N, _resetDemo } = await import("../../modules/notifications/repository.js");
const { fgVorschlagRepository, fahrgemeinschaftenRepository, FG_VORSCHLAG_EMPFAENGER, _fgGlockenRuhe, FG_VORSCHLAG_GLOCKE_WEG_SCHALTER } = await import("../../modules/fahrgemeinschaft/repository.js");
const lade = async () => ({ ...(await import("../../lib/glockeUnterwegs.js").catch(() => ({}))), ...(await import("../../modules/unterkunft/glockenReihe.js").catch(() => ({}))) });   // recalage v8f : la mécanique uk n°212 (lib + instance unique de la file du module)

const KLE = "glocke:retrait_attend_envoi_1121";
const HEUTE = new Date().toISOString().slice(0, 10);
const UK = { id: "u15", name: "P-BANC-UK-15", plaetze: 1, status: "Aktiv", adresse: "Teststr. 1", belegungen: [], zahlungen: [] };
const kap = async () => { const out = []; for (const d of UNTERKUNFT_KAPAZITAET_EMPFAENGER) out.push(...(await N.list({ art: "dispo", drole: d })).filter((n) => String(n.id).startsWith("uk-kap:") && n.id.endsWith(":u15"))); return out.map((n) => n.id).sort(); };
const schlaf = (ms) => new Promise((r) => { setTimeout(r, ms); });
/** Attend que la file soit vide ET que les envois lents aient écrit. */
const ausgelaufen = async (ruhe) => { await ruhe(); await schlaf(LANGSAM_MS * UNTERKUNFT_KAPAZITAET_EMPFAENGER.length + 1500); await ruhe(); };

beforeEach(() => {
  setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); langsam.clear();
  MEM["state:unterkunft"] = { unterkuenfte: [{ ...UK }] };
  MEM["state:unterkunft_zuordnungen"] = { zuordnungen: [] };
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

/** La maison déborde (envoi LENT), puis la Zuordnung est close aussitôt. */
async function debordeLentPuisBeendet() {
  langsam.add("uk-kap:");
  const z = await unterkunftZuordnungRepository.anlegen({ unterkunftId: "u15", baustelle: "P-BANC-BAU", von: HEUTE, geplant: 3, tatsaechlich: 0 }, "Unterkunft");
  await unterkunftZuordnungRepository.beenden(z.id, HEUTE, "Unterkunft", "Banc n15");
  await ausgelaufen(_ukGlockenRuhe);
}

describe("NUIT 21.11 · suite n°15 — UNTERKUNFT : le retrait attend l'envoi en route", () => {
  it("témoin du décor : envoi lent SANS retrait → les cloches « Kapazität » arrivent bien (une par profil)", async () => {
    langsam.add("uk-kap:");
    await unterkunftZuordnungRepository.anlegen({ unterkunftId: "u15", baustelle: "P-BANC-BAU", von: HEUTE, geplant: 3, tatsaechlich: 0 }, "Unterkunft");
    await ausgelaufen(_ukGlockenRuhe);
    expect(await kap()).toEqual(UNTERKUNFT_KAPAZITAET_EMPFAENGER.map((d) => `uk-kap:${d}:u15`).sort());
  }, 40000);

  it("clé AN : envoi LENT (> 4 s) puis `beenden` → AUCUNE cloche « Kapazität » ne reste", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await debordeLentPuisBeendet();
    expect(await kap(), "le retrait est passé AVANT l'envoi lent : la cloche reste").toEqual([]);
  }, 40000);

  it("TÉMOIN — clé ÉTEINTE (absente) : la course d'aujourd'hui — au moins une cloche « Kapazität » RESTE après le retrait", async () => {
    _readFromFuerBank({});
    await debordeLentPuisBeendet();
    expect((await kap()).length).toBeGreaterThan(0);
  }, 40000);

  for (const [name, wert] of [['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : la garde est fermée, rien n'est noté, le retrait part tout de suite`, async () => {
      _readFromFuerBank({ [KLE]: wert });
      const M = await lade();
      expect(M.rueckzugWartetAn ? M.rueckzugWartetAn() : false).toBe(false);
      if (M.unterwegsMerken) {
        const nie = new Promise(() => {});
        M.unterwegsMerken("x:1", nie);
        let gerufen = false;
        await M.nachUnterwegs("x:1", () => { gerufen = true; });
        expect(gerufen, "rien n'attend sous AUS").toBe(true);
      }
    });

  it("clé AN — hors de la file (bettGlocke, aufenthaltEntfernen) : le geste n'attend pas ; un second retrait part quand l'envoi en route finit", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const M = await lade();
    expect(typeof M.nachlaufZurueckziehen).toBe("function");
    let fertig; const envoi = new Promise((r) => { fertig = r; });
    M.unterwegsMerken("uk-bett-doppelt:u15:b1", envoi);
    const rufe = [];
    const t0 = Date.now();
    M.nachlaufZurueckziehen(["uk-bett-doppelt:u15:b1"], (id) => { rufe.push(id); });
    expect(Date.now() - t0, "rend la main tout de suite").toBeLessThan(50);
    await schlaf(30);
    expect(rufe, "pas avant la fin de l'envoi").toEqual([]);
    fertig(); await schlaf(30);
    expect(rufe).toEqual(["uk-bett-doppelt:u15:b1"]);
    const rien = [];
    M.nachlaufZurueckziehen(["uk-bett-doppelt:u15:b9"], (id) => { rien.push(id); });
    await schlaf(30);
    expect(rien, "aucun envoi en route : aucun second retrait").toEqual([]);
  });
});

describe("NUIT 21.11 · suite n°15 — FAHRGEMEINSCHAFT (déjà corrigé, 1dfa15db15) : témoin vert", () => {
  it("envoi LENT de « Fahrgemeinschaft möglich » puis `bestaetigen` → aucune cloche ne reste", async () => {
    _readFromFuerBank({ [FG_VORSCHLAG_GLOCKE_WEG_SCHALTER]: "an" });
    langsam.add("fg-vorschlag:");
    const v = { datum: "2026-12-10", baustelle: "BS-Nord", fahrzeugId: "privat", kmErsparnis: 40,
      fahrer: { maId: "F1", name: "P-Bank-Fahrer", start: "x", startQuelle: "wohnort" }, mitfahrer: [{ maId: "M1", name: "P-Bank-Mit", umweg: 2 }] };
    const [gesp] = await fgVorschlagRepository.speichern({ datum: "2026-12-10", baustelle: "BS-Nord", vorschlaege: [v] }, "EL");
    await fahrgemeinschaftenRepository.bestaetigen(gesp, "EL");
    await _fgGlockenRuhe(); await schlaf(LANGSAM_MS * FG_VORSCHLAG_EMPFAENGER.length + 1500); await _fgGlockenRuhe();
    for (const d of FG_VORSCHLAG_EMPFAENGER)
      expect((await N.list({ art: "dispo", drole: d })).filter((n) => n.typ === "fahrgemeinschaft_vorschlag"), d).toEqual([]);
  }, 40000);
});
