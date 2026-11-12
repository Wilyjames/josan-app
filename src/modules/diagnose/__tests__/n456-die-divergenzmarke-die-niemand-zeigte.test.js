// ============================================================
//  n°456 — LA MARQUE DE DIVERGENCE QUE PERSONNE NE MONTRAIT.
//
//  (Numéroté n°451 à sa naissance, le 24.09 à 12 h 52. Le numéro était déjà
//  pris depuis 07 h 41 par `verwaltung/n451-eine-eigene-funktion-kann-sperren`,
//  que je n'avais pas vu : la fenêtre Gate Sweep l'a signalé. Le plus ancien
//  garde son numéro, le plus récent cède — sinon deux bancs répondent au même
//  nom et une référence croisée ne désigne plus rien.)
//
//  CE QUI A ÉTÉ MESURÉ, le 17.09.2026, par la porte SQL, sur les DEUX mondes :
//  une marque de divergence OUVERTE depuis le 12.09, posée par la migration
//  elle-même, motif « la sortie d'usine et la restauration n'atteignent aucune
//  table », jamais levée. Et `divergenz_offen()`, la fonction qui la révèle,
//  ouverte à tout compte connecté — appelée par AUCUN fichier de `src/`.
//
//  La maison écrivait donc son avertissement le plus grave, celui qui dit que
//  le magasin et les tables ne racontent plus la même histoire, et rien nulle
//  part ne le lisait. C'est la famille du déclencheur manquant : la règle est
//  juste, elle s'écrit, et personne ne l'appelle quand le fait arrive.
//
//  DÉCISION DE LE PROPRIÉTAIRE, 24.09.2026 (« corrige ») : un DOUZIÈME contrôle entre
//  au §13.2, qui en déclarait onze depuis le 08.08. Ce n'était pas à moi de le
//  décider — ajouter un contrôle change le concept, pas seulement le code.
//
//  CE QUE CE BANC GARDE :
//   ① le collecteur ne juge rien sur une liste illisible, et zéro marque
//     ouverte est une MESURE, pas une absence ;
//   ② c'est la PLUS ANCIENNE marque ouverte qui parle : c'est depuis elle que
//     la maison diverge ;
//   ③ le contrôle MONTRE et ne répare pas — `art: "keine"`, parce que lever
//     une marque exige la signature d'un humain, par conception du serveur ;
//   ④ il ne compte pas les jours : la fonction est PURE, et un verdict qui
//     changerait avec le calendrier a déjà coûté une suite entière le 16.09 ;
//   ⑤ la CHAÎNE entière porte la donnée — c'est par cet oubli-là que ⑥ est
//     resté muet à l'écran le matin même de son câblage.
// ============================================================
import { describe, it, expect } from "vitest";
import { diagnose } from "../../../lib/diagnose.js";
import { diagnoseDaten, divergenzFuerDiagnose } from "../sammler.js";

const befundVon = (r, s) => (r.befunde || []).find((b) => b.pruefung === s) || null;

/** La marque RÉELLE des deux mondes, telle que la porte SQL l'a lue le 17.09. */
const MARQUE_REELLE = {
  gesetzt_am: "2026-09-12 20:55:03.018473+00",
  geste: "manuell",
  wer: "Migration K2",
  grund: "Audit du 12.09 : la sortie d'usine et la restauration n'atteignent aucune table.",
  aufgehoben_am: null,
};

describe("n°456 ① — rien n'est jugé sur une liste illisible", () => {
  it("une lecture manquée n'est pas une absence de divergence", () => {
    expect(divergenzFuerDiagnose(null)).toBeNull();
    expect(divergenzFuerDiagnose(undefined)).toBeNull();
    expect(divergenzFuerDiagnose("pas un tableau")).toBeNull();
    expect(diagnose({}).nichtGeprueft).toContain("Divergenz");
  });

  it("zéro marque ouverte est une MESURE : le contrôle est vert et s'exécute", () => {
    const d = divergenzFuerDiagnose([{ ...MARQUE_REELLE, aufgehoben_am: "2026-09-20T10:00:00Z" }]);
    expect(d.offen).toBe(false);
    const r = diagnose({ divergenz: d });
    expect(befundVon(r, "divergenz_offen").schwere).toBe("hinweis");
    expect(r.nichtGeprueft).not.toContain("Divergenz");
  });

  it("une table entièrement vide est verte aussi, et ce n'est pas la même chose que null", () => {
    expect(divergenzFuerDiagnose([]).offen).toBe(false);
    expect(divergenzFuerDiagnose([])).not.toBeNull();
  });
});

describe("n°456 ② — la plus ancienne marque ouverte est celle qui parle", () => {
  it("elle est choisie par sa date, pas par sa position dans la liste", () => {
    const d = divergenzFuerDiagnose([
      { ...MARQUE_REELLE, gesetzt_am: "2026-09-20T08:00:00Z", grund: "plus récente" },
      MARQUE_REELLE,
      { ...MARQUE_REELLE, gesetzt_am: "2026-09-18T08:00:00Z", grund: "entre les deux" },
    ]);
    expect(d.offen).toBe(true);
    expect(d.anzahl).toBe(3);
    expect(d.seit).toBe("2026-09-12");
    expect(d.grund).toContain("n'atteignent aucune table");
  });

  it("les marques levées ne comptent pas, même si elles sont les plus vieilles", () => {
    const d = divergenzFuerDiagnose([
      { ...MARQUE_REELLE, gesetzt_am: "2026-01-01T00:00:00Z", aufgehoben_am: "2026-02-01T00:00:00Z" },
      { ...MARQUE_REELLE, gesetzt_am: "2026-09-12T20:55:03Z" },
    ]);
    expect(d.anzahl).toBe(1);
    expect(d.seit).toBe("2026-09-12");
  });
});

describe("n°456 ③ — le contrôle montre, il ne répare pas", () => {
  const r = diagnose({ divergenz: divergenzFuerDiagnose([MARQUE_REELLE]) });
  const b = befundVon(r, "divergenz_offen");

  it("il est un constat, et il nomme la date et le motif", () => {
    expect(b.schwere).toBe("warnung");
    // AUD-D19-G1-005 (04.11.2026) : la date s'écrit TT.MM.JJJJ dans la phrase.
    expect(b.text).toContain("seit 12.09.2026");
    expect(b.text).toContain("n'atteignent aucune table");
  });

  it("il ne se range NI dans le réparable technique NI dans l'arbitrage métier", () => {
    expect(b.reparatur, "lever une marque est une SIGNATURE, pas une réparation").toBe("keine");
    expect(r.technischReparierbar.map((x) => x.pruefung)).not.toContain("divergenz_offen");
    expect(r.brauchtEntscheidung.map((x) => x.pruefung)).not.toContain("divergenz_offen");
  });

  it("et il dit qui doit agir, puisque rien ne se lèvera tout seul", () => {
    expect(b.aktion).toMatch(/Mensch|Grund/);
  });

  it("plusieurs marques ouvertes se comptent dans la phrase", () => {
    const b2 = befundVon(diagnose({
      divergenz: divergenzFuerDiagnose([MARQUE_REELLE,
        { ...MARQUE_REELLE, gesetzt_am: "2026-09-14T08:00:00Z" }]),
    }), "divergenz_offen");
    expect(b2.text).toContain("2 offene");
  });
});

describe("n°456 ④ — aucun verdict ne dépend du calendrier", () => {
  it("le même jeu de données rend exactement le même texte, hier comme dans dix ans", () => {
    const b1 = befundVon(diagnose({ divergenz: divergenzFuerDiagnose([MARQUE_REELLE]) }), "divergenz_offen");
    const b2 = befundVon(diagnose({ divergenz: divergenzFuerDiagnose([MARQUE_REELLE]) }), "divergenz_offen");
    expect(b1.text).toBe(b2.text);
    // Ni « Tage », ni « jours » : le contrôle DIT la date, il ne compte pas.
    expect(b1.text).not.toMatch(/\bTage?\b|\bjours?\b/i);
  });
});

describe("n°456 ⑤ — la chaîne entière porte la donnée", () => {
  it("diagnoseDaten transmet la marque, et ⑫ obtient un verdict", () => {
    const daten = diagnoseDaten({ divergenz: divergenzFuerDiagnose([MARQUE_REELLE]) });
    expect(daten.divergenz, "c'est par cet oubli que ⑥ est resté muet à l'écran").toBeTruthy();
    const r = diagnose(daten);
    expect(r.nichtGeprueft).not.toContain("Divergenz");
    expect(befundVon(r, "divergenz_offen").schwere).toBe("warnung");
  });

  it("et sans marque lisible, la chaîne ne fabrique pas un vert", () => {
    const daten = diagnoseDaten({ divergenz: divergenzFuerDiagnose(null) });
    expect(daten.divergenz).toBeUndefined();
    expect(diagnose(daten).nichtGeprueft).toContain("Divergenz");
  });
});
