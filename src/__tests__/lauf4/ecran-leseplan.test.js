// ============================================================
//  LAUF 4 · K9 · LE PLAN DE LECTURE DES ÉCRANS P5 (Wortlaut 540, Wortlaut 541).
//
//  La phase F a besoin de savoir qui lit quoi, à quel passage, et après quel
//  geste. Ce banc garde la seule règle qui peut se tromper : un passage réunit
//  les lectures d'un même compte sur un même écran, et un geste qui ÉCRIT
//  ferme tous les passages ouverts — ce qui se lit après lui est une
//  relecture, et elle ne se regroupe jamais avec ce qui précède.
// ============================================================
import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { p5Lesungen, passagenVonTag, leseplanBauen, STANDARD_ZIEL } from "../../../scripts/v10/lauf4/ecran/leseplan.mjs";
import { inventarLesen } from "../../../scripts/v10/lauf4/ecran/p5.mjs";

const inv = inventarLesen();
const g = (id, uhr, extra = {}) => ({
  id: `2026-11-26|${id}`, tag: "2026-11-26", uhr: `2026-11-26T${uhr}`, quelle: "v3",
  akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" }, tor: null,
  erwartet: { ergebnis: "ok" }, deckt: ["tor:x"], text: id, lesen: [], ...extra,
});
const leser = (p5, anker, extra = {}) => ({ profil: "einsatzleiter", schirm: p5, anker, ...extra });

describe("LAUF 4 · K9 · le plan de lecture des écrans P5", () => {
  it("① une lecture de P5 est résolue : vue hôte, chemin, ancres du volet, compte", () => {
    const l = p5Lesungen(g("a", "06:00", { lesen: [leser("zeiterfassung", "ze-abschluss")] }), inv);
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({
      p5: "zeiterfassung", wirtSchirm: "durchfuehrung", pfad: "/durchfuehrung/kw48-2026",
      konto: "p-rolle-einsatzleiter", anker: "ze-abschluss", ueberall: false, fehlt: null,
    });
    expect(l[0].voletAnker).toContain("df-volet-zeit");
    // un écran qui n'est pas un P5 n'entre pas dans ce plan
    expect(p5Lesungen(g("b", "06:00", { lesen: [leser("plan", "wochenplan.karte")] }), inv)).toEqual([]);
    // un P5 présent partout : aucune arrivée
    expect(p5Lesungen(g("c", "06:00", { lesen: [leser("menue", "menue-oeffnen")] }), inv)[0]).toMatchObject({ ueberall: true, wirtSchirm: "(l'écran courant)" });
    // un P5 sans porte connue : la faute voyage avec la lecture
    expect(p5Lesungen(g("d", "06:00", { lesen: [leser("buero-kalender", "x")] }), inv)[0].fehlt).toMatch(/nommer sa vue hôte/);
    // l'ancre du volet que le lecteur nomme lui-même passe en premier
    expect(p5Lesungen(g("e", "06:00", { lesen: [leser("zeiterfassung", "ze-abschluss", { voletAnker: "df-volet-mien" })] }), inv)[0].voletAnker[0]).toBe("df-volet-mien");
  });

  it("② un passage réunit le même compte sur le même écran, et une ÉCRITURE le ferme", () => {
    const plan = [
      g("lire-1", "06:00", { lesen: [leser("zeiterfassung", "a")] }),
      g("lire-2", "06:10", { lesen: [leser("zeiterfassung", "b")] }),                        // même passage
      g("ecrire", "06:20", { tor: "planungRepository.writeWeek", rezept: { schritte: [{ klick: "x" }] } }),
      g("relire", "06:30", { lesen: [leser("zeiterfassung", "a")] }),                        // nouveau passage : relecture
    ];
    const p = passagenVonTag(plan, inv);
    expect(p).toHaveLength(2);
    expect(p[0].lesungen.map((x) => x.anker)).toEqual(["a", "b"]);
    expect(p[0].nach).toBe("2026-11-26|lire-1");
    expect(p[1].lesungen.map((x) => x.anker)).toEqual(["a"]);
    expect(p[1].nach).toBe("2026-11-26|relire");                                             // après quel geste on relit
    // un refus attendu n'écrit pas : il ne ferme pas les passages
    const mitRefus = [plan[0], g("refus", "06:15", { tor: "x.y", erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" }, rezept: { anker: ["x"] } }), plan[1]];
    expect(passagenVonTag(mitRefus, inv)).toHaveLength(1);
  });

  it("③ deux comptes ou deux écrans font deux passages ; l'ordre est celui du Drehbuch", () => {
    const plan = [
      g("a", "06:00", { lesen: [leser("zeiterfassung", "x")] }),
      g("b", "06:05", { lesen: [{ profil: "lohn", konto: "p-rolle-lohn", schirm: "zeiterfassung", anker: "x" }] }),
      g("c", "06:10", { lesen: [leser("schicht-detail", "sd-r3")] }),
    ];
    const p = passagenVonTag(plan, inv);
    expect(p.map((x) => [x.nr, x.konto, x.wirtSchirm])).toEqual([
      [1, "p-rolle-einsatzleiter", "durchfuehrung"],
      [2, "p-rolle-lohn", "durchfuehrung"],
      [3, "p-rolle-einsatzleiter", "plan"],
    ]);
  });

  it("④ le plan de la fenêtre est écrit, et ses nombres sont ceux du Drehbuch du socle", () => {
    const r = leseplanBauen();
    expect(r.regle).toMatch(/un geste qui écrit ferme tous les passages ouverts/);
    expect(r.anzahl.lesungen).toBeGreaterThan(400);
    expect(r.anzahl.passagen).toBeLessThan(r.anzahl.lesungen);
    expect(r.anzahl.lesungen).toBe(r.tage.flatMap((t) => t.passagen).flatMap((p) => p.lesungen).length);
    for (const t of r.tage) expect(t.fehler, t.tag).toEqual([]);
    // le fichier livré à la phase F porte les mêmes nombres
    expect(existsSync(STANDARD_ZIEL)).toBe(true);
    const datei = JSON.parse(readFileSync(STANDARD_ZIEL, "utf8"));
    expect(datei.anzahl).toEqual(r.anzahl);
  });
});

// ============================================================
//  14.10.2026 · K9 · LE ROUGE DU §2 : « 2 lectures sans porte, 18 sans compte ».
//
//  La mesure qui a ouvert ce banc : 193 lecteurs du Drehbuch nomment leur vue
//  hôte ET un écran P5 dans leur volet (« lohnauto › buero-kalender »), la
//  forme que l'en-tête de `p5.mjs` dit prioritaire sur la table — et le plan
//  ne les voyait PAS, parce que la tête était une vue. Les réécrire pour taire
//  les deux lectures sans porte aurait donc effacé une mesure au lieu de la
//  faire : on corrige d'abord la cause, et le nombre de lectures MONTE.
// ============================================================
describe("LAUF 4 · K9 · la vue hôte nommée par le lecteur, et les excuses lues", () => {
  it("⑤ un lecteur qui nomme sa vue hôte et un P5 dans son volet EST une lecture du plan", () => {
    const l = p5Lesungen(g("a", "06:00", { lesen: [{ profil: "lohn", konto: "p-rolle-lohn", schirm: "lohnauto › buero-kalender", anker: "bk-gitter" }] }), inv);
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ p5: "buero-kalender", wirtSchirm: "lohnauto", fehlt: null, konto: "p-rolle-lohn" });
    expect(l[0].voletAnker).toContain("buero-erfassung-kalender");
    expect(l[0].tuerQuelle).toMatch(/vue hôte nommée par le lecteur/);
  });

  it("⑥ un P5 à plusieurs portes prend LA porte de la vue que le lecteur nomme", () => {
    const l = p5Lesungen(g("b", "06:00", { lesen: [{ profil: "lnb", schirm: "ln › zeiterfassung", anker: "ze-schirm" }] }), inv);
    expect(l[0]).toMatchObject({ p5: "zeiterfassung", wirtSchirm: "ln" });
    expect(l[0].voletAnker).toEqual(["ln-volet-praesenz", "ln-praesenz-zeit"]);
    // la porte de « durchfuehrung » ne s'invite pas dans celle de « ln »
    expect(l[0].voletAnker).not.toContain("df-volet-zeit");
  });

  it("⑦ une lecture d'un geste que le Drehbuch écarte de l'écran est EXCUSÉE, motif cité", () => {
    const geste = g("c", "06:00", {
      lesen: [{ profil: "mitarbeiter", schirm: "kraftstoff-meine-woche", anker: "kfv-mein-zahlen" }],
      ecran: { spielbar: false, motif: "lecteur mitarbeiter sans konto nommé : rien dans eingabe ni dans l'id" },
    });
    const l = p5Lesungen(geste, inv);
    expect(l[0].kontoFehler).toMatch(/lecteur mitarbeiter sans konto/);
    expect(l[0].entschuldigt).toMatch(/lecteur mitarbeiter sans konto nommé/);
    // jouable à l'écran : plus aucune excuse, la faute compte
    const joubar = p5Lesungen(g("d", "06:00", { lesen: geste.lesen, ecran: { spielbar: true } }), inv);
    expect(joubar[0].entschuldigt).toBe(null);
  });

  it("⑧ le plan du socle : zéro lecture sans porte, zéro lecture sans compte non excusée", () => {
    const r = leseplanBauen();
    expect(r.anzahl.ohne_tuer).toBe(0);
    expect(r.anzahl.ohne_konto).toBe(0);
    // ce qui est excusé reste COMPTÉ et nommé, jamais effacé
    expect(r.anzahl.entschuldigt).toBeGreaterThan(0);
    const excusees = r.tage.flatMap((t) => t.passagen).flatMap((p) => p.lesungen).filter((x) => x.entschuldigt);
    expect(excusees.length).toBe(r.anzahl.entschuldigt);
    for (const x of excusees) expect(String(x.entschuldigt).length).toBeGreaterThan(20);
    // la mesure des 193 lecteurs « <vue> › <P5> » entre dans le plan
    expect(r.anzahl.lesungen).toBeGreaterThan(1400);
  });
});

// ============================================================
//  06.11.2026 · ÉCRAN LAUF 4 · `lesen[].voletAnker` EST UNE CHAÎNE.
//
//  Le défaut de 2cf0791dc : 49 lecteurs Unterkunft avaient reçu un TABLEAU
//  [carte du Bereich, onglet]. Tout le code le lit comme UNE ancre :
//  p5Lesungen l'emboîte ([[a, b], …], leseplan.mjs:94) et la sonde pose une
//  ancre « a,b » (probe.mjs:138). La carte du Bereich ouvre son premier
//  onglet ; l'onglet arrive par la porte de l'écran (adr.voletAnker). Le
//  schéma refuse donc toute autre forme, et le Drehbuch n'en porte aucune.
// ============================================================
import { pruefeGeste, liesDrehbuch } from "../../../scripts/v10/lauf4/geste-schema.mjs";

describe("LAUF 4 · écran · lesen[].voletAnker est une chaîne", () => {
  const avec = (voletAnker) => g("v", "06:00", { lesen: [leser("unterkunft-haeuser", "unterkunft.haeuser.karte", { voletAnker })] });
  it("⑨ le schéma refuse un voletAnker qui n'est pas une chaîne non vide, et le Drehbuch n'en porte aucun", () => {
    expect(pruefeGeste(avec("unterkunft.bereich-bestand"))).toEqual([]);
    for (const faux of [["unterkunft.bereich-bestand", "unterkunft.seg-haeuser"], "", 3, { a: 1 }])
      expect(pruefeGeste(avec(faux)).join(" "), JSON.stringify(faux)).toMatch(/voletAnker/);
    const krumm = liesDrehbuch().gesten.flatMap((x) => (x.lesen || []).filter((l) => l && l.voletAnker !== undefined && typeof l.voletAnker !== "string").map((l) => `${x.id} ${l.schirm}`));
    expect(krumm).toEqual([]);
    // la carte du Bereich passe en premier, l'onglet de la porte ensuite, à plat
    const l = p5Lesungen(avec("unterkunft.bereich-bestand"), inv)[0];
    expect(l.voletAnker).toEqual(["unterkunft.bereich-bestand", "unterkunft.seg-haeuser"]);
  });
});
