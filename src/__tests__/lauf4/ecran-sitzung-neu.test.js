// ============================================================
//  LAUF 4 · ÉCRAN · LA SESSION MORTE SE RECONNECTE, PUIS LE GESTE SE REJOUE.
//
//  Journal du 26.11 sur l'ancien build (index-_QzisGY6) : six gestes de
//  l'Einsatzleiter (notificationsRepository.erinnern et markAlleGelesen, avec
//  leurs suites) BLOCKED « le formulaire de connexion est à l'écran : l'état
//  de session ne porte plus de session vivante ». Le jeton de
//  p-rolle-einsatzleiter avait expiré en cours de journée ; le joueur le
//  constatait et bloquait le geste, alors que la porte de connexion de la
//  maison (anmelden.mjs, kontoAnmelden) sait rendre un état vivant.
//
//  Ce banc garde, sur la doublure (aucun Chrome, aucune base) :
//    ① sans porte de connexion branchée, rien ne change : BLOCKED « sitzung » ;
//    ② avec elle, le joueur reconnecte LE compte de l'acteur, UNE fois, puis
//      rejoue le geste depuis l'état neuf, et la preuve le dit ;
//    ③ une reconnexion qui échoue laisse le geste BLOCKED « sitzung », avec
//      le motif de la porte — jamais un vert ;
//    ④ jamais de reconnexion à blanc, ni pour une autre cause que la session ;
//    ⑤ une horloge qui ne se pose pas n'est PAS une session morte : la page ne
//      montre pas le formulaire de connexion, la cause est « umgebung », et
//      personne n'est reconnecté (défaut de 322d6cfe6).
// ============================================================
import { describe, it, expect } from "vitest";
import { Spieler } from "../../../scripts/v10/lauf4/ecran/spielen.mjs";
import { KontextPool } from "../../../scripts/v10/lauf4/ecran/konten.mjs";
import { FakeBrowser, neueSzene, fakeState, fakeStateFs } from "../../../scripts/v10/lauf4/ecran/doublure.mjs";

const BASIS = "http://lauf4.staging.localhost:4609";

function szenen() {
  const m03 = neueSzene({
    haus: false, maApp: true, menue: [],
    anker: {
      "bestaetigung.ja": [{ text: "✓", onClick: (sz) => { sz.anker["bestaetigung.zeile"][0].attrs["data-status"] = "bestaetigt"; } }],
      "bestaetigung.zeile": [{ text: "VT2609-B05 Darmstadt 06:00", attrs: { "data-status": "offen" } }],
      "ma-tab-plan": [{ text: "Plan" }],
    },
  });
  return { "p-vt2609-m03": m03 };
}

const GESTE = {
  id: "2026-11-26|mitarbeiter|schicht-bestaetigen|M03",
  tag: "2026-11-26", uhr: "2026-11-26T05:40", quelle: "v3",
  akteur: { profil: "mitarbeiter", konto: "p-vt2609-m03" },
  tor: "bestaetigungRepository.antwort",
  eingabe: { antwort: "ja" },
  erwartet: { ergebnis: "ok" },
  rezept: { familie: "bestaetigung", schirm: "ma/plan", schritte: [{ klick: "bestaetigung.ja" }] },
  lesen: [{ profil: "mitarbeiter", schirm: "ma/plan", anker: "bestaetigung.zeile", zustand: "bestaetigt" }],
  kontrollen: ["GOOD ACTOR"],
  deckt: ["funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"],
  text: "M03 confirme sa Schicht du jour",
};

function buehne({ trocken = false, neuAnmelden } = {}) {
  const sz = szenen();
  const browser = new FakeBrowser({ szenen: sz });
  const fs = fakeStateFs({ "p-vt2609-m03": fakeState("p-vt2609-m03") });
  const spieler = new Spieler({
    browser, basis: BASIS, dir: "/tmp/lauf4-state-doublure", trocken, timeoutMs: 250, haltenMs: 0, log: () => {},
    ...(neuAnmelden ? { neuAnmelden } : {}),
  });
  spieler.pool = new KontextPool({ browser, basisUrl: BASIS, dir: "/tmp/lauf4-state-doublure", kontenErlaubt: () => true, einrichten: (c, k) => spieler.einrichten(c, k), fs });
  return { browser, spieler, sz };
}

/** La session est morte : la page montre le formulaire de connexion. */
const toeten = (sz) => Object.assign(sz["p-vt2609-m03"], { maApp: false, formular: true });
/** Ce que fait une connexion réussie : un état vivant, donc la maison au prochain contexte. */
const beleben = (sz) => Object.assign(sz["p-vt2609-m03"], { maApp: true, formular: false });

describe("LAUF 4 · écran · la session morte se reconnecte une fois, puis le geste se rejoue", () => {
  it("① sans porte de connexion branchée : BLOCKED « sitzung », comme avant", async () => {
    const { spieler, sz } = buehne();
    toeten(sz);
    const r = await spieler.geste(GESTE);
    expect([r.statut, r.ursache]).toEqual(["BLOCKED", "sitzung"]);
    expect(r.grund).toMatch(/formulaire de connexion/);
    await spieler.pool.alleSchliessen();
  });

  it("② la porte de connexion branchée : le compte de l'acteur est reconnecté UNE fois, le geste rejoué et vert", async () => {
    const appels = [];
    let b;
    b = buehne({ neuAnmelden: async (konto) => { appels.push(konto); beleben(b.sz); return { konto, lebt: true, grund: "connecté" }; } });
    toeten(b.sz);
    const r = await b.spieler.geste(GESTE);
    expect(appels).toEqual(["p-vt2609-m03"]);
    expect(r.statut).toBe("PASS");
    expect(r.neuAngemeldet).toMatchObject({ konto: "p-vt2609-m03", lebt: true });
    expect(b.browser.journal.filter((j) => j.tat === "click").map((j) => j.anker)).toEqual(["bestaetigung.ja"]);
    expect(r.assertions[0].phrase).toMatch(/session morte de p-vt2609-m03.*geste rejoué/);
    await b.spieler.pool.alleSchliessen();
  });

  it("③ une reconnexion qui échoue : BLOCKED « sitzung », le motif de la porte dans la preuve, jamais un vert", async () => {
    const appels = [];
    const b = buehne({ neuAnmelden: async (konto) => { appels.push(konto); return { konto, lebt: false, grund: "mot de passe de campagne absent" }; } });
    toeten(b.sz);
    const r = await b.spieler.geste(GESTE);
    expect(appels).toEqual(["p-vt2609-m03"]);
    expect([r.statut, r.ursache]).toEqual(["BLOCKED", "sitzung"]);
    expect(r.grund).toMatch(/reconnexion.*mot de passe de campagne absent/);
    expect(r.neuAngemeldet).toMatchObject({ lebt: false });
    await b.spieler.pool.alleSchliessen();
  });

  it("④ à blanc, ou pour une autre cause que la session : aucune reconnexion", async () => {
    const appels = [];
    let b = buehne({ trocken: true, neuAnmelden: async (konto) => { appels.push(konto); return { konto, lebt: true, grund: "connecté" }; } });
    toeten(b.sz);
    let r = await b.spieler.geste(GESTE);
    expect(r.ursache).toBe("sitzung");
    await b.spieler.pool.alleSchliessen();
    b = buehne({ neuAnmelden: async (konto) => { appels.push(konto); return { konto, lebt: true, grund: "connecté" }; } });
    delete b.sz["p-vt2609-m03"].anker["bestaetigung.ja"];
    r = await b.spieler.geste(GESTE);
    expect(r.statut).toBe("BLOCKED");
    expect(r.ursache).not.toBe("sitzung");
    expect(appels).toEqual([]);
    await b.spieler.pool.alleSchliessen();
  });

  it("⑤ l'horloge qui ne se pose pas : cause « umgebung », pas « sitzung », et aucune reconnexion", async () => {
    const appels = [];
    const b = buehne({ neuAnmelden: async (konto) => { appels.push(konto); return { konto, lebt: true, grund: "connecté" }; } });
    // la session est VIVANTE (la maison est là, pas de formulaire) ; seule
    // l'horloge manque à la page, comme un addInitScript qui n'a pas pris
    const einrichten = b.spieler.einrichten.bind(b.spieler);
    b.spieler.pool.einrichten = async (c, k) => { await einrichten(c, k); c.initScripts = c.initScripts.filter((x) => !/window\.__josanUhr\s*=/.test(x)); };
    const r = await b.spieler.geste(GESTE);
    expect(r.statut).toBe("BLOCKED");
    expect(r.ursache).toBe("umgebung");
    expect(r.grund).toMatch(/horloge/);
    expect(r.neuAngemeldet).toBeUndefined();
    expect(appels).toEqual([]);
    expect(b.browser.journal.filter((j) => j.tat === "click")).toEqual([]);
    await b.spieler.pool.alleSchliessen();
  });
});
