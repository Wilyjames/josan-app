// ============================================================
//  LAUF 4 · D1 · PAQUET 2 — `planungRepository.writeWeekZusammengefuehrt`,
//  CELLULE AUDIT : « aucune entrée au journal ».
//
//  C'ÉTAIT MA DERNIÈRE CELLULE PRÉSUMÉE EN DÉFAUT, et la seule du paquet dont
//  la mesure ne portait pas sa propre réfutation : `mesure: {eintraege: []}`
//  sur un appel RÉUSSI (`erwartet ok`, `erhalten ok`) avec un objet COMPLET
//  (`{woche, baustelle, maId, datum, neueWoche: false}`). La porte a donc bien
//  été interrogée : la règle de M4 ne la couche pas.
//
//  ET C'EST UNE DÉCISION, dont la maison a écrit la raison à la ligne même :
//    « LA TRACE, seulement quand il s'est VRAIMENT passé quelque chose entre
//      deux personnes : une semaine enregistrée sans que le serveur ait bougé
//      ne raconte rien (le journal se remplirait toutes les 400 ms de
//      frappe). »
//  LES DEUX MOITIÉS DU CRITÈRE DE M4 SONT RÉUNIES. La maison dit POURQUOI, et
//  les portes sœurs font pareil : le journal du plan ne compte pas les
//  frappes, il compte CE QUI SE PASSE ENTRE LES GENS — une fusion
//  (`plan_zusammengefuehrt`), un conflit tranché (`plan_konflikt_geloest`),
//  un Kasten repris ou rendu (`plan_kasten_uebernommen`,
//  `plan_kasten_freigegeben`), les tables rattrapées
//  (`plan_tabellen_nachgezogen`). Une sauvegarde solitaire n'est pas un
//  événement entre deux personnes.
//
//  CE BANC MESURE LES DEUX CÔTÉS, parce qu'une décision ne se prouve qu'en
//  montrant quand elle écrit ET quand elle se taît.
//
//  Harness : celui de `wortlaut-410` (magasin versionné, deux sessions).
//  Fixtures INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const TAG = "2026-KW41";
const KEY = "plan:week:" + TAG;

function welt() {
  const tisch = new Map();
  const speicher = {
    async get(key) {
      const r = tisch.get(key);
      return r ? { value: r.value, version: r.version, da: true } : null;
    },
    async set(key, value, erwartung) {
      const r = tisch.get(key);
      if (erwartung && erwartung.v != null && erwartung.da) {
        if (!r || r.version !== erwartung.v) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
        tisch.set(key, { value, version: r.version + 1 });
        return { version: r.version + 1 };
      }
      const v = (r ? r.version : 0) + 1;
      tisch.set(key, { value, version: v });
      return { version: v };
    },
    subscribe() { return () => {}; },
  };
  return {
    speicher, tisch,
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
  };
}

function stubLocalStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
}

const leerTag = (s) => [null, null, null, null, null, null, null, null, "", "", "", "", "", s];
const block = (nr, titel) => ({
  a: "", rn: "", t: Array(7).fill(titel),
  d: Array.from({ length: 7 }, (_, d) => leerTag(`d115-${nr}-${d}`)),
  p: [], m: [],
});
const SAAT = { tag: TAG, monday: "2026-10-05T00:00:00.000Z",
  blocks: [block("A", "Musterstrecke 115"), block("B", "Mustertunnel")] };

let w;
beforeEach(() => {
  w = welt();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", stubLocalStorage());
  vi.resetModules();
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

async function sitzung(name) {
  vi.resetModules();
  window.storage = w.speicher;
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  const V = await import("../../lib/verlauf.js");
  V.setVerlaufAkteur({ name, rolle: "Einsatzleitung", drole: "einsatzleiter" });
  const P = await import("../../data/repositories/planung.js");
  return { repo: P.planungRepository, V };
}

const planZeilen = async (V) =>
  (await V.verlaufListe("plan")).filter((x) => x && String(x.aktion).startsWith("plan_"));

describe("① une sauvegarde SOLITAIRE ne remplit pas le journal — et c'est écrit", () => {
  it("un planificateur seul enregistre : la semaine est écrite, le journal se taît", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung("Planer Muster");
    const wa = await A.repo.readWeek(TAG);
    wa.blocks[0].days[1].uhrzeit = "06:00-14:00";

    const r = await A.repo.writeWeekZusammengefuehrt(TAG, wa);

    expect(r.gespeichert).toBe(true);
    // RELU PAR LA PORTE DE L'APP, jamais par un indice de colonne du magasin
    // brut : la leçon du paquet 1 — on mesure par les mêmes portes que l'app.
    expect((await A.repo.readWeek(TAG)).blocks[0].days[1].uhrzeit).toBe("06:00-14:00");
    // La mesure du relevé, retrouvée au banc : eintraege: []
    expect(await planZeilen(A.V)).toHaveLength(0);
  });

  it("et la seconde sauvegarde IDENTIQUE n'écrit rien du tout (garde ⑦ déjà posée)", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung("Planer Muster");
    const wa = await A.repo.readWeek(TAG);
    wa.blocks[0].days[1].uhrzeit = "06:00-14:00";
    const r1 = await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    const version = w.tisch.get(KEY).version;

    const r2 = await A.repo.writeWeekZusammengefuehrt(TAG, JSON.parse(JSON.stringify(r1.woche)));

    expect(r2.unveraendert).toBe(true);
    expect(r2.gespeichert).toBe(false);
    // « Le second enregistrement qui ne change rien ne part pas : il ne ferait
    //   que consommer une version et réveiller le CAS du voisin (K1690). »
    expect(w.tisch.get(KEY).version).toBe(version);
    expect(await planZeilen(A.V)).toHaveLength(0);
  });
});

describe("② mais dès que DEUX personnes se croisent, le journal parle", () => {
  it("le serveur a bougé sous mon écran : la fusion est tracée", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung("Planer Muster");
    const amSchirm = await A.repo.readWeek(TAG);        // mon écran, ce matin

    // Le collègue écrit entre-temps, par une AUTRE session : le serveur bouge.
    const B = await sitzung("Kollege Muster");
    const seins = await B.repo.readWeek(TAG);
    seins.blocks[1].days[3].kunde = "Arge Muster";
    await B.repo.writeWeekZusammengefuehrt(TAG, seins);

    // Et je sauvegarde MA saisie, sur une base d'avant son passage.
    amSchirm.blocks[0].days[2].kunde = "Kirch Muster";
    const r = await A.repo.writeWeekZusammengefuehrt(TAG, amSchirm);

    expect(r.gespeichert).toBe(true);
    const zeilen = await planZeilen(A.V);
    expect(zeilen.some((x) => x.aktion === "plan_zusammengefuehrt")).toBe(true);
    // Les deux travaux sont dans le magasin : c'est bien un événement entre
    // deux personnes, et c'est LUI que le journal retient. Relu par la porte.
    const jetzt = await A.repo.readWeek(TAG);
    expect(jetzt.blocks[1].days[3].kunde).toBe("Arge Muster");
    expect(jetzt.blocks[0].days[2].kunde).toBe("Kirch Muster");
  });
});

describe("③ et le journal du plan a bien des mots pour ce qui se passe entre les gens", () => {
  it("les cinq actions du module sont là, et aucune ne nomme une frappe", async () => {
    const src = (await import("node:fs")).readFileSync(
      new URL("../../data/repositories/planung.js", import.meta.url), "utf8");
    for (const aktion of ["plan_zusammengefuehrt", "plan_konflikt_geloest",
      "plan_kasten_uebernommen", "plan_kasten_freigegeben", "plan_tabellen_nachgezogen"])
      expect(src).toContain(aktion);
    // La raison, écrite à la ligne même, enveloppée sur deux lignes dans la
    // source : on normalise les blancs avant de la citer (l'erreur de mesure
    // que mes propres témoins m'ont apprise au paquet 1).
    expect(src.replace(/\s+/g, " "))
      .toContain("le journal se remplirait toutes les 400 ms de frappe");
  });
});
