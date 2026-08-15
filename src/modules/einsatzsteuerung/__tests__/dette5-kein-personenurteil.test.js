// ============================================================
//  DETTE 5 — GROUPER PAR PERSONNE DOIT ÊTRE UNE DÉCISION.
//
//  `systematischeFehler` (U8.2) groupe par ce que l'appelant veut. C'est
//  correct : ce n'est pas à elle de décider ce qui fait sens dans
//  l'entreprise.
//
//  MAIS UN SEUL REGROUPEMENT EST DANGEREUX.
//  `schluesselVon: (ref) => ref.mitarbeiter` produirait « Anna dépasse ses
//  horaires de 12 % depuis 4 mois » — une **note de personne**, calculée à
//  partir d'écarts de planification, sans qu'elle le sache et sans qu'aucun
//  humain l'ait décidé.
//
//  C'est exactement ce que D1 et U2.2 ont passé une étape à empêcher : la
//  note d'un Mitarbeiter doit être événementielle, datée, motivée,
//  réversible. Une moyenne d'écarts n'est rien de tout ça — **et elle aurait
//  l'air plus objective**, ce qui la rendrait plus difficile à contester.
//
//  CE QUE FAIT CETTE UNITÉ, ET CE QU'ELLE NE FAIT PAS. Elle n'interdit pas :
//  un logiciel qui refuse sans expliquer se contourne. Elle empêche
//  seulement que ça arrive **par distraction**.
//
//  > Une porte qu'on doit ouvrir volontairement n'empêche personne.
//  > Elle empêche seulement de passer sans s'en apercevoir.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  grouper par Baustelle passe, comme avant.
//   F2  grouper par PERSONNE est écarté — avec son motif.
//   F3  …et le geste explicite l'autorise.
//   F4  même autorisé, l'écran est PRÉVENU de ce qu'il montre.
//   F5  la détection porte sur la clé PRODUITE, pas sur le code de la
//       fonction — on ne devine pas l'intention, on regarde le résultat.
//   F6  tous les champs qui désignent une personne sont couverts.
//   F7  grouper par fonction ou par chantier+fonction n'est pas un jugement
//       de personne.
//   F8  un regroupement écarté ne rend AUCUN chiffre — pas même partiel.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  PERSONEN_FELDER, gruppiertNachPerson, systematikOhnePersonenurteil,
  ACHSE, LAGE,
} from "../logic.js";

const zeile = (ref, prozent) => ({
  ref,
  achsen: { [ACHSE.STUNDEN]: { prozent, vergleichbar: true, lage: LAGE.GEMESSEN } },
});
const SIX = [10, 14, 11, 13, 12, 15];
const zeilen = (ref) => SIX.map((p) => zeile(ref, p));

const REF = { baustelle: "Frankfurt", funktion: "100 SI", mitarbeiter: "Anna Weber" };

describe("dette 5 — pas de jugement de personne par distraction", () => {
  it("F1 · grouper par Baustelle passe, comme avant", () => {
    const r = systematikOhnePersonenurteil(zeilen(REF), { achse: ACHSE.STUNDEN });
    expect(r.abgelehnt).toBe(false);
    expect(r.befunde).toHaveLength(1);
    expect(r.befunde[0].gruppe).toBe("Frankfurt");
    expect(r.befunde[0].systematisch).toBe(true);
  });

  it("F2 · grouper par PERSONNE est écarté, avec son motif", () => {
    const r = systematikOhnePersonenurteil(zeilen(REF), {
      achse: ACHSE.STUNDEN, schluesselVon: (ref) => ref.mitarbeiter,
    });
    expect(r.abgelehnt).toBe(true);
    expect(r.grund).toBe("personenurteil_nicht_angefordert");
    expect(r.hinweis, "et l'ecran a une phrase a montrer").toBeTruthy();
  });

  it("F3 · le geste explicite l'autorise", () => {
    // On n'interdit pas : un logiciel qui refuse sans expliquer se contourne.
    const r = systematikOhnePersonenurteil(zeilen(REF), {
      achse: ACHSE.STUNDEN, schluesselVon: (ref) => ref.mitarbeiter,
      ueberPersonen: true,
    });
    expect(r.abgelehnt).toBe(false);
    expect(r.befunde).toHaveLength(1);
    expect(r.befunde[0].gruppe).toBe("Anna Weber");
  });

  it("F4 · même autorisé, l'écran est prévenu de ce qu'il montre", () => {
    const r = systematikOhnePersonenurteil(zeilen(REF), {
      achse: ACHSE.STUNDEN, schluesselVon: (ref) => ref.mitarbeiter,
      ueberPersonen: true,
    });
    expect(r.ueberPersonen).toBe(true);
    expect(r.hinweis).toMatch(/ausdrücklich angefordert/);
    // …et un regroupement ordinaire ne porte aucune mention
    const b = systematikOhnePersonenurteil(zeilen(REF), { achse: ACHSE.STUNDEN });
    expect(b.ueberPersonen).toBe(false);
    expect(b.hinweis).toBe("");
  });

  it("F5 · la détection porte sur la clé PRODUITE", () => {
    // On ne devine pas l'intention en lisant le code de la fonction — on
    // regarde ce qu'elle rend. Une fonction obscure qui rend le nom d'une
    // personne est aussi un jugement de personne.
    const obscur = (ref) => [ref.mitarbeiter].map(String)[0];
    expect(gruppiertNachPerson(obscur, [REF])).toBe(true);
    expect(gruppiertNachPerson((ref) => ref.baustelle, [REF])).toBe(false);
    expect(gruppiertNachPerson(null, [REF])).toBe(false);
  });

  it("F6 · tous les champs qui désignent une personne sont couverts", () => {
    expect(PERSONEN_FELDER).toContain("mitarbeiter");
    expect(PERSONEN_FELDER).toContain("maId");
    expect(PERSONEN_FELDER).toContain("name");
    for (const f of PERSONEN_FELDER) {
      const ref = { baustelle: "Frankfurt", [f]: "Anna Weber" };
      expect(gruppiertNachPerson((r) => r[f], [ref]), `${f} non couvert`).toBe(true);
    }
  });

  it("F7 · fonction ou chantier+fonction ne sont pas des jugements de personne", () => {
    expect(gruppiertNachPerson((ref) => ref.funktion, [REF])).toBe(false);
    expect(gruppiertNachPerson((ref) => `${ref.baustelle} · ${ref.funktion}`, [REF]))
      .toBe(false);
  });

  it("F8 · un regroupement écarté ne rend AUCUN chiffre", () => {
    // Pas meme partiel : un « 12 % » qui s'echappe est deja le jugement
    // qu'on voulait empecher.
    const r = systematikOhnePersonenurteil(zeilen(REF), {
      achse: ACHSE.STUNDEN, schluesselVon: (ref) => ref.mitarbeiter,
    });
    expect(r.befunde).toEqual([]);
    expect(JSON.stringify(r)).not.toMatch(/medianProzent/);
    expect(JSON.stringify(r)).not.toContain("Anna Weber");
  });
});
