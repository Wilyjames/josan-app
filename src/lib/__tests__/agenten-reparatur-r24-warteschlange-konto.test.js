// ============================================================
//  03.09.2026 — RÉPARATION R24 · A10⑧ : LA FILE HORS LIGNE PORTE SON COMPTE.
//
//  LE DÉFAUT MESURÉ (DOSSIERS/R24.md, A10⑧, VERBATIM) : « la file d'attente
//  hors ligne n'est liée à AUCUN compte — `AUSSTAND_KEY = "ausstand:schreiben"`
//  est une clef GLOBALE du téléphone, et `sitzungBeenden()` ne la touche pas.
//  Mesure : la saisie de l'homme d'AVANT repart au démarrage suivant, sous la
//  session de celui d'APRÈS. »
//
//  LA RÈGLE POSÉE. Chaque entrée porte l'identifiant du compte connecté à
//  l'instant de l'écriture. Au rejeu, SEULES les entrées du compte connecté
//  partent ; celles d'un autre compte restent en attente, visibles (compte,
//  nombre), et repartent quand CE compte revient. Un changement de compte ne
//  perd rien et ne mélange rien.
//
//  CE QUI EST MESURÉ ICI, JAMAIS SUPPOSÉ : le contenu RÉEL du disque feint,
//  la valeur RÉELLEMENT arrivée au serveur, et le nombre d'écritures. Le
//  téléphone est un vrai téléphone de chantier : il passe de main en main
//  sans jamais être rechargé entre deux (le module reste monté), puis on
//  rejoue le cas où l'app est REDÉMARRÉE (le disque seul parle).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const TUNNEL = () => new TypeError("Failed to fetch");
const A = "u-aaaa-1111";   // le propriétaire
const B = "u-bbbb-2222";   // l'homme d'APRÈS

/** Un magasin d'équipe qu'on pilote, AVEC son identité de session. */
function stubWelt() {
  const lager = new Map();
  const schreibungen = [];
  let wirft = null;
  let konto = null;
  const teamSpeicher = {
    kontoId() { return konto; },
    async get(k) { if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v, erw) { if (wirft) throw wirft; schreibungen.push({ k, v, erw, von: konto }); lager.set(k, v); return { version: 2 }; },
    async sitzungBeenden() { konto = null; },
    subscribe() { return () => {}; },
  };
  return {
    lager, schreibungen, teamSpeicher,
    wirf: (e) => { wirft = e; }, heile: () => { wirft = null; },
    anmelden: (id) => { konto = id; },
  };
}
function stubLocalStorage(voll = false) {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (voll) throw new Error("QuotaExceededError"); m.set(k, String(v)); },
    removeItem: (k) => m.delete(k), _m: m,
  };
}

describe("R24 · A10⑧ — le téléphone qui passe de main en main", () => {
  let welt, ls, S;
  beforeEach(async () => {
    welt = stubWelt(); ls = stubLocalStorage();
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("① la saisie hors ligne est SIGNÉE du compte qui l'a tapée", async () => {
    welt.anmelden(A);
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { euro: 87.45, von: "Mitarbeiter A" });

    const platte = JSON.parse(ls.getItem("ausstand:schreiben"));
    expect(Object.keys(platte)).toEqual(["state:tankbeleg"]);
    expect(platte["state:tankbeleg"].konto, "la file sait de QUI est cette saisie").toBe(A);
  });

  it("② LA PREUVE — A écrit hors ligne, B se connecte : rien de A ne part sous B", async () => {
    // A tape son Tankbeleg dans le tunnel.
    welt.anmelden(A);
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { euro: 87.45, von: "Mitarbeiter A" });
    expect(S.ausstehendeSchreibungen(), "une saisie attend pour A").toHaveLength(1);

    // A se déconnecte. Le téléphone change de main, le réseau revient.
    await window.storage.sitzungBeenden();
    welt.heile();
    welt.anmelden(B);

    const r = await S.ausstandSenden();
    expect(welt.schreibungen, "AUCUNE écriture serveur : rien de A ne part sous B").toHaveLength(0);
    expect(r.gesendet).toBe(0);

    // Rien n'est perdu, et rien ne ment : la file de B est vide, celle de A
    // attend, et elle se NOMME (compte, nombre).
    expect(S.ausstehendeSchreibungen(), "B ne voit pas la saisie d'un autre").toHaveLength(0);
    expect(S.ausstehendeFremdeKonten()).toEqual([{ konto: A, anzahl: 1 }]);
  });

  it("③ B écrit sans mélange, et sa saisie part signée B", async () => {
    welt.anmelden(A);
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { euro: 87.45, von: "Mitarbeiter A" });
    await window.storage.sitzungBeenden();
    welt.anmelden(B);

    // B tape la sienne, toujours hors ligne, puis le réseau revient.
    await S.sSet("state:tankbeleg", { euro: 12.30, von: "Mitarbeiter B" });
    expect(S.ausstehendeSchreibungen(), "B ne voit que la sienne").toHaveLength(1);
    welt.heile();
    const r = await S.ausstandSenden();

    expect(r.gesendet).toBe(1);
    expect(welt.schreibungen, "UNE écriture, celle de B").toHaveLength(1);
    expect(JSON.parse(welt.schreibungen[0].v))
      .toEqual({ euro: 12.30, von: "Mitarbeiter B" });
    expect(welt.schreibungen[0].von, "et elle part sous la session de B").toBe(B);
    // Celle de A n'a été ni envoyée, ni écrasée par celle de B.
    expect(S.ausstehendeFremdeKonten()).toEqual([{ konto: A, anzahl: 1 }]);
  });

  it("④ A revient : SA file repart, signée A, avec sa valeur intacte", async () => {
    welt.anmelden(A);
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { euro: 87.45, von: "Mitarbeiter A" });
    await window.storage.sitzungBeenden();
    welt.anmelden(B);
    await S.sSet("state:tankbeleg", { euro: 12.30, von: "Mitarbeiter B" });
    welt.heile();
    await S.ausstandSenden();

    // A reprend son téléphone.
    await window.storage.sitzungBeenden();
    welt.anmelden(A);
    expect(S.ausstehendeSchreibungen(), "sa saisie l'attendait").toHaveLength(1);
    expect(S.ausstehendeFremdeKonten(), "et plus rien n'est étranger").toEqual([]);

    expect((await S.ausstandSenden()).gesendet, "rien ne repart seul au retour").toBe(0);   // H2-ter · 1 (06.11.2026, plan accepté, gate-sweep §13.8) : au retour du compte, rien ne repart seul — « Prüfen & senden » d'abord
    for (const x of S.ausstehendeSchreibungen()) expect(S.ausstandBestaetigen(x.key)).toBe(true);
    const r = await S.ausstandSenden();
    expect(r.gesendet).toBe(1);
    expect(welt.schreibungen).toHaveLength(2);
    expect(JSON.parse(welt.schreibungen[1].v), "sa valeur, à l'octet")
      .toEqual({ euro: 87.45, von: "Mitarbeiter A" });
    expect(welt.schreibungen[1].von, "signée A, et par personne d'autre").toBe(A);
    expect(S.ausstehendeSchreibungen(), "la file est vide").toHaveLength(0);
  });

  it("⑤ le REDÉMARRAGE de l'app ne rejoue rien au mauvais compte", async () => {
    // Le cas du dossier, mot pour mot : « le montage suivant
    // (`ausstandBeimStart`) rejoue la saisie de l'homme d'AVANT ».
    welt.anmelden(A);
    welt.wirf(TUNNEL());
    await S.sSet("state:lohnsaetze", { P1: 18 });
    await window.storage.sitzungBeenden();

    // L'app redémarre : le module est neuf, seul le DISQUE parle.
    vi.resetModules();
    welt.heile();
    welt.anmelden(B);
    const S2 = await import("../storage.js");
    S2.setDemo(false);
    const r = await S2.ausstandBeimStart();

    expect(r.gesendet, "rien ne repart sous celui d'APRÈS").toBe(0);
    expect(welt.schreibungen, "aucune écriture serveur au démarrage de B").toHaveLength(0);
    expect(S2.ausstehendeFremdeKonten()).toEqual([{ konto: A, anzahl: 1 }]);

    // …et A, lui, la retrouve entière au sien.
    welt.anmelden(A);
    expect((await S2.ausstandSenden()).gesendet, "rien ne repart seul au retour").toBe(0);   // H2-ter · 1 (06.11.2026, plan accepté, gate-sweep §13.8) : au retour du compte, rien ne repart seul — « Prüfen & senden » d'abord
    for (const x of S2.ausstehendeSchreibungen()) expect(S2.ausstandBestaetigen(x.key)).toBe(true);
    const rA = await S2.ausstandSenden();
    expect(rA.gesendet).toBe(1);
    expect(JSON.parse(welt.schreibungen[0].v)).toEqual({ P1: 18 });
    expect(welt.schreibungen[0].von).toBe(A);
  });
});

describe("R24 · A10⑧ — les bords : personne, l'ancien monde, et le disque plein", () => {
  let welt, ls, S;
  async function monter(voll = false) {
    welt = stubWelt(); ls = stubLocalStorage(voll);
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    S = await import("../storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
  }
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("⑥ un hôte qui ne sait pas dire QUI : la file se comporte exactement comme avant", async () => {
    await monter();
    delete welt.teamSpeicher.kontoId;   // mode local, banc sans auth, page ancienne
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { euro: 5 });
    const platte = JSON.parse(ls.getItem("ausstand:schreiben"));
    expect(platte["state:tankbeleg"].konto, "rien n'est marqué").toBeUndefined();
    expect(ls.getItem("ausstand:fremd"), "et rien n'est garé").toBeNull();

    welt.heile();
    expect((await S.ausstandSenden()).gesendet, "elle repart, comme avant").toBe(1);
  });

  // H2-ter · 3 (06.11.2026, plan accepté par le coordinateur, gate-sweep §13.8) : le contrat d'avant
  // (« repart pour qui que ce soit ») envoyait une entrée sans signature sous le compte CONNECTÉ.
  // Elle est désormais GARÉE (konto_unbekannt), visible, et part sur le geste de celui qui l'assume.
  it("⑦ une entrée d'AVANT ce jour (sans marque) ne part pas seule ; « Prüfen & senden » la relâche", async () => {
    await monter();
    ls.setItem("ausstand:schreiben", JSON.stringify({
      "state:alt": { json: JSON.stringify({ a: 1 }), ts: 1, grund: "netz" },
    }));
    vi.resetModules();
    const S2 = await import("../storage.js");
    S2.setDemo(false);
    welt.anmelden(B);
    expect((await S2.ausstandSenden()).gesendet, "pas envoyée sous le compte connecté sans geste").toBe(0);
    expect(S2.ausstehendeSchreibungen().find((x) => x.key === "state:alt").wartetAufBestaetigung).toBe(true);
    expect(S2.ausstandBestaetigen("state:alt")).toBe(true);
    expect((await S2.ausstandSenden()).gesendet, "partie sur le geste").toBe(1);
  });

  it("⑧ un hôte dont `kontoId` jette ne fait tomber aucune écriture", async () => {
    await monter();
    welt.teamSpeicher.kontoId = () => { throw new Error("boom"); };
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { euro: 5 });
    expect(S.ausstehendeSchreibungen(), "la saisie est en file, pas perdue").toHaveLength(1);
  });

  it("⑨ disque plein : ce qui ne peut pas être garé n'est PAS envoyé pour autant", async () => {
    // On remplit la file en mémoire sous A, puis le disque refuse tout : la
    // mise à l'écart ne peut pas s'écrire. Le garde du rejeu tient quand même.
    await monter();
    welt.anmelden(A);
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { euro: 87.45 });
    ls.setItem = () => { throw new Error("QuotaExceededError"); };

    welt.heile();
    welt.anmelden(B);
    const r = await S.ausstandSenden();
    expect(welt.schreibungen, "rien ne part sous B").toHaveLength(0);
    expect(r.fremd, "et le fait est compté, pas tu").toBe(1);
    expect(S.ausstehendeFremdeKonten()).toEqual([{ konto: A, anzahl: 1 }]);
  });
});
