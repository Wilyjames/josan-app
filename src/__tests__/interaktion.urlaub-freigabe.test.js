// ============================================================
//  n°33 — LE CONGÉ NE RETIRE PERSONNE DU PLAN TOUT SEUL (06.08.2026).
//
//  « Quand un congé recouvre une Schicht DÉJÀ PLANIFIÉE, son influence sur
//    l'Einsatz doit être FREIGEGEBEN AU PRÉALABLE par l'EINSATZLEITER. La
//    Verwaltung approuve le congé (côté RH, décompte des jours) ; mais le
//    retrait du Mitarbeiter de sa Schicht n'a lieu QUE si l'Einsatzleitung le
//    libère — c'est elle qui sait si le chantier peut se passer de lui.
//    Tant qu'elle n'a pas tranché, le congé est approuvé mais la Schicht reste
//    en l'état, signalée comme conflit à arbitrer. »
//
//  DÉFAUT TROUVÉ (JOSAN-P1-006). Le calcul des Schichten touchées filtrait sur
//  `x.date` — un champ que `allEinsaetze` NE PRODUIT PAS. Il rend `{...e, wi,
//  monday}` ; la date se construit avec `dayDate(monday, tag)`. Cinq appelants
//  le font ; celui-ci ne le faisait pas.
//
//  `x.date` valant toujours `undefined`, la liste était TOUJOURS vide :
//  la demande de libération n'était jamais créée, la notification jamais
//  envoyée, le conflit jamais signalé. Le mécanisme entier — repository,
//  notification, Verlauf, tests unitaires — n'a jamais tourné une seule fois
//  en usage réel. Un congé approuvé ne prévenait personne, et l'Einsatzleitung
//  découvrait le trou le matin du chantier.
//
//  Ces tests éprouvent la règle, sortie dans lib/woche.js pour vivre à un seul
//  endroit et être vérifiable sans écran.
// ============================================================
import { describe, it, expect } from "vitest";
import { einsaetzeImZeitraum } from "../lib/woche.js";

/** Une semaine minimale : lundi 03.08.2026, un chantier Mo–Mi avec Daniel. */
function semaine() {
  const jour = (uhrzeit, gemeldet) => ({ uhrzeit, kunde: "InfraGo", anr: "A-2291", status: "" });
  const days = Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "", status: "" }));
  for (const d of [0, 1, 2]) days[d] = jour("07:00-15:00");
  const perDay = Array.from({ length: 7 }, () => ({ gemeldet: "", abgerechnet: "", funktion: "" }));
  for (const d of [0, 1, 2]) perDay[d] = { gemeldet: "Daniel Hebinger", abgerechnet: "", funktion: "100 SI" };
  const titles = Array.from({ length: 7 }, (_, d) => ([0, 1, 2].includes(d) ? "Kaiserslautern Hbf" : ""));
  return {
    weeks: [{
      // `monday` est une chaîne ISO dans toute l'app (demoData : monday.toISOString()).
      // Écrire "03.08.2026" ici donnait le 8 MARS — piège de lecture, pas du code.
      tag: "KW32", monday: new Date("2026-08-03T00:00:00").toISOString(),
      blocks: [{ titles, days, pers: [{ perDay }], mat: [] }],
    }],
  };
}

describe("les Schichten touchées par un congé sont retrouvées", () => {
  const data = semaine();

  it("un congé qui recouvre les trois jours les trouve tous les trois", () => {
    const t = einsaetzeImZeitraum(data, "Daniel Hebinger", "2026-08-03", "2026-08-05");
    expect(t, "c'est ce qui était TOUJOURS vide avant le correctif").toHaveLength(3);
    expect(t.map((x) => x.datum)).toEqual(["2026-08-03", "2026-08-04", "2026-08-05"]);
    expect(t[0].baustelle).toBe("Kaiserslautern Hbf");
  });

  it("un congé d'un seul jour ne prend que ce jour", () => {
    expect(einsaetzeImZeitraum(data, "Daniel Hebinger", "2026-08-04", "2026-08-04")).toHaveLength(1);
  });

  it("sans date de fin, le jour de début suffit", () => {
    expect(einsaetzeImZeitraum(data, "Daniel Hebinger", "2026-08-04", null)).toHaveLength(1);
  });

  it("un congé hors de la semaine planifiée ne touche rien", () => {
    expect(einsaetzeImZeitraum(data, "Daniel Hebinger", "2026-09-01", "2026-09-05")).toEqual([]);
  });

  it("le congé d'un autre Mitarbeiter ne touche pas les Schichten de Daniel", () => {
    expect(einsaetzeImZeitraum(data, "Franck Nami", "2026-08-03", "2026-08-05")).toEqual([]);
  });

  it("les bords comptent : le jour de début et le jour de fin sont inclus", () => {
    expect(einsaetzeImZeitraum(data, "Daniel Hebinger", "2026-08-03", "2026-08-03")).toHaveLength(1);
    expect(einsaetzeImZeitraum(data, "Daniel Hebinger", "2026-08-05", "2026-08-05")).toHaveLength(1);
  });

  it("données incomplètes : aucune exception, aucune Schicht inventée", () => {
    expect(einsaetzeImZeitraum(null, "Daniel Hebinger", "2026-08-03", "2026-08-05")).toEqual([]);
    expect(einsaetzeImZeitraum(data, "", "2026-08-03", "2026-08-05")).toEqual([]);
    expect(einsaetzeImZeitraum(data, "Daniel Hebinger", null, null)).toEqual([]);
    expect(einsaetzeImZeitraum({ weeks: [] }, "Daniel Hebinger", "2026-08-03", "2026-08-05")).toEqual([]);
  });

  it("le nom facturé prime, comme partout ailleurs dans l'app", () => {
    const d2 = semaine();
    d2.weeks[0].blocks[0].pers[0].perDay[0].abgerechnet = "Bertan Bogazkaya";
    expect(einsaetzeImZeitraum(d2, "Bertan Bogazkaya", "2026-08-03", "2026-08-03")).toHaveLength(1);
    expect(einsaetzeImZeitraum(d2, "Daniel Hebinger", "2026-08-03", "2026-08-03")).toEqual([]);
  });
});
