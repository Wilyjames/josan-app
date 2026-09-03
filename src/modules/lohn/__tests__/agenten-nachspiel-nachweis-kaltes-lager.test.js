// ============================================================
//  NACHSPIEL (2e tour) · 03.09.2026 — LE STUNDENZETTEL « SUR DES SOURCES
//  ILLISIBLES », REJOUE SUR UN MAGASIN FROID (cluster lohn).
//
//  POURQUOI CE BANC EXISTE. Le cas « L'ecran imprime un Stundenzettel
//  officiel sur des sources illisibles (401 / hors-ligne), sans un mot » a
//  ete ecarte le 02.09 a la LECTURE (« sGet attrape TOUTE erreur, donc
//  q.isError est structurellement inatteignable »). Le premier rejeu du jour
//  (agenten-nachspiel-nachweis-quellen-unlesbar) l'a joue, mais toujours sur
//  un magasin CHAUD : le miroir avait deja les donnees, la panne rendait
//  donc « le dernier etat connu », entier. C'est le cas facile.
//
//  IL RESTE LE CAS FROID, celui d'un appareil qui n'a jamais rien lu (premiere
//  ouverture, navigation privee, cache vide apres mise a jour) ET dont le
//  reseau ne repond pas. La question denoncee prend alors tout son sens : que
//  vaut le document imprime quand les cinq sources rendent leur VIDE ?
//
//  CE BANC NE LIT AUCUN FICHIER SOURCE. Il monte le vrai mode EQUIPE
//  (`window.storage` installe, comme en production), casse le reseau, laisse
//  le magasin FROID, rejoue la queryFn du Nachweis telle qu'elle est ecrite,
//  puis passe ce qu'elle rend au vrai moteur du document
//  (`kategorienAusDaten` + `nachweisMonat`).
//
//  CE QUE LE REJEU DONNE — mesure, pas lecture :
//   ① la queryFn ne rejette pas, meme froide : `q.isError` est bien mort ;
//   ② les heures FAITES (les Einsaetze) ne viennent PAS de ces cinq sources,
//      elles arrivent par les props : le Stundenzettel froid n'est pas vide,
//      il porte les 7,5 h du 26.08 ;
//   ③ ce qui manque, c'est ce qui vit dans les cinq sources — un Urlaub
//      accorde n'apparait pas. Le document reste JUSTE sur ce qu'il montre
//      (il ne paie pas un jour qu'il n'a pas vu, il n'invente rien), mais il
//      est INCOMPLET SANS LE DIRE : c'est la moitie vraie du cas denonce.
//
//  VERDICT : le noyau de la paie est SAIN (aucune sortie fausse, aucune
//  erreur avalee qui changerait un chiffre). Ce qui reste est un manque
//  d'AVEU a l'ecran — NachweisTab.jsx l.493 (`{q.isError && toast ? null :
//  null}`, une cosmetique inerte) et l.54 (le repli silencieux vers les cinq
//  vides). Le fichier n'appartient pas a cet agent : la ligne exacte part en
//  `offen`. Ce banc reste comme garde-fou du noyau.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { bueroRepository } from "../buero.js";
import { kategorienAusDaten, nachweisMonat } from "../nachweis.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";

const NACHWEIS_KEY = "state:nachweis";
const MONAT = "2026-08";

/** La queryFn du Nachweis, mot pour mot (NachweisTab.jsx l.43-53). */
const quellenLesen = async () => ({
  antraege: await sGet("state:antraege", []),
  verwaltung: await sGet("state:verwaltung", {}),
  merk: await sGet(NACHWEIS_KEY, {}),
  buero: await bueroRepository.liste(),
  bkonfig: await bueroRepository.konfigListe(),
});

/** Le repli que l'ecran applique quand la requete n'a rien (l.54). */
const REPLI = { antraege: [], verwaltung: {}, merk: {}, buero: [], bkonfig: {} };

const MA = { id: "u-77", name: "Max Mustermann", vertrag: "vollzeit" };
const SD = normSd({ mitarbeiter: [MA], loehne: { "u-77": { std: 15 } } });
/** Une Schicht FAITE le mercredi 26.08, 07:00-15:00 = 7,5 h nettes — elle
 *  arrive par les PROPS de l'ecran, jamais par les cinq sources. */
const EINSAETZE = [{ name: "Max Mustermann",
  monday: new Date("2026-08-24T00:00:00.000Z").toISOString(), tag: 2,
  funktion: "100 SI", von: "07:00", bis: "15:00", net: 450,
  baustelle: "Speyer Bf", anr: "A-1", wirk: statusWirkung(""), uhrzeit: "07:00-15:00" }];

let echt;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);              // mode EQUIPE : le magasin passe par le serveur
  echt = globalThis.window && globalThis.window.storage;
});
afterEach(() => {
  if (globalThis.window) globalThis.window.storage = echt;
  setDemo(true);
});

/** Le serveur tombe — la panne du scenario, aucune donnee en miroir. */
function netzKaputt(fehler) {
  globalThis.window = globalThis.window || {};
  globalThis.window.storage = {
    get: async () => { throw fehler; },
    set: async () => { throw fehler; },
  };
}

describe("NACHSPIEL Nachweis (2e tour) — le magasin FROID sous la panne", () => {
  const pannen = [
    ["la coupure", Object.assign(new Error("Failed to fetch"), { name: "TypeError" })],
    ["la session morte (401)", Object.assign(new Error("401 Unauthorized"), { status: 401 })],
    ["le refus de droits (403)", Object.assign(new Error("403 Forbidden"), { status: 403 })],
  ];

  for (const [was, fehler] of pannen) {
    it(`① sous ${was} et sans rien en miroir, la lecture ne REJETTE pas — elle rend cinq vides`, async () => {
      netzKaputt(fehler);
      const q = await quellenLesen();      // ne doit pas lever
      expect(q.antraege).toEqual([]);
      expect(q.buero).toEqual([]);
      expect(q.merk).toEqual({});
      // C'est exactement le repli que l'ecran applique de son cote : la
      // requete « reussie » et la requete « absente » sont indiscernables.
      expect(Object.keys(q).sort()).toEqual(Object.keys(REPLI).sort());
    });
  }

  it("② le document froid n'est pas MUET : les heures faites arrivent par les props, pas par les cinq sources", async () => {
    netzKaputt(new Error("Failed to fetch"));
    const q = await quellenLesen();
    const kategorien = kategorienAusDaten({ monat: MONAT, ma: MA,
      antraege: q.antraege, schulungen: [], buero: q.buero, feiertage: [], einsaetze: EINSAETZE });
    const n = nachweisMonat({ monat: MONAT, name: MA.name, sd: SD,
      einsaetze: EINSAETZE, kategorien, merk: q.merk });
    expect(n, "un Stundenzettel qui ne se calcule plus serait une panne visible — ce n'en est pas une").toBeTruthy();
    expect(n.azk.ist, "les 7,5 h du 26.08 sont un fait porte par les props").toBeGreaterThan(0);
  });

  it("③ ce qui MANQUE est ce qui vit dans les cinq sources — l'Urlaub accorde n'entre pas, et rien ne le dit", async () => {
    // Le meme mois, avec les sources LISIBLES : l'Urlaub du 27.08 est la.
    const antraege = [{ id: "a1", mitarbeiterId: "u-77", name: "Max Mustermann",
      typ: "urlaub", status: "genehmigt", von: "2026-08-27", bis: "2026-08-27" }];
    const chaud = kategorienAusDaten({ monat: MONAT, ma: MA, antraege,
      schulungen: [], buero: [], feiertage: [], einsaetze: EINSAETZE });
    netzKaputt(new Error("Failed to fetch"));
    const q = await quellenLesen();
    const froid = kategorienAusDaten({ monat: MONAT, ma: MA, antraege: q.antraege,
      schulungen: [], buero: q.buero, feiertage: [], einsaetze: EINSAETZE });
    expect(chaud.length, "le mois lisible porte au moins une categorie").toBeGreaterThan(froid.length);
    // Le document froid ne paie donc PAS un jour qu'il n'a pas vu — il
    // n'invente rien, et c'est le point qui compte pour l'argent.
    const n = nachweisMonat({ monat: MONAT, name: MA.name, sd: SD,
      einsaetze: EINSAETZE, kategorien: froid, merk: q.merk });
    expect(n.azk.ist).toBeGreaterThan(0);
    // Ce qui reste ouvert (voir l'en-tete) : l'ecran n'a AUCUN champ ou lire
    // que ces cinq sources sont froides. La mesure epingle ce fait ici pour
    // que le jour ou un tel champ existera, ce banc soit le premier a le voir.
    expect(Object.keys(q)).not.toContain("unvollstaendig");
  });
});
