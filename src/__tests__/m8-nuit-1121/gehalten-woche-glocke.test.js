// ============================================================
//  M8.planung · nuit 21.11.2026 · suite du n°96 — « GANZE WOCHE BESTÄTIGEN » GARDÉE NE SONNE PAS CHEZ L'EINSATZPLANUNG.
//
//  bestaetigung/repository.js, façade `wocheBestaetigen` : la cloche « <Name>: bestätigt — Ganze Woche · <tag> »
//  (`zuweisungStatusNotif`, woche:true, id `zuweisung-status-woche:<maId>:<tag>`) vient APRÈS `kv.wocheBestaetigen`.
//  Hors ligne, 2e écriture du même onglet : « Kollision (veraltet): state:conf2 » lève, la saisie est GARDÉE dans la
//  file (toutes les Schichten du clic : `wocheGehalten`, n°97) et part au retour du réseau — mais la cloche ne part
//  jamais, et le rejeu de la file n'en émet aucune. Même famille que la réponse unitaire (n°96).
//  BANC ROUGE (rien de corrigé) : façade réelle, backend KV réel des cloches ; seules la porte du magasin (sSet de
//  state:conf2) et la file (lecture seule) sont tenues par le banc.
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

const DISPO = { art: "dispo", drole: "einsatzleiter", name: "Bank-Dispo" };
const TAG = "07.12-13.12.26";
const MA = { name: "Erika Muster", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "M1" };
const W = wKey(TAG, MA.name);
const snap = (d) => ({ d, u: "07:00-15:00", b: "ERFUNDEN-NORD", t: "", f: "200 HELFER" });
const FAELLIGE = [{ name: MA.name, schichtKey: "b0:t2:p1", snap: snap("2026-12-09"), maId: "M1" }, { name: MA.name, schichtKey: "b0:t3:p1", snap: snap("2026-12-10"), maId: "M1" }];
const args = () => ({ tag: TAG, name: MA.name, maId: "M1", faellige: FAELLIGE.map((f) => ({ ...f })) });
const kollision = () => Object.assign(new Error("Kollision (veraltet): state:conf2"), { kollision: true });
const ID = `zuweisung-status-woche:M1:${TAG}`;
/** La file garde la saisie « kollision » qui porte « bestätigt » pour les Schichten `keys`. */
const gehalten = (keys) => {
  FILE.liste = [{ key: "state:conf2", ts: 1, grund: "kollision", wartetAufBestaetigung: false, nurImSpeicher: false }];
  FILE.eintrag = { grund: "kollision", teilVersuche: 0, server: null, alle: [],
    json: JSON.stringify({ [W]: { schichten: Object.fromEntries(keys.map((k) => [k, { st: "bestaetigt", ts: "2026-12-09T05:12:00.000Z" }])) } }) };
};
const ruhe = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); await new Promise((r) => { setTimeout(r, 8); }); };
const glocken = async () => (await _kvBackend.list(DISPO)).filter((n) => n.typ === "zuweisung_status").map((n) => n.id);
const woche = async () => { setVerlaufAkteur(MA); try { await bestaetigungRepository.wocheBestaetigen(args()); return null; } catch (e) { return e; } };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  TOR.fehler = null; FILE.liste = []; FILE.eintrag = null;
});

describe("« Ganze Woche bestätigen » GARDÉE — la cloche vers l'Einsatzplanung", () => {
  it("TÉMOIN — EN LIGNE : la semaine écrite sonne (une cloche, id de semaine)", async () => {
    expect(await woche()).toBe(null); await ruhe();
    expect(await glocken()).toEqual([ID]);
  });

  it("ROUGE — semaine GARDÉE (toutes les Schichten du clic dans la saisie en file) : l'erreur est relevée telle quelle, et la cloche de semaine part", async () => {
    gehalten(["b0:t2:p1", "b0:t3:p1"]); TOR.fehler = kollision();
    expect(await woche()).toBe(TOR.fehler); await ruhe();
    expect(await glocken()).toEqual([ID]);                                         // AUJOURD'HUI : [] — la semaine gardée n'est sonnée à personne
  });

  it("TÉMOIN — semaine NON gardée (une Schicht du clic manque à la saisie, ou refus du serveur) : pas de cloche", async () => {
    gehalten(["b0:t2:p1"]); TOR.fehler = kollision();
    expect(await woche()).toBe(TOR.fehler); await ruhe();
    TOR.fehler = Object.assign(new Error("Keine Berechtigung"), { status: 403 }); gehalten(["b0:t2:p1", "b0:t3:p1"]);
    expect(await woche()).toBe(TOR.fehler); await ruhe();
    expect(await glocken()).toEqual([]);
  });
});
