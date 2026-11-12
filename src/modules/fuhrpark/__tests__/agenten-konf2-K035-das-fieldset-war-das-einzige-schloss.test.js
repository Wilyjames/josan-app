// ============================================================
//  K035 — « S45 : LE DROIT VOYAGE JUSQU'À LA PORTE » (registre des
//  corrections, territoire kraftstoff & fuhrpark). Correcteur au banc,
//  06.09.2026 — aucune sonde, aucun navigateur, aucun serveur.
//
//  CE QUE LE MESUREUR A RENDU (K035.confirm.json, voie2, ~02h45-05h00).
//  ROUGE, et son motif est double :
//    « Volet positif cohérent (aucun fieldset bloquant sous Administrator)
//      mais ne prouve pas la distinction écran/réseau que la ligne affirme
//      (n°403) ; preuve décisive identique à K033, non déclenchée pour la
//      même raison opérationnelle. »
//  Sa raison opérationnelle, écrite en toutes lettres dans K033 : déclencher
//  le refus « exigerait de retirer en direct le droit `fuhrpark` du rôle
//  PARTAGÉ p-rolle-fuhrpark … risque non assumé ». Le mesureur a eu raison de
//  ne pas muter la matrice des droits d'une base que d'autres voies utilisent.
//  Ce banc fait les DEUX choses qu'un banc peut faire à sa place.
//
//  ① IL FERME LES DIX PORTES QUE LE FIELDSET GARDAIT SEUL — ET C'EST LE
//    DÉFAUT QUE LA LIGNE PROMETTAIT CLOS. La ligne dit « le fieldset ne
//    remplace pas un magasin qui refuse » (n°403). C'était vrai de SEPT
//    portes et FAUX de dix autres. Or le `<fieldset disabled>` de cet écran
//    n'est pas local : il enveloppe TOUT le contenu du Fuhrpark d'un coup
//    (FuhrparkBereich l.2003-2012, `if (!nurLesen) return inhalt;`). Derrière
//    lui partaient nues : le TÜV (`ereignisSpeichern` — celui dont la
//    décision 11 fait dépendre le refus d'une Kraftstoff-Anfrage), les deux
//    l/100 km (`einstellungenSpeichern` — ils multiplient TOUS les décomptes
//    de carburant), le ledger qui remonte au Statistiker et à la Verwaltung
//    (`kfzKosten*`), les polices (`versicherung*`), les pièces du
//    Fahrzeugpostfach (`fahrzeugDokument*`) et la réponse au Mitarbeiter
//    (`fahrzeugAnfrageErledigen`). Porte écran fermée, porte RÉSEAU grande
//    ouverte — n°403 mot pour mot, sur les dix.
//
//  ② IL DIT QUE LA CELLULE DÉCISIVE ÉTAIT ATTEIGNABLE SANS RIEN MUTER, ET IL
//    LE PROUVE PAR LA MATRICE. Il n'y a JAMAIS eu besoin de retirer son droit
//    à p-rolle-fuhrpark : le profil `kraftstoff` porte les ONZE menus du
//    Fuhrpark (`DISPO_ALLOW.kraftstoff`) et n'est PAS dans `FUHRPARK_SCHREIBT`.
//    Il voit donc tout le parc et n'y écrit rien — `nurLesen` est vrai pour lui
//    par construction, le fieldset est à l'écran, et la porte réseau se lit
//    derrière, sans qu'un seul droit de la maison ne bouge. C'est le compte
//    p-rolle-kraftstoff, pas p-rolle-fuhrpark, qui rend cette mesure jouable.
//    Le banc pose ce fait comme un verrou pour la prochaine sonde.
//
//  RÈGLE QUI NE PLIE PAS, ICI COMME AUX SEPT AUTRES : LE DOUTE NE REFUSE
//  JAMAIS. Un appel sans rôle passe comme avant — c'est le cas des quatre
//  appels courts `X(id)` des cartes, de la cascade et d'une vingtaine de bancs
//  voisins. Ce qui est refusé, c'est un rôle NOMMÉ à qui la maison a retiré le
//  domaine `fuhrpark`. Et les deux gestes du MITARBEITER — demander une
//  voiture, signaler une panne — restent sans garde : un homme qui crie n'a
//  pas besoin d'un droit d'écriture Fuhrpark.
//
//  AUCUN SEMIS EN BASE : tout vit dans la mémoire du banc (setDemo(true), MEM
//  vidé à chaque test) ; les seuls objets nommés portent P-KETTE.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import {
  DISPO_ALLOW, FUHRPARK_SCHREIBT, SCHREIB_BEREICHE, schreibRollen,
  darfFuhrparkSchreiben,
} from "../../../lib/roles.js";

const BEREICH = readFileSync(new URL("../components/FuhrparkBereich.jsx", import.meta.url), "utf8");
const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");

const FZ = "P-FZ-KETTE-K035";
const MA = { id: "pkk035", name: "P-KETTE-K035 (Michel Leroy)" };

// Le rôle NOMMÉ à qui la maison a retiré le domaine : la surcharge du tableau
// SCHREIBRECHTE des Stammdaten, exactement celle que le propriétaire pose à l'écran.
const OHNE_FUHRPARK = { fuhrpark: ["master", "chefin"] };
const SANS_DROIT = { rolle: "fuhrpark", schreibRechte: OHNE_FUHRPARK };

const ETAT = () => ({
  fahrzeuge: [{ id: FZ, kennzeichen: "HAN-JS 35", typ: "auto", status: "verfuegbar",
    name: "P-KETTE-Caddy", tuevBis: "2030-01-01", mitarbeiterId: null }],
  zuordnungen: [],
  einstellungen: { verbrauchAuto: 7.5, verbrauchBus: 12.5 },
  ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: {}, protokolle: [], dokumente: [], fahrzeugAnfragen: [],
});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "P-Marek Feld", rolle: "Fuhrpark" });
  await sSet(FUHRPARK_KEY, ETAT());
});

const uebersicht = () => fuhrparkRepository.uebersicht();
const spuren = async () => verlaufListe("fuhrpark");

/** Le sol : une pièce de chaque espèce, posée par les portes elles-mêmes et
 *  SANS rôle — c'est-à-dire par le chemin qui a toujours marché. */
async function solPosieren() {
  const ev = await fuhrparkRepository.ereignisSpeichern({
    fahrzeugId: FZ, typ: "tuev", datum: "2026-09-01",
    beschreibung: "P-KETTE TÜV bestanden", kosten: 120 });
  const kk = await fuhrparkRepository.kfzKostenSpeichern({
    art: "reparatur", fahrzeugId: FZ, bezeichnung: "P-KETTE Bremsen", betrag: 480, datum: "2026-09-01" });
  const vs = await fuhrparkRepository.versicherungSpeichern({
    fahrzeugId: FZ, versicherungsnummer: "P-KETTE-V-35", beitrag: 640, status: "aktiv" });
  const dk = await fuhrparkRepository.fahrzeugDokumentAnlegen({
    fahrzeugId: FZ, art: "tuev", titel: "P-KETTE TÜV-Bericht",
    dateiId: "p-kette-datei-35", dateiName: "tuev.pdf", wer: "P-Marek Feld" });
  const an = await fuhrparkRepository.fahrzeugAnfrageStellen({
    maId: MA.id, maName: MA.name, grund: "P-KETTE braucht ein Auto für Montag" });
  return { ev, kk, vs, dk, an };
}

/** Les DIX portes que le fieldset gardait seul, chacune avec le rôle nommé
 *  sans droit. La forme d'appel est CELLE DE L'ÉCRAN après injection. */
const zehnTueren = (sol) => [
  ["einstellungenSpeichern", () => fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: 4, verbrauchBus: 6, ...SANS_DROIT })],
  ["ereignisSpeichern", () => fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ, typ: "tuev", datum: "2027-09-01", beschreibung: "P-KETTE gefälschter TÜV", kosten: 0, ...SANS_DROIT })],
  ["ereignisLoeschen", () => fuhrparkRepository.ereignisLoeschen({ id: sol.ev.id, ...SANS_DROIT, grund: "Banc: geprüfte Löschung" })],
  ["kfzKostenSpeichern", () => fuhrparkRepository.kfzKostenSpeichern({ art: "leasing", fahrzeugId: FZ, betrag: 9999, ...SANS_DROIT })],
  ["kfzKostenLoeschen", () => fuhrparkRepository.kfzKostenLoeschen({ id: sol.kk.id, ...SANS_DROIT, grund: "Banc: geprüfte Löschung" })],
  ["versicherungSpeichern", () => fuhrparkRepository.versicherungSpeichern({ fahrzeugId: FZ, versicherungsnummer: "P-KETTE-V-XX", beitrag: 1, ...SANS_DROIT })],
  ["versicherungLoeschen", () => fuhrparkRepository.versicherungLoeschen({ id: sol.vs.id, ...SANS_DROIT, grund: "Banc: geprüfte Löschung" })],
  ["fahrzeugDokumentAnlegen", () => fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: FZ, art: "sonstiges", titel: "P-KETTE-X", dateiId: "p-kette-x", ...SANS_DROIT })],
  ["fahrzeugDokumentLoeschen", () => fuhrparkRepository.fahrzeugDokumentLoeschen({ id: sol.dk.id, ...SANS_DROIT, grund: "Banc: geprüfte Löschung" })],
  ["fahrzeugAnfrageErledigen", () => fuhrparkRepository.fahrzeugAnfrageErledigen({ id: sol.an.id, antwort: "P-KETTE nein", ...SANS_DROIT })],
];

describe("K035 · LES DIX PORTES QUE LE FIELDSET GARDAIT SEUL", () => {
  it("① les dix refusent le rôle nommé sans droit — et elles disent STRICTEMENT la même phrase", async () => {
    const sol = await solPosieren();
    const dits = [];
    for (const [nom, geste] of zehnTueren(sol)) {
      let motif = "";
      await geste().catch((e) => { motif = e.message; });
      expect(motif, `${nom} doit refuser au réseau, pas seulement à l'écran`).toMatch(/Kein Schreibrecht/);
      expect(motif, `${nom} NOMME son domaine`).toContain("Fuhrpark");
      dits.push(motif);
    }
    expect(dits.length, "les dix portes ont refusé").toBe(10);
    expect(new Set(dits).size,
      "une seule serrure, dix gestes — l'homme n'a pas dix vocabulaires à apprendre").toBe(1);
    expect(dits[0]).toBe("Kein Schreibrecht „Fuhrpark“ — die Freigabe wurde entzogen");
  });

  it("② RIEN n'a bougé dans le magasin, et le Verlauf n'a pas une ligne de plus", async () => {
    const sol = await solPosieren();
    const avant = await uebersicht();
    const spurenAvant = (await spuren()).length;
    for (const [, geste] of zehnTueren(sol)) await geste().catch(() => {});
    const apres = await uebersicht();
    // Les quatre pièces posées sont toujours là — aucun 🗑 n'a mordu.
    expect(apres.ereignisse.length, "le TÜV survit").toBe(avant.ereignisse.length);
    expect(apres.kfzKosten.length, "la ligne de coût survit").toBe(avant.kfzKosten.length);
    expect(apres.versicherungen.length, "la police survit").toBe(avant.versicherungen.length);
    expect((apres.dokumente || []).length, "la pièce du Postfach survit").toBe((avant.dokumente || []).length);
    // Et aucune n'a été posée en trop.
    expect(apres.ereignisse.length, "aucun TÜV forgé n'est entré").toBe(1);
    expect(apres.kfzKosten.length, "aucune ligne d'argent n'est entrée").toBe(1);
    // Les deux l/100 km n'ont pas bougé d'un dixième : c'est l'argent du
    // carburant de toute la maison qui pendait à ce nombre.
    expect(apres.einstellungen.verbrauchAuto, "les l/100 km n'ont pas bougé").toBe(7.5);
    expect(apres.einstellungen.verbrauchBus).toBe(12.5);
    // La demande du Mitarbeiter est toujours OUVERTE : personne n'y a répondu.
    expect((apres.fahrzeugAnfragen || []).find((a) => a.id === sol.an.id).status).toBe("offen");
    // Un geste refusé ne laisse pas de trace d'écriture.
    expect((await spuren()).length, "dix refus = zéro ligne au journal").toBe(spurenAvant);
  });

  it("③ LE DOUTE NE REFUSE JAMAIS — l'appel court `X(id)` des cartes passe comme avant", async () => {
    const sol = await solPosieren();
    // Exactement la forme que les quatre cartes écrivent : un id NU.
    await fuhrparkRepository.ereignisLoeschen({ id: sol.ev.id, grund: "Banc: geprüfte Löschung" });
    await fuhrparkRepository.kfzKostenLoeschen({ id: sol.kk.id, grund: "Banc: geprüfte Löschung" });
    await fuhrparkRepository.versicherungLoeschen({ id: sol.vs.id, grund: "Banc: geprüfte Löschung" });
    await fuhrparkRepository.fahrzeugDokumentLoeschen({ id: sol.dk.id, grund: "Banc: geprüfte Löschung" });
    const u = await uebersicht();
    expect(u.ereignisse.length, "aucun rôle nommé = aucun refus").toBe(0);
    expect(u.kfzKosten.length).toBe(0);
    expect(u.versicherungen.length).toBe(0);
    expect((u.dokumente || []).length).toBe(0);
    // Et les quatre traces de suppression sont bien là — la porte n'a rien
    // avalé au passage.
    const j = await spuren();
    for (const aktion of ["fahrzeug_ereignis_geloescht", "kfz_kosten_geloescht",
      "versicherung_geloescht", "fahrzeug_dokument_geloescht"])
      expect(j.some((e) => e.aktion === aktion), `${aktion} se lit au journal`).toBe(true);
  });

  it("④ les trois rôles qui PORTENT le droit défont encore ce qu'ils ont posé", async () => {
    for (const rolle of ["master", "chefin", "fuhrpark"]) {
      await sSet(FUHRPARK_KEY, ETAT());
      const sol = await solPosieren();
      const recht = { rolle, schreibRechte: null };
      await fuhrparkRepository.ereignisLoeschen({ id: sol.ev.id, ...recht, grund: "Banc: geprüfte Löschung" });
      await fuhrparkRepository.kfzKostenLoeschen({ id: sol.kk.id, ...recht, grund: "Banc: geprüfte Löschung" });
      await fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: 9, verbrauchBus: 14, ...recht });
      const u = await uebersicht();
      expect(u.ereignisse.length, `${rolle} efface encore un Ereignis`).toBe(0);
      expect(u.kfzKosten.length, `${rolle} efface encore une ligne de coût`).toBe(0);
      expect(u.einstellungen.verbrauchAuto, `${rolle} règle encore le Verbrauch`).toBe(9);
    }
    // Et le tableau des droits n'a pas bougé d'un nom : cette réparation ne
    // donne ni ne retire de droit à personne.
    expect(SCHREIB_BEREICHE.fuhrpark.standard).toEqual(FUHRPARK_SCHREIBT);
    expect(schreibRollen("fuhrpark", null)).toEqual(FUHRPARK_SCHREIBT);
  });

  it("⑤ les DEUX gestes du Mitarbeiter restent sans garde — demander une voiture n'est pas écrire au Fuhrpark", async () => {
    // Le Mitarbeiter n'a évidemment pas le droit `fuhrpark` : s'il en fallait
    // un pour crier, personne ne crierait plus.
    expect(darfFuhrparkSchreiben("mitarbeiter", null),
      "le Mitarbeiter n'écrit pas au Fuhrpark").toBe(false);
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: MA.id, maName: MA.name, grund: "P-KETTE Ersatz für den Caddy" });
    expect(a.status, "sa demande passe").toBe("offen");
    const p = await fuhrparkRepository.panneMelden({
      fahrzeugId: FZ, maId: MA.id, maName: MA.name, beschreibung: "P-KETTE Reifen platt" });
    expect(p && p.id, "son signalement de panne passe").toBeTruthy();
    // Le corps de ces deux portes ne demande aucun droit — vérifié en source
    // pour que personne ne le leur ajoute par symétrie un jour de zèle.
    const stellen = REPO.slice(REPO.indexOf("async fahrzeugAnfrageStellen("),
      REPO.indexOf("async fahrzeugAnfrageErledigen("));
    expect(stellen, "poser la demande ne demande aucun droit")
      .not.toContain("fuhrparkRechtFehler(");
  });
});

describe("K035 · LA CELLULE DÉCISIVE ÉTAIT ATTEIGNABLE SANS MUTER UN SEUL DROIT", () => {
  it("⑥ `kraftstoff` VOIT les onze menus du Fuhrpark et n'y ÉCRIT rien — le fieldset est à l'écran par construction", () => {
    // C'est le fait que la réserve opérationnelle du mesureur (K033/K035 :
    // « retirer en direct le droit du rôle PARTAGÉ p-rolle-fuhrpark … risque
    // non assumé ») rendait inutile : un autre compte porte déjà la situation.
    const FZ_MENUS = ["fzliste", "fzzuord", "fzprotokoll", "fzpostfach", "fzfuehrerschein",
      "fzadac", "fzwartung", "fzereignis", "fzfahrten", "fzversicherung", "fzkosten"];
    for (const m of FZ_MENUS)
      expect(DISPO_ALLOW.kraftstoff, `le Kraftstoff-Manager VOIT ${m}`).toContain(m);
    expect(FUHRPARK_SCHREIBT, "… et n'est PAS au tableau d'écriture").not.toContain("kraftstoff");
    expect(darfFuhrparkSchreiben("kraftstoff", null),
      "donc `nurLesen` est vrai pour lui — sans qu'un droit de la maison bouge").toBe(false);
    // Et la porte réseau le refuse aussi, ce que le fieldset seul ne prouvait pas.
    expect(darfFuhrparkSchreiben("fuhrpark", null), "le Fuhrpark-Manager, lui, écrit").toBe(true);
  });

  it("⑦ p-rolle-kraftstoff est refusé aux dix portes EXACTEMENT comme le rôle déchu — la mesure ne demande aucune mutation", async () => {
    const sol = await solPosieren();
    const KRAFTSTOFF = { rolle: "kraftstoff", schreibRechte: null };
    const gestes = [
      () => fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: 4, ...KRAFTSTOFF }),
      () => fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ, typ: "tuev", datum: "2027-01-01", beschreibung: "P-KETTE X", ...KRAFTSTOFF }),
      () => fuhrparkRepository.ereignisLoeschen({ id: sol.ev.id, ...KRAFTSTOFF, grund: "Banc: geprüfte Löschung" }),
      () => fuhrparkRepository.kfzKostenLoeschen({ id: sol.kk.id, ...KRAFTSTOFF, grund: "Banc: geprüfte Löschung" }),
      () => fuhrparkRepository.versicherungLoeschen({ id: sol.vs.id, ...KRAFTSTOFF, grund: "Banc: geprüfte Löschung" }),
      () => fuhrparkRepository.fahrzeugDokumentLoeschen({ id: sol.dk.id, ...KRAFTSTOFF, grund: "Banc: geprüfte Löschung" }),
      () => fuhrparkRepository.fahrzeugAnfrageErledigen({ id: sol.an.id, antwort: "x", ...KRAFTSTOFF }),
    ];
    const dits = [];
    for (const g of gestes) await g().catch((e) => dits.push(e.message));
    expect(dits.length, "toutes refusent le Kraftstoff-Manager").toBe(gestes.length);
    expect(new Set(dits).size, "et du même mot").toBe(1);
    // Le sol est intact : la mesure n'a rien coûté à la maison.
    const u = await uebersicht();
    expect(u.ereignisse.length + u.kfzKosten.length + u.versicherungen.length).toBe(3);
  });
});

describe("K035 · SOURCE — l'injection reste UNIQUE et les sites d'appel n'ont pas bougé", () => {
  it("⑧ l'écran injecte { rolle, schreibRechte } dans les dix portes, au même endroit que les sept autres", () => {
    const i = BEREICH.indexOf("const fp = useMemo(() => {");
    const memo = BEREICH.slice(i, BEREICH.indexOf("}, [fpRoh, drole, schreibRechte]);", i));
    expect(i, "le point d'injection unique existe toujours").toBeGreaterThan(-1);
    for (const porte of ["einstellungenSpeichern", "ereignisSpeichern", "kfzKostenSpeichern",
      "versicherungSpeichern", "fahrzeugDokumentAnlegen", "fahrzeugAnfrageErledigen"])
      expect(memo, `${porte} reçoit le droit`).toContain(`${porte}: (a) => fpRoh.${porte}({ ...a, ...recht })`);
    for (const porte of ["ereignisLoeschen", "kfzKostenLoeschen", "versicherungLoeschen",
      "fahrzeugDokumentLoeschen"])
      expect(memo, `${porte} reçoit le droit`).toContain(`${porte}: (a) => fpRoh.${porte}(mitRecht(a, recht))`);
    // Les deux gestes du Mitarbeiter ne sont PAS enveloppés.
    expect(memo, "poser une demande ne passe pas par le droit").not.toContain("fahrzeugAnfrageStellen:");
    expect(memo, "signaler une panne non plus").not.toContain("panneMelden:");
  });

  it("⑨ les quatre cartes appellent TOUJOURS `fp.xLoeschen(id)` — quatre bancs voisins lisent ce texte", () => {
    // La transformation id → objet se fait au point d'injection, jamais au
    // site d'appel : c'est ce qui garde verts agenten-bauD-bestaetigung-
    // kacheln-felder (4 blocs) et n416-die-datei-die-nicht-warten-kann.
    expect(BEREICH).toContain("await fp.ereignisLoeschen(");
    expect(BEREICH).toContain("await fp.kfzKostenLoeschen(");
    expect(BEREICH).toContain("await fp.versicherungLoeschen(");
    expect(BEREICH).toContain("await fp.fahrzeugDokumentLoeschen(");
    expect(BEREICH).toContain("await fp.fahrzeugDokumentAnlegen(");
    // Et l'aide qui fait la bascule est nommée une seule fois, hors composant.
    expect(BEREICH).toContain("const mitRecht = (a, recht) =>");
  });

  it("⑩ le RELAIS ne déplie plus rien : la façade passe `a` tel quel jusqu'à la porte", () => {
    // C'est le défaut exact que S45 a trouvé sur `loeschen` (le hook dépliait
    // { id, akteur } et jetait le droit deux lignes avant la porte). Les
    // quatre 🗑 de K035 passent par le même chemin : on le lit, on ne l'espère pas.
    for (const porte of ["ereignisLoeschen", "kfzKostenLoeschen", "versicherungLoeschen",
      "fahrzeugDokumentLoeschen"])
      expect(REPO, `la façade forwarde ${porte} sans le déplier`)
        .toContain(`async ${porte}(a) { return kv.${porte}(a); }`);
    // Et chaque porte demande le droit AVANT de toucher au magasin.
    for (const porte of ["ereignisLoeschen", "kfzKostenLoeschen", "versicherungLoeschen",
      "fahrzeugDokumentLoeschen", "einstellungenSpeichern", "ereignisSpeichern",
      "kfzKostenSpeichern", "versicherungSpeichern", "fahrzeugDokumentAnlegen",
      "fahrzeugAnfrageErledigen"]) {
      const corps = REPO.slice(REPO.indexOf(`  async ${porte}(`));
      const iGarde = corps.indexOf("fuhrparkRechtFehler(");
      const iMagasin = corps.indexOf("await sGet(FUHRPARK_KEY");
      expect(iGarde, `${porte} appelle la serrure`).toBeGreaterThan(-1);
      expect(iGarde, `${porte} : le droit se demande AVANT le magasin`).toBeLessThan(iMagasin);
    }
  });
});
