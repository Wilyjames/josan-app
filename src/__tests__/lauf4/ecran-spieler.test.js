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
import { ankommen, voletOeffnen } from "../../../scripts/v10/lauf4/ecran/seite.mjs";
import { ankerImCode } from "../../../scripts/v10/lauf4/ecran/ankren-im-code.mjs";
import { schritteAufloesen, pruefeSchritte } from "../../../scripts/v10/lauf4/ecran/schritte.mjs";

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

    // ③ bis (relecture E2) LE MÊME ESSAI SANS VALEURS (k10, gabarit à trou
    // `${eingabe.id}`) et AUCUNE LIGNE : la famille ne doit pas devenir l'ancre
    // nue, sinon l'absence passe pour un refus PROUVÉ et le banc ③ est contourné.
    const TROU = { ...VERBOT, id: "2026-11-26|statistiker|ereignis-loeschen|trou", eingabe: {},
      rezept: { ...VERBOT.rezept, schritte: [{ klick: '[data-fuhrpark-key="${eingabe.id}"] [data-anker="fuhrpark.fuhrpark.ereignis-loeschen"]' }, VERBOT.rezept.schritte[1]] } };
    const d = buehne({ szenen: { "p-rolle-statistiker": scene([]) } });
    const r4 = await d.spieler.geste(TROU);
    expect(r4.statut).not.toBe("PASS");
    expect(r4.verbot.ui.verweigert).toBe(null);
    expect(r4.verbot.ui.art).toBe("aktion-fehlt-szene-leer");
    expect(r4.verbot.portae).toMatchObject({ familie: "[data-fuhrpark-key]", zahlFamilie: 0 });
    await d.spieler.pool.alleSchliessen();
  });

  it("verif2 ① l'essai df k10 SANS VALEURS sur une scène qui a d'autres ancres mais AUCUNE df.zeile : non concluant, jamais un refus prouvé", async () => {
    // familienWaehler retire les `:has-text("${…}")` : il reste `[data-anker="df.zeile"]
    // [data-anker="df.nicht-durchgefuehrt"]`. La famille doit garder le NOM de
    // l'ancre du cadre ; dépouillée en `[data-anker]`, les ancres du menu
    // « prouvaient » le refus sur une page sans aucune ligne.
    const DF = '[data-anker="df.zeile"]:has-text("${eingabe.name}"):has-text("${eingabe.datumLabel}") [data-anker="df.nicht-durchgefuehrt"]';
    const g = {
      ...GESTE, id: "2026-11-26|qm|falscher-akteur|durchfuehrungRepository.setzen#k10",
      akteur: { profil: "statistiker", konto: "p-rolle-statistiker" },
      tor: "durchfuehrungRepository.setzen", eingabe: {},
      erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" },
      rezept: { schirm: "fuhrpark", schritte: [{ klick: DF }, { fuelle: ".frage-box .frage-voll", wert: "LÖSCHEN" }] },
      lesen: [], kontrollen: [],
    };
    const b = buehne({ szenen: { "p-rolle-statistiker": neueSzene({ menue: ["fuhrpark"], anker: {
      "fp.fahrzeug": [{ text: "Fahrzeug 1" }, { text: "Fahrzeug 2" }], "verlauf.liste": [{ text: "Liste" }],
    } }) } });
    const r = await b.spieler.geste(g);
    expect(r.verbot.portae).toMatchObject({ familie: '[data-anker="df.zeile"]', zahlFamilie: 0 });
    expect(r.verbot.ui.verweigert).toBe(null);
    expect(r.verbot.ui.art).toBe("aktion-fehlt-szene-leer");
    expect(r.statut).not.toBe("PASS");
    await b.spieler.pool.alleSchliessen();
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
});

// ⑫ 05.11.2026 — rz-el-schicht JOUÉ TEL QU'IL EST ÉCRIT, sur un Kasten
// RÉUTILISÉ. Défaut relevé en relecture : une ANCIENNE ligne du Kasten peut
// déjà porter le même homme, le même jour, le même chantier ; la relecture
// finale se satisfaisait d'elle, et `data-ma=""` visait la première ligne
// vide, peut-être une ancienne. Le geste devait être lié à LA ligne ajoutée.
describe("⑫ rz-el-schicht sur un Kasten réutilisé : la ligne ajoutée, et elle seule", () => {
  const D = "2026-11-27", B = "VT2609-B01 Frankfurt";
  const EINGABE = { datum: D, baustelleName: B, von: "06:00", bis: "16:00", funktion: "150 SA", maId: "m03", maName: "Camille Perrin" };
  const FUNKTIONEN = ["", "150 SA", "100 SI"];

  /** Le Kasten du chantier existe déjà : une ancienne ligne de m03 ce jour-là,
   *  une ancienne ligne vide, et une ligne d'un autre jour (indice 2) que la
   *  carte de ce jour ne rend pas. « + » pousse la ligne d'indice pers.length (addP). */
  function kasten({ nameLoest = true, plusWirkt = true } = {}) {
    const st = { offen: false, pers: 3, zeilen: [{ zeile: 0, ma: "m03", funktion: "150 SA" }, { zeile: 1, ma: "", funktion: "" }] };
    const sz = neueSzene({ menue: ["plan"], anker: {} });
    const zeile = (z) => {
      const kennung = { "data-zeile": String(z.zeile), "data-ma": z.ma, "data-baustelle": B };
      return [
        { tag: "select", anker: "k2-funktion", attrs: kennung, value: z.funktion,
          kinder: FUNKTIONEN.map((f) => ({ tag: "option", text: f || "— Funktion —", value: f })),
          onWahl: (_s, i) => { z.funktion = FUNKTIONEN[i]; bau(); } },
        { tag: "div", anker: "k2-gemeldet", attrs: kennung, kinder: [
          { tag: "input", anker: "k2-gemeldet-feld", value: "", onFill: (_s, v) => { if (nameLoest && v === "Camille Perrin") z.ma = "m03"; bau(); } },
        ] },
      ];
    };
    function bau() {
      sz.anker = {
        "wochenplan.raster": [{ tag: "div", text: "Raster" }],
        "wochenplan.zeile": [{ tag: "div", titel: B, text: B, stil: { cursor: "pointer" }, onClick: () => { st.offen = true; bau(); } }],
        ...(st.offen ? { "k2-detail-huelle": [{ tag: "div", attrs: { id: "k2-detail" }, kinder: [
          { anker: "kasten-titel", tag: "input", value: B },
          { anker: "kasten.tag", attrs: { "data-datum": D }, klassen: ["on"], text: "Fr" },
          { tag: "div", klassen: ["k2-day"], kinder: [
            { anker: "kasten-uhrzeit", tag: "input", value: "" },
            { anker: "kasten.mitarbeiter-plus", attrs: { "data-datum": D }, text: "+ Mitarbeiter",
              onClick: () => { if (plusWirkt) st.zeilen.push({ zeile: st.pers++, ma: "", funktion: "" }); bau(); } },
            ...st.zeilen.flatMap(zeile),
          ] },
        ] }] } : {}),
      };
    }
    bau();
    return { sz, st };
  }

  async function spielen(opts) {
    const { sz, st } = kasten(opts);
    const browser = new FakeBrowser({ szenen: { "p-rolle-einsatzleiter": sz } });
    const ctx = await browser.newContext({ storageState: fakeState("p-rolle-einsatzleiter") });
    const page = await ctx.newPage();
    await page.goto(`${BASIS}/plan/kw48-2026`);
    page.vmCtx.__josanInFlight = 0;               // aucune écriture en vol
    const spieler = new Spieler({ browser, basis: BASIS, dir: "/tmp/lauf4-state-doublure", timeoutMs: 250, haltenMs: 0, log: () => {} });
    const rezept = JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "..", "scripts", "v10", "lauf4", "ecran", "rezepte", "rz-el-schicht.json"), "utf8"));
    const schritte = schritteAufloesen(rezept.schritte, EINGABE);
    expect(pruefeSchritte(schritte, EINGABE)).toEqual([]);
    const r = await spieler.schritteSpielen({ page }, { eingabe: EINGABE }, schritte);
    return { r, st, journal: browser.journal };
  }

  it("le nom ne se résout pas : ROUGE, même si une ancienne ligne porte déjà l'homme, le jour et le chantier", async () => {
    const { r, st } = await spielen({ nameLoest: false });
    expect(r.ok).toBe(false);
    const rot = r.log.find((x) => x.ok === false);
    expect(rot.art).toBe("warte");
    expect(rot.anker).toContain('[data-zeile="3"]');
    // la Funktion est allée à la ligne NEUVE (indice 3), pas à l'ancienne ligne vide
    expect(st.zeilen.find((z) => z.zeile === 3).funktion).toBe("150 SA");
    expect(st.zeilen.find((z) => z.zeile === 1)).toEqual({ zeile: 1, ma: "", funktion: "" });
  });

  it("le nom se résout : VERT, et c'est la ligne ajoutée qui porte l'homme", async () => {
    const { r, st } = await spielen({ nameLoest: true });
    expect(r.ok, r.grund).toBe(true);
    expect(r.mess).toEqual({ zeilenVorher: 2, maVorher: 1, neueZeile: 3 });
    expect(st.zeilen.find((z) => z.zeile === 3)).toEqual({ zeile: 3, ma: "m03", funktion: "150 SA" });
    expect(st.zeilen.find((z) => z.zeile === 1)).toEqual({ zeile: 1, ma: "", funktion: "" });
  });

  it("« + » n'ajoute rien : ROUGE à la mesure, avant tout choix", async () => {
    const { r, st } = await spielen({ plusWirkt: false });
    expect(r.ok).toBe(false);
    const rot = r.log.find((x) => x.ok === false);
    expect(rot.art).toBe("miss");
    expect(rot.grund).toMatch(/vaut 2, attendu 3/);
    expect(st.zeilen.every((z) => z.zeile !== 1 || z.funktion === "")).toBe(true);
  });

  // ------------------------------------------------------------
  //  JOURNAL DU 26.11 (copie figée de la prod, train 17) : les essais
  //  interdits que le lecteur jugeait mal. Chaque test est rouge sur
  //  df6d4b4cd et vert après la correction du joueur.
  // ------------------------------------------------------------
  const REFUS = (extra) => ({
    ...GESTE, akteur: { profil: "fuhrpark", konto: "p-rolle-fuhrpark" }, lesen: [], kontrollen: [],
    erwartet: { ergebnis: "refus", motif: "fährt bereits" }, ...extra,
  });

  it("26.11 ① l'essai interdit RÉSOUT ${eingabe.*} comme le passage (fuhrpark ohne-grund)", async () => {
    const g = REFUS({
      id: "2026-11-26|fuhrpark|ohne-grund|fuhrparkRepository.zuordnen#kontrolle", tor: "fuhrparkRepository.zuordnen",
      eingabe: { fahrzeugId: "vt2609-fz-02", mitarbeiterId: "m03", grund: "" },
      rezept: { schirm: "fuhrpark", schritte: [{ klick: '[data-anker="fuhrpark-zuordnen-sofort"][data-id="${eingabe.fahrzeugId}"] .jw-knopf' }] },
    });
    const sz = neueSzene({ menue: ["fuhrpark"], anker: {
      "fuhrpark-zuordnen-sofort": [{ tag: "div", attrs: { "data-id": "vt2609-fz-02" }, kinder: [{ klassen: ["jw-knopf"], text: "Zuordnen",
        onClick: (s2) => { s2.toastsJetzt = [{ typ: "err", text: "Emre fährt bereits KA-VT 101 — dort zuerst freigeben oder Grund angeben" }]; } }] }],
    } });
    const b = buehne({ szenen: { "p-rolle-fuhrpark": sz } });
    const r = await b.spieler.geste(g);
    expect(r.angebot).not.toContain("${");
    expect(r.angebot).toContain('[data-id="vt2609-fz-02"]');
    expect(r.verbot.ui.art).toBe("meldung");
    expect(r.statut).toBe("PASS");
    await b.spieler.pool.alleSchliessen();
  });

  it("26.11 ② le BOUTON GRIS de l'action est un refus prouvé, pas « ancre absente » (M10, Schicht refusée sans motif)", async () => {
    const g = REFUS({
      id: "2026-11-26|mitarbeiter|schicht-ablehnen-ohne-grund|B02-1300-M10#stoerung", tor: "bestaetigungRepository.antwort",
      akteur: { profil: "mitarbeiter", konto: "p-vt2609-m10" }, eingabe: { grund: "" },
      erwartet: { ergebnis: "refus", motif: "Ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen" },
      rezept: { schirm: "statistik", schritte: [{ klick: "bestaetigung.nein" }, { klick: ".bst-form button.bst-nein.solid" }] },
    });
    const sz = neueSzene({ menue: ["statistik"], anker: {
      "bestaetigung.nein": [{ text: "✕ Ablehnen", onClick: (s2) => { s2.anker["bst-form"] = [{ tag: "div", klassen: ["bst-form"], kinder: [{ klassen: ["bst-nein", "solid"], text: "Ablehnen senden", aus: true, titel: "Bitte kurz sagen, warum — die Einsatzleitung muss Ersatz finden" }] }]; } }],
    } });
    const b = buehne({ szenen: { "p-vt2609-m10": sz } });
    const r = await b.spieler.geste(g);
    expect(r.verbot.ui.art).toBe("aktion-deaktiviert");
    expect(r.verbot.ui.motif).toMatch(/Bitte kurz sagen/);
    expect(r.statut).toBe("PASS");
    await b.spieler.pool.alleSchliessen();
  });

  it("26.11 ② bis la boîte de question au champ obligatoire, validation grise : refus prouvé (lnb ohne-grund)", async () => {
    const g = REFUS({
      id: "2026-11-26|lnb|ohne-grund|rechnungRepository.ablehnen#kontrolle", tor: "rechnungRepository.ablehnen",
      akteur: { profil: "lnb", konto: "p-rolle-lnb" }, eingabe: { grund: "" },
      erwartet: { ergebnis: "refus", motif: "Pflichtfeld" },
      rezept: { schirm: "statistik", schritte: [{ klick: "kondition.aktionen" }] },
    });
    const sz = neueSzene({ menue: ["statistik"], anker: {
      "kondition.aktionen": [{ text: "Vorschlag ablehnen", onClick: (s2) => { s2.modal = { titel: "Ablehnen?", frage: true, knopfAus: true, knopfTitel: "Bitte das Pflichtfeld ausfüllen" }; } }],
    } });
    const b = buehne({ szenen: { "p-rolle-lnb": sz } });
    const r = await b.spieler.geste(g);
    expect(r.verbot.ui.art).toBe("aktion-deaktiviert");
    expect(r.verbot.ui.motif).toMatch(/Pflichtfeld/);
    expect(r.statut).toBe("PASS");
    await b.spieler.pool.alleSchliessen();
  });

  it("verif2 ③ un bouton GRIS au dernier pas d'un essai WRONG ACTOR, title sans rapport avec le motif : non concluant, pas PASS", async () => {
    // le bouton est gris parce qu'un champ obligatoire est vide, pas parce que
    // le rôle n'a pas le droit : ce n'est PAS le refus de droit attendu.
    const g = REFUS({
      id: "2026-11-26|statistiker|falscher-akteur|zeitbefundRepository.melden#kontrolle", tor: "zeitbefundRepository.melden",
      akteur: { profil: "statistiker", konto: "p-rolle-statistiker" }, eingabe: { grund: "" }, kontrollen: ["WRONG ACTOR"],
      erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" },
      rezept: { schirm: "statistik", schritte: [{ klick: "bestaetigung.nein" }, { klick: ".bst-form button.bst-nein.solid" }] },
    });
    const sz = (titel) => neueSzene({ menue: ["statistik"], anker: {
      "bestaetigung.nein": [{ text: "✕ Ablehnen", onClick: (s2) => { s2.anker["bst-form"] = [{ tag: "div", klassen: ["bst-form"], kinder: [{ klassen: ["bst-nein", "solid"], text: "Senden", aus: true, titel }] }]; } }],
    } });
    const b = buehne({ szenen: { "p-rolle-statistiker": sz("Bitte kurz sagen, warum") } });
    const r = await b.spieler.geste(g);
    expect(r.verbot.ui.verweigert).toBe(null);
    expect(r.verbot.ui.art).toBe("aktion-deaktiviert-ohne-motif");
    expect(r.statut).not.toBe("PASS");
    await b.spieler.pool.alleSchliessen();
    // le title DIT le motif attendu : là, le gris est le refus de droit
    const b2 = buehne({ szenen: { "p-rolle-statistiker": sz("Keine Berechtigung für diesen Bereich") } });
    const r2 = await b2.spieler.geste(g);
    expect(r2.verbot.ui.art).toBe("aktion-deaktiviert");
    expect(r2.verbot.ui.verweigert).toBe(true);
    await b2.spieler.pool.alleSchliessen();
  });

  it("26.11 ③ l'essai interdit sans les valeurs du gabarit : jugé sur la FAMILLE, jamais BLOCKED « rezept » à la porte (k10 #deckung)", async () => {
    const g = REFUS({
      id: "2026-11-26|k10-statistiker-refus-kondition#deckung", tor: "bueroRepository.konditionEntfernen",
      akteur: { profil: "statistiker", konto: "p-rolle-statistiker" }, eingabe: {},
      erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" },
      rezept: { schirm: "statistik", schritte: [{ klick: '[data-anker="kondition.aktionen"][data-id="${eingabe.id}"]' }, { fuelle: ".frage-box .frage-voll", wert: "$eingabe.grund" }] },
    });
    // l'écran n'offre l'action sur AUCUNE ligne. Relecture E2 : la famille garde
    // son filtre (`[data-id]`), jamais l'ancre nue ; l'ancre est visée sous un
    // filtre collé à elle, sans cadre distinct à interroger : non concluant,
    // jamais un refus « prouvé » par une absence qui peut n'être qu'une scène vide.
    const leer = buehne({ szenen: { "p-rolle-statistiker": neueSzene({ menue: ["statistik"], anker: { "kondition.zeile": [{ text: "Kondition 1" }] } }) } });
    const r = await leer.spieler.geste(g);
    expect(r.grund || "").not.toMatch(/exige des valeurs|pas non résolus|ancre d'action non résolue/);
    expect(r.angebot).toBe('[data-anker="kondition.aktionen"][data-id]');
    expect(r.verbot.ui.art).toBe("aktion-fehlt-ankre-unter-filter");
    expect(r.verbot.ui.verweigert).toBe(null);
    expect(r.statut).not.toBe("PASS");
    await leer.spieler.pool.alleSchliessen();
    // l'écran l'OFFRE : on ne clique pas une ligne au hasard, non concluant et dit
    const voll = buehne({ szenen: { "p-rolle-statistiker": neueSzene({ menue: ["statistik"], anker: { "kondition.aktionen": [{ text: "Entfernen", attrs: { "data-id": "k1" } }] } }) } });
    const r2 = await voll.spieler.geste(g);
    expect(r2.statut).toBe("BLOCKED");
    expect(r2.verbot.ui.art).toBe("werte-fehlen");
    expect(r2.verbot.ui.motif).toMatch(/id/);
    await voll.spieler.pool.alleSchliessen();
  });

  it("26.11 ④ un clic de navigation sous la coque qui tourne en fond : non concluant, jamais « angenommen » (k10-unterkunft-refus-kosten)", async () => {
    const g = REFUS({
      id: "2026-11-26|k10-unterkunft-refus-kosten#deckung", tor: "befundRepository.aufgabeTrennen",
      akteur: { profil: "unterkunft", konto: "p-rolle-unterkunft" }, eingabe: {},
      erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" },
      rezept: { schirm: "statistik", schritte: [{ klick: "kondition.aktionen" }] },
    });
    const fond = (page) => { const f = page.context().__lauf4.schreibungen; for (const pfad of ["/rest/v1/rpc/glocke_meldungen", "/rest/v1/rpc/waechter_uhr_stand", "/rest/v1/rpc/verlauf_nutzung", "/auth/v1/token"]) f.push({ methode: "POST", pfad }); };
    const sz = neueSzene({ menue: ["statistik"], anker: { "kondition.aktionen": [{ text: "Lage", onClick: (s2, page) => fond(page) }] } });
    const b = buehne({ szenen: { "p-rolle-unterkunft": sz } });
    const r = await b.spieler.geste(g);
    expect(r.verbot.ui.art).toBe("geklickt-ohne-schreiben");
    expect(r.statut).not.toBe("FAIL");
    await b.spieler.pool.alleSchliessen();
  });

  it("verif3 ③ basis plan_woche_schreiben, le clic interdit écrit par la JUMELLE plan_woche_schreiben_zeile : FAIL « angenommen », pas BLOCKED", async () => {
    const g = REFUS({
      id: "2026-11-26|statistiker|falscher-akteur|planungRepository.planKonfliktWahlSetzen#kontrolle", tor: "planungRepository.planKonfliktWahlSetzen",
      akteur: { profil: "statistiker", konto: "p-rolle-statistiker" }, eingabe: { basis: { art: "rpc", rpc: "plan_woche_schreiben" } },
      erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" },
      rezept: { schirm: "statistik", schritte: [{ klick: "kondition.aktionen" }] },
    });
    const schreib = (pfad) => (s2, page) => { page.context().__lauf4.schreibungen.push({ methode: "POST", pfad }); };
    const spiel = async (pfad) => {
      const b = buehne({ szenen: { "p-rolle-statistiker": neueSzene({ menue: ["statistik"], anker: { "kondition.aktionen": [{ text: "Übernehmen", onClick: schreib(pfad) }] } }) } });
      const r = await b.spieler.geste(g);
      await b.spieler.pool.alleSchliessen();
      return r;
    };
    const r = await spiel("/rest/v1/rpc/plan_woche_schreiben_zeile");
    expect(r.verbot.ui.art).toBe("angenommen");
    expect(r.statut).toBe("FAIL");
    // témoin : une écriture ÉTRANGÈRE à la porte ne compte pas
    const t = await spiel("/rest/v1/rpc/lohnsatz_schreiben");
    expect(t.verbot.ui.art).toBe("geklickt-ohne-schreiben");
    expect(t.statut).not.toBe("FAIL");
  });

  it("verif4 ③bis basis admin_accounts_invite, le clic ne fait qu'un « list » sur /functions/v1/admin-accounts : NON CONCLUANT, pas FAIL « angenommen »", async () => {
    const g = REFUS({
      id: "2026-11-26|statistiker|falscher-akteur|adminAccounts.invite#kontrolle", tor: "adminAccounts.invite",
      akteur: { profil: "statistiker", konto: "p-rolle-statistiker" }, eingabe: { basis: { art: "rpc", rpc: "admin_accounts_invite" } },
      erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" },
      rezept: { schirm: "statistik", schritte: [{ klick: "kondition.aktionen" }] },
    });
    // leseAufrufe.js:45 : la liste des comptes est un POST sur la même fonction ; le fil n'en garde pas le corps
    const list = (s2, page) => { page.context().__lauf4.schreibungen.push({ methode: "POST", pfad: "/functions/v1/admin-accounts" }); };
    const b = buehne({ szenen: { "p-rolle-statistiker": neueSzene({ menue: ["statistik"], anker: { "kondition.aktionen": [{ text: "Konten", onClick: list }] } }) } });
    const r = await b.spieler.geste(g);
    await b.spieler.pool.alleSchliessen();
    expect(r.verbot.ui.art).toBe("geklickt-ohne-schreiben");
    expect(r.statut).not.toBe("FAIL");
    expect(r.statut).toBe("BLOCKED");
  });

  it("verif5 ③ter basis GÉNÉRIQUE app_state, le clic ne fait qu'une lecture (admin-accounts list, ou eigene_mitarbeiter_id) : NON CONCLUANT, pas FAIL « angenommen »", async () => {
    for (const pfad of ["/functions/v1/admin-accounts", "/rest/v1/rpc/eigene_mitarbeiter_id"]) {
      const g = REFUS({
        id: `2026-11-26|statistiker|falscher-akteur|stammdaten#lecture-${pfad}`, tor: "stammdaten.speichern",
        akteur: { profil: "statistiker", konto: "p-rolle-statistiker" },
        eingabe: { basis: { art: "rest", tabelle: "app_state", methode: "PATCH", filter: { key: "eq.state:x" }, body: { value: {} } } },
        erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" },
        rezept: { schirm: "statistik", schritte: [{ klick: "kondition.aktionen" }] },
      });
      const lesen = (s2, page) => { page.context().__lauf4.schreibungen.push({ methode: "POST", pfad }); };
      const b = buehne({ szenen: { "p-rolle-statistiker": neueSzene({ menue: ["statistik"], anker: { "kondition.aktionen": [{ text: "Stammdaten", onClick: lesen }] } }) } });
      const r = await b.spieler.geste(g);
      await b.spieler.pool.alleSchliessen();
      expect(r.verbot.ui.art, pfad).toBe("geklickt-ohne-schreiben");
      expect(r.statut, pfad).not.toBe("FAIL");
    }
  });

  it("26.11 ⑤ la cloche : on OUVRE le panneau, et l'avis s'y lit « contenu dans » (rechte-entzug|anschlaege|projektmanager)", async () => {
    const glocke = () => neueSzene({ menue: ["statistik"], anker: {
      "schale-glocke": [{ tag: "div", text: "3", kinder: [{ anker: "schale-glocke-knopf", text: "🔔",
        onClick: (s2) => { const w = s2.anker["schale-glocke"][0]; if (!w.kinder.some((k) => k.anker === "schale-glocke-panel")) w.kinder.push({ anker: "schale-glocke-panel", tag: "div", text: "Schreibrecht entzogen Schwarzes Brett (Aushänge) — Du darfst hier nicht mehr schreiben." }); } }] }],
    } });
    // le constat : panneau fermé, l'enveloppe ne dit que « 3 », et le volet passait pour ouvert
    const b = buehne({ szenen: { "p-rolle-projektmanager": glocke() } });
    const e = await b.spieler.eintrag("p-rolle-projektmanager");
    await ankommen(e.page, BASIS, "/statistik");
    const leser = { profil: "projektmanager", schirm: "glocke", anker: "glocke", wert: "Schreibrecht entzogen" };
    const v = await voletOeffnen(e.page, leser, { timeoutMs: 300, voletAnker: ["schale-glocke-knopf"] });
    expect(v).toMatchObject({ ok: true, grund: "volet ouvert par schale-glocke-knopf" });
    const { lesenPruefen } = await import("../../../scripts/v10/lauf4/ecran/seite.mjs");
    const w = await lesenPruefen(e.page, leser, { timeoutMs: 300 });
    expect(w.ok).toBe(true);
    await b.spieler.pool.alleSchliessen();
  });

  it("26.11 ⑥ une page qui plante : BLOCKED « umgebung » sans attendre, et le geste suivant a un contexte NEUF", async () => {
    const sz = szenen();
    sz["p-vt2609-m03"].absturz = true;
    const b = buehne({ szenen: sz });
    b.spieler.ersteMs = 60000;                       // sans la garde, on sonderait la page morte une minute
    const t0 = Date.now();
    const r1 = await b.spieler.geste(GESTE);
    expect(Date.now() - t0).toBeLessThan(10000);
    expect(r1.statut).toBe("BLOCKED");
    expect(r1.ursache).toBe("umgebung");
    expect(r1.grund).toMatch(/planté/);
    // la machine se calme : le contexte mort n'est PAS rendu au geste suivant
    sz["p-vt2609-m03"].absturz = false;
    const vorher = b.spieler.pool.offen.get("p-vt2609-m03");
    const e = await b.spieler.pool.fuer("p-vt2609-m03");
    expect(e).not.toBe(vorher);
    expect(e.page.isClosed()).toBe(false);
    await b.spieler.pool.alleSchliessen();
  });

  it("26.11 ⑦ la ligne du Verlauf tombée dans l'ARCHIVE (horloge avancée) : le lecteur déplie l'archive et relit", async () => {
    const sz = szenen();
    sz["p-rolle-master"] = neueSzene({ menue: ["verlauf"], anker: {
      "verlauf.liste": [{ tag: "section", text: "0+ Einträge (aktuell) · 25732 im Archiv", kinder: [{ tag: "button", klassen: ["btn-ghost", "sm"], text: "🗄 Archiv einblenden (25732)",
        onClick: (s2) => { s2.anker["verlauf-zeile"] = [{ tag: "div", wert: "bestaetigt", text: "26.11.2026 05:40 · Bestätigung · M03" }]; } }] }],
    } });
    const g = { ...GESTE, lesen: [{ profil: "master", schirm: "verlauf", anker: "verlauf-zeile", wert: "bestaetigt" }] };
    const b = buehne({ szenen: sz });
    const r = await b.spieler.geste(g);
    const l = r.gelesen.find((x) => x.anker === "verlauf-zeile");
    // une ligne trouvée SEULEMENT dans l'archive ne prouve pas que CE geste
    // a écrit (l'archive porte tout l'historique, même code) : non concluant.
    expect(l.ok).toBe(false);
    expect(l.ursache).toBe("verlauf-archiv");
    // 06.11.2026 (cause M n°2) : la mesure « avant » du Verlauf déplie
    // l'archive avant le geste ; cette doublure n'a pas de « Archiv
    // ausblenden », l'archive ne se replie pas, la vue vive est souillée :
    // le lecteur est refusé AVANT de relire, et il le dit.
    expect(l.grund).toMatch(/n'a pas pu replier l'archive/);
    expect(r.statut).toBe("BLOCKED");
    expect(r.ursache).toBe("verlauf-archiv");
    await b.spieler.pool.alleSchliessen();
  });

  // L'archive est un BASCULEMENT (VerlaufView.jsx:241 useState mitArchiv,
  // :488-490 « Archiv einblenden » ↔ « Archiv ausblenden ») : déplié par un
  // lecteur, il le reste au lecteur suivant du même compte, que zumSchirm
  // rejoint sans remount (« schon »). La doublure rejoue ce basculement.
  function verlaufMitArchiv(alteZeile, { frisch = null } = {}) {
    const einblenden = () => ({ tag: "button", klassen: ["btn-ghost", "sm"], text: "🗄 Archiv einblenden (3)",
      onClick: (s2) => { s2.anker["verlauf-zeile"] = [...(frisch ? [frisch] : []), alteZeile]; s2.anker["verlauf.liste"] = [liste(ausblenden())]; } });
    const ausblenden = () => ({ tag: "button", klassen: ["btn-ghost", "sm", "on"], text: "🗄 Archiv ausblenden",
      onClick: (s2) => { if (frisch) s2.anker["verlauf-zeile"] = [frisch]; else delete s2.anker["verlauf-zeile"]; s2.anker["verlauf.liste"] = [liste(einblenden())]; } });
    const liste = (knopf) => ({ tag: "section", text: "0+ Einträge (aktuell) · 3 im Archiv", kinder: [knopf] });
    return { "verlauf.liste": [liste(einblenden())], ...(frisch ? { "verlauf-zeile": [frisch] } : {}) };
  }

  it("verif3 ① deux gestes de suite, MÊME compte, une vieille ligne d'archive seule : les DEUX sont BLOCKED verlauf-archiv", async () => {
    const sz = szenen();
    sz["p-rolle-master"] = neueSzene({ menue: ["verlauf"], anker: verlaufMitArchiv({ tag: "div", wert: "bestaetigt", text: "02.09.2026 07:12 · alt" }) });
    const g = { ...GESTE, lesen: [{ profil: "master", schirm: "verlauf", anker: "verlauf-zeile", wert: "bestaetigt" }] };
    const b = buehne({ szenen: sz });
    const r1 = await b.spieler.geste(g);
    const r2 = await b.spieler.geste({ ...g, id: `${g.id}#2` });
    expect([r1.statut, r1.ursache]).toEqual(["BLOCKED", "verlauf-archiv"]);
    expect([r2.statut, r2.ursache]).toEqual(["BLOCKED", "verlauf-archiv"]);
    // et l'archive est repliée après chaque lecteur
    expect(sz["p-rolle-master"].anker["verlauf-zeile"]).toBeUndefined();
    await b.spieler.pool.alleSchliessen();
  });

  it("verif3 ①bis la vue arrive DÉJÀ dépliée (état laissé par un autre lecteur) : le lecteur la replie d'abord, BLOCKED verlauf-archiv", async () => {
    const sz = szenen();
    sz["p-rolle-master"] = neueSzene({ menue: ["verlauf"], anker: verlaufMitArchiv({ tag: "div", wert: "bestaetigt", text: "02.09.2026 07:12 · alt" }) });
    sz["p-rolle-master"].anker["verlauf.liste"][0].kinder[0].onClick(sz["p-rolle-master"]);   // dépliée avant le geste
    expect(sz["p-rolle-master"].anker["verlauf-zeile"]).toHaveLength(1);
    const g = { ...GESTE, lesen: [{ profil: "master", schirm: "verlauf", anker: "verlauf-zeile", wert: "bestaetigt" }] };
    const b = buehne({ szenen: sz });
    const r = await b.spieler.geste(g);
    expect([r.statut, r.ursache]).toEqual(["BLOCKED", "verlauf-archiv"]);
    await b.spieler.pool.alleSchliessen();
  });

  it("verif3 ② témoin : une ligne FRAÎCHE hors archive donne PASS, deux fois de suite, sans déplier l'archive", async () => {
    const sz = szenen();
    sz["p-rolle-master"] = neueSzene({ menue: ["verlauf"], anker: verlaufMitArchiv({ tag: "div", wert: "bestaetigt", text: "02.09.2026 07:12 · alt" }, { frisch: { tag: "div", wert: "bestaetigt", text: "26.11.2026 05:40 · frisch" } }) });
    const g = { ...GESTE, lesen: [{ profil: "master", schirm: "verlauf", anker: "verlauf-zeile", wert: "bestaetigt" }] };
    const b = buehne({ szenen: sz });
    const r1 = await b.spieler.geste(g);
    const r2 = await b.spieler.geste({ ...g, id: `${g.id}#2` });
    expect(r1.statut).toBe("PASS");
    expect(r2.statut).toBe("PASS");
    expect(r1.gelesen.find((x) => x.anker === "verlauf-zeile").archiv).toBeUndefined();
    await b.spieler.pool.alleSchliessen();
  });

  it("verif2 ② une VIEILLE ligne d'archive du même code, sans écriture du geste, ne donne PAS PASS", async () => {
    const sz = szenen();
    sz["p-rolle-master"] = neueSzene({ menue: ["verlauf"], anker: {
      "verlauf.liste": [{ tag: "section", text: "0+ Einträge (aktuell) · 3 im Archiv", kinder: [{ tag: "button", klassen: ["btn-ghost", "sm"], text: "🗄 Archiv einblenden (3)",
        onClick: (s2) => { s2.anker["verlauf-zeile"] = [{ tag: "div", wert: "bestaetigt", text: "02.09.2026 07:12 · Bestätigung · M03 (ancienne course)" }]; } }] }],
    } });
    const g = { ...GESTE, lesen: [{ profil: "master", schirm: "verlauf", anker: "verlauf-zeile", wert: "bestaetigt" }] };
    const b = buehne({ szenen: sz });
    const r = await b.spieler.geste(g);
    expect(r.statut).not.toBe("PASS");
    expect(r.statut).toBe("BLOCKED");
    expect(r.grund).toMatch(/verlauf-archiv/);
    await b.spieler.pool.alleSchliessen();
  });

  // RELECTURE ADVERSE DE 435cd262e : un sélecteur à la Playwright
  // (`:has-text`) évalué DANS la page lève comme dans Chrome ; la doublure
  // est fidèle, et les lectures de seite.mjs passent par un localisateur.
  it("verif4 ① la doublure est FIDÈLE : dans la page, :has-text / :visible / >> lèvent ; un localisateur les comprend", async () => {
    const b = buehne({ szenen: { "p-rolle-master": neueSzene({ menue: ["verlauf"], anker: { "verlauf.liste": [{ tag: "section", kinder: [{ tag: "button", text: "🗄 Archiv ausblenden" }] }] } }) } });
    const e = await b.spieler.eintrag("p-rolle-master");
    await ankommen(e.page, BASIS, "/verlauf");
    for (const sel of ['button:has-text("Archiv")', "button:visible", "section >> button", 'button:text("Archiv")']) {
      const r = await e.page.evaluate((s) => { try { document.querySelectorAll(s); return "ok"; } catch (x) { return x.name; } }, sel);
      expect([sel, r]).toEqual([sel, "SyntaxError"]);
    }
    expect(await e.page.evaluate(() => document.querySelectorAll('[data-anker="verlauf.liste"] button').length)).toBe(1);
    expect(await e.page.locator('[data-anker="verlauf.liste"] button:has-text("Archiv ausblenden")').count()).toBe(1);
    await b.spieler.pool.alleSchliessen();
  });

  it("verif4 ② une ancre écrite à la Playwright (:has-text) se LIT : sichtbarDa, ankerLesen, messen, befundLesen", async () => {
    const { sichtbarDa, ankerLesen, messen, befundLesen } = await import("../../../scripts/v10/lauf4/ecran/seite.mjs");
    const b = buehne({ szenen: { "p-rolle-master": neueSzene({ menue: ["statistik"], anker: { "k.liste": [{ tag: "div", kinder: [{ tag: "button", text: "Veröffentlichen", attrs: { "data-n": "7" } }, { tag: "button", text: "Löschen" }] }] } }) } });
    const e = await b.spieler.eintrag("p-rolle-master");
    await ankommen(e.page, BASIS, "/statistik");
    const sel = '[data-anker="k.liste"] button:has-text("Veröffentlichen")';
    expect(await sichtbarDa(e.page, sel, { timeoutMs: 0 })).toBe(true);
    expect(await sichtbarDa(e.page, '[data-anker="k.liste"] button:has-text("Archivieren")', { timeoutMs: 0 })).toBe(false);
    const r = await ankerLesen(e.page, sel);
    expect([r.anzahl, r.fehler]).toEqual([1, undefined]);
    expect((await messen(e.page, sel, { attr: "data-n" })).wert).toBe(7);
    expect((await befundLesen(e.page, { objektSel: sel })).objekt).toMatchObject({ da: true });
    await b.spieler.pool.alleSchliessen();
  });
});
