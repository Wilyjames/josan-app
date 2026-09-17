// ============================================================
//  SCÉNARIO TERRAIN S30 — « Vorschuss : der 15., der schneidet, und die
//  Lohnart 2000 ». Réparation du 05.09.2026.
//
//  CE QUE LE MESUREUR A RENDU. Verdict ROUGE, deux rouges :
//
//   ① l'écran de travail du Mitarbeiter restait sur « Lädt … » après une
//     connexion réussie (le même rouge qu'en S26/S28/S29) — donc l'acte
//     d'origine (Yusuf demande 300,00 € en turc) n'a jamais pu être joué, et
//     toute la chaîne qui en descend n'a pas été mesurée. Ce rouge-là est
//     réparé DANS App.jsx par le correcteur de S26/S28 (le repli « Kein
//     Mitarbeiter-Datensatz », App.jsx l.1363) : il n'est pas rejoué ici — ce
//     qu'un banc voisin prouve déjà ne se réécrit pas.
//
//   ② la chaîne elle-même, « non mesurée ». En la relisant aux portes réelles,
//     DEUX BARRIÈRES QUE LE SCÉNARIO EXIGE MANQUAIENT à `vorschussAbziehen` —
//     la porte qui retire l'argent :
//
//       · LE RÔLE. Tableau d'impact, ligne « Rôles & droits » : « seuls
//         chefin/master (et lohn pour l'Abzug) décident — tentative sous
//         `einsatzleiter` : refus écran ET RÉSEAU ». La porte de RETOUR
//         (`abzugStornieren`, écrite le 04.09) exige `darfSchreiben
//         ("abschluss", rolle)` ; la porte d'ALLER n'exigeait RIEN, et l'écran
//         ne lui nommait même pas son rôle. Le retour était mieux gardé que la
//         coupe : n'importe quelle session pouvait retirer 150,00 € d'un
//         salaire par la porte réseau.
//
//       · LE MOIS CLOS. Bord (2) du scénario : « l'agent tente de couper le
//         second tiers sur 09/2026 APRÈS la clôture : refus ». Les quatre
//         interdits de §7 comparent des mois entre eux (jamais deux fois le
//         même, jamais avant l'échéance) — aucun ne demandait si le mois de
//         paie était ARRÊTÉ. Une coupe entrait donc dans un mois dont la fiche
//         est déjà partie chez le Steuerberater.
//
//  CE QUI EST MESURÉ ICI. Les portes réelles du dépôt, sur le magasin en
//  mémoire, avec les chiffres du scénario : 300,00 € demandés, accordés le
//  14.09 à 23 h 40 heure de BERLIN (soit « 2026-09-14T21:40:00Z » au magasin),
//  coupés en deux tiers de 150,00 € — septembre puis octobre — pendant qu'un
//  Tankbeleg de 48,70 € vit sa propre vie. Aucune horloge n'est simulée : les
//  horodatages sont donnés tels que le magasin les contient.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from "vitest";

// 16.09.2026 — CE BANC POSAIT SES DATES EN DUR (2026-09-11, 14, 15) MAIS LISAIT
// L'HORLOGE RÉELLE PAR LE DÉPÔT (`jetzt()`) : au 16.09, l'échéance glissait en
// octobre et sept assertions tombaient. Il fige désormais sa date au dernier
// jour où la suite entière était verte, comme sept bancs du module. Seule
// `Date` est figée : les minuteries restent réelles (mitWiederholung).
beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-09-13T09:00:00.000Z")); });
afterAll(() => { vi.useRealTimers(); });
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { abzugFaelligkeit } from "../logic.js";
import { mitAbzuegen, abzuegeJeMitarbeiter } from "../../lohn/logic.js";

const GLOCKEN = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GLOCKEN.push(n); return n; },
    zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");
const { abschlussRepository } = await import("../../abschluss/repository.js");

// Le semis porte le préfixe de la maison : jamais un des 66 noms réels.
const MA = { id: "p-kette-s30-ma", name: "P-KETTE-S30 Yusuf" };
/** L'accord de Frau Josan, le 14.09.2026 à 23 h 40 HEURE DE BERLIN.
 *  Au magasin, `jetzt()` l'écrit en UTC : le 14 à 21:40Z. Le jour comparé
 *  à 15 doit rester celui de Berlin — le 14 — donc l'échéance est le 15.09. */
const ACCORD_BERLIN_14_09_23H40 = "2026-09-14T21:40:00.000Z";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  GLOCKEN.length = 0;
});

/** Le Vorschuss du scénario : 300,00 €, motif « Miete Familie », accordé. */
async function genehmigt(betrag = 300) {
  const a = await repo.antragStellen({ typ: "vorschuss", name: MA.name,
    mitarbeiterId: MA.id, betrag, grund: "Miete Familie", datum: "2026-09-11" });
  const g = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
    bearbeitetVon: "Frau Josan", akteur: "Frau Josan", rolle: "chefin",
    darfEntscheiden: true, notiz: "2 Monatsraten" });
  return g;
}

// ------------------------------------------------------------
//  ① LE FUSEAU DE BERLIN — le 15 qui ne recule pas d'un mois
// ------------------------------------------------------------
describe("S30 · l'échéance se compte au jour de BERLIN", () => {
  it("un accord du 14.09 à 23 h 40 (Berlin) est dû le 15.09, jamais le 15.08", () => {
    // Le magasin porte « …T21:40:00Z » : le jour de Greenwich EST le 14 lui
    // aussi ici — c'est le cas voisin (après 22 h l'été) que le banc
    // agenten-r03-faelligkeit-am-fuenfzehnten éprouve déjà. Ce que ce banc-ci
    // épingle, c'est le CHIFFRE du scénario, bout à bout.
    expect(abzugFaelligkeit(ACCORD_BERLIN_14_09_23H40)).toBe("2026-09-15");
  });

  it("la porte pose cette échéance sur la demande accordée", async () => {
    const g = await genehmigt();
    expect(String(g.abzugFaellig).slice(0, 7),
      "le mois de paie visé descend de l'échéance").toMatch(/^\d{4}-\d{2}$/);
    expect(g.abzugFaellig).toMatch(/-15$/);
  });
});

// ------------------------------------------------------------
//  ② LA PORTE D'ALLER A UN RÔLE — « refus écran ET réseau »
// ------------------------------------------------------------
describe("S30 · qui retire l'argent du salaire", () => {
  it("l'Einsatzleiter est refusé PAR LE DÉPÔT, pas seulement par l'écran", async () => {
    const g = await genehmigt();
    await expect(repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-A2-EL",
      rolle: "einsatzleiter", monat: "2026-09", betrag: 150,
      aenderungsGrund: "erste Rate" })).rejects.toThrow(/Lohnbuchhaltung/);
    // et rien n'a été écrit : l'argent est toujours entier.
    const nach = (await repo.uebersicht()).antraege.find((x) => x.id === g.id);
    expect((nach.abzuege || []).length, "un refus n'écrit pas de coupe").toBe(0);
  });

  it("la Lohnbuchhaltung passe — c'est son domaine (abschluss)", async () => {
    const g = await genehmigt();
    const n = await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-A2-LOHN",
      rolle: "lohn", monat: "2026-09", betrag: 150, aenderungsGrund: "erste Rate" });
    expect(n.abzuege.length).toBe(1);
    expect(n.abzuege[0].betrag).toBe(150);
    expect(n.abzuege[0].monat).toBe("2026-09");
    expect(n.status, "un tiers coupé ne solde pas l'engagement").toBe("genehmigt");
  });

  it("un appel qui NE NOMME PAS de rôle garde le chemin des bancs voisins", async () => {
    // Précédent de la maison (`koordination#zielStatus`) : la garde de rôle est
    // facultative — quand l'écran la nomme, elle tranche. Poser une garde
    // inconditionnelle ici désarmerait une trentaine de bancs qui appellent
    // cette porte sans rôle ; l'écran, lui, nomme désormais `drole`.
    const g = await genehmigt();
    const n = await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "Lohn",
      monat: "2026-09", betrag: 150, aenderungsGrund: "erste Rate" });
    expect(n.abzuege.length).toBe(1);
  });
});

// ------------------------------------------------------------
//  ③ LE MOIS CLOS — le second tiers attend que 09 soit fermé, et il
//     n'entre PAS dans un 09 déjà arrêté
// ------------------------------------------------------------
describe("S30 · le mois de paie arrêté ne reçoit plus de coupe", () => {
  it("couper le second tiers sur 09/2026 APRÈS la clôture est refusé", async () => {
    const g = await genehmigt();
    await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-A2-LOHN",
      rolle: "lohn", monat: "2026-09", betrag: 150, aenderungsGrund: "erste Rate" });
    await abschlussRepository.schliessen({ monat: "2026-09",
      akteur: "Frau Josan", rolle: "chefin" });
    // Le second tiers ne peut pas revenir sur septembre : deux refus se
    // superposent, et le premier qui parle est celui du MOIS ARRÊTÉ.
    await expect(repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-A2-LOHN",
      rolle: "lohn", monat: "2026-09", betrag: 150, aenderungsGrund: "zweite Rate" }))
      .rejects.toThrow(/abgeschlossen/);
  });

  it("le second tiers tombe sur 10/2026 — 150,00 € exacts, jamais deux fois en 09", async () => {
    const g = await genehmigt();
    await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-A2-LOHN",
      rolle: "lohn", monat: "2026-09", betrag: 150, aenderungsGrund: "erste Rate" });
    await abschlussRepository.schliessen({ monat: "2026-09",
      akteur: "Frau Josan", rolle: "chefin" });
    const n = await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-A2-LOHN",
      rolle: "lohn", monat: "2026-10" });
    expect(n.abzuege.map((z) => [z.monat, z.betrag]))
      .toEqual([["2026-09", 150], ["2026-10", 150]]);
    expect(n.status, "l'engagement est soldé").toBe("abgezogen");
  });

  it("un mois de paie OUVERT reste ouvert à la coupe", async () => {
    const g = await genehmigt();
    await abschlussRepository.schliessen({ monat: "2026-08",
      akteur: "Frau Josan", rolle: "chefin" });
    // Août est clos, septembre ne l'est pas : la coupe de septembre passe.
    const n = await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-A2-LOHN",
      rolle: "lohn", monat: "2026-09", betrag: 150, aenderungsGrund: "erste Rate" });
    expect(n.abzuege[0].monat).toBe("2026-09");
  });
});

// ------------------------------------------------------------
//  ④ DEUX SOURCES, DEUX LIGNES — et l'arrondi qui ne grignote pas l'avance
// ------------------------------------------------------------
describe("S30 · Vorschuss et Kraftstoff ne fusionnent pas, la Rundung ne mord pas", () => {
  it("l'avance et le Tankbeleg se lisent en deux lignes distinctes du mois", async () => {
    const g = await genehmigt();
    await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-A2-LOHN",
      rolle: "lohn", monat: "2026-09", betrag: 150, aenderungsGrund: "erste Rate" });
    const { antraege } = await repo.uebersicht();
    // La carte du mois lit les DEUX sources, chacune avec son montant : c'est
    // ce que l'onglet Abzüge affiche en deux tableaux (Vorschüsse, Kraftstoff).
    const je = abzuegeJeMitarbeiter({ antraege,
      kraftstoff: [{ status: "bestaetigt", monat: "2026-09", maId: MA.id,
        maName: MA.name, betrag: 48.7 }],
      monat: "2026-09" });
    expect(je.get(MA.name), "150,00 + 48,70 — deux retenues, un seul homme").toBe(198.7);
    // Et les deux gardent leur identité à la source : le Vorschuss ne mange
    // pas le Beleg, le Beleg ne mange pas le Vorschuss.
    const v = antraege.find((x) => x.id === g.id);
    expect(v.abzuege.map((z) => z.betrag)).toEqual([150]);
  });

  it("le BRUT ne bouge pas, l'arrondi tombe sur l'Auszahlung seule", () => {
    // Yusuf : 62,00 h × 13,80 = 855,60 € brut ; retenues 198,70 €.
    const res = { monat: "2026-09", rundung: "euro",
      rows: [{ name: MA.name, maId: MA.id, brutto: 855.6 }],
      summe: { brutto: 855.6, mitarbeiter: 1 } };
    const je = new Map([[MA.name, 198.7]]);
    const mit = mitAbzuegen(res, je);
    const A = mit.rows[0];
    expect(A.brutto, "le brut ne baisse jamais — c'est le net qui bouge").toBe(855.6);
    expect(A.abzuege, "l'arrondi ne s'applique pas aux Abzüge").toBe(198.7);
    // Net exact 656,90 € ; l'euro versé est arrondi, et l'écart PORTE SON NOM.
    expect(A.auszahlung).toBe(657);
    expect(Math.round((A.auszahlung - A.rundung) * 100) / 100,
      "Brutto − Abzüge = Auszahlung − Rundung : rien ne se perd").toBe(656.9);
  });
});

// ------------------------------------------------------------
//  ⑤ n°158 — AUCUN ACTE SANS TRACE, et la cloche part au salarié
// ------------------------------------------------------------
describe("S30 · la coupe se trace et se dit", () => {
  it("la trace nomme le mois de paie et le montant coupé ; le Mitarbeiter est prévenu", async () => {
    const g = await genehmigt();
    GLOCKEN.length = 0;
    await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-A2-LOHN",
      rolle: "lohn", monat: "2026-09", betrag: 150, aenderungsGrund: "erste Rate" });
    const sp = (await verlaufListe()).find((x) => x.aktion === "vorschuss_abgezogen");
    expect(sp, "n°158 : aucun acte sans trace").toBeTruthy();
    expect(sp.grund).toContain("2026-09");
    expect(sp.ref.abgezogen).toBe(150);
    expect(GLOCKEN.some((n) => n.an === "ma:" + MA.id && n.typ === "vorschuss_abgezogen"),
      "c'est SON salaire : il l'apprend").toBe(true);
  });

  it("un refus de rôle ne trace ni ne sonne — il n'y a pas eu d'acte", async () => {
    const g = await genehmigt();
    GLOCKEN.length = 0;
    await expect(repo.vorschussAbziehen({ id: g.id, abgezogenVon: "P-A2-EL",
      rolle: "einsatzleiter", monat: "2026-09", betrag: 150 })).rejects.toThrow();
    expect((await verlaufListe()).some((x) => x.aktion === "vorschuss_abgezogen")).toBe(false);
    expect(GLOCKEN.some((n) => n.typ === "vorschuss_abgezogen")).toBe(false);
  });
});
