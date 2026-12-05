// ------------------------------------------------------------
//  M10-B5 (04.12.2026) · circuit temps réel — LE PREMIER ABONNÉ QUI PART
//  FERME LE TOPIC BROADCAST DE TOUS LES AUTRES.
//
//  LE FAIT. `supabase.channel(topic)` REND LE CANAL DÉJÀ OUVERT quand le topic
//  existe (realtime-js 2.110, RealtimeClient.channel). `subscribeBroadcast`
//  (data/broadcast.js) ouvrait « son » canal par abonné et le retirait à son
//  départ (`removeChannel`). Or « anschlaege » et « sakra_kanal » sont écoutés
//  par PLUSIEURS écrans montés en même temps (useAnschlaege : compteur de
//  l'accueil MA, Aufgaben, Team, Schwarzes Brett… ; useSakraKanal : cinq
//  appelants). Le premier écran démonté retirait donc LE canal commun : les
//  écrans restés montés n'entendaient plus rien, jusqu'au rechargement, et
//  sans un mot (fermeture marquée « voulue »). Même défaut que Wortlaut 531
//  (canal « app_state_rt » du Datencenter), resté dans le chemin Broadcast.
//  Second visage : fermer puis rouvrir le MÊME topic dans la foulée (un fil de
//  chat refermé / rouvert) rendait le canal EN TRAIN de partir — jamais rejoint.
//
//  CE BANC N'INVENTE PAS LA BIBLIOTHÈQUE : c'est le VRAI RealtimeClient
//  (node_modules/@supabase/realtime-js), branché sur une prise WebSocket de
//  banc qui parle Phoenix (join → ok, leave → ok, broadcast poussé par le
//  « serveur »). Seule l'E/S est doublée. Données inventées.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { RealtimeClient } from "@supabase/realtime-js";

/** Le « serveur » : toutes les prises ouvertes, et ce qu'elles ont reçu. */
const serveur = { prises: [], joints: new Map(), antwortVerzugMs: 0 };

class PriseDeBanc {
  static CONNECTING = 0; static OPEN = 1; static CLOSING = 2; static CLOSED = 3;
  constructor(url) {
    this.url = url; this.readyState = 0; this.binaryType = "arraybuffer";
    this.CONNECTING = 0; this.OPEN = 1; this.CLOSING = 2; this.CLOSED = 3;
    serveur.prises.push(this);
    setTimeout(() => { this.readyState = 1; this.onopen && this.onopen({}); }, 0);
  }
  _zurueck(msg) { setTimeout(() => { if (this.readyState === 1 && this.onmessage) this.onmessage({ data: JSON.stringify(msg) }); }, serveur.antwortVerzugMs); }
  send(roh) {
    let m; try { m = JSON.parse(roh); } catch { return; }
    const [joinRef, ref, topic, event] = m;
    if (event === "phx_join") { serveur.joints.set(topic, joinRef); this._zurueck([joinRef, ref, topic, "phx_reply", { status: "ok", response: { postgres_changes: [] } }]); }
    else if (event === "phx_leave") { serveur.joints.delete(topic); this._zurueck([joinRef, ref, topic, "phx_reply", { status: "ok", response: {} }]); }
    else if (event === "heartbeat") this._zurueck([null, ref, "phoenix", "phx_reply", { status: "ok", response: {} }]);
  }
  close() { this.readyState = 3; this.onclose && this.onclose({ code: 1000 }); }
}

/** Le serveur pousse « geaendert » sur un topic (trigger trg_98_realtime_kanal_melden). */
function serveurMeldet(topic) {
  const voll = "realtime:" + topic;
  if (!serveur.joints.has(voll)) return false;   // personne n'est joint : rien ne part, comme en vrai
  const s = serveur.prises[serveur.prises.length - 1];
  s.onmessage({ data: JSON.stringify([serveur.joints.get(voll), null, voll, "broadcast", { event: "geaendert", type: "broadcast", payload: {} }]) });
  return true;
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let client, invalidiert, subscribeBroadcast, K;

beforeEach(async () => {
  vi.resetModules();
  serveur.prises = []; serveur.joints = new Map(); serveur.antwortVerzugMs = 0;
  client = new RealtimeClient("ws://127.0.0.1:9/realtime/v1", { transport: PriseDeBanc, params: { apikey: "banc" }, heartbeatIntervalMs: 600000 });
  const supabase = { channel: (t, o) => client.channel(t, o), removeChannel: (k) => client.removeChannel(k) };
  vi.doMock("../../supabase.js", () => ({ supabase, UMGEBUNG: "test", IST_STAGING: false }));
  globalThis.window = globalThis.window || {};
  globalThis.window.storage = { get: async () => null, set: async () => ({}), subscribe: () => () => {} };
  const { queryClient } = await import("../queryClient.js");
  invalidiert = [];
  vi.spyOn(queryClient, "invalidateQueries").mockImplementation((o) => { invalidiert.push(JSON.stringify(o && o.queryKey)); return Promise.resolve(); });
  ({ subscribeBroadcast } = await import("../broadcast.js"));
  K = await import("../../lib/kanalstatus.js");
  K.kanalRegisterLeeren();
});
afterEach(() => { try { client.disconnect(); } catch { /* déjà fermé */ } vi.restoreAllMocks(); vi.doUnmock("../../supabase.js"); });

const joint = (topic) => vi.waitFor(() => expect(serveur.joints.has("realtime:" + topic)).toBe(true));

describe("M10-B5 · un topic Broadcast, plusieurs écrans", () => {
  it("① témoin : un seul abonné entend le serveur", async () => {
    subscribeBroadcast("anschlaege", [["anschlaege"]], { debounceMs: 5 });
    await joint("anschlaege");
    expect(serveurMeldet("anschlaege")).toBe(true);
    await vi.waitFor(() => expect(invalidiert).toContain('["anschlaege"]'));
  });

  it("② deux écrans sur « anschlaege » : le départ du second ne coupe pas le premier", async () => {
    subscribeBroadcast("anschlaege", [["anschlaege", "zaehler"]], { debounceMs: 5 });   // le compteur de l'accueil, monté pour la journée
    await joint("anschlaege");
    const abBrett = subscribeBroadcast("anschlaege", [["anschlaege", "brett"]], { debounceMs: 5 });   // le Brett, ouvert puis refermé
    await pause(20);
    abBrett();
    await pause(40);
    // le serveur annonce une annonce neuve : le compteur, toujours monté, doit l'entendre
    expect(serveurMeldet("anschlaege"), "le topic doit rester joint tant qu'un écran l'écoute").toBe(true);
    await vi.waitFor(() => expect(invalidiert).toContain('["anschlaege","zaehler"]'));
    expect(invalidiert).not.toContain('["anschlaege","brett"]');   // l'écran parti n'est plus servi
  });

  it("③ deux écrans : chacun reçoit SES clés, et l'invalidation en attente de celui qui reste survit au départ de l'autre", async () => {
    subscribeBroadcast("sakra_kanal", [["sakra", "a"]], { debounceMs: 30 });
    const abB = subscribeBroadcast("sakra_kanal", [["sakra", "b"]], { debounceMs: 30 });
    await joint("sakra_kanal");
    await pause(10);
    serveurMeldet("sakra_kanal");
    abB();                                   // part PENDANT l'attente de 30 ms
    await pause(80);
    expect(invalidiert).toContain('["sakra","a"]');
  });

  it("④ le dernier parti ferme vraiment le topic (rien ne reste joint sur la prise)", async () => {
    const a = subscribeBroadcast("anschlaege", [["x"]], { debounceMs: 5 });
    const b = subscribeBroadcast("anschlaege", [["y"]], { debounceMs: 5 });
    await joint("anschlaege");
    a(); await pause(20);
    expect(serveur.joints.has("realtime:anschlaege")).toBe(true);
    b();
    await vi.waitFor(() => expect(serveur.joints.has("realtime:anschlaege")).toBe(false));
    await vi.waitFor(() => expect(client.getChannels().length).toBe(0));
  });

  it("⑤ fermer puis rouvrir le même fil dans la foulée : le fil rouvert est joint et entend", async () => {
    serveur.antwortVerzugMs = 25;            // le « ok » du départ met 25 ms à revenir, comme sur un vrai réseau
    const zu = subscribeBroadcast("chat:fil-b5", [["chat", "alt"]], { debounceMs: 5 });
    await joint("chat:fil-b5");
    zu();                                    // l'écran du fil se démonte…
    subscribeBroadcast("chat:fil-b5", [["chat", "neu"]], { debounceMs: 5 });   // …et se remonte aussitôt (même conversation)
    await pause(150);
    expect(serveurMeldet("chat:fil-b5"), "le fil rouvert doit être joint au serveur").toBe(true);
    await vi.waitFor(() => expect(invalidiert).toContain('["chat","neu"]'));
    expect(K.kanalZustand("chat:fil-b5").status).toBe("SUBSCRIBED");
  });

  it("⑥ un abonné qui se désabonne deux fois ne retire pas la place d'un autre", async () => {
    subscribeBroadcast("anschlaege", [["reste"]], { debounceMs: 5 });
    const ab = subscribeBroadcast("anschlaege", [["part"]], { debounceMs: 5 });
    await joint("anschlaege");
    ab(); ab();
    await pause(40);
    expect(serveurMeldet("anschlaege")).toBe(true);
    await vi.waitFor(() => expect(invalidiert).toContain('["reste"]'));
  });
});
