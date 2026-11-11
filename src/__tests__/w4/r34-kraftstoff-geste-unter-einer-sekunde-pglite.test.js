// ============================================================
//  R3.4 · KRAFTSTOFF ZU LANGSAM — LE GESTE COMPLET, AU MAGASIN RÉEL.
//
//  supabase.js + storage.js + kraftstoffRepository réels contre la porte
//  PostgREST jouée dans PGlite (toutes migrations), avec un aller-retour
//  simulé de 120 ms par requête (`G.latenz`, conditions du Staging) :
//   ① MA « ⛽ Anfrage senden » : UNE écriture de state:fuelreq ; l'écran est
//     quitté (`geschrieben`) AVANT la cloche et en moins d'une seconde ;
//   ② kraftstoff « Annehmen & senden » → « Ja, freigeben » : idem, et le
//     rejeu de la file qui tombe pendant n'ajoute AUCUNE écriture ;
//   ③ 409 (quelqu'un écrit entre la lecture et l'écriture) : relire une
//     fois, rejouer une fois — 2 écritures, la seconde passe, rien n'est
//     perdu (l'entrée de l'autre ET celle du geste sont au serveur) ;
//   ④ 409 qui persiste : pas de boucle — 2 essais, puis le refus est dit ;
//     l'écran n'a rien confirmé.
//
//  LOT B (11.11.2026) : pour state:fuelreq, base connue, le client appelle
//  D'ABORD app_state_eigen_schreiben_eintrag (lib/kvEigenEintrag.js) ; ce monde
//  n'a AUCUN interrupteur (eigen_eintrag AUS, eigen_zeile AUS — exigé en ①) :
//  la porte neuve y EST l'ancienne. Le banc compte TOUT appel non lecteur qui
//  porte la clé — aucun n'est ignoré : les deux portes du GESTE sous un seul
//  nom (« teil »), et le rappel du lot 1 (app_state_eigen_schreiben_zeile,
//  10.11.2026) sous le sien. Ce rappel suit le PREMIER refus (PT409 sans hint)
//  et, interrupteur AUS, répond le même refus puis se tait 10 minutes
//  (lib/kvEigenZeile.js) : ③ et ④ l'exigent UNE fois, jamais deux, et jamais
//  une écriture de plus. Exigences inchangées : 1 écriture réussie par geste,
//  ✓ avant la cloche, < 1 s, une relecture et un rejeu au plus, pas de boucle.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "./_pglite-rest.js";
import { istLeseRpc } from "../../lib/leseAufrufe.js";

vi.mock("@supabase/supabase-js", async () => (await import("./_pglite-rest.js")).supabaseModul());

const MA = "00000000-0000-4000-8000-0000034f1001";
const KS = "00000000-0000-4000-8000-0000034f1002";
const KEY = "state:fuelreq";
const LATENZ = 120;
const ZIEL_MS = 1000;
const roh = async (text, p) => (await G.db.query(text, p)).rows;
const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 5)); };
const admin = async (text, p) => { const l = G.latenz; G.latenz = 0; await ruhe(); G.latenz = l; await G.db.exec("reset role"); return (await G.db.query(text, p)).rows; };
const zeile = async () => { const r = await admin("select value, version from public.app_state where key = $1", [KEY]); return { wert: JSON.parse(r[0].value), v: Number(r[0].version) }; };
const FUEL = { anfragen: [], transaktionen: [], belege: [], chats: [], konten: {}, bewegungen: [], lohnabzuege: [], rueckzahlungen: [] };
// les écritures de la clé, telles que le réseau les voit : tout appel qui porte la clé et ne lit pas
const schreibungen = (liste = G.protokoll) => liste.filter((p) => p.key === KEY && (p.rpc ? !istLeseRpc(p.rpc) : p.tabelle === "app_state" && p.op !== "select"));
// LOT B : les deux portes du GESTE en part comptent sous un seul nom ; tout autre appel (le rappel …_zeile) garde le sien
const TEIL_TUEREN = ["app_state_eigen_schreiben", "app_state_eigen_schreiben_eintrag"];
const ruf = (p) => (TEIL_TUEREN.includes(p.rpc) ? "teil" : p.rpc || p.op);
const RAPPEL = "app_state_eigen_schreiben_zeile";
const marke = (name) => G.protokoll.push({ marke: name });
const vorGlocke = () => {
  const q = G.protokoll.findIndex((p) => p.marke === "quittiert");
  const g = G.protokoll.findIndex((p) => p.rpc === "glocke_senden" || (p.key && /notif/.test(p.key) && p.op !== "select"));
  return { q, g };
};
const ANFRAGE = { name: "Anna Muster", maId: "ma-1", besonderheit: true, motiv: "werkstatt", besonderheitGrund: "Werkstatt",
  startAdresse: "Hauptstraße 1, 10115 Berlin", zielAdresse: "Werkstattweg 2, 10117 Berlin", hinRueck: true,
  umwege: [], baustellen: [], betragVorschlag: 31.5 };

let S, K, Z;
/** Le geste comme l'écran le joue : il attend la promesse, mais confirme à `geschrieben`. */
async function geste(fn) {
  const t0 = Date.now();
  let quittiertNach = null, rueckgabe = null, fehler = null;
  await fn({ geschrieben: () => { if (quittiertNach == null) { quittiertNach = Date.now() - t0; marke("quittiert"); } } })
    .then((r) => { rueckgabe = r; }, (e) => { fehler = e; });
  const gesamt = Date.now() - t0;
  await ruhe();
  if (globalThis.process.env.R34_MESSUNG) globalThis.process.stdout.write(`[r34] quittiert ${quittiertNach} ms · gesamt ${gesamt} ms\n`);
  return { quittiertNach, gesamt, rueckgabe, fehler };
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1')");
  await roh("insert into auth.users (id, email) values ($1, 'ma@r34g.test'), ($2, 'ks@r34g.test')", [MA, KS]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@r34g.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'ks@r34g.test', 'dispo', 'kraftstoff')", [KS]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 299)", [KEY, JSON.stringify(FUEL)]);
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  Z = await import("../../lib/kvEigenZeile.js");
  K = (await import("../../modules/kraftstoff/repository.js")).kraftstoffRepository;
}, 300000);
afterAll(async () => { G.latenz = 0; vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("R3.4 · Kraftstoff — du clic à la confirmation, au magasin réel (120 ms par aller-retour)", () => {
  it("① MA « Anfrage senden » : 1 écriture, ✓ avant la cloche, < 1 s", async () => {
    G.sub = MA;
    expect((await admin("select public.app_state_eigen_eintrag_an($1) as eintrag, public.app_state_eigen_zeile_an($1) as zeile", [KEY]))[0],
      "ce monde : toutes migrations, aucun interrupteur — la porte par entrée EST l'ancienne").toEqual({ eintrag: false, zeile: false });
    G.latenz = LATENZ;
    G.protokoll.length = 0;
    const r = await geste((opt) => K.einreichen({ ...ANFRAGE, clientRequestId: "r34-ma-1" }, opt));
    G.latenz = 0;
    expect(r.fehler, r.fehler && r.fehler.message).toBe(null);
    expect(schreibungen().map((p) => `${ruf(p)}:${p.status}`), JSON.stringify(G.protokoll)).toEqual(["teil:200"]);
    const { q, g } = vorGlocke();
    expect(q, "l'écran confirme").toBeGreaterThanOrEqual(0);
    expect(g, "la cloche part (après) " + JSON.stringify(G.protokoll)).toBeGreaterThan(q);
    expect(r.quittiertNach, `quittiert nach ${r.quittiertNach} ms (gesamt ${r.gesamt} ms)`).toBeLessThan(ZIEL_MS);
    expect(r.quittiertNach).toBeLessThan(r.gesamt);
    const z = await zeile();
    expect(z.wert.anfragen.map((a) => [a.clientRequestId, a.status])).toEqual([["r34-ma-1", "eingereicht"]]);
  });

  it("② kraftstoff « Ja, freigeben » : 1 écriture même si le rejeu tombe pendant, ✓ avant la cloche, < 1 s", async () => {
    G.sub = KS;
    S._resetFuerTests && S._resetFuerTests();
    await K.leitstand();
    const id = (await zeile()).wert.anfragen[0].id;
    G.latenz = LATENZ;
    G.protokoll.length = 0;
    let rejeu = null;
    const r = await geste(async (opt) => {
      const p = K.annehmen({ anfrageId: id, betragFreigegeben: 30, notiz: "Werkstatt bestätigt", bearbeiter: "KS",
        rolle: "kraftstoff" }, opt);
      // le minuteur de 10 s de la file tombe pendant l'écriture
      for (let i = 0; i < 400 && !rejeu; i++) {
        if (S.ausstehendeSchreibungen().some((x) => x.key === KEY)) rejeu = S.ausstandSenden();
        else await new Promise((res) => setTimeout(res, 2));
      }
      const x = await p; await rejeu; return x;
    });
    G.latenz = 0;
    expect(rejeu, "le rejeu est bien tombé pendant le geste").not.toBe(null);
    expect(r.fehler, r.fehler && r.fehler.message).toBe(null);
    expect(schreibungen().map((p) => `${p.op}:${p.status}:${p.zeilen}`), JSON.stringify(G.protokoll)).toEqual(["update:200:1"]);
    const { q, g } = vorGlocke();
    expect(g).toBeGreaterThan(q);
    expect(q).toBeGreaterThanOrEqual(0);
    expect(r.quittiertNach, `quittiert nach ${r.quittiertNach} ms (gesamt ${r.gesamt} ms)`).toBeLessThan(ZIEL_MS);
    const z = await zeile();
    expect(z.wert.anfragen[0].status).toBe("angenommen");
    expect(z.wert.transaktionen).toHaveLength(1);
  });

  it("②b MA « Beleg senden » : 1 écriture de state:fuelreq avant le ✓, ✓ avant la cloche, < 1 s", async () => {
    G.sub = MA;
    S._resetFuerTests && S._resetFuerTests();
    await K.uebersicht("ma-1");
    const tx = (await zeile()).wert.transaktionen[0];
    G.latenz = LATENZ;
    G.protokoll.length = 0;
    const r = await geste((opt) => K.belegEinreichen({ maId: "ma-1", transaktionId: tx.id, dateiId: "beleg-r34-datei", belegBetrag: 29.9,
      clientRequestId: "beleg-r34", geschrieben: opt.geschrieben }));   // comme le hook : la façade passe ses arguments tels quels
    G.latenz = 0;
    expect(r.fehler, r.fehler && r.fehler.message).toBe(null);
    const q = G.protokoll.findIndex((p) => p.marke === "quittiert");
    const vorQ = schreibungen(G.protokoll.slice(0, q));
    expect(vorQ.map((p) => `${ruf(p)}:${p.status}`), JSON.stringify(G.protokoll)).toEqual(["teil:200"]);
    const nachQ = G.protokoll.slice(q + 1);
    expect(nachQ.some((p) => p.rpc === "glocke_senden" || (p.key && /notif/.test(p.key) && p.op !== "select")), "la cloche suit le ✓").toBe(true);
    expect(G.protokoll.slice(0, q).some((p) => p.rpc === "glocke_senden" || p.rpc === "glocke_zurueckziehen"), "aucune cloche avant le ✓").toBe(false);
    expect(r.quittiertNach, `quittiert nach ${r.quittiertNach} ms (gesamt ${r.gesamt} ms)`).toBeLessThan(ZIEL_MS);
    expect((await zeile()).wert.belege[0].belegBetrag).toBe(29.9);
  });

  it("③ 409 : relire une fois, rejouer une fois — l'entrée de l'autre et celle du geste restent", async () => {
    G.sub = MA;
    S._resetFuerTests && S._resetFuerTests();
    await S.sGet(KEY, null);
    const echt = window.storage.set;
    let einmal = true;
    window.storage.set = async (...a) => {
      if (einmal && a[0] === KEY) {
        einmal = false;
        const { wert } = await zeile();
        await admin("update public.app_state set value = $1, version = version + 1 where key = $2",
          [JSON.stringify({ ...wert, anfragen: [...wert.anfragen, { id: "fremd", maId: "ma-1", name: "Anna Muster", status: "eingereicht" }] }), KEY]);
      }
      return echt.apply(window.storage, a);
    };
    Z._eigenZeileVergessen();   // le rappel du lot 1 n'est pas en pause : la séquence ne dépend pas de l'ordre des tests
    G.protokoll.length = 0;
    const r = await geste((opt) => K.einreichen({ ...ANFRAGE, clientRequestId: "r34-ma-409" }, opt));
    window.storage.set = echt;
    expect(r.fehler, r.fehler && r.fehler.message).toBe(null);
    // le geste : refusé, relu UNE fois, rejoué UNE fois ; entre les deux, le rappel du lot 1, refusé lui aussi (rien d'écrit)
    expect(schreibungen().map((p) => `${ruf(p)}:${p.status}`), JSON.stringify(G.protokoll)).toEqual(["teil:400", `${RAPPEL}:400`, "teil:200"]);
    expect(r.quittiertNach).not.toBe(null);
    const ids = (await zeile()).wert.anfragen.map((a) => a.clientRequestId || a.id);
    expect(ids).toContain("fremd");
    expect(ids).toContain("r34-ma-409");
    expect(G.protokoll.filter((p) => p.marke === "quittiert")).toHaveLength(1);
  });

  it("④ 409 qui persiste : 2 essais, pas de boucle, le refus est dit et rien n'est confirmé", async () => {
    G.sub = MA;
    S._resetFuerTests && S._resetFuerTests();
    await S.sGet(KEY, null);
    const echt = window.storage.set;
    window.storage.set = async (...a) => {
      if (a[0] === KEY) await admin("update public.app_state set version = version + 1 where key = $1", [KEY]);
      return echt.apply(window.storage, a);
    };
    Z._eigenZeileVergessen();
    const vor = (await zeile()).wert;
    G.protokoll.length = 0;
    const r = await geste((opt) => K.einreichen({ ...ANFRAGE, clientRequestId: "r34-ma-immer-409" }, opt));
    window.storage.set = echt;
    expect(r.fehler && r.fehler.kollision, "le refus remonte à l'écran").toBe(true);
    // 2 essais du geste, pas un de plus ; le rappel du lot 1 UNE fois (après le premier refus), puis il se tait
    expect(schreibungen().map((p) => `${ruf(p)}:${p.status}`), JSON.stringify(G.protokoll)).toEqual(["teil:400", `${RAPPEL}:400`, "teil:400"]);
    expect((await zeile()).wert, "aucun des trois appels n'a écrit").toEqual(vor);
    expect(r.quittiertNach, "rien n'est confirmé").toBe(null);
    expect(G.protokoll.some((p) => p.rpc === "glocke_senden"), "aucune cloche pour une demande refusée").toBe(false);
    expect((await zeile()).wert.anfragen.map((a) => a.clientRequestId)).not.toContain("r34-ma-immer-409");
  });
});
