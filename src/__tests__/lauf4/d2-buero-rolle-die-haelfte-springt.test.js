// ============================================================
//  LAUF 4 · D2 — BÜRO : `rolle = null` DIT « FACULTATIF » À SIX PORTES, ET
//  DEUX SEULEMENT LE TIENNENT — en SAUTANT le contrôle d'écriture.
//
//  Le constat, du lot M7 (`RAPPORTS/CONSTAT-ROLLE-BUERO.md`, 13.10.2026),
//  trouvé en écrivant un banc témoin et non cherché pour lui-même. M7 nomme
//  quatre portes et dit expressément : « Je ne tranche pas lequel des deux
//  comportements est le bon … C'est un constat, pas un correctif. »
//
//  CE BANC EST VERT EN LE PROUVANT, comme `befunde-05` et `befunde-06` le
//  sont pour le verrou du mois : la décision n'est pas à moi (elle dit QUI
//  doit pouvoir écrire au Büro sans profil connu), et un rouge laissé dans
//  l'arbre serait un rouge de la campagne. Il fixe donc la MESURE, pour que
//  le jour où la décision tombe, le changement se voie ici et nulle part
//  ailleurs — et pour qu'un resserrement muet soit impossible.
//
//  CE QUE J'AI MESURÉ EN PLUS DU CONSTAT : elles sont SIX, pas quatre, à
//  déclarer `rolle = null`. Quatre refusent `null` (`bearbeiten`,
//  `pruefungAufheben`, et aussi `monatSchliessen` et `monatOeffnen`, par
//  `rolleFehler`), deux sautent le contrôle (`loeschen`,
//  `wiederherstellen`). La minorité est donc du côté du saut.
//
//  ET LE SAUT EST VOULU, AUJOURD'HUI : un banc vivant l'exige —
//  `src/modules/lohn/__tests__/agenten-bau7-buero-korrektur-et-papierkorb`,
//  « l'appel HISTORIQUE — sans rôle — continue de passer : aucun écran n'est
//  cassé ». Resserrer `loeschen` le rendrait rouge. C'est pourquoi je ne
//  resserre pas : je ne contourne aucune garde, et je n'en pose aucune que
//  le propriétaire n'a pas voulue.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { setActiveLang } from "../../i18n.js";
import { bueroRepository } from "../../modules/lohn/buero.js";

globalThis.__glockenD2Buero = [];
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenD2Buero.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const SRC = readFileSync(new URL("../../modules/lohn/buero.js", import.meta.url), "utf8");
const MA = "ma-d2-buero";
const MONAT = "2026-08";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenD2Buero.length = 0;
  setActiveLang("de");
});

/** Une écriture Büro VALIDÉE : c'est l'objet des portes mesurées ici. */
async function geprueft() {
  const e = await bueroRepository.eintragen({ maId: MA, datum: `${MONAT}-12`,
    stunden: 7.5, notiz: "Angebote", akteur: "Lohnbüro" });
  await bueroRepository.pruefen(e.id, "Lohnbüro");
  return e;
}

// ------------------------------------------------------------
//  ① LA SIGNATURE, LA MÊME POUR TOUTES
// ------------------------------------------------------------
describe("① six portes de `buero.js` déclarent le même défaut `rolle = null`", () => {
  it("six, et pas quatre", () => {
    const portes = [...SRC.matchAll(/async (\w+)\(([^)]*)\)/g)]
      .filter((m) => /rolle = null/.test(m[2])).map((m) => m[1]).sort();
    expect(portes).toEqual(["bearbeiten", "loeschen", "monatOeffnen",
      "monatSchliessen", "pruefen", "pruefungAufheben", "wiederherstellen"]); // 16.10 BUGS-947 : `pruefen` a gagne rolle (L12)
  });
});

// ------------------------------------------------------------
//  ② QUATRE REFUSENT `null`, ET DISENT POURQUOI
// ------------------------------------------------------------
describe("② quatre portes refusent l'appel sans rôle, avec leur motif", () => {
  const MOTIF = /Rolle fehlt/;

  it("`bearbeiten` refuse", async () => {
    const e = await geprueft();
    await expect(bueroRepository.bearbeiten({ id: e.id, stunden: 5,
      grund: "Zwei Stunden waren Baustelle", akteur: "Lohnbüro" }))
      .rejects.toThrow(MOTIF);
  });

  it("`pruefungAufheben` refuse", async () => {
    const e = await geprueft();
    await expect(bueroRepository.pruefungAufheben(e.id, "Nachgerechnet", "Lohnbüro"))
      .rejects.toThrow(MOTIF);
  });

  it("`monatSchliessen` et `monatOeffnen` refusent", async () => {
    await expect(bueroRepository.monatSchliessen(MONAT, "Lohnbüro"))
      .rejects.toThrow(MOTIF);
    await expect(bueroRepository.monatOeffnen(MONAT, "Nachtrag", "Lohnbüro"))
      .rejects.toThrow(MOTIF);
  });
});

// ------------------------------------------------------------
//  ③ DEUX SAUTENT LE CONTRÔLE — ET C'EST LÀ LE CONSTAT
// ------------------------------------------------------------
describe("③ deux portes écrivent sans rôle : le contrôle est sauté", () => {
  it("`loeschen` et `wiederherstellen` passent, et leur ligne bouge vraiment", async () => {
    const e = await geprueft();
    expect(await bueroRepository.loeschen(e.id, "Lohnbüro", "Doppelt erfasst")).toBe(true);
    expect((await bueroRepository.liste()).length).toBe(0);
    expect(await bueroRepository.wiederherstellen(e.id, "Lohnbüro")).toBeTruthy();
    expect((await bueroRepository.liste()).length).toBe(1);
  });

  it("la forme du saut est bien `rolle !== null`, lue dans la source", () => {
    const sauts = [...SRC.matchAll(/if \(rolle !== null && !darfSchreiben\("buero", rolle, schreibRechte\)\)/g)];
    expect(sauts.length, "trois portes, trois sauts").toBe(3); // 16.10 BUGS-947 : `pruefen` (L12) porte le meme saut que ses deux soeurs
  });
});

// ------------------------------------------------------------
//  ④ LA GARDE EXISTE, ET ELLE MORD QUAND LE RÔLE EST DONNÉ
// ------------------------------------------------------------
describe("④ ce n'est pas une garde absente, c'est une garde que `null` saute", () => {
  it("`loeschen` avec un rôle SANS droit sur le Büro est refusée", async () => {
    const e = await geprueft();
    await expect(bueroRepository.loeschen(e.id, "Lohnbüro", "Doppelt erfasst", "mitarbeiter"))
      .rejects.toThrow();
    expect((await bueroRepository.liste()).length, "rien n'a été jeté").toBe(1);
  });
});
