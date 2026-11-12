// ============================================================
//  n°468 — « GANZES HAUS » LEVAIT LE VOILE DE LA SANTÉ ET DE LA PAIE.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (le défaut de
//  juillet SZ:D5, « Material et Statistiker voyaient les arrêts maladie et
//  les fiches de paie », était écrit corrigé). Le contrôle a montré qu'il ne
//  l'était qu'à moitié, et que ce qui restait était plus large que le constat.
//
//  CE QUI SE PASSAIT. L'audit du 24.07 avait posé le voile dans
//  `kategorienFuer` : un profil sans domaine propre (Material, Statistiker)
//  reçoit toutes les catégories SAUF `au` (Krank- und Urlaubsnachweise),
//  `ma_dokument` et `lohn`. Mais ce voile ne tenait que dans la vue par
//  défaut, « Mein Bereich ». Le bouton « Ganzes Haus » (`hooks.js`)
//  remplaçait la liste filtrée par la liste ENTIÈRE, sans aucun filtre :
//
//      const meine = nurMeine ? nurMeineKategorien(alle, drole) : alle;
//
//  Un clic, et n'importe quel profil connecté lisait les arrêts de travail
//  de ses collègues avec leur nom et leur date, et les fiches de paie. Pas
//  seulement Material et Statistiker comme le disait le constat de
//  septembre : AUSSI Kraftstoff, Fuhrpark, Unterkunft, Fahrgemeinschaft,
//  Projektmanager, QM, LNB, Einsatzleiter. La santé d'une personne est ce
//  que l'app garde de plus intime, et la paie vient juste après.
//
//  LE CORRECTIF. Deux notions séparées, parce que ce sont deux questions :
//    · `kategorienFuer(drole)`      — ce qui appartient au profil (son domaine) ;
//    · `sichtbareKategorien(drole)` — ce qu'il a le DROIT de voir, en tout.
//  « Ganzes Haus » élargit la vue à la seconde, jamais au delà : un profil
//  voit tout ce qui n'est pas confidentiel, plus le confidentiel de son
//  propre domaine. Élargir la vue n'est pas obtenir un droit.
//
//  CE QUI RESTE, ET QUI N'EST PAS DE CE CORRECTIF. Côté base, `state:antraege`
//  (qui porte les Krankmeldungen) reste lisible par tout compte connecté : une
//  requête REST faite à la main passe outre l'écran. C'est une migration, donc
//  la main de le propriétaire ; le constat est au compte rendu K8, section 6, ligne
//  « SZ:D5 partiel ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { KATEGORIEN, kategorienFuer, sichtbareKategorien, nurSichtbareKategorien } from "../modules/datencenter/logic.js";

const RACINE = join(import.meta.dirname, "..", "..");
const VERTRAULICH = ["au", "ma_dokument", "lohn"];
/** Les profils sans domaine propre au Datencenter, et quelques-uns qui en ont un. */
const OHNE_DOMAENE = ["material", "statistiker", "unterkunft", "fahrgemeinschaft", "projektmanager", "qm"];
const MIT_DOMAENE = ["kraftstoff", "fuhrpark", "lnb", "einsatzleiter"];

describe("n°468 · « Ganzes Haus » élargit la vue, il ne donne pas un droit", () => {
  it("① aucun profil ne voit la santé ni la paie d'autrui, même en vue entière", () => {
    for (const drole of [...OHNE_DOMAENE, ...MIT_DOMAENE]) {
      const sichtbar = new Set(sichtbareKategorien(drole));
      for (const v of VERTRAULICH) {
        const eigen = (KATEGORIEN.find((k) => k.id === v).rollen || []).includes(drole);
        expect(sichtbar.has(v), `${drole} voit ${v}`).toBe(eigen);
      }
    }
  });

  it("② le service propriétaire garde la sienne : la Verwaltung voit les AU, la Lohn les fiches de paie", () => {
    expect(sichtbareKategorien("verwaltung")).toContain("au");
    expect(sichtbareKategorien("verwaltung")).toContain("ma_dokument");
    expect(sichtbareKategorien("verwaltung")).not.toContain("lohn");
    expect(sichtbareKategorien("lohn")).toContain("lohn");
    expect(sichtbareKategorien("lohn")).not.toContain("au");
    for (const r of ["master", "chefin"]) {
      expect(sichtbareKategorien(r).length, `${r} voit tout`).toBe(KATEGORIEN.length);
    }
    // 27.10.2026 · Inhaber-QCM ersetzt Q16 : les « Lohnabrechnungen » (Verdienst
    // € je Person) seulement master / chefin / lohn — le Teamleiter tout le reste.
    expect(sichtbareKategorien("teamleiter").length, "teamleiter voit tout sauf la paie").toBe(KATEGORIEN.length - 1);
    expect(sichtbareKategorien("teamleiter")).not.toContain("lohn");
  });

  it("③ la vue entière montre PLUS que le domaine, sans jamais montrer le confidentiel d'autrui", () => {
    for (const drole of MIT_DOMAENE) {
      const mein = new Set(kategorienFuer(drole));
      const alles = new Set(sichtbareKategorien(drole));
      expect(alles.size, `${drole} : la vue entière élargit`).toBeGreaterThan(mein.size);
      for (const id of mein) expect(alles.has(id), `${drole} garde ${id}`).toBe(true);
    }
  });

  it("④ le filtre s'applique aux pièces elles-mêmes", () => {
    const stapel = KATEGORIEN.map((k, i) => ({ id: `d${i}`, kategorie: k.id }));
    const gesehen = nurSichtbareKategorien(stapel, "material").map((d) => d.kategorie);
    for (const v of VERTRAULICH) expect(gesehen, `material et ${v}`).not.toContain(v);
    expect(gesehen).toContain("ln");
    expect(nurSichtbareKategorien(stapel, "master").length).toBe(KATEGORIEN.length);
    expect(nurSichtbareKategorien(null, "material")).toEqual([]);
  });

  it("⑤ l'écran ne rend plus la liste nue : les deux vues passent par un filtre", () => {
    const hooks = readFileSync(join(RACINE, "src/modules/datencenter/hooks.js"), "utf8");
    expect(hooks, "la vue entière n'est plus `alle` nu")
      .not.toMatch(/nurMeine \? nurMeineKategorien\(alle, drole\) : alle/);
    expect(hooks).toContain("nurSichtbareKategorien(alle, drole)");
    expect(hooks).toContain("nurSichtbareKategorien(aktive, drole)");
  });
});
