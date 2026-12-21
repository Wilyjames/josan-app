// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, ordre de M6 4rfb) — KRAFTSTOFF-CHAT : LA PORTE
//  `chatZuruecknehmen` RELIT APRÈS ÉCRITURE ET REFUSE SI RIEN N'EST GARDÉ.
//
//  Mesuré cette nuit (kdyl) : pour un Mitarbeiter, la part « chats » de
//  state:fuelreq est en AJOUT SEUL au serveur (20261027035900 « nur_neu »,
//  20261027040100 « anhaengen ») : `app_state_eigen_schreiben_eintrag` répond
//  200 et laisse tomber la marque `zurueckgenommen` d'un message existant, sans
//  refus. La porte rendait pourtant le message marqué (« Nachricht
//  zurückgenommen » au toast) : elle mentait. Elle RELIT maintenant le magasin
//  et lève un refus nommé si la marque n'y est pas ; rien au Verlauf.
//  La relecture vit sous la clé du bouton (kraftstoff:chat_zuruecknehmen_knopf_1121) :
//  clé AUS, la porte n'a aucun appelant et reste celle d'aujourd'hui.
//  Monde : PGlite, TOUTES les migrations, RLS par compte, client réel.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  const { glockeKlient } = await import("../k4/_glocke-rest.js");
  const modul = m.supabaseModul();
  return { ...modul, createClient: (...a) => glockeKlient(modul.createClient(...a), m.G) };
});

// le Verlauf : l'acte est noté au passage, puis écrit comme d'habitude
const AKTE = (globalThis.__m8Akte = globalThis.__m8Akte || []);
vi.mock("../../lib/verlauf.js", async (original) => {
  const echt = await original();
  return { ...echt, logEreignis: (e) => { globalThis.__m8Akte.push(e && e.aktion); return echt.logEreignis(e); } };
});

const ALS = new AsyncLocalStorage();
const KONTEN = {
  K: { id: "00000000-0000-4000-8000-0000f3a00001", email: "kraftstoff@m8n.test", role: "disposition", drole: "kraftstoff" },
  A: { id: "00000000-0000-4000-8000-0000f3a00003", email: "ma@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-ma-1", maUuid: "00000000-0000-4000-8000-0000f3a0f001" },
};
const TX = "tx1";
const PORTE = "kraftstoff:chat_zuruecknehmen", KNOPF = "kraftstoff:chat_zuruecknehmen_knopf_1121";
let KARTE = { notifications: "tables", "notifications:kv": "aus", [PORTE]: "an", [KNOPF]: "an" };
let G;
const adapter = {};
const lsMaps = {};
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let lfd = 0;

/** Une SESSION neuve (graphe de modules rechargé : aucun mémo d'envoi) du compte `rolle`. */
async function sitzung(rolle) {
  const name = `s${++lfd}${rolle}`;
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    adapter[name] = win.__speicher;
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const BF = await import("../../data/backendFlag.js");
    const N = await import("../../modules/notifications/repository.js");
    const F = await import("../../modules/kraftstoff/repository.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    const Z = await import("../../modules/kraftstoff/chatZuruecknehmen.js");
    return { name, S, BF, R: N.notificationsRepository, F, Z };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);

async function weltAufbauen() {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const k of Object.values(KONTEN)) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [k.id, k.email]);
    if (k.maUuid) await G.db.query(`insert into public.mitarbeiter (id, source_key, name) values ($1, $2, 'Max Probe')`, [k.maUuid, k.maKv]);
    await G.db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, mitarbeiter_uuid) values ($1, $2, $3, $4, $5, $6)`,
      [k.id, k.email, k.role, k.drole, k.maKv || null, k.maUuid || null]);
  }
  // la carte de la prod pour la cloche (cartes 1121T0003Z) : la table fait foi, sans copie au magasin
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(KARTE)]);
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.K.id; }, set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost", origin: "http://bank" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => (ALS.getStore() && adapter[ALS.getStore()]) || win.__speicher,
    set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await Promise.race([G.schliessen().catch(() => {}), schlaf(3000)]); }, 20000);

const WELT = () => ({
  anfragen: [{ id: "a1", maId: KONTEN.A.maKv, name: "Max Probe", status: "genehmigt", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" }],
  transaktionen: [{ id: TX, anfrageId: "a1", betrag: 40, createdAt: "2026-11-20T08:00:00.000Z" }],
  belege: [], bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {},
});

const karte = async (k) => { KARTE = k; await G.reihe(() => G.db.query(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify(k)])); };
const AN = { notifications: "tables", "notifications:kv": "aus", [PORTE]: "an", [KNOPF]: "an" };
const OHNE_KNOPF = { notifications: "tables", "notifications:kv": "aus", [PORTE]: "an" };
/** Un monde propre : la transaction sans fil. */
async function neu() {
  const K = await sitzung("K");
  await im(K, () => K.S.sSet(K.F.FUELREQ_KEY, WELT()));
}
const VON = { A: "ma", K: "kraftstoff" }, NAME = { A: "Max Probe", K: "Kraftstoff-Bank" };
const schreiben = async (r, text) => { const D = await sitzung(r); return im(D, () => D.F.kraftstoffRepository.chatSenden({ transaktionId: TX, von: VON[r], name: NAME[r], text })); };
/** Le geste : la porte, dans une session NEUVE de son auteur. Rend { ok, msg } ou { ok:false, fehler }. */
const zuruecknehmen = async (r, id, grund = "Falsch gesendet") => {
  const D = await sitzung(r);
  return im(D, async () => {
    try { return { ok: true, msg: await D.F.kraftstoffRepository.chatZuruecknehmen({ id, von: VON[r], maId: r === "A" ? KONTEN.A.maKv : null, name: NAME[r], grund }) }; }
    catch (e) { return { ok: false, fehler: String((e && e.message) || e) }; }
  });
};
// le magasin, relu par le compte Dispo (il voit tout state:fuelreq) ; une lecture TOMBÉE (sGetStand le dit) est rejouée :
// juste après un geste, la première lecture d'une session neuve du banc peut tomber
const faden = async () => {
  for (let i = 0; i < 40; i++) {
    const K = await sitzung("K");
    const st = await im(K, () => K.S.sGetStand(K.F.FUELREQ_KEY, null));
    if (st && !st.gefallen && st.wert) return st.wert.chats || [];
    await schlaf(50);
  }
  throw new Error("banc : state:fuelreq illisible");
};
const RETRAITS = () => AKTE.filter((a) => a === "nachricht_zurueckgenommen").length;
const REFUS = "Zurücknehmen wurde nicht gespeichert – die Nachricht steht weiter im Faden";

describe("NUIT 21.11 · Kraftstoff-Chat — la porte chatZuruecknehmen relit et refuse si le serveur n'a rien gardé", () => {
  it("le décor : les deux clés sont « an » dans la session, la cloche lit la table", async () => {
    await karte(AN);
    const K = await sitzung("K");
    expect(await im(K, () => K.Z.chatZuruecknehmenAn())).toBe(true);
    expect(await im(K, () => K.Z.chatZuruecknehmenKnopfAn())).toBe(true);
  }, 120000);

  it("témoin — Kraftstoff-Manager : il retire SON message, la marque est au magasin, la porte rend le message marqué", async () => {
    await karte(AN); await neu();
    const vorher = RETRAITS();
    const m = await schreiben("K", "Bitte Beleg neu fotografieren.");
    const r = await zuruecknehmen("K", m.id);
    expect(r.ok).toBe(true);
    expect(RETRAITS()).toBe(vorher + 1);   // l'acte est au Verlauf
    expect(r.msg.zurueckgenommen.grund).toBe("Falsch gesendet");
    const f = await faden();
    expect(f).toHaveLength(1);
    expect(f[0].zurueckgenommen && f[0].zurueckgenommen.grund).toBe("Falsch gesendet");
    expect(f[0].text).toBe("Bitte Beleg neu fotografieren.");   // rien n'est effacé
  }, 120000);

  it("le serveur ne garde PAS la marque d'un Mitarbeiter (sa part « chats » est en ajout seul) — constat du monde", async () => {
    await karte(AN); await neu();
    const m = await schreiben("A", "Ich habe den falschen Beleg geschickt.");
    await zuruecknehmen("A", m.id);
    const f = await faden();
    expect(f).toHaveLength(1);
    expect(f[0].zurueckgenommen).toBeFalsy();
  }, 120000);

  it("Mitarbeiter : la porte REFUSE, en allemand, quand le magasin relu ne porte pas la marque", async () => {
    await karte(AN); await neu();
    const m = await schreiben("A", "Ich habe den falschen Beleg geschickt.");
    const r = await zuruecknehmen("A", m.id);
    expect(r.ok).toBe(false);
    expect(r.fehler).toBe(REFUS);
  }, 120000);

  it("Mitarbeiter : un DEUXIÈME essai est refusé aussi (sa file locale garde la marque refusée, la porte ne s'y fie pas)", async () => {
    await karte(AN); await neu();
    const m = await schreiben("A", "Ich habe den falschen Beleg geschickt.");
    const D = await sitzung("A");
    const r = await im(D, async () => {
      const aus = [];
      for (let i = 0; i < 2; i++) {
        try { await D.F.kraftstoffRepository.chatZuruecknehmen({ id: m.id, von: "ma", maId: KONTEN.A.maKv, name: "Max Probe", grund: "Falsch gesendet" }); aus.push("ok"); }
        catch (e) { aus.push(String(e.message)); }
      }
      return aus;
    });
    expect(r).toEqual([REFUS, REFUS]);
    expect((await faden())[0].zurueckgenommen).toBeFalsy();
  }, 120000);

  it("Mitarbeiter : après le refus, rien au Verlauf (« nachricht_zurueckgenommen » n'est pas écrit)", async () => {
    await karte(AN); await neu();
    const vorher = RETRAITS();
    const m = await schreiben("A", "Ich habe den falschen Beleg geschickt.");
    await zuruecknehmen("A", m.id);
    expect(RETRAITS()).toBe(vorher);
  }, 120000);

  it("le refus de la porte revient mot pour mot dans le toast du geste", async () => {
    await karte(AN); await neu();
    const m = await schreiben("A", "Ich habe den falschen Beleg geschickt.");
    const D = await sitzung("A");
    const toasts = [];
    await im(D, async () => {
      vi.doMock("../../lib/frage.js", () => ({ frage: async () => ({ ok: true, text: "Falsch gesendet" }) }));
      const { chatZuruecknehmenKlick } = await import("../../modules/kraftstoff/chatZuruecknehmenKlick.js");
      const ok = await chatZuruecknehmenKlick({ nachricht: m, von: "ma", name: "Max Probe", toast: (t, art) => toasts.push([t, art || null]),
        chatZuruecknehmen: (a) => D.F.kraftstoffRepository.chatZuruecknehmen({ ...a, maId: KONTEN.A.maKv }) });
      vi.doUnmock("../../lib/frage.js");
      expect(ok).toBe(false);
    });
    expect(toasts).toEqual([[REFUS, "err"]]);
  }, 120000);

  it("clé du bouton AUS : la porte est celle d'aujourd'hui (aucun appelant à l'écran) — pas de relecture, le Manager retire comme avant", async () => {
    await karte(OHNE_KNOPF); await neu();
    const K = await sitzung("K");
    expect(await im(K, () => K.Z.chatZuruecknehmenKnopfAn())).toBe(false);
    const m = await schreiben("K", "Bitte Beleg neu fotografieren.");
    const r = await zuruecknehmen("K", m.id);
    expect(r.ok).toBe(true);
    expect((await faden())[0].zurueckgenommen.grund).toBe("Falsch gesendet");
    await karte(AN);
  }, 120000);
});
