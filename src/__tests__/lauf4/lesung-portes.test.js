// ============================================================
//  LAUF 4 · LES PORTES DE LECTURE SONT JOUÉES ET MESURÉES (05.11.2026, S1).
//
//  ~170 portes du registre sont « L » (lecture) : sans fiche ni geste, leurs
//  cellules du banc restaient « nicht gespielt ». Ce banc garde les trois
//  pièces qui les font jouer :
//    ① le générateur (scripts/v10/lauf4/lesungen.mjs) : un geste par porte
//      « L » du registre, aucun contrôle nommé, tous au LESE_TAG ;
//    ② le juge (`lesungPruefen`, joué par `gesteSpielen`) sur des portes
//      d'essai JUSTES et FAUTIVES (fixtures/lese-tore.js) : une lecture qui
//      écrit (magasin, journal, cloche) est ROUGE, onze contrôles nommés ; une
//      lecture sans valeur, ou un nom d'écriture qui n'a rien écrit, est
//      BLOCKED nommé ; seule une lecture mesurée propre ne nomme rien ;
//    ③ le registre (register-spalten.mjs) : la ligne propre range les onze
//      cases en « ohne Objekt » en la CITANT, la ligne rouge les rend FAIL,
//      la ligne bloquée BLOCKED — jamais un « ohne Objekt » emprunté.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { KONTROLLEN, pruefeGeste, RACINE, DREHBUCH_DIR } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { gesteSpielen } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { zustandSetzen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { kontrollZiele, zelle, OHNE, FAIL, BLOCKED } from "../../../scripts/v10/lauf4/register-spalten.mjs";
import { lesungGesten, rezeptVon, REZEPTE, LESE_TAG, LESE_FAMILIE } from "../../../scripts/v10/lauf4/lesungen.mjs";
import { FAKTEN } from "../../../scripts/v10/lauf4/kontrollen.mjs";
import { LESE_KEY } from "./fixtures/lese-tore.js";

const SWEEP = JSON.parse(readFileSync(join(RACINE, "src", "diagnose", "gate-sweep.json"), "utf8"));
const LESE = SWEEP.tore.filter((t) => !t.schreibend);
const FIX = "src/__tests__/lauf4/fixtures/lese-tore.js";
const TAG = "2026-11-26";

describe("LAUF 4 · lectures · ① le générateur", () => {
  const G = lesungGesten(SWEEP);
  it("un geste par porte « L » du registre, ni plus ni moins, au LESE_TAG", () => {
    expect(G.map((g) => g.tor).sort()).toEqual(LESE.map((t) => t.porte).sort());
    expect(new Set(G.map((g) => g.id)).size).toBe(G.length);
    for (const g of G) {
      expect(pruefeGeste(g), g.id).toEqual([]);
      expect(g.tag).toBe(LESE_TAG);
      expect(g.id).toMatch(new RegExp(`^${LESE_TAG}\\|[a-z]+\\|${LESE_FAMILIE}\\|`));
      expect(g.lesung).toBe(true);
      // aucun contrôle nommé : c'est le JUGE qui les nomme s'il trouve un défaut
      expect(g.kontrollen).toEqual([]);
      expect(g.pruefungen).toEqual([]);
      expect(g.deckt).toEqual([`tor:${g.tor}`]);
      expect(Array.isArray(g.eingabe.lesung), g.id).toBe(true);
    }
  });
  it("chaque recette nomme une porte « L » du registre (aucune recette orpheline)", () => {
    const lese = new Set(LESE.map((t) => t.porte));
    expect(Object.keys(REZEPTE).filter((p) => !lese.has(p))).toEqual([]);
  });
  it("le fichier de jour engendré porte exactement ces gestes", () => {
    const datei = JSON.parse(readFileSync(join(DREHBUCH_DIR, `${LESE_TAG}.kontrolle.json`), "utf8"));
    const imTag = datei.gesten.filter((g) => g.lesung);
    expect(imTag).toEqual(G);
  });
  it("aucune recette ne passe un id inventé : chaque objet se lit au monde par une porte « liste »", () => {
    const erfunden = [];
    const lauf = (x, p) => {
      if (typeof x === "string") { if (/^lauf4-/i.test(x)) erfunden.push(`${p} : ${x}`); return; }
      if (Array.isArray(x)) return x.forEach((v, i) => lauf(v, `${p}[${i}]`));
      if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) lauf(v, `${p}.${k}`);
    };
    for (const [p, r] of Object.entries(REZEPTE)) lauf(r, p);
    expect(erfunden).toEqual([]);
    const quelle = (p, pfad) => pfad.reduce((a, k) => a && a[k], rezeptVon(p).lesung);
    expect(quelle("kettenRepository.holen", [0])).toMatchObject({ $aus: "kettenRepository.liste", feld: "id" });
    expect(quelle("kettenRepository.dossierStand", [0, "ketteId"])).toMatchObject({ $aus: "kettenRepository.liste", feld: "id" });
    expect(quelle("lehrenRepository.holen", [0])).toMatchObject({ $aus: "lehrenRepository.liste", feld: "id" });
    expect(quelle("nachfassenRepository.letzterRegard", [1])).toMatchObject({ $aus: "nachfassenRepository.liste", feld: "refId" });
    expect(quelle("dokumentregisterRepository.fuerWurzel", [0])).toMatchObject({ $aus: "dokumentAblage.liste", feld: "wurzel" });
  });
  // 05.11.2026 (croisement S1 × L1) : les portes à nom d'acte que S1 jouait en
  //  lecture (`wirkung`) sont mesurées écrivantes par la coque d'écriture (L1) :
  //  elles se jouent par leur fiche FAKTEN, jamais par une recette de lecture.
  it("une porte à nom d'acte mesurée écrivante n'a PAS de recette de lecture : elle se joue par sa fiche FAKTEN", () => {
    const tore = new Map(SWEEP.tore.map((t) => [t.porte, t]));
    for (const p of ["todoRepository.todoSpeichern", "notificationsRepository.bestaetigen", "notificationsRepository.savePushSubscription",
      "dateienRepository.wiederherstellen", "chatRepository.direktOeffnen"]) {
      expect(tore.get(p)?.schreibend, p).toBe(true);
      expect(REZEPTE[p], p).toBeUndefined();
      expect(FAKTEN[p], p).toBeTruthy();
    }
    for (const p of ["abschlussRepository.list", "notificationsRepository.list", "abwesenheitTor.entscheiden"])
      expect(rezeptVon(p).wirkung, p).toBeFalsy();
  });
});

// ------------------------------------------------------------
//  ② le juge, sur des portes d'essai
// ------------------------------------------------------------
const lesung = (methode, lesungArgs = [], extra = {}) => ({
  id: `${TAG}|master|lesung|leseRepository.${methode}#essai`, tag: TAG, uhr: `${TAG}T09:00`,
  akteur: { profil: "master", konto: "p-rolle-master" }, quelle: "kontrolle",
  herkunft: `${FIX} (porte de lecture d'essai)`, tor: `leseRepository.${methode}`, torDatei: FIX,
  lesung: true, eingabe: { lesung: lesungArgs, ...extra },
  erwartet: { ergebnis: "ok" }, lesen: [], kontrollen: [], pruefungen: [], deckt: [`tor:leseRepository.${methode}`],
  banc: { spielbar: true }, ecran: { spielbar: false, motif: "porte d'essai du banc" }, text: `essai ${methode}`,
});
const WELT = { mem: { [LESE_KEY]: [{ id: "a" }, { id: "b" }] }, meldungen: [] };
async function spiel(g) {
  await zustandSetzen(WELT);
  expect(pruefeGeste(g), g.id).toEqual([]);
  return gesteSpielen(g, { tag: TAG });
}
const genannt = (z) => (z.kontrollen || []).map((k) => k.kontrolle).sort();

/** Le registre, sur une porte « L » d'essai : la cellule de chacun des onze. */
function zellen(z) {
  const index = new Map([[z.tor, { porte: z.tor, schreibend: false }]]);
  const zeile = { ...z, datei: "BEWEIS-BANC-essai.jsonl", zeile: 1, stand: z.verdict === "PASS" ? "PASS" : z.verdict, roh: z.verdict, grund: z.motif };
  const { ziele, verwaist } = kontrollZiele(zeile, index);
  expect(verwaist).toEqual([]);
  return Object.fromEntries(KONTROLLEN.map((k) => [k, zelle(ziele.filter((x) => x.kontrolle === k).map((x) => ({ verdikt: x.verdikt, roh: x.roh, grund: x.grund, z: zeile })))]));
}

describe("LAUF 4 · lectures · ② le juge sait dire non", () => {
  beforeAll(() => { vi.useFakeTimers({ now: new Date(2026, 10, 26, 9), toFake: ["Date"] }); });
  afterAll(() => vi.useRealTimers());

  it("une lecture propre : PASS, AUCUN contrôle nommé, la mesure dit « rien d'écrit » et la valeur", async () => {
    const z = await spiel(lesung("liste"));
    expect(z.verdict, z.motif).toBe("PASS");
    expect(z.kontrollen).toEqual([]);
    expect(z.lesung).toMatchObject({ abweichung: [], wert: "liste de 2" });
    const c = zellen(z);
    for (const k of KONTROLLEN) {
      expect(c[k].stand, k).toBe(OHNE);
      expect(c[k].beweis).toMatchObject({ geste: z.id, datei: "BEWEIS-BANC-essai.jsonl", zeile: 1 });
    }
  });

  it("un refus RENDU qui n'est pas « introuvable » est une valeur : la lecture a répondu sans écrire", async () => {
    const z = await spiel(lesung("gesperrt"));
    expect(z.verdict, z.motif).toBe("PASS");
  });

  // Relecture adverse du 05.11 : un id que le monde ne porte pas fait sortir la
  //  porte par « introuvable » sans que son corps tourne. Ce n'est pas une
  //  lecture mesurée : BLOCKED nommé, jamais « ohne Objekt ».
  it("une porte qui refuse « unbekannt » : NICHT_SPIELBAR, les onze nommés (BLOCKED), jamais PASS", async () => {
    const z = await spiel(lesung("holen", ["inconnu"]));
    expect(z.verdict, z.motif).toBe("NICHT_SPIELBAR");
    expect(z.motif).toMatch(/introuvable|unbekannt/);
    expect(genannt(z)).toEqual([...KONTROLLEN].sort());
    for (const k of KONTROLLEN) expect(zellen(z)[k].stand, k).toBe(BLOCKED);
  });

  it("une porte qui rend null (« ok ») sur un id absent : NICHT_SPIELBAR, les onze nommés (BLOCKED), jamais PASS", async () => {
    const z = await spiel(lesung("holenOderNull", ["inconnu"]));
    expect(z.verdict, z.motif).toBe("NICHT_SPIELBAR");
    expect(genannt(z)).toEqual([...KONTROLLEN].sort());
    for (const k of KONTROLLEN) expect(zellen(z)[k].stand, k).toBe(BLOCKED);
  });

  it("la même porte sur un id LU dans le monde rend l'objet : PASS", async () => {
    const z = await spiel(lesung("holenOderNull", [{ $aus: "leseRepository.liste", feld: "id" }]));
    expect(z.verdict, z.motif).toBe("PASS");
    expect(z.aufruf.aufgeloest).toEqual([{ feld: "leseRepository.liste", gewaehlt: "a" }]);
  });

  it("une porte qui n'écrit que quand elle trouve l'objet : sur un id LU dans le monde elle écrit → FAIL nommé", async () => {
    const z = await spiel(lesung("entfernen", [{ $aus: "leseRepository.liste", feld: "id" }]));
    expect(z.verdict, z.motif).toBe("FAIL");
    expect(genannt(z)).toEqual([...KONTROLLEN].sort());
    for (const k of KONTROLLEN) expect(zellen(z)[k].stand, k).toBe(FAIL);
  });

  // (la clef d'essai porte un chiffre : l'empreinte la range sous « state:<ids> »)
  for (const [methode, spur] of [["listeMitStandard", "state:<ids>"], ["listeMitSpur", "state:eventlog"], ["listeMitGlocke", "<meldungen>"]]) {
    it(`une lecture qui écrit (${methode}) : FAIL, les ONZE contrôles nommés FAIL, la clef écrite citée`, async () => {
      await zustandSetzen(WELT);
      const g = lesung(methode);
      if (methode === "listeMitStandard") WELT.mem = { ...WELT.mem, [LESE_KEY]: null };
      const z = await spiel(g);
      WELT.mem = { ...WELT.mem, [LESE_KEY]: [{ id: "a" }, { id: "b" }] };
      expect(z.verdict, z.motif).toBe("FAIL");
      expect(z.motif).toContain(spur);
      expect(genannt(z)).toEqual([...KONTROLLEN].sort());
      expect(z.kontrollen.every((k) => k.verdict === "FAIL")).toBe(true);
      const c = zellen(z);
      for (const k of KONTROLLEN) expect(c[k].stand, k).toBe(FAIL);
    });
  }

  it("le monde d'avant est rendu après une lecture qui écrit", async () => {
    await zustandSetzen({ mem: { [LESE_KEY]: null }, meldungen: [] });
    const { MEM } = await import("../../lib/storage.js");
    const z = await gesteSpielen(lesung("listeMitStandard"), { tag: TAG });
    expect(z.verdict).toBe("FAIL");
    expect(MEM[LESE_KEY] == null).toBe(true);
  });

  for (const methode of ["wirft", "nichts"]) {
    it(`une lecture sans valeur (${methode}) : BLOCKED nommé sur les onze, jamais « ohne Objekt »`, async () => {
      const z = await spiel(lesung(methode));
      expect(z.verdict).toBe("NICHT_SPIELBAR");
      expect(genannt(z)).toEqual([...KONTROLLEN].sort());
      const c = zellen(z);
      for (const k of KONTROLLEN) expect(c[k].stand, k).toBe(BLOCKED);
    });
  }

  it("un nom d'écriture : rouge s'il écrit, BLOCKED s'il n'a rien écrit — jamais « ohne Objekt »", async () => {
    const rot = await spiel(lesung("entfernen", ["a"], { wirkung: "retire une ligne" }));
    expect(rot.verdict).toBe("FAIL");
    const leer = await spiel(lesung("entfernen", ["absent"], { wirkung: "retire une ligne" }));
    expect(leer.verdict).toBe("NICHT_SPIELBAR");
    expect(leer.motif).toMatch(/nom d'écriture.*RIEN écrit/);
    for (const k of KONTROLLEN) expect(zellen(leer)[k].stand, k).toBe(BLOCKED);
  });

  it("une porte qui n'écrit jamais seule reçoit un crayon qui n'écrit rien : la porte elle-même est mesurée", async () => {
    const z = await spiel(lesung("entscheiden", [{ id: "a", schreibe: { $schreiber: true } }]));
    expect(z.verdict, z.motif).toBe("PASS");
    expect(z.aufruf.aufgeloest).toEqual([expect.objectContaining({ feld: "$schreiber" })]);
  });

  it("un argument lu dans le monde qui n'y est pas : MONDE, les onze nommés (BLOCKED), rien d'inventé", async () => {
    const z = await spiel(lesung("holen", [{ $aus: "leseRepository.liste", wo: { id: "zzz" }, feld: "id" }]));
    expect(z.verdict).toBe("MONDE");
    expect(genannt(z)).toEqual([...KONTROLLEN].sort());
    for (const k of KONTROLLEN) expect(zellen(z)[k].stand, k).toBe(BLOCKED);
  });

  it("un témoin hors magasin, relu avant et après, voit l'écriture que l'état ne voit pas", async () => {
    // `holen` n'écrit rien ; le témoin est la même lecture : inchangé → PASS
    const z = await spiel(lesung("holen", ["a"], { zeugen: [{ $aus: "leseRepository.liste" }] }));
    expect(z.verdict, z.motif).toBe("PASS");
    expect(z.lesung.zeugen).toHaveLength(1);
    expect(z.lesung.zeugen[0].vor).toBe(z.lesung.zeugen[0].nach);
  });
});
