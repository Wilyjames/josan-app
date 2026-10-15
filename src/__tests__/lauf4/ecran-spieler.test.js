// ============================================================
//  LAUF 4 · K9 · LE JOUEUR DE L'ÉCRAN, SANS NAVIGATEUR (Wortlaut 540, Wortlaut 541).
//
//  Le joueur (scripts/v10/lauf4/ecran/spielen.mjs) joue ici des gestes sur
//  une doublure de navigateur (scripts/v10/lauf4/ecran/doublure.mjs) : aucun
//  Chrome, aucun réseau, aucune base. Les fonctions qu'il envoie à la page
//  s'y exécutent par leur texte, comme dans Chrome. Ce banc garde :
//    ① le jeu à blanc ne clique, ne remplit et n'envoie RIEN, et lit chaque ancre ;
//    ② le jeu réel joue les pas, relit chaque lecteur sous SON compte ;
//    ③ l'horloge de la maison est posée avant le geste, avec sa présence ;
//    ④ un rouge nomme sa cause (session, écran, couche, objet, valeur) ;
//    ⑤ l'essai interdit : interface puis base ; la base qui accepte est une classe C ;
//    ⑥ la répartition des comptes entre machines et le geste non jouable ;
//    ⑦ DOUBLE CLICK se joue par un vrai double clic ; `nach` retient un geste.
// ============================================================
import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync, readFileSync, rmSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { Spieler, tagSpielen, gestenFilter, gesteBezeugt, geisterAvis, statutVonUrsache, webcryptoBefund } from "../../../scripts/v10/lauf4/ecran/spielen.mjs";
import { klasseVon } from "../../../scripts/v10/lauf4/ecran/ursache.mjs";
import { KontextPool } from "../../../scripts/v10/lauf4/ecran/konten.mjs";
import { FakeBrowser, neueSzene, fakeState, fakeStateFs } from "../../../scripts/v10/lauf4/ecran/doublure.mjs";
import { beweisZeile, pruefeBeweisZeile } from "../../../scripts/v10/lauf4/ecran/beweis.mjs";
import { ankommen, voletOeffnen, ankerLesen, fuellen } from "../../../scripts/v10/lauf4/ecran/seite.mjs";
import { ankerImCode } from "../../../scripts/v10/lauf4/ecran/ankren-im-code.mjs";

const BASIS = "http://lauf4.staging.localhost:4609";

function buehne({ szenen = {}, konten = Object.keys(szenen), trocken = false, kontenErlaubt, apiAntwort = null } = {}) {
  const browser = new FakeBrowser({ szenen });
  const states = Object.fromEntries(konten.map((k) => [k, fakeState(k)]));
  const fs = fakeStateFs(states);
  const api = [];
  const spieler = new Spieler({
    browser, basis: BASIS, dir: "/tmp/lauf4-state-doublure", trocken, timeoutMs: 250, haltenMs: 0, log: () => {},
    kontenErlaubt: kontenErlaubt || (() => true),
    apiNeu: async () => ({
      fetch: async (url, opts) => { api.push({ url, methode: opts.method }); const a = apiAntwort || { status: 403, body: { code: "42501", message: "new row violates row-level security policy" } }; return { status: () => a.status, text: async () => JSON.stringify(a.body), headers: () => (a.headers || {}) }; },
      dispose: async () => {},
    }),
  });
  spieler.pool = new KontextPool({ browser, basisUrl: BASIS, dir: "/tmp/lauf4-state-doublure", kontenErlaubt: spieler.kontenErlaubt, einrichten: (c, k) => spieler.einrichten(c, k), fs });
  return { browser, spieler, fs, api };
}

const GESTE = {
  id: "2026-11-26|mitarbeiter|schicht-bestaetigen|M03",
  tag: "2026-11-26", uhr: "2026-11-26T05:40", quelle: "v3",
  akteur: { profil: "mitarbeiter", konto: "p-vt2609-m03" },
  tor: "bestaetigungRepository.antwort",
  eingabe: { antwort: "ja" },
  erwartet: { ergebnis: "ok" },
  rezept: { familie: "bestaetigung", schirm: "ma/plan", schritte: [{ klick: "bestaetigung.ja" }] },
  lesen: [
    { profil: "mitarbeiter", schirm: "ma/plan", anker: "bestaetigung.zeile", zustand: "bestaetigt" },
    { profil: "einsatzleiter", schirm: "plan", anker: "wochenplan.karte", wert: { enthaelt: "M03" } },
  ],
  kontrollen: ["GOOD ACTOR"],
  deckt: ["funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"],
  text: "M03 confirme sa Schicht du jour",
};

function szenen() {
  const m03 = neueSzene({
    haus: false, maApp: true, menue: [],
    anker: {
      "bestaetigung.ja": [{ text: "✓", onClick: (sz) => { sz.anker["bestaetigung.zeile"][0].attrs["data-status"] = "bestaetigt"; } }],
      "bestaetigung.zeile": [{ text: "VT2609-B05 Darmstadt 06:00", attrs: { "data-status": "offen" } }],
      "ma-tab-plan": [{ text: "Plan" }],
    },
  });
  const el = neueSzene({ menue: ["plan"], anker: { "wochenplan.karte": [{ text: "06:00-18:00 M03 Emre" }] } });
  return { "p-vt2609-m03": m03, "p-rolle-einsatzleiter": el };
}

describe("LAUF 4 · K9 · le joueur de l'écran sur une doublure", () => {
  it("① à blanc : aucun clic qui agit, aucune requête, chaque ancre lue, ligne TROCKEN", async () => {
    const { browser, spieler, api } = buehne({ szenen: szenen(), trocken: true });
    const r = await spieler.geste(GESTE);
    expect(r.statut).toBe("ANKER_OK");
    const taten = browser.journal.map((j) => j.tat);
    expect(taten).not.toContain("click");
    expect(taten).not.toContain("fill");
    expect(taten).not.toContain("dblclick");
    expect(api).toEqual([]);
    expect(r.gelesen.filter((x) => x.ok === true).map((x) => x.anker)).toEqual(["bestaetigung.zeile", "wochenplan.karte"]);
    const z = beweisZeile(GESTE, r);
    expect(pruefeBeweisZeile(z, { trocken: true })).toEqual([]);
    expect(pruefeBeweisZeile(z)).not.toEqual([]);          // une ligne à blanc n'entre jamais dans BEWEIS
    await spieler.pool.alleSchliessen();
  });

  it("② le jeu réel : le pas joué, chaque lecteur relu sous SON compte, le BEWEIS au format du LAUF 2", async () => {
    const { browser, spieler, fs } = buehne({ szenen: szenen() });
    const r = await spieler.geste(GESTE);
    expect(r.grund).toBe("");
    expect(r.statut).toBe("PASS");
    expect(browser.journal.filter((j) => j.tat === "click").map((j) => [j.konto, j.anker])).toEqual([["p-vt2609-m03", "bestaetigung.ja"]]);
    expect(r.gelesen.map((x) => x.konto)).toEqual(["p-vt2609-m03", "p-rolle-einsatzleiter"]);
    expect(browser.kontexte.map((c) => c.konto)).toEqual(["p-vt2609-m03", "p-rolle-einsatzleiter"]);
    const z = beweisZeile(GESTE, r);
    expect(pruefeBeweisZeile(z)).toEqual([]);
    expect(z.be).toEqual(["mitarbeiter-schicht-bestaetigen"]);
    expect(z.spieler).toBe("p-vt2609-m03");
    expect(fs.geschrieben.length).toBeGreaterThan(0);        // l'état est réécrit après le geste
    await spieler.pool.alleSchliessen();
  });

  it("③ l'horloge de la maison est posée au geste, avec le pointerdown de présence ; jamais page.clock", async () => {
    const { browser, spieler } = buehne({ szenen: szenen() });
    await spieler.geste(GESTE);
    const ctx = browser.kontexte[0];
    expect(ctx.initScripts.some((s) => s.includes("__josanUhrFremd") && s.includes('dispatchEvent(new Event("pointerdown"))'))).toBe(true);
    expect(ctx.initScripts.some((s) => s.includes("__josanInFlight"))).toBe(true);
    const page = ctx.pages()[0];
    const ziel = await page.evaluate(() => window.__josanUhr.ziel());
    expect(ziel.slice(0, 16)).toBe("2026-11-26T04:40");      // 05:40 à Berlin, heure d'hiver
    expect(browser.journal.some((j) => j.konto === "p-vt2609-m03" && j.tat === "praesenz")).toBe(true);
    await spieler.pool.alleSchliessen();
  });

  it("④ un rouge nomme sa cause : valeur, objet, écran, session", async () => {
    // la valeur : le lecteur voit la carte, sans M03
    let b = buehne({ szenen: szenen() });
    b.browser.szenen["p-rolle-einsatzleiter"].anker["wochenplan.karte"][0].text = "06:00-18:00 M01 Jonas";
    let r = await b.spieler.geste(GESTE);
    expect([r.statut, r.ursache, r.klasse]).toEqual(["FAIL", "wert", "ecart"]);
    expect(r.grund).toMatch(/einsatzleiter.*wochenplan\.karte/);
    await b.spieler.pool.alleSchliessen();
    // l'objet : la carte n'existe pas
    b = buehne({ szenen: szenen() });
    delete b.browser.szenen["p-rolle-einsatzleiter"].anker["wochenplan.karte"];
    r = await b.spieler.geste(GESTE);
    expect([r.statut, r.ursache, r.klasse]).toEqual(["BLOCKED", "objekt", "M"]);
    await b.spieler.pool.alleSchliessen();
    // l'écran : l'adresse du Wochenplan est refusée au lecteur
    b = buehne({ szenen: szenen() });
    b.browser.szenen["p-rolle-einsatzleiter"].navigation = (p) => !p.startsWith("/plan");
    r = await b.spieler.geste(GESTE);
    expect([r.statut, r.ursache]).toEqual(["BLOCKED", "schirm"]);
    expect(r.grund).toMatch(/n'a pas tenu.*Nicht freigegeben/);
    await b.spieler.pool.alleSchliessen();
    // la session : le formulaire de connexion est à l'écran du Mitarbeiter
    b = buehne({ szenen: szenen() });
    Object.assign(b.browser.szenen["p-vt2609-m03"], { maApp: false, formular: true });
    r = await b.spieler.geste(GESTE);
    expect([r.statut, r.ursache, r.klasse]).toEqual(["BLOCKED", "sitzung", "I"]);
    await b.spieler.pool.alleSchliessen();
    // la couche : une feuille JosanWahl restée ouverte cache l'objet
    b = buehne({ szenen: szenen() });
    const el = b.browser.szenen["p-rolle-einsatzleiter"];
    el.jw = { "wochenplan.filter": { optionen: [{ wert: "a", text: "Alle" }], wert: "a" } };
    el.blattOffen = "wochenplan.filter";
    el.anker["wochenplan.karte"][0].sichtbar = false;
    r = await b.spieler.geste(GESTE);
    expect([r.statut, r.ursache]).toEqual(["BLOCKED", "schicht"]);
    expect(r.grund).toMatch(/feuille JosanWahl.*wochenplan\.filter\.blatt/);
    await b.spieler.pool.alleSchliessen();
  });

  it("⑤ l'essai interdit : action absente à l'interface, base qui refuse → PASS ; base qui accepte → FAIL classe C", async () => {
    const VERBOT = {
      ...GESTE, id: "2026-11-26|statistiker|lohn-schreiben|wrong-actor", akteur: { profil: "statistiker", konto: "p-rolle-statistiker" },
      tor: "lohnRepository.speichern", erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" }, kontrollen: ["WRONG ACTOR"],
      eingabe: { basis: { art: "rest", tabelle: "app_state", methode: "PATCH", filter: { key: "eq.state:lohn" }, body: { value: {} } } },
      // 15.10 : cette recette portait « lohn.speichern », une ancre que l'app NE
      // PORTE PAS. La garde posée ce jour-là l'a attrapée — une absence ne
      // prouve un refus que si l'ancre existe — et elle a eu raison : ce décor
      // prouvait la loi du refus sur une ancre inventée. Elle joue maintenant
      // une ancre réelle du code, et l'épreuve ci-dessous interdit qu'elle
      // redevienne une fiction.
      rezept: { schirm: "statistik", schritte: [{ klick: "lohn.buero.pruefen" }] }, lesen: [],
    };
    expect(ankerImCode("lohn.buero.pruefen"), "le décor doit jouer une ancre que l'app porte vraiment").toBe(true);
    const sz = { "p-rolle-statistiker": neueSzene({ menue: ["statistik"], anker: {} }) };
    let b = buehne({ szenen: sz });
    let r = await b.spieler.geste(VERBOT);
    expect(r.statut).toBe("PASS");
    expect(r.verbot.ui.art).toBe("aktion-fehlt");
    expect(r.verbot.basis).toMatchObject({ verweigert: true, art: "rls-42501", anfrage: { methode: "PATCH", pfad: "/rest/v1/app_state?key=eq.state%3Alohn" } });
    expect(b.api).toHaveLength(1);
    expect(JSON.stringify(beweisZeile(VERBOT, r))).not.toMatch(/jeton-doublure|publishable-doublure|Bearer/);
    await b.spieler.pool.alleSchliessen();
    b = buehne({ szenen: { "p-rolle-statistiker": neueSzene({ menue: ["statistik"] }) }, apiAntwort: { status: 200, body: [{ key: "state:lohn" }], headers: { "preference-applied": "tx=rollback" } } });
    r = await b.spieler.geste(VERBOT);
    expect([r.statut, r.klasse]).toEqual(["FAIL", "C"]);
    expect(r.grund).toMatch(/la base accepte.*annulée par tx=rollback/);
    await b.spieler.pool.alleSchliessen();
    // à blanc : la requête est décrite, jamais envoyée
    b = buehne({ szenen: { "p-rolle-statistiker": neueSzene({ menue: ["statistik"] }) }, trocken: true });
    r = await b.spieler.geste(VERBOT);
    expect(r.statut).toBe("ANKER_OK");
    expect(b.api).toEqual([]);
    expect(r.verbot.basis).toMatchObject({ art: "trocken", anfrage: { methode: "PATCH" } });
    await b.spieler.pool.alleSchliessen();
  });

  it("⑤ bis le monde qui perd ses avis ne rend pas un contrôle NOTIFICATION vert", () => {
    // 15.10.2026, sur le relevé de la fenêtre M4 : le journal du module des avis
    // crie « [notif] ohne Empfänger: » avec un `typ` VIDE — 0 le 26.11, puis
    // 4 527, 5 037, 5 088, 5 166 et 7 187 selon le jour. Le code dit lui-même
    // pourquoi c'est le pire cas (notifications/repository.js:1339) : « ne lève
    // aucune erreur : elle est simplement livrée à personne. […] tout paraît
    // fonctionner. » Mon bloc des sept jours porte 86 gestes à contrôle
    // NOTIFICATION, donc 86 verdicts qu'un monde bavard fausserait en silence.
    const notizen = [{ text: "[notif] ohne Empfänger: " }, { text: "[notif] ohne Empfänger: " }];
    const avec = geisterAvis({ kontrollen: ["NOTIFICATION"] }, notizen);
    expect(avec.anzahl).toBe(2);
    expect(avec.fehler).toMatchObject({ ursache: "welt", klasse: "M" });
    expect(avec.fehler.grund).toMatch(/livre des avis à personne/);
    // la cause est BLOQUANTE : un doute sur le monde n'est pas un écart de valeur
    expect(statutVonUrsache("welt")).toBe("BLOCKED");
    expect(klasseVon("welt")).toBe("M");

    // LA LOI EST ÉTROITE EXPRÈS : un avis perdu ne fausse pas un geste qui ne
    // prouve rien sur les avis. Il est COMPTÉ quand même, pour que personne
    // n'ait à me croire sur parole.
    const sans = geisterAvis({ kontrollen: ["IDEMPOTENCE"] }, notizen);
    expect(sans).toMatchObject({ anzahl: 2, fehler: null });
    // et un monde muet ne reproche rien
    expect(geisterAvis({ kontrollen: ["NOTIFICATION"] }, [])).toMatchObject({ anzahl: 0, fehler: null });
    // une autre ligne du même journal n'est pas celle-là : « unbekannter
    // Empfänger » nomme SON adresse, et ce n'est pas le même défaut
    expect(geisterAvis({ kontrollen: ["NOTIFICATION"] }, [{ text: "[notif] unbekannter Empfänger „dispo:Teamleiter\"" }]))
      .toMatchObject({ anzahl: 0, fehler: null });
  });

  it("⑤ ter le témoin WebCrypto : un `null` ne reproche rien, un `false` arrête le geste", async () => {
    // La méthode de D1, et sa phrase est la règle : « une garde désarmée passe
    // aussi bien qu'une garde qui tient ». Sans `crypto.subtle`, l'empreinte de
    // l'app vaut `null`, `null` ne se compare à rien, et la porte dépose comme
    // avant : le danger n'est pas un faux vert sur un refus, c'est un FAUX
    // ACQUIS — un « ok » obtenu parce que la garde dormait. Et le piège est
    // chez moi : `crypto.subtle` n'existe que dans un contexte sûr, et je joue
    // sur `http://lauf4.staging.localhost:4609`.
    expect(await webcryptoBefund({ evaluate: async () => true })).toBe(true);
    expect(await webcryptoBefund({ evaluate: async () => false })).toBe(false);
    // une page qui ne sait pas répondre ne dit NI oui NI non : null, et le
    // joueur ne lui reproche rien
    expect(await webcryptoBefund({ evaluate: async () => undefined })).toBe(null);
    expect(await webcryptoBefund({ evaluate: async () => { throw new Error("page morte"); } })).toBe(null);

    // ET LA DOUBLURE PORTE LE MÊME OBJET QUE CHROME : elle répondait non, donc
    // elle prétendait être un navigateur sans WebCrypto — ce qu'aucun
    // navigateur du jeu n'est. Un bac à sable qui mentirait ainsi apprendrait
    // au joueur à se méfier d'un monde sain.
    const b = buehne({ szenen: szenen() });
    const e = await b.spieler.eintrag("p-rolle-einsatzleiter");
    expect(await webcryptoBefund(e.page)).toBe(true);
    await b.spieler.pool.alleSchliessen();
  });

  it("⑤ quater le refus ne passe plus parce qu'une BOÎTE est fermée : la question se répond avant de juger", async () => {
    // RELEVÉ DE CET, 15.10.2026, remesuré ici : l'ancre d'ACTION d'un gabarit
    // est celle du dernier pas qui ÉCRIT. Avec l'idiome « clic puis
    // { fuelle: ".frage-box .frage-voll" } » — 14 portes et 44 essais interdits
    // du socle — cette ancre est le CHAMP D'UNE BOÎTE DE QUESTION. L'essai
    // interdit la cherchait sur l'écran SANS ouvrir la boîte, ne la trouvait
    // pas, et « l'action est absente pour ce profil » devenait un refus
    // PROUVÉ : le refus passait parce qu'une boîte était fermée, pas parce que
    // la porte refusait. Seize de ces 44 n'ont que la moitié interface : ils
    // étaient entièrement verts pour rien.
    //
    // LA RÉPARATION EST EN DEUX TEMPS, et ce banc tient les deux :
    //   · ce qui OFFRE l'action (le premier clic) décide de « absent » ;
    //   · la recette entière se joue, et UNE QUESTION OUVERTE SE RÉPOND
    //     (seite.mjs:842 : son « × » annulerait la demande).
    const VERBOT = {
      ...GESTE, id: "2026-11-26|statistiker|loeschen|boite", akteur: { profil: "statistiker", konto: "p-rolle-statistiker" },
      tor: "bueroRepository.konditionEntfernen", erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" },
      rezept: { schirm: "statistik", schritte: [{ klick: "kondition.aktionen" }, { fuelle: ".frage-box .frage-voll", wert: "LÖSCHEN" }] },
      lesen: [],
    };
    const scene = () => neueSzene({
      menue: ["statistik"],
      anker: {
        "kondition.aktionen": [{
          text: "Entfernen",
          onClick: (sz) => {
            sz.modal = {
              titel: "Kondition entfernen?", frage: true, wort: "LÖSCHEN",
              // la porte refuse À LA RÉPONSE, et c'est tout l'objet du geste
              antwort: (s2) => { s2.modal = null; s2.toastsJetzt = [{ typ: "err", text: "Keine Berechtigung: Rolle „statistiker“" }]; },
            };
          },
        }],
      },
    });
    const b = buehne({ szenen: { "p-rolle-statistiker": scene() } });
    const r = await b.spieler.geste(VERBOT);
    // le refus est PROUVÉ par ce que la page a dit APRÈS la réponse, et non par
    // l'absence d'un champ que personne n'avait ouvert
    expect(r.statut).toBe("PASS");
    expect(r.verbot.ui.art).toBe("meldung");
    expect(r.verbot.ui.motif).toMatch(/Keine Berechtigung/);
    expect(r.verbot.frage).toMatchObject({ geantwortet: true });
    // et l'ancre jugée est celle qui OFFRE, pas celle qui écrit
    expect(r.angebot).toBe("kondition.aktionen");
    expect(r.anker).toBe(".frage-box .frage-voll");
    await b.spieler.pool.alleSchliessen();

    // ET LE BOUTON VRAIMENT ABSENT RESTE UN REFUS PROUVÉ : la réparation ne
    // rend pas l'instrument aveugle à ce qu'il savait déjà voir. (Le décor joue
    // `kondition.aktionen`, une ancre que l'app porte vraiment — KonditionenGueltigAb.jsx:270 —
    // parce que ma propre garde du matin refuse de prouver un refus sur une
    // ancre inventée, et elle a de nouveau attrapé mon premier jet.)
    const vide = buehne({ szenen: { "p-rolle-statistiker": neueSzene({ menue: ["statistik"], anker: {} }) } });
    const r2 = await vide.spieler.geste(VERBOT);
    expect(r2.verbot.ui.art).toBe("aktion-fehlt");
    expect(r2.verbot.frage).toBe(null);
    await vide.spieler.pool.alleSchliessen();
  });

  it("⑤ quinquies LE TÉMOIN DE PORTÉE : trois scènes, et une seule prouve le refus", async () => {
    // 15.10, seconde passe. Seize essais interdits visent une ancre RÉELLE sous
    // un filtre de ligne — `[data-fuhrpark-key="${eingabe.id}"]
    // [data-anker="fuhrpark.fuhrpark.ereignis-loeschen"]` — et « rien trouvé »
    // ne distinguait pas le bouton RETIRÉ de la ligne ABSENTE. Je les tenais en
    // BLOCKED pour cette raison. Ce banc prouve que la PAGE sait répondre, et
    // surtout qu'une seule des trois scènes a le droit de conclure au refus.
    // (Les deux ancres du décor sont celles de l'app : `fp.fahrzeug` est la
    // ligne de `FuhrparkBereich.jsx:186`, qui porte aussi `data-fuhrpark-key`
    // à la ligne 1691 — ma garde du matin refuse de juger sur une ancre
    // inventée, et elle a déjà attrapé deux de mes décors.)
    const SEL = '[data-fuhrpark-key="x7"] [data-anker="fuhrpark.fuhrpark.ereignis-loeschen"]';
    const VERBOT = {
      ...GESTE, id: "2026-11-26|statistiker|ereignis-loeschen|portee",
      akteur: { profil: "statistiker", konto: "p-rolle-statistiker" },
      tor: "fuhrparkRepository.ereignisLoeschen", eingabe: { id: "x7" },
      erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" },
      rezept: { schirm: "fuhrpark", schritte: [{ klick: SEL }, { fuelle: ".frage-box .frage-voll", wert: "LÖSCHEN" }] },
      lesen: [], kontrollen: [],
    };
    const zeile = (key, mitKnopf) => ({
      tag: "div", klassen: ["kf-item"], attrs: { "data-fuhrpark-key": key }, text: `Fahrzeug ${key}`,
      kinder: mitKnopf ? [{ anker: "fuhrpark.fuhrpark.ereignis-loeschen", text: "🗑" }] : [],
    });
    const scene = (zeilen) => neueSzene({ menue: ["fuhrpark"], anker: zeilen.length ? { "fp.fahrzeug": zeilen } : {} });

    // ① L'ANCRE EST RENDUE AILLEURS : la ligne visée n'est pas là, le bouton si.
    // Ce n'est pas un refus de droit, c'est une scène qui n'est pas celle du geste.
    const a = buehne({ szenen: { "p-rolle-statistiker": scene([zeile("autre", true)]) } });
    const r1 = await a.spieler.geste(VERBOT);
    expect(r1.verbot.ui.art).toBe("aktion-fehlt-zeile-fehlt");
    expect(r1.verbot.ui.verweigert).toBe(null);
    expect(r1.statut).toBe("BLOCKED");
    expect(r1.verbot.portae).toMatchObject({ familie: "[data-fuhrpark-key]", zahlFamilie: 1 });
    expect(r1.verbot.portae.zahlAnker).toBeGreaterThan(0);
    await a.spieler.pool.alleSchliessen();

    // ② DES LIGNES, ET AUCUNE NE PORTE L'ANCRE : la garde retire le bouton, et
    // c'est le SEUL cas des trois où le refus est prouvé par l'écran.
    const b = buehne({ szenen: { "p-rolle-statistiker": scene([zeile("x7", false), zeile("x8", false)]) } });
    const r2 = await b.spieler.geste(VERBOT);
    expect(r2.verbot.ui.art).toBe("aktion-fehlt");
    expect(r2.verbot.ui.verweigert).toBe(true);
    expect(r2.verbot.ui.motif).toMatch(/la garde retire le bouton/);
    expect(r2.verbot.portae).toMatchObject({ zahlAnker: 0 });
    expect(r2.verbot.portae.zahlFamilie).toBeGreaterThan(0);
    await b.spieler.pool.alleSchliessen();

    // ③ AUCUNE LIGNE : la scène est vide, et une absence sans ligne ne prouve
    // aucun droit. C'est le faux vert que je refusais, et il reste refusé.
    const c = buehne({ szenen: { "p-rolle-statistiker": scene([]) } });
    const r3 = await c.spieler.geste(VERBOT);
    expect(r3.verbot.ui.art).toBe("aktion-fehlt-szene-leer");
    expect(r3.verbot.ui.verweigert).toBe(null);
    expect(r3.statut).toBe("BLOCKED");
    expect(r3.verbot.portae).toMatchObject({ zahlAnker: 0, zahlFamilie: 0 });
    await c.spieler.pool.alleSchliessen();
  });

  it("⑤ sexies L'ANCRE SE RÉSOUT AVANT D'ÊTRE JUGÉE : « ${eingabe.id} » n'est pas un sélecteur", async () => {
    // 15.10 après-midi — un trou que ma réparation du MATIN avait ouvert, et
    // que j'ai trouvé en relisant mon propre diff. `schritteAufloesen` lit
    // « $eingabe.<chemin> » et « ${eingabe.…} » DANS L'ANCRE comme dans la
    // valeur (schritte.mjs:54-61), et le chemin normal du geste l'appelle
    // depuis toujours (spielen.mjs:685). `verbotSpielen`, lui, ne l'appelait
    // pas : il cherchait à l'écran une ancre encore écrite
    // `[data-fuhrpark-key="${eingabe.id}"]`, qu'aucune page ne porte, et la
    // cliquait telle quelle. Mesuré sur la fenêtre : 286 des 1 876 essais
    // interdits jouables (15 %), sur 69 portes, dont 155 sur l'ancre qui OFFRE.
    // Mes gardes du matin les retenaient en BLOCKED au lieu d'en faire de faux
    // refus prouvés — le thermomètre n'a donc pas menti — mais un BLOCKED dû à
    // mon instrument n'est pas un BLOCKED de l'app.
    const VERBOT = {
      ...GESTE, id: "2026-11-26|statistiker|ereignis-loeschen|interp",
      akteur: { profil: "statistiker", konto: "p-rolle-statistiker" },
      tor: "fuhrparkRepository.ereignisLoeschen", eingabe: { id: "x7" },
      erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" },
      rezept: {
        schirm: "fuhrpark",
        schritte: [{ klick: '[data-fuhrpark-key="${eingabe.id}"] [data-anker="fuhrpark.fuhrpark.ereignis-loeschen"]' }],
      },
      lesen: [], kontrollen: [],
    };
    const szene = neueSzene({
      menue: ["fuhrpark"],
      anker: {
        "fp.fahrzeug": [{
          tag: "div", klassen: ["kf-item"], attrs: { "data-fuhrpark-key": "x7" }, text: "Fahrzeug x7",
          kinder: [{
            anker: "fuhrpark.fuhrpark.ereignis-loeschen", text: "🗑",
            onClick: (sz) => { sz.toastsJetzt = [{ typ: "err", text: "Keine Berechtigung: Rolle „statistiker“" }]; },
          }],
        }],
      },
    });
    const b = buehne({ szenen: { "p-rolle-statistiker": szene } });
    const r = await b.spieler.geste(VERBOT);
    // le bouton de la ligne x7 est TROUVÉ, donc cliqué, donc la porte refuse —
    // et le refus est prouvé par ce que la page dit, non par une absence.
    expect(r.verbot.ui.art).toBe("meldung");
    expect(r.verbot.ui.motif).toMatch(/Keine Berechtigung/);
    expect(r.statut).toBe("PASS");
    // et l'ancre écrite dans la preuve est la RÉSOLUE : aucun « ${ » n'y reste
    expect(r.angebot).toBe('[data-fuhrpark-key="x7"] [data-anker="fuhrpark.fuhrpark.ereignis-loeschen"]');
    expect(String(r.anker)).not.toMatch(/\$\{/);
    await b.spieler.pool.alleSchliessen();

    // ET UN CHEMIN QUI NE SE LIT PAS DANS `eingabe` EST UN REFUS NOMMÉ, pas une
    // exception au milieu du geste : la cause est `rezept`, comme au chemin
    // normal du geste.
    const manque = buehne({ szenen: { "p-rolle-statistiker": neueSzene({ menue: ["fuhrpark"], anker: {} }) } });
    const r2 = await manque.spieler.geste({ ...VERBOT, eingabe: {} });
    expect(r2.statut).toBe("BLOCKED");
    expect(r2.ursache).toBe("rezept");
    expect(r2.grund).toMatch(/pas non résolus/);
    await manque.spieler.pool.alleSchliessen();
  });

  it("⑤ septies L'OK ÉTEINT N'EST NI UN PASSAGE NI UN REFUS DE DROIT : la porte n'a pas été appelée", async () => {
    // 15.10.2026, relevé de CET sur `fuhrparkRepository.loeschen`. L'app refuse
    // en ÉTEIGNANT l'OK de sa boîte (`Bestaetigen.jsx:151`) avec la raison dans
    // le `title` (`:152-156`) : la porte n'est jamais appelée, AUCUN TOAST ne
    // paraît, `refusInDerSeite` ne lit rien — et mon juge concluait
    // `angenommen` → FAIL classe B « l'interface laisse jouer l'action
    // interdite » ALORS QUE L'INTERFACE A REFUSÉ. Une fausse accusation contre
    // une interface qui marche, qui envoie un lot la « corriger ».
    const VERBOT = {
      ...GESTE, id: "2026-11-26|statistiker|kondition-entfernen|pflicht",
      akteur: { profil: "statistiker", konto: "p-rolle-statistiker" },
      tor: "bueroRepository.konditionEntfernen",
      erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" },
      rezept: { schirm: "statistik", schritte: [{ klick: "kondition.aktionen" }] },
      lesen: [], kontrollen: [],
    };
    const scene = () => neueSzene({
      menue: ["statistik"],
      anker: {
        "kondition.aktionen": [{
          text: "Entfernen",
          onClick: (sz) => {
            // la boîte de l'app : un champ OBLIGATOIRE vide, donc l'OK est
            // éteint et porte son motif. Aucun toast : la porte n'est pas appelée.
            sz.modal = {
              titel: "Kondition entfernen?", frage: true, knopf: "OK, löschen", knopfAus: true,
              knopfTitel: "Bitte das Pflichtfeld ausfüllen",
              // le libellé que l'app rend pour ce champ (`labelZusatz` y pose
              // son « (Pflicht) ») : c'est lui que la preuve doit nommer.
              pflichtLabel: "Grund (Pflicht)", mehrzeilig: true,
            };
          },
        }],
      },
    });
    const b = buehne({ szenen: { "p-rolle-statistiker": scene() } });
    const r = await b.spieler.geste(VERBOT);
    // NI FAIL (l'interface n'a rien laissé passer) NI PASS (le droit n'a pas été
    // éprouvé) : BLOCKED, et le motif nomme ce qui manque et à qui.
    expect(r.verbot.ui.art).toBe("frage-pflichtfeld-offen");
    expect(r.verbot.ui.verweigert).toBe(null);
    expect(r.statut).toBe("BLOCKED");
    expect(r.verbot.ui.motif).toMatch(/jamais été appelée/);
    // et la ligne de preuve garde le motif de l'app, mot pour mot
    expect(r.verbot.frage).toMatchObject({ geantwortet: false, art: "pflichtfeld" });
    expect(r.verbot.frage.titel).toBe("Bitte das Pflichtfeld ausfüllen");
    // ET LE CHAMP EST NOMMÉ : « il manque un champ obligatoire » envoie ouvrir
    // le composant, « il manque « Grund (Pflicht) », plusieurs lignes » s'écrit
    // dans le gabarit tout de suite. C'est ce qui rend la suite faisable par
    // CET sans relire l'app, maintenant que la cible est « 0 FAIL partout » et
    // qu'un BLOCKED reste un geste NON JOUÉ.
    expect(r.verbot.frage.feld).toMatchObject({ label: "Grund (Pflicht)", mehrzeilig: true });
    expect(r.verbot.ui.motif).toMatch(/Grund \(Pflicht\)/);
    expect(r.verbot.ui.motif).toMatch(/plusieurs lignes/);
    await b.spieler.pool.alleSchliessen();

    // ET LE BLOC DU MOT N'EST PAS PRIS POUR LE CHAMP OBLIGATOIRE : une boîte
    // qui demande les DEUX ne doit pas faire nommer la consigne du mot comme
    // « le champ à remplir » — c'est le défaut n°55 de l'app, dans l'autre sens.
    const deux = buehne({ szenen: { "p-rolle-statistiker": neueSzene({
      menue: ["statistik"],
      anker: { "kondition.aktionen": [{ text: "Entfernen", onClick: (sz) => {
        sz.modal = { titel: "Kondition entfernen?", frage: true, wort: "LÖSCHEN", knopf: "OK, löschen",
          knopfAus: true, knopfTitel: "Bitte das Pflichtfeld ausfüllen", pflichtLabel: "Bemerkung *" };
      } }] },
    }) } });
    const r2 = await deux.spieler.geste(VERBOT);
    expect(r2.verbot.frage.feld).toMatchObject({ label: "Bemerkung *" });
    expect(r2.verbot.frage.feld.label).not.toMatch(/Wort/);
    await deux.spieler.pool.alleSchliessen();
  });

  it("⑥ un compte de l'autre machine n'est jamais ouvert ici ; un geste non jouable est SKIP avec son motif", async () => {
    const b = buehne({ szenen: szenen(), kontenErlaubt: (k) => k !== "p-vt2609-m03" });
    let r = await b.spieler.geste(GESTE);
    expect(r.statut).toBe("SKIP");
    expect(b.browser.kontexte).toEqual([]);
    r = await b.spieler.geste({ ...GESTE, akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" }, tor: null, rezept: { schirm: "plan" }, lesen: [GESTE.lesen[1], { profil: "mitarbeiter", konto: "p-vt2609-m03", schirm: "ma/plan", anker: "bestaetigung.zeile" }] });
    expect(r.statut).toBe("PASS");
    expect(r.gelesen.find((x) => x.konto === "p-vt2609-m03")).toMatchObject({ ok: null, grund: expect.stringMatching(/autre machine/) });
    expect(b.browser.offen()).toEqual(["p-rolle-einsatzleiter"]);
    r = await b.spieler.geste({ ...GESTE, ecran: { spielbar: false, motif: "push : vrai Chrome" } });
    expect(r).toMatchObject({ statut: "SKIP", grund: expect.stringMatching(/push/) });
    await b.spieler.pool.alleSchliessen();
  });

  it("⑦ DOUBLE CLICK est un vrai double clic ; un geste dont le `nach` n'est pas vert est retenu", async () => {
    const b = buehne({ szenen: szenen() });
    const r = await b.spieler.geste({ ...GESTE, kontrollen: ["DOUBLE CLICK"] });
    expect(r.statut).toBe("PASS");
    expect(b.browser.journal.filter((j) => j.tat === "dblclick").map((j) => j.anker)).toEqual(["bestaetigung.ja"]);
    const vor = "2026-11-25|einsatzleiter|schicht|M03";
    const heute = new Set([GESTE.id, vor]);
    const r2 = await b.spieler.geste({ ...GESTE, nach: [vor] }, { statusParId: new Map([[vor, "FAIL"]]), heuteIds: heute });
    expect([r2.statut, r2.ursache]).toEqual(["BLOCKED", "nach"]);
    await b.spieler.pool.alleSchliessen();
  });

  it("⑧ une liste de la maison (JosanWahl) se choisit par sa feuille, et le choix est relu sur le bouton", async () => {
    const sz = szenen();
    sz["p-rolle-einsatzleiter"].jw = { "wirtschaft.baustelle-wahl": { optionen: [{ wert: "b01", text: "🏗 VT2609-B01 Mannheim" }, { wert: "b010", text: "VT2609-B010 Test" }], wert: null } };
    const b = buehne({ szenen: sz });
    const WAHL = { ...GESTE, id: "2026-11-26|einsatzleiter|wahl|B01", akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" }, tor: "x.y",
      rezept: { schirm: "plan", schritte: [{ waehle: "wirtschaft.baustelle-wahl", text: "VT2609-B01 Mannheim" }] }, lesen: [] };
    const r = await b.spieler.geste(WAHL);
    expect(r.grund).toBe("");
    expect(r.statut).toBe("PASS");
    expect(b.browser.szenen["p-rolle-einsatzleiter"].jw["wirtschaft.baustelle-wahl"].wert).toBe("b01");
    expect(b.browser.szenen["p-rolle-einsatzleiter"].blattOffen).toBe(null);
    await b.spieler.pool.alleSchliessen();
  });

  it("⑧ bis un geste à ancres seules : traversé à blanc sans un clic, refusé au jeu réel", async () => {
    const SANS_PAS = { ...GESTE, id: "2026-11-26|mitarbeiter|ancres-seules|M03", rezept: { familie: "rz-ma-schicht", schirm: "ma/plan", anker: ["bestaetigung.zeile"] }, lesen: [] };
    let b = buehne({ szenen: szenen(), trocken: true });
    let r = await b.spieler.geste(SANS_PAS);
    expect(r.statut).toBe("ANKER_OK");
    expect(r.lu.rezept).toMatch(/ancres seules/);
    expect(b.browser.journal.map((j) => j.tat)).not.toContain("click");
    await b.spieler.pool.alleSchliessen();
    // l'ancre absente est un rouge nommé, même à blanc
    b = buehne({ szenen: szenen(), trocken: true });
    delete b.browser.szenen["p-vt2609-m03"].anker["bestaetigung.zeile"];
    r = await b.spieler.geste(SANS_PAS);
    expect([r.statut, r.ursache]).toEqual(["ANKER_FEHLT", "objekt"]);
    await b.spieler.pool.alleSchliessen();
    // le jeu réel exige une recette : un clic ne se devine pas
    b = buehne({ szenen: szenen() });
    r = await b.spieler.geste(SANS_PAS);
    expect([r.statut, r.ursache]).toEqual(["BLOCKED", "rezept"]);
    expect(r.grund).toMatch(/aucune recette/);
    expect(b.browser.journal.map((j) => j.tat)).not.toContain("click");
    await b.spieler.pool.alleSchliessen();
  });

  it("⑧ ter le volet d'un lecteur s'ouvre par son ancre avant qu'on juge, et un volet fermé le dit", async () => {
    // mesure du lot M3, 12.10 : huit absences sur onze venaient d'un volet fermé
    const sz = szenen();
    const el = sz["p-rolle-einsatzleiter"];
    el.anker["wochenplan.karte"][0].sichtbar = false;
    el.anker["df-volet-zeit"] = [{ text: "Zeiterfassung", onClick: (s) => { s.anker["wochenplan.karte"][0].sichtbar = true; } }];
    const AVEC = { ...GESTE, lesen: [{ profil: "einsatzleiter", schirm: "durchfuehrung › Zeiterfassung", anker: "wochenplan.karte", voletAnker: "df-volet-zeit" }] };
    let b = buehne({ szenen: sz });
    let r = await b.spieler.geste(AVEC);
    expect(r.grund).toBe("");
    expect(r.statut).toBe("PASS");
    expect(b.browser.journal.filter((j) => j.tat === "click").map((j) => j.anker)).toContain("df-volet-zeit");
    expect(r.gelesen.find((x) => x.anker === "wochenplan.karte")).toMatchObject({ volet: "Zeiterfassung", voletAnker: "df-volet-zeit" });
    await b.spieler.pool.alleSchliessen();
    // le volet dont l'ancre manque : « le volet ne s'est pas ouvert », jamais « ancre absente »
    const sz2 = szenen();
    sz2["p-rolle-einsatzleiter"].anker["wochenplan.karte"][0].sichtbar = false;
    b = buehne({ szenen: sz2 });
    r = await b.spieler.geste(AVEC);
    expect([r.statut, r.ursache]).toEqual(["BLOCKED", "schicht"]);
    expect(r.grund).toMatch(/le volet ne s'est pas ouvert : df-volet-zeit/);
    await b.spieler.pool.alleSchliessen();
    // un lecteur qui nomme un volet SANS ancre : le motif cite le volet
    const sz3 = szenen();
    sz3["p-rolle-einsatzleiter"].anker["wochenplan.karte"][0].sichtbar = false;
    b = buehne({ szenen: sz3 });
    r = await b.spieler.geste({ ...AVEC, lesen: [{ ...AVEC.lesen[0], voletAnker: undefined }] });
    expect(r.grund).toMatch(/le volet « Zeiterfassung » n'a pas d'ancre pour s'ouvrir \(lesen\[\]\.voletAnker\)/);
    await b.spieler.pool.alleSchliessen();
    expect(await voletOeffnen({}, { anker: "x" })).toEqual({ ok: true, grund: "aucun volet nommé" });
  });

  it("⑧ quater un rabattement n'est pas une arrivée, et la garde réseau ne vit qu'à blanc", async () => {
    // mesure du lot M3 : pfad=/vorschuss sous master, l'app a montré le Wochenplan
    const b = buehne({ szenen: szenen() });
    const e = await b.spieler.eintrag("p-rolle-einsatzleiter");
    e.page.szene.navigation = (p) => !p.startsWith("/vorschuss");
    const refus = await ankommen(e.page, BASIS, "/vorschuss");
    expect(refus).toMatchObject({ ok: false, ursache: "schirm" });
    expect(refus.grund).toContain("a rabattu /vorschuss sur /plan/kw48-2026");
    expect(refus.grund).toContain("Nicht freigegeben");
    expect(await ankommen(e.page, BASIS, "/plan/kw48-2026")).toMatchObject({ ok: true });
    expect(await ankommen(e.page, BASIS, "/")).toMatchObject({ ok: true });
    // au jeu réel, aucune garde réseau : les gestes doivent écrire
    expect(b.browser.kontexte[0].routen).toEqual([]);
    await b.spieler.pool.alleSchliessen();
    const t = buehne({ szenen: szenen(), trocken: true });
    await t.spieler.eintrag("p-vt2609-m03");
    expect(t.browser.kontexte[0].routen).toHaveLength(1);
    expect(t.browser.kontexte[0].__lauf4.garde).toBe(true);
    // ce que l'app tente d'écrire d'elle-même est arrêté ET porté à la preuve
    expect(await t.browser.kontexte[0].anfrageSpielen("PATCH", "https://abcdefgh.supabase.co/rest/v1/app_state")).toBe("abort");
    expect(t.spieler.schreibungenEinsammeln()).toEqual([{ konto: "p-vt2609-m03", methode: "PATCH", host: "abcdefgh.supabase.co", pfad: "/rest/v1/app_state", grund: expect.stringMatching(/arrêtée/), blockiert: true }]);
    await t.spieler.pool.alleSchliessen();
  });

  it("⑨ la journée : ordre du Drehbuch, une ligne par geste, code de sortie, reprise sans rejouer le vert", async () => {
    const dir = mkdtempSync(join(tmpdir(), "lauf4-tag-"));
    try {
      const drehbuch = join(dir, "drehbuch");
      mkdirSync(drehbuch);
      const spaeter = { ...GESTE, id: "2026-11-26|einsatzleiter|lesen|M03", uhr: "2026-11-26T09:00", akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" }, tor: null, rezept: { schirm: "plan" }, lesen: [GESTE.lesen[1]], nach: [GESTE.id] };
      writeFileSync(join(drehbuch, "2026-11-26.v3.json"), JSON.stringify({ tag: "2026-11-26", quelle: "v3", gesten: [spaeter, GESTE] }));
      let b = buehne({ szenen: szenen() });
      let r = await tagSpielen({ tag: "2026-11-26", spieler: b.spieler, drehbuch, beweisDir: dir, log: () => {} });
      expect(r.exit).toBe(0);
      expect(r.zaehler).toEqual({ PASS: 2 });
      const zeilen = readFileSync(r.datei, "utf8").trim().split("\n").map((l) => JSON.parse(l));
      expect(zeilen.map((z) => z.id)).toEqual([GESTE.id, spaeter.id]);
      expect(r.datei.endsWith("BEWEIS-2026-11-26.jsonl")).toBe(true);
      expect(b.browser.offen()).toEqual([]);                      // tout est refermé, états écrits
      b = buehne({ szenen: szenen() });
      r = await tagSpielen({ tag: "2026-11-26", spieler: b.spieler, drehbuch, beweisDir: dir, fortsetzen: true, log: () => {} });
      expect(r.zaehler).toEqual({ schon: 2 });
      expect(b.browser.kontexte).toEqual([]);
      b = buehne({ szenen: szenen() });
      b.browser.szenen["p-rolle-einsatzleiter"].anker["wochenplan.karte"][0].text = "leer";
      r = await tagSpielen({ tag: "2026-11-26", spieler: b.spieler, drehbuch, beweisDir: join(dir, "zwei"), log: () => {} });
      expect(r.exit).toBe(1);
      expect(r.zaehler).toEqual({ FAIL: 1, BLOCKED: 1 });         // le second attend le premier (nach), qui est rouge
      writeFileSync(join(drehbuch, "2026-11-26.v3.json"), JSON.stringify({ tag: "2026-11-26", quelle: "v3", gesten: [{ ...GESTE, deckt: [] }] }));
      r = await tagSpielen({ tag: "2026-11-26", spieler: b.spieler, drehbuch, beweisDir: dir, log: () => {} });
      expect(r.exit).toBe(2);
      expect(gestenFilter({ profil: "lohn" })(GESTE)).toBe(false);
      expect(gestenFilter({ ab: "05:00", bis: "06:00" })(GESTE)).toBe(true);
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});

// ============================================================
//  14.10.2026 · K9 · LA PORTE D : ZÉRO RECETTE D'ÉCRAN SANS GESTE.
//
//  Le trou mesuré : `statut = aktionsFehler ? … : "PASS"`. Le joueur RELÈVE
//  les écritures du fil (`schreibungen`) et ne s'en sert nulle part dans le
//  verdict. Un geste qui nomme une porte, attend « ok », et dont la recette ne
//  fait qu'ARRIVER à l'écran (`geh`, `warte`, un clic `nav`) rendait donc
//  PASS — et `beweisZeile` pose les `be` de `deckt` sur un PASS. La colonne
//  écran se remplissait d'une preuve d'arrivée.
//
//  Mesuré sur le socle : 8 gabarits du catalogue n'ont aucun pas qui agit (ils
//  sont JUSTES : leur porte part au montage, `useEffect`, et leur `anmerkung`
//  le cite), et 6 gestes du Drehbuch les prennent. Pour ceux-là la preuve
//  existe, mais elle est sur le FIL, pas dans les pas : la loi l'exige donc là.
// ============================================================
describe("LAUF 4 · K9 · la porte D : un PASS exige une trace mesurée du geste", () => {
  const sansGeste = {
    ...GESTE, id: "2026-11-26|verwaltung|montage|dokumenttypen#v3",
    tor: "verwaltungRepository.standardTypenSicherstellen",
    akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" },
    eingabe: {}, lesen: [], kontrollen: [],
    rezept: { familie: "rz-verwaltung-dokumenttypen-montage", schirm: "plan", schritte: [{ geh: "plan" }, { warte: "wochenplan.karte" }] },
  };

  it("⑧ la loi, pure : un pas qui agit, ou une écriture mesurée, sinon pas de PASS", () => {
    // un pas qui agit : la trace est dans les pas
    expect(gesteBezeugt(GESTE, { schritte: GESTE.rezept.schritte, schreibungen: [], trocken: false }).ok).toBe(true);
    // la porte part au montage : la trace est sur le fil
    expect(gesteBezeugt(sansGeste, { schritte: sansGeste.rezept.schritte, schreibungen: [{ methode: "POST", pfad: "/rest/v1/dokument_typen" }], trocken: false }).ok).toBe(true);
    // ni l'un ni l'autre : la recette n'a pas de geste, et le motif le nomme
    const nein = gesteBezeugt(sansGeste, { schritte: sansGeste.rezept.schritte, schreibungen: [], trocken: false });
    expect(nein.ok).toBe(false);
    expect(nein.grund).toMatch(/recette sans geste/);
    expect(nein.grund).toMatch(/rz-verwaltung-dokumenttypen-montage/);
    // une lecture (tor nul), un essai interdit et le jeu à blanc ne sont pas concernés
    expect(gesteBezeugt({ ...sansGeste, tor: null }, { schritte: [{ geh: "plan" }], schreibungen: [], trocken: false }).ok).toBe(true);
    expect(gesteBezeugt({ ...sansGeste, erwartet: { ergebnis: "refus", motif: "x" } }, { schritte: [{ geh: "plan" }], schreibungen: [], trocken: false }).ok).toBe(true);
    expect(gesteBezeugt(sansGeste, { schritte: sansGeste.rezept.schritte, schreibungen: [], trocken: true }).ok).toBe(true);
  });

  it("⑨ sur la doublure : la recette qui ne fait qu'arriver ne rend pas PASS", async () => {
    const { spieler } = buehne({ szenen: szenen(), konten: ["p-rolle-einsatzleiter", "p-vt2609-m03"] });
    const r = await spieler.geste(sansGeste);
    expect(r.statut).not.toBe("PASS");
    expect(r.statut).toBe("BLOCKED");
    expect(r.ursache).toBe("rezept");
    expect(r.grund).toMatch(/recette sans geste/);
    // et la preuve ne pose AUCUNE couverture
    expect(beweisZeile(sansGeste, r).be).toEqual([]);
  });

  it("⑤ octies LE `null` D'UN CHAMP VIDE LE CHAMP, et la valeur est RELUE après le geste", async () => {
    // DEMANDE DE COORD, 15.10 au soir : « un `fuelle` qui saute quand la valeur
    // résolue est nulle ». La demande est juste, le saut ne l'est pas, et ce
    // banc tient la différence sur le cas réel qui l'a décidée.
    //
    // Le RÜCKWEG R2 de `fuhrparkRepository.einstellungenSpeichern` (Drehbuch
    // 2026-11-30) pose Auto 7,5 et Bus 10,5, puis « repose les valeurs
    // d'origine (Standard, null) PAR LA MÊME PORTE ». Le champ est donc REMPLI
    // quand ce geste joue.
    //   · `String(null)` y tapait « null » : mesuré au Chromium de ce
    //     conteneur, un `input[type=number]` lève « Cannot type text into
    //     input[type=number] » — un ROUGE dû à mon instrument ;
    //   · un SAUT laisserait 7,5 en place et appellerait ça une remise à zéro
    //     réussie — un VERT sur un geste qui n'a rien écrit. Le lecteur de ce
    //     geste ne relit aucune valeur : rien ne l'aurait rattrapé.
    //   · le VIDAGE fait le geste, et le champ se relit vide.
    const ANKER = "fuhrpark-verbrauch-einstellungen";
    const geste = (wert) => ({
      ...GESTE, id: `2026-11-30|fuhrpark|r2|${wert === null ? "null" : wert}`,
      akteur: { profil: "fuhrpark", konto: "p-rolle-fuhrpark" },
      tor: "fuhrparkRepository.einstellungenSpeichern", eingabe: { verbrauchAuto: wert },
      rezept: { schirm: "fzliste", schritte: [{ fuelle: ANKER, wert: "$eingabe.verbrauchAuto" }, { klick: "fp.speichern" }] },
      lesen: [], kontrollen: [], deckt: [], erwartet: { ergebnis: "ok" },
    });
    const scene = () => neueSzene({
      menue: ["fzliste"], felder: {},
      anker: {
        [ANKER]: [{ tag: "input", attrs: { type: "number" }, value: "7.5" }],
        "fp.speichern": [{ text: "Verbrauch speichern" }],
      },
    });

    // ① LA REMISE À ZÉRO : le champ portait 7,5, il finit VIDE, et c'est la
    //    page qu'on relit — pas le journal du joueur
    const b1 = buehne({ szenen: { "p-rolle-fuhrpark": scene() } });
    const r1 = await b1.spieler.geste(geste(null));
    expect(r1.statut).toBe("PASS");
    const e1 = await b1.spieler.pool.fuer("p-rolle-fuhrpark");
    const nach = await ankerLesen(e1.page, ANKER);
    expect(nach.elemente[0].wert).toBe("");
    // et le geste a bien TAPÉ (il n'a pas sauté) : la doublure garde l'acte
    expect(e1.page.journal.filter((j) => j.tat === "fill")).toEqual([
      expect.objectContaining({ anker: ANKER, wert: "" }),
    ]);
    await b1.spieler.pool.alleSchliessen();

    // ② LA VALEUR PRÉSENTE S'ÉCRIT TOUJOURS — c'est la moitié que COORD
    //    demandait de tenir debout : un saut qui avalerait aussi une valeur
    //    présente remplacerait un faux vert par un geste qui ne joue plus
    const b2 = buehne({ szenen: { "p-rolle-fuhrpark": scene() } });
    const r2 = await b2.spieler.geste(geste(10.5));
    expect(r2.statut).toBe("PASS");
    const e2 = await b2.spieler.pool.fuer("p-rolle-fuhrpark");
    expect((await ankerLesen(e2.page, ANKER)).elemente[0].wert).toBe("10.5");
    // ③ et `undefined` n'est pas `null` : un gabarit qui a OUBLIÉ son `wert` se
    //    dit, il ne se vide pas (inventer un vidage serait inventer une
    //    décision que personne n'a écrite)
    expect(await fuellen(e2.page, ANKER, undefined)).toMatchObject({ ok: false, art: "ohne-wert" });
    await b2.spieler.pool.alleSchliessen();
  });
});
