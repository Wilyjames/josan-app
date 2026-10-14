// ============================================================
//  LAUF 4 · L'ORACLE DU SOIR, MESURÉ (lot K3).
//
//  L'instrument jugé ici (`scripts/v10/lauf4/orakel-soir.mjs`) répond à UNE
//  question par soir : le monde que le banc a écrit ce soir-là porte-t-il les
//  vingt-trois compteurs que l'oracle dérive pour ce soir-là ? Un juge qui ne
//  dit jamais « inconnu » mentirait les soirs où la source manque, et un juge
//  qui dit « fermé » avec un écart dans la main ne juge rien. Ce banc exige
//  donc, SUR LES SOURCES RÉELLES (jamais une fixture de synthèse pour les
//  chemins d'oracle) :
//
//   · que les vingt-huit soirs du Drehbuch aient tous un jalon dans l'oracle,
//     et que le chemin rendu existe VRAIMENT dans `orakel.json` ;
//   · qu'une absence ne soit jamais un zéro : pas d'instantané, pas de jalon,
//     ou des moteurs qui refusent de lire ce monde → `geschlossen: null` avec
//     un motif, jamais `false` ni `0 sur 23` ;
//   · que `gleich + ecarts` fasse toujours `geprueft`, et que `geschlossen`
//     ne soit vrai qu'à zéro écart ;
//   · que la ligne de preuve rendue soit celle que `bilan.mjs` lit DÉJÀ
//     (`istOrakelZeile` l. 301 : `art === "orakel"` ; `orakelNorm` l. 307 :
//     `geprueft` et `gleich` numériques) — sans quoi le §9 du bilan
//     continuerait de compter autre chose que ce verdict-ci ;
//   · que le jugement soit bien celui de `messung.js#abendUrteilMessen` et non
//     une seconde définition : les mêmes `geprueft`, `gleich` et `geschlossen`
//     sur le même monde (essai ⑩). Deux définitions du même soir finiraient par
//     se contredire, et c'est précisément ce que la maison interdit ;
//   · que le monde cassé des quatre premiers soirs soit NOMMÉ (index de
//     semaines incomplet, `src/lib/geld.js:183`) et non avalé.
// ============================================================
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import {
  soirsDesOrakels, jalonDesAbends, blaetter, memDesSchnappschusses, weltBruch,
  abendUrteil, urteilAlsBeweisZeile, instantaneDatei, soirsLaufen,
  ORAKEL_STANDARD, LAUF4_DIR,
  motifDuRouge, R8,
} from "../../../scripts/v10/lauf4/orakel-soir.mjs";
import { abendUrteilMessen } from "../vt2609/welt/messung.js";

const ORAKEL = JSON.parse(readFileSync(ORAKEL_STANDARD, "utf8"));
const SOIRS = soirsDesOrakels(ORAKEL);
/** La valeur à un chemin pointé, pour vérifier que le chemin rendu existe. */
const pfad = (o, p) => p.split(".").reduce((x, k) => (x == null ? undefined : x[k]), o);
const memDe = (tag) => {
  const f = instantaneDatei(LAUF4_DIR, tag);
  return existsSync(f) ? memDesSchnappschusses(JSON.parse(readFileSync(f, "utf8"))) : null;
};

describe("LAUF 4 · l'oracle du soir (K3)", () => {
  it("① les vingt-huit soirs du Drehbuch ont un jalon, et le chemin rendu existe dans l'oracle", () => {
    // 28 et pas 21 : les sept jours d'hiver sont des soirs du Drehbuch comme les autres.
    expect(SOIRS.length).toBe(28);
    expect(SOIRS[0]).toBe("2026-11-26");
    expect(SOIRS[SOIRS.length - 1]).toBe("2027-01-07");
    for (const tag of SOIRS) {
      const j = jalonDesAbends(ORAKEL, tag);
      expect(j, `le ${tag} n'a pas de jalon du soir`).not.toBeNull();
      // Le chemin n'est pas décoratif : le bilan et le Drehbuch le citeront.
      expect(pfad(ORAKEL, j.pfad), `chemin mort : orakel.json#${j.pfad}`).toEqual(j.wert);
    }
  });

  it("② chaque jalon du soir porte les vingt-trois compteurs, à plat", () => {
    const attendus = ORAKEL.tagesJalon.zaehler;
    expect(attendus.length).toBe(23);
    for (const tag of SOIRS) {
      const f = blaetter(jalonDesAbends(ORAKEL, tag).wert).map(([k]) => k);
      expect(f.length, `le ${tag} ne porte pas 23 compteurs`).toBe(23);
      expect(f.sort()).toEqual([...attendus].sort());
    }
  });

  it("③ une absence n'est jamais un zéro : sans instantané, le soir est inconnu et motivé", async () => {
    const u = await abendUrteil({ tag: "2026-12-10", orakel: ORAKEL, mem: null });
    expect(u.geschlossen).toBeNull();
    expect(u.geprueft).toBeNull();
    expect(u.gleich).toBeNull();
    expect(u.grund).toMatch(/SCHNAPPSCHUSS-BANC-2026-12-10\.json/);
  });

  it("④ un jour hors de la fenêtre est inconnu, jamais fermé", async () => {
    const u = await abendUrteil({ tag: "2026-10-14", orakel: ORAKEL, mem: { "plan:index": [] } });
    expect(u.geschlossen).toBeNull();
    expect(u.grund).toMatch(/aucun jalon du soir/);
  });

  it("⑤ un monde vide ne donne aucun vert complet, et ses écarts portent les deux valeurs", async () => {
    const u = await abendUrteil({ tag: "2026-12-16", orakel: ORAKEL, mem: { "plan:index": [] } });
    expect(u.geprueft).toBe(23);
    expect(u.geschlossen).toBe(false);
    expect(u.gleich + u.ecarts.length).toBe(u.geprueft);
    // Le 16.12 est le dernier jour du lauf : l'oracle y porte 162 Schichten, un
    // monde vide n'en porte aucune, et l'écart doit NOMMER les deux nombres.
    const e = u.ecarts.find((x) => x.compteur === "schichten");
    expect(e).toBeTruthy();
    expect(e.orakel).toBe(ORAKEL.tagesJalon.tage["2026-12-16"].schichten);
    expect(e.banc).toBe(0);
    expect(e.chemin).toBe("orakel.json#tagesJalon.tage.2026-12-16.schichten");
  });

  it("⑥ le monde cassé des quatre premiers soirs est nommé, pas avalé", async () => {
    // Mesuré le 14.10.2026 : `plan:index` nomme « 30.11-06.12.26 » dès le J0, la
    // semaine n'est écrite qu'au 30.11, et `buildGeld` (src/lib/geld.js:183) jette.
    const mem = memDe("2026-11-26");
    expect(mem, "l'instantané du 26.11 manque : ce banc n'a plus de sujet").toBeTruthy();
    const b = weltBruch(mem);
    expect(b).toMatch(/plan:index/);
    expect(b).toMatch(/30\.11-06\.12\.26/);
    expect(b).toMatch(/geld\.js:183/);
    const u = await abendUrteil({ tag: "2026-11-26", orakel: ORAKEL, mem });
    expect(u.geschlossen).toBeNull();
    expect(u.grund).toMatch(/n'ont pas pu lire le monde du soir/);
    // Et un monde dont l'index est complet n'est jamais accusé de ce défaut-là.
    expect(weltBruch(memDe("2026-11-30"))).toBeNull();
  });

  it("⑦ un soir mesuré rend un verdict arithmétiquement entier", async () => {
    const mem = memDe("2026-11-30");
    expect(mem).toBeTruthy();
    const u = await abendUrteil({ tag: "2026-11-30", orakel: ORAKEL, mem });
    expect(u.geprueft).toBe(23);
    expect(u.gleich + u.ecarts.length).toBe(23);
    expect(u.geschlossen).toBe(u.ecarts.length === 0);
    for (const e of u.ecarts) {
      expect(JSON.stringify(e.orakel)).not.toBe(JSON.stringify(e.banc));
      expect(pfad(ORAKEL, e.chemin.replace("orakel.json#", ""))).toEqual(e.orakel);
    }
  });

  it("⑧ la ligne de preuve est celle que le bilan lit déjà", async () => {
    const u = await abendUrteil({ tag: "2026-11-30", orakel: ORAKEL, mem: memDe("2026-11-30") });
    const z = urteilAlsBeweisZeile(u);
    // `istOrakelZeile` (bilan.mjs l. 301) ne reconnaît qu'`art: "orakel"`.
    expect(z.art).toBe("orakel");
    // `orakelNorm` (bilan.mjs l. 307) exige deux nombres, sinon il rend null et le
    // bilan dira « inconnu » là où un verdict existe.
    expect(typeof z.geprueft).toBe("number");
    expect(typeof z.gleich).toBe("number");
    expect(z.tag).toBe("2026-11-30");
    // Un verdict inconnu sort quand même, avec son motif plutôt qu'un faux zéro.
    const inconnu = urteilAlsBeweisZeile(await abendUrteil({ tag: "2026-12-10", orakel: ORAKEL, mem: null }));
    expect(inconnu.geprueft).toBeNull();
    expect(inconnu.grund).toBeTruthy();
  });

  it("⑩ le jugement est celui de messung.js, pas une seconde définition", async () => {
    const mem = memDe("2026-11-30");
    const { abendWeltAusMem } = await import("../../../scripts/v10/lauf4/orakel-soir.mjs");
    const direct = await abendUrteilMessen("2026-11-30", ORAKEL, { W: await abendWeltAusMem(mem) });
    const parInstrument = await abendUrteil({ tag: "2026-11-30", orakel: ORAKEL, mem });
    expect(parInstrument.geprueft).toBe(direct.geprueft);
    expect(parInstrument.gleich).toBe(direct.gleich);
    expect(parInstrument.geschlossen).toBe(direct.geschlossen);
    expect(parInstrument.abweichungen).toEqual(direct.abweichungen);
    // Et le seul ajout de l'instrument : le chemin d'oracle de chaque écart.
    expect(parInstrument.ecarts.length).toBe(direct.abweichungen.length);
  });

  it("⑪ le motif du rouge porte sa cause, dans la forme tranchée le 14.10 (R8)", async () => {
    // La coordination a tranché : le rouge se requalifie en DÉPENDANCE DE LA PORTE D,
    // nommée et datée, et l'essai reste rouge jusqu'à cette porte. Ce banc garde la
    // FORME (date, porte, ce qui manque) et garde aussi la distinction que la mesure
    // impose : la colonne écran dépend de la porte D, la colonne banc n'en dépend pas.
    expect(R8.date).toBe("14.10.2026");
    expect(R8.porte).toBe("D");
    expect(R8.ecran).toMatch(/porte D/);
    expect(R8.ecran).toMatch(/14\.10\.2026/);
    expect(R8.ecran).toMatch(/il manque un écran joué/);
    const { urteile } = await soirsLaufen({ tage: ["2026-11-26", "2026-11-30"] });
    const m = motifDuRouge(urteile);
    expect(m.banc).toMatch(/ne dépend pas de la porte D/);
    // Et ce qui manque est MESURÉ, pas récité : le soir du 26.11 est illisible, et le
    // motif doit le nommer avec sa cause et son propriétaire.
    expect(m.banc).toMatch(/2026-11-26/);
    expect(m.banc).toMatch(/geld\.js:183/);
    expect(m.banc).toMatch(/M4/);
    // Un rouge ne se tait jamais : le motif n'est pas vide même sans soir en écart.
    expect(motifDuRouge([]).banc.length).toBeGreaterThan(20);
  });

  it("⑨ l'instrument juge les soirs demandés et compte ce qu'il a jugé", async () => {
    const { urteile, summe } = await soirsLaufen({ tage: ["2026-11-30", "2026-12-01"] });
    expect(urteile.map((u) => u.tag)).toEqual(["2026-11-30", "2026-12-01"]);
    expect(summe.soirs).toBe(2);
    expect(summe.fermes + summe.ouverts + summe.inconnus).toBe(2);
    for (const u of urteile) expect(u.quellen.orakel).toMatch(/orakel\.json$/);
  });
});
