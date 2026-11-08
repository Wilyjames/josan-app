// ============================================================
//  03.09.2026 — R24 · LA COQUILLE MOBILE · BATTERIE V10, EN MACHINE.
//  AXES JOUES ICI : A2 (un chiffre suivi de bout en bout), A11 (l'argent),
//  A12 (le temps), A13 (la trace), A6 (la repetition), A10 (orphelins).
//
//  LA QUESTION DU DOSSIER (DOSSIERS/R24.md, A2, VERBATIM) : « Une saisie hors
//  ligne suivie : tapee sans reseau, mise en attente dite, envoyee au retour,
//  UNE fois, et l ecran d accord. » A11 : « aucun euro ne nait dans la
//  coquille ; sa seule loi d argent est de ne JAMAIS perdre une saisie
//  d argent hors ligne (la preuve vit en A2) ». Le chiffre est donc joue ICI,
//  et c'est un chiffre d'ARGENT : un Tankbeleg de 87,45 EUR tape dans un
//  tunnel par le chef d'equipe.
//
//  CE QUI EST MESURE, JAMAIS SUPPOSE. Le magasin en memoire de la maison
//  (`src/lib/storage.js`, MEM + file P8) est monte avec un `window.storage`
//  d'equipe qu'on pilote : il jette « Failed to fetch » pendant le tunnel, il
//  repond au retour. On regarde la valeur REELLEMENT arrivee au serveur, le
//  NOMBRE d'ecritures, et le contenu REEL de la file sur le disque feint.
//
//  CE QUI N'EST PAS REJOUE ICI (deja prouve ailleurs, INSTRUIT/AGENTEN/R24.md
//  et les bancs n404 / n166 / speicher-warteschlange) : la cause portee par la
//  file, la reconfirmation d'une session morte, la reentrance de
//  `ausstandSenden`, le declencheur du demarrage.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const TUNNEL = () => new TypeError("Failed to fetch");

/** Un magasin d'equipe qu'on pilote : il rend, ou il jette ce qu'on veut. */
function stubWelt() {
  const lager = new Map();
  const schreibungen = []; // chaque set(), dans l'ordre : la preuve du « UNE fois »
  let wirft = null;
  const teamSpeicher = {
    async get(k) { if (wirft) throw wirft; return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v, erw) { if (wirft) throw wirft; schreibungen.push({ k, v, erw }); lager.set(k, v); return { version: 2 }; },
    sitzungBeenden() {},
    subscribe() { return () => {}; },
  };
  return { lager, schreibungen, teamSpeicher, wirf: (e) => { wirft = e; }, heile: () => { wirft = null; } };
}
function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}

describe("R24 · A2/A11 — un euro tape dans le tunnel, suivi de bout en bout", () => {
  let welt, ls, S, gesagt;
  beforeEach(async () => {
    welt = stubWelt(); ls = stubLocalStorage();
    vi.stubGlobal("window", {}); vi.stubGlobal("localStorage", ls);
    vi.resetModules();
    S = await import("../../../lib/storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    gesagt = [];
    vi.spyOn(console, "warn").mockImplementation((...a) => gesagt.push(a.join(" ")));
    vi.spyOn(console, "info").mockImplementation((...a) => gesagt.push(a.join(" ")));
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("A2① tapee sans reseau, DITE, mise en attente, envoyee au retour UNE fois, a l'euro pres", async () => {
    // Le geste : 87,45 EUR de gasoil, saisis dans un tunnel.
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { beleg: "TB-4471", euro: 87.45, liter: 61.2 });

    // (a) JAMAIS UN ECHEC MUET — la coquille le dit (A7 vit ici aussi).
    expect(gesagt.join(" | "), "hors ligne, la saisie est ANNONCEE mise en attente")
      .toContain("hors ligne — mis en attente");
    // (b) elle attend, et elle se LIT (A13).
    const file = S.ausstehendeSchreibungen();
    expect(file.map((x) => x.key)).toEqual(["state:tankbeleg"]);
    expect(file[0].grund, "un tunnel : elle repartira seule").toBe("netz");
    expect(file[0].nurImSpeicher, "et le disque l'a bien prise : elle survivra au rechargement").toBe(false);
    // (c) rien n'est parti pendant le tunnel.
    expect(welt.schreibungen, "aucune ecriture serveur pendant la coupure").toHaveLength(0);

    // Le retour du reseau.
    welt.heile();
    const r = await S.ausstandSenden();

    expect(r.gesendet, "envoyee au retour").toBe(1);
    expect(r.offen, "et la file est vide : rien n'est reste en arriere").toBe(0);
    // (d) UNE fois, et une seule.
    expect(welt.schreibungen, "UNE ecriture serveur, pas deux").toHaveLength(1);
    // (e) A11 — a l'euro pres : aucun chiffre n'est ne, aucun n'est mort.
    expect(JSON.parse(welt.schreibungen[0].v)).toEqual({ beleg: "TB-4471", euro: 87.45, liter: 61.2 });
    // (f) l'ecran d'accord : la relecture rend ce que l'homme a tape.
    expect(await S.sGet("state:tankbeleg", null)).toEqual({ beleg: "TB-4471", euro: 87.45, liter: 61.2 });
  });

  it("A11② dix reprises hors ligne de la MEME cellule d'argent : le dernier montant, une seule ecriture", async () => {
    // Sur un chantier on se reprend. La file est un ETAT, pas un journal : la
    // regle est ecrite l.396-400 de storage.js. Ce qui se mesure ici, c'est
    // qu'aucun montant intermediaire ne parte, et qu'aucun ne se perde.
    welt.wirf(TUNNEL());
    for (const euro of [10, 20, 30, 40, 50, 60, 70, 80, 87, 87.45]) {
      await S.sSet("state:tankbeleg", { beleg: "TB-4471", euro });
    }
    expect(S.ausstehendeSchreibungen(), "UNE entree, pas dix").toHaveLength(1);

    welt.heile();
    await S.ausstandSenden();

    expect(welt.schreibungen, "une seule ecriture serveur pour dix reprises").toHaveLength(1);
    expect(JSON.parse(welt.schreibungen[0].v).euro, "le DERNIER montant, jamais un intermediaire").toBe(87.45);
  });

  it("A11③ une saisie d'argent hors ligne n'est JAMAIS perdue, meme quand le retour echoue encore", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:loehne", { mitarbeiter: "M-12", brutto: 2480.5 });
    // Le reseau « revient » mais retombe aussitot (ascenseur, parking).
    const r1 = await S.ausstandSenden();
    expect(r1.gesendet).toBe(0);
    expect(r1.offen, "un echec ne vide JAMAIS la file").toBe(1);
    expect(S.ausstehendeSchreibungen()[0].key).toBe("state:loehne");
    // Le vrai retour.
    welt.heile();
    const r2 = await S.ausstandSenden();
    expect(r2.gesendet).toBe(1);
    expect(JSON.parse(welt.schreibungen[0].v).brutto, "2480,50 EUR, intacts apres deux tunnels").toBe(2480.5);
  });
});

describe("R24 · A12/A13 — l'heure de la saisie, et la trace de l'attente", () => {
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

  it("A12④ l'envoi differe porte l'heure REELLE de la saisie, pas celle du retour", async () => {
    // Le dossier, A13, VERBATIM : « l envoi differe porte son heure reelle de
    // saisie ». Ici : 07 h 12 dans le tunnel, 09 h 40 au bureau.
    const SAISIE = Date.UTC(2026, 8, 3, 7, 12, 0);
    const RETOUR = Date.UTC(2026, 8, 3, 9, 40, 0);
    vi.useFakeTimers(); vi.setSystemTime(SAISIE);
    welt.wirf(TUNNEL());
    await S.sSet("state:stunden", { tag: "2026-09-03", von: "07:00", bis: "16:30" });

    const ts = S.ausstehendeSchreibungen()[0].ts;
    expect(ts, "l'attente est datee de la SAISIE").toBe(SAISIE);

    vi.setSystemTime(RETOUR);
    welt.heile();
    await S.ausstandSenden();
    vi.useRealTimers();

    // Le corps envoye est celui de la saisie, mot pour mot : l'heure de travail
    // notee a 07 h 12 n'est pas repeinte par l'horloge de 09 h 40.
    expect(JSON.parse(welt.schreibungen[0].v))
      .toEqual({ tag: "2026-09-03", von: "07:00", bis: "16:30" });
  });

  it("A13⑤ la file se lit en entier : la clef, l'heure, la cause, et si le disque l'a prise", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { euro: 12 });
    await S.sSet("state:stunden", { von: "07:00" });
    const file = S.ausstehendeSchreibungen();
    expect(file, "deux saisies attendent, et elles se NOMMENT").toHaveLength(2);
    for (const e of file) {
      expect(Object.keys(e).sort())
        .toEqual(["grund", "key", "nurImSpeicher", "ts", "wartetAufBestaetigung"]);
      expect(typeof e.ts, "chaque attente porte une heure").toBe("number");
    }
    // …et la trace survit au RECHARGEMENT : c'est la promesse du P8, et elle
    // se verifie sur le disque feint, pas sur la copie memoire.
    const platte = JSON.parse(ls.getItem("ausstand:schreiben"));
    expect(Object.keys(platte).sort()).toEqual(["state:stunden", "state:tankbeleg"]);
  });
});

describe("R24 · A6 — la repetition : le retour du reseau ne compte pas deux fois", () => {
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

  it("A6⑥ les trois declencheurs tombent dans le MEME tick : UNE seule ecriture serveur", async () => {
    // La vie d'un telephone qui sort d'un tunnel pendant que l'app se
    // recharge : l'ecouteur `online`, la reprise du demarrage et le bouton
    // « Jetzt senden » peuvent partir ensemble. Le dossier, A6 : « le double
    // envoi au retour du reseau (UNE ecriture) ».
    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { euro: 87.45 });
    welt.heile();

    const [a, b, c] = await Promise.all([S.ausstandSenden(), S.ausstandSenden(), S.ausstandBeimStart()]);

    expect(welt.schreibungen, "UNE ecriture, pour un seul geste humain").toHaveLength(1);
    const total = a.gesendet + b.gesendet + c.gesendet;
    expect(total, "et une seule des trois annonces l'avoir envoyee").toBe(1);
    expect(S.ausstehendeSchreibungen(), "la file est vide").toHaveLength(0);
  });

  it("A6⑦ deux ONGLETS du meme telephone : la seconde reprise n'a rien a envoyer, et ne ment pas", async () => {
    welt.wirf(TUNNEL());
    await S.sSet("state:stunden", { von: "07:00" });
    welt.heile();
    await S.ausstandSenden();
    // Le second onglet sort du tunnel une seconde plus tard.
    const r = await S.ausstandSenden();
    expect(r.gesendet, "rien a renvoyer").toBe(0);
    expect(r.offen).toBe(0);
    expect(welt.schreibungen, "toujours une seule ecriture serveur").toHaveLength(1);
  });
});

describe("R24 · A10 — orphelins : ce qui attend dans la file appartient-il encore a quelqu'un ?", () => {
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

  it("A10⑧ REPARE (03.09, 15 h) — la file porte son compte : rien ne repart sous le suivant", async () => {
    // Le dossier, A10, VERBATIM : « la file d attente d une session close ;
    // rien ne se rejoue au mauvais compte ». CE QUE LE CODE FAISAIT, mesure
    // a 15 h : `AUSSTAND_KEY = "ausstand:schreiben"` etait une clef GLOBALE du
    // telephone — ni l'identifiant de la personne, ni celui du profil n'y
    // entraient — et `sitzungBeenden()` ne la touchait pas. Le telephone de
    // chantier passe de main en main : le montage suivant
    // (`ausstandBeimStart`) rejouait la saisie de l'homme d'AVANT, sous la
    // session de celui d'APRES.
    //
    // CE QUE LE CODE FAIT DEPUIS. Chaque entree porte le compte connecte a
    // l'instant de l'ecriture (`window.storage.kontoId()`, pose par
    // src/supabase.js) ; au rejeu, seules les entrees du compte CONNECTE
    // partent, les autres sont garees et se nomment. La preuve complete du
    // va-et-vient A → B → A vit au banc de la reparation
    // (src/lib/__tests__/agenten-reparatur-r24-warteschlange-konto.test.js).
    let konto = "u-mitarbeiter-A";
    window.storage.kontoId = () => konto;
    window.storage.sitzungBeenden = () => { konto = null; };

    welt.wirf(TUNNEL());
    await S.sSet("state:tankbeleg", { euro: 87.45, von: "Mitarbeiter A" });
    const avant = JSON.parse(ls.getItem("ausstand:schreiben"));
    expect(Object.keys(avant)).toEqual(["state:tankbeleg"]);
    expect(avant["state:tankbeleg"].konto, "la file sait de QUI est cette saisie")
      .toBe("u-mitarbeiter-A");

    // Le premier se deconnecte. Rien n'est jete : ce qui attend, attend.
    await window.storage.sitzungBeenden();
    expect(JSON.parse(ls.getItem("ausstand:schreiben")), "la deconnexion ne perd rien")
      .toEqual(avant);

    // Le second homme ouvre l'app sur le meme telephone.
    welt.heile();
    konto = "u-mitarbeiter-B";
    const r = await S.ausstandBeimStart();
    expect(r.gesendet, "la saisie de l'homme d'AVANT ne repart PAS sous celui d'APRES").toBe(0);
    expect(welt.schreibungen, "aucune ecriture serveur").toHaveLength(0);
    // Elle n'est pas perdue pour autant : elle est nommee, avec son compte.
    expect(S.ausstehendeFremdeKonten()).toEqual([{ konto: "u-mitarbeiter-A", anzahl: 1 }]);

    // Et quand le premier revient, elle part — signee de lui.
    konto = "u-mitarbeiter-A";
    expect((await S.ausstandSenden()).gesendet, "rien ne repart seul au retour").toBe(0);   // H2-ter · 1 (06.11.2026, plan accepté, gate-sweep §13.8) : au retour du compte, rien ne repart seul — « Prüfen & senden » d'abord
    for (const x of S.ausstehendeSchreibungen()) expect(S.ausstandBestaetigen(x.key)).toBe(true);
    const rA = await S.ausstandSenden();
    expect(rA.gesendet).toBe(1);
    expect(JSON.parse(welt.schreibungen[0].v).von).toBe("Mitarbeiter A");
  });

  it("A10⑨ ce qui EST borne l'est bien : une file vide ne reveille rien au demarrage", async () => {
    const r = await S.ausstandBeimStart();
    expect(r.gesendet).toBe(0);
    expect(welt.schreibungen, "aucune ecriture pour rien").toHaveLength(0);
  });
});
