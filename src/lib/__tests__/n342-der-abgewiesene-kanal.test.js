// ------------------------------------------------------------
//  RETEST P2 (26.08) · DÉFAUT n°342 — UN CANAL REFUSÉ RESSEMBLE
//  TRAIT POUR TRAIT À UN CANAL VIVANT.
//
//  MESURÉ EN PRODUCTION le 26.08 sur `index-DzHlXjZb.js`, profil
//  « 👑 Administrator », DEUX ONGLETS, différentiel réversible de bord
//  client (une perturbation à la fois, restaurée dans le même tick) :
//
//    ÉTAT A — canal vivant. L'écrivain passe la langue de → fr :
//      `postgres_changes` sur `app:ui` à +8 966 ms du repère, écran du
//      lecteur à +9 239 ms — 273 ms de bout en bout.
//    PERTURBATION 1 — socket coupé : Phoenix rouvre seul en 1 173 ms.
//    PERTURBATION 2 — jeton du `phx_join` rendu invalide : le serveur
//      répond `phx_reply {"status":"error"}` à +12,4 s, +32,6 s, +46,6 s.
//      Pendant ce temps `socket.readyState` = 1, les heartbeats répondent
//      « ok », la console rend 0 message (warning ET error), l'écran est
//      intact. L'écrivain repasse fr → de : le lecteur suit quand même,
//      à +7 672 ms — le filet des 15 s de `App.jsx` l.703.
//    RESTAURATION — jeton rendu valide, rien d'autre : rejoint en 8,9 s.
//
//  CE QUE LA MESURE ÉTABLIT. Deux navigateurs ne cessent PAS de se
//  synchroniser : ils tombent de 0,3 s à 15 s et se rétablissent seuls.
//  Aucun euro, aucune heure, aucun statut perdu. Le défaut n'est donc pas
//  « les données ne passent plus » — il est que RIEN ne distingue un canal
//  vivant d'un canal refusé. Le seul fait qui le dise est le statut que
//  `supabase-js` tend en paramètre de `.subscribe()`, et les TROIS
//  abonnements de l'application l'appelaient sans le prendre :
//  `supabase.js` l.196, `data/broadcast.js` l.46, `data/realtimeTabellen.js`
//  l.41. FAMILLE (ii), une valeur que personne ne lit.
//
//  CE QUE CE BANC N'INVENTE PAS. Le vocabulaire des statuts est celui de la
//  bibliothèque, pas le mien. Le « une seule ligne pour trois refus » vient
//  du relevé (trois refus consécutifs), pas d'un seuil choisi. Et aucune
//  attente ne porte sur un écran : mettre un bandeau serait une règle
//  d'affaires, elle appartient à le propriétaire — le banc VÉRIFIE au contraire que
//  le module ne touche à aucun écran (⑩).
//
//  DEUX ÉTAGES.
//    UNIT  — la règle par sa surface exportée, sans DOM ni Supabase.
//    KETTE — les DEUX sens, avec les VRAIS voisins : `realtimeTabellen.js`
//            et `broadcast.js` appellent bien la règle (amont), et sa sortie
//            atteint bien ses consommateurs — registre, rapporteur, et le
//            VRAI `queryClient` toujours invalidé (aval). Seule l'E/S est
//            doublée : le client Supabase, rien d'autre.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const SRC_KANAL = readFileSync(new URL("../kanalstatus.js", import.meta.url), "utf8");
/** Le balayage Ⓔ regarde le CODE, pas ce qu'on raconte à côté : les
 *  commentaires de ce correctif citent eux-mêmes l'appel fautif, et un garde
 *  qui se déclenche sur sa propre explication ne garde rien. */
const nurCode = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
const SRC_SUPA = nurCode(readFileSync(new URL("../../supabase.js", import.meta.url), "utf8"));
const SRC_BROADCAST = nurCode(readFileSync(new URL("../../data/broadcast.js", import.meta.url), "utf8"));
const SRC_TABELLEN = nurCode(readFileSync(new URL("../../data/realtimeTabellen.js", import.meta.url), "utf8"));

/** Le rapporteur du banc : il retient ce qui aurait été dit, sans console. */
function melderStub() {
  const lignes = [];
  const f = (stufe, text, detail) => lignes.push({ stufe, text, detail });
  f.lignes = lignes;
  f.parStufe = (s) => lignes.filter((l) => l.stufe === s);
  return f;
}

/** Un client Supabase doublé — E/S uniquement. Il ne décide de rien : il
 *  rend un canal qui garde le rappel de statut et les abonnés d'événements,
 *  exactement comme le vrai, et laisse le banc les déclencher. */
function clientStub() {
  const kanaele = new Map();
  return {
    channel(name) {
      if (kanaele.has(name)) return kanaele.get(name);
      const abos = [];
      const k = {
        name,
        statusLeser: null,
        entfernt: false,
        on(_typ, filtre, cb) { abos.push({ filtre, cb }); return k; },
        subscribe(cb) { k.statusLeser = cb; return k; },
        _feuern(table, payload) { abos.filter((a) => !a.filtre || a.filtre.table === table).forEach((a) => a.cb(payload)); },
      };
      kanaele.set(name, k);
      return k;
    },
    removeChannel(k) { k.entfernt = true; },
    _kanal: (n) => kanaele.get(n),
  };
}

// ============================================================
//  UNIT — la règle seule, par sa surface exportée.
// ============================================================
describe("n°342 — UNIT : lire le statut d'un canal, et n'en rien inventer", () => {
  let K;
  beforeEach(async () => { vi.resetModules(); K = await import("../kanalstatus.js"); });

  it("① un refus du serveur est DIT, au niveau erreur, et inscrit au registre", () => {
    const m = melderStub();
    K.kanalStatusLeser("app_state_rt", m)("CHANNEL_ERROR", new Error("UnknownErrorOnChannel"));
    expect(m.parStufe("fehler")).toHaveLength(1);
    expect(m.parStufe("fehler")[0].text).toContain("app_state_rt");
    expect(m.parStufe("fehler")[0].text).toContain("CHANNEL_ERROR");
    const z = K.kanalZustand("app_state_rt");
    expect(z.status).toBe("CHANNEL_ERROR");
    expect(z.grund).toContain("UnknownErrorOnChannel");
  });

  it("② les TROIS refus relevés en production ne font QU'UNE ligne — et le registre les compte tous", () => {
    // Relevé du 26.08 : +12,4 s, +32,6 s, +46,6 s, la relance de Phoenix
    // refusée à chaque tour, indéfiniment. Une ligne par tour noierait la
    // console — c'est le défaut des 232 déconnexions du n°339 à l'envers.
    const m = melderStub();
    const lire = K.kanalStatusLeser("app_state_rt", m);
    lire("CHANNEL_ERROR"); lire("CHANNEL_ERROR"); lire("CHANNEL_ERROR");
    expect(m.lignes).toHaveLength(1);
    expect(K.kanalZustand("app_state_rt").wiederholungen).toBe(2);
  });

  it("③ TIMED_OUT est un refus lui aussi — le serveur n'a pas répondu, ce n'est pas normal", () => {
    const m = melderStub();
    K.kanalStatusLeser("tabellen_rt", m)("TIMED_OUT");
    expect(m.parStufe("fehler")).toHaveLength(1);
    expect(K.kanalZustand("tabellen_rt").status).toBe("TIMED_OUT");
  });

  it("④ le PREMIER abonnement réussi ne dit rien : il n'est rien arrivé", () => {
    const m = melderStub();
    K.kanalStatusLeser("app_state_rt", m)("SUBSCRIBED");
    expect(m.lignes).toHaveLength(0);
    expect(K.kanalZustand("app_state_rt").jemalsVerbunden).toBe(true);
  });

  it("⑤ le RETOUR après un refus se dit — c'est la fin du trou, et le trou avait été dit", () => {
    const m = melderStub();
    const lire = K.kanalStatusLeser("app_state_rt", m);
    lire("CHANNEL_ERROR");
    lire("SUBSCRIBED");
    expect(m.parStufe("fehler")).toHaveLength(1);
    expect(m.parStufe("info")).toHaveLength(1);
    expect(m.parStufe("info")[0].text).toContain("wieder verbunden");
    expect(K.kanalZustand("app_state_rt").status).toBe("SUBSCRIBED");
  });

  it("⑥ une fermeture VOULUE par l'application est muette ; la suivante, non voulue, parle", () => {
    // Sans ce drapeau, chaque démontage React écrirait une alerte, et la
    // console deviendrait le bruit qui cache le vrai défaut.
    const m = melderStub();
    const lire = K.kanalStatusLeser("plan:2026-35", m);
    lire("SUBSCRIBED");
    K.kanalAbsichtlichSchliessen("plan:2026-35");
    lire("CLOSED");
    expect(m.parStufe("warnung")).toHaveLength(0);
    // le drapeau est CONSOMMÉ : une fermeture subie plus tard doit se dire
    lire("SUBSCRIBED");
    lire("CLOSED");
    expect(m.parStufe("warnung")).toHaveLength(1);
    expect(m.parStufe("warnung")[0].text).toContain("plan:2026-35");
  });

  it("⑦ un statut inconnu n'est JAMAIS pris pour normal", () => {
    const m = melderStub();
    K.kanalStatusLeser("app_state_rt", m)("QUELQUE_CHOSE_DE_NEUF");
    expect(m.parStufe("warnung")).toHaveLength(1);
    expect(K.kanalZustand("app_state_rt").status).toBe("QUELQUE_CHOSE_DE_NEUF");
  });

  it("⑧ le registre se lit sans se laisser corrompre par qui le lit", () => {
    K.kanalStatusLeser("app_state_rt", melderStub())("CHANNEL_ERROR");
    const copie = K.kanalZustand("app_state_rt");
    copie.status = "SUBSCRIBED";
    expect(K.kanalZustand("app_state_rt").status).toBe("CHANNEL_ERROR");
    expect(Object.keys(K.kanalZustand())).toContain("app_state_rt");
    K.kanalRegisterLeeren();
    expect(K.kanalZustand("app_state_rt")).toBeNull();
  });

  it("⑨ deux canaux différents ne se marchent pas dessus", () => {
    const m = melderStub();
    K.kanalStatusLeser("app_state_rt", m)("SUBSCRIBED");
    K.kanalStatusLeser("tabellen_rt", m)("CHANNEL_ERROR");
    expect(K.kanalZustand("app_state_rt").status).toBe("SUBSCRIBED");
    expect(K.kanalZustand("tabellen_rt").status).toBe("CHANNEL_ERROR");
  });

  it("⑩ le module ne touche AUCUN écran — la règle d'affaires reste à le propriétaire", () => {
    // Ce que la mesure a montré manquant, c'est un LECTEUR, pas un bandeau.
    // Décider ce qu'un canal mort doit afficher serait une règle nouvelle.
    expect(SRC_KANAL).not.toMatch(/document\./);
    expect(SRC_KANAL).not.toMatch(/dispatchEvent|CustomEvent/);
    expect(SRC_KANAL).not.toMatch(/^import /m);        // module-feuille : piège n°98
  });
});

// ============================================================
//  KETTE — les VRAIS voisins, dans les DEUX sens.
// ============================================================
describe("n°342 — KETTE : les vrais abonnements lisent le statut, et leurs consommateurs le reçoivent", () => {
  beforeEach(() => { vi.resetModules(); vi.restoreAllMocks(); });

  it("Ⓐ AMONT — le VRAI `starteTabellenRealtime` passe un lecteur ; le refus arrive au registre", async () => {
    const K = await import("../kanalstatus.js");
    const { starteTabellenRealtime } = await import("../../data/realtimeTabellen.js");
    const cli = clientStub();
    starteTabellenRealtime(cli);
    const kanal = cli._kanal("tabellen_rt");
    expect(typeof kanal.statusLeser).toBe("function");   // il ne l'appelle plus à vide
    kanal.statusLeser("CHANNEL_ERROR", new Error("Erlang error"));
    expect(K.kanalZustand("tabellen_rt").status).toBe("CHANNEL_ERROR");
    expect(K.kanalZustand("tabellen_rt").grund).toContain("Erlang error");
  });

  it("Ⓑ AVAL — le canal continue d'invalider le VRAI queryClient : le correctif n'a rien coupé", async () => {
    const { starteTabellenRealtime } = await import("../../data/realtimeTabellen.js");
    const { queryClient } = await import("../../data/queryClient.js");
    const espion = vi.spyOn(queryClient, "invalidateQueries");
    const cli = clientStub();
    starteTabellenRealtime(cli);
    cli._kanal("tabellen_rt")._feuern("notifications", { eventType: "INSERT" });
    // La carte du module associe `notifications` à la seule clé ["notifications"].
    // W2 P04 (26.10.2026) : les événements se regroupent (≈250 ms) avant d'invalider.
    await vi.waitFor(() => expect(espion).toHaveBeenCalledWith({ queryKey: ["notifications"] }));
  });

  it("Ⓒ AMONT — le VRAI `subscribeBroadcast` nomme son lecteur par son topic", async () => {
    const cli = clientStub();
    vi.doMock("../../supabase.js", () => ({ supabase: cli, UMGEBUNG: "test", IST_STAGING: false }));
    globalThis.window = globalThis.window || {};
    globalThis.window.storage = { get: async () => null, set: async () => ({}), subscribe: () => () => {} };
    const K = await import("../kanalstatus.js");
    const { subscribeBroadcast, planTopic } = await import("../../data/broadcast.js");
    const topic = planTopic(2026, 35);
    subscribeBroadcast(topic, [["plan"]]);
    await vi.waitFor(() => expect(cli._kanal(topic)).toBeTruthy());
    expect(typeof cli._kanal(topic).statusLeser).toBe("function");
    cli._kanal(topic).statusLeser("TIMED_OUT");
    expect(K.kanalZustand(topic).status).toBe("TIMED_OUT");
  });

  it("Ⓓ AVAL — le désabonnement du VRAI `subscribeBroadcast` rend le CLOSED muet", async () => {
    const cli = clientStub();
    vi.doMock("../../supabase.js", () => ({ supabase: cli, UMGEBUNG: "test", IST_STAGING: false }));
    globalThis.window = globalThis.window || {};
    globalThis.window.storage = { get: async () => null, set: async () => ({}), subscribe: () => () => {} };
    const K = await import("../kanalstatus.js");
    const { subscribeBroadcast } = await import("../../data/broadcast.js");
    const m = melderStub();
    const topic = "chat:P-K-n342";
    const ab = subscribeBroadcast(topic, [["chat"]]);
    await vi.waitFor(() => expect(cli._kanal(topic)).toBeTruthy());
    cli._kanal(topic).statusLeser("SUBSCRIBED");
    ab();                                    // c'est l'APPLICATION qui ferme
    // le rappel réel a déjà tourné ; on rejoue le CLOSED avec un rapporteur lisible
    K.kanalStatusLeser(topic, m)("CLOSED");
    expect(m.lignes).toHaveLength(0);
    // ⚠ CE QUE CE BANC A TROUVÉ EN CHEMIN, et qui n'était pas cherché :
    // `channel = null` s'exécutait AVANT que l'import paresseux ne résolve,
    // `removeChannel(null)` jetait, et un `catch` vide mangeait le cri. Chaque
    // changement de conversation laissait un topic joint sur le socket. Le
    // retrait passe par un import paresseux : on l'ATTEND, on ne le suppose pas.
    await vi.waitFor(() => expect(cli._kanal(topic).entfernt).toBe(true));
  });

  it("Ⓔ BALAYAGE DE FAMILLE — aucun des trois abonnements n'appelle plus `.subscribe()` à vide", () => {
    // Le garde qui empêche la famille de repousser. Trois sites, mesurés le
    // 26.08 : `supabase.js` l.196, `broadcast.js` l.46, `realtimeTabellen.js` l.41.
    for (const [nom, src] of [["supabase.js", SRC_SUPA], ["broadcast.js", SRC_BROADCAST], ["realtimeTabellen.js", SRC_TABELLEN]]) {
      expect(src, `${nom} : un .subscribe() sans lecteur de statut`).not.toMatch(/\.subscribe\(\s*\)/);
      expect(src, `${nom} : le lecteur n'est pas celui de la campagne`).toMatch(/kanalStatusLeser\(/);
    }
    // et les deux qui SE FERMENT eux-mêmes annoncent leur fermeture
    expect(SRC_SUPA).toMatch(/kanalAbsichtlichSchliessen\(/);
    expect(SRC_BROADCAST).toMatch(/kanalAbsichtlichSchliessen\(/);
  });

  it("Ⓕ BALAYAGE DE FAMILLE — plus un seul `catch` VIDE sur le chemin temps réel", () => {
    // Le catch vide est ce qui a caché le canal jamais retiré. Il n'a pas
    // caché une petite chose : chaque conversation quittée laissait un topic
    // joint. Ce garde empêche le silence de revenir par la même porte.
    for (const [nom, src] of [["supabase.js", SRC_SUPA], ["broadcast.js", SRC_BROADCAST], ["realtimeTabellen.js", SRC_TABELLEN]]) {
      expect(src, `${nom} : un catch vide sur le chemin temps réel`).not.toMatch(/\.catch\(\s*\(\s*\)\s*=>\s*\{\s*\}\s*\)/);
    }
  });
});
