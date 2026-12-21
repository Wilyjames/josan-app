// ============================================================
//  22.10.2026 — TROISIÈME ORDRE DE PROPRIETAIRE, MOT POUR MOT :
//   « je t ai dit que je ne veux plus voir ces bandes jaunes. tout doit se
//     faire automatiquement, sans qu on ne clique sur ok »
//  (sur la capture « Wieder online · 1 Änderung wartet · 1 wartet auf dein OK
//   — Jemand anderes hat inzwischen gespeichert … · Prüfen & senden »).
//
//  Le 14.10 avait libéré la session morte ; la COLLISION et le REFUS DE DROIT
//  retenaient encore une saisie derrière un clic. Ce banc tient la règle du
//  22.10 par la FILE elle-même (storage.js joué contre un magasin qui gère les
//  versions comme le serveur) et par la SOURCE du bandeau :
//   ① deux personnes, deux champs : les deux restent, sans un clic ;
//   ② deux personnes, le même champ : ta saisie gagne, la valeur remplacée est
//      gardée et dite ;
//   ③ une collision sans lecture de départ : ta saisie part entière, la valeur
//      remplacée est gardée ;
//   ④ un refus de droit : retenté une fois, puis à la corbeille, sans
//      marteler le serveur ;
//   ⑤ deux saisies hors ligne de suite : la fusion part de la lecture
//      d'AVANT la première ;
//   ⑥ la fusion seule (listes identifiées, suppressions) ;
//   ⑦ le bandeau ne se lève plus en ligne.
//  Les sept essais sont ROUGES sur la tête d'avant (e12cd3768 : la saisie y
//  restait « wartet auf dein OK », rien ne partait, et la fusion n'existait pas).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const LEISTE = readFileSync(new URL("../components/OfflineLeiste.jsx", import.meta.url), "utf8");

const NETZ = () => new TypeError("Failed to fetch");
const VERBOTEN = () => Object.assign(new Error("new row violates row-level security policy"), { status: 403, code: "42501" });

/** Un magasin qui se comporte comme `app_state` : une version par clé, et un
 *  envoi conditionnel refusé si la version a bougé. */
function welt() {
  const lager = new Map(); const sets = []; let fehler = null; const verboten = new Set();
  const teamSpeicher = {
    async get(k) {
      if (fehler) throw fehler;
      const e = lager.get(k);
      return e ? { value: e.value, version: e.version, da: true } : null;
    },
    async set(k, v, erw) {
      sets.push({ k, v, erw });
      if (fehler) throw fehler;
      if (verboten.has(k)) throw VERBOTEN();
      const e = lager.get(k);
      if (erw && erw.da && erw.v != null && (!e || e.version !== erw.v))   // comme supabase.js `kollisionsFehler`
        throw Object.assign(new Error("conflict"), { kollision: true,
          serverStand: e ? { value: e.value, version: e.version, updated_at: e.updated_at || null } : undefined });
      const version = (e ? e.version : 0) + 1;
      lager.set(k, { value: v, version });
      return { version };
    },
    sitzungBeenden() {}, subscribe() { return () => {}; },
  };
  return {
    lager, teamSpeicher,
    setsAuf: (k) => sets.filter((s) => s.k === k),
    wert: (k) => JSON.parse(lager.get(k).value),
    legeAn: (k, obj) => lager.set(k, { value: JSON.stringify(obj), version: 1 }),
    fremdSchreibt: (k, obj, um = null) => { const e = lager.get(k); lager.set(k, { value: JSON.stringify(obj), version: (e ? e.version : 0) + 1, updated_at: um }); },
    wirf: (f) => { fehler = f; }, heile: () => { fehler = null; }, verbiete: (k) => verboten.add(k),
  };
}

let W, S;
beforeEach(async () => {
  W = welt();
  const m = new Map();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) });
  vi.resetModules();
  S = await import("../lib/storage.js");
  S.setDemo(false);
  window.storage = W.teamSpeicher;
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const K = "state:fahrzeugliste";

describe("urgence 22.10 · la file règle seule ce qu'elle retenait derrière un OK", () => {
  it("① deux personnes, deux champs : les deux changements restent, sans un clic", async () => {
    W.legeAn(K, { kennzeichen: "M-JS 1", km: 1000, farbe: "weiss" });
    await S.sGet(K, null);                                   // l'écran lit (version 1)
    W.wirf(NETZ());
    await S.sSet(K, { kennzeichen: "M-JS 1", km: 1250, farbe: "weiss" });   // hors ligne : km
    W.heile();
    W.fremdSchreibt(K, { kennzeichen: "M-JS 1", km: 1000, farbe: "blau" }); // au bureau : la couleur
    expect(S.ausstehendeSchreibungen()[0].wartetAufBestaetigung).toBe(false);
    const r = await S.ausstandSenden();
    expect(r.gesendet, "partie sans geste").toBe(1);
    expect(r.zurueckgehalten).toBe(0);
    expect(W.wert(K), "mes km ET sa couleur").toEqual({ kennzeichen: "M-JS 1", km: 1250, farbe: "blau" });
    expect(S.ausstehendeSchreibungen()).toHaveLength(0);
    expect(S.ueberschriebeneWerte()[K], "rien n'a été remplacé").toBeUndefined();
  });

  it("② deux personnes, le même champ : ta saisie gagne, la valeur remplacée est gardée", async () => {
    W.legeAn(K, { km: 1000, farbe: "weiss" });
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, { km: 1250, farbe: "weiss" });
    W.heile();
    W.fremdSchreibt(K, { km: 1100, farbe: "weiss" });
    expect((await S.ausstandSenden()).gesendet).toBe(1);
    expect(W.wert(K)).toEqual({ km: 1250, farbe: "weiss" });
    const u = S.ueberschriebeneWerte()[K].at(-1);
    expect(JSON.parse(u.json), "ce que le bureau avait enregistré n'est pas perdu").toEqual({ km: 1100, farbe: "weiss" });
    expect(u.pfade).toEqual(["km"]);
  });

  it("②bis le même champ, mais l'autre a écrit APRÈS ta saisie : sa décision plus récente reste, ta saisie est gardée", async () => {
    W.legeAn(K, { km: 1000, farbe: "weiss" });
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, { km: 1250, farbe: "weiss" });           // 08h13, dans le tunnel
    W.heile();
    W.fremdSchreibt(K, { km: 1100, farbe: "blau" }, new Date(Date.now() + 60_000).toISOString());   // 08h30, au bureau
    expect((await S.ausstandSenden()).gesendet, "réglée sans geste").toBe(1);
    expect(W.wert(K), "la décision la plus récente tient le champ ; la couleur aussi").toEqual({ km: 1100, farbe: "blau" });
    const u = S.ueberschriebeneWerte()[K].at(-1);
    expect(u.seite).toBe("meins");
    expect(JSON.parse(u.json), "ta saisie n'est pas perdue").toEqual({ km: 1250, farbe: "weiss" });
    expect(u.pfade).toEqual(["km"]);
  });

  it("③ une collision sans lecture de départ gardée (valeur trop grosse) : ta saisie part entière, la valeur remplacée est gardée", async () => {
    const gross = "x".repeat(1_600_000);                    // au-delà de BASIS_GRENZE : pas de base sur le disque
    W.legeAn(K, { km: 1000, anhang: gross });
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, { km: 1300, anhang: gross });
    W.heile();
    W.fremdSchreibt(K, { km: 1100, anhang: gross });
    const r = await S.ausstandSenden();
    expect(r.gesendet).toBe(1);
    expect(W.wert(K).km).toBe(1300);
    const u = S.ueberschriebeneWerte()[K].at(-1);
    expect(JSON.parse(u.json).km, "ce que l'autre avait enregistré est gardé").toBe(1100);
    expect(u.pfade).toEqual(["(ganz, ohne Ausgangsstand)"]);
  });

  it("④ un refus de droit : retenté une fois, puis à la corbeille — jamais martelé", async () => {
    W.legeAn(K, { km: 1000 });
    await S.sGet(K, null);
    W.verbiete(K);
    await S.sSet(K, { km: 1250 }).catch(() => {});
    const [e] = S.ausstehendeSchreibungen();
    expect(e.grund).toBe("verweigert");
    expect(e.wartetAufBestaetigung, "plus aucun OK à donner").toBe(false);
    await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen(), "plus en file").toHaveLength(0);
    expect(S.verworfeneSchreibungen().map((x) => x.key), "à la corbeille, récupérable").toContain(K);
    const n = W.setsAuf(K).length;
    await S.ausstandSenden(); await S.ausstandSenden();
    expect(W.setsAuf(K).length, "aucun envoi de plus : le serveur n'est pas martelé").toBe(n);
    expect(W.wert(K), "le serveur n'a pas bougé").toEqual({ km: 1000 });
  });

  //  24.10.2026 · LOT CORBEILLE 1424 — LE REFUS QUI TOMBE *AU REJEU*.
  //  La clause ④ ci-dessus entre par `sSet` : le refus y est déjà classé
  //  `verweigert` AVANT le rejeu, donc la file est garée (`HALTEGRUENDE`) et
  //  c'est le chemin de la l.1351 qui la règle. Elle ne touche JAMAIS le corps
  //  de la boucle. Le chemin que Proprietaire a écrit pour CE cas-ci — une saisie
  //  du tunnel (motif `netz`) que le serveur refuse au RETOUR du réseau — est
  //  la l.1424 (`ausstandSelbstErledigen(…,{schonAbgelehnt:true})`), et il
  //  n'est jamais exécuté : trois lignes plus haut, la l.1421 `continue`.
  //  Mesuré sur la tête d'avant (40455466) : la corbeille arrive au DEUXIÈME
  //  tour, `zurueckgehalten` vaut 1, `abbruchGrund` vaut "verweigert", et le
  //  serveur qui vient de refuser est redemandé une fois de plus.
  it("④bis le refus qui tombe AU REJEU (la file portait « netz ») : corbeille au MÊME tour, sans retenue ni coupure annoncée", async () => {
    W.legeAn(K, { km: 1000 });
    await S.sGet(K, null);                                   // l'écran lit (version 1)
    W.wirf(NETZ());
    await S.sSet(K, { km: 1250 });                           // dans le tunnel : la file promet
    const [avant] = S.ausstehendeSchreibungen();
    expect(avant.grund, "point de départ : la file n'est PAS garée, le rejeu va la tenter").toBe("netz");
    W.heile(); W.verbiete(K);                                // le réseau revient ; le droit est tombé
    const n0 = W.setsAuf(K).length;
    const r = await S.ausstandSenden();                      // le refus tombe DANS le corps de la boucle
    expect(S.verworfeneSchreibungen().map((x) => x.key), "à la corbeille dès CE tour-ci").toContain(K);
    expect(S.ausstehendeSchreibungen(), "plus en file").toHaveLength(0);
    expect(r.gesendet, "rien n'est parti").toBe(0);
    expect(r.zurueckgehalten, "rien n'est RETENU : la saisie est réglée, elle n'attend pas").toBe(0);
    expect(r.abbruchGrund, "aucune coupure annoncée pour un refus que la file règle seule").toBe(null);
    expect(W.setsAuf(K).length - n0, "un seul envoi : le serveur qui vient de refuser n'est pas redemandé dans la même seconde").toBe(1);
    const korb = S.verworfeneSchreibungen().filter((x) => x.key === K);
    expect(korb, "une seule entrée à la corbeille : le geste n'est pas doublé").toHaveLength(1);
    expect(String(korb[0].grund), "le motif est dit en clair").toMatch(/abgelehnt|beiseitegelegt/);
    const n = W.setsAuf(K).length;
    await S.ausstandSenden(); await S.ausstandSenden();
    expect(W.setsAuf(K).length, "et plus jamais ensuite : le serveur n'est pas martelé").toBe(n);
    expect(S.verworfeneSchreibungen().filter((x) => x.key === K), "toujours une seule entrée").toHaveLength(1);
    expect(W.wert(K), "le serveur n'a pas bougé").toEqual({ km: 1000 });
  });

  it("⑤ deux saisies hors ligne de suite : la fusion part de la lecture d'AVANT la première", async () => {
    W.legeAn(K, { km: 1000, farbe: "weiss", fahrer: "A" });
    await S.sGet(K, null);
    W.wirf(NETZ());
    await S.sSet(K, { km: 1250, farbe: "weiss", fahrer: "A" });
    await S.sSet(K, { km: 1250, farbe: "weiss", fahrer: "B" });
    W.heile();
    W.fremdSchreibt(K, { km: 1000, farbe: "blau", fahrer: "A" });
    expect((await S.ausstandSenden()).gesendet).toBe(1);
    expect(W.wert(K), "mes deux changements et le sien, aucun conflit inventé").toEqual({ km: 1250, farbe: "blau", fahrer: "B" });
    expect(S.ueberschriebeneWerte()[K]).toBeUndefined();
  });

  it("⑥ la fusion seule : listes identifiées, ajouts de l'autre, suppressions", () => {
    const basis = { mitarbeiter: [{ id: "a", tel: "1" }, { id: "b", tel: "2" }, { id: "c", tel: "3" }] };
    const meins = { mitarbeiter: [{ id: "a", tel: "1-neu" }, { id: "b", tel: "2" }] };            // a changé, c retiré
    const server = { mitarbeiter: [{ id: "a", tel: "1" }, { id: "b", tel: "2-bureau" }, { id: "c", tel: "3" }, { id: "d", tel: "4" }] };
    const { wert, konflikte } = S.dreiWegeZusammenfuehren(basis, meins, server);
    expect(wert.mitarbeiter).toEqual([{ id: "a", tel: "1-neu" }, { id: "b", tel: "2-bureau" }, { id: "d", tel: "4" }]);
    expect(konflikte).toEqual([]);
    const k = S.dreiWegeZusammenfuehren({ x: 1 }, { x: 2 }, { x: 3 });
    expect(k.wert).toEqual({ x: 2 });
    expect(k.konflikte).toEqual([{ pfad: "x", server: 3, meins: 2, gewinner: "meins" }]);
    const s = S.dreiWegeZusammenfuehren({ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 5 }, { meinsGewinnt: false });
    expect(s.wert, "la décision plus récente du serveur garde le champ, le reste fusionne").toEqual({ x: 3, y: 5 });
    expect(s.konflikte[0].gewinner).toBe("server");
  });
});

describe("urgence 22.10 · le bandeau", () => {
  it("⑦ en ligne, il ne se lève plus jamais ; hors ligne, une ligne grise sans bouton", () => {
    // PR-off-c-01 (11.11) : la garde reste SANS autre condition que le Schalter Standard AUS — absent, en ligne : null.
    expect(LEISTE).toContain("  if (online && !haltOnline) return null;");
    expect(LEISTE).toContain("const haltOnline = online && halt.length > 0 && haltOnlineAn();");
    expect(LEISTE).toContain('const HALT_ONLINE_SCHALTER = "offline_leiste:halt_online";');
    expect(LEISTE).toContain("return schalterAn(HALT_ONLINE_SCHALTER); } catch { return false; }");
    expect(LEISTE.match(/haltOnlineAn\(\)/g), "le Schalter n'est lu qu'à un seul endroit").toHaveLength(1);
    expect(LEISTE).not.toContain("if (online && !wartend && !nichtGesendet && !fremd.length) return null;");
    expect(LEISTE).toContain("background: online ? C.amber : C.slate");
    expect(LEISTE, "le bouton n'existe qu'en ligne, donc plus jamais").toContain("{online && wartend > 0 &&");
  });
});

// ============================================================
//  22.10.2026, relu AVANT la production (question de la fenêtre CPU : « y a-t-il
//  un cas où le côté perdant n'est PAS retenu ? »). Quatre trous refermés, joués
//  ici avec un Verlauf qu'on peut couper et un disque qu'on peut remplir :
//   ⑧ deux collisions de suite sur la même clé : les DEUX valeurs perdantes restent ;
//   ⑨ ni disque ni Verlauf : rien ne part, la saisie attend le tour suivant ;
//   ⑩ Verlauf coupé seul : la ligne attend et repart, ENTIÈRE (pas 400 signes).
// ============================================================
describe("urgence 22.10 · le côté perdant est TOUJOURS retenu", () => {
  let zeilen, journalAus, platteVoll;
  beforeEach(async () => {
    zeilen = []; journalAus = false; platteVoll = false;
    const m = new Map();
    vi.stubGlobal("localStorage", {
      getItem: (k) => (m.has(k) ? m.get(k) : null),
      setItem: (k, v) => { if (platteVoll && k === "ausstand:ueberschrieben") throw new Error("QuotaExceededError"); m.set(k, String(v)); },
      removeItem: (k) => m.delete(k),
    });
    vi.resetModules();
    vi.doMock("../lib/verlauf.js", () => ({
      logEreignis: async (z) => { if (journalAus) throw new Error("Verlauf nicht erreichbar"); zeilen.push(z); },
    }));
    S = await import("../lib/storage.js");
    S.setDemo(false);
    window.storage = W.teamSpeicher;
  });
  afterEach(() => { vi.doUnmock("../lib/verlauf.js"); });

  const kollision = async (vorher, meins, fremd) => {
    W.wirf(NETZ());
    await S.sSet(K, meins);
    W.heile();
    W.fremdSchreibt(K, fremd);
    return S.ausstandSenden();
  };

  it("⑧ deux collisions de suite sur la même clé : les deux valeurs perdantes restent", async () => {
    W.legeAn(K, { km: 1000 });
    await S.sGet(K, null);
    await kollision(null, { km: 1250 }, { km: 1100 });
    await S.sGet(K, null);
    await kollision(null, { km: 1300 }, { km: 1150 });
    expect(W.wert(K)).toEqual({ km: 1300 });
    const liste = S.ueberschriebeneWerte()[K];
    expect(liste.map((x) => JSON.parse(x.json).km), "la première n'est plus effacée par la seconde").toEqual([1100, 1150]);
  });

  it("⑨ ni disque ni Verlauf : la fusion ne part PAS, la saisie attend ; tout revenu, elle part", async () => {
    W.legeAn(K, { km: 1000 });
    await S.sGet(K, null);
    platteVoll = true; journalAus = true;
    const r = await kollision(null, { km: 1250 }, { km: 1100 });
    expect(r.gesendet, "aucune trace possible : rien n'est remplacé").toBe(0);
    expect(W.wert(K), "le serveur n'a pas bougé").toEqual({ km: 1100 });
    expect(S.ausstehendeSchreibungen().map((x) => x.key), "la saisie attend, entière").toEqual([K]);
    platteVoll = false; journalAus = false;
    expect((await S.ausstandSenden()).gesendet, "au tour suivant, elle part").toBe(1);
    expect(W.wert(K)).toEqual({ km: 1250 });
  });

  it("⑩ Verlauf coupé seul : la fusion part (l'appareil a la trace), la ligne attend et repart ENTIÈRE", async () => {
    const lang = "x".repeat(1000);
    W.legeAn(K, { km: 1000, notiz: "a" });
    await S.sGet(K, null);
    journalAus = true;
    const r = await kollision(null, { km: 1000, notiz: lang }, { km: 1000, notiz: "vom Büro" });
    expect(r.gesendet).toBe(1);
    expect(zeilen, "rien n'a pu s'écrire au Verlauf").toHaveLength(0);
    journalAus = false;
    expect(await S.spurNachholen(), "la ligne en attente repart").toBe(1);
    const z = zeilen.find((x) => x.aktion === "ausstand_automatisch_zusammengefuehrt");
    expect(z, "elle est au Verlauf").toBeTruthy();
    const u = z.details.ueberschrieben[0];
    expect(u.pfad).toBe("notiz");
    expect(JSON.parse(u.vorher), "la valeur perdante, lisible par le collègue").toBe("vom Büro");
    expect(JSON.parse(u.nachher).length, "et la gagnante ENTIÈRE, pas 400 signes").toBe(1000);
    expect(await S.spurNachholen(), "plus rien n'attend").toBe(0);
  });
});

// ============================================================
//  22.10.2026, ESSAI RÉEL À DEUX CLIENTS (staging, 09:20-09:37 UTC) : deux
//  défauts que les doublures ne voyaient pas, rejoués ici.
//   ⑪ un Verlauf qui ne répond JAMAIS ne fige plus la file ;
//   ⑫ les clés à lignes ajoutées se fusionnent par UNION, même sans lecture
//      de départ (les archives n'ont pas de miroir) ; ⑬ leurs compteurs
//      s'additionnent.
// ============================================================
describe("urgence 22.10 · essai réel : rien ne fige la file, aucune ligne ne se perd", () => {
  let haengt, zeilen, platteVoll;
  beforeEach(async () => {
    haengt = false; zeilen = []; platteVoll = false;
    const m = new Map();
    vi.stubGlobal("localStorage", {
      getItem: (k) => (m.has(k) ? m.get(k) : null),
      setItem: (k, v) => { if (platteVoll && k === "ausstand:ueberschrieben") throw new Error("QuotaExceededError"); m.set(k, String(v)); },
      removeItem: (k) => m.delete(k),
    });
    vi.resetModules();
    vi.doMock("../lib/verlauf.js", () => ({
      logEreignis: (z) => (haengt ? new Promise(() => {}) : (zeilen.push(z), Promise.resolve())),
    }));
    S = await import("../lib/storage.js");
    S.setDemo(false);
    window.storage = W.teamSpeicher;
  }, 60000);   // C2-ROUGES-SUITE (21.12) : réimport complet de lib/storage.js après resetModules ; > 20 s sous la charge de la suite (mesure 21.12)
  afterEach(() => { vi.doUnmock("../lib/verlauf.js"); });

  const offen = () => JSON.parse(localStorage.getItem("ausstand:spur-offen") || "[]");

  it("⑪ a · Verlauf figé après l'envoi : la file se vide quand même, la ligne attend", async () => {
    const K2 = "state:fahrtenbuch2";
    W.legeAn(K, { km: 1000, notiz: "a" }); W.legeAn(K2, { km: 5 });
    await S.sGet(K, null); await S.sGet(K2, null);
    haengt = true;
    W.wirf(NETZ());
    await S.sSet(K, { km: 1000, notiz: "meins" });
    await S.sSet(K2, { km: 6 });
    W.heile();
    W.fremdSchreibt(K, { km: 1000, notiz: "vom Büro" });
    const r = await S.ausstandSenden();
    expect(r.gesendet, "les deux clés partent, le journal figé ne retient rien").toBe(2);
    expect(S.ausstehendeSchreibungen()).toEqual([]);
    expect(offen().map((z) => z.aktion), "la ligne de la fusion attend son tour").toEqual(["ausstand_automatisch_zusammengefuehrt"]);
    haengt = false;
    expect(await S.spurNachholen(), "la ligne figée a atteint sa borne (5 s), puis elle repart").toBe(1);
    expect(offen()).toEqual([]);
    expect(zeilen.map((z) => z.aktion)).toEqual(["ausstand_automatisch_zusammengefuehrt"]);
  }, 20000);

  it("⑪ b · ni disque ni Verlauf (figé) : la clé attend, les AUTRES partent quand même", async () => {
    const K2 = "state:fahrtenbuch2";
    W.legeAn(K, { km: 1000 }); W.legeAn(K2, { km: 5 });
    await S.sGet(K, null); await S.sGet(K2, null);
    haengt = true; platteVoll = true;
    W.wirf(NETZ());
    await S.sSet(K, { km: 1250 });
    await S.sSet(K2, { km: 6 });
    W.heile();
    W.fremdSchreibt(K, { km: 1100 });
    const r = await S.ausstandSenden();   // borne du Verlauf : 5 s, en vrai temps
    expect(r.gesendet, "la clé sans trace possible attend ; l'autre est partie").toBe(1);
    expect(W.wert(K2)).toEqual({ km: 6 });
    expect(W.wert(K), "le serveur n'a pas été remplacé sans trace").toEqual({ km: 1100 });
    expect(S.ausstehendeSchreibungen().map((x) => x.key)).toEqual([K]);
  }, 20000);

  it("⑫ une tranche d archive (sans miroir, donc sans lecture de départ) : la ligne de chacun reste (union)", async () => {
    const L = "state:eventlog_archiv_tag_2026-10-22";
    W.legeAn(L, [{ id: "a", ts: "2026-10-22T09:00:00Z" }]);
    await S.sGet(L, []);
    W.wirf(NETZ());
    await S.sSet(L, [{ id: "a", ts: "2026-10-22T09:00:00Z" }, { id: "mein", ts: "2026-10-22T09:21:00Z" }]);
    W.heile();
    W.fremdSchreibt(L, [{ id: "a", ts: "2026-10-22T09:00:00Z" }, { id: "buero", ts: "2026-10-22T09:22:00Z" }], "2026-10-22T09:22:00Z");
    expect((await S.ausstandSenden()).gesendet).toBe(1);
    expect(W.wert(L).map((e) => e.id).sort(), "aucune ligne ne chasse l'autre").toEqual(["a", "buero", "mein"]);
  });

  it("⑫ bis · liste vide au serveur (rotation du jour) : ma ligne n'est pas perdue", async () => {
    const L = "state:eventlog";
    W.legeAn(L, [{ id: "a" }]);
    await S.sGet(L, []);
    W.wirf(NETZ());
    await S.sSet(L, [{ id: "a" }, { id: "mein" }]);
    W.heile();
    W.fremdSchreibt(L, [], new Date(Date.now() + 60000).toISOString());   // même PLUS RÉCENT que ma saisie
    expect((await S.ausstandSenden()).gesendet).toBe(1);
    expect(W.wert(L).map((e) => e.id)).toContain("mein");
  });

  it("⑫ ter · les fonctions pures : union par numéro, conflit d'une même ligne nommé", () => {
    const { wert, konflikte } = S.zeilenVereinigen([{ id: 1, t: "m" }, { id: 3 }], [{ id: 1, t: "s" }, { id: 2 }], { meinsGewinnt: false });
    expect(wert).toEqual([{ id: 1, t: "s" }, { id: 2 }, { id: 3 }]);
    expect(konflikte.map((k) => k.pfad)).toEqual(["[1]"]);
  });

  it("⑬ state:eventlog_stand : les compteurs s'additionnent, ils ne se choisissent pas", async () => {
    const Z = "state:eventlog_stand";
    W.legeAn(Z, { anzahl: 10, stand: "2026-10-22T09:00:00Z" });
    await S.sGet(Z, null);
    W.wirf(NETZ());
    await S.sSet(Z, { anzahl: 11, stand: "2026-10-22T09:21:00Z" });
    W.heile();
    W.fremdSchreibt(Z, { anzahl: 12, stand: "2026-10-22T09:22:00Z" }, "2026-10-22T09:22:00Z");
    expect((await S.ausstandSenden()).gesendet).toBe(1);
    expect(W.wert(Z), "dix, plus deux au bureau, plus un chez moi").toEqual({ anzahl: 13, stand: "2026-10-22T09:22:00Z" });
  });
});
