// ============================================================
//  LAUF 4 · K9 · LA GARDE RÉSEAU DU JEU À BLANC (Wortlaut 540, Wortlaut 541).
//
//  Mesure du lot M3, le 12.10.2026, sur la machine de le propriétaire : le jeu à blanc
//  ne cliquait rien et le staging recevait trois écritures à la première
//  passe, parce que l'APP les rejoue d'elle-même en se chargeant.
//
//  Demande du dirigeant de la phase F le même jour : la garde doit refuser
//  TOUTE sortie réseau PAR CONSTRUCTION, pas par une liste de chemins connus,
//  et la preuve doit être la LISTE DES REQUÊTES ABANDONNÉES. Ce banc garde
//  donc trois choses qui, seules, valent une promesse : qu'une seule origine
//  réponde (celle de la copie figée), que le jeu à blanc REFUSE DE DÉMARRER
//  sans garde, et que ce qui sort malgré elle soit mesuré et fasse rougir.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  darfDurch, gardeSetzen, anfrageNotiz, netzBericht, abgewiesenDatei, abgewiesenSchreiben,
  istBasisHost, originVonUrl, gardeMessen, GEMESSENE_SCHREIBPFADE, LESEN_MUSTER,
} from "../../../scripts/v10/lauf4/ecran/netz.mjs";
import { FakeBrowser, neueSzene, fakeState, fakeStateFs } from "../../../scripts/v10/lauf4/ecran/doublure.mjs";

const BASE = "https://sbiwnyrmfroabvnbjslj.supabase.co";
const KOPIE = "http://lauf4.staging.localhost:4609";
const scelle = { basis: KOPIE };
const offen = { basis: KOPIE, lesenOffen: true };

describe("LAUF 4 · K9 · la garde réseau du jeu à blanc", () => {
  it("① scellée : une seule origine répond, et tout le reste est abandonné sans être connu", () => {
    // la copie figée, servie en local : le seul oui
    expect(darfDurch("GET", `${KOPIE}/assets/index-abc.js`, scelle)).toMatchObject({ durch: true });
    expect(darfDurch("POST", `${KOPIE}/x`, scelle).durch).toBe(true);
    // la base, quelle que soit la méthode et le chemin — y compris les cinq
    // chemins d'écriture mesurés par M3, et les LECTURES
    for (const pfad of GEMESSENE_SCHREIBPFADE) {
      for (const m of ["POST", "PATCH", "PUT", "DELETE", "GET"]) {
        const d = darfDurch(m, `${BASE}${pfad}`, scelle);
        expect(d.durch, `${m} ${pfad}`).toBe(false);
        expect(d.grund).toMatch(/seule la copie figée répond/);
      }
    }
    expect(darfDurch("POST", `${BASE}/rest/v1/rpc/plan_woche_lesen`, scelle).durch).toBe(false);
    expect(darfDurch("POST", `${BASE}/auth/v1/token?grant_type=refresh_token`, scelle).durch).toBe(false);
    // UN HÔTE QUE PERSONNE N'A MESURÉ : c'est tout l'intérêt d'être scellé
    expect(darfDurch("GET", "https://nominatim.openstreetmap.org/search", scelle).durch).toBe(false);
    expect(darfDurch("GET", "https://cdn.sheetjs.com/xlsx.mjs", scelle).durch).toBe(false);
    expect(darfDurch("GET", "https://fonts.googleapis.com/css", scelle).durch).toBe(false);
    // un autre port de la même machine n'est pas la copie figée
    expect(darfDurch("GET", "http://lauf4.staging.localhost:5173/x", scelle).durch).toBe(false);
    // une adresse illisible ne part pas : la garde ne laisse pas passer son ignorance
    expect(darfDurch("GET", "pas une adresse", scelle)).toMatchObject({ durch: false, grund: expect.stringMatching(/ne se lit pas ne part pas/) });
    // la copie non nommée ferme tout, au lieu d'ouvrir tout
    expect(darfDurch("GET", `${KOPIE}/x`, {}).durch).toBe(false);
    // ce qui ne sort pas de la machine n'est pas du réseau
    expect(darfDurch("GET", "data:text/plain,abc", scelle).durch).toBe(true);
    expect(darfDurch("GET", "blob:http://lauf4.staging.localhost:4609/u-u-i-d", scelle).durch).toBe(true);
    expect(originVonUrl(`${KOPIE}/a/b?c=1`)).toBe(KOPIE);
  });

  it("② non scellée SUR DEMANDE : les lectures repassent, et le tri ne se fait jamais par la méthode seule", () => {
    // chez Supabase, une lecture se fait en POST dès qu'elle passe par une fonction
    expect(darfDurch("POST", `${BASE}/rest/v1/rpc/plan_woche_lesen`, offen).durch).toBe(true);
    expect(darfDurch("POST", `${BASE}/rest/v1/rpc/lohn_monat_lesen_alle`, offen).durch).toBe(true);
    expect(darfDurch("POST", `${BASE}/rest/v1/rpc/stammdaten_laden`, offen).durch).toBe(true);
    for (const m of ["GET", "HEAD", "OPTIONS"]) expect(darfDurch(m, `${BASE}/rest/v1/app_state?select=*`, offen).durch).toBe(true);
    // la porte des sessions, sans laquelle le jeton ne se rafraîchit plus
    expect(darfDurch("POST", `${BASE}/auth/v1/token?grant_type=refresh_token`, offen).durch).toBe(true);
    // AUCUNE ÉCRITURE, même dans ce mode
    for (const pfad of GEMESSENE_SCHREIBPFADE) expect(darfDurch("POST", `${BASE}${pfad}`, offen).durch).toBe(false);
    expect(darfDurch("PATCH", `${BASE}/rest/v1/app_state`, offen).grund).toMatch(/écriture arrêtée/);
    // et le mode n'ouvre QUE la base : un tiers reste fermé
    expect(darfDurch("GET", "https://nominatim.openstreetmap.org/search", offen).durch).toBe(false);
    expect(istBasisHost("sbiwnyrmfroabvnbjslj.supabase.co")).toBe(true);
    expect(istBasisHost("josan-app-staging.josan-cockpit.workers.dev")).toBe(false);
    expect(LESEN_MUSTER.some((r) => r.test("plan_woche_lesen"))).toBe(true);
    expect(LESEN_MUSTER.some((r) => r.test("glocke_senden"))).toBe(false);
    // chaque oui de ce mode se dénonce comme non scellé
    expect(darfDurch("GET", `${BASE}/rest/v1/app_state`, offen).grund).toMatch(/non scellé/);
  });

  it("③ la note ne porte que les NOMS des paramètres, jamais leurs valeurs", () => {
    const d = darfDurch("POST", `${BASE}/rest/v1/rpc/glocke_senden?apikey=eyJhbGciOiJIUzI1NiJ9.charge.signature&select=*`, scelle);
    const n = anfrageNotiz("POST", `${BASE}/rest/v1/rpc/glocke_senden?apikey=eyJhbGciOiJIUzI1NiJ9.charge.signature&select=*`, d, { geste: "2026-11-26|g1", uhr: "2026-11-26T06:00" });
    expect(n).toMatchObject({
      geste: "2026-11-26|g1", methode: "POST", host: "sbiwnyrmfroabvnbjslj.supabase.co",
      pfad: "/rest/v1/rpc/glocke_senden", abfrage: ["apikey", "select"], blockiert: true,
    });
    expect(JSON.stringify(n)).not.toContain("eyJ");
    expect(JSON.stringify(n)).not.toContain("signature");
    // une adresse illisible garde sa forme, tronquée, et reste bloquée
    expect(anfrageNotiz("GET", "pas une adresse", darfDurch("GET", "pas une adresse", scelle))).toMatchObject({ host: null, blockiert: true });
  });

  it("④ posée sur un contexte, elle route TOUT, abandonne, et compte chaque refus", async () => {
    const browser = new FakeBrowser({ szenen: { "p-rolle-lohn": neueSzene() } });
    const ctx = await browser.newContext({ storageState: fakeState("p-rolle-lohn") });
    const livre = [];
    expect(await gardeSetzen(ctx, (x) => livre.push(x), { basis: KOPIE, geste: () => ({ id: "g1", uhr: "2026-11-26T06:00" }) })).toBe(true);
    expect(ctx.routen[0].filtre).toBe("**/*");                      // tout, pas seulement la base
    expect(await ctx.anfrageSpielen("GET", `${KOPIE}/assets/index.js`)).toBe("continue");
    expect(await ctx.anfrageSpielen("PATCH", `${BASE}/rest/v1/app_state?key=eq.state:lohn`)).toBe("abort");
    expect(await ctx.anfrageSpielen("POST", `${BASE}/rest/v1/rpc/glocke_senden`)).toBe("abort");
    expect(await ctx.anfrageSpielen("POST", `${BASE}/rest/v1/rpc/plan_woche_lesen`)).toBe("abort");
    expect(await ctx.anfrageSpielen("GET", "https://nominatim.openstreetmap.org/search")).toBe("abort");
    // la copie figée ne remplit pas le livre : seul ce qui est refusé y entre
    expect(livre.map((x) => `${x.methode} ${x.host}${x.pfad}`)).toEqual([
      "PATCH sbiwnyrmfroabvnbjslj.supabase.co/rest/v1/app_state",
      "POST sbiwnyrmfroabvnbjslj.supabase.co/rest/v1/rpc/glocke_senden",
      "POST sbiwnyrmfroabvnbjslj.supabase.co/rest/v1/rpc/plan_woche_lesen",
      "GET nominatim.openstreetmap.org/search",
    ]);
    expect(livre.every((x) => x.blockiert && x.geste === "g1")).toBe(true);
    // un contexte sans `route` le DIT, au lieu de laisser croire à une garde
    expect(await gardeSetzen({ konto: "x" }, () => {}, { basis: KOPIE })).toBe(false);
  });

  it("⑤ la preuve est la liste des requêtes abandonnées, groupée par cible, et sans secret", () => {
    const z = (methode, host, pfad, geste, blockiert = true, abfrage = []) => ({ methode, host, pfad, geste, uhr: null, abfrage, grund: "g", blockiert });
    const b = netzBericht({
      tag: "2026-11-26", basis: KOPIE, maschine: "PC-LE PROPRIÉTAIRE", gesten: 48,
      zeilen: [
        z("POST", "x.supabase.co", "/rest/v1/rpc/glocke_senden", "g1"),
        z("POST", "x.supabase.co", "/rest/v1/rpc/glocke_senden", "g2"),
        z("PATCH", "x.supabase.co", "/rest/v1/app_state", "g1", true, ["key"]),
        z("GET", "fonts.googleapis.com", "/css", "g3"),
      ],
    });
    expect(b.modus).toBe("trocken-scelle");
    expect(b.regel).toMatch(/une seule origine répond/);
    expect(b.anzahl).toEqual({ abgewiesen: 4, durchgelassen: 0, ziele: 3, gesten: 48 });
    expect(b.nach_ziel[0]).toMatchObject({ pfad: "/rest/v1/rpc/glocke_senden", zahl: 2, gesten: ["g1", "g2"] });
    expect(b.nach_ziel.map((x) => x.zahl)).toEqual([2, 1, 1]);      // la cible la plus tenace d'abord
    // une sortie malgré la garde est comptée à part : c'est elle qui fait rougir
    const f = netzBericht({ tag: "2026-11-26", basis: KOPIE, zeilen: [z("GET", "x.supabase.co", "/rest/v1/app_state", "g1", false)] });
    expect(f.anzahl).toMatchObject({ abgewiesen: 0, durchgelassen: 1 });
    expect(netzBericht({ tag: "x", basis: KOPIE, lesenOffen: true }).modus).toBe("trocken-lesen-offen");
    // écriture : le chemin est celui du BEWEIS, et un secret arrête tout
    expect(abgewiesenDatei("2026-11-26", { dir: "/tmp/d" })).toBe("/tmp/d/ABGEWIESEN-2026-11-26.json");
    const ecrit = [];
    abgewiesenSchreiben("/tmp/d/ABGEWIESEN-2026-11-26.json", b, { schreiben: (p, t) => ecrit.push([p, t]), mkdir: () => {} });
    expect(JSON.parse(ecrit[0][1]).anzahl.abgewiesen).toBe(4);
    expect(() => abgewiesenSchreiben("/tmp/d/x.json", { ...b, fuite: { authorization: "Bearer eyJhbGciOiJIUzI1NiJ9.a.b" } }, { schreiben: () => { throw new Error("écrit !"); }, mkdir: () => {} }))
      .toThrow(/preuve réseau non écrite/);
  });

  it("⑥ pas par promesse : sans garde, le jeu à blanc ne démarre pas, et ce qui sort est mesuré", async () => {
    const { Spieler } = await import("../../../scripts/v10/lauf4/ecran/spielen.mjs");
    const { KontextPool } = await import("../../../scripts/v10/lauf4/ecran/konten.mjs");
    const fs = fakeStateFs({ "p-rolle-lohn": fakeState("p-rolle-lohn") });
    const bauen = (trocken, browser, lesenOffen = false) => {
      const spieler = new Spieler({ browser, basis: KOPIE, dir: "/tmp/s", trocken, lesenOffen, timeoutMs: 200, haltenMs: 0, log: () => {} });
      spieler.pool = new KontextPool({ browser, basisUrl: KOPIE, dir: "/tmp/s", fs, kontextOpts: spieler.kontextOpts, einrichten: (c, k) => spieler.einrichten(c, k) });
      return spieler;
    };
    // un contexte qui n'accepte pas de route : le jeu à blanc s'arrête là
    const sansRoute = { origin: KOPIE, newContext: async () => ({ addInitScript: async () => {}, on: () => {} }) };
    const halt = bauen(true, sansRoute);
    await expect(halt.pool.fuer("p-rolle-lohn")).rejects.toThrow(/ne peut pas être posée.*ne démarre pas/s);
    expect(halt.netzHalt).toMatch(/n'accepte pas de route/);
    // à blanc : les service workers sont bloqués (Playwright ne route pas leurs
    // requêtes, et l'app en enregistre un en build de production, src/main.jsx:137-141)
    const browser = new FakeBrowser({ szenen: { "p-rolle-lohn": neueSzene() } });
    const t = bauen(true, browser);
    const e = await t.pool.fuer("p-rolle-lohn");
    expect(browser.kontexte[0].opts).toMatchObject({ serviceWorkers: "block" });
    expect(browser.kontexte[0].initScripts.some((x) => x.includes("getRegistrations"))).toBe(true);
    // ce qui SORT malgré la garde est noté comme une fuite, sous le geste en cours
    t.imGange = { id: "2026-11-26|g7", uhr: "2026-11-26T06:00" };
    await e.context.anfrageSpielen("POST", `${BASE}/rest/v1/rpc/glocke_senden`);        // abandonnée
    e.context.feuern("requestfinished", { url: () => `${BASE}/rest/v1/app_state?select=*`, method: () => "GET" });
    const zeilen = t.netzZeilen.filter((x) => x.geste === "2026-11-26|g7");
    expect(zeilen.map((x) => [x.methode, x.pfad, x.blockiert])).toEqual([
      ["POST", "/rest/v1/rpc/glocke_senden", true],
      ["GET", "/rest/v1/app_state", false],
    ]);
    expect(zeilen[1].grund).toBe("SORTIE MALGRÉ LA GARDE");
    // au jeu réel, rien n'est routé : le service worker fait partie de l'app qu'on mesure
    const j = bauen(false, new FakeBrowser({ szenen: { "p-rolle-lohn": neueSzene() } }));
    const je = await j.pool.fuer("p-rolle-lohn");
    expect(je.context.opts.serviceWorkers).toBe(undefined);
    expect(je.context.routen).toEqual([]);
  });

  it("⑦ la preuve se refait sans navigateur : la garde jugée sur les adresses que l'APP construit", () => {
    // On ne soumet pas à la garde une liste choisie par K9 : on lit dans src/
    // les hôtes extérieurs que l'app nomme, ses fonctions rpc et ses tables.
    const r = gardeMessen({ basis: KOPIE });
    expect(r.versuche).toBeGreaterThan(150);
    expect(r.hosts.length).toBeGreaterThan(30);
    expect(r.rpc.length).toBeGreaterThan(20);
    // DEUX adresses passent, et ce sont celles de la copie figée. Pas une de plus.
    expect(r.durchgelassen.map((d) => d.url)).toEqual([`${KOPIE}/index.html`, `${KOPIE}/assets/index-abc.js`]);
    expect(r.gestoppt).toBe(r.versuche - 2);
    expect(r.durchgelassen.every((d) => originVonUrl(d.url) === KOPIE)).toBe(true);
    // le mode non scellé en laisse passer plus, et jamais vers un tiers
    const o = gardeMessen({ basis: KOPIE, lesenOffen: true });
    expect(o.durchgelassen.length).toBeGreaterThan(r.durchgelassen.length);
    expect(o.durchgelassen.every((d) => originVonUrl(d.url) === KOPIE || istBasisHost(new URL(d.url).hostname))).toBe(true);
  });

  it("⑧ la connexion n'écrit rien PAR GARDE, et plus par marge (contrôle d'innocuité de M3)", async () => {
    // Constat de M3, repris par le plan F1 §5.1 : `anmelden.mjs` n'écrivait
    // rien, mais rien ne l'en empêchait — la cascade des sentinelles pouvait
    // partir en même temps que la connexion. La garde y est due, et ce n'est
    // PAS la garde scellée du jeu à blanc : se connecter exige d'atteindre la
    // base (`/auth/v1/…`), et les écrans lisent.
    const { kontoAnmelden } = await import("../../../scripts/v10/lauf4/ecran/anmelden.mjs");
    const browser = new FakeBrowser({ szenen: { "p-rolle-lohn": neueSzene() } });
    const lignes = [];
    const r = await kontoAnmelden(browser, {
      konto: "p-rolle-lohn", basis: KOPIE, dir: "/tmp/s", log: (x) => lignes.push(x),
      porte: async () => ({ lebt: true, grund: "porte de la maison (doublure)" }),
      schreiben: () => ({ geschrieben: true }),
    });
    expect(r.lebt).toBe(true);
    const ctx = browser.kontexte[0];
    expect(ctx.routen).toHaveLength(1);                     // la garde est posée AVANT la première page
    // les deux lois de M3 : ce qui passe est nommé, le reste s'arrête
    expect(await ctx.anfrageSpielen("POST", `${BASE}/auth/v1/token?grant_type=password`)).toBe("continue");
    expect(await ctx.anfrageSpielen("POST", `${BASE}/rest/v1/rpc/stammdaten_laden`)).toBe("continue");
    expect(await ctx.anfrageSpielen("GET", `${BASE}/rest/v1/app_state?select=*`)).toBe("continue");
    for (const pfad of GEMESSENE_SCHREIBPFADE) {
      for (const m of ["POST", "PATCH", "PUT", "DELETE"]) {
        expect(await ctx.anfrageSpielen(m, `${BASE}${pfad}`), `${m} ${pfad}`).toBe("abort");
      }
    }
    expect(await ctx.anfrageSpielen("POST", `${BASE}/rest/v1/rpc/pas_nomme`)).toBe("abort");   // non-GET non nommé
    expect(await ctx.anfrageSpielen("GET", "https://fonts.googleapis.com/css")).toBe("abort"); // un tiers non plus
    // chaque refus est compté sous la connexion, et dit
    const r2 = await kontoAnmelden(browser, {
      konto: "p-rolle-lohn", basis: KOPIE, dir: "/tmp/s", log: (x) => lignes.push(x),
      porte: async () => { await browser.kontexte[browser.kontexte.length - 1].anfrageSpielen("POST", `${BASE}/rest/v1/rpc/glocke_senden`); return { lebt: true, grund: "ok" }; },
      schreiben: () => ({ geschrieben: true }),
    });
    expect(r2.abgewiesen).toEqual([expect.objectContaining({ methode: "POST", pfad: "/rest/v1/rpc/glocke_senden", blockiert: true, geste: "anmeldung:p-rolle-lohn" })]);
    expect(lignes.join(" ")).toContain("1 écriture(s) spontanée(s) arrêtée(s) par la garde");
    // PAS PAR PROMESSE : sans garde possible, la connexion ne commence pas
    const sansRoute = { newContext: async () => ({ addInitScript: async () => {}, on: () => {}, newPage: async () => { throw new Error("la page ne doit pas s'ouvrir"); }, close: async () => {} }) };
    const halt = await kontoAnmelden(sansRoute, { konto: "p-rolle-lohn", basis: KOPIE, dir: "/tmp/s", log: () => {} });
    expect(halt.lebt).toBe(false);
    expect(halt.grund).toMatch(/la garde réseau n'a pas pu être posée.*par marge, pas par garde/s);
  });
});
