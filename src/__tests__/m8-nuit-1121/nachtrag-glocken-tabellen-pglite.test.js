// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, pour le lot n°12) — LES CLOCHES D'UN NACHTRAG S'ÉTEIGNENT AVEC LEUR FAIT,
//  SUR LE CHEMIN TABLES (celui de la prod).
//
//  Le banc voisin (projekte/__tests__/nuit1121-nachtrag-glocken-enden.test.js) joue le mode démo. La production tient
//  les cloches dans la table (read_from.notifications = "tables", "notifications:kv" = "aus") : une ligne PAR compte
//  du rôle destinataire (dispo:chefin, dispo:statistiker, dispo:lnb, dispo:projektmanager). Ce banc prouve que le
//  retrait (`zurueckziehenAlle`, parti de la VRAIE SESSION du rôle qui fait le pas : la GF qui tranche, puis la
//  session qui facture par `nachtragAbrechnen`) pose `zurueckgezogen_am` sur les lignes de CE Nachtrag chez les autres comptes — et rien
//  d'autre ; et qu'avec la clé éteinte (absente, "", "aus", "ein", true, "AN") la porte n'est pas appelée.
//  PGlite, TOUTES les migrations, RLS par compte, client réel. BANC SEUL, aucune ligne d'app. DONNÉES INVENTÉES.
//  Modèle : m8-nuit-1121/dok-angefordert-erledigt-tabellen-pglite.test.js (lot n°29).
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

const ALS = new AsyncLocalStorage();
const KONTEN = {
  P: { id: "00000000-0000-4000-8000-0000d1a00001", email: "pm@m8n.test", role: "disposition", drole: "projektmanager" },
  G: { id: "00000000-0000-4000-8000-0000d1a00002", email: "gf@m8n.test", role: "disposition", drole: "chefin" },
  S: { id: "00000000-0000-4000-8000-0000d1a00003", email: "st@m8n.test", role: "disposition", drole: "statistiker" },
  L: { id: "00000000-0000-4000-8000-0000d1a00004", email: "ln@m8n.test", role: "disposition", drole: "lnb" },
};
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
    const P = await import("../../modules/projekte/repository.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, P: P.projekteRepository, EIN: P.NACHTRAG_EINGEREICHT_EMPFAENGER, ABR: P.NACHTRAG_ABRECHENBAR_EMPFAENGER };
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
    if (k.maUuid) await G.db.query(`insert into public.mitarbeiter (id, source_key, name) values ($1, $2, $3)`, [k.maUuid, k.maKv, k.name]);
    await G.db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, mitarbeiter_uuid) values ($1, $2, $3, $4, $5, $6)`,
      [k.id, k.email, k.role, k.drole, k.maKv || null, k.maUuid || null]);
  }
  // la carte de la prod pour la cloche (cartes 1121T0003Z) : la table fait foi, sans copie au magasin
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus" })]);
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.P.id; }, set: () => {} });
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

// le décor s'écrit en SERVICE (sans session)
const alsDienst = (text, params) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return G.db.query(text, params); });

const SCHALTER = "projekte:nachtrag_glocken_1121";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...mehr })]);
const KONTO_VON = Object.fromEntries(Object.values(KONTEN).map((k) => [k.drole, k.id]));
/** Toutes les lignes « nt-* » de la table, vivantes ou retirées. */
const zeilen = async () => (await alsDienst(`select empfaenger_id, quelle_id, zurueckgezogen_am from public.notifications where quelle_id like 'nt-%' order by quelle_id, empfaenger_id`)).rows;
const lebend = async () => (await zeilen()).filter((z) => z.zurueckgezogen_am == null).map((z) => `${z.quelle_id}@${z.empfaenger_id}`).sort();
const ein = (id) => ["chefin", "statistiker"].map((d) => `nt-ein:${d}:${id}@${KONTO_VON[d]}`);
const abr = (id) => ["lnb", "projektmanager"].map((d) => `nt-abr:${d}:${id}@${KONTO_VON[d]}`);
const ent = (id) => [`nt-ent:${id}@${KONTO_VON.projektmanager}`];
const bis = async (fn, ms = 8000) => { const ende = Date.now() + ms; for (;;) { if (await fn()) return true; if (Date.now() > ende) return false; await schlaf(50); } };
let nLfd = 0;
/** Le Projektmanager (sa session) saisit un Nachtrag et le porte jusqu'à « eingereicht ». */
async function eingereicht() {
  const D = await sitzung("P");
  return im(D, async () => {
    const n = await D.P.nachtragErfassen({ projektId: "P-N12", betreff: `Mehrstunden Banc ${++nLfd}`, betrag: 500 }, "PM Banc");
    await D.P.nachtragStatus(n.id, "pruefung", "PM Banc", "");
    await D.P.nachtragStatus(n.id, "eingereicht", "PM Banc", "");
    await schlaf(300);
    return n.id;
  });
}
/** Un pas fait par la session du rôle `rolle`. */
async function schritt(rolle, id, status, notiz, opts) {
  const D = await sitzung(rolle);
  return im(D, async () => { const n = await D.P.nachtragStatus(id, status, rolle + " Banc", notiz, opts); return n && n.status; });
}
/** La facture par le geste de l'écran « Nachträge abrechenbar » (`nachtragAbrechnen`, porte `ln`). Jouée depuis la
 *  session du Projektmanager : dans ce monde PGlite (profils sans matrice de prod), le compte LN ne lit pas
 *  state:nachtraege (« Nachtrag nicht gefunden ») — constat transmis à part, hors de ce banc. */
async function abrechnen(rolle, id, rechnungNr) {
  const D = await sitzung(rolle);
  return im(D, async () => { const n = await D.P.nachtragAbrechnen(id, rechnungNr, rolle + " Banc"); return n && n.status; });
}

describe("NUIT 21.11 · lot n°12, chemin TABLES — les cloches d'un Nachtrag s'éteignent avec leur fait", () => {
  it("clé « an » : la GF tranche (genehmigt) → « eingereicht » retiré chez GF et Statistiker ; « abrechenbar » et la décision vivantes ; un AUTRE Nachtrag garde ses cloches ; puis la facture (nachtragAbrechnen, session du Projektmanager) → « abrechenbar » retiré chez LN et PM", async () => {
    await alsDienst("delete from public.notifications where quelle_id like 'nt-%'");
    await karte({ [SCHALTER]: "an" });
    const a = await eingereicht(), b = await eingereicht();
    const gestellt = await lebend();
    expect(gestellt, "« eingereicht » chez la GF et le Statistiker, pour les deux Nachträge").toEqual([...ein(a), ...ein(b)].sort());
    expect(await schritt("G", a, "genehmigt", "Kunde einverstanden", { istGf: true })).toBe("genehmigt");
    expect(await bis(async () => !(await lebend()).some((z) => ein(a).includes(z))), "« eingereicht » de A retiré (RLS depuis la session GF)").toBe(true);
    const nachG = await lebend();
    for (const z of ein(b)) expect(nachG, "B (autre Nachtrag) : " + z).toContain(z);
    for (const z of [...abr(a), ...ent(a)]) expect(nachG, "nouvelle cloche vivante : " + z).toContain(z);
    expect(await abrechnen("P", a, "RE-N12-1")).toBe("abgerechnet");
    expect(await bis(async () => !(await lebend()).some((z) => abr(a).includes(z))), "« abrechenbar » de A retiré chez LN et PM (RLS depuis la session qui facture)").toBe(true);
    const nachL = await lebend();
    for (const z of [...ent(a), ...ein(b)]) expect(nachL, "reste vivante : " + z).toContain(z);
    const alle = Object.fromEntries((await zeilen()).map((z) => [`${z.quelle_id}@${z.empfaenger_id}`, z.zurueckgezogen_am]));
    for (const z of [...ein(a), ...abr(a)]) expect(alle[z], "zurueckgezogen_am posé : " + z).toBeTruthy();
  }, 240000);

  it("clé « an » : le pas N'ATTEND PAS la porte des cloches (porte muette → la main est rendue)", async () => {
    await karte({ [SCHALTER]: "an" });
    const a = await eingereicht();
    const D = await sitzung("G");
    const r = await im(D, async () => {
      let frei = null;
      const tuer = vi.spyOn(D.R, "zurueckziehenAlle").mockImplementation(() => new Promise((ok) => { frei = ok; }));
      const aus = await Promise.race([
        D.P.nachtragStatus(a, "genehmigt", "G Banc", "ok", { istGf: true }).then((n) => n.status),
        new Promise((ok) => setTimeout(() => ok("HAENGT"), 5000)),
      ]);
      const gerufen = tuer.mock.calls.map((x) => [...x[0]].sort()); if (frei) frei({ entfernt: 0 }); await schlaf(100); tuer.mockRestore();
      return { aus, gerufen };
    });
    expect(r.aus).toBe("genehmigt");
    expect(r.gerufen).toEqual([[`nt-ein:chefin:${a}`, `nt-ein:statistiker:${a}`]]);
  }, 240000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : la GF tranche, « eingereicht » reste VIVANT chez GF et Statistiker, la porte n'est pas appelée — l'app d'hier`, async () => {
      await karte(wert === undefined ? {} : { [SCHALTER]: wert });
      const a = await eingereicht();
      const D = await sitzung("G");
      const r = await im(D, async () => {
        const an = D.BF.schalterAn(SCHALTER) === true;
        const tuer = vi.spyOn(D.R, "zurueckziehenAlle");
        const status = (await D.P.nachtragStatus(a, "genehmigt", "G Banc", "ok", { istGf: true })).status;
        await schlaf(500);
        const rufe = tuer.mock.calls.length; tuer.mockRestore();
        return { an, status, rufe };
      });
      expect(r.an).toBe(false);
      expect(r.status).toBe("genehmigt");
      expect(r.rufe).toBe(0);
      const l = await lebend();
      for (const z of ein(a)) expect(l, z).toContain(z);
    }, 240000);
});
