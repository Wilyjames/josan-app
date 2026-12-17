// ============================================================
//  V9a (17.12.2026) — les Zugänge par la porte admin-accounts sortie de la fenêtre (lib/adminTuer.js).
//   ① clé AUS : les gestes de V6.reprise, inchangés (plafond 1, raison KONTO_DEMO) ; Passwort reste à 1 dans les deux cas
//   ② clé AN : aktiv et Rollen à 4 (paires inverses), einladen et löschen à 3 ; le corps envoyé = celui de KontoView
//   ③ gardes : pas soi-même, garder master/chefin pour soi, compte inconnu → rien ne s'écrit ; cloches de retrait
//   ④ Vorführmodus : le monde simulé, mêmes refus (409 konto_besteht)
//  Client mocké, données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const { R } = vi.hoisted(() => ({ R: { glocken: [] } }));
vi.mock("../../../modules/notifications/repository.js", async (orig) => ({ ...(await orig()),
  notificationsRepository: { sende: async (n) => { R.glocken.push(n); return {}; } } }));
import { gesteVon, gesteDeckel, gesteGrenzeText, _bancGestenLeeren } from "../gesten.js";
import { wirkungKarteSetzen, _bancLaufLeeren } from "../lauf.js";
import { registrieren } from "../wirkung/plan.js";
import { GRUENDE } from "../wirkung/planReprise.js";
import { ADMIN_TUER_SCHALTER, _adminClientSetzen, _demoZuruecksetzen } from "../../adminTuer.js";

const ICH = "chefin@beispiel.test";
let rufe = [];
const client = (antwort = {}) => ({
  functions: { invoke: async (name, { body }) => { rufe.push([name, body]); return { data: { ok: true, ...antwort }, error: null }; } },
  auth: { getSession: async () => ({ data: { session: { user: { email: ICH } } } }) },
});
const ID = { aktiv: "pl.app.zugangEntziehen.zugangAktivUmschalten", rollen: "pl.app.zugangVergeben.rollenSpeichern",
  einladen: "pl.app.zugangVergeben.zugangEinladen", loeschen: "pl.app.zugangEntziehen.zugangLoeschen", pw: "pl.app.zugangVergeben.passwortZuruecksetzen" };
function laden(an) { const keys = an ? [ADMIN_TUER_SCHALTER] : []; wirkungKarteSetzen((k) => keys.includes(k)); _bancGestenLeeren(); registrieren(); }
async function lauf(id, ctx) { const x = gesteVon(id); const e = x.entwurf(ctx); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
beforeEach(() => { rufe = []; R.glocken = []; _adminClientSetzen(client()); _demoZuruecksetzen(); try { sessionStorage.removeItem("josan_demo"); } catch { /* hors navigateur */ } });
afterEach(() => { vi.unstubAllGlobals(); wirkungKarteSetzen(null); _bancLaufLeeren(); _bancGestenLeeren(); _adminClientSetzen(null); });

describe("V9a · ① clé AUS", () => {
  it("les quatre gestes restent ceux de V6.reprise ; Passwort à 1", () => {
    laden(false);
    for (const k of ["aktiv", "rollen", "einladen", "loeschen"]) {
      const g = gesteVon(ID[k]); expect(g.ausfuehren, k).toBeFalsy(); expect(gesteDeckel(g, {})).toBe(1);
      expect(gesteGrenzeText(g)).toBe(`${GRUENDE.KONTO_DEMO}: höchstens Stufe 1`);
    }
    expect(gesteDeckel(gesteVon(ID.pw), {})).toBe(1);
  });
});

describe("V9a · ② clé AN", () => {
  beforeEach(() => laden(true));
  it("plafonds 4/4/3/3 ; Passwort reste à 1", () => {
    expect([ID.aktiv, ID.rollen, ID.einladen, ID.loeschen, ID.pw].map((id) => gesteDeckel(gesteVon(id), {}))).toEqual([4, 4, 3, 3, 1]);
    expect(gesteVon(ID.einladen).rueckgaengig).toBeFalsy(); expect(gesteVon(ID.loeschen).rueckgaengig).toBeFalsy();
  });
  it("aktiv ↔ inverse ; la cloche part au retrait seulement", async () => {
    const r = await lauf(ID.aktiv, { userId: "u7", email: "el@beispiel.test", name: "Einsatzleitung", aktiv: "nein" });
    expect(rufe.at(-1)).toEqual(["admin-accounts", { action: "setActive", userId: "u7", aktiv: false }]);
    expect(R.glocken).toHaveLength(1); expect(R.glocken[0].text).toMatch(/deaktiviert/); expect(R.glocken[0].an).toMatch(/u7/);
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(rufe.at(-1)[1]).toEqual({ action: "setActive", userId: "u7", aktiv: true }); expect(R.glocken).toHaveLength(1);
  });
  it("Rollen ↔ rôles d'avant ; vorher_droles part avec l'écriture ; cloche du profil retiré", async () => {
    const r = await lauf(ID.rollen, { userId: "u7", email: "el@beispiel.test", droles: "teamleiter", vorher: "teamleiter, einsatzleiter" });
    expect(rufe.at(-1)[1]).toEqual({ action: "setDroles", userId: "u7", droles: ["teamleiter"], vorher_droles: ["teamleiter", "einsatzleiter"] });
    expect(R.glocken.length).toBe(1); expect(R.glocken[0].text).toMatch(/Einsatzleitung/);
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(rufe.at(-1)[1]).toEqual({ action: "setDroles", userId: "u7", droles: ["teamleiter", "einsatzleiter"], vorher_droles: ["teamleiter"] });
  });
  it("einladen et löschen : le corps de KontoView", async () => {
    await lauf(ID.einladen, { email: "neu@beispiel.test", drole: "disponent" });
    expect(rufe.at(-1)[1]).toMatchObject({ action: "invite", email: "neu@beispiel.test", role: "disposition", drole: "disponent" });
    await lauf(ID.loeschen, { userId: "u8", email: "alt@beispiel.test" }); expect(rufe.at(-1)[1]).toEqual({ action: "delete", userId: "u8" });
    expect(R.glocken.at(-1).text).toMatch(/gelöscht/);
  });
});

describe("V9a · ③ gardes", () => {
  beforeEach(() => laden(true));
  it("pas soi-même ; garder master/chefin ; compte inconnu → rien ne part", async () => {
    await expect(lauf(ID.aktiv, { userId: "u1", email: ICH, aktiv: "nein" })).rejects.toThrow(/eigenen Zugang/);
    await expect(lauf(ID.loeschen, { userId: "u1", email: ICH })).rejects.toThrow(/eigenen Zugang/);
    await expect(lauf(ID.rollen, { userId: "u1", email: ICH, droles: "teamleiter", vorher: "chefin" })).rejects.toThrow(/behalten/);
    await expect(lauf(ID.rollen, { userId: "u7", email: "x@beispiel.test", droles: "" })).rejects.toThrow(/Mindestens/);
    _adminClientSetzen({ ...client(), auth: { getSession: async () => ({ data: { session: null } }) } });
    await expect(lauf(ID.aktiv, { userId: "u7", email: "el@beispiel.test", aktiv: "nein" })).rejects.toThrow(/unbekannt/);
    expect(rufe).toEqual([]);
  });
  it("une erreur du serveur remonte, et aucune cloche ne part", async () => {
    _adminClientSetzen({ ...client(), functions: { invoke: async () => ({ data: { error: "veraltet" }, error: null }) } });
    await expect(lauf(ID.aktiv, { userId: "u7", email: "el@beispiel.test", aktiv: "nein" })).rejects.toThrow(/veraltet/);
    expect(R.glocken).toEqual([]);
  });
});

describe("V9a · ④ Vorführmodus", () => {
  it("le monde simulé : rien ne part au serveur ; un second compte à la même adresse est refusé (409)", async () => {
    const speicher = new Map([["josan_demo", "1"]]);
    vi.stubGlobal("sessionStorage", { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)), removeItem: (k) => speicher.delete(k) });
    laden(true);
    await lauf(ID.einladen, { email: "neu@beispiel.test", drole: "disponent" });
    await expect(lauf(ID.einladen, { email: "neu@beispiel.test", drole: "disponent" })).rejects.toMatchObject({ status: 409, grund: "konto_besteht" });
    await expect(lauf(ID.loeschen, { userId: "dk-master", email: "master@josan.local" })).rejects.toThrow(/eigenen Zugang/);
    expect(rufe).toEqual([]);
    vi.unstubAllGlobals();
  });
});
