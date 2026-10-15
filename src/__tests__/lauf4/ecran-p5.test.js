// ============================================================
//  LAUF 4 · K9 · UN ÉCRAN P5 N'A PAS D'ADRESSE, IL A UNE PORTE (Wortlaut 540, Wortlaut 541).
//
//  Constat du lot M3, phase H, 12.10.2026 : 42 des 52 écrans P5 n'ont aucune
//  adresse, et 540 lecteurs du Drehbuch nomment l'un de ces ids. La règle
//  tranchée ici : on ne donne pas d'adresse à un P5 (cela voudrait dire
//  changer l'app), on arrive par sa VUE HÔTE et on ouvre son volet — et les
//  lecteurs n'ont rien à réécrire, parce que l'app dit elle-même où est la
//  porte de chacun (`src/diagnose/schirme-nach-abbildung.json`).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { inventarLesen, p5TuerenLesen, p5Tuer, istP5, UEBERALL, clocheZeile } from "../../../scripts/v10/lauf4/ecran/p5.mjs";
import { schirmAdresse } from "../../../scripts/v10/lauf4/ecran/seite.mjs";
import { pruefeGesteAmSchirm } from "../../../scripts/v10/lauf4/ecran/pruefen.mjs";

const inv = inventarLesen();
const GESTE = {
  id: "2026-11-26|lnb|lesen|M03", tag: "2026-11-26", uhr: "2026-11-26T08:00", quelle: "v3",
  akteur: { profil: "lnb", konto: "p-rolle-lnb" }, tor: null, erwartet: { ergebnis: "ok" },
  deckt: ["tor:x"], text: "lecture", lesen: [],
};
const fautes = (leser) => pruefeGesteAmSchirm({ ...GESTE, lesen: [leser] }).join(" | ");

describe("LAUF 4 · K9 · les écrans P5 et leur porte", () => {
  it("① l'app nomme la porte de CHACUN de ses écrans P5 : une vue hôte et des ancres", () => {
    // LE NOMBRE EST À L'APP, PAS À MOI, et recopier le compte faisait rougir
    // ce banc pour un écran de plus, c'est-à-dire pour une bonne nouvelle. Ce
    // qui doit tenir est que la table des portes COUVRE l'inventaire.
    //
    // ET LES DEUX NE SE SUIVENT PAS : le registre de l'app
    // (`src/diagnose/schirme-nach-abbildung.json`) déclare 53 écrans P5 au
    // train 10, l'inventaire (`APP-STRUKTUR-LAUF-4.json`, rejoué par K11 au
    // train 3) en porte 52. Le manquant est `bericht-eingang`
    // (`BerichtEingang.jsx`, registre l. 508). L'inventaire est donc en
    // retard sur l'app, et ce n'est pas un fichier de ce lot : le banc tient
    // le SENS de l'écart (le registre peut être en avance, jamais en retard)
    // et nomme ce qui manque, au lieu de recopier deux nombres.
    const tueren = p5TuerenLesen();
    expect([...inv.p5].filter((id) => !tueren.has(id))).toEqual([]);
    expect([...tueren.keys()].filter((id) => !inv.p5.has(id))).toEqual(["bericht-eingang"]);
    expect(inv.p5.size).toBeGreaterThan(50);
    // le joueur le traite quand même comme un P5, parce que `istP5` consulte
    // aussi la table des portes : un écran que l'app déclare n'est pas perdu
    // par un inventaire en retard
    expect(istP5("bericht-eingang", inv)).toBe(true);
    const zeit = tueren.get("zeiterfassung");
    expect(zeit[0]).toMatchObject({ sicht: "durchfuehrung", anker: expect.arrayContaining(["df-volet-zeit"]) });
    expect(zeit.length).toBeGreaterThan(1);                       // plusieurs portes : la première, et on le dit
    // chaque P5 porte au moins une ancre de porte : sans elle, rien ne s'ouvrirait
    for (const [id, t] of tueren) expect(t.some((x) => x.anker.length), id).toBe(true);
  });

  it("② la porte se résout : une vue, un onglet, ou « partout »", () => {
    expect(p5Tuer("zeiterfassung", { inventar: inv })).toMatchObject({ schirm: "durchfuehrung", tuerenZahl: expect.any(Number) });
    expect(p5Tuer("ln-unterwegs", { inventar: inv })).toMatchObject({ schirm: "ma/heute", voletAnker: ["sakra-mappe-unterwegs-tor"] });
    expect(p5Tuer("menue", { inventar: inv })).toMatchObject({ schirm: null, voletAnker: ["menue-oeffnen"] });
    // le seul P5 dont la porte ne mène à rien de connu : la faute le dit, et dit quoi écrire
    expect(p5Tuer("buero-kalender", { inventar: inv }).fehlt).toMatch(/nomme « kalender ».*nommer sa vue hôte/);
    expect(p5Tuer("pas-un-ecran", { inventar: inv }).fehlt).toMatch(/aucune porte connue/);
  });

  it("③ un id qui est À LA FOIS une vue et un P5 reste la vue : elle a son adresse", () => {
    for (const id of ["lage", "bilanz"]) {
      expect(inv.ansichten.has(id), id).toBe(true);
      expect(istP5(id, inv), id).toBe(false);
    }
    expect(schirmAdresse("lage", "2026-11-26").p5).toBe(undefined);
    expect(istP5("zeiterfassung", inv)).toBe(true);
  });

  it("④ l'adresse d'un P5 est celle de sa vue hôte, et son volet est nommé avec ses ancres", () => {
    const z = schirmAdresse("zeiterfassung", "2026-11-26");
    expect(z).toMatchObject({ pfad: "/durchfuehrung/kw48-2026", view: "durchfuehrung", p5: "zeiterfassung" });
    expect(z.voletAnker).toContain("df-volet-zeit");
    expect(z.volet).toMatch(/Durchfuehrung/);
    // un lecteur qui nomme lui-même sa vue passe avant toute table
    const eigen = schirmAdresse("durchfuehrung › Zeiterfassung", "2026-11-26");
    expect(eigen).toMatchObject({ pfad: "/durchfuehrung/kw48-2026", volet: "Zeiterfassung" });
    expect(eigen.p5).toBe(undefined);
    // un P5 présent partout n'a pas de chemin d'arrivée
    expect(schirmAdresse("menue", "2026-11-26").pfad).toBe(null);
    expect(() => schirmAdresse("buero-kalender", "2026-11-26")).toThrow(/nommer sa vue hôte/);
  });

  it("⑤ la cloche est sur chaque écran, et sa ligne porte sa preuve", () => {
    expect(Object.keys(UEBERALL)).toEqual(["cloche"]);
    // 15.10.2026 — CE NUMÉRO SE DÉRIVE, IL NE SE RECOPIE PAS. Jusqu'ici ce banc
    // comparait la citation de `p5.mjs` à un numéro écrit ICI : les deux disaient
    // 5536 pendant que la cloche de la coque vivait 63 lignes plus bas. Vert, et
    // faux. Un numéro qui n'est pas dérivé du contenu ne CASSE pas quand le code
    // bouge, il MENT. On relit donc App.jsx et on exige que la ligne citée porte
    // vraiment la cloche : si elle bouge, ce banc rougit en nommant les deux
    // numéros, au lieu de se taire.
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
    const echt = app.findIndex((l) => l.includes("<NotificationBell who={glockeWer}")) + 1;
    expect(echt, "la cloche de la coque n'est plus dans App.jsx sous ce texte").toBeGreaterThan(0);
    const zitiert = Number((/App\.jsx:(\d+)/.exec(UEBERALL.cloche.weg) || [])[1]);
    expect(zitiert, `p5.mjs cite App.jsx:${zitiert}, la cloche est à la ligne ${echt}`).toBe(echt);
    // et le numéro n'est PLUS un littéral dans l'instrument : il n'y a donc rien
    // à recaler après une fonte, et aucun arbre ne peut le rendre faux.
    expect(readFileSync(new URL("../../../scripts/v10/lauf4/ecran/p5.mjs", import.meta.url), "utf8"))
      .not.toMatch(/App\.jsx:\d/);
    expect(app[echt - 1]).toContain("NotificationBell");
    const c = schirmAdresse("cloche", "2026-11-26");
    expect(c).toMatchObject({ pfad: null, p5: "cloche", voletAnker: ["schale-glocke-knopf"] });
  });

  it("⑤bis la ligne de la cloche distingue « le texte a disparu » de « la mesure n'a pas eu lieu »", () => {
    // 15.10.2026 — TROIS ÉTATS, PAS DEUX. La première version de `clocheZeile`
    // rendait `null` pour deux causes : App.jsx lu mais sans la cloche (le vrai
    // signal) et App.jsx illisible (la mesure n'a pas eu lieu). Confondues, la
    // seconde se rend comme la première, et on irait chercher une cloche
    // disparue alors que c'est la LECTURE qui a manqué. Le motif voyage donc
    // avec l'échec, et ce banc garde les trois états séparés.
    const vrai = clocheZeile();
    expect(vrai.grund).toBe("gefunden");
    expect(vrai.zeile).toBeGreaterThan(0);
    expect(vrai.motif).toBe("");

    const nulpart = clocheZeile(join(tmpdir(), `p5-cloche-inexistant-${process.pid}`));
    expect(nulpart.grund, "un App.jsx illisible n'est PAS une cloche absente").toBe("ungelesen");
    expect(nulpart.zeile).toBe(null);
    expect(nulpart.motif, "la cause de l'échec doit voyager avec lui").toMatch(/nicht lesbar/);

    const faux = mkdtempSync(join(tmpdir(), "p5-cloche-sans-"));
    try {
      mkdirSync(join(faux, "src", "legacy"), { recursive: true });
      writeFileSync(join(faux, "src", "legacy", "App.jsx"), "const x = 1;\n");
      const sans = clocheZeile(faux);
      expect(sans.grund, "App.jsx LU et sans la cloche : c'est le vrai signal").toBe("fehlt");
      expect(sans.zeile).toBe(null);
      expect(sans.motif).toMatch(/NotificationBell/);
    } finally {
      rmSync(faux, { recursive: true, force: true });
    }
  });

  it("⑥ le juge ne tient plus un P5 pour une faute, et nomme celle qui reste", () => {
    expect(fautes({ profil: "lnb", schirm: "ln-unterwegs", anker: "ln-unterwegs-abgelehnt" })).toBe("");
    expect(fautes({ profil: "lnb", schirm: "zeiterfassung", anker: "ze-abschluss" })).toBe("");
    expect(fautes({ profil: "lnb", schirm: "cloche", anker: "schale-glocke" })).toBe("");
    expect(fautes({ profil: "lnb", schirm: "buero-kalender", anker: "x" })).toMatch(/nommer sa vue hôte/);
    expect(fautes({ profil: "lnb", schirm: "radar", anker: "x" })).toMatch(/n'est pas un id de vue/);
  });
});
