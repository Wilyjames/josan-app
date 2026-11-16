// ============================================================
//  VT10F · G8 · §5 DU CONTRAT — OFFLINE / ACCOUNT-ISOLATION.
//
//  Récit exact du contrat : « T04 fait une action hors ligne, se
//  déconnecte, un autre se connecte → l'ancienne queue ne rejoue JAMAIS
//  sous la nouvelle identité. »
//
//  Porte testée : `src/lib/storage.js` (R24/A10⑧ — `kontoAngleichen`,
//  `ausstehendeFremdeKonten`, `ausstandBeimStart`). Même pattern que
//  `src/lib/__tests__/agenten-reparatur-r24-warteschlange-konto.test.js`
//  et le banc A10⑧ de `agenten-axe-r24-a2-die-ziffer-durch-den-tunnel
//  .test.js`, rejoué ICI avec les DEUX identités réelles du monde VT10F :
//  T04 (TR, Offline-MA — §2 du contrat) et T01 (DE, Sakra), le téléphone de
//  chantier qui passe de main en main.
//
//  À BLANC, HORS `weltBauen()` — même raison que le banc voisin
//  (`vt10f-g8-offline-queue-reconnect.test.js`) : la file P8 et son
//  cloisonnement par compte ne s'arment qu'en mode équipe.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { DATENSATZ } from "../welt/welt.js";

const T04 = DATENSATZ.mitarbeiter.find((m) => m.id === "t04" || m.testRolle === "T04");
const T01 = DATENSATZ.mitarbeiter.find((m) => m.id === "t01" || m.testRolle === "T01");
const KONTO_T04 = T04 ? T04.id : "t04";
const KONTO_T01 = T01 ? T01.id : "t01";

const TUNNEL = () => new TypeError("Failed to fetch");

function stubWelt(kontoInitial) {
  const lager = new Map();
  const schreibungen = [];
  let wirft = null;
  let konto = kontoInitial;
  const teamSpeicher = {
    kontoId: () => konto,
    sitzungBeenden() { konto = null; },
    async get(k) { if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v, erw) { if (wirft) throw wirft; schreibungen.push({ k, v, erw, konto }); lager.set(k, v); return { version: 2 }; },
    subscribe() { return () => {}; },
  };
  return {
    lager, schreibungen, teamSpeicher,
    wirf: (e) => { wirft = e; }, heile: () => { wirft = null; },
    connecter: (id) => { konto = id; },
  };
}
function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

describe("§5 · Offline/Account-Isolation — le téléphone de chantier, T04 puis T01", () => {
  let welt, ls, S;
  beforeEach(async () => {
    welt = stubWelt(KONTO_T04); ls = stubLocalStorage();
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    S = await import("../../../lib/storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("① T04 saisit hors ligne — la file signe l'entrée de SON compte", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:fuelreq", { euro: 87.45, von: T04 ? T04.name : "T04" });
    const surDisque = JSON.parse(ls.getItem("ausstand:schreiben"));
    expect(Object.keys(surDisque)).toEqual(["state:fuelreq"]);
    expect(surDisque["state:fuelreq"].konto, "la file sait que c'est T04").toBe(KONTO_T04);
  });

  it("② T04 se déconnecte — rien n'est perdu, l'entrée reste garée", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:fuelreq", { euro: 87.45 });
    const avant = JSON.parse(ls.getItem("ausstand:schreiben"));

    await window.storage.sitzungBeenden();

    expect(JSON.parse(ls.getItem("ausstand:schreiben")), "logout ne détruit rien").toEqual(avant);
  });

  it("③ T01 se connecte sur le MÊME téléphone — la saisie de T04 NE REJOUE JAMAIS sous lui", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:fuelreq", { euro: 87.45, von: "T04" });
    await window.storage.sitzungBeenden();

    welt.heile();               // le réseau revient…
    welt.connecter(KONTO_T01);  // …et c'est T01 qui ouvre l'app.

    const r = await S.ausstandBeimStart();

    expect(r.gesendet, "la saisie de T04 ne part PAS sous T01").toBe(0);
    expect(welt.schreibungen, "aucune écriture serveur au nom de T01 pour cette saisie").toHaveLength(0);
  });

  it("④ ce que T01 ne verra jamais est NOMMÉ, pas jeté — `ausstehendeFremdeKonten`", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:fuelreq", { euro: 87.45 });
    await window.storage.sitzungBeenden();
    welt.heile();
    welt.connecter(KONTO_T01);
    await S.ausstandBeimStart();

    expect(S.ausstehendeFremdeKonten()).toEqual([{ konto: KONTO_T04, anzahl: 1 }]);
    // Et la file ACTIVE de T01 (la sienne) reste vide — pas un chiffre volé.
    expect(S.ausstehendeSchreibungen()).toHaveLength(0);
  });

  it("⑤ F5 pendant que T01 est connecté — l'isolation tient AUSSI après un rechargement", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:fuelreq", { euro: 87.45 });
    await window.storage.sitzungBeenden();
    welt.heile();
    welt.connecter(KONTO_T01);
    await S.ausstandBeimStart();

    // Le F5 : nouvelle instance du module, même disque, T01 toujours connecté.
    vi.resetModules();
    const S2 = await import("../../../lib/storage.js");
    S2.setDemo(false);
    window.storage = welt.teamSpeicher;

    expect(S2.ausstehendeSchreibungen(), "T01 ne voit toujours rien de T04 après F5").toHaveLength(0);
    expect(S2.ausstehendeFremdeKonten()).toEqual([{ konto: KONTO_T04, anzahl: 1 }]);
  });

  it("⑥ T04 revient sur le même téléphone — SA saisie part enfin, signée de lui", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:fuelreq", { euro: 87.45, von: "T04" });
    await window.storage.sitzungBeenden();
    welt.heile();
    welt.connecter(KONTO_T01);
    await S.ausstandBeimStart(); // T01 : rien à envoyer

    welt.connecter(KONTO_T04);   // T04 reprend le téléphone
    expect((await S.ausstandSenden()).gesendet, "rien ne repart seul au retour").toBe(0);   // H2-ter · 1 (06.11.2026, plan accepté, gate-sweep §13.8) : au retour du compte, rien ne repart seul — « Prüfen & senden » d'abord
    for (const x of S.ausstehendeSchreibungen()) expect(S.ausstandBestaetigen(x.key)).toBe(true);
    const r = await S.ausstandSenden();

    expect(r.gesendet, "la saisie de T04 part enfin, sous son propre retour").toBe(1);
    expect(welt.schreibungen).toHaveLength(1);
    expect(welt.schreibungen[0].konto, "l'écriture serveur porte bien l'identité de T04").toBe(KONTO_T04);
    expect(JSON.parse(welt.schreibungen[0].v).von).toBe("T04");
    expect(S.ausstehendeFremdeKonten(), "plus rien de garé une fois rendu").toEqual([]);
  });
});
