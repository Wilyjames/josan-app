// ============================================================
//  LA CHAINE PUSH, COTE APPLICATION : LA CARTE QUI NE MENT PLUS, ET LE
//  MIROIR QUI NE REPOUSSE PAS.
//
//  24.09.2026, decision de Proprietaire (« Construire la chaine »). Deux etages.
//
//  UNIT (push.js, le repository remplace par un faux qui retient chaque appel,
//  le navigateur simule : service worker, PushManager, Notification) :
//   ① « aktiv » exige les quatre faits : cle servie, navigateur abonne AVEC
//     cette cle, serveur qui reconnait cet appareil pour ce compte, chaine de
//     ce monde prete. Un abonnement du navigateur seul ne suffit plus (c etait
//     le mensonge mesure le 24.09 : en backend « kv », rien n etait inscrit) ;
//   ② l appareil deja abonne se fait reconnaitre au chargement, sans geste,
//     SAUF s il a ete confie a un autre compte ; une cle VAPID renouvelee ou
//     un abonnement refuse par le service push se reabonnent seuls ;
//   ③ desactiver retire la ligne serveur AVANT le navigateur ; le depart
//     voulu libere l appareil et ne jette jamais.
//
//  KETTE (le vrai repository, backend kv, storage en memoire, seul le client
//  Supabase est un faux) :
//   ④ une reemission identique ne part pas au miroir ; un avis neuf ou change,
//     adresse a un salarie ou a un compte, oui ; une adresse Disposition,
//     jamais ; sans cle VAPID dans le build ou sans chaine installee, rien ;
//   ⑤ un retrait reel part a notify (« zurueckziehen »), un retrait a vide non.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({
  appels: [],
  kette: { bereit: true, eingerichtet: true },
  antworten: [],
  loeschenWirft: false,
  session: "11111111-1111-4111-8111-111111111111",
  invoke: [],
  rpc: [],
}));

vi.mock("../../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: faux.session ? { user: { id: faux.session } } : null } }) },
    functions: { invoke: async (nom, { body }) => { faux.invoke.push({ nom, body }); return { data: { ok: true }, error: null }; } },
    rpc: async (nom, args) => {
      faux.rpc.push({ nom, args });
      if (nom === "push_kette_bereit") return { data: faux.kette, error: null };
      return { data: null, error: null };
    },
  },
}));

// ------------------------------------------------------------------
//  Le navigateur simule.
// ------------------------------------------------------------------
const CLE = "B" + "A".repeat(86);
const AUTRE_CLE = "B" + "Q".repeat(86);
const octets = (b64) => { const s = (b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"); return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer; };
let compteur = 0;
function abonnement(cle = CLE) {
  compteur++;
  const endpoint = "https://fcm.googleapis.com/fcm/send/banc-" + compteur;
  const sub = {
    endpoint,
    options: { applicationServerKey: octets(cle) },
    desabonne: false,
    toJSON: () => ({ endpoint, keys: { p256dh: "p" + compteur, auth: "a" + compteur } }),
    unsubscribe: async () => { sub.desabonne = true; nav.sub = null; return true; },
  };
  return sub;
}
const nav = { sub: null, erlaubnis: "granted", subscribe: 0 };
const pushManager = {
  getSubscription: async () => nav.sub,
  subscribe: async () => { nav.subscribe++; nav.sub = abonnement(CLE); return nav.sub; },
};
const MEM = {};
function navigateurPoser() {
  vi.stubGlobal("window", { PushManager: function PushManager() {}, Notification: {} });
  vi.stubGlobal("navigator", { serviceWorker: { getRegistration: async () => ({ pushManager }) }, userAgent: "banc" });
  vi.stubGlobal("Notification", { get permission() { return nav.erlaubnis; }, requestPermission: async () => nav.erlaubnis });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (k in MEM ? MEM[k] : null), setItem: (k, v) => { MEM[k] = String(v); }, removeItem: (k) => { delete MEM[k]; },
  });
}

describe("UNIT · push.js — la carte ne dit « aktiv » que sur quatre faits", () => {
  let push;
  const repo = {
    istPushKetteBereit: async () => { faux.appels.push(["bereit"]); return faux.kette; },
    pushGeraetAbgleichen: async (sub, ua, opt) => { faux.appels.push(["abgleichen", sub.endpoint, opt.einwilligung]); return faux.antworten.shift() || "aktiv"; },
    savePushSubscription: async (sub) => { faux.appels.push(["save", sub.endpoint]); return faux.antworten.shift() || "eingetragen"; },
    deletePushSubscription: async (endpoint) => {
      faux.appels.push(["delete", endpoint]);
      if (faux.loeschenWirft) throw new Error("push_geraet (löschen): refus");
      return 1;
    },
    hatPushSubscription: async () => false,
    pushProbeAnfordern: async (endpoint, titel, text) => { faux.appels.push(["probe", endpoint, text]); return { ok: true, id: "x" }; },
  };

  beforeEach(async () => {
    vi.resetModules();
    vi.doMock("../repository.js", () => ({ notificationsRepository: repo }));
    vi.stubEnv("VITE_VAPID_PUBLIC_KEY", CLE);
    navigateurPoser();
    for (const k of Object.keys(MEM)) delete MEM[k];
    Object.assign(nav, { sub: null, erlaubnis: "granted", subscribe: 0 });
    Object.assign(faux, { appels: [], kette: { bereit: true, eingerichtet: true }, antworten: [], loeschenWirft: false,
      session: "11111111-1111-4111-8111-111111111111" });
    push = await import("../push.js");
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.doUnmock("../repository.js"); });

  it("① sans cle dans le build : kein_schluessel, et rien n est demande au serveur", async () => {
    vi.stubEnv("VITE_VAPID_PUBLIC_KEY", "");
    expect(await push.getPushStatus()).toBe("kein_schluessel");
    expect(faux.appels).toEqual([]);
  });

  it("① LE MENSONGE MESURE LE 24.09 : navigateur abonne, chaine pas prete → nicht_bereit, jamais aktiv", async () => {
    nav.sub = abonnement();
    faux.kette = { bereit: false, eingerichtet: true };
    expect(await push.getPushStatus()).toBe("nicht_bereit");
  });

  it("① navigateur abonne, chaine prete, serveur qui reconnait l appareil → aktiv", async () => {
    nav.sub = abonnement();
    expect(await push.getPushStatus()).toBe("aktiv");
    expect(faux.appels.map((a) => a[0])).toEqual(["bereit", "abgleichen"]);
  });

  it("① chaine prete mais le serveur rend « frei » (appareil confie a un autre compte) → inaktiv, le geste est offert", async () => {
    MEM["josan:push:inhaber"] = "22222222-2222-4222-8222-222222222222";
    nav.sub = abonnement();
    faux.antworten = ["frei"];
    expect(await push.getPushStatus()).toBe("inaktiv");
    const abgleich = faux.appels.find((a) => a[0] === "abgleichen");
    expect(abgleich[2], "pas de consentement suppose pour l appareil d un autre").toBe(false);
  });

  it("② un appareil abonne AVANT la chaine (aucune memoire locale) se fait reconnaitre, consentement suppose", async () => {
    nav.sub = abonnement();
    const r = await push.pushAbgleich();
    expect(r.zustand).toBe("aktiv");
    expect(faux.appels.find((a) => a[0] === "abgleichen")[2]).toBe(true);
    expect(MEM["josan:push:inhaber"]).toBe(faux.session);
  });

  it("② une cle VAPID renouvelee : l ancien abonnement part, un neuf est pris sans question", async () => {
    const alt = abonnement(AUTRE_CLE);
    nav.sub = alt;
    const r = await push.pushAbgleich();
    expect(r.zustand).toBe("aktiv");
    expect(alt.desabonne).toBe(true);
    expect(nav.subscribe).toBe(1);
    expect(faux.appels.find((a) => a[0] === "abgleichen")[1]).not.toBe(alt.endpoint);
  });

  it("② refuse par le service push (« abgelehnt ») : reabonnement, puis nouvelle presentation", async () => {
    nav.sub = abonnement();
    faux.antworten = ["abgelehnt", "aktiv"];
    const r = await push.pushAbgleich();
    expect(r.zustand).toBe("aktiv");
    expect(faux.appels.filter((a) => a[0] === "abgleichen").length).toBe(2);
    expect(nav.subscribe).toBe(1);
  });

  it("② le rappel ne demande jamais la permission, et ne jette jamais", async () => {
    nav.erlaubnis = "default";
    expect((await push.pushAbgleich()).zustand).toBe("keine_erlaubnis");
    nav.erlaubnis = "granted";
    nav.sub = abonnement();
    const repoWirft = { ...repo, pushGeraetAbgleichen: async () => { throw new Error("réseau"); } };
    vi.resetModules();
    vi.doMock("../repository.js", () => ({ notificationsRepository: repoWirft }));
    const p2 = await import("../push.js");
    expect((await p2.pushAbgleich()).zustand).toBe("fehler");
  });

  it("② E5 · l abonnement PERDU d un appareil a CE compte se reprend sans question", async () => {
    MEM["josan:push:inhaber"] = faux.session;
    nav.sub = null;
    const r = await push.pushAbgleich();
    expect(r.zustand).toBe("aktiv");
    expect(nav.subscribe).toBe(1);
    expect(faux.appels.find((a) => a[0] === "abgleichen")[2]).toBe(true);
  });

  it("② E5 · un abonnement perdu sur l appareil d UN AUTRE compte (ou sans memoire) ne se reprend pas", async () => {
    MEM["josan:push:inhaber"] = "22222222-2222-4222-8222-222222222222";
    expect((await push.pushAbgleich()).zustand).toBe("kein_abo");
    delete MEM["josan:push:inhaber"];
    expect((await push.pushAbgleich()).zustand).toBe("kein_abo");
    expect(nav.subscribe).toBe(0);
  });

  it("③ desactiver : le serveur d abord ; s il refuse, le navigateur reste abonne et l erreur remonte", async () => {
    const sub = abonnement();
    nav.sub = sub;
    faux.loeschenWirft = true;
    await expect(push.unsubscribeFromPush()).rejects.toThrow(/löschen/);
    expect(sub.desabonne).toBe(false);
    faux.loeschenWirft = false;
    expect(await push.unsubscribeFromPush()).toEqual({ ok: true });
    expect(sub.desabonne).toBe(true);
  });

  it("③ le depart voulu libere l appareil (ligne, abonnement, memoire) et ne jette pas, meme si le serveur refuse", async () => {
    const sub = abonnement();
    nav.sub = sub;
    MEM["josan:push:inhaber"] = faux.session;
    faux.loeschenWirft = true;
    expect((await push.pushAbmelden()).ok).toBe(true);
    expect(sub.desabonne).toBe(true);
    expect(MEM["josan:push:inhaber"]).toBeUndefined();
  });

  it("activer : consentement explicite, memoire posee ; la sonde vise l abonnement du navigateur", async () => {
    expect(await push.subscribeToPush()).toEqual({ ok: true });
    expect(faux.appels.map((a) => a[0])).toContain("save");
    expect(MEM["josan:push:inhaber"]).toBe(faux.session);
    const r = await push.pushProbeSenden({ text: "Push funktioniert auf diesem Gerät." });
    expect(r.ok).toBe(true);
    expect(faux.appels.find((a) => a[0] === "probe")[1]).toBe(nav.sub.endpoint);
  });

  it("activer quand le serveur ne reconnait pas l appareil : echec dit, pas de faux « ok »", async () => {
    faux.antworten = ["frei"];
    const r = await push.subscribeToPush();
    expect(r.ok).toBe(false);
    expect(r.grund).toBe("server_frei");
  });
});

describe("KETTE · le miroir push du vrai repository", () => {
  let repository, storage;
  beforeEach(async () => {
    vi.resetModules();
    vi.doUnmock("../repository.js");
    vi.stubEnv("VITE_VAPID_PUBLIC_KEY", CLE);
    Object.assign(faux, { invoke: [], rpc: [], kette: { bereit: true, eingerichtet: true } });
    storage = await import("../../../lib/storage.js");
    storage.setDemo(false);
    for (const k of Object.keys(storage.MEM)) delete storage.MEM[k];
    repository = await import("../repository.js");
    repository._pushKetteVergessen();
  });
  afterEach(() => { vi.unstubAllEnvs(); });

  const attendre = () => new Promise((r) => setTimeout(r, 1100));
  // 23.12.2026 (A5) : le miroir part en lot par glocke_senden (spiegelSammler.js), plus un appel `notify` par cloche.
  const pousses = () => faux.rpc.filter((x) => x.nom === "glocke_senden").flatMap((x) => x.args.p_liste.map((body) => ({ body })));

  it("④ la reemission identique d une sentinelle ne part pas au telephone ; le changement, oui", async () => {
    const n = { id: "tb-mahnung:42", an: "ma:m01", typ: "tankbeleg_mahnung", titel: "Tankbeleg fehlt", prioritaet: "wichtig" };
    await repository.notificationsRepository.sende({ ...n });
    await attendre();
    await repository.notificationsRepository.sende({ ...n });
    await repository.notificationsRepository.sende({ ...n });
    await attendre();
    expect(pousses().length, "trois passages identiques : un seul miroir").toBe(1);
    expect(pousses()[0].body.id).toBe("tb-mahnung:42");
    await repository.notificationsRepository.sende({ ...n, text: "zweite Mahnung" });
    await attendre();
    expect(pousses().length).toBe(2);
  });

  // Wortlaut 526 ② (09.10.2026) : « même sur l'ordi il y a un pb de
  // notification ». La Disposition a désormais sa carte d'abonnement (écran
  // Konto) : un avis à UN profil (« dispo:<drole> ») part au miroir push, que
  // `notify` route vers les comptes actifs de ce profil. Un avis à TOUTE la
  // Disposition (« dispo » nu) reste à la cloche.
  it("④ un profil de la Disposition part au miroir push ; « dispo » nu non ; un compte nomme, oui", async () => {
    // Deux avis poussables dans le MEME lot font deux `import()` concurrents
    // du client Supabase, et le runner de Vitest charge alors le VRAI module
    // pour le second (qui exige `window`) : artefact du banc, pas de l'app.
    // Le banc pousse donc en deux temps.
    await repository.notificationsRepository.sendeAlle([
      { id: "d1", an: "dispo:kraftstoff", typ: "x", titel: "Tankbeleg fehlt" },
      { id: "d2", an: "dispo", typ: "x", titel: "Tankbeleg fehlt" },
    ]);
    await attendre();
    expect(pousses().map((x) => x.body.id)).toEqual(["d1"]);
    await repository.notificationsRepository.sende(
      { id: "k1", an: "konto:11111111-1111-4111-8111-111111111111", typ: "recht", titel: "Recht geändert" });
    await attendre();
    expect(pousses().map((x) => x.body.id)).toEqual(["d1", "k1"]);
  });

  it("④ sans cle VAPID dans le build, ou sans chaine installee dans ce monde : rien ne part", async () => {
    vi.stubEnv("VITE_VAPID_PUBLIC_KEY", "");
    await repository.notificationsRepository.sende({ id: "a1", an: "ma:m02", typ: "x", titel: "Neue Schicht zugewiesen" });
    await attendre();
    expect(faux.invoke).toEqual([]);
    expect(faux.rpc, "pas meme une question au serveur").toEqual([]);
    vi.stubEnv("VITE_VAPID_PUBLIC_KEY", CLE);
    faux.kette = { bereit: false, eingerichtet: false };
    await repository.notificationsRepository.sende({ id: "a2", an: "ma:m02", typ: "x", titel: "Neue Schicht zugewiesen" });
    await attendre(); expect(pousses()).toEqual([]);
    expect(faux.invoke).toEqual([]);
  });

  it("⑤ un retrait reel part au serveur ; un retrait a vide ne derange personne", async () => {
    await repository.notificationsRepository.sende({ id: "r1", an: "ma:m03", typ: "x", titel: "Tankbeleg fehlt" });
    await attendre();
    await repository.notificationsRepository.zurueckziehen("r1");
    await repository.notificationsRepository.zurueckziehen("r1");
    await attendre();
    const rueck = faux.rpc.filter((x) => x.nom === "glocke_zurueckziehen");
    expect(rueck).toEqual([{ nom: "glocke_zurueckziehen", args: { p_ids: ["r1"] } }]);
  });
});
