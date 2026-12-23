// ============================================================
//  S45 — « KEIN SCHEIN, KEINE ZUORDNUNG », RÉPARATION DU ROUGE DE
//  CONFIRMATION (KONF2, voie 5, 05.09.2026 au soir).
//
//  CE QUE LE MESUREUR A RENDU. `S45.confirm.json` = ROUGE sur `repariert[0]`
//  (« la Zuordnung immédiate trace désormais `zuordnung_angelegt` ») : le REFUS
//  se trace et s'affiche parfaitement, mais le geste de RÉUSSITE n'a pas abouti
//  — l'option du candidat P-KETTE avait disparu du select entre deux
//  navigations, et une fiche au nom corrompu a été retrouvée ensuite. Le
//  mesureur lui-même a nommé la cause probable : un artefact de sa frappe
//  scriptée, pas une lecture de défaut applicatif. Ce banc ne rejoue pas son
//  écran (le correcteur est au banc) : il fait les trois choses qu'un banc peut
//  faire à sa place.
//
//  ① IL RÉPARE DEUX DÉFAUTS NEUFS, TROUVÉS DANS LE TERRITOIRE EXACT DE S45 —
//    tous deux nés des six vagues du jour, tous deux invisibles au mesureur
//    parce que son passage s'est arrêté avant :
//
//    ⑫⑬ LA PORTE D'ALLER ÉTAIT FERMÉE, CELLE DU RETOUR OUVERTE. La vague du
//      matin a posé `fuhrparkRechtFehler` sur QUATRE portes (`speichern`,
//      `zuordnen`, `zuordnungPeriodeSpeichern`, `fuehrerscheinSetzen`) pour la
//      cellule « Rollen & droits » de S45 — « le droit retiré agit sur la
//      session vivante, écran ET réseau : bouton absent + refus SERVEUR ». Elle
//      n'a pas suivi sur les DEUX portes qui DÉFONT le même fait :
//      `zuordnungPeriodeBearbeiten`, qui réécrit qui roulait du … au … (et
//      libère le conducteur courant dès qu'on pose un `bis`), et
//      `zuordnungPeriodeLoeschen`, qui l'efface. Poser la preuve du §126
//      demandait le droit ; la réécrire et la détruire n'en demandaient aucun.
//      Le ✎ et le 🗑 sont DOUZE LIGNES sous le select, dans la même carte
//      (`ZuordnungKarte`) : l'écran les cachait sous son `<fieldset disabled>`,
//      le réseau les laissait passer. C'est n°403 mot pour mot, et c'est la
//      forme exacte du défaut que le correcteur de S30 a trouvé le même soir
//      sur `abzugStornieren`.
//
//    ⑭ L'ÉCRAN DISAIT ENCORE L'ANCIENNE PHRASE. La décision de Proprietaire n°26c
//      fixe la valeur attendue de S45 : « Führerschein abgelaufen SEIT
//      30.06.2026 ». Le dépôt l'a reçue le 05.09 au matin
//      (`fuehrerscheinSperrText`). `FuhrparkBereich#fsMelden` recomposait la
//      sienne à la main et rendait « … abgelaufen (30.06.2026) » — et comme
//      l'écran refuse AVANT l'aller-retour, le texte du dépôt n'atteint JAMAIS
//      l'homme sur ce chemin : la décision était câblée là où personne ne la
//      lit. Le mesureur KONF2 a lu la phrase à parenthèses, VERBATIM, et l'a
//      classée « doctrine non tranchée par le correcteur » : elle l'était.
//
//  ② IL DIT LE FAUX ROUGE, avec sa mécanique et non avec une opinion : la
//    disparition de l'option est entièrement expliquée par la source, et aucune
//    ligne d'application n'est en cause (clauses ⑯⑰).
//
//  ③ IL DIT LE FAUX « KEIN BILDSCHIRM ». Le mesureur a classé `repariert[1]`
//    (`details.nummerVorher`) « kein Bildschirm », après lecture de
//    `VerlaufView.jsx` : vrai de `vorher/nachher` et de `betroffenText`, faux du
//    troisième afficheur de la même ligne — `bezugText`, qui déplie `details`
//    quand `ref` n'est qu'un identifiant technique. C'est ce que la
//    confirmation voie4 avait lu à l'écran (« nummer: F-2211-04 puis nummer:
//    F-9033-26 »). Le champ A une surface (clause ⑱).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { bezugText } from "../../../lib/konsequenzen.js";
import { neuerMitarbeiterMitSpur as ficheMitSpur } from "../../verwaltung/mitarbeiterAnlegen.js";   // K1-BAU-BANK6 : la fabrique de « + Mitarbeiter » depuis M16
import { SCHREIB_BEREICHE, FUHRPARK_SCHREIBT, schreibRollen } from "../../../lib/roles.js";
import {
  fuehrerscheinSperre, fuehrerscheinStatus, fuehrerscheinSperrText,
  fuehrerscheinSperrTeile, fuehrerscheinSperrGrund, FS_SEIT_WORT,
} from "../logic.js";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const BEREICH = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");
const APP = quelle();

// Le sol du scénario, préfixé P-KETTE : personne de réel n'est acteur ici, et
// rien de tout cela ne quitte la mémoire du test.
const MA = { id: "pk45k2a", name: "P-KETTE-S45K2 (Michel Leroy)" };
const FZ = "P-FZ-KETTE-S45K2";
const SCHEIN_ABGELAUFEN = { nummer: "F-2211-04", klasse: "B", gueltigBis: "2026-06-30" };
const SCHEIN_GUELTIG = { nummer: "F-9033-26", klasse: "B", gueltigBis: "2031-08-14" };

const ETAT = () => ({
  fahrzeuge: [{ id: FZ, kennzeichen: "HAN-JS 88", typ: "bus", status: "verfuegbar",
    name: "P-KETTE-Crafter", tuevBis: "2030-01-01", mitarbeiterId: null }],
  zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: { [MA.id]: SCHEIN_GUELTIG },
  protokolle: [], dokumente: [], fahrzeugAnfragen: [],
});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "P-Marek Feld", rolle: "Fuhrpark" });
  await sSet(FUHRPARK_KEY, ETAT());
});

const uebersicht = () => fuhrparkRepository.uebersicht();
const spuren = async (aktion) => (await verlaufListe("fuhrpark")).filter((e) => e.aktion === aktion);

/** Une période OUVERTE, posée par la porte elle-même (jamais à la main dans le
 *  magasin) : c'est la preuve du §126 que les deux gestes du retour touchent. */
async function periodeOffen() {
  await fuhrparkRepository.zuordnungPeriodeSpeichern({
    fahrzeugId: FZ, mitarbeiterId: MA.id, mitarbeiterName: MA.name,
    von: "2026-09-01", bis: null, akteur: "P-Marek Feld",
  });
  const z = (await uebersicht()).zuordnungen.find((x) => x.fahrzeugId === FZ && !x.bis);
  expect(z, "le sol du banc : une période ouverte existe").toBeTruthy();
  return z;
}

// Le rôle à qui la maison a retiré le domaine : la surcharge du tableau
// SCHREIBRECHTE des Stammdaten, exactement celle que Proprietaire pose à l'écran.
const OHNE_FUHRPARK = { fuhrpark: ["master", "chefin"] };
const REFUS = /Kein Schreibrecht|Fuhrpark/;

describe("S45 · ⑫⑬ LE RETOUR SUR LE MÊME DROIT QUE L'ALLER", () => {
  it("⑫ réécrire les bornes d'une période est refusé au rôle à qui `fuhrpark` a été retiré — et la période ne bouge pas", async () => {
    const z = await periodeOffen();
    let motif = "";
    await fuhrparkRepository.zuordnungPeriodeBearbeiten({
      id: z.id, bis: "2026-09-20", rolle: "fuhrpark", schreibRechte: OHNE_FUHRPARK,
    }).catch((e) => { motif = String(e.message); });
    expect(motif, "le refus existe ET nomme le domaine").toMatch(REFUS);
    const apres = (await uebersicht()).zuordnungen.find((x) => x.id === z.id);
    expect(apres.bis, "aucune borne n'a bougé").toBe(null);
    expect((await uebersicht()).fahrzeuge[0].mitarbeiterId,
      "et le conducteur courant n'a pas été libéré en douce").toBe(MA.id);
    expect((await spuren("zuordnung_periode_bearbeitet")).length,
      "un refus de droit n'écrit rien au Verlauf").toBe(0);
  });

  it("⑬ EFFACER la preuve du §126 est refusé de la même façon — la période survit", async () => {
    const z = await periodeOffen();
    let motif = "";
    await fuhrparkRepository.zuordnungPeriodeLoeschen({
      id: z.id, rolle: "fuhrpark", schreibRechte: OHNE_FUHRPARK, grund: "Banc: geprüfte Löschung" }).catch((e) => { motif = String(e.message); });
    expect(motif, "le refus existe ET nomme le domaine").toMatch(REFUS);
    expect((await uebersicht()).zuordnungen.some((x) => x.id === z.id),
      "la preuve de qui roulait est toujours là").toBe(true);
    expect((await spuren("zuordnung_periode_geloescht")).length).toBe(0);
  });

  it("⑭ ALLER et RETOUR répondent la MÊME chose au MÊME droit retiré", async () => {
    const z = await periodeOffen();
    const dire = async (fn) => { try { await fn(); return null; } catch (e) { return String(e.message); } };
    const aller = await dire(() => fuhrparkRepository.zuordnen({
      fahrzeugId: FZ, mitarbeiterId: null, akteur: "x", rolle: "fuhrpark", schreibRechte: OHNE_FUHRPARK }));
    const retourB = await dire(() => fuhrparkRepository.zuordnungPeriodeBearbeiten({
      id: z.id, bis: "2026-09-20", rolle: "fuhrpark", schreibRechte: OHNE_FUHRPARK }));
    const retourL = await dire(() => fuhrparkRepository.zuordnungPeriodeLoeschen({
      id: z.id, rolle: "fuhrpark", schreibRechte: OHNE_FUHRPARK, grund: "Banc: geprüfte Löschung" }));
    expect(aller, "la porte d'aller refusait déjà").not.toBeNull();
    expect(retourB, "les deux moitiés du même geste disent le même mot").toBe(aller);
    expect(retourL).toBe(aller);
  });

  it("⑮ LE DOUTE NE REFUSE JAMAIS — un appel SANS rôle passe comme avant (les ~20 bancs voisins restent verts)", async () => {
    const z = await periodeOffen();
    await fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: z.id, bis: "2026-09-20" });
    expect((await uebersicht()).zuordnungen.find((x) => x.id === z.id).bis).toBeTruthy();
    await fuhrparkRepository.zuordnungPeriodeLoeschen({ id: z.id, grund: "Banc: geprüfte Löschung" });
    expect((await uebersicht()).zuordnungen.some((x) => x.id === z.id)).toBe(false);
    // Et les trois profils de la maison, eux, gardent la main.
    expect(schreibRollen("fuhrpark", null), "aucun profil ne gagne ni ne perd un droit")
      .toEqual(FUHRPARK_SCHREIBT);
    expect(SCHREIB_BEREICHE.fuhrpark.standard).toEqual(["master", "chefin", "fuhrpark"]);
    for (const rolle of FUHRPARK_SCHREIBT) {
      const z2 = await periodeOffen();
      await fuhrparkRepository.zuordnungPeriodeLoeschen({ id: z2.id, rolle, schreibRechte: null, grund: "Banc: geprüfte Löschung" });
      expect((await uebersicht()).zuordnungen.some((x) => x.id === z2.id),
        `${rolle} défait encore ce qu'il a posé`).toBe(false);
    }
  });

  it("⑯ SOURCE — l'écran passe le droit aux SIX portes, sinon elles ne peuvent refuser que ce qu'elles reçoivent", () => {
    const memo = BEREICH.slice(BEREICH.indexOf("const fp = useMemo("), BEREICH.indexOf("const ma = mitarbeiter"));
    for (const porte of ["speichern", "zuordnen", "zuordnenPeriode", "fuehrerscheinSetzen",
      "periodeBearbeiten", "periodeLoeschen"])
      expect(memo, `${porte} reçoit rolle + schreibRechte`).toMatch(
        new RegExp(porte + ":\\s*\\(\\w+\\)\\s*=>\\s*fpRoh\\." + porte + "\\(\\{\\s*\\.\\.\\.\\w+,\\s*\\.\\.\\.recht\\s*\\}\\)"));
    expect(memo).toContain("const recht = { rolle: drole, schreibRechte };");
    // Les DEUX sites d'appel de la carte n'ont pas bougé : un banc voisin
    // (`agenten-bauD-bestaetigung-kacheln-felder`) lit `await periodeLoeschen(`
    // dans le corps de `periodeEntfernen`.
    // 24.09.2026 (3425afa1) : l'appel transmet désormais le motif que la
    // porte exige (Gate Sweep ⑤) ; le droit, lui, passe toujours par `recht`.
    expect(BEREICH).toContain('await periodeLoeschen({ id: z.id, grund: String(a.text || "").trim() });');
    expect(BEREICH).toContain("await periodeBearbeiten({ id: z.id, von: eVon, bis: eBis });");
  });
});

describe("S45 · ⑭ LA PHRASE QUE L'HOMME LIT — décision de Proprietaire n°26c", () => {
  it("⑰ l'écran ne recompose plus sa date entre parenthèses : le mot et la date viennent de la source unique", () => {
    const bloc = BEREICH.slice(BEREICH.indexOf("const fsMelden ="), BEREICH.indexOf("const fsRefus ="));
    expect(bloc, "la source unique du dépôt").toContain("fuehrerscheinSperrTeile(sp, akte)");
    expect(bloc, "on traduit le MOT, jamais la phrase composée (A8)").toContain("tt(wort)");
    expect(bloc, "et jamais la date").toContain('(datum ? " " + datum : "")');
    // La forme d'avant a QUITTÉ l'écran — sinon la décision resterait câblée
    // dans le dépôt, là où l'homme ne lit jamais.
    expect(bloc, "plus de date entre parenthèses recomposée à la main")
      .not.toMatch(/\(\$\{fuehrerscheinDatumLabel\(akte\.gueltigBis\)\}\)/);
    expect(bloc).not.toContain("tt(sp.grund) + seit");
  });

  it("⑱ les pièces disent « Führerschein abgelaufen seit » + « 30.06.2026 » — et l'écran compose EXACTEMENT ce que le dépôt lève", () => {
    const heute = new Date("2026-09-07T09:20:00");
    const sp = fuehrerscheinSperre(fuehrerscheinStatus(SCHEIN_ABGELAUFEN, heute));
    const t = fuehrerscheinSperrTeile(sp, SCHEIN_ABGELAUFEN);
    expect(t.wort).toBe(FS_SEIT_WORT);
    expect(t.wort).toBe("Führerschein abgelaufen seit");
    expect(t.datum, "la date en clair, jamais l'ISO — décision 26c").toBe("30.06.2026");
    // Ce que l'écran affiche (sans traducteur : `tt` rend la clé telle quelle en
    // allemand) et ce que la porte lève sont désormais LA MÊME phrase.
    const ecran = MA.name + " · " + t.wort + " " + t.datum + " — " + sp.hinweis;
    expect(ecran).toBe(fuehrerscheinSperrText(SCHEIN_ABGELAUFEN, MA.name, heute));
    expect(ecran).toContain("Führerschein abgelaufen seit 30.06.2026");
    expect(ecran, "la phrase que le mesureur KONF2 a lue à l'écran a disparu")
      .not.toContain("abgelaufen (30.06.2026)");
    expect(ecran, "n°26c-date : plus jamais la forme machine").not.toContain("2026-06-30");
  });

  it("⑲ « fehlt » n'a toujours pas de date, et on ne lui en invente pas", () => {
    const sp = fuehrerscheinSperre(fuehrerscheinStatus(null));
    const t = fuehrerscheinSperrTeile(sp, null);
    expect(t.wort).toBe("Kein Führerschein erfasst");
    expect(t.datum).toBe("");
    expect(t.wort).not.toBe(FS_SEIT_WORT);
    // Et `fuehrerscheinSperrGrund` (l'écran du QR, S48) rend toujours la même
    // chose : les deux passent par les mêmes pièces, ils ne peuvent plus diverger.
    const g = fuehrerscheinSperrGrund(SCHEIN_ABGELAUFEN, new Date("2026-09-07T09:20:00"));
    expect(g.wort).toBe(FS_SEIT_WORT);
    expect(g.datum).toBe("30.06.2026");
    expect(g.grund, "le motif nu du n°332 reste disponible").toBe("Führerschein abgelaufen");
  });
});

describe("S45 · le ROUGE de la confirmation, nommé pour ce qu'il est", () => {
  it("⑳ FAUX « kein Bildschirm » — `details.nummerVorher` A une surface : `bezugText` déplie `details` sous la ligne du Verlauf", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen(MA.id, SCHEIN_ABGELAUFEN);
    await fuhrparkRepository.fuehrerscheinSetzen(MA.id, SCHEIN_GUELTIG);
    const lignes = await spuren("fuehrerschein_gesetzt");
    expect(lignes.length, "colonne Verlauf de S45 : « fuehrerschein_gesetzt ×2 »").toBe(2);
    const seconde = lignes.find((e) => e.details && e.details.nummerVorher);
    expect(seconde, "la seconde saisie dit de QUEL numéro elle vient").toBeTruthy();
    expect(seconde.details.nummerVorher).toBe("F-2211-04");
    expect(seconde.details.nummer).toBe("F-9033-26");
    // LE POINT DU MESUREUR : `VerlaufView` ne rend, par ligne, que vorher/nachher
    // (les DATES) et `betroffenText` — vrai. Mais la même ligne porte un
    // TROISIÈME afficheur, `.vlf-ref` = `bezugText(e)`, et c'est lui qui montre
    // le numéro d'avant et celui d'après. Un `ref` d'écran est un `uid()` de sept
    // signes : il tombe dans le cas où `bezugText` déplie `details`.
    const surEcran = bezugText({ ...seconde, ref: "a1b2c3d" });
    expect(surEcran, "le numéro d'AVANT se lit").toContain("Nummer vorher: F-2211-04");
    expect(surEcran, "et celui d'APRÈS aussi").toContain("Nummer: F-9033-26");
    // Le rendu appelle bien cet afficheur sur chaque entrée.
    const VUE = readFileSync(new URL("../../verlauf/components/VerlaufView.jsx", import.meta.url), "utf8");
    expect(VUE).toContain('{bezugText(e) && <div className="fns vlf-ref">{bezugText(e)}</div>}');
  });

  it("㉑ FAUX ROUGE, mécanique nommée — une fiche neuve est APPENDUE en fin de liste et remplie champ par champ", () => {
    // Pourquoi « les 10 premières options » ne pouvaient PAS contenir le témoin :
    // `add()` concatène à la FIN, et le select du Fuhrpark rend `mitarbeiter`
    // dans l'ordre reçu, sans tri ni filtre.
    // 25.10.2026 — BORNE DERIVEE, PLUS RECOPIEE (lecon L01/R22 : une signature
    // recopiee ment des qu'elle bouge, et ce banc mesure un FAIT, pas un texte).
    // Le hotfix STAMM-NEUE-FICHE-ZWEIMAL a rendu la mutation idempotente (la
    // file rejoue le rappel dix fois) : elle n'appende plus aveuglement. LE
    // FAIT QUE CE BANC MESURE EST INTACT — quand la fiche n'est pas deja la,
    // elle part EN FIN de liste.
    expect(APP).toContain("const add=()=>{const m=neuerMitarbeiterMitSpur();");
    expect(APP, "appendue a la FIN, derriere la garde d'idempotence")
      .toMatch(/\[\.\.\.\(frisch\.mitarbeiter\|\|\[\]\),m\]/);
    // 31.10.2026 · K1-BAU-BANK6 (r363.5) — LE LIEU A CHANGÉ, PAS LE FAIT.
    // Depuis M16 (`fix/m16-kette-wurzel` 5f227f484) la fabrique de la fiche et
    // sa borne `mitarbeiter_angelegt` vivent dans
    // modules/verwaltung/mitarbeiterAnlegen.js ; la fermeture d'App.jsx
    // l'appelle avec sa propre uid, son logEreignis et sa sperre. Le banc
    // lisait ces deux textes dans App.jsx : il les lit là où ils sont, et il
    // JOUE la fabrique au lieu de croire un commentaire.
    expect(APP, "l'écran Stammdaten importe la fabrique (RÉÉCRIT ET DÉCLARÉ : import mort d'App.jsx retiré après T36)").toContain('import { neuerMitarbeiterMitSpur as ficheMitSpurAnlegen } from "../verwaltung/mitarbeiterAnlegen.js";');
    expect(APP, "et sa fermeture l'appelle, avec sa uid, sa fonction standard et son journal")
      .toMatch(/const neuerMitarbeiterMitSpur=\(\)=>ficheMitSpurAnlegen\(\{sperre:stammNeueFiche,uid,standardFunktion,logEreignis\b/);
    const borne = [];
    const fiche = ficheMitSpur({ sperre: null, uid: () => "neu-1", logEreignis: (z) => { borne.push(z); return Promise.resolve(); } });
    expect(fiche.name, "la fiche naît sans nom propre et se remplit ensuite").toBe("Neuer Mitarbeiter");
    expect(BEREICH, "aucun tri, aucun filtre : l'ordre du magasin est l'ordre du select")
      .toContain("const fahrerOptionen = (mitarbeiter || []).map((m) => (");
    // Pourquoi le Verlauf ne portait QUE « Mitarbeiter geändert » : c'est la
    // signature d'une fiche remplie champ par champ, un événement par champ.
    expect(APP).toContain('aktion:"mitarbeiter_geaendert"');
    expect(borne.map((z) => [z.domaene, z.aktion, z.ref]), "et sa naissance est UNE ligne mitarbeiter_angelegt")
      .toEqual([["stammdaten", "mitarbeiter_angelegt", "neu-1"]]);
    // Et pourquoi le libellé change entre deux passages : sans permis il porte
    // « ⛔ … », avec un permis valable il n'est QUE le nom.
    expect(BEREICH).toContain("fahrerOptionLabel(m.name, fsVon(m.id), tt)");
  });

  it("㉒ le cœur du fix du matin tient toujours : la Zuordnung immédiate RÉUSSIE trace, et le retrait aussi", async () => {
    await fuhrparkRepository.zuordnen({ fahrzeugId: FZ, mitarbeiterId: MA.id,
      mitarbeiterName: MA.name, akteur: "P-Marek Feld" });
    const [pose] = await spuren("zuordnung_angelegt");
    expect(pose, "la ligne que le mesureur cherchait au Verlauf").toBeTruthy();
    expect(pose.nachher).toBe(MA.name);
    expect(pose.details.kennzeichen, "et elle nomme la plaque, pas un identifiant").toBe("HAN-JS 88");
    expect(pose.akteur).toBe("P-Marek Feld");
    expect(pose.details.sofort).toBe(true);
    await fuhrparkRepository.zuordnen({ fahrzeugId: FZ, mitarbeiterId: null, akteur: "P-Marek Feld" });
    const [fin] = await spuren("zuordnung_beendet");
    expect(fin, "retirer une voiture n'est pas plus muet que la donner").toBeTruthy();
    expect(fin.vorher, "celui qui la perd est nommé").toBe(MA.name);
    expect(fin.nachher).toBe(null);
  });
});
