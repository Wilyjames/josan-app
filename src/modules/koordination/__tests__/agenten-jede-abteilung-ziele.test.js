// ============================================================
//  04.09.2026 (16 h 35), ordre de LE PROPRIÉTAIRE : « les Ziele fixés doivent être
//  REÇUS par les différentes Abteilungen ».
//
//  LE TORT MESURÉ AVANT CONSTRUCTION. `zielSpeichern` écrivait le Ziel dans
//  `state:koordination` et sa ligne au Verlauf (ziel_angelegt /
//  ziel_geaendert) — et n'émettait AUCUNE cloche vers l'Abteilung visée
//  (`z.rolle`), alors que les Aufgaben en ont une depuis le 18.07
//  (`aufgabeZugewiesenNotif`, canal `dispo:<rolle>`) et les Berichte depuis
//  le 04.09 à 14 h 25 (`berichtGemeldetNotifs`, id `bericht:<id>:<rolle>`).
//  Et l'écran qui montre les Ziele — `ziele`, TeamleiterBereich › ZieleTab —
//  n'est dans `DISPO_ALLOW` que pour master, chefin et teamleiter : les huit
//  Abteilungen de `KOORD_ROLLEN` (einsatzleiter, statistiker, lohn,
//  kraftstoff, fuhrpark, verwaltung, material, lnb) ne voyaient leur propre
//  objectif NULLE PART. Cible fixée, verdict porté au trimestre, et le
//  service jugé n'avait jamais lu la cible.
//
//  LA CHAÎNE COMPLÈTE, Abteilung par Abteilung, et rien de moins :
//    ① la POSE sonne — `dispo:<rolle>`, id DÉTERMINISTE `ziel:<id>:<rolle>` ;
//    ② une REFORMULATION remplace sa propre cloche (même id, pas une seconde) ;
//    ③ un CHANGEMENT d'Abteilung sonne chez la nouvelle — et retire l'avis
//      de l'ancienne, qui n'est plus visée ;
//    ④ le VERDICT (erreicht / verfehlt) sonne aussi, sous son PROPRE id
//      `ziel:<id>:<rolle>:status` : il n'efface pas l'avis de pose ;
//    ⑤ l'ÉCRAN existe — `MeineZiele` montre à ce profil SES Ziele et pas ceux
//      d'un autre, en tuiles ouvrables au clic ET au clavier ;
//    ⑥ et il est MONTÉ dans le cockpit de chaque profil (le coin todo, la
//      seule vue que les quatorze possèdent) — sinon rien de ce qui précède
//      n'atteindrait personne.
//
//  Ce banc JOUE le repository sur le magasin en mémoire (MEM/DEMO, comme ses
//  voisins), relit par les vrais lecteurs (`notificationsRepository.list`,
//  `verlaufListe`) et rend l'écran par `react-dom/server`. Il ne lit le TEXTE
//  des sources que là où il s'agit de MONTAGE : un écran ne se joue pas ici,
//  mais l'absence d'un montage se mesure noir sur blanc.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";
import { frageHostSetzen, _frageZuruecksetzen } from "../../../lib/frage.js";
import { koordinationRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { zielZugewiesenNotif, zielPeriodeLabel, ZIEL_VIEW } from "../../notifications/ereignisse.js";
import { KOORD_ROLLEN } from "../logic.js";
import { MeineZieleTafel, zielLesen, zieleMeinerAbteilung } from "../components/MeineZiele.jsx";

//  Les HUIT Abteilungen que l'ordre du 16 h 35 nomme — celles qui n'ont pas
//  l'écran `ziele` et pour qui tout ceci a été construit. Elles sont
//  vérifiées une à une, ET la liste entière de KOORD_ROLLEN l'est aussi :
//  une cloche qui ne marcherait que pour huit noms écrits à la main
//  divergerait de la matrice au premier profil ajouté (la leçon du 09.08).
const ACHT = ["einsatzleiter", "statistiker", "lohn", "kraftstoff",
  "fuhrpark", "verwaltung", "material", "lnb"];

const lies = (p) => readFileSync(path.resolve(process.cwd(), p), "utf8");
const APP = lies("src/legacy/App.jsx");
const TODOECKE = lies("src/modules/todo/components/TodoEcke.jsx");
const MEINEZIELE = lies("src/modules/koordination/components/MeineZiele.jsx");

const ANKER = "2026-09-04T09:00:00.000Z";
const TAG = "2026-09-04";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  _frageZuruecksetzen();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { _frageZuruecksetzen(); });

const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const setzen = (rolle, extra = {}) => koordinationRepository.zielSpeichern({
  rolle, periode: "tag", datum: TAG, titel: `Ziel der Abteilung — ${rolle}`,
  beschreibung: "Was heute erreicht sein muss.", ...extra,
});

// ============================================================
//  ① LA POSE SONNE CHEZ L'ABTEILUNG VISÉE
// ============================================================
describe("① Un Ziel fixé est REÇU — une cloche par Abteilung visée", () => {
  it("les huit Abteilungen de l'ordre sont bien dans KOORD_ROLLEN, et la matrice les connaît", () => {
    const fehlend = ACHT.filter((r) => !KOORD_ROLLEN.includes(r));
    expect(fehlend, `hors du catalogue des cibles : ${fehlend.join(", ")}`).toEqual([]);
    const unbekannt = ACHT.filter((r) => !DISPO_ALLOW[r]);
    expect(unbekannt, `profils que la matrice ignore : ${unbekannt.join(", ")}`).toEqual([]);
    // LE FAIT QUI REND CE BANC NÉCESSAIRE : aucune des huit n'a l'écran
    // `ziele`. Sans le bloc `MeineZiele`, elles n'ont aucun endroit où lire.
    for (const r of ACHT) {
      expect(DISPO_ALLOW[r], `« ${r} » aurait l'écran ziele — ce banc perdrait son motif`)
        .not.toContain("ziele");
    }
  });

  it.each(KOORD_ROLLEN)("« %s » reçoit la cloche de son Ziel, à l'id déterministe", async (rolle) => {
    const z = await setzen(rolle);
    expect(z.rolle).toBe(rolle);
    const n = (await glockeDispo(rolle)).find((x) => x.id === `ziel:${z.id}:${rolle}`);
    expect(n, `« ${rolle} » n'apprend pas qu'un Ziel lui a été fixé`).toBeTruthy();
    expect(n.an).toBe("dispo:" + rolle);
    expect(n.typ).toBe("ziel_zugewiesen");
    expect(n.prioritaet).toBe("wichtig");
    expect(n.titel).toBe("Neues Ziel für deine Abteilung");
    // Le texte NOMME le titre, la période et la date : la cloche se lit sans
    // ouvrir l'écran (règle du 04.09 sur les Berichte, reprise ici).
    expect(n.text).toContain(`Ziel der Abteilung — ${rolle}`);
    expect(n.text).toContain("Tagesziel");
    expect(n.text).toContain(TAG);
    // Et le clic mène à un écran que CE profil possède — jamais un clic mort.
    expect(n.ziel).toEqual({ view: ZIEL_VIEW });
    expect(DISPO_ALLOW[rolle], `« ${rolle} » ne peut pas ouvrir ${ZIEL_VIEW}`).toContain(ZIEL_VIEW);
  });

  it("un Ziel SANS Abteilung (« — alle — ») ne sonne nulle part : on ne diffuse pas", async () => {
    const z = await koordinationRepository.zielSpeichern({
      periode: "woche", datum: TAG, titel: "Ziel für alle", rolle: null });
    for (const r of KOORD_ROLLEN) {
      const traf = (await glockeDispo(r)).filter((x) => String(x.id || "").startsWith(`ziel:${z.id}:`));
      expect(traf, `« ${r} » reçoit un Ziel qui ne vise personne`).toHaveLength(0);
    }
  });

  it("le payload ne devine RIEN : sans rolle ou sans zielId, aucune cloche", () => {
    expect(zielZugewiesenNotif("lohn", { zielId: "z1", titel: "T", periode: "woche", datum: TAG }).id)
      .toBe("ziel:z1:lohn");
    expect(zielZugewiesenNotif("", { zielId: "z1", titel: "T" })).toBeNull();
    expect(zielZugewiesenNotif("lohn", { titel: "T" })).toBeNull();
    expect(zielZugewiesenNotif(null)).toBeNull();
    // Le libellé de période est écrit UNE fois : l'écran et la cloche le
    // partagent, ils ne peuvent pas se contredire.
    expect(zielPeriodeLabel("tag")).toBe("Tagesziel");
    expect(zielPeriodeLabel("woche")).toBe("Wochenziel");
  });

  it("la cloche ne remplace pas la trace : le Verlauf porte la même pose (n158)", async () => {
    const z = await setzen("material");
    const e = (await verlaufListe("koordination"))
      .find((x) => x.aktion === "ziel_angelegt" && x.ref === z.id);
    expect(e, "la pose d'un Ziel n'atteint pas le Verlauf").toBeTruthy();
    expect(e.details.rolle).toBe("material");
  });
});

// ============================================================
//  ② UNE REFORMULATION REMPLACE SA PROPRE CLOCHE
// ============================================================
describe("② Un Ziel reformulé ne sonne pas deux fois", () => {
  it.each(KOORD_ROLLEN)("« %s » : même id, une seule cloche, le NOUVEAU texte", async (rolle) => {
    const z = await setzen(rolle);
    await koordinationRepository.zielSpeichern({ id: z.id, rolle, periode: "tag",
      datum: TAG, titel: `Ziel der Abteilung — ${rolle} (neu formuliert)` });
    const treffer = (await glockeDispo(rolle)).filter((x) => x.id === `ziel:${z.id}:${rolle}`);
    expect(treffer, `« ${rolle} » reçoit deux cloches pour un seul Ziel`).toHaveLength(1);
    expect(treffer[0].text).toContain("(neu formuliert)");
    // La reformulation se dit comme telle : « on t'a fixé » et « on a réécrit
    // ce qu'on t'avait fixé » ne se lisent pas pareil.
    expect(treffer[0].titel).toBe("Ziel deiner Abteilung geändert");
  });
});

// ============================================================
//  ③ LE CHANGEMENT D'ABTEILUNG
// ============================================================
describe("③ Un Ziel qui change d'Abteilung sonne chez la NOUVELLE", () => {
  it.each(ACHT)("de « teamleiter » vers « %s » : la nouvelle est prévenue", async (rolle) => {
    const z = await setzen("teamleiter");
    await koordinationRepository.zielSpeichern({ id: z.id, rolle, periode: "tag",
      datum: TAG, titel: `Ziel der Abteilung — ${rolle}` });
    const n = (await glockeDispo(rolle)).find((x) => x.id === `ziel:${z.id}:${rolle}`);
    expect(n, `« ${rolle} » hérite d'un Ziel sans l'apprendre`).toBeTruthy();
    expect(n.an).toBe("dispo:" + rolle);
  });

  it("l'ANCIENNE Abteilung ne garde pas sous les yeux un Ziel qui ne la vise plus", async () => {
    const z = await setzen("kraftstoff");
    expect((await glockeDispo("kraftstoff")).find((x) => x.id === `ziel:${z.id}:kraftstoff`)).toBeTruthy();
    await koordinationRepository.zielSpeichern({ id: z.id, rolle: "fuhrpark",
      periode: "tag", datum: TAG, titel: "Ziel der Abteilung — fuhrpark" });
    expect((await glockeDispo("fuhrpark")).find((x) => x.id === `ziel:${z.id}:fuhrpark`)).toBeTruthy();
    expect((await glockeDispo("kraftstoff")).find((x) => x.id === `ziel:${z.id}:kraftstoff`),
      "l'ancienne Abteilung lit encore un objectif qui ne lui est plus fixé").toBeFalsy();
  });

  it("un Ziel SUPPRIMÉ emporte ses deux cloches — un avis vers le vide est un clic mort", async () => {
    const z = await setzen("lnb");
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht" });
    await koordinationRepository.zielLoeschen(z.id, "Ziel ist hinfaellig");
    const rest = (await glockeDispo("lnb"))
      .filter((x) => String(x.id || "").startsWith(`ziel:${z.id}:`));
    expect(rest, "la cloche survit au Ziel qu'elle prétend ouvrir").toEqual([]);
  });
});

// ============================================================
//  ④ LE VERDICT
// ============================================================
describe("④ erreicht / verfehlt — l'Abteilung apprend ce qu'on a jugé sur elle", () => {
  it.each(KOORD_ROLLEN)("« %s » reçoit le verdict, sous son PROPRE id", async (rolle) => {
    const z = await setzen(rolle);
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht", wer: "le propriétaire" });
    const liste = await glockeDispo(rolle);
    const u = liste.find((x) => x.id === `ziel:${z.id}:${rolle}:status`);
    expect(u, `« ${rolle} » ne sait pas que son Ziel a été jugé`).toBeTruthy();
    expect(u.typ).toBe("ziel_bewertet");
    expect(u.titel).toBe("Ziel deiner Abteilung bewertet");
    expect(u.text).toContain("erreicht");
    expect(u.ziel).toEqual({ view: ZIEL_VIEW });
    // Le verdict n'EFFACE PAS l'avis de pose : deux faits, deux adresses.
    expect(liste.find((x) => x.id === `ziel:${z.id}:${rolle}`),
      "le verdict a mangé l'avis de pose").toBeTruthy();
  });

  it("« verfehlt » se dit aussi, et un jugement révisé remplace le sien", async () => {
    const z = await setzen("statistiker");
    await koordinationRepository.zielStatus({ id: z.id, status: "verfehlt" });
    let treffer = (await glockeDispo("statistiker")).filter((x) => x.id === `ziel:${z.id}:statistiker:status`);
    expect(treffer).toHaveLength(1);
    expect(treffer[0].text).toContain("verfehlt");
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht" });
    treffer = (await glockeDispo("statistiker")).filter((x) => x.id === `ziel:${z.id}:statistiker:status`);
    expect(treffer, "deux verdicts empilés pour un seul Ziel").toHaveLength(1);
    expect(treffer[0].text).toContain("erreicht");
  });

  it("un Ziel sans Abteilung jugé ne sonne chez personne", async () => {
    const z = await koordinationRepository.zielSpeichern({
      periode: "tag", datum: TAG, titel: "Ziel für alle" });
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht" });
    for (const r of KOORD_ROLLEN) {
      expect((await glockeDispo(r)).filter((x) => String(x.id || "").includes(`ziel:${z.id}:`)))
        .toHaveLength(0);
    }
  });
});

// ============================================================
//  ⑤ L'ÉCRAN — chaque Abteilung voit LES SIENS, et pas ceux d'un autre
// ============================================================
describe("⑤ MeineZiele — le profil lit SES objectifs", () => {
  //  Un jeu où CHAQUE Abteilung a un Ziel du jour et un de la semaine, plus
  //  un Ziel « pour tous » (rolle vide) que personne ne doit s'approprier.
  const ZIELE = [
    ...KOORD_ROLLEN.flatMap((r) => ([
      { id: `zt-${r}`, periode: "tag", datum: TAG, rolle: r, status: "offen",
        titel: `Tagesziel von ${r}`, beschreibung: `Beschreibung ${r}` },
      { id: `zw-${r}`, periode: "woche", datum: TAG, rolle: r, status: "erreicht",
        titel: `Wochenziel von ${r}`, beschreibung: null },
    ])),
    { id: "z-alle", periode: "tag", datum: TAG, rolle: null, status: "offen",
      titel: "Ziel ohne Abteilung", beschreibung: null },
  ];
  //  Le banc rend en `.test.js` : pas de JSX ici, `createElement` comme chez
  //  ses voisins (abschluss/agenten-bau-monat-ohne-foto-hat-eine-tuer).
  const rendere = (drole, ziele = ZIELE) =>
    renderToStaticMarkup(createElement(MeineZieleTafel, { drole, ziele, anker: ANKER }));

  it.each(KOORD_ROLLEN)("« %s » voit ses deux Ziele — et AUCUN de ceux des autres", (rolle) => {
    const html = rendere(rolle);
    expect(html).toContain(`Tagesziel von ${rolle}`);
    expect(html).toContain(`Wochenziel von ${rolle}`);
    for (const andere of KOORD_ROLLEN.filter((x) => x !== rolle)) {
      expect(html, `« ${rolle} » lit le Ziel de « ${andere} »`)
        .not.toContain(`Tagesziel von ${andere}`);
      expect(html).not.toContain(`Wochenziel von ${andere}`);
    }
    // Un Ziel qui ne vise personne n'est pas « le mien ».
    expect(html, "un Ziel sans Abteilung est présenté comme celui du profil")
      .not.toContain("Ziel ohne Abteilung");
  });

  it("la sélection est pure et se mesure sans rendu", () => {
    for (const r of KOORD_ROLLEN) {
      expect(zieleMeinerAbteilung(ZIELE, "tag", r, ANKER).map((z) => z.id)).toEqual([`zt-${r}`]);
      expect(zieleMeinerAbteilung(ZIELE, "woche", r, ANKER).map((z) => z.id)).toEqual([`zw-${r}`]);
    }
    expect(zieleMeinerAbteilung(ZIELE, "tag", null, ANKER)).toEqual([]);
    expect(zieleMeinerAbteilung(ZIELE, "tag", "kein_profil", ANKER)).toEqual([]);
  });

  it("chaque tuile est une PORTE — role=button et tabindex=0, souris et clavier", () => {
    const html = rendere("kraftstoff");
    expect(html).toContain('class="kf-item klickbar"');
    expect(html).toContain('role="button"');
    expect(html).toContain('tabindex="0"');
    // Deux tuiles (le Tagesziel et le Wochenziel) : les DEUX sont ouvrables.
    expect(html.split('class="kf-item klickbar"').length - 1).toBe(2);
  });

  it("AUCUNE porte de VERDICT : juger reste à celui qui a posé le Ziel", () => {
    const html = rendere("verwaltung");
    // 04.09.2026 (19 h 55), le propriétaire — l'Abteilung peut désormais faire sa
    // RÜCKMELDUNG (« le Ziel est erledigt »), et c'est le seul geste qu'elle
    // porte : `zielRueckmelden`, une porte qui ne sait poser qu'un état et le
    // refuse à un service tiers. Les TROIS portes du verdict et de la vie du
    // Ziel — juger, effacer, reformuler — restent hors de cet écran, et c'est
    // exactement ce que ce test garde depuis 16 h 35.
    for (const pforte of ["zielStatus", "zielLoeschen", "zielSpeichern"]) {
      expect(MEINEZIELE, `MeineZiele appelle ${pforte} — le verdict n'est pas à l'Abteilung`)
        .not.toContain(pforte + "(");
    }
    expect(html).toContain("Lesen");
    expect(html).not.toContain("Löschen");
  });

  it("sans Ziel dans la période, l'écran le DIT — il ne reste pas vide", () => {
    const html = rendere("lohn", []);
    expect(html).toContain("Keine Ziele für deine Abteilung in diesem Zeitraum.");
  });

  it("le taux d'atteinte se lit sur le bloc de la semaine (1/1 · 100 %)", () => {
    const html = rendere("fuhrpark");
    expect(html).toContain("1/1");
    expect(html).toContain("100%");
  });
});

// ============================================================
//  ⑤ bis — LA BOÎTE DE LECTURE (banc n°145 : chaque frage() porte son okLabel)
// ============================================================
describe("⑤ bis · frage() — okLabel toujours, gefahr jamais", () => {
  it("la boîte de lecture nomme le Ziel, sa période, sa date et son stand", async () => {
    let gestellt = null;
    const ab = frageHostSetzen((e) => { gestellt = e; e.aufloesen(true); });
    await zielLesen({ id: "z1", titel: "TÜV-Rückstände aufholen", periode: "woche",
      datum: TAG, status: "erreicht", beschreibung: "Ziel der Vorwoche." });
    ab();
    expect(gestellt, "aucune boîte ne s'est ouverte").toBeTruthy();
    expect(gestellt.titel).toBe("TÜV-Rückstände aufholen");
    expect(gestellt.text).toContain("Wochenziel");
    expect(gestellt.details).toContain("Ziel der Vorwoche.");
    expect(gestellt.details).toContain("Wochenziel");
    expect(gestellt.details).toContain("erreicht");
    // Lire n'efface rien : le danger n'est pas laissé au hasard, il est NIÉ.
    expect(gestellt.gefahr).toBe(false);
    expect(gestellt.okLabel).toBe("Schließen");
    // Un texte de Ziel ne se tronque pas (même règle que les Berichte).
    expect(MEINEZIELE).not.toMatch(/\.slice\(0, ?\d+\)/);
  });

  it("un Ziel sans description ouvre quand même, et le dit", async () => {
    let gestellt = null;
    const ab = frageHostSetzen((e) => { gestellt = e; e.aufloesen(true); });
    await zielLesen({ id: "z2", titel: "Ohne Text", periode: "tag", datum: TAG, status: "offen" });
    ab();
    expect(gestellt.details).toContain("Dieses Ziel hat keine Beschreibung");
    expect(gestellt.okLabel).toBe("Schließen");
    expect(gestellt.gefahr).toBe(false);
  });

  it("TOUT frage() de ce fichier porte un okLabel et déclare gefahr:false", () => {
    const anzahl = (MEINEZIELE.match(/frage\(\{/g) || []).length;
    expect(anzahl, "plus aucune boîte dans MeineZiele — ce test perdrait son objet")
      .toBeGreaterThan(0);
    // La virgule finale distingue le CHAMP de ses mentions en commentaire :
    // l'en-tête du fichier explique pourquoi `gefahr: false` est explicite,
    // et cette explication ne doit pas se compter comme une boîte de plus.
    expect((MEINEZIELE.match(/okLabel: /g) || []).length).toBe(anzahl);
    expect((MEINEZIELE.match(/gefahr: false,/g) || []).length).toBe(anzahl);
  });
});

// ============================================================
//  ⑥ LE MONTAGE — sans lui, rien de tout cela n'atteint personne
// ============================================================
describe("⑥ Le bloc est MONTÉ dans le cockpit de chaque Abteilung", () => {
  it("App.jsx rend le coin todo sur la vue « todos », en lui passant le profil", () => {
    expect(APP).toMatch(/const TodoEcke=faul\(\(\)=>import\("\.\.\/modules\/todo\/components\/TodoEcke\.jsx"\)\);/);
    expect(APP, "le coin todo n'est monté nulle part")
      .toMatch(/\{view==="todos"&&<TodoEcke drole=\{drole\}/);
  });

  it("`MeineZiele` est monté dans TodoEcke SANS condition de rôle", () => {
    expect(TODOECKE).toMatch(/import MeineZiele from "\.\.\/\.\.\/koordination\/components\/MeineZiele\.jsx";/);
    // 04.09.2026 (19 h 55), le propriétaire — « celui chez qui c'est fixé doit pouvoir
    // faire une Rückmeldung comme quoi le Ziel est erledigt » : le bloc porte
    // désormais un geste d'écriture, donc il reçoit le `toast` du coin todo —
    // sans lui, une Rückmeldung refusée par la porte échouerait en silence.
    // Le montage reste SANS condition de rôle, et c'est cela que ce banc garde.
    expect(TODOECKE, "le bloc des Ziele n'est monté nulle part")
      .toMatch(/<MeineZiele drole=\{drole\} toast=\{toast\} \/>/);
    const i = TODOECKE.indexOf("<MeineZiele");
    const zeile = TODOECKE.slice(TODOECKE.lastIndexOf("\n", i), TODOECKE.indexOf("\n", i));
    expect(zeile, "une garde de rôle priverait une Abteilung de ses propres Ziele")
      .not.toMatch(/drole\s*===|includes\(drole\)|\?\s*</);
  });

  it("« todos » — la vue de la cloche — est dans DISPO_ALLOW de CHAQUE profil visable", () => {
    const ohne = KOORD_ROLLEN.filter((r) => !(DISPO_ALLOW[r] || []).includes(ZIEL_VIEW));
    expect(ohne, `ces profils n'atteindraient jamais leurs Ziele : ${ohne.join(", ")}`).toEqual([]);
  });

  it("le montage et la cloche visent le MÊME écran — ils ne peuvent pas diverger", () => {
    // `ZIEL_VIEW` est la seule autorité : si quelqu'un déplace le bloc, cette
    // constante doit bouger avec lui, et la cloche suit.
    expect(ZIEL_VIEW).toBe("todos");
    expect(APP).toContain('view==="todos"');
  });
});
