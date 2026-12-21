// ============================================================
//  NUIT 21.11.2026 (M8.projektierung) — LES CLOCHES « WIRTSCHAFTLICHKEIT » S'ÉTEIGNENT AVEC LEUR FAIT.
//  « Rentabilität » pose, au premier geste, les alarmes en cloches à id fixe
//  `stat-alarm:<profil>:<typ>:<baustelle>` (statistiker, chefin). Rien ne les retirait : la
//  décision ouverte, le coût affecté, l'Erlös gesichert — l'alarme quittait l'écran, la cloche
//  restait et affirmait un fait périmé (règle de la maison §11.1 ; n°266 : l'émetteur retire).
//  Le retrait vit derrière `statistik:alarm_glocken_raeumen_1121`, AUS par défaut.
//  GARDES : rien tant qu'une lecture manque ; rien tant que le lot bouge encore (données qui
//  arrivent) ; rien au-delà de 12 alarmes (le lot est tronqué : le soll est inconnu) ;
//  `lohn_vorlaeufig` n'est JAMAIS retiré dans ce lot (paie : OUI de M3 attendu) ;
//  le retrait part en tâche de fond (le geste n'attend pas). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import * as AG from "../alarmGlocken.js";

const SCHALTER = "statistik:alarm_glocken_raeumen_1121";
const T0 = new Date("2026-11-20T10:00:00+01:00").getTime();
const flush = () => new Promise((r) => setTimeout(r, 0));
const spaeter = (s) => vi.setSystemTime(new Date(Date.now() + s * 1000));
const repo = (raeumeAuf = async () => ({ entfernt: 0, ids: [] })) => {
  const lots = [], weg = [];
  return { lots, weg, sendeAlle: async (l) => { lots.push(l); return l; }, raeumeAuf: (a) => { weg.push(a); return raeumeAuf(a); } };
};
const glocke = (typ, b, drole = "statistiker") => ({ id: `stat-alarm:${drole}:${typ}:${b}`, an: "dispo:" + drole, typ: "statistik_" + typ,
  prioritaet: "wichtig", titel: "Wirtschaftlichkeit: " + b, text: `[2026-11] ${b}`, ziel: { view: "rentab" } });
/** Ce que l'effet du Cockpit fait, dans son ordre : lire, tronquer à 12, mettre de côté. */
const tour = (alarme, r, ...lesungen) => AG.alarmGlockenVormerken(AG.alarmLotWennGelesen(alarme, ...lesungen).slice(0, 12), r);
const GELESEN = [[], {}];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(T0) });
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  AG._alarmGlockenVergessen();
  _readFromFuerBank({ [SCHALTER]: "an" });
});
afterEach(() => { vi.useRealTimers(); _readFromFuerBank({}); });

describe("NUIT-1121 · les cloches « Wirtschaftlichkeit » s'éteignent avec leur fait", () => {
  it("① une alarme réglée : sa cloche part au geste suivant, les autres restent au soll", async () => {
    const r = repo(), a = glocke("rot_ohne_entscheidung", "b1"), b = glocke("erloes_offen", "b2");
    tour([a, b], r, ...GELESEN); AG.alarmGlockenGeste(); await flush();
    expect(r.lots).toHaveLength(1);
    tour([b], r, ...GELESEN); spaeter(11); AG.alarmGlockenGeste(); await flush();
    expect(r.weg).toHaveLength(1);
    expect(r.weg[0].praefix).toBe("stat-alarm:");
    expect(r.weg[0].sollIds).toEqual([b.id]);
    AG.alarmGlockenGeste(); await flush();
    expect(r.weg).toHaveLength(1);   // le même soll ne se balaie pas deux fois
  });

  it("② plus aucune alarme : le lot LU et vide balaie tout (le cas que le dépôt ne voyait jamais)", async () => {
    const r = repo();
    tour([glocke("nicht_zugeordnet", "-")], r, ...GELESEN); AG.alarmGlockenGeste(); await flush();
    tour([], r, ...GELESEN); spaeter(11); AG.alarmGlockenGeste(); await flush();
    expect(r.weg.map((w) => w.sollIds)).toEqual([[]]);
  });

  it("③ une lecture manque (décisions ou règles pas encore lues) : AUCUN retrait, même après l'attente", async () => {
    const r = repo();
    tour([glocke("rot_ohne_entscheidung", "b1")], r, undefined, {}); spaeter(60); AG.alarmGlockenGeste(); await flush();
    tour([], r, [], undefined); spaeter(60); AG.alarmGlockenGeste(); await flush();
    expect(r.weg).toEqual([]);
  });

  it("④ lignes pas encore chargées : le Cockpit ne monte qu'après la lecture, et un lot qui bouge encore ne retire rien — aucune cloche re-sonnée", async () => {
    const SB = readFileSync(new URL("../components/StatistikBereich.jsx", import.meta.url), "utf8");
    expect(SB.indexOf("if (st.laedt) return (")).toBeGreaterThan(0);
    expect(SB.indexOf("if (st.laedt) return (")).toBeLessThan(SB.indexOf("<WirtschaftCockpit ctx={ctx} />"));
    const r = repo(), a = glocke("rot_ohne_entscheidung", "b1");
    tour([], r, ...GELESEN);                      // premier calcul : les coûts ne sont pas encore là
    spaeter(8); AG.alarmGlockenGeste(); await flush();
    tour([a], r, ...GELESEN);                     // les données arrivent : l'alarme (déjà en cloche) est toujours vraie
    spaeter(4); AG.alarmGlockenGeste(); await flush();
    expect(r.weg).toEqual([]);                    // 12 s après le premier calcul, mais 4 s seulement de lot stable
    spaeter(11); AG.alarmGlockenGeste(); await flush();
    expect(r.weg.map((w) => w.sollIds)).toEqual([[a.id]]);   // stable : le balai garde `a`
  });

  it("⑤ plus de 12 alarmes : le lot est tronqué, le soll est inconnu — aucun retrait", async () => {
    const r = repo(), viele = Array.from({ length: 13 }, (_, i) => glocke("erloes_offen", "b" + i));
    tour(viele, r, ...GELESEN); spaeter(60); AG.alarmGlockenGeste(); await flush();
    expect(r.lots).toHaveLength(1);
    expect(r.weg).toEqual([]);
  });

  it("⑥ PORTE MUETTE / PORTE QUI LÈVE : le geste n'attend pas le retrait, et la pose part quand même", async () => {
    const haengt = repo(() => new Promise(() => {}));
    tour([glocke("erloes_offen", "b1")], haengt, ...GELESEN); spaeter(11);
    expect(AG.alarmGlockenGeste()).toBe(1);       // retour synchrone : la pose est partie, le retrait ne se fait pas attendre
    await flush();
    expect(haengt.lots).toHaveLength(1); expect(haengt.weg).toHaveLength(1);
    AG._alarmGlockenVergessen();
    const wirft = repo(async () => { throw new Error("kein Netz"); });
    tour([glocke("erloes_offen", "b1")], wirft, ...GELESEN); spaeter(11);
    expect(() => AG.alarmGlockenGeste()).not.toThrow();
    await flush(); await flush();
    expect(wirft.lots).toHaveLength(1); expect(wirft.weg).toHaveLength(1);
  });

  it("⑦ `lohn_vorlaeufig` n'est pas dans le balai ; joué sur le dépôt : « rot » s'en va, « Lohn vorläufig » reste", async () => {
    expect(AG.ALARM_RAEUM_TYPEN).not.toContain("statistik_lohn_vorlaeufig");
    expect([...AG.ALARM_RAEUM_TYPEN].sort()).toEqual(["statistik_daten_unvollstaendig", "statistik_erloes_offen", "statistik_nicht_zugeordnet",
      "statistik_prognose_rot", "statistik_rot_ohne_entscheidung", "statistik_stunden_ohne_ln"]);
    const rot = glocke("rot_ohne_entscheidung", "b1"), lohn = glocke("lohn_vorlaeufig", "b1");
    tour([rot, lohn], notificationsRepository, ...GELESEN); AG.alarmGlockenGeste(); await flush(); await flush();
    const ids = async () => (await notificationsRepository.list({ art: "dispo", drole: "statistiker" })).map((n) => n.id);
    expect(await ids()).toEqual(expect.arrayContaining([rot.id, lohn.id]));
    tour([], notificationsRepository, ...GELESEN); spaeter(11); AG.alarmGlockenGeste();
    for (let i = 0; i < 5; i++) await flush();
    expect(await ids()).not.toContain(rot.id);
    expect(await ids()).toContain(lohn.id);
  });

  it("⑧ TÉMOIN AUS : clé éteinte = aujourd'hui — la pose part, aucun retrait n'est tenté", async () => {
    _readFromFuerBank({});
    const r = repo(), a = glocke("rot_ohne_entscheidung", "b1");
    expect(tour([a], r, ...GELESEN)).toBe(1); expect(AG.alarmGlockenGeste()).toBe(1); await flush();
    expect(tour([], r, ...GELESEN)).toBe(0); spaeter(60); expect(AG.alarmGlockenGeste()).toBe(0); await flush();
    expect(r.lots).toEqual([[a]]);
    expect(r.weg).toEqual([]);
  });
});
