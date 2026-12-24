// ============================================================
//  S45 — « KEIN SCHEIN, KEINE ZUORDNUNG », SECONDE CONFIRMATION KONF2
//  (06.09.2026, correcteur au banc — aucune sonde, aucun navigateur).
//
//  CE QUE LE MESUREUR A RENDU (S45.confirm.json, 00:48). ROUGE sur les DEUX
//  lignes du fix KONF2 de la veille, avec une cause nommée et la même pour les
//  deux : « dist/ servi sur :4198 a été compilé à 19h22-19h23 et n'a plus
//  bougé, alors que repository.js (21h27), logic.js (23h10), FuhrparkBereich
//  .jsx (21h35) et index.js (21h32) ont tous été modifiés APRÈS — grep
//  fuehrerscheinSperrTeile sur dist/assets/*.js = 0 occurrence. Le navigateur
//  exécute encore le code d'avant ces deux correctifs précis. » Le mesureur a
//  eu raison sur le fait ET sur la cause ; ce banc ne rejoue donc pas son
//  écran, il fait les deux choses qu'un banc peut faire à sa place.
//
//  ① IL RÉPARE LA TROISIÈME PORTE DU RETOUR, ET C'EST LA PLUS GRANDE.
//    Le matin du 05.09 a fermé QUATRE portes sur le droit `fuhrpark`
//    (`speichern`, `zuordnen`, `zuordnungPeriodeSpeichern`,
//    `fuehrerscheinSetzen`) pour la cellule « Rollen & droits » de S45 —
//    valeur attendue « bouton absent + refus SERVEUR ». Le soir en a fermé
//    DEUX de plus, celles qui défont la preuve du §126 une période à la fois
//    (`zuordnungPeriodeBearbeiten`, `zuordnungPeriodeLoeschen`).
//    IL EN RESTAIT UNE, et elle défait la MÊME preuve d'un seul geste et EN
//    ENTIER : `loeschen`, le véhicule. Son propre corps jette
//    `zuordnungen.filter((z) => z.fahrzeugId !== id)` — TOUTES les périodes de
//    cette voiture, pas une — plus ses événements, ses coûts, ses assurances,
//    ses documents et ses procès-verbaux. Autrement dit : depuis hier soir un
//    rôle à qui la maison venait de retirer `fuhrpark` ne pouvait plus effacer
//    UNE période et pouvait encore effacer LA VOITURE avec tout ce qui pendait
//    dessous. L'écran cachait déjà le bouton sous son `<fieldset disabled>` :
//    porte écran fermée, porte RÉSEAU grande ouverte — n°403 mot pour mot.
//    ET LE RELAIS PERDAIT LE DROIT DEUX LIGNES AVANT LA PORTE : `hooks.js`
//    dépliait `{ id, akteur }` en deux champs et jetait tout le reste, si bien
//    qu'une injection à l'écran n'aurait même pas atteint le dépôt. Les trois
//    étages sont recousus (écran → hook → façade → porte) et le banc les lit
//    un par un : une porte ne refuse que ce qu'elle REÇOIT.
//
//  ② IL DIT LE FAUX ROUGE ET LE PROUVE PAR L'ARTEFACT, pas par une opinion.
//    Le ROUGE du mesureur portait sur un BUILD, pas sur du code. Ce banc
//    n'assied rien sur `dist/` (un banc qui lirait le bundle virerait au rouge
//    à la prochaine compilation, et un banc doit rester vrai) : il assied la
//    VÉRITÉ DE SOURCE que la compilation ne fait que recopier — la phrase de
//    la décision 26c composée par l'écran depuis la source unique du dépôt, et
//    l'absence totale de la forme à parenthèses. Les chiffres du bundle sont
//    dans S45.fix.json, mesurés à la main, avec l'heure de la compilation.
//
//  RÈGLE COMMUNE AUX SEPT PORTES, ET ELLE NE PLIE PAS : LE DOUTE NE REFUSE
//  JAMAIS. Un appel sans rôle passe comme avant — c'est le cas des deux
//  appelants positionnels du dépôt (la cascade `SaatPanel`, les bancs) et de
//  la vingtaine de bancs voisins qui ne nomment aucun rôle. Ce qui est refusé,
//  c'est un rôle NOMMÉ à qui la maison a retiré le domaine `fuhrpark`.
//
//  AUCUN SEMIS EN BASE : tout vit dans la mémoire du banc (setDemo(true), MEM
//  vidé à chaque test) ; les seuls objets nommés portent P-KETTE.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { SCHREIB_BEREICHE, FUHRPARK_SCHREIBT, schreibRollen } from "../../../lib/roles.js";
import {
  fuehrerscheinSperre, fuehrerscheinStatus, fuehrerscheinSperrText,
  fuehrerscheinSperrTeile, FS_SEIT_WORT,
} from "../logic.js";

const BEREICH = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");
const HOOKS = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");

// Le sol du scénario, préfixé P-KETTE : personne de réel n'est acteur ici.
const MA = { id: "pk45k2b", name: "P-KETTE-S45K2B (Michel Leroy)" };
const FZ = "P-FZ-KETTE-S45K2B";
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

/** DEUX périodes posées par la porte elle-même — jamais à la main dans le
 *  magasin. C'est la preuve du §126 que le geste de suppression emporte, et
 *  deux valent mieux qu'une : elles montrent que ce geste-ci ne détruit pas
 *  une ligne mais TOUT le passé du véhicule. */
async function zweiPerioden() {
  await fuhrparkRepository.zuordnungPeriodeSpeichern({
    fahrzeugId: FZ, mitarbeiterId: MA.id, mitarbeiterName: MA.name,
    von: "2026-07-01", bis: "2026-07-31", akteur: "P-Marek Feld",
  });
  await fuhrparkRepository.zuordnungPeriodeSpeichern({
    fahrzeugId: FZ, mitarbeiterId: MA.id, mitarbeiterName: MA.name,
    von: "2026-09-01", bis: null, akteur: "P-Marek Feld",
  });
  const z = (await uebersicht()).zuordnungen.filter((x) => x.fahrzeugId === FZ);
  expect(z.length, "le sol du banc : deux périodes existent").toBe(2);
  return z;
}

// Le rôle à qui la maison a retiré le domaine : la surcharge du tableau
// SCHREIBRECHTE des Stammdaten, exactement celle que Proprietaire pose à l'écran.
const OHNE_FUHRPARK = { fuhrpark: ["master", "chefin"] };

describe("S45 · LA TROISIÈME PORTE DU RETOUR — effacer LA VOITURE", () => {
  it("① effacer le véhicule est refusé au rôle à qui `fuhrpark` a été retiré — la voiture ET ses deux périodes survivent", async () => {
    await zweiPerioden();
    let motif = "";
    await fuhrparkRepository.loeschen(FZ, "P-Marek Feld",
      { rolle: "fuhrpark", schreibRechte: OHNE_FUHRPARK }).catch((e) => { motif = e.message; });
    expect(motif, "la porte RÉSEAU refuse, et elle NOMME son motif").toMatch(/Kein Schreibrecht/);
    expect(motif).toContain("Fuhrpark");
    const u = await uebersicht();
    expect(u.fahrzeuge.some((f) => f.id === FZ), "la voiture est toujours au parc").toBe(true);
    expect(u.zuordnungen.filter((z) => z.fahrzeugId === FZ).length,
      "AUCUNE des deux périodes n'a été emportée").toBe(2);
    expect((await spuren("fahrzeug_geloescht")).length,
      "un geste refusé ne laisse pas de ligne de suppression").toBe(0);
  });

  it("② le refus est le MÊME MOT que celui des deux portes fermées hier soir — une seule serrure, trois gestes", async () => {
    const z = await zweiPerioden();
    const recht = { rolle: "fuhrpark", schreibRechte: OHNE_FUHRPARK };
    const dits = [];
    await fuhrparkRepository.loeschen(FZ, "P-Marek Feld", recht).catch((e) => dits.push(e.message));
    await fuhrparkRepository.zuordnungPeriodeLoeschen({ id: z[0].id, ...recht, grund: "Banc: geprüfte Löschung" })
      .catch((e) => dits.push(e.message));
    await fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: z[0].id, bis: "2026-08-15", ...recht })
      .catch((e) => dits.push(e.message));
    expect(dits.length, "les trois portes ont refusé").toBe(3);
    expect(new Set(dits).size,
      "et elles disent STRICTEMENT la même phrase — l'homme n'a pas trois vocabulaires à apprendre").toBe(1);
  });

  it("③ ce geste-ci détruit PLUS que le 🗑 d'une période — le banc compte l'écart au lieu de l'affirmer", async () => {
    const z = await zweiPerioden();
    // A) la porte fine : une période effacée, l'autre reste.
    await fuhrparkRepository.zuordnungPeriodeLoeschen({ id: z[0].id, grund: "Banc: geprüfte Löschung" });
    const nachFein = (await uebersicht()).zuordnungen.filter((x) => x.fahrzeugId === FZ).length;
    expect(nachFein, "effacer UNE période en laisse une").toBe(1);
    // B) la porte large : le véhicule, et tout le passé avec.
    const r = await fuhrparkRepository.loeschen(FZ, "P-Marek Feld", { grund: "Banc: geprüfte Löschung" });
    const u = await uebersicht();
    expect(u.zuordnungen.filter((x) => x.fahrzeugId === FZ).length,
      "effacer LA VOITURE n'en laisse aucune").toBe(0);
    expect(u.fahrzeuge.some((f) => f.id === FZ)).toBe(false);
    expect(r.geloescht && r.geloescht.fahrzeuge, "la trace NOMME ce qu'elle a emporté").toBe(1);
    expect(nachFein, "l'écart mesuré : la porte large emporte ce que la fine laisse").toBeGreaterThan(0);
  });

  it("④ LE DOUTE NE REFUSE JAMAIS — sans rôle, et pour master/chefin/fuhrpark, la suppression passe comme avant", async () => {
    // Appel positionnel, celui de la cascade `SaatPanel` et des bancs voisins.
    await zweiPerioden();
    const sans = await fuhrparkRepository.loeschen(FZ, "P-Marek Feld", { grund: "Banc: geprüfte Löschung" });
    expect(sans.geloescht, "aucun rôle nommé = aucun refus").toBeTruthy();
    // Puis chacun des trois rôles qui PORTENT le droit.
    for (const rolle of ["master", "chefin", "fuhrpark"]) {
      await sSet(FUHRPARK_KEY, ETAT());
      const ok = await fuhrparkRepository.loeschen(FZ, "P-Marek Feld", { rolle, schreibRechte: null, grund: "Banc: geprüfte Löschung" });
      expect(ok.geloescht, `${rolle} défait encore ce qu'il a posé`).toBeTruthy();
    }
    // Et le tableau des droits n'a pas bougé d'un nom : aucun profil ne gagne
    // ni ne perd quoi que ce soit dans cette réparation.
    expect(SCHREIB_BEREICHE.fuhrpark.standard).toEqual(FUHRPARK_SCHREIBT);
    expect(schreibRollen("fuhrpark", null)).toEqual(FUHRPARK_SCHREIBT);
  });

  it("⑤ un id inconnu reste ce qu'il était — le droit ne transforme pas un « n'existait plus » en refus", async () => {
    const r = await fuhrparkRepository.loeschen("P-FZ-INEXISTANT", "P-Marek Feld", { grund: "Banc: geprüfte Löschung" });
    expect(r.geloescht, "n°307 : rien à supprimer se DIT, sans lever").toBe(false);
  });

  it("⑥ SOURCE — les trois étages portent le droit jusqu'à la porte, et la forme courte n'a pas bougé", () => {
    // Étage 1, l'écran : le memo enveloppe désormais `loeschen` comme les six autres.
    expect(BEREICH, "l'écran injecte { rolle, schreibRechte } dans loeschen")
      .toMatch(/loeschen:\s*\(a\)\s*=>\s*fpRoh\.loeschen\(a && typeof a === "object" \? \{ \.\.\.a, \.\.\.recht \} : a\)/);
    // ... et le site d'appel de la carte n'a PAS bougé : le banc voisin
    // agenten-bauD-bestaetigung-kacheln-felder lit `await fp.loeschen(` dans
    // le corps de `loeschen=async(f)=>{`, il reste vert.
    expect(BEREICH).toContain("await fp.loeschen({ id: f.id, akteur, grund: String(antwortFz.text || \"\").trim() })");
    // Étage 2, le hook : l'objet complet part en TROISIÈME argument.
    expect(HOOKS).toContain("fuhrparkRepository.loeschen(a.id, a.akteur, a)");
    expect(HOOKS, "la forme courte loeschen(id) est intacte")
      .toContain(": fuhrparkRepository.loeschen(a)");
    // Étage 3, la façade puis la porte.
    expect(REPO).toContain("async loeschen(id, akteur, opt) { return kv.loeschen(id, akteur, opt); }");
    // 17.09.2026 (Gate Sweep) — la porte recoit en plus le MOTIF, dans le meme
    // objet que le droit : ce qui emporte une voiture et tout ce qui pend
    // dessous dit pourquoi.
    expect(REPO).toContain('async loeschen(id, akteur, { rolle = null, schreibRechte = null, grund = "" } = {})');
    // La garde est demandée AVANT le magasin : rien n'est lu ni écrit d'abord.
    const corps = REPO.slice(REPO.indexOf("async loeschen(id, akteur, {"));
    const iGarde = corps.indexOf("fuhrparkRechtFehler(rolle, schreibRechte)");
    const iMagasin = corps.indexOf("await sGet(FUHRPARK_KEY");
    expect(iGarde).toBeGreaterThan(-1);
    expect(iGarde, "le droit se demande AVANT le magasin").toBeLessThan(iMagasin);
    // Et toutes les portes du dépôt appellent bien la MÊME serrure.
    // 06.09, K035 — le compte est passé de 7 à 17 : les dix portes qui
    // n'avaient que le `<fieldset disabled>` pour serrure (Einstellungen,
    // Ereignis ×2, Kfz-Kosten ×2, Versicherung ×2, Dokument ×2, Anfrage
    // erledigen) demandent le droit à leur tour. Ce chiffre est un VERROU :
    // il doit être relevé à la main quand une porte s'ajoute, jamais assoupli.
    // BUGS-947 S138-2 — le compte passe de 17 a 18 portes : `panneStatusSetzen`
    // demande le droit a son tour. Elle pose une ESTIMATION et envoie une
    // facture a la Leitung, et elle etait la seule des portes d argent de ce
    // depot a n avoir aucune serrure de parametre. Le verrou est RELEVE, comme
    // la ligne au-dessus l exige quand une porte s ajoute — jamais assoupli.
    expect((REPO.match(/fuhrparkRechtFehler\(/g) || []).length,
      "1 définition + 19 portes gardées (A4 23.12.2026 : `rueckholungZurueck`, « Ist zurück »)").toBe(20);
  });

  it("⑦ UNE PORTE QUI REFUSE SANS QUE L'ÉCRAN LE DISE EST PIRE QU'UNE PORTE OUVERTE — le geste a désormais une bouche", () => {
    // Le geste le plus destructeur de cet écran était le seul des trois sans
    // `catch` : la promesse rejetée partait dans le vide et la boîte se
    // fermait sans un mot. Tant que le réseau laissait tout passer le trou ne
    // se voyait pas ; du jour où il refuse, l'homme aurait cru la voiture
    // effacée. Le motif du dépôt est celui qu'on lit.
    const i = BEREICH.indexOf("function FahrzeuglisteTab");
    const bloc = BEREICH.slice(i, BEREICH.indexOf("\nfunction ", i + 10));
    expect(bloc).toContain("await fp.loeschen({ id: f.id, akteur, grund: String(antwortFz.text || \"\").trim() })");
    expect(bloc, "le succès se dit").toContain('toast && toast(wortOderWartet(tt("Fahrzeug gelöscht"), "state:fuhrpark", tt(WARTET_TEXT)))');   // A4 24.12 : pendant une panne, il dit qu'il attend
    expect(bloc, "et le refus AUSSI, avec le motif du dépôt")
      .toContain('catch (e) { toast && toast(tt(e.message), "err"); }');
    // Le mot traduit est le MOT du dépôt, jamais une phrase inventée à l'écran.
    expect(bloc, "aucun texte de refus recomposé ici").not.toMatch(/toast\(tt\("Kein Schreibrecht/);
  });
});

describe("S45 · LE FAUX ROUGE DE LA DÉCISION 26c — la vérité de SOURCE que la compilation recopie", () => {
  it("⑦ l'écran compose la phrase de Proprietaire depuis la source unique, et la forme à parenthèses a quitté le code", () => {
    const i = BEREICH.indexOf("const fsMelden");
    expect(i, "le composeur du toast existe").toBeGreaterThan(-1);
    const bloc = koerperAb(BEREICH, i);
    expect(bloc, "il ne recompose plus sa phrase à la main")
      .toContain("fuehrerscheinSperrTeile(sp, akte)");
    expect(bloc, "il traduit le MOT (A8) et jamais la date").toContain("tt(wort)");
    expect(bloc).toContain('(datum ? " " + datum : "")');
    // La forme d'avant, celle que le mesureur a lue VERBATIM à l'écran, n'est
    // plus nulle part dans le code exécutable — seulement dans les commentaires
    // qui racontent pourquoi elle est partie.
    const code = BEREICH.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(code, "« abgelaufen (30.06.2026) » a quitté l'écran").not.toMatch(/abgelaufen \(/);
  });

  it("⑧ la phrase que l'ÉCRAN compose est STRICTEMENT celle que la PORTE lève — les deux surfaces ne peuvent plus diverger", () => {
    const sp = fuehrerscheinSperre(fuehrerscheinStatus(SCHEIN_ABGELAUFEN, new Date("2026-09-05")));
    const { wort, datum } = fuehrerscheinSperrTeile(sp, SCHEIN_ABGELAUFEN);
    expect(wort, "décision 26c : le mot porte SEIT").toBe(FS_SEIT_WORT);
    expect(wort).toBe("Führerschein abgelaufen seit");
    expect(datum, "et la date se lit comme un homme la lit").toBe("30.06.2026");
    // Ce que l'écran affiche (tt() est l'identité en allemand) …
    const ecran = `${MA.name} · ${wort} ${datum} — ${sp.hinweis}`;
    // … et ce que la porte lève, mot pour mot.
    const porte = fuehrerscheinSperrText(SCHEIN_ABGELAUFEN, MA.name, new Date("2026-09-05"));
    expect(ecran).toBe(porte);
    expect(porte).toContain("Führerschein abgelaufen seit 30.06.2026");
    expect(porte, "ni la forme à parenthèses …").not.toContain("abgelaufen (");
    expect(porte, "… ni l'ISO que personne ne lit").not.toContain("2026-06-30");
  });

  it("⑨ « fehlt » n'a toujours pas de date et on ne lui en invente pas", () => {
    const sp = fuehrerscheinSperre(fuehrerscheinStatus(null, new Date("2026-09-05")));
    const { wort, datum } = fuehrerscheinSperrTeile(sp, null);
    expect(wort).toBe("Kein Führerschein erfasst");
    expect(datum, "une date inventée mentirait plus qu'un blanc").toBe("");
  });
});
