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

  it("⑥ le monde tronqué des quatre premiers soirs est nommé, pas avalé — et l'app n'en est pas accusée", async () => {
    // Mesuré le 14.10.2026 : `plan:index` nomme « 30.11-06.12.26 » dès le J0 et la
    // semaine n'est écrite qu'au 30.11. CE QUE J'EN AVAIS CONCLU ÉTAIT FAUX, et ce
    // banc l'avait canonisé en EXIGEANT `geld.js:183` dans le motif : le TypeError
    // ne venait pas du moteur d'argent de l'app mais de mon propre lecteur, qui
    // empilait dans `weeks` le `null` que `readWeek` rend par contrat pour une
    // semaine absente (`src/data/repositories/planung.js:118`). Corrigé le
    // 15.10.2026 dans `messung.js#mondeAusSpeicher`, qui saute la semaine et la NOMME.
    const mem = memDe("2026-11-26");
    expect(mem, "l'instantané du 26.11 manque : ce banc n'a plus de sujet").toBeTruthy();
    const b = weltBruch(mem);
    expect(b).toMatch(/plan:index/);
    expect(b).toMatch(/30\.11-06\.12\.26/);
    expect(b, "le défaut est le monde tronqué, pas un moteur de l'app").toMatch(/TRONQUÉ/);
    expect(b, "et l'app ne doit plus être accusée").toMatch(/pas un défaut de l'app/);
    expect(b, "le lecteur corrigé est nommé").toMatch(/mondeAusSpeicher/);

    // LE LECTEUR NE JETTE PLUS, et c'est ce qui fait la différence : le soir rend
    // un troisième état motivé au lieu d'un plantage attribué à autrui.
    const u = await abendUrteil({ tag: "2026-11-26", orakel: ORAKEL, mem });
    expect(u.geschlossen, "un monde tronqué ne se juge pas").toBeNull();
    expect(u.grund, "et il le dit par le tronquage, non par un défaut d'app").toMatch(/tronqué|TRONQUÉ/);
    expect(u.grund).toMatch(/plan:week/);
    expect(u.grund, "le plantage de l'ancienne version ne doit pas revenir")
      .not.toMatch(/n'ont pas pu lire le monde du soir/);

    // Et un monde dont l'index est complet n'est jamais accusé de ce défaut-là.
    expect(weltBruch(memDe("2026-11-30"))).toBeNull();
  });

  it("⑥ bis le lecteur de l'oracle nomme les semaines absentes au lieu de jeter", async () => {
    // La cause, prise à sa racine et gardée là où elle vit : `mondeAusSpeicher`
    // doit rendre un monde LISIBLE et porter `fehlendeWochen`. Le jour où ce
    // lecteur empilera de nouveau un `null`, ce banc rougit au lieu qu'un rapport
    // accuse l'app une deuxième fois.
    const { abendWeltAusMem } = await import("../../../scripts/v10/lauf4/orakel-soir.mjs");
    const W = await abendWeltAusMem(memDe("2026-11-26"));
    expect(Array.isArray(W.fehlendeWochen), "le monde porte la liste des semaines absentes").toBe(true);
    expect(W.fehlendeWochen, "et elle nomme la semaine que l'index annonce sans la porter").toContain("30.11-06.12.26");
    expect(W.weeks.every(Boolean), "aucune semaine nulle n'entre dans le monde").toBe(true);
    expect(W.geld, "et les moteurs d'argent ont pu lire ce monde").toBeTruthy();
    // Le monde complet du 30.11, lui, ne porte aucune semaine absente.
    const W2 = await abendWeltAusMem(memDe("2026-11-30"));
    expect(W2.fehlendeWochen).toEqual([]);
  });

  it("⑥ ter le lecteur reprend le drapeau du monde : la mesure ne dépend pas de l'ordre d'exécution", async () => {
    // MESURÉ le 15.10.2026, et c'est pourquoi ce banc existe : `storage.js` tient
    // un drapeau de MODULE, `GLOBAL_DEMO`, qui préfixe `demo:` devant chaque clef
    // d'exploitation. Charger `MEM` depuis un instantané ne le restaure pas, et les
    // instantanés du banc portent LES DEUX dépôts avec des contenus DIFFÉRENTS —
    // au 30.11 `state:conf2` porte 27 clefs et `demo:state:conf2` en porte 14.
    // Selon le drapeau laissé par ce qui a tourné avant, le même instantané rendait
    // un plan différent (des semaines entières ABSENTES) et d'autres compteurs.
    // UNE MESURE QUI DÉPEND DE L'ORDRE D'EXÉCUTION N'EST PAS UNE MESURE.
    const { setGlobalDemo, istGlobalDemo } = await import("../../lib/storage.js");
    const { abendWeltAusMem } = await import("../../../scripts/v10/lauf4/orakel-soir.mjs");
    const mem = memDe("2026-11-30");
    const attendu = !!((mem["app:demoglobal"] || {}).aktiv);

    // Le drapeau laissé À L'ENVERS par ce qui a tourné avant ne doit rien changer.
    setGlobalDemo(!attendu);
    const W1 = await abendWeltAusMem(mem);
    expect(istGlobalDemo(), "le lecteur reprend le drapeau que le monde porte").toBe(attendu);

    setGlobalDemo(attendu);
    const W2 = await abendWeltAusMem(mem);
    expect(istGlobalDemo()).toBe(attendu);

    // Et la mesure elle-même est la même des deux côtés : c'est cela qui compte.
    expect(W1.weeks.length, "le même instantané rend le même plan").toBe(W2.weeks.length);
    expect(W1.fehlendeWochen).toEqual(W2.fehlendeWochen);
    expect(JSON.stringify(W1.geld && W1.geld.erloes), "et le même argent")
      .toBe(JSON.stringify(W2.geld && W2.geld.erloes));
    setGlobalDemo(false);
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
    // Et ce qui manque est MESURÉ, pas récité. CE BANC A ÉTÉ RETOURNÉ LE 15.10.2026
    // parce qu'il canonisait une fausse accusation : il EXIGEAIT que le motif nomme
    // `geld.js:183` et le lot M4, c'est-à-dire qu'il exigeait l'erreur. Mesuré :
    // `readWeek` rend `null` par contrat pour une semaine absente, et c'était le
    // lecteur de l'oracle (`messung.js#mondeAusSpeicher`) qui empilait ce `null`
    // avant de le tendre à `buildGeld`. Le moteur d'argent de l'app était innocent.
    expect(m.banc).toMatch(/2026-11-26/);
    expect(m.banc).toMatch(/TRONQUÉ/);
    expect(m.banc, "le motif doit retirer l'accusation, pas la répéter").toMatch(/n'est PAS un défaut d'app/);
    expect(m.banc, "et nommer où la faute a été corrigée").toMatch(/mondeAusSpeicher/);

    // LA SECONDE FAUSSE ACCUSATION, retirée elle aussi : le motif imputait les
    // écarts au « monde détruit par un contrôle du Gate Sweep le 04.12 à 19 h 31 ».
    // Les écarts commencent le 30.11, quatre jours plus tôt : un événement unique
    // ne peut pas en être la cause. Le motif lit maintenant ce que l'instantané du
    // banc déclare de lui-même, et l'essai interdit le retour de l'anecdote.
    expect(m.banc, "l'événement unique du 04.12 ne doit plus être donné pour cause").not.toMatch(/19 h 31/);
    expect(m.banc).toMatch(/à partir du 2026-11-30/);
    expect(m.banc).toMatch(/FAIL/);
    expect(m.banc).toMatch(/NICHT_SPIELBAR/);
    expect(m.banc).toMatch(/MONDE/);

    // Et le soir tronqué porte les semaines manquantes, nommées une à une : un
    // troisième état muet ne vaudrait pas mieux qu'un rouge menteur.
    const tronque = urteile.find((u) => u.tag === "2026-11-26");
    expect(tronque.geschlossen, "un monde tronqué ne se juge pas").toBe(null);
    expect(tronque.grund).toMatch(/TRONQUÉ/);
    expect(tronque.grund).toMatch(/plan:week/);
    // Et ce que le banc déclare de son propre jour est porté par le verdict.
    const enEcart = urteile.find((u) => u.tag === "2026-11-30");
    expect(enEcart.bankSumme, "le verdict porte la somme que le banc a écrite").toBeTruthy();
    expect(Number(enEcart.bankSumme.FAIL), "et elle est non nulle ce jour-là").toBeGreaterThan(0);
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
