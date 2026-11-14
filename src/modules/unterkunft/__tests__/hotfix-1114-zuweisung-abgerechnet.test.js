// ============================================================
//  HOTFIX 14.11.2026 (ordre du propriétaire, M4 amjj/6dgg) — LA ZUWEISUNG
//  D'UNE UNTERKUNFT SUIT « ABGERECHNET ALS », JAMAIS « GEMELDET ALS ».
//
//  Mot pour mot : « le Zuweisung d'un Unterkunft à un Mitarbeiter du Planung
//  cible toujours le nom qui est sur abgerechnet als, jamais sur la colonne
//  gemeldet als, toujours sur abgerechnet als. »
//
//  Avant ce hotfix, quatre lecteurs du plan prenaient `abgerechnet || gemeldet` :
//  l'onglet Zuordnungen (UnterkunftBereich, planEintraege), la KW-Belegung
//  (kwBelegung.planImKw), la Prüfung (pruefung.faelleAusPlan via tageAusPlan)
//  et les cloches (glocken.planEintraegeAb). Ce banc juge, pour chacun :
//   ① une case avec gemeldet rempli et abgerechnet VIDE ne donne rien
//      (ni Zuweisung, ni Belegung, ni Prüfung, ni Glocke) ;
//   ② une case avec deux noms différents prend le nom d'abgerechnet.
//  Pas de clé : ordre du propriétaire. Tankgeld (tankgeld.js) est HORS.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { planImKw } from "../kwBelegung.js";
import { faelleAusPlan } from "../pruefung.js";
import { planEintraegeAb } from "../glocken.js";
import { kwVon } from "../../gemeinsam/modulNavigation.js";

const MONTAG = "2026-11-16T00:00:00";
const NUR_GEMELDET = "Probe-Nur-Gemeldet";
const GEMELDET_ALS = "Probe-Gemeldet-Als";
const ABGERECHNET_ALS = "Probe-Abgerechnet-Als";
const BST = "Probe-Baustelle";

const zelle = (gemeldet, abgerechnet) => ({ funktion: "Helfer", gemeldet, abgerechnet, auto: "" });
const sieben = (z) => Array.from({ length: 7 }, (_, d) => (d < 5 ? { ...z } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
const WEEKS = [{
  tag: "KW47", monday: MONTAG,
  blocks: [{
    titles: [BST, BST, BST, BST, BST, "", ""],
    days: Array.from({ length: 7 }, () => ({ status: "", uhrzeit: "07:00-16:00" })),
    addr: "Probestraße 1, 55232 Alzey",
    pers: [
      { perDay: sieben(zelle(NUR_GEMELDET, "")) },
      { perDay: sieben(zelle(GEMELDET_ALS, ABGERECHNET_ALS)) },
    ],
  }],
}];
const MA = [NUR_GEMELDET, GEMELDET_ALS, ABGERECHNET_ALS].map((name, i) => ({ id: `ma-probe-${i}`, name, start: "Probeweg 2, 10115 Berlin" }));
const namenAus = (liste) => liste.map((x) => x.name || x.mitarbeiterName);

describe("HOTFIX 14.11 · Zuweisung Unterkunft : abgerechnet seul, jamais gemeldet", () => {
  it("KW-Belegung (planImKw) : ① gemeldet seul ne compte pas ; ② deux noms → abgerechnet", () => {
    const n = namenAus(planImKw(WEEKS, kwVon(new Date(MONTAG))));
    expect(n).not.toContain(NUR_GEMELDET);
    expect(n).not.toContain(GEMELDET_ALS);
    expect(n).toEqual([ABGERECHNET_ALS]);
  });

  it("Prüfung (faelleAusPlan) : ① aucun cas pour gemeldet seul ; ② le cas porte le nom abgerechnet", () => {
    const f = faelleAusPlan({ weeks: WEEKS, mitarbeiter: MA, heute: "2026-11-01", jetzt: new Date("2026-11-01T12:00:00") });
    const n = namenAus(f);
    expect(n).not.toContain(NUR_GEMELDET);
    expect(n).not.toContain(GEMELDET_ALS);
    expect(n).toEqual([ABGERECHNET_ALS]);
  });

  it("Glocken (planEintraegeAb) : ① aucun besoin pour gemeldet seul ; ② le besoin porte le nom abgerechnet", () => {
    const je = planEintraegeAb(WEEKS, MA, "2026-11-01");
    expect(Object.keys(je)).toEqual([BST]);
    const n = namenAus(je[BST]);
    expect(n).not.toContain(NUR_GEMELDET);
    expect(n).not.toContain(GEMELDET_ALS);
    expect(n).toEqual([ABGERECHNET_ALS]);
  });

  it("une semaine où PERSONNE n'a de nom abgerechnet ne produit rien nulle part", () => {
    const nurGemeldet = [{ ...WEEKS[0], blocks: [{ ...WEEKS[0].blocks[0], pers: [WEEKS[0].blocks[0].pers[0]] }] }];
    expect(planImKw(nurGemeldet, kwVon(new Date(MONTAG)))).toEqual([]);
    expect(faelleAusPlan({ weeks: nurGemeldet, mitarbeiter: MA, heute: "2026-11-01", jetzt: new Date("2026-11-01T12:00:00") })).toEqual([]);
    expect(planEintraegeAb(nurGemeldet, MA, "2026-11-01")).toEqual({});
  });

  // L'onglet Zuordnungen calcule `planEintraege` DANS le composant (useMemo) : on lit sa source,
  // comme t8-bedarf-vom-plan lit App.jsx. La boucle doit prendre `pd.abgerechnet` et ne plus
  // jamais nommer `pd.gemeldet`.
  it("Zuordnungen (UnterkunftBereich.planEintraege) : le nom vient de pd.abgerechnet seul", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/unterkunft/components/UnterkunftBereich.jsx"), "utf8");
    const a = src.indexOf("const planEintraege = useMemo(");
    expect(a, "planEintraege introuvable").toBeGreaterThan(0);
    const bloc = src.slice(a, src.indexOf("}, [weeks, mitarbeiter]);", a));
    expect(bloc).toMatch(/const name = pd && pd\.abgerechnet;/);
    expect(bloc).not.toMatch(/pd\.gemeldet/);
  });
});
