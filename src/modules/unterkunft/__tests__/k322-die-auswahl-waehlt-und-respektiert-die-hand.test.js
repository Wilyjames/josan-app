// ============================================================
//  01.10.2026 — WORTLAUT 322, SECOND TEMPS : LA PRÜFUNG SÉLECTIONNE.
//
//  WILFRID, mot pour mot : « le prüfung se fait automatiquement et
//  selectionne les canditats.. ensuite un examen se fait humainement. »
//
//  Donc la Prüfung inscrit ce qu'elle a trouvé, pour qu'on le retrouve sans
//  elle, et l'examen vient après, chez l'homme.
//
//  CE BANC TIENT LES QUATRE PIÈGES, et ils sont tous dans la RÉVERSIBILITÉ.
//  Une sélection automatique qui ne se laisse pas défaire devient une
//  nuisance qu'on apprend à ignorer, et une liste qu'on ignore ne protège
//  plus personne. C'est le vrai risque de cette clause, bien avant le calcul.
//
//   ① un retrait humain TIENT : le candidat écarté ne revient pas demain ;
//   ② la machine ne retire QUE ses propres inscriptions ;
//   ③ rejouer le tour n'inscrit pas deux fois ;
//   ④ un tour qui n'a rien lu n'efface rien.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { kandidatenAuswahl, kandidatSchluessel, PRUEFUNG_AKTEUR, KANDIDAT_QUELLEN } from "../pruefung.js";
import { DROLE_LABEL } from "../../../lib/roles.js";

const PORTANT = { tragfaehig: true, vollstaendig: true, fehlt: [] };

/** Un dossier chiffré, tel que la Prüfung le rend. */
const fall = (o = {}) => ({
  mitarbeiterId: "m1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
  tage: ["2026-09-28", "2026-09-29", "2026-09-30"],
  orientierung: "unterkunft_pruefen", motiv: "450,00 € Tank für 3 Tage", ...o });

/** Un candidat tel que le magasin le porte. */
const kand = (o = {}) => ({ id: "k1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
  von: "2026-09-28", bis: "2026-09-30", quelle: "automatisch", entfernt: false, ...o });

// ------------------------------------------------------------
//  ① ELLE SÉLECTIONNE, et seulement ce qui est à examiner.
// ------------------------------------------------------------
describe("La Prüfung sélectionne les candidats", () => {
  it("un cas « Unterkunft prüfen » devient un candidat, avec SON motif", () => {
    const { anlegen } = kandidatenAuswahl({ faelle: [fall()], kandidaten: [], praemissen: PORTANT });
    expect(anlegen).toHaveLength(1);
    expect(anlegen[0]).toMatchObject({
      mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
      von: "2026-09-28", bis: "2026-09-30", quelle: "automatisch",
    });
    // Le motif est celui que l'écran montre : l'homme lit la raison qui a
    // servi à le sélectionner, pas une phrase écrite pour la circonstance.
    expect(anlegen[0].grund).toBe("450,00 € Tank für 3 Tage");
  });

  it("les trois autres orientations ne sont PAS des candidats", () => {
    for (const o of ["kein_pruefbedarf", "unterkunft_vorhanden", "angaben_fehlen"]) {
      const { anlegen } = kandidatenAuswahl({ faelle: [fall({ orientierung: o })],
        kandidaten: [], praemissen: PORTANT });
      expect(anlegen, o).toEqual([]);
    }
  });

  it("« Angaben fehlen » ne s'inscrit pas : un besoin non établi n'est pas un besoin", () => {
    // Il se DIT à l'écran (la liste porte les quatre orientations) ; l'inscrire
    // comme candidat ferait passer une donnée manquante pour un besoin de lit.
    const { anlegen } = kandidatenAuswahl({ faelle: [fall({ orientierung: "angaben_fehlen" })],
      kandidaten: [], praemissen: PORTANT });
    expect(anlegen).toEqual([]);
  });

  it("sans premier jour, rien ne s'inscrit : un candidat sans période n'existe pas", () => {
    const { anlegen } = kandidatenAuswahl({ faelle: [fall({ tage: [] })],
      kandidaten: [], praemissen: PORTANT });
    expect(anlegen).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ② LA RÉVERSIBILITÉ : les quatre pièges.
// ------------------------------------------------------------
describe("Un retrait humain tient, et la machine ne touche pas au travail d'une main", () => {
  it("① un candidat ÉCARTÉ ne revient pas au tour suivant", () => {
    const ecarte = kand({ entfernt: true, entferntGrund: "Er fährt mit Berta",
      quelle: "automatisch" });
    const { anlegen } = kandidatenAuswahl({ faelle: [fall()], kandidaten: [ecarte],
      praemissen: PORTANT });
    expect(anlegen, "le réinscrire obligerait l'homme à l'écarter chaque jour").toEqual([]);
  });

  it("① et cela vaut aussi pour un candidat écarté qui avait été posé à la main", () => {
    const ecarte = kand({ entfernt: true, entferntGrund: "erledigt", quelle: "hand" });
    const { anlegen } = kandidatenAuswahl({ faelle: [fall()], kandidaten: [ecarte],
      praemissen: PORTANT });
    expect(anlegen).toEqual([]);
  });

  it("② la machine retire SES inscriptions quand le cas disparaît du plan", () => {
    const { entfernen } = kandidatenAuswahl({ faelle: [], kandidaten: [kand()],
      praemissen: PORTANT });
    expect(entfernen).toHaveLength(1);
    expect(entfernen[0].id).toBe("k1");
    // La porte exige un motif pour tout retrait : il en porte un, et il dit
    // ce qui s'est passé plutôt que « automatique ».
    expect(entfernen[0].grund).toMatch(/Nicht mehr im Plan/);
  });

  it("② elle ne retire JAMAIS un candidat posé à la main", () => {
    const main = kand({ id: "k2", quelle: "hand" });
    const { entfernen } = kandidatenAuswahl({ faelle: [], kandidaten: [main],
      praemissen: PORTANT });
    expect(entfernen, "effacer le travail d'un homme serait pire que ne rien faire").toEqual([]);
  });

  it("② ni un candidat dont la source n'est pas dite : il est tenu pour humain", () => {
    const vieux = kand({ id: "k3" });
    delete vieux.quelle;
    const { entfernen } = kandidatenAuswahl({ faelle: [], kandidaten: [vieux],
      praemissen: PORTANT });
    expect(entfernen).toEqual([]);
  });

  it("② et elle ne « retire » pas deux fois ce qui est déjà écarté", () => {
    const { entfernen } = kandidatenAuswahl({ faelle: [],
      kandidaten: [kand({ entfernt: true, entferntGrund: "x" })], praemissen: PORTANT });
    expect(entfernen).toEqual([]);
  });

  it("③ rejouer dix fois le même tour n'inscrit qu'une fois", () => {
    let kandidaten = [];
    for (let i = 0; i < 10; i++) {
      const { anlegen } = kandidatenAuswahl({ faelle: [fall()], kandidaten, praemissen: PORTANT });
      // Le premier tour inscrit, les neuf suivants trouvent le candidat en place.
      if (i === 0) expect(anlegen).toHaveLength(1);
      else expect(anlegen, `tour ${i}`).toEqual([]);
      kandidaten = [...kandidaten, ...anlegen.map((a, n) => ({ ...a, id: `neu${n}`, entfernt: false }))];
    }
    expect(kandidaten).toHaveLength(1);
  });

  it("③ deux dossiers du même homme sur le même chantier et le même jour font UN candidat", () => {
    const { anlegen } = kandidatenAuswahl({ faelle: [fall(), fall()], kandidaten: [],
      praemissen: PORTANT });
    expect(anlegen).toHaveLength(1);
  });

  it("④ un tour qui n'a pas lu le plan n'inscrit rien et n'efface rien", () => {
    const r = kandidatenAuswahl({ faelle: [], kandidaten: [kand()],
      praemissen: { tragfaehig: false, fehlt: ["plan"] } });
    expect(r.anlegen).toEqual([]);
    expect(r.entfernen, "un hoquet de lecture ne doit pas vider la liste").toEqual([]);
    expect(r.grund).toBe("nicht gelesen");
  });
});

// ------------------------------------------------------------
//  ③ LA CLÉ, et l'acteur d'un acte automatique.
// ------------------------------------------------------------
describe("La clé et l'acteur", () => {
  it("la clé est celle du refus de doublon de la porte : personne, Baustelle, premier jour", () => {
    expect(kandidatSchluessel({ mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
      von: "2026-09-28" })).toBe("anton muster|musterstadt|2026-09-28");
    // La casse et les espaces ne fabriquent pas deux candidats.
    expect(kandidatSchluessel({ mitarbeiterName: "  ANTON   MUSTER ", baustelle: "MusterStadt",
      von: "2026-09-28T00:00:00" })).toBe("anton muster|musterstadt|2026-09-28");
  });

  it("l'acteur automatique n'est NI une personne NI un libellé de fonction", () => {
    expect(PRUEFUNG_AKTEUR).toBe("Automatische Prüfung");
    // Wortlaut 260 : aucune trace ne doit laisser croire qu'un homme a jugé,
    // et aucune ne doit porter un rôle à la place d'un nom.
    const labels = Object.values(DROLE_LABEL).map((l) => l.toLowerCase());
    expect(labels).not.toContain(PRUEFUNG_AKTEUR.toLowerCase());
    // Et il se dit AUTOMATIQUE, en clair, dans la langue de l'écran.
    expect(PRUEFUNG_AKTEUR).toMatch(/[Aa]utomatisch/);
  });

  it("les deux sources sont nommées, et « hand » est le défaut sûr", () => {
    expect([...KANDIDAT_QUELLEN].sort()).toEqual(["automatisch", "hand"]);
  });
});
