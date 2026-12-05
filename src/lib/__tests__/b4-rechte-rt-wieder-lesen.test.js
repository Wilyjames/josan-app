// ============================================================
//  M10-B4 · 04.12.2026 — CIRCUIT RECHTE : LE CANAL « rechte_rt » DIT SON
//  REFUS, ET (CLÉ AUS) RELIT LES DROITS À SON RETOUR.
//
//  Transmis par B5 (B/echtzeit-nav.md ligne 3), décision de la propriétaire
//  relayée par M10 le 04.12 :
//   (a) DÉFAUT — `rtKanalAuf` (lib/rechte.js) appelait `.subscribe()` NU : un
//       refus (CHANNEL_ERROR / TIMED_OUT) ne s'inscrivait nulle part, ni au
//       registre `kanalZustand`, ni à la console (famille n°342, que le banc
//       n342 garde pour les trois autres chemins). Correction nue : le canal
//       passe par `kanalStatusLeser("rechte_rt")`, et sa fermeture voulue
//       (rtKanalZu) est marquée `kanalAbsichtlichSchliessen`.
//   (b) COMPORTEMENT NEUF — un droit changé pendant le trou n'était relu
//       qu'au rechargement. Sous la clé `rechte:rt_wieder_lesen_1204` = « an »
//       (AUS par défaut), le retour à SUBSCRIBED après un trou relit la table
//       (même chemin que l'événement temps réel, débounce compris). AUS :
//       aucune lecture de plus, comme avant.
//  Aucun droit ne change ; roles.js, AuthGate.jsx et les gardes serveur ne
//  sont pas touchés. Client Supabase doublé, données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

function faux({ session = null } = {}) {
  const etat = { session, appels: [], auth: null, kanaele: [], entfernt: [] };
  const kette = (t) => { const api = { select: () => api, order: () => api, range: () => api, in: () => api,
    then: (res, rej) => { etat.appels.push(t); return Promise.resolve({ data: [{ rolle: "administrator", permission: "x.y", recht: "x.y" }], error: null }).then(res, rej); } }; return api; };
  etat.supabase = {
    from: (t) => kette(t),
    auth: {
      onAuthStateChange: (cb) => { etat.auth = cb; return { data: { subscription: {} } }; },
      getSession: async () => ({ data: { session: etat.session } }),
    },
    channel: (name) => {
      const k = { name, status: null,
        on() { return this; },
        subscribe(cb) { this.status = typeof cb === "function" ? cb : null; return this; } };
      etat.kanaele.push(k);
      return k;
    },
    removeChannel: (k) => { etat.entfernt.push(k); return Promise.resolve("ok"); },
  };
  return etat;
}
const ruhe = async (n = 12) => { for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0)); };
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const S = { user: { id: "u-b4-rt" } };
const lesungen = (f) => f.appels.filter((t) => t === "role_permissions").length;
const melde = (f, st) => { const k = f.kanaele[f.kanaele.length - 1]; if (k && k.status) k.status(st); };

let R, K, KS;
beforeEach(async () => {
  vi.resetModules();
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  K = await import("../schalterKarte.js");
  KS = await import("../kanalstatus.js");
  R = await import("../rechte.js");
  KS.kanalRegisterLeeren();
});
afterEach(() => { K.schalterLeserSetzen(null); vi.restoreAllMocks(); });

async function gestartet({ karte = {} } = {}) {
  K.schalterLeserSetzen(() => karte);
  const f = faux({ session: S });
  R.starteRechte(f.supabase, { entprellen: 5 });
  await ruhe();
  return f;
}

describe("(b) clé rechte:rt_wieder_lesen_1204 : relecture au retour du canal", () => {
  it("AUS (absente) : trou puis retour → aucune lecture de plus (comme avant)", async () => {
    const f = await gestartet();
    melde(f, "SUBSCRIBED");
    const vorher = lesungen(f);
    melde(f, "CHANNEL_ERROR"); melde(f, "SUBSCRIBED");
    await warte(30); await ruhe();
    expect(lesungen(f)).toBe(vorher);
  });
  it("« aus » ou toute autre valeur que « an » : pareil", async () => {
    const f = await gestartet({ karte: { "rechte:rt_wieder_lesen_1204": "ein" } });
    melde(f, "SUBSCRIBED");
    const vorher = lesungen(f);
    melde(f, "TIMED_OUT"); melde(f, "SUBSCRIBED");
    await warte(30); await ruhe();
    expect(lesungen(f)).toBe(vorher);
  });
  it("AN : trou (CHANNEL_ERROR) puis retour (SUBSCRIBED) → UNE relecture de role_permissions (une lecture entière)", async () => {
    const f = await gestartet({ karte: { "rechte:rt_wieder_lesen_1204": "an" } });
    const eineLesung = lesungen(f);   // la lecture du démarrage : rechteLaden lit ses pages par deux
    expect(eineLesung, "témoin : la lecture du démarrage a eu lieu").toBeGreaterThan(0);
    melde(f, "SUBSCRIBED");
    const vorher = lesungen(f);
    melde(f, "CHANNEL_ERROR"); melde(f, "CLOSED"); melde(f, "SUBSCRIBED");
    await warte(30); await ruhe();
    expect(lesungen(f) - vorher, "un droit changé pendant le trou n'est jamais relu").toBe(eineLesung);
  });
  it("AN : le premier abonnement n'est pas un retour → aucune lecture de plus", async () => {
    const f = await gestartet({ karte: { "rechte:rt_wieder_lesen_1204": "an" } });
    const vorher = lesungen(f);
    melde(f, "SUBSCRIBED");
    await warte(30); await ruhe();
    expect(lesungen(f)).toBe(vorher);
  });
});
