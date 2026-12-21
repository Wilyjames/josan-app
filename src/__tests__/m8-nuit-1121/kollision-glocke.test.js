// ============================================================
//  M8.planung · nuit 21.11.2026 · lot n°96 — LA RÉPONSE GARDÉE SONNE CHEZ L'EINSATZPLANUNG.
//
//  La 2e réponse hors ligne d'un Mitarbeiter (même onglet) lève « Kollision (veraltet): state:conf2 » à
//  `kv.antwort` (bestaetigung/repository.js, façade `antwort`) APRÈS avoir gardé la saisie en file (grund
//  « kollision »). La cloche `zuweisungStatusNotif` (« <Name> hat bestätigt / abgesagt ») venait après cette
//  ligne : elle ne partait JAMAIS, et le rejeu de la file n'émet aucune cloche. Un REFUS gardé n'était sonné
//  à personne.
//
//  Ce banc joue la VRAIE façade et le backend KV réel des cloches (`_kvBackend`) ; seule la porte du magasin
//  (sSet de state:conf2) et la file (lecture seule) sont tenues par le banc, telles que lib/storage.js les rend
//  dans le tunnel. Le monde réel (tunnel, chemin TABLES, retour du réseau) : kollision-glocke-tabellen-pglite.
//   · réponse GARDÉE → UNE cloche, celle du fabricant de la réponse en ligne (même id, même adresse, même
//     texte), plus l'instant de la réponse (seit) ; l'erreur est relevée TELLE QUELLE ;
//   · pas de cloche si la réponse n'est PAS gardée ; pas de jumeau si le geste est répété ;
//   · le geste n'attend pas la cloche (porte muette, porte qui lève).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const TOR = { fehler: null };                       // ce que la porte du magasin lève pour state:conf2 (null : elle écrit)
const FILE = { liste: [], eintrag: null };          // la file, telle que lib/storage.js la rend
vi.mock("../../lib/storage.js", async (orig) => { const S = await orig(); return { ...S,
  sSet: async (key, wert, ...r) => { if (key === "state:conf2" && TOR.fehler) { TOR.geschrieben = wert; throw TOR.fehler; } return S.sSet(key, wert, ...r); },
  ausstehendeSchreibungen: () => FILE.liste, ausstandEintrag: (k) => (k === "state:conf2" ? FILE.eintrag : null) }; });

import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { _kvBackend, _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { zuweisungStatusNotif } from "../../modules/notifications/ereignisse.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const DISPO = { art: "dispo", drole: "einsatzleiter", name: "Bank-Dispo" };
const TAG = "07.12-13.12.26";
const MA = { name: "Erika Muster", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "M1" };
const SNAP = { d: "2026-12-10", u: "07:00-15:00", b: "ERFUNDEN-NORD", t: "", f: "200 HELFER" };
const SK = "b0:t3:p1";
const W = wKey(TAG, MA.name);
const args = (status, grund = null, sk = SK) => ({ tag: TAG, name: MA.name, maId: MA.maId, schichtKey: sk, status, grund,
  snap: SNAP, quelle: "app", baustelle: "ERFUNDEN-NORD", ziel: { weekTag: TAG, bi: 0, tag: 3 } });
const kollision = () => Object.assign(new Error("Kollision (veraltet): state:conf2"), { kollision: true });
const TS = "2026-12-09T05:12:00.000Z";
/** La file garde la saisie « kollision » qui porte la réponse `status` à la Schicht SK. */
const gehalten = (status, mehr = {}, eintragMehr = {}) => {
  FILE.liste = [{ key: "state:conf2", ts: 1, grund: "kollision", wartetAufBestaetigung: false, nurImSpeicher: false, ...mehr }];
  FILE.eintrag = { grund: "kollision", teilVersuche: 0, server: null, alle: [], ...eintragMehr,
    json: JSON.stringify({ [W]: { schichten: { "b0:t2:p1": { st: "bestaetigt", ts: "2026-12-09T05:10:00.000Z" }, [SK]: { st: status, ts: TS } } } }) };
};
const ruhe = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); await new Promise((r) => { setTimeout(r, 8); }); };
const glocken = async () => (await _kvBackend.list(DISPO)).filter((n) => n.typ === "zuweisung_status");
const allesLesen = async () => { for (const n of await glocken()) await _kvBackend.markGelesen(DISPO, n.id); };
/** Le geste par la vraie façade ; rend l'erreur levée (ou null). */
const geste = async (a) => { setVerlaufAkteur(MA); try { await bestaetigungRepository.antwort(a); return null; } catch (e) { return e; } };
const kern = (n) => ({ id: n.id, an: n.an, typ: n.typ, prioritaet: n.prioritaet, titel: n.titel, text: n.text, ziel: n.ziel });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  TOR.fehler = null; FILE.liste = []; FILE.eintrag = null; vi.restoreAllMocks();
});

describe("lot n°96 — la réponse GARDÉE (Kollision veraltet, saisie en file) sonne chez l'Einsatzplanung", () => {
  it("un REFUS gardé : l'erreur est relevée telle quelle, et la cloche « hat abgesagt » part — celle du fabricant, même id", async () => {
    gehalten("abgelehnt"); TOR.fehler = kollision();
    const f = await geste(args("abgelehnt", "krank")); await ruhe();
    expect(f).toBe(TOR.fehler);                                                   // l'écran garde son chemin du n°72
    const g = await glocken();
    expect(g).toHaveLength(1);
    const soll = zuweisungStatusNotif({ name: MA.name, maId: "M1", status: "abgelehnt", baustelle: "ERFUNDEN-NORD", tag: TAG, datum: "Do 10.12.26", schichtKey: SK, grund: "krank", ziel: { weekTag: TAG, bi: 0, tag: 3 } });
    expect(kern(g[0])).toEqual(kern(soll));
    expect(g[0].id).toBe(`zuweisung-status:M1:${TAG}:${SK}:abgelehnt`);
    expect(g[0].text).toBe("ERFUNDEN-NORD · Do 10.12.26 — Erika Muster hat abgesagt (krank).");
    expect(g[0].seit).toBe(TS);                                                   // l'instant de la réponse gardée
    expect(g[0].gelesen_am || null).toBeNull();
  });

  it("« bestätigt » et « noch unsicher » gardés sonnent aussi, chacun sous son id", async () => {
    gehalten("bestaetigt"); TOR.fehler = kollision();
    expect(await geste(args("bestaetigt"))).toBe(TOR.fehler); await ruhe();
    gehalten("pendeln"); TOR.fehler = kollision();
    expect(await geste(args("pendeln"))).toBe(TOR.fehler); await ruhe();
    expect((await glocken()).map((n) => n.id).sort()).toEqual([`zuweisung-status:M1:${TAG}:${SK}:bestaetigt`, `zuweisung-status:M1:${TAG}:${SK}:pendeln`]);
  });

  it("même cloche qu'EN LIGNE : la réponse gardée et la réponse écrite donnent le même avis (seit en plus)", async () => {
    gehalten("abgelehnt"); TOR.fehler = kollision();
    await geste(args("abgelehnt", "krank")); await ruhe();
    const gardee = kern((await glocken())[0]);
    for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo(); TOR.fehler = null; FILE.liste = []; FILE.eintrag = null;
    expect(await geste(args("abgelehnt", "krank"))).toBeNull(); await ruhe();
    const g = await glocken();
    expect(g).toHaveLength(1);
    expect(kern(g[0])).toEqual(gardee);
  });

  it("pas de JUMEAU : le geste répété (3e essai), puis la même réponse redonnée en ligne → une seule ligne par réponse", async () => {
    gehalten("abgelehnt"); TOR.fehler = kollision();
    await geste(args("abgelehnt", "krank")); await ruhe();
    await geste(args("abgelehnt", "krank")); await ruhe();                        // la carte est repassée « offen » (clé du n°72 AUS) : il appuie de nouveau
    expect(await glocken()).toHaveLength(1);
    TOR.fehler = null; FILE.liste = []; FILE.eintrag = null;                      // le réseau est revenu, il relit et redonne la même réponse
    expect(await geste(args("abgelehnt", "krank"))).toBeNull(); await ruhe();
    expect(await glocken()).toHaveLength(1);
  });

  it("le même refus gardé une 2e fois, après lecture par la Disposition : la cloche repart NON LUE (seit), une seule ligne", async () => {
    gehalten("abgelehnt"); TOR.fehler = kollision();
    await geste(args("abgelehnt", "krank")); await ruhe(); await allesLesen();
    expect((await glocken()).filter((n) => !n.gelesen_am)).toHaveLength(0);
    gehalten("abgelehnt"); FILE.eintrag.json = FILE.eintrag.json.replace(TS, "2026-12-09T06:40:00.000Z");
    await geste(args("abgelehnt", "krank")); await ruhe();
    const g = await glocken();
    expect(g).toHaveLength(1);
    expect(g[0].gelesen_am || null).toBeNull();
  });

  it("TÉMOINS — pas de cloche si la réponse n'est PAS gardée", async () => {
    const faelle = {
      "Kollision sans saisie en file": () => { TOR.fehler = kollision(); },
      "Kollision, la file porte un AUTRE statut pour cette Schicht": () => { gehalten("bestaetigt"); TOR.fehler = kollision(); },
      "Kollision, saisie GARÉE (attend une décision)": () => { gehalten("abgelehnt", { wartetAufBestaetigung: true, geparkt: { ursache: "regel" } }); TOR.fehler = kollision(); },
      "Kollision, saisie en file « netz »": () => { gehalten("abgelehnt", { grund: "netz" }, { grund: "netz" }); TOR.fehler = kollision(); },
      "Kollision, saisie « verweigert »": () => { gehalten("abgelehnt", { grund: "verweigert" }, { grund: "verweigert" }); TOR.fehler = kollision(); },
      "refus 403 du serveur, même avec une saisie gardée": () => { gehalten("abgelehnt"); TOR.fehler = Object.assign(new Error("Keine Berechtigung — fremder Eintrag wird nicht verändert"), { status: 403 }); },
      "erreur inconnue, même avec une saisie gardée": () => { gehalten("abgelehnt"); TOR.fehler = new Error("Failed to fetch"); },
      "file illisible": () => { gehalten("abgelehnt"); FILE.eintrag.json = "{"; TOR.fehler = kollision(); },
    };
    for (const [titel, stellen] of Object.entries(faelle)) {
      FILE.liste = []; FILE.eintrag = null; stellen();
      const f = await geste(args("abgelehnt", "krank")); await ruhe();
      expect([titel, f]).toEqual([titel, TOR.fehler]);
      expect([titel, (await glocken()).length]).toEqual([titel, 0]);
    }
  });

  it("TÉMOIN — refus du MÉTIER avant le magasin (refus sans motif, Schicht d'un autre) : pas de cloche, même avec une saisie gardée", async () => {
    gehalten("abgelehnt"); TOR.fehler = kollision();
    const ohneGrund = await geste(args("abgelehnt", null)); await ruhe();
    expect(ohneGrund && ohneGrund.kollision).not.toBe(true);
    const fremd = await geste({ ...args("abgelehnt", "krank"), name: "Bernd Fremd", maId: "M2" }); await ruhe();
    expect(String(fremd && fremd.message)).toMatch(/^Nur die eigene Schicht/);
    expect(await glocken()).toHaveLength(0);
  });

  it("TÉMOIN — la réponse ÉCRITE (pas de Kollision) sonne UNE fois, sans champ de plus : le chemin d'aujourd'hui", async () => {
    const gesendet = []; const echt = notificationsRepository.sende.bind(notificationsRepository);
    vi.spyOn(notificationsRepository, "sende").mockImplementation((n) => { gesendet.push(n); return echt(n); });
    expect(await geste(args("abgelehnt", "krank"))).toBeNull(); await ruhe();
    expect(gesendet.filter((n) => n.typ === "zuweisung_status")).toHaveLength(1);
    expect(await glocken()).toHaveLength(1);
  });

  it("UNE émission par geste : la file sérielle rejoue le geste après la Kollision, la cloche ne part qu'une fois ; le geste suivant émet de nouveau", async () => {
    const gesendet = []; const echt = notificationsRepository.sende.bind(notificationsRepository);
    vi.spyOn(notificationsRepository, "sende").mockImplementation((n) => { gesendet.push(n); return echt(n); });
    let versuche = 0; const k = kollision(); Object.defineProperty(TOR, "fehler", { configurable: true, get: () => { versuche++; return k; } });
    try {
      gehalten("abgelehnt");
      await geste(args("abgelehnt", "krank")); await ruhe();
      const n1 = versuche;
      expect(gesendet.filter((n) => n.typ === "zuweisung_status")).toHaveLength(1);
      await geste(args("abgelehnt", "krank")); await ruhe();
      expect(gesendet.filter((n) => n.typ === "zuweisung_status")).toHaveLength(2);
      expect(n1).toBeGreaterThan(0);
    } finally { Object.defineProperty(TOR, "fehler", { configurable: true, writable: true, value: null }); }
  });

  it("le geste N'ATTEND PAS la cloche — porte muette : l'erreur revient tout de suite", async () => {
    let gerufen = 0;
    vi.spyOn(notificationsRepository, "sende").mockImplementation(() => { gerufen++; return new Promise(() => {}); });
    gehalten("abgelehnt"); TOR.fehler = kollision();
    const f = await Promise.race([geste(args("abgelehnt", "krank")), new Promise((r) => { setTimeout(() => r("HÄNGT"), 6000); })]);   // la file sérielle rejoue le geste après une Kollision (~1,3 s) : la borne est large, la cloche ne rend JAMAIS
    expect(f).toBe(TOR.fehler);
    await ruhe();
    expect(gerufen).toBe(1);                                                      // la cloche est bien partie, en tâche de fond — UNE fois pour le geste, malgré les essais rejoués
  });

  it("le geste N'ATTEND PAS la cloche — porte qui lève : c'est la Kollision qui revient, pas l'erreur de la cloche", async () => {
    const lose = []; const merke = (e) => lose.push(e); process.on("unhandledRejection", merke);
    try {
      for (const tuer of [() => { throw new Error("Glocke kaputt (synchron)"); }, () => Promise.reject(new Error("glocke_senden: 500"))]) {
        vi.spyOn(notificationsRepository, "sende").mockImplementation(tuer);
        gehalten("abgelehnt"); TOR.fehler = kollision();
        expect(await geste(args("abgelehnt", "krank"))).toBe(TOR.fehler);
        await ruhe();
      }
      await new Promise((r) => { setTimeout(r, 30); });
      expect(lose).toEqual([]);                                                   // aucune promesse rejetée laissée sans maître
    } finally { process.off("unhandledRejection", merke); }
  });
});
