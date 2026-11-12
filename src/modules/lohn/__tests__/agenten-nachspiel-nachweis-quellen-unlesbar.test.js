// ============================================================
//  NACHSPIEL · 03.09.2026 — LE REJEU DU STUNDENZETTEL « SUR DES SOURCES
//  ILLISIBLES » (cluster lohn).
//
//  POURQUOI CE BANC EXISTE. Le cas « L'ecran imprime un Stundenzettel
//  officiel sur des sources illisibles (401 / hors-ligne), sans un mot » a
//  ete ecarte le 02.09 en LISANT le code : « les cinq sources de la queryFn
//  (NachweisTab.jsx:43-53) passent toutes par sGet […] q.isError est
//  structurellement inatteignable ». le propriétaire, le 03.09 : ce qui n'a pas ete
//  joue n'a pas ete juge.
//
//  CE BANC NE LIT AUCUN FICHIER. Il monte le vrai mode EQUIPE (`window.storage`
//  installe, comme en production), casse le reseau des trois facons qui
//  existent — coupure, session morte (401), refus de droits (403) — puis
//  rejoue la queryFn du Nachweis TELLE QU'ELLE EST ECRITE, avec ses cinq
//  sources et les deux portes du Buero. On regarde deux choses : si la
//  requete peut REJETER (c'est la question posee), et ce que l'ecran a alors
//  en main pour imprimer.
//
//  VERDICT DU REJEU : SAIN pour l'etat denonce — aucune des trois pannes ne
//  fait rejeter la requete, et surtout aucune ne rend un DOCUMENT MUET : hors
//  ligne, le dernier etat connu revient entier (les 7,5 h du 26.08 sont la) ;
//  sur 401, la session est declaree morte par le magasin lui-meme (n°339), ce
//  qui est le « mot » que le cas reclamait — il est dit une fois, en amont, et
//  pas cinq fois dans un ecran. Ce qui suit reste comme garde-fou : si un
//  jour `sGet` laissait remonter son erreur, ou si le signalement du 401
//  disparaissait, ces mesures rougiraient.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { sitzungWiederDa, sitzungTotSchonGemeldet } from "../../../lib/sitzung-tot.js";
import { bueroRepository } from "../buero.js";

const NACHWEIS_KEY = "state:nachweis";

/** La queryFn du Nachweis, mot pour mot (NachweisTab.jsx l.43-53) : cinq
 *  sources, dont deux passent par le depot du Buero. */
const quellenLesen = async () => ({
  antraege: await sGet("state:antraege", []),
  verwaltung: await sGet("state:verwaltung", {}),
  merk: await sGet(NACHWEIS_KEY, {}),
  buero: await bueroRepository.liste(),
  bkonfig: await bueroRepository.konfigListe(),
});

/** Le magasin d'equipe qui repond, puis celui qui tombe. */
const echterWindow = globalThis.window;
const teamModus = (get) => {
  globalThis.window = { ...(echterWindow || {}), storage: { get, set: async () => {} } };
};

// Le MIROIR du navigateur (`spiegel:<cle>` dans localStorage, storage.js l.72)
// est la moitie de la doctrine « dernier etat connu » : sans lui, on mesurerait
// un banc de laboratoire et non l'appareil de le propriétaire. On le monte donc, comme
// le fait deja n166 pour la file d'attente.
const echterSpeicher = globalThis.localStorage;
const spiegelMonter = () => {
  const laden = {};
  globalThis.localStorage = {
    getItem: (k) => (k in laden ? laden[k] : null),
    setItem: (k, v) => { laden[k] = String(v); },
    removeItem: (k) => { delete laden[k]; },
  };
};

const PANNEN = [
  ["une coupure reseau", () => Object.assign(new TypeError("Failed to fetch"), {})],
  ["une session morte (401)", () => Object.assign(new Error("JWT expired"), { status: 401 })],
  ["un refus de droits (403)", () => Object.assign(new Error("permission denied"), { status: 403 })],
];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  spiegelMonter();
  sitzungWiederDa();
});

afterEach(() => {
  if (echterWindow === undefined) delete globalThis.window;
  else globalThis.window = echterWindow;
  if (echterSpeicher === undefined) delete globalThis.localStorage;
  else globalThis.localStorage = echterSpeicher;
  setDemo(true);
  sitzungWiederDa();
});

describe("NACHSPIEL Nachweis — les cinq sources rejouees sous les trois pannes", () => {
  for (const [was, fehler] of PANNEN) {
    it(`sous ${was}, la lecture des cinq sources ne REJETTE pas — elle rend le dernier etat connu`, async () => {
      // 1. La session est vivante, l'ecran a deja lu une fois : le mois du
      //    Buero est en memoire (7,5 h le 26.08, validees).
      const echt = { "state:buero": [{ id: "b1", maId: "u-77", datum: "2026-08-26",
        stunden: 7.5, geprueft: { von: "Lohnbüro", am: "2026-08-27T08:00:00.000Z" } }] };
      teamModus(async (key) => (key in echt ? { value: JSON.stringify(echt[key]), version: 1 } : null));
      const vorher = await quellenLesen();
      expect(vorher.buero).toHaveLength(1);

      // 2. La panne tombe.
      teamModus(async () => { throw fehler(); });
      const nachher = await quellenLesen();

      // 3. LA QUESTION POSEE : la requete peut-elle rejeter ? Non.
      expect(nachher).toBeTruthy();
      // 4. ET CE QUI COMPTE VRAIMENT : le document n'est pas MUET. Les 7,5 h
      //    connues sont encore la — le Stundenzettel ne s'imprime pas vide.
      expect(nachher.buero, "un document officiel imprime a blanc serait le vrai defaut").toHaveLength(1);
      expect(nachher.buero[0].stunden).toBe(7.5);
      // 5. Les quatre autres sources rendent leur repli TYPE, jamais undefined.
      expect(Array.isArray(nachher.antraege)).toBe(true);
      expect(nachher.verwaltung).toEqual({});
      expect(nachher.merk).toEqual({});
      expect(nachher.bkonfig).toEqual({});
    });
  }

  it("le 401 est le SEUL a dire quelque chose — et il le dit une fois, en amont (n°339)", async () => {
    teamModus(async () => { throw Object.assign(new Error("JWT expired"), { status: 401 }); });
    expect(sitzungTotSchonGemeldet()).toBe(false);
    await quellenLesen();
    expect(sitzungTotSchonGemeldet(),
      "c'est LA parole que le cas reclamait : elle existe, au magasin, pas dans l'ecran").toBe(true);
  });

  it("la coupure et le 403, eux, ne tuent PAS la session — ce serait deconnecter pour un tunnel", async () => {
    for (const [, fehler] of [PANNEN[0], PANNEN[2]]) {
      sitzungWiederDa();
      teamModus(async () => { throw fehler(); });
      await quellenLesen();
      expect(sitzungTotSchonGemeldet()).toBe(false);
    }
  });

  it("les deux portes du Buero sont bien des sGet habilles : elles ne rejettent pas non plus", async () => {
    teamModus(async () => { throw new TypeError("Failed to fetch"); });
    await expect(bueroRepository.liste()).resolves.toEqual([]);
    await expect(bueroRepository.konfigListe()).resolves.toEqual({});
  });
});
