// ============================================================
//  M8.planung · nuit 21.11.2026 · lot n°200 — LE VERLAUF DIT LA RÉPONSE GARDÉE.
//
//  La 2e réponse hors ligne d'un Mitarbeiter (même onglet) lève « Kollision (veraltet): state:conf2 » à l'écriture
//  de `kv.antwort` (bestaetigung/repository.js) APRÈS avoir gardé la saisie en file. La ligne de Verlauf
//  « schicht_<status> » (spure, juste après sSet) n'était jamais écrite — ni au geste, ni au rejeu de la file
//  (ausstandSelbstErledigen ne renvoie que la VALEUR de state:conf2). La Disposition ne lisait que le refus de
//  la porte (« bestaetigung_verweigert », motif schreiben_fehlgeschlagen) pour une réponse qui arrivera.
//
//  Tranché : la ligne s'écrit AU GESTE (le rejeu ne connaît ni la personne, ni la Schicht, ni l'ancien statut),
//  sous la clé neuve `bestaetigung:gehalten_verlauf_1121` (AUS = aujourd'hui), même contenu que la ligne
//  d'une réponse écrite, plus `details.gehalten = true` (« noch nicht übertragen »).
//   · une ligne par geste (les essais rejoués du même geste n'en ajoutent pas) ;
//   · la réponse n'attend pas sa trace (porte muette), une trace qui lève ne change rien (porte qui lève) ;
//   · réponse non gardée (refus ordinaire) : pas de ligne de succès.
//  LIMITE (figée) : la ligne est écrite même si la saisie est garée au rejeu — comme la cloche du n°96.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const TOR = { fehler: null };
const FILE = { liste: [], eintrag: null };
const VERLAUF = { muet: false, leve: false };
vi.mock("../../lib/storage.js", async (orig) => { const S = await orig(); return { ...S,
  sSet: async (key, wert, ...r) => { if (key === "state:conf2" && TOR.fehler) throw TOR.fehler; return S.sSet(key, wert, ...r); },
  ausstehendeSchreibungen: () => FILE.liste, ausstandEintrag: (k) => (k === "state:conf2" ? FILE.eintrag : null) }; });
vi.mock("../../lib/verlauf.js", async (orig) => { const V = await orig(); return { ...V,
  logEreignis: (e) => { if (VERLAUF.muet && e && e.details && e.details.gehalten) return new Promise(() => {}); if (VERLAUF.leve && e && e.details && e.details.gehalten) throw new Error("Verlauf voll"); return V.logEreignis(e); } }; });

import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../lib/verlauf.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const CLE = "bestaetigung:gehalten_verlauf_1121";
const TAG = "07.12-13.12.26";
const MA = { name: "Erika Muster", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "M1" };
const SNAP = { d: "2026-12-10", u: "07:00-15:00", b: "ERFUNDEN-NORD", t: "", f: "200 HELFER" };
const SK = "b0:t3:p1";
const W = wKey(TAG, MA.name);
let lfd = 0;
const args = (status, grund = null, gesteTs = "2026-12-09T05:12:0" + (++lfd % 10) + "." + lfd + "Z") => ({ tag: TAG, name: MA.name, maId: MA.maId, schichtKey: SK, status, grund,
  snap: SNAP, quelle: "app", baustelle: "ERFUNDEN-NORD", ziel: { weekTag: TAG, bi: 0, tag: 3 }, gesteTs });
const kollision = () => Object.assign(new Error("Kollision (veraltet): state:conf2"), { kollision: true });
const TS = "2026-12-09T05:12:00.000Z";
const gehalten = (status) => {
  FILE.liste = [{ key: "state:conf2", ts: 1, grund: "kollision", wartetAufBestaetigung: false, nurImSpeicher: false }];
  FILE.eintrag = { grund: "kollision", teilVersuche: 0, server: null, alle: [],
    json: JSON.stringify({ [W]: { schichten: { "b0:t2:p1": { st: "bestaetigt", ts: "2026-12-09T05:10:00.000Z" }, [SK]: { st: status, ts: TS } } } }) };
};
const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [CLE]: wert }));
const ruhe = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); await new Promise((r) => { setTimeout(r, 15); }); };
const geste = async (a) => { setVerlaufAkteur(MA); try { await bestaetigungRepository.antwort(a); return null; } catch (e) { return e; } };
const zeilen = async (aktion) => (await verlaufListe("bestaetigung")).filter((x) => x.aktion === aktion);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false);
  TOR.fehler = null; FILE.liste = []; FILE.eintrag = null; VERLAUF.muet = false; VERLAUF.leve = false; karte(undefined);
});

describe("lot n°200 — la ligne de Verlauf « schicht_<status> » de la réponse GARDÉE", () => {
  it("clé AUS (aujourd'hui) : réponse gardée → AUCUNE ligne « schicht_abgelehnt » ; l'erreur est relevée telle quelle", async () => {
    gehalten("abgelehnt"); TOR.fehler = kollision();
    expect(await geste(args("abgelehnt", "krank"))).toBe(TOR.fehler); await ruhe();
    expect(await zeilen("schicht_abgelehnt")).toEqual([]);
  });

  it("clé « an » : réponse gardée → UNE ligne, même contenu que la réponse écrite, plus details.gehalten", async () => {
    karte("an");
    // la réponse ÉCRITE (en ligne) : la ligne de référence
    expect(await geste(args("abgelehnt", "krank"))).toBe(null); await ruhe();
    const [ecrite] = await zeilen("schicht_abgelehnt");
    for (const k of Object.keys(MEM)) delete MEM[k];
    gehalten("abgelehnt"); TOR.fehler = kollision();
    const a = args("abgelehnt", "krank");
    expect(await geste(a)).toBe(TOR.fehler);
    expect(await geste(a)).toBe(TOR.fehler);                                      // l'essai rejoué du MÊME geste
    await ruhe();
    const z = await zeilen("schicht_abgelehnt");
    expect(z).toHaveLength(1);
    const kern = (e) => ({ akteur: e.akteur, rolle: e.rolle, vorher: e.vorher, nachher: e.nachher, grund: e.grund, ref: e.ref, quelle: e.details && e.details.quelle, baustelle: e.details && e.details.baustelle });
    expect(kern(z[0])).toEqual(kern(ecrite));
    expect(kern(z[0])).toEqual({ akteur: MA.name, rolle: "mitarbeiter", vorher: "offen", nachher: "abgelehnt", grund: "krank", ref: { tag: TAG, schichtKey: SK, name: MA.name }, quelle: "app", baustelle: "ERFUNDEN-NORD" });
    expect(z[0].details.gehalten).toBe(true);
    expect(ecrite.details.gehalten).toBeUndefined();                              // la réponse écrite : inchangée
  });

  it("clé « an » : « bestätigt » gardé → « schicht_bestaetigt » ; un AUTRE geste → une seconde ligne", async () => {
    karte("an"); gehalten("bestaetigt"); TOR.fehler = kollision();
    await geste(args("bestaetigt")); await ruhe();
    await geste(args("bestaetigt")); await ruhe();
    expect((await zeilen("schicht_bestaetigt")).map((e) => e.details.gehalten)).toEqual([true, true]);
  });

  it("clé « an » : réponse NON gardée (la file ne la porte pas, ou refus du serveur) → aucune ligne de succès", async () => {
    karte("an"); TOR.fehler = kollision();                                         // Kollision sans saisie gardée
    await geste(args("abgelehnt", "krank")); await ruhe();
    TOR.fehler = new Error("Keine Berechtigung — das Mitarbeiterkonto ändert nur eigene Einträge"); gehalten("abgelehnt");
    await geste(args("abgelehnt", "krank")); await ruhe();
    expect(await zeilen("schicht_abgelehnt")).toEqual([]);
  });

  it("PORTE MUETTE / PORTE QUI LÈVE : la trace ne répond jamais, ou lève — le geste rend la main, l'erreur relevée est celle de la porte", async () => {
    karte("an"); gehalten("abgelehnt"); TOR.fehler = kollision(); VERLAUF.muet = true;
    const t0 = Date.now();
    expect(await geste(args("abgelehnt", "krank"))).toBe(TOR.fehler);
    expect(Date.now() - t0).toBeLessThan(5000);                                   // la file rejoue le geste (~1,3 s) ; une trace attendue ne rendrait JAMAIS la main
    VERLAUF.muet = false; VERLAUF.leve = true;
    expect(await geste(args("abgelehnt", "krank"))).toBe(TOR.fehler); await ruhe();
  });
});
