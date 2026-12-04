// ============================================================
//  DÉFAUT n°75 — LE FUSEAU HORAIRE AVALAIT LA FACTURE.
//
//  Mesuré à l'écran, en production, avec le Rechnungsausgang chargé
//  (« Register vom 11.8.2026 ») : trois factures saisies à la main, toutes
//  marquées BEZAHLT, sur trois Baustellen différentes —
//
//      FT-2026-006  500,00 €   FINALTEST-BAU-006
//      FT-2026-004  400,00 €   FINALTEST-BAU-004
//      FT-2026-001  900,00 €   FINALTEST-BAU-001
//
//  …et l'app affichait `0 MIT ERLÖS`, `0,00 € ERLÖS DER PERIODE`,
//  `0,00 € EINGEGANGEN`. 1 800 € entrés, zéro compté.
//
//  LA CAUSE, au chiffre : `revDate("2026-08-11")` rend minuit **UTC**, soit
//  02:00 locale en été (CEST). Une Schicht du 11.08 naît de `dayDate()` à
//  minuit **locale** = 22:00 UTC la veille. Comparée brute, elle tombe
//  **avant sa propre borne de début**, de 120 minutes exactement.
//
//  Et le formulaire pré-remplit `von = bis = le jour de l'Einsatz` : le cas
//  par défaut était donc le seul qui ne pouvait jamais correspondre.
//
//  LA DIVERGENCE : la boucle du REGISTRE, dans le même fichier, s'en sortait
//  par une tolérance d'un jour (`von.getTime()-86399000`). Même règle, deux
//  écritures, une seule protégée.
//
//  CE QUI L'A RENDU SILENCIEUX : `buildGeld` range pourtant ces factures
//  dans `unmatched` — une liste qu'AUCUN écran ne lit (seuls les tests la
//  connaissaient). Une facture payée disparaissait sans un mot.
// ============================================================
import { describe, it, expect } from "vitest";
import { buildGeld } from "../geld.js";
import { tagStart, tagEnde } from "../dates.js";
import { emptyBlock } from "../woche.js";
import { mitStandardStammdaten } from "../stammdaten.js";

// ② : la borne de période et la Schicht se comparent en jour de l'appareil (lib/dates.js n°252), l'appareil réel est à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const TAG = "10.08-16.08.26";
const MONTAG = new Date(2026, 7, 10);

/** Une semaine vivante : mardi 11.08, une personne, 7:30 h. */
function daten() {
  const b = emptyBlock();
  b.titles[1] = "FINALTEST-BAU-001";
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "" };
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[1] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: MONTAG.toISOString(), blocks: [b] }],
  };
}

/** Une facture manuelle payée, période = LE JOUR de l'Einsatz (le défaut). */
const rechnung = (over = {}) => ({
  id: "r1", nr: "FT-2026-001", anr: "", baustelle: "FINALTEST-BAU-001",
  betrag: 900, datum: "2026-08-11", von: "2026-08-11", bis: "2026-08-11",
  bezahlt: true, ...over,
});

const erloesGesamt = (fin) => {
  const g = buildGeld(daten(), fin, {});
  return { total: Object.values(g.erloes).reduce((s, v) => s + v, 0), unmatched: g.unmatched.length };
};

describe("n°75 · la période d'une facture se compte en JOURS locaux", () => {
  it("① le cas mesuré : période = le jour de l'Einsatz → la recette compte", () => {
    const r = erloesGesamt({ rechnungen: [rechnung()] });
    expect(r.total, "1800 € entrés et 0 compté, c'était le défaut").toBeCloseTo(900, 2);
    expect(r.unmatched, "et plus rien qui disparaisse en silence").toBe(0);
  });

  it("② la borne de début tombe AVANT la Schicht, pas après", () => {
    // La preuve arithmétique du défaut : minuit UTC vs minuit local.
    const utc = new Date("2026-08-11");
    const local = new Date(2026, 7, 11);
    expect(local < utc, "l'Einsatz tombait avant sa propre borne").toBe(true);
    expect(tagStart("2026-08-11") <= local, "la borne corrigée l'inclut").toBe(true);
    expect(tagEnde("2026-08-11") >= local).toBe(true);
  });

  it("③ une période PLUS LARGE marchait déjà — et marche toujours", () => {
    expect(erloesGesamt({ rechnungen: [rechnung({ von: "2026-08-10", bis: "2026-08-12" })] }).total)
      .toBeCloseTo(900, 2);
  });

  it("④ une facture NON payée ne devient pas une recette", () => {
    const g = buildGeld(daten(), { rechnungen: [rechnung({ bezahlt: false })] }, {});
    expect(Object.values(g.erloes).reduce((s, v) => s + v, 0)).toBe(0);
    expect(g.forderungen, "elle devient une créance, pas un oubli").toHaveLength(1);
  });

  it("⑤ une période qui ne couvre PAS la Schicht ne crédite rien", () => {
    const r = erloesGesamt({ rechnungen: [rechnung({ von: "2026-08-13", bis: "2026-08-14" })] });
    expect(r.total).toBe(0);
    expect(r.unmatched, "…et elle est signalée comme non rattachée").toBe(1);
  });

  it("⑥ sans période du tout, la Baustelle suffit", () => {
    expect(erloesGesamt({ rechnungen: [rechnung({ von: "", bis: "" })] }).total).toBeCloseTo(900, 2);
  });

  it("⑦ le dernier instant du jour `bis` est INCLUS", () => {
    const fin = tagEnde("2026-08-11");
    expect(fin.getHours()).toBe(23);
    expect(fin.getMinutes()).toBe(59);
    expect(new Date(2026, 7, 11, 23, 30) <= fin).toBe(true);
  });
});
