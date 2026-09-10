// ============================================================
//  VT10F · G8 · MODULE 23 (PWA/Offline/Session) — LA FILE HORS LIGNE,
//  LE RECONNECT, ET LE F5.
//
//  Cadre : docs/AUTOPILOT/VT10F/CONTRAT.md §3 (module 23) et §6 (sortie
//  d'agent). Porte testée : `src/lib/storage.js` — `sSet`/`sGet`,
//  `ausstehendeSchreibungen`, `ausstandSenden`, `ausstandBeimStart`. C'est
//  la primitive la plus basse de la maison (§1 : « Jamais un `sSet` direct
//  sur une clef métier » — ici on EST la porte qu'on teste, exactement
//  comme `agenten-reparatur-r24-warteschlange-konto.test.js` et
//  `agenten-axe-r24-a2-die-ziffer-durch-den-tunnel.test.js`, dont ce banc
//  reprend le pattern (§1 du contrat : copier, pas réinventer).
//
//  HORS PÉRIMÈTRE DE `weltBauen()`, ET C'EST VOULU. Le monde VT10F est « à
//  blanc » (DEMO=true, MEM, aucun `window.storage`) — la file P8 et le CAS
//  ne s'arment qu'en MODE ÉQUIPE (`!DEMO && istTeamModus()`). G7 l'a déjà
//  nommé sans le jouer (`vt10f-diagnose-admin.test.js`, § HORS PÉRIMÈTRE).
//  Ce banc-ci EST la mesure manquante : `weltBauen()` n'est donc PAS appelé
//  — `welt.js` n'est importé que pour les IDENTITÉS réelles du monde (T04,
//  l'Offline-MA du contrat §2), pas pour son sol MEM/DEMO.
//
//  ACTEUR : T04 (TR), « Offline-MA · queue, reconnect, changement de
//  compte » — le profil que le contrat nomme nommément pour ce module.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { DATENSATZ } from "../welt/welt.js";

const T04 = DATENSATZ.mitarbeiter.find((m) => m.id === "t04" || m.testRolle === "T04");
const KONTO_T04 = T04 ? T04.id : "t04";

const TUNNEL = () => new TypeError("Failed to fetch");

/** Un magasin d'équipe qu'on pilote — même contrat que `src/supabase.js`
 *  après migration (une version par ligne, `set` conditionnel). */
function stubWelt() {
  const lager = new Map();
  const schreibungen = [];
  let wirft = null;
  const teamSpeicher = {
    kontoId: () => KONTO_T04,
    sitzungBeenden() {},
    async get(k) { if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v, erw) { if (wirft) throw wirft; schreibungen.push({ k, v, erw }); lager.set(k, v); return { version: 2 }; },
    subscribe() { return () => {}; },
  };
  return { lager, schreibungen, teamSpeicher, wirf: (e) => { wirft = e; }, heile: () => { wirft = null; } };
}
function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}

describe("Module 23 · file hors ligne — T04 saisit une Kraftstoff-Anfrage dans le tunnel", () => {
  let welt, ls, S;
  beforeEach(async () => {
    welt = stubWelt(); ls = stubLocalStorage();
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    S = await import("../../../lib/storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("① la saisie hors ligne de T04 est ANNONCÉE mise en attente, et survit au disque", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:fuelreq", { maId: KONTO_T04, betragVorschlag: 42.5, quelle: "VT10F-G8-T04" });

    const file = S.ausstehendeSchreibungen();
    expect(file.map((x) => x.key)).toEqual(["state:fuelreq"]);
    expect(file[0].grund, "un tunnel : elle repartira seule").toBe("netz");
    expect(file[0].nurImSpeicher, "le disque l'a bien prise").toBe(false);
    expect(welt.schreibungen, "rien n'est parti pendant le tunnel").toHaveLength(0);
  });

  it("② F5 — un rechargement immédiat retrouve la saisie, pas un écran vide", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:fuelreq", { maId: KONTO_T04, betragVorschlag: 42.5 });

    // Le F5 : une PAGE NEUVE — nouvelle instance du module, MÊME disque
    // (le `localStorage` feint n'est pas vidé), même magasin d'équipe.
    vi.resetModules();
    const S2 = await import("../../../lib/storage.js");
    S2.setDemo(false);
    window.storage = welt.teamSpeicher;

    const file = S2.ausstehendeSchreibungen();
    expect(file.map((x) => x.key), "la file P8 survit au rechargement").toEqual(["state:fuelreq"]);
    // L'écran relit la valeur SAISIE, pas le vide du serveur ni un état d'avant.
    expect(await S2.sGet("state:fuelreq", null)).toEqual({ maId: KONTO_T04, betragVorschlag: 42.5 });
  });

  it("③ retour du réseau — la file part UNE fois, et se vide entièrement", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:fuelreq", { maId: KONTO_T04, betragVorschlag: 42.5 });
    welt.heile();

    const r = await S.ausstandSenden();
    expect(r.gesendet).toBe(1);
    expect(r.offen, "plus rien n'attend").toBe(0);
    expect(welt.schreibungen, "une seule écriture serveur").toHaveLength(1);
    expect(JSON.parse(welt.schreibungen[0].v)).toEqual({ maId: KONTO_T04, betragVorschlag: 42.5 });
    expect(S.ausstehendeSchreibungen()).toHaveLength(0);
  });

  it("④ le retour du réseau ne dépend pas d'un geste : `beimStartSenden` rouvre la file au montage", () => {
    // `ausstandBeimStart` (appelé UNE fois par page) : si le monde démarre
    // déjà EN LIGNE avec une file non vide (le cas du tunnel nocturne suivi
    // d'une réouverture au bureau), la file part SANS attendre `online`.
    expect(S.beimStartSenden({ team: true, online: true, offen: 3, schonGesendet: false })).toBe(true);
    expect(S.beimStartSenden({ team: true, online: true, offen: 0, schonGesendet: false }),
      "rien à réveiller").toBe(false);
    expect(S.beimStartSenden({ team: true, online: false, offen: 3, schonGesendet: false }),
      "hors ligne : `online` s'en chargera plus tard").toBe(false);
  });

  it("⑤ LOGOUT pendant le tunnel — se déconnecter ne perd RIEN de ce qui attend", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:fuelreq", { maId: KONTO_T04, betragVorschlag: 42.5 });
    const avant = JSON.parse(ls.getItem("ausstand:schreiben"));

    await window.storage.sitzungBeenden(); // le geste "Logout"

    expect(JSON.parse(ls.getItem("ausstand:schreiben")), "la déconnexion ne touche pas la file")
      .toEqual(avant);
    expect(S.ausstehendeSchreibungen()).toHaveLength(1);
  });

  it("⑥ trois déclencheurs du même retour réseau dans le même tick : une seule écriture (module 23, pas un doublon)", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:fuelreq", { maId: KONTO_T04, betragVorschlag: 42.5 });
    welt.heile();

    const [a, b, c] = await Promise.all([S.ausstandSenden(), S.ausstandSenden(), S.ausstandBeimStart()]);
    expect(welt.schreibungen).toHaveLength(1);
    expect(a.gesendet + b.gesendet + c.gesendet).toBe(1);
    expect(S.ausstehendeSchreibungen()).toHaveLength(0);
  });
});
