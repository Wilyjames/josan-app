// ============================================================
//  M8.planung · nuit 21.11.2026 · suite du n°96 — « GANZE WOCHE BESTÄTIGEN » GARDÉE NE SONNE PAS CHEZ L'EINSATZPLANUNG.
//
//  bestaetigung/repository.js, façade `wocheBestaetigen` : la cloche « <Name>: bestätigt — Ganze Woche · <tag> »
//  (`zuweisungStatusNotif`, woche:true, id `zuweisung-status-woche:<maId>:<tag>`) vient APRÈS `kv.wocheBestaetigen`.
//  Hors ligne, 2e écriture du même onglet : « Kollision (veraltet): state:conf2 » lève, la saisie est GARDÉE dans la
//  file (toutes les Schichten du clic : `wocheGehalten`, n°97) et part au retour du réseau — mais la cloche ne part
//  jamais, et le rejeu de la file n'en émet aucune. Même famille que la réponse unitaire (n°96).
//  Correctif sous la clé neuve `bestaetigung:gehalten_woche_glocke_1121` (AUS = aujourd'hui) : gehalteneGlocke.js.
//  Façade réelle, backend KV réel des cloches ; seules la porte du magasin (sSet de state:conf2) et la file (lecture
//  seule) sont tenues par le banc.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const TOR = { fehler: null };
const FILE = { liste: [], eintrag: null };
vi.mock("../../lib/storage.js", async (orig) => { const S = await orig(); return { ...S,
  sSet: async (key, wert, ...r) => { if (key === "state:conf2" && TOR.fehler) throw TOR.fehler; return S.sSet(key, wert, ...r); },
  ausstehendeSchreibungen: () => FILE.liste, ausstandEintrag: (k) => (k === "state:conf2" ? FILE.eintrag : null) }; });

import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { gehaltenWocheGlockeAn, GEHALTEN_WOCHE_GLOCKE_SCHALTER } from "../../modules/bestaetigung/gehalteneGlocke.js";

const DISPO = { art: "dispo", drole: "einsatzleiter", name: "Bank-Dispo" };
let TAG = "07.12-13.12.26";
const CLE = "bestaetigung:gehalten_woche_glocke_1121";
const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [CLE]: wert }));
const WOCHEN = ["07.12-13.12.26", "14.12-20.12.26", "21.12-27.12.26", "28.12-03.01.27", "04.01-10.01.27", "11.01-17.01.27", "18.01-24.01.27", "25.01-31.01.27"];
let lfd = 0;
const MA = { name: "Erika Muster", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "M1" };
const snap = (d) => ({ d, u: "07:00-15:00", b: "ERFUNDEN-NORD", t: "", f: "200 HELFER" });
const FAELLIGE = [{ name: MA.name, schichtKey: "b0:t2:p1", snap: snap("2026-12-09"), maId: "M1" }, { name: MA.name, schichtKey: "b0:t3:p1", snap: snap("2026-12-10"), maId: "M1" }];
const args = () => ({ tag: TAG, name: MA.name, maId: "M1", faellige: FAELLIGE.map((f) => ({ ...f })) });
const kollision = () => Object.assign(new Error("Kollision (veraltet): state:conf2"), { kollision: true });
const id = () => `zuweisung-status-woche:M1:${TAG}`;
/** La file garde la saisie « kollision » qui porte « bestätigt » pour les Schichten `keys`. */
const gehalten = (keys) => {
  FILE.liste = [{ key: "state:conf2", ts: 1, grund: "kollision", wartetAufBestaetigung: false, nurImSpeicher: false }];
  FILE.eintrag = { grund: "kollision", teilVersuche: 0, server: null, alle: [],
    json: JSON.stringify({ [wKey(TAG, MA.name)]: { schichten: Object.fromEntries(keys.map((k) => [k, { st: "bestaetigt", ts: "2026-12-09T05:12:00.000Z" }])) } }) };
};
const ruhe = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); await new Promise((r) => { setTimeout(r, 8); }); };
const alleGlocken = async () => (await _kvBackend.list(DISPO)).filter((n) => n.typ === "zuweisung_status");
const glocken = async () => (await alleGlocken()).map((n) => n.id);
const woche = async () => { setVerlaufAkteur(MA); try { await bestaetigungRepository.wocheBestaetigen(args()); return null; } catch (e) { return e; } };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  TOR.fehler = null; FILE.liste = []; FILE.eintrag = null; karte(undefined); TAG = WOCHEN[(lfd++) % WOCHEN.length];
});

describe("« Ganze Woche bestätigen » GARDÉE — la cloche vers l'Einsatzplanung", () => {
  it("TÉMOIN — EN LIGNE : la semaine écrite sonne (une cloche, id de semaine)", async () => {
    expect(await woche()).toBe(null); await ruhe();
    expect(await glocken()).toEqual([id()]);
  });

  it("clé AUS (aujourd'hui, octet pour octet) : semaine GARDÉE → l'erreur relevée telle quelle, AUCUNE cloche", async () => {
    gehalten(["b0:t2:p1", "b0:t3:p1"]); TOR.fehler = kollision();
    expect(await woche()).toBe(TOR.fehler); await ruhe();
    expect(await glocken()).toEqual([]);
  });

  it("clé « an » : semaine GARDÉE (toutes les Schichten du clic dans la saisie en file) → la cloche de semaine part, même id, même texte qu'en ligne, seit = la saisie gardée", async () => {
    expect(await woche()).toBe(null); await ruhe();
    const enLigne = (await alleGlocken())[0];
    for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
    karte("an"); gehalten(["b0:t2:p1", "b0:t3:p1"]); TOR.fehler = kollision();
    expect(await woche()).toBe(TOR.fehler); await ruhe();
    const g = await alleGlocken();
    expect(g.map((n) => n.id)).toEqual([id()]);                                    // AVANT : [] — la semaine gardée n'était sonnée à personne
    const kern = (n) => ({ id: n.id, an: n.an, typ: n.typ, prioritaet: n.prioritaet, titel: n.titel, text: n.text, ziel: n.ziel });
    expect(kern(g[0])).toEqual(kern(enLigne));
    expect(g[0].seit).toBe("2026-12-09T05:12:00.000Z");
  });

  it("clé « an » : une émission par geste — l'essai rejoué du même geste n'émet pas une seconde fois", async () => {
    karte("an"); gehalten(["b0:t2:p1", "b0:t3:p1"]); TOR.fehler = kollision();
    const sende = vi.spyOn(await import("../../modules/notifications/repository.js").then((m) => m.notificationsRepository), "sende");
    await woche(); await woche(); await ruhe();
    expect(sende.mock.calls.filter(([n]) => n && n.id === id())).toHaveLength(1);
    sende.mockRestore();
  });

  it("clé « an » : semaine NON gardée (une Schicht du clic manque à la saisie, ou refus du serveur) → pas de cloche", async () => {
    karte("an");
    gehalten(["b0:t2:p1"]); TOR.fehler = kollision();
    expect(await woche()).toBe(TOR.fehler); await ruhe();
    TOR.fehler = Object.assign(new Error("Keine Berechtigung"), { status: 403 }); gehalten(["b0:t2:p1", "b0:t3:p1"]);
    expect(await woche()).toBe(TOR.fehler); await ruhe();
    expect(await glocken()).toEqual([]);
  });

  it("PORTE MUETTE / PORTE QUI LÈVE : la cloche ne répond jamais, ou lève — le geste rend la main, l'erreur relevée est celle de la porte", async () => {
    karte("an"); gehalten(["b0:t2:p1", "b0:t3:p1"]); TOR.fehler = kollision();
    const R = (await import("../../modules/notifications/repository.js")).notificationsRepository;
    const muet = vi.spyOn(R, "sende").mockImplementation(() => new Promise(() => {}));
    const t0 = Date.now();
    expect(await woche()).toBe(TOR.fehler);
    expect(Date.now() - t0).toBeLessThan(5000);                                   // la file rejoue le geste (~1,3 s) ; une cloche attendue ne rendrait JAMAIS la main
    muet.mockRestore();
    TAG = WOCHEN[(lfd++) % WOCHEN.length]; gehalten(["b0:t2:p1", "b0:t3:p1"]);
    const leve = vi.spyOn(R, "sende").mockImplementation(async () => { throw new Error("glocke_senden: 500"); });
    expect(await woche()).toBe(TOR.fehler); await ruhe();
    leve.mockRestore();
  });

  it("TÉMOIN des cartes : absente, \"\", \"aus\", \"ein\", true, \"AN\" → AUS ; \"an\" seul allume", () => {
    expect(GEHALTEN_WOCHE_GLOCKE_SCHALTER).toBe(CLE);
    for (const wert of [undefined, "", "aus", "ein", true, "AN"]) { karte(wert); expect([wert, gehaltenWocheGlockeAn()]).toEqual([wert, false]); }
    karte("an"); expect(gehaltenWocheGlockeAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("carte illisible"); }); expect(gehaltenWocheGlockeAn()).toBe(false);
  });
});
